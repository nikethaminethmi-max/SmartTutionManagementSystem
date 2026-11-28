"""Create the documented demo accounts in a development database."""

from sqlalchemy.orm import Session

import models
from auth import get_password_hash
from compat_models import FrontendRecord
from database import Base, SessionLocal, SQLALCHEMY_DATABASE_URL, engine
from frontend_api import _next_id, _records


DEMO_ACCOUNTS = (
    ("admin@classcore.lk", "admin123", "admin", "Ruwan Jayawardena", "0771234567"),
    ("teacher@classcore.lk", "teacher123", "teacher", "Nimal Perera", "0772345678"),
    ("student@classcore.lk", "student123", "student", "Kasun Silva", "0773456789"),
    ("parent@classcore.lk", "parent123", "parent", "Chaminda Silva", "0774567890"),
)


def seed_demo_accounts(db: Session) -> None:
    existing = {
        account[0]: db.query(models.User).filter(models.User.email == account[0]).first()
        for account in DEMO_ACCOUNTS
    }
    existing_count = sum(user is not None for user in existing.values())
    if existing_count == len(DEMO_ACCOUNTS):
        student = next(
            (row.payload for row in _records(db, "students")
             if row.payload.get("email") == "student@classcore.lk"),
            None,
        )
        print("Demo accounts already exist; passwords were not changed.")
        if student:
            print(f"Student demo ID: {student['id']}")
        return
    if existing_count:
        found = ", ".join(email for email, user in existing.items() if user is not None)
        raise RuntimeError(
            f"Some demo accounts already exist ({found}); refusing to create a partial set."
        )

    student_id = _next_id(db, "students")
    teacher_id = _next_id(db, "teachers")
    parent_id = _next_id(db, "parents")
    created_profiles = {}

    for email, password, role, full_name, phone in DEMO_ACCOUNTS:
        user = models.User(
            email=email,
            password_hash=get_password_hash(password),
            role=role,
        )
        db.add(user)
        db.flush()

        if role == "admin":
            continue
        if role == "teacher":
            profile = models.Teacher(user_id=user.id, full_name=full_name, phone=phone)
            record = FrontendRecord(
                category="teachers",
                external_id=teacher_id,
                payload={
                    "id": teacher_id,
                    "name": full_name,
                    "email": email,
                    "phone": phone,
                    "subjects": ["Mathematics", "Science"],
                    "classes": ["Grade 10-A", "Grade 11-B"],
                    "status": "active",
                },
            )
        elif role == "student":
            profile = models.Student(
                user_id=user.id,
                full_name=full_name,
                phone=phone,
                grade="Grade 10",
            )
            record = FrontendRecord(
                category="students",
                external_id=student_id,
                payload={
                    "id": student_id,
                    "fullName": full_name,
                    "email": email,
                    "phone": phone,
                    "grade": "Grade 10",
                    "classGrade": "Grade 10-A",
                    "subjects": ["Mathematics", "Science", "English", "ICT"],
                    "status": "active",
                    "attendance": None,
                    "marks": None,
                    "riskStatus": "not-enough-data",
                },
            )
        else:
            profile = models.Parent(user_id=user.id, full_name=full_name, phone=phone)
            record = FrontendRecord(
                category="parents",
                external_id=parent_id,
                payload={
                    "id": parent_id,
                    "fullName": full_name,
                    "email": email,
                    "phone": phone,
                    "linkedStudentIds": [student_id],
                },
            )
        db.add(profile)
        db.flush()
        record.payload.update({"core" + role.title() + "Id": profile.id})
        db.add(record)
        created_profiles[role] = profile

    created_profiles["student"].parent_id = created_profiles["parent"].id
    db.commit()
    print("Created local demo accounts:")
    for email, _, role, _, _ in DEMO_ACCOUNTS:
        print(f"  {role}: {email}")
    print(f"Student demo ID: {student_id}")


if __name__ == "__main__":
    if not SQLALCHEMY_DATABASE_URL.startswith("sqlite"):
        raise SystemExit(
            "Demo accounts are for local development only. "
            "This command only runs against a SQLite database."
        )
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as session:
        try:
            seed_demo_accounts(session)
        except Exception:
            session.rollback()
            raise
