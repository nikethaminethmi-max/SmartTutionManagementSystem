"""Compatibility API for the existing ClassCore frontend service layer."""

from __future__ import annotations

from datetime import date, datetime, timezone
import re
from typing import Any, Callable

import jwt
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy.orm import Session

from auth import ACCESS_TOKEN_EXPIRE_MINUTES, ALGORITHM, SECRET_KEY
from database import get_db
from compat_models import FrontendRecord, FrontendSetting
import models


router = APIRouter(prefix="/api", tags=["Frontend compatibility"])
COOKIE_NAME = "classcore_access_token"

_ID_PREFIXES = {
    "teachers": "TCH",
    "students": "ST",
    "parents": "PAR",
    "grades": "GRD",
    "subjects": "SUB",
    "classes": "CLS",
    "schedules": "SCH",
    "alerts": "ALT",
    "marks": "VER",
    "quizzes": "QZ",
    "questions": "QB",
    "quiz-submissions": "QS",
    "study-materials": "MAT",
    "attendance": "ATT",
    "risk-history": "RH",
    "student-marks": "MRK",
}


def _grade_levels_for_user(current_user: models.User, db: Session) -> set[str]:
    student_ids = set()
    if current_user.role == "student":
        student = next(
            (
                row.payload
                for row in _records(db, "students")
                if _email_matches(row.payload, current_user.email)
            ),
            None,
        )
        if student:
            student_ids.add(student["id"])
    else:
        parent = next(
            (
                row.payload
                for row in _records(db, "parents")
                if _email_matches(row.payload, current_user.email)
            ),
            None,
        )
        if parent:
            student_ids.update(parent.get("linkedStudentIds", []))
    return {
        row.payload["grade"]
        for row in _records(db, "students")
        if row.external_id in student_ids and row.payload.get("grade")
    }


def _teacher_classes(current_user: models.User, db: Session) -> set[str]:
    teacher = next(
        (
            row.payload
            for row in _records(db, "teachers")
            if _email_matches(row.payload, current_user.email)
        ),
        None,
    )
    return set(teacher.get("classes", [])) if teacher else set()


def _assert_teacher_class_access(
    current_user: models.User,
    class_grade: str | None,
    db: Session,
) -> None:
    if current_user.role == "teacher" and (
        not class_grade or class_grade not in _teacher_classes(current_user, db)
    ):
        raise HTTPException(status_code=403, detail="You are not assigned to this class.")


def _records(db: Session, category: str) -> list[FrontendRecord]:
    rows = (
        db.query(FrontendRecord)
        .filter(FrontendRecord.category == category)
        .order_by(FrontendRecord.id.desc())
        .all()
    )
    existing_ids = {row.external_id for row in rows}
    legacy_rows = _legacy_payloads(db, category)
    missing_rows = [
        FrontendRecord(category=category, external_id=external_id, payload=payload)
        for external_id, payload in legacy_rows
        if external_id not in existing_ids
    ]
    if missing_rows:
        db.add_all(missing_rows)
        db.commit()
        rows = (
            db.query(FrontendRecord)
            .filter(FrontendRecord.category == category)
            .order_by(FrontendRecord.id.desc())
            .all()
        )
    return rows


def _student_public_id(student_id: int) -> str:
    return f"ST-{date.today().year}-{student_id:04d}"


def _email_matches(payload: dict[str, Any], email: str) -> bool:
    return str(payload.get("email") or "").lower() == email.lower()


