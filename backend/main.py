import os

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from database import engine, get_db
import models
import schemas
import auth
from frontend_api import router as frontend_api_router

# ── Phase 2: Role-based API routers ─────────────────────────────────────────
from routers import admin as admin_router
from routers import teacher as teacher_router
from routers import student as student_router
from routers import parent as parent_router  # Phase 5

models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Tuition Management System API",
    description="Backend API for the TMS — supports Admin, Teacher, and Student roles.",
    version="2.0.0",
)

# ── CORS ─────────────────────────────────────────────────────────────────────
default_cors_origins = {
    "http://localhost:5173",
    "http://127.0.0.1:5173",
}
configured_cors_origins = {
    origin.strip().rstrip("/")
    for origin in os.getenv("CORS_ORIGINS", "").split(",")
    if origin.strip()
}
app.add_middleware(
    CORSMiddleware,
    allow_origins=sorted(default_cors_origins | configured_cors_origins),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Register routers ─────────────────────────────────────────────────────────
app.include_router(admin_router.router)    # /admin/*
app.include_router(teacher_router.router)  # /teacher/*
app.include_router(student_router.router)  # /student/*
app.include_router(parent_router.router)   # /parent/*  (Phase 5)
app.include_router(frontend_api_router)  # /api/* (existing frontend service contract)


# ── Public routes (existing — do not modify) ─────────────────────────────────

@app.post("/register")
def register_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    # 1. Check if email already exists
    existing_user = db.query(models.User).filter(models.User.email == user.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    # 2. Hash the password and save the User
    hashed_password = auth.get_password_hash(user.password)
    new_user = models.User(
        email=user.email, 
        password_hash=hashed_password, 
        role=user.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # 3. Create the specific profile based on the role
    if user.role == "student":
        profile = models.Student(user_id=new_user.id, full_name=user.full_name)
        db.add(profile)
    elif user.role == "teacher":
        profile = models.Teacher(user_id=new_user.id, full_name=user.full_name)
        db.add(profile)
    elif user.role == 'parent':
        profile = models.Parent(user_id=new_user.id, full_name=user.full_name)
        db.add(profile)
    
    db.commit()
    return {"message": "User created successfully"}


@app.post("/login", response_model=schemas.Token)
def login(user_credentials: schemas.UserLogin, db: Session = Depends(get_db)):
    # 1. Find the user in the database
    user = db.query(models.User).filter(models.User.email == user_credentials.email).first()
    
    # 2. Verify user exists and password is correct
    if not user or not auth.verify_password(user_credentials.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )

    # 3. Create JWT Token with user details
    access_token = auth.create_access_token(
        data={"sub": user.email, "role": user.role}
    )
    
    # 4. Send token back to React
    return {"access_token": access_token, "token_type": "bearer", "role": user.role}