def _legacy_payloads(db: Session, category: str) -> list[tuple[str, dict[str, Any]]]:
    if category in {"teachers", "subjects", "grades", "classes"}:
        batches = db.query(models.Class_Batch).all()
        teachers = db.query(models.Teacher).all()
        if category == "teachers":
            payloads = []
            for teacher in teachers:
                assigned_batches = teacher.class_batches
                payloads.append(
                    (
                        f"TCH-{teacher.id:03d}",
                        {
                            "id": f"TCH-{teacher.id:03d}",
                            "name": teacher.full_name,
                            "email": teacher.user_account.email if teacher.user_account else "",
                            "phone": teacher.phone,
                            "subjects": sorted({item.subject_name for item in assigned_batches}),
                            "classes": sorted({item.grade_level for item in assigned_batches}),
                            "status": "active",
                            "joinedDate": "",
                            "coreTeacherId": teacher.id,
                        },
                    )
                )
            return payloads
        if category == "classes":
            groups: dict[str, list[models.Class_Batch]] = {}
            for batch in batches:
                groups.setdefault(batch.grade_level, []).append(batch)
            payloads = []
            for grade_level, group in sorted(groups.items()):
                class_pk = min(item.class_id for item in group)
                assignments = [
                    {
                        "subject": item.subject_name,
                        "teacher": item.teacher.full_name if item.teacher else "",
                    }
                    for item in group
                ]
                enrolled_ids = {
                    enrollment.student_id
                    for item in group
                    for enrollment in item.enrollments
                }
                grade = grade_level.split("-", 1)[0]
                payloads.append(
                    (
                        f"CLS-{class_pk:03d}",
                        {
                            "id": f"CLS-{class_pk:03d}",
                            "name": grade_level,
                            "grade": grade,
                            "room": "",
                            "primaryTeacher": assignments[0]["teacher"] if assignments else "",
                            "capacity": 0,
                            "enrolledCount": len(enrolled_ids),
                            "subjectAssignments": assignments,
                            "coreClassId": class_pk,
                        },
                    )
                )
            return payloads
        grade_names: dict[str, set[str]] = {}
        subject_assignments: dict[str, dict[str, set[str]]] = {}
        for batch in batches:
            grade = batch.grade_level.split("-", 1)[0]
            grade_names.setdefault(grade, set())
            grade_names[grade].add(batch.grade_level)
            subject_assignments.setdefault(batch.subject_name, {}).setdefault(grade, set())
            if batch.teacher:
                subject_assignments[batch.subject_name][grade].add(batch.teacher.full_name)
        if category == "grades":
            output = []
            for name in sorted(grade_names):
                digits = "".join(character for character in name if character.isdigit())
                grade_number = int(digits) if digits else len(output) + 1
                record_id = f"GRD-{grade_number}"
                output.append(
                    (
                        record_id,
                        {
                            "id": record_id,
                            "name": name,
                            "level": grade_number,
                            "studentCount": sum(
                                1
                                for student in db.query(models.Student).all()
                                if student.grade == name
                            ),
                        },
                    )
                )
            return output
        output = []
        for index, (name, grade_teachers) in enumerate(sorted(subject_assignments.items()), 1):
            record_id = f"SUB-{index:02d}"
            output.append(
                (
                    record_id,
                    {
                        "id": record_id,
                        "name": name,
                        "code": "".join(word[0] for word in name.split()).upper(),
                        "grades": sorted(grade_teachers),
                        "assignedTeachers": sorted(
                            {teacher for values in grade_teachers.values() for teacher in values}
                        ),
                    },
                )
            )
        return output

    if category == "students":
        payloads = []
        for student in db.query(models.Student).all():
            student_id = _student_public_id(student.id)
            enrollments = student.enrollments
            class_grades = sorted({item.class_batch.grade_level for item in enrollments})
            subjects = sorted({item.class_batch.subject_name for item in enrollments})
            attendance = student.attendances
            attendance_pct = (
                round(
                    sum(1 for item in attendance if item.status.lower() == "present")
                    * 100
                    / len(attendance),
                    1,
                )
                if attendance
                else None
            )
            marks = student.test_marks
            average_marks = (
                round(sum(item.marks for item in marks) / len(marks), 1) if marks else None
            )
            guardian = (
                {
                    "fullName": student.parent.full_name,
                    "phone": student.parent.phone,
                    "email": student.parent.user_account.email if student.parent.user_account else student.parent_email,
                    "relationship": "Parent",
                }
                if student.parent
                else None
            )
            record_id = student_id
            student_payload = {
                "id": record_id,
                "fullName": student.full_name,
                "dateOfBirth": student.dob.isoformat() if student.dob else None,
                "grade": student.grade,
                "classGrade": class_grades[0] if class_grades else None,
                "subjects": subjects,
                "phone": student.phone,
                "email": student.user_account.email if student.user_account else "",
                "status": "active",
                "attendance": attendance_pct,
                "marks": average_marks,
                "riskStatus": "not-enough-data",
                "guardian": guardian,
                "coreStudentId": student.id,
            }
            student_payload["riskStatus"] = _calculate_risk(student_payload, db)
            payloads.append((record_id, student_payload))
        return payloads

    if category == "parents":
        return [
            (
                f"PAR-{parent.id:03d}",
                {
                    "id": f"PAR-{parent.id:03d}",
                    "fullName": parent.full_name,
                    "phone": parent.phone,
                    "email": parent.user_account.email if parent.user_account else "",
                    "linkedStudentIds": [_student_public_id(child.id) for child in parent.students],
                    "coreParentId": parent.id,
                },
            )
            for parent in db.query(models.Parent).all()
        ]

    if category == "schedules":
        payloads = []
        for schedule in db.query(models.Class_Schedule).all():
            batch = schedule.class_batch
            external_class_id = f"CLS-{batch.class_id:03d}"
            payloads.append(
                (
                    f"SCH-{schedule.schedule_id:03d}",
                    {
                        "id": f"SCH-{schedule.schedule_id:03d}",
                        "classId": external_class_id,
                        "className": batch.grade_level,
                        "classGrade": batch.grade_level,
                        "subject": batch.subject_name,
                        "teacherName": batch.teacher.full_name if batch.teacher else "",
                        "day": schedule.session_date.strftime("%A"),
                        "sessionDate": schedule.session_date.isoformat(),
                        "startTime": schedule.start_time,
                        "endTime": "",
                        "location": "",
                        "coreScheduleId": schedule.schedule_id,
                    },
                )
            )
        return payloads

    if category == "study-materials":
        return [
            (
                f"MAT-{material.id:03d}",
                {
                    "id": f"MAT-{material.id:03d}",
                    "title": material.title,
                    "subject": material.class_batch.subject_name,
                    "classGrade": material.class_batch.grade_level,
                    "uploadedBy": material.class_batch.teacher.full_name if material.class_batch.teacher else "",
                    "uploadDate": material.uploaded_at.date().isoformat() if material.uploaded_at else "",
                    "fileName": material.file_url.rsplit("/", 1)[-1],
                    "fileUrl": material.file_url,
                    "downloads": 0,
                    "description": "",
                    "coreMaterialId": material.id,
                },
            )
            for material in db.query(models.Tute_Material).all()
        ]

    if category == "attendance":
        return [
            (
                f"ATT-{record.id:03d}",
                {
                    "id": f"ATT-{record.id:03d}",
                    "studentId": _student_public_id(record.student_id),
                    "classGrade": record.schedule.class_batch.grade_level,
                    "date": record.schedule.session_date.isoformat(),
                    "status": record.status.lower(),
                    "remarks": "",
                    "coreAttendanceId": record.id,
                },
            )
            for record in db.query(models.Attendance).all()
        ]

    if category == "student-marks":
        return [
            (
                f"MRK-{mark.id:03d}",
                {
                    "id": f"MRK-{mark.id:03d}",
                    "studentId": _student_public_id(mark.student_id),
                    "subject": mark.subject_name,
                    "termNumber": mark.term_number,
                    "marks": mark.marks,
                    "assessmentType": "Term Test",
                    "coreMarkId": mark.id,
                },
            )
            for mark in db.query(models.Term_Test_Mark).all()
        ]
    return []


def _record(db: Session, category: str, external_id: str) -> FrontendRecord | None:
    _records(db, category)
    return (
        db.query(FrontendRecord)
        .filter(
            FrontendRecord.category == category,
            FrontendRecord.external_id == str(external_id),
        )
        .first()
    )


def _next_id(db: Session, category: str) -> str:
    prefix = _ID_PREFIXES[category]
    numbers = []
    for row in _records(db, category):
        suffix = row.external_id.rsplit("-", 1)[-1]
        if suffix.isdigit():
            numbers.append(int(suffix))
    next_number = max(numbers, default=(100 if category == "quizzes" else 0)) + 1
    width = 3 if category != "students" else 4
    if category == "students":
        return f"{prefix}-{date.today().year}-{next_number:04d}"
    return f"{prefix}-{next_number:0{width}d}"


def _create_record(
    db: Session,
    category: str,
    payload: dict[str, Any],
    *,
    external_id: str | None = None,
) -> dict[str, Any]:
    data = dict(payload)
    record_id = str(external_id or data.pop("id", None) or _next_id(db, category))
    if _record(db, category, record_id):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"{category} record {record_id} already exists.",
        )
    data["id"] = record_id
    row = FrontendRecord(category=category, external_id=record_id, payload=data)
    db.add(row)
    db.commit()
    db.refresh(row)
    return dict(row.payload)


def _save_record(db: Session, row: FrontendRecord, data: dict[str, Any]) -> dict[str, Any]:
    row.payload = data
    row.updated_at = datetime.now(timezone.utc).replace(tzinfo=None)
    db.commit()
    db.refresh(row)
    return dict(row.payload)


def _required_record(db: Session, category: str, record_id: str) -> FrontendRecord:
    row = _record(db, category, record_id)
    if row is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"{category} record {record_id} was not found.",
        )
    return row


def _get_api_user(request: Request, db: Session) -> models.User:
    token = request.cookies.get(COOKIE_NAME)
    authorization = request.headers.get("authorization", "")
    if authorization.lower().startswith("bearer "):
        token = authorization[7:].strip()
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication is required.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    try:
        claims = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email = claims.get("sub")
        if not email:
            raise jwt.InvalidTokenError("Missing subject")
    except jwt.PyJWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session is invalid or expired. Please sign in again.",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc
    user = db.query(models.User).filter(models.User.email == email).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="The account for this session no longer exists.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user


def require_frontend_roles(*allowed_roles: str) -> Callable[..., models.User]:
    def role_dependency(
        request: Request,
        db: Session = Depends(get_db),
    ) -> models.User:
        user = _get_api_user(request, db)
        if user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"This action requires one of these roles: {', '.join(allowed_roles)}.",
            )
        return user

    return role_dependency


def _user_response(user: models.User, db: Session) -> dict[str, Any]:
    matching_profiles = {
        "teacher": user.teacher_profile,
        "student": user.student_profile,
        "parent": user.parent_profile,
    }
    profile = matching_profiles.get(user.role)
    full_name = getattr(profile, "full_name", user.email.split("@", 1)[0])
    output: dict[str, Any] = {
        "id": f"USR-{user.id:03d}",
        "email": user.email,
        "role": user.role,
        "name": full_name,
        "avatar": None,
    }
    if getattr(profile, "phone", None):
        output["phone"] = profile.phone
    if user.role == "student" and profile is not None:
        student_record = next(
            (
                row.payload
                for row in _records(db, "students")
                if _email_matches(row.payload, user.email)
            ),
            None,
        )
        if student_record:
            output["studentId"] = student_record["id"]
            output["class"] = student_record.get("classGrade")
            output["subjects"] = student_record.get("subjects", [])
    if user.role == "parent" and profile is not None:
        parent_record = next(
            (
                row.payload
                for row in _records(db, "parents")
                if _email_matches(row.payload, user.email)
            ),
            None,
        )
        if parent_record:
            output["linkedStudents"] = parent_record.get("linkedStudentIds", [])
    if user.role == "teacher":
        teacher_record = next(
            (
                row.payload
                for row in _records(db, "teachers")
                if _email_matches(row.payload, user.email)
            ),
            None,
        )
        if teacher_record:
            output["subjects"] = teacher_record.get("subjects", [])
            output["classes"] = teacher_record.get("classes", [])
    return output


def _assert_parent_student_access(
    current_user: models.User,
    student_id: str,
    db: Session,
) -> None:
    parent = next(
        (
            row.payload
            for row in _records(db, "parents")
            if _email_matches(row.payload, current_user.email)
        ),
        None,
    )
    if parent is None or student_id not in parent.get("linkedStudentIds", []):
        raise HTTPException(status_code=403, detail="This student is not linked to your parent account.")


def _class_grades_for_user(current_user: models.User, db: Session) -> set[str]:
    if current_user.role == "student":
        student = next(
            (
                row.payload
                for row in _records(db, "students")
                if _email_matches(row.payload, current_user.email)
            ),
            None,
        )
        return {student["classGrade"]} if student and student.get("classGrade") else set()
    parent = next(
        (
            row.payload
            for row in _records(db, "parents")
            if _email_matches(row.payload, current_user.email)
        ),
        None,
    )
    linked_ids = parent.get("linkedStudentIds", []) if parent else []
    return {
        row.payload["classGrade"]
        for row in _records(db, "students")
        if row.external_id in linked_ids and row.payload.get("classGrade")
    }


@router.post("/auth/register", status_code=status.HTTP_201_CREATED)
def register_frontend_user(payload: dict[str, Any], db: Session = Depends(get_db)):
    email = str(payload.get("email", "")).strip().lower()
    password = payload.get("password")
    role = str(payload.get("role", "")).strip().lower()
    full_name = str(payload.get("fullName") or payload.get("full_name") or "").strip()
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email) or not password or not full_name:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="A valid email, password, and full name are required.",
        )
    if role not in {"student", "teacher", "parent"}:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Role must be student, teacher, or parent.",
        )
    if db.query(models.User).filter(models.User.email == email).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email is already registered.")
    if not isinstance(password, str) or not re.search(r"[A-Za-z]", password) or not re.search(r"\d", password) or len(password) < 8:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Password must be at least 8 characters and contain a letter and a number.",
        )
    linked_student_id = payload.get("studentId") or payload.get("student_id")
    if role == "parent" and linked_student_id and not _record(db, "students", str(linked_student_id)):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Student {linked_student_id} was not found.",
        )
    student_external_id = _next_id(db, "students") if role == "student" else None
    parent_external_id = _next_id(db, "parents") if role == "parent" else None

    from auth import get_password_hash

    dob = None
    if role == "student" and payload.get("dateOfBirth"):
        try:
            dob = date.fromisoformat(payload["dateOfBirth"])
        except (TypeError, ValueError) as exc:
            raise HTTPException(status_code=422, detail="dateOfBirth must use YYYY-MM-DD format.") from exc
    user = models.User(
        email=email,
        password_hash=get_password_hash(password),
        role=role,
    )
    db.add(user)
    db.flush()
    phone = payload.get("phone")
    if role == "student":
        profile = models.Student(
            user_id=user.id,
            full_name=full_name,
            phone=phone,
            dob=dob,
        )
        db.add(profile)
    elif role == "teacher":
        profile = models.Teacher(user_id=user.id, full_name=full_name, phone=phone)
        db.add(profile)
    else:
        profile = models.Parent(user_id=user.id, full_name=full_name, phone=phone)
        db.add(profile)
    db.commit()
    db.refresh(profile)
    if role == "student":
        student_payload = {
            "id": student_external_id,
            "fullName": full_name,
            "email": email,
            "phone": phone,
            "dateOfBirth": payload.get("dateOfBirth"),
            "gender": payload.get("gender"),
            "grade": payload.get("grade"),
            "classGrade": payload.get("classGrade"),
            "subjects": [],
            "status": "active",
            "attendance": None,
            "marks": None,
            "riskStatus": "not-enough-data",
            "coreStudentId": profile.id,
        }
        db.add(
            FrontendRecord(
                category="students",
                external_id=student_external_id,
                payload=student_payload,
            )
        )
        db.commit()
    elif role == "parent":
        parent_record_id = parent_external_id
        parent_payload = {
            "id": parent_record_id,
            "fullName": full_name,
            "email": email,
            "phone": phone,
            "linkedStudentIds": [],
            "coreParentId": profile.id,
        }
        db.add(
            FrontendRecord(
                category="parents",
                external_id=parent_record_id,
                payload=parent_payload,
            )
        )
        db.commit()
        if linked_student_id:
            _link_student(parent_record_id, str(linked_student_id), db, link=True)
    return {"success": True, "message": "Registration successful"}


@router.post("/auth/login")
def login_frontend_user(
    payload: dict[str, Any],
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    from auth import create_access_token, verify_password

    identifier = str(payload.get("identifier") or payload.get("email") or "").strip()
    password = payload.get("password")
    user = db.query(models.User).filter(models.User.email == identifier.lower()).first()
    if user is None and identifier:
        student_row = next(
            (
                row
                for row in _records(db, "students")
                if row.payload.get("id") == identifier
            ),
            None,
        )
        if student_row and student_row.payload.get("email"):
            user = (
                db.query(models.User)
                .filter(models.User.email == student_row.payload["email"].lower())
                .first()
            )
    if user is None or not password or not verify_password(password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email/student ID or password.",
        )

    token = create_access_token({"sub": user.email, "role": user.role})
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        httponly=True,
        secure=request.url.scheme == "https",
        samesite="lax",
        path="/api",
    )
    return {"user": _user_response(user, db), "token": token}


@router.post("/auth/logout")
def logout_frontend_user(response: Response, request: Request):
    response.delete_cookie(
        key=COOKIE_NAME,
        path="/api",
        httponly=True,
        secure=request.url.scheme == "https",
        samesite="lax",
    )
    return {"success": True}


@router.post("/auth/forgot-password")
def forgot_password(_: dict[str, Any]):
    raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail="Password reset email delivery is not configured on this server.",
    )


@router.post("/auth/change-password")
def change_password(
    payload: dict[str, Any],
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_frontend_roles("admin", "teacher", "student", "parent")),
):
    from auth import get_password_hash, verify_password

    current = payload.get("currentPassword") or payload.get("current_password")
    new = payload.get("newPassword") or payload.get("new_password")
    if not current or not verify_password(current, current_user.password_hash):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Current password is incorrect.")
    if not new or len(new) < 8:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="New password must be at least 8 characters long.",
        )
    current_user.password_hash = get_password_hash(new)
    db.commit()
    return {"success": True}


def _register_crud(
    path: str,
    category: str,
    *,
    read_roles: tuple[str, ...],
    write_roles: tuple[str, ...] | None = None,
) -> None:
    write_roles = write_roles or read_roles

    def list_items(
        db: Session = Depends(get_db),
        current_user: models.User = Depends(require_frontend_roles(*read_roles)),
    ):
        items = [dict(row.payload) for row in _records(db, category)]
        if category == "students" and current_user.role == "parent":
            parent = next(
                (
                    row.payload
                    for row in _records(db, "parents")
                    if _email_matches(row.payload, current_user.email)
                ),
                None,
            )
            linked_ids = set(parent.get("linkedStudentIds", [])) if parent else set()
            return [item for item in items if item.get("id") in linked_ids]
        if category == "students" and current_user.role == "teacher":
            classes = _teacher_classes(current_user, db)
            return [item for item in items if item.get("classGrade") in classes]
        if category == "classes" and current_user.role in {"student", "parent"}:
            grades = _class_grades_for_user(current_user, db)
            levels = _grade_levels_for_user(current_user, db)
            return [
                item
                for item in items
                if item.get("name") in grades or item.get("grade") in levels
            ]
        if category == "classes" and current_user.role == "teacher":
            classes = _teacher_classes(current_user, db)
            return [item for item in items if item.get("name") in classes]
        if category == "schedules" and current_user.role in {"student", "parent"}:
            grades = _class_grades_for_user(current_user, db)
            levels = _grade_levels_for_user(current_user, db)
            return [
                item
                for item in items
                if item.get("classGrade") in grades
                or item.get("className") in grades
                or item.get("grade") in levels
            ]
        if category == "schedules" and current_user.role == "teacher":
            classes = _teacher_classes(current_user, db)
            return [
                item
                for item in items
                if item.get("classGrade") in classes or item.get("className") in classes
            ]
        if category == "study-materials" and current_user.role == "teacher":
            classes = _teacher_classes(current_user, db)
            return [item for item in items if item.get("classGrade") in classes]
        if category == "study-materials" and current_user.role in {"student", "parent"}:
            allowed_class_grades = _class_grades_for_user(current_user, db)
            return [item for item in items if item.get("classGrade") in allowed_class_grades]
        return items

    def get_item(
        record_id: str,
        db: Session = Depends(get_db),
        current_user: models.User = Depends(require_frontend_roles(*read_roles)),
    ):
        row = _required_record(db, category, record_id)
        if category == "students" and current_user.role == "parent":
            _assert_parent_student_access(current_user, record_id, db)
        if category == "students" and current_user.role == "teacher":
            _assert_teacher_class_access(current_user, row.payload.get("classGrade"), db)
        if category == "study-materials" and current_user.role in {"student", "parent"}:
            if row.payload.get("classGrade") not in _class_grades_for_user(current_user, db):
                raise HTTPException(status_code=403, detail="This material is not assigned to your classes.")
        return dict(row.payload)

    def create_item(
        payload: dict[str, Any],
        db: Session = Depends(get_db),
        current_user: models.User = Depends(require_frontend_roles(*write_roles)),
    ):
        if category == "study-materials":
            _assert_teacher_class_access(current_user, payload.get("classGrade"), db)
        _validate_record_payload(category, payload)
        return _create_record(db, category, payload)

    def update_item(
        record_id: str,
        payload: dict[str, Any],
        db: Session = Depends(get_db),
        current_user: models.User = Depends(require_frontend_roles(*write_roles)),
    ):
        row = _required_record(db, category, record_id)
        updated = {**row.payload, **payload, "id": row.external_id}
        if category == "study-materials":
            _assert_teacher_class_access(current_user, updated.get("classGrade"), db)
        _validate_record_payload(category, updated)
        return _save_record(db, row, updated)

    def delete_item(
        record_id: str,
        db: Session = Depends(get_db),
        _: models.User = Depends(require_frontend_roles(*write_roles)),
    ):
        row = _required_record(db, category, record_id)
        db.delete(row)
        db.commit()
        return {"success": True}

    router.add_api_route(path, list_items, methods=["GET"], name=f"list_{category}")
    router.add_api_route(f"{path}/{{record_id}}", get_item, methods=["GET"], name=f"get_{category}")
    router.add_api_route(path, create_item, methods=["POST"], status_code=201, name=f"create_{category}")
    router.add_api_route(f"{path}/{{record_id}}", update_item, methods=["PUT"], name=f"update_{category}")
    router.add_api_route(f"{path}/{{record_id}}", delete_item, methods=["DELETE"], name=f"delete_{category}")


_register_crud("/teachers", "teachers", read_roles=("admin",), write_roles=("admin",))
_register_crud("/students", "students", read_roles=("admin", "teacher", "parent"), write_roles=("admin",))
_register_crud("/grades", "grades", read_roles=("admin",), write_roles=("admin",))
_register_crud("/subjects", "subjects", read_roles=("admin",), write_roles=("admin",))
_register_crud("/classes", "classes", read_roles=("admin", "teacher", "student", "parent"), write_roles=("admin",))
_register_crud("/parents", "parents", read_roles=("admin",), write_roles=("admin",))
_register_crud("/schedules", "schedules", read_roles=("admin", "teacher", "student", "parent"), write_roles=("admin",))
_register_crud("/study-materials", "study-materials", read_roles=("admin", "teacher", "student", "parent"), write_roles=("admin", "teacher"))


def _validate_record_payload(category: str, payload: dict[str, Any]) -> None:
    if category == "students":
        for field in ("attendance", "marks"):
            value = payload.get(field)
            if value is not None:
                try:
                    number = float(value)
                except (TypeError, ValueError) as exc:
                    raise HTTPException(status_code=422, detail=f"{field} must be a number from 0 to 100.") from exc
                if not 0 <= number <= 100:
                    raise HTTPException(status_code=422, detail=f"{field} must be between 0 and 100.")


def _register_toggle_status(path: str, category: str) -> None:
    def toggle_status(
        record_id: str,
        db: Session = Depends(get_db),
        _: models.User = Depends(require_frontend_roles("admin")),
    ):
        row = _required_record(db, category, record_id)
        data = dict(row.payload)
        data["status"] = "inactive" if data.get("status", "active") == "active" else "active"
        return _save_record(db, row, data)

    router.add_api_route(
        f"{path}/{{record_id}}/toggle-status",
        toggle_status,
        methods=["PATCH"],
        name=f"toggle_{category}_status",
    )


_register_toggle_status("/teachers", "teachers")
_register_toggle_status("/students", "students")


@router.get("/academic-structure")
def get_academic_structure(
    db: Session = Depends(get_db),
    _: models.User = Depends(require_frontend_roles("admin", "teacher")),
):
    return {
        "grades": [dict(row.payload) for row in _records(db, "grades")],
        "subjects": [dict(row.payload) for row in _records(db, "subjects")],
        "classes": [dict(row.payload) for row in _records(db, "classes")],
    }


@router.get("/students/{student_id}/details")
def get_student_details(
    student_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_frontend_roles("admin", "teacher", "parent")),
):
    if current_user.role == "parent":
        _assert_parent_student_access(current_user, student_id, db)
    student = dict(_required_record(db, "students", student_id).payload)
    if current_user.role == "teacher":
        _assert_teacher_class_access(current_user, student.get("classGrade"), db)
    linked_parent = next(
        (
            dict(row.payload)
            for row in _records(db, "parents")
            if student_id in row.payload.get("linkedStudentIds", [])
        ),
        None,
    )
    attendance = [
        row.payload
        for row in _records(db, "attendance")
        if row.payload.get("studentId") == student_id
    ]
    marks = [
        row.payload
        for row in _records(db, "student-marks")
        if row.payload.get("studentId") == student_id
    ]
    quizzes = [
        row.payload
        for row in _records(db, "quiz-submissions")
        if row.payload.get("studentId") == student_id
    ]
    risk_history = [
        row.payload
        for row in _records(db, "risk-history")
        if row.payload.get("studentId") == student_id
    ]
    return {
        "student": student,
        "parent": (
            {
                "fullName": linked_parent.get("fullName"),
                "phone": linked_parent.get("phone"),
                "email": linked_parent.get("email"),
            }
            if linked_parent
            else student.get("guardian")
        ),
        "attendance": attendance,
        "marks": marks,
        "quizzes": quizzes,
        "riskHistory": risk_history,
    }


def _link_student(parent_id: str, student_id: str, db: Session, *, link: bool):
    parent_row = _required_record(db, "parents", parent_id)
    _required_record(db, "students", student_id)
    parent = dict(parent_row.payload)
    linked = list(parent.get("linkedStudentIds", []))
    if link:
        if student_id not in linked:
            linked.append(student_id)
    else:
        linked = [existing for existing in linked if existing != student_id]
    parent["linkedStudentIds"] = linked
    _save_record(db, parent_row, parent)

    student_row = _required_record(db, "students", student_id)
    student = dict(student_row.payload)
    if link:
        student["guardian"] = {
            "fullName": parent.get("fullName"),
            "phone": parent.get("phone"),
            "email": parent.get("email"),
            "relationship": "Parent",
        }
    other_parent = next(
        (
            row.payload
            for row in _records(db, "parents")
            if row.external_id != parent_id
            and student_id in row.payload.get("linkedStudentIds", [])
        ),
        None,
    )
    if not link and not other_parent:
        student["guardian"] = None
    elif not link and other_parent:
        student["guardian"] = {
            "fullName": other_parent.get("fullName"),
            "phone": other_parent.get("phone"),
            "email": other_parent.get("email"),
            "relationship": "Parent",
        }
    _save_record(db, student_row, student)
    if student.get("coreStudentId"):
        core_student = (
            db.query(models.Student)
            .filter(models.Student.id == student["coreStudentId"])
            .first()
        )
        if core_student is not None:
            core_student.parent_id = (
                parent.get("coreParentId")
                if link
                else other_parent.get("coreParentId") if other_parent else None
            )
            db.commit()
    return {"success": True, "parent": parent}


@router.post("/parents/{parent_id}/link-student")
def link_student_to_parent(
    parent_id: str,
    payload: dict[str, Any],
    db: Session = Depends(get_db),
    _: models.User = Depends(require_frontend_roles("admin")),
):
    student_id = payload.get("studentId") or payload.get("student_id")
    if not student_id:
        raise HTTPException(status_code=422, detail="studentId is required.")
    return _link_student(parent_id, str(student_id), db, link=True)


@router.post("/parents/{parent_id}/unlink-student")
def unlink_student_from_parent(
    parent_id: str,
    payload: dict[str, Any],
    db: Session = Depends(get_db),
    _: models.User = Depends(require_frontend_roles("admin")),
):
    student_id = payload.get("studentId") or payload.get("student_id")
    if not student_id:
        raise HTTPException(status_code=422, detail="studentId is required.")
    return _link_student(parent_id, str(student_id), db, link=False)


@router.get("/risk-rules")
def get_risk_rules(
    db: Session = Depends(get_db),
    _: models.User = Depends(require_frontend_roles("admin")),
):
    return _load_risk_rules(db)


def _load_risk_rules(db: Session) -> dict[str, Any]:
    setting = db.query(FrontendSetting).filter(FrontendSetting.key == "risk-rules").first()
    if setting is None:
        return {
            "thresholds": {
                "attendance": {"safe": 80, "warning": 60},
                "marks": {"safe": 50, "warning": 40},
            },
            "weighting": {"quiz": 0.2, "monthly": 0.3, "term": 0.5},
            "reviewPeriodDays": 30,
        }
    return setting.value


@router.put("/risk-rules")
def update_risk_rules(
    payload: dict[str, Any],
    db: Session = Depends(get_db),
    _: models.User = Depends(require_frontend_roles("admin")),
):
    current = _load_risk_rules(db)
    thresholds = payload.get("thresholds", {})
    weighting = payload.get("weighting", {})
    if not isinstance(thresholds, dict) or not isinstance(weighting, dict):
        raise HTTPException(status_code=422, detail="thresholds and weighting must be objects.")
    for metric in ("attendance", "marks"):
        if metric in thresholds:
            values = thresholds[metric]
            if not isinstance(values, dict):
                raise HTTPException(status_code=422, detail=f"{metric} thresholds must be an object.")
            try:
                safe = float(values.get("safe", current["thresholds"][metric]["safe"]))
                warning = float(values.get("warning", current["thresholds"][metric]["warning"]))
            except (TypeError, ValueError) as exc:
                raise HTTPException(status_code=422, detail=f"{metric} thresholds must be numbers.") from exc
            if not (0 <= warning < safe <= 100):
                raise HTTPException(
                    status_code=422,
                    detail=f"{metric} thresholds must satisfy 0 <= warning < safe <= 100.",
                )
    if weighting:
        try:
            normalized = [
                float(weighting.get(key, current["weighting"][key]))
                for key in ("quiz", "monthly", "term")
            ]
        except (TypeError, ValueError) as exc:
            raise HTTPException(status_code=422, detail="Risk weights must be numbers.") from exc
        if any(value < 0 for value in normalized) or abs(sum(normalized) - 1) > 0.001:
            raise HTTPException(
                status_code=422,
                detail="Risk weights must be non-negative and sum to 1.",
            )
    if "reviewPeriodDays" in payload:
        try:
            review_period = int(payload["reviewPeriodDays"])
        except (TypeError, ValueError) as exc:
            raise HTTPException(status_code=422, detail="reviewPeriodDays must be a positive integer.") from exc
        if review_period < 1:
            raise HTTPException(status_code=422, detail="reviewPeriodDays must be a positive integer.")
    merged = {
        **current,
        **{key: value for key, value in payload.items() if key not in {"thresholds", "weighting"}},
        "thresholds": {
            **current["thresholds"],
            **{
                metric: {**current["thresholds"][metric], **thresholds.get(metric, {})}
                for metric in ("attendance", "marks")
            },
        },
        "weighting": {**current["weighting"], **weighting},
    }
    if "reviewPeriodDays" in payload:
        merged["reviewPeriodDays"] = review_period
    for metric, values in thresholds.items():
        if metric in {"attendance", "marks"}:
            merged["thresholds"][metric] = {
                **merged["thresholds"][metric],
                **{key: float(value) for key, value in values.items() if key in {"safe", "warning"}},
            }
    if weighting:
        merged["weighting"] = dict(zip(("quiz", "monthly", "term"), normalized))
    setting = db.query(FrontendSetting).filter(FrontendSetting.key == "risk-rules").first()
    if setting is None:
        setting = FrontendSetting(key="risk-rules", value=merged)
        db.add(setting)
    else:
        setting.value = merged
    db.commit()
    return merged


def _calculate_risk(student: dict[str, Any], db: Session) -> str:
    attendance = student.get("attendance")
    marks = student.get("marks")
    if attendance is None or marks is None:
        return "not-enough-data"
    rules = _load_risk_rules(db)
    thresholds = rules["thresholds"]
    if float(attendance) < thresholds["attendance"]["warning"] or float(marks) < thresholds["marks"]["warning"]:
        return "at-risk"
    if float(attendance) < thresholds["attendance"]["safe"] or float(marks) < thresholds["marks"]["safe"]:
        return "warning"
    return "safe"


@router.get("/alerts")
def list_alerts(
    db: Session = Depends(get_db),
    _: models.User = Depends(require_frontend_roles("admin")),
):
    return [dict(row.payload) for row in _records(db, "alerts")]


@router.post("/alerts", status_code=201)
def create_alert(
    payload: dict[str, Any],
    db: Session = Depends(get_db),
    _: models.User = Depends(require_frontend_roles("admin", "teacher")),
):
    alert = {
        **payload,
        "timestamp": payload.get("timestamp") or datetime.now(timezone.utc).isoformat(),
        "deliveryResult": payload.get("deliveryResult") or "Not configured",
    }
    return _create_record(db, "alerts", alert)


@router.post("/alerts/{alert_id}/resend")
def resend_alert(
    alert_id: str,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_frontend_roles("admin")),
):
    _required_record(db, "alerts", alert_id)
    raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail="SMS/email delivery is not configured on this server; the alert was not sent.",
    )


def _update_student_risk(db: Session, student: dict[str, Any]) -> dict[str, Any]:
    attendance_rows = [
        row.payload
        for row in _records(db, "attendance")
        if row.payload.get("studentId") == student["id"]
    ]
    marks_rows = [
        row.payload
        for row in _records(db, "student-marks")
        if row.payload.get("studentId") == student["id"]
    ]
    if attendance_rows:
        student["attendance"] = round(
            sum(1 for row in attendance_rows if row.get("status", "").lower() == "present")
            * 100
            / len(attendance_rows),
            1,
        )
    if marks_rows:
        student["marks"] = round(
            sum(float(row["marks"]) for row in marks_rows) / len(marks_rows),
            1,
        )
    student["riskStatus"] = _calculate_risk(student, db)
    student_row = _required_record(db, "students", student["id"])
    _save_record(db, student_row, student)
    _create_record(
        db,
        "risk-history",
        {
            "studentId": student["id"],
            "riskStatus": student["riskStatus"],
            "attendance": student.get("attendance"),
            "marks": student.get("marks"),
            "recordedAt": datetime.now(timezone.utc).isoformat(),
        },
    )
    return student


@router.get("/attendance")
def get_attendance_for_class(
    classGrade: str,
    date: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_frontend_roles("admin", "teacher")),
):
    _assert_teacher_class_access(current_user, classGrade, db)
    students = [
        row.payload
        for row in _records(db, "students")
        if row.payload.get("classGrade") == classGrade
    ]
    records = {
        row.payload["studentId"]: row.payload
        for row in _records(db, "attendance")
        if row.payload.get("classGrade") == classGrade
        and row.payload.get("date") == date
    }
    return [
        {
            "studentId": student["id"],
            "fullName": student.get("fullName", ""),
            "classGrade": classGrade,
            "status": records.get(student["id"], {}).get("status", "present"),
            "remarks": records.get(student["id"], {}).get("remarks", ""),
        }
        for student in students
    ]


@router.post("/attendance/batch")
def save_attendance_batch(
    payload: dict[str, Any],
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_frontend_roles("admin", "teacher")),
):
    class_grade = payload.get("classGrade")
    session_date = payload.get("date")
    records = payload.get("records")
    if not class_grade or not session_date or not isinstance(records, list):
        raise HTTPException(
            status_code=422,
            detail="classGrade, date, and a records array are required.",
        )
    _assert_teacher_class_access(current_user, class_grade, db)
    try:
        date.fromisoformat(session_date)
    except (TypeError, ValueError) as exc:
        raise HTTPException(status_code=422, detail="date must use YYYY-MM-DD format.") from exc

    validated: list[tuple[str, dict[str, Any]]] = []
    seen_student_ids: set[str] = set()
    for item in records:
        student_id = str(item.get("studentId") or item.get("student_id") or "")
        if student_id in seen_student_ids:
            raise HTTPException(
                status_code=422,
                detail=f"Student {student_id} appears more than once in this attendance batch.",
            )
        seen_student_ids.add(student_id)
        student_row = _record(db, "students", student_id)
        if student_row is None or student_row.payload.get("classGrade") != class_grade:
            raise HTTPException(
                status_code=422,
                detail=f"Student {student_id} is not registered in {class_grade}.",
            )
        attendance_status = str(item.get("status", "")).lower()
        if attendance_status not in {"present", "absent", "late", "excused"}:
            raise HTTPException(
                status_code=422,
                detail="Attendance status must be present, absent, late, or excused.",
            )
        validated.append((student_id, item))

    for row in _records(db, "attendance"):
        if row.payload.get("classGrade") == class_grade and row.payload.get("date") == session_date:
            db.delete(row)
    db.flush()
    for student_id, item in validated:
        _create_record(
            db,
            "attendance",
            {
                "studentId": student_id,
                "classGrade": class_grade,
                "date": session_date,
                "status": str(item["status"]).lower(),
                "remarks": item.get("remarks", ""),
            },
        )
    for student_id, _ in validated:
        student_row = _required_record(db, "students", student_id)
        _update_student_risk(db, dict(student_row.payload))
    return {
        "success": True,
        "count": len(validated),
        "riskReevaluated": True,
    }


@router.get("/marks/verification-queue")
def get_marks_verification_queue(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_frontend_roles("admin", "teacher")),
):
    items = [dict(row.payload) for row in _records(db, "marks")]
    if current_user.role == "teacher":
        classes = _teacher_classes(current_user, db)
        return [item for item in items if item.get("classGrade") in classes]
    return items


@router.post("/marks/student-submission", status_code=201)
def submit_student_mark(
    payload: dict[str, Any],
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_frontend_roles("student")),
):
    student_id = str(payload.get("studentId") or payload.get("student_id") or "")
    student_row = _required_record(db, "students", student_id)
    if not _email_matches(student_row.payload, current_user.email):
        raise HTTPException(status_code=403, detail="You may submit marks only for your own account.")
    submitted = payload.get("submittedMarks")
    maximum = payload.get("maxMarks", 100)
    try:
        submitted_value = float(submitted)
        maximum_value = float(maximum)
    except (TypeError, ValueError) as exc:
        raise HTTPException(status_code=422, detail="submittedMarks and maxMarks must be numeric.") from exc
    if maximum_value <= 0 or submitted_value < 0 or submitted_value > maximum_value:
        raise HTTPException(status_code=422, detail="submittedMarks and a positive maxMarks are required.")
    submission = {
        **payload,
        "studentId": student_id,
        "studentName": student_row.payload.get("fullName"),
        "submissionDate": date.today().isoformat(),
        "status": "pending",
        "submittedMarks": submitted_value,
        "maxMarks": maximum_value,
    }
    return _create_record(db, "marks", submission)


@router.get("/marks/student-submissions")
def get_student_mark_submissions(
    studentId: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_frontend_roles("admin", "teacher", "student", "parent")),
):
    rows = [row.payload for row in _records(db, "marks") if row.payload.get("studentId") == studentId]
    if current_user.role == "student":
        student = next(
            (row.payload for row in _records(db, "students") if _email_matches(row.payload, current_user.email)),
            None,
        )
        if student is None or student["id"] != studentId:
            raise HTTPException(status_code=403, detail="You may view only your own submissions.")
    elif current_user.role == "parent":
        linked = any(
            studentId in row.payload.get("linkedStudentIds", [])
            and _email_matches(row.payload, current_user.email)
            for row in _records(db, "parents")
        )
        if not linked:
            raise HTTPException(status_code=403, detail="This student is not linked to your account.")
    return rows


def _set_mark_review_status(
    mark_id: str,
    db: Session,
    *,
    status_text: str,
    reason: str | None = None,
):
    mark_row = _required_record(db, "marks", mark_id)
    mark = dict(mark_row.payload)
    mark["status"] = status_text
    if reason is not None:
        mark["rejectionReason"] = reason
    _save_record(db, mark_row, mark)
    if status_text == "verified":
        student_row = _required_record(db, "students", mark["studentId"])
        student = dict(student_row.payload)
        submitted = float(mark["submittedMarks"])
        max_marks = float(mark.get("maxMarks") or 100)
        normalized_marks = submitted / max_marks * 100
        previous = student.get("marks")
        student["marks"] = round((float(previous) + normalized_marks) / 2) if previous is not None else round(normalized_marks)
        student["riskStatus"] = _calculate_risk(student, db)
        _save_record(db, student_row, student)
    return {"success": True, "item": mark}


@router.post("/marks/verification-queue/{mark_id}/verify")
def verify_submitted_mark(
    mark_id: str,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_frontend_roles("admin", "teacher")),
):
    return _set_mark_review_status(mark_id, db, status_text="verified")


@router.post("/marks/verification-queue/{mark_id}/reject")
def reject_submitted_mark(
    mark_id: str,
    payload: dict[str, Any],
    db: Session = Depends(get_db),
    _: models.User = Depends(require_frontend_roles("admin", "teacher")),
):
    return _set_mark_review_status(
        mark_id,
        db,
        status_text="rejected",
        reason=str(payload.get("reason", "")),
    )


@router.post("/marks/teacher-entry")
def save_teacher_marks(
    payload: list[dict[str, Any]],
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_frontend_roles("admin", "teacher")),
):
    updated = []
    for entry in payload:
        student_id = str(entry.get("studentId") or entry.get("student_id") or "")
        student_row = _required_record(db, "students", student_id)
        _assert_teacher_class_access(current_user, student_row.payload.get("classGrade"), db)
        try:
            entered_marks = float(entry.get("marks", -1))
            max_score = float(entry.get("maxScore", 100))
        except (TypeError, ValueError) as exc:
            raise HTTPException(status_code=422, detail=f"Marks for {student_id} must be numeric.") from exc
        if max_score <= 0 or not 0 <= entered_marks <= max_score:
            raise HTTPException(
                status_code=422,
                detail=f"Marks for {student_id} must be between 0 and maxScore.",
            )
        marks = round(entered_marks / max_score * 100, 2)
        student = dict(student_row.payload)
        student["marks"] = marks
        student["riskStatus"] = _calculate_risk(student, db)
        _save_record(db, student_row, student)
        _create_record(
            db,
            "student-marks",
            {
                "studentId": student_id,
                "marks": marks,
                "subject": entry.get("subject"),
                "termNumber": entry.get("termNumber"),
                "recordedAt": datetime.now(timezone.utc).isoformat(),
            },
        )
        updated.append(student_id)
    return {"success": True, "count": len(updated)}


@router.get("/quizzes")
def get_quizzes(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_frontend_roles("admin", "teacher", "student", "parent")),
):
    quizzes = [dict(row.payload) for row in _records(db, "quizzes")]
    if current_user.role in {"student", "parent"}:
        grades = _class_grades_for_user(current_user, db)
        quizzes = [
            quiz
            for quiz in quizzes
            if quiz.get("classGrade") in grades and quiz.get("status", "active") == "active"
        ]
    return quizzes


@router.post("/quizzes", status_code=201)
def create_quiz(
    payload: dict[str, Any],
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_frontend_roles("admin", "teacher")),
):
    _assert_teacher_class_access(current_user, payload.get("classGrade"), db)
    quiz = {**payload, "status": payload.get("status", "active")}
    quiz["questionsCount"] = int(quiz.get("questionsCount", 0))
    return _create_record(db, "quizzes", quiz)


@router.get("/question-bank")
def get_question_bank(
    db: Session = Depends(get_db),
    _: models.User = Depends(require_frontend_roles("admin", "teacher")),
):
    return [dict(row.payload) for row in _records(db, "questions")]


@router.post("/question-bank", status_code=201)
def create_question(
    payload: dict[str, Any],
    db: Session = Depends(get_db),
    _: models.User = Depends(require_frontend_roles("admin", "teacher")),
):
    options = payload.get("options")
    correct = payload.get("correctOptionIndex")
    if not isinstance(options, list) or not options or not isinstance(correct, int) or not 0 <= correct < len(options):
        raise HTTPException(status_code=422, detail="Question requires options and a valid correctOptionIndex.")
    return _create_record(db, "questions", payload)


@router.put("/question-bank/{question_id}")
def update_question(
    question_id: str,
    payload: dict[str, Any],
    db: Session = Depends(get_db),
    _: models.User = Depends(require_frontend_roles("admin", "teacher")),
):
    row = _required_record(db, "questions", question_id)
    updated = {**row.payload, **payload, "id": question_id}
    options = updated.get("options")
    correct = updated.get("correctOptionIndex")
    if not isinstance(options, list) or not isinstance(correct, int) or not 0 <= correct < len(options):
        raise HTTPException(status_code=422, detail="Question requires options and a valid correctOptionIndex.")
    return _save_record(db, row, updated)


@router.delete("/question-bank/{question_id}")
def delete_question(
    question_id: str,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_frontend_roles("admin", "teacher")),
):
    row = _required_record(db, "questions", question_id)
    db.delete(row)
    db.commit()
    return {"success": True}


@router.get("/quiz-submissions")
def get_quiz_submissions(
    quizId: str = "",
    db: Session = Depends(get_db),
    _: models.User = Depends(require_frontend_roles("admin", "teacher")),
):
    return [
        dict(row.payload)
        for row in _records(db, "quiz-submissions")
        if not quizId or row.payload.get("quizId") == quizId
    ]


@router.get("/quizzes/{quiz_id}/questions")
def get_quiz_questions(
    quiz_id: str,
    count: int = 10,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_frontend_roles("admin", "teacher", "student")),
):
    if count < 1 or count > 50:
        raise HTTPException(status_code=422, detail="count must be between 1 and 50.")
    quiz_row = _record(db, "quizzes", quiz_id)
    if quiz_row is None:
        raise HTTPException(status_code=404, detail=f"Quiz {quiz_id} was not found.")
    quiz = quiz_row.payload
    if current_user.role == "student":
        grades = _class_grades_for_user(current_user, db)
        if quiz.get("classGrade") not in grades:
            raise HTTPException(status_code=403, detail="This quiz is not assigned to your class.")
    pool = [
        row.payload
        for row in _records(db, "questions")
        if not quiz.get("subject") or row.payload.get("subject") == quiz.get("subject")
    ]
    if not pool:
        raise HTTPException(status_code=404, detail="No questions are available for this quiz.")
    import random

    chosen = random.sample(pool, min(count, len(pool)))
    return [{**question, "id": f"Q-{index + 1}-{question['id']}"} for index, question in enumerate(chosen)]


@router.post("/quizzes/submit", status_code=201)
def submit_quiz_attempt(
    payload: dict[str, Any],
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_frontend_roles("student")),
):
    quiz_id = str(payload.get("quizId") or "")
    quiz_row = _required_record(db, "quizzes", quiz_id)
    student_id = str(payload.get("studentId") or "")
    student_row = _required_record(db, "students", student_id)
    if not _email_matches(student_row.payload, current_user.email):
        raise HTTPException(status_code=403, detail="You may submit quiz attempts only for your own account.")
    if quiz_row.payload.get("classGrade") != student_row.payload.get("classGrade"):
        raise HTTPException(status_code=403, detail="This quiz is not assigned to your class.")
    quiz_questions = payload.get("questions")
    answers = payload.get("answers")
    if not isinstance(quiz_questions, list) or not isinstance(answers, dict):
        raise HTTPException(status_code=422, detail="A quiz attempt must include its questions and answers.")
    computed_score = 0.0
    computed_total = 0.0
    correct_count = 0
    for index, question in enumerate(quiz_questions):
        if not isinstance(question, dict):
            raise HTTPException(status_code=422, detail="Each submitted question must be an object.")
        question_id = str(question.get("id", ""))
        parts = question_id.split("-")
        bank_id = "-".join(parts[2:]) if len(parts) >= 3 and parts[0] == "Q" else question_id
        question_row = _required_record(db, "questions", bank_id)
        bank_question = question_row.payload
        points = float(bank_question.get("marks", 4))
        computed_total += points
        submitted_index = answers.get(str(index), answers.get(index))
        if submitted_index is not None:
            try:
                is_correct = int(submitted_index) == int(bank_question["correctOptionIndex"])
            except (TypeError, ValueError) as exc:
                raise HTTPException(status_code=422, detail="Answer selections must be option indexes.") from exc
            if is_correct:
                computed_score += points
                correct_count += 1
    if computed_total <= 0:
        raise HTTPException(status_code=422, detail="Quiz total marks must be greater than zero.")
    percentage = round(computed_score / computed_total * 100)
    submission = {
        **payload,
        "quizTitle": quiz_row.payload.get("title"),
        "studentName": student_row.payload.get("fullName"),
        "classGrade": student_row.payload.get("classGrade"),
        "score": computed_score,
        "totalMarks": computed_total,
        "percentage": percentage,
        "status": "Passed" if percentage >= 50 else "Failed",
        "correctCount": correct_count,
        "totalQuestions": len(quiz_questions),
        "submittedAt": datetime.now(timezone.utc).isoformat(),
    }
    return _create_record(db, "quiz-submissions", submission)
