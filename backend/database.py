import os

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from sqlalchemy.pool import StaticPool

# 1. The database URL (this will create a file named tuition.db in your folder)
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./tuition.db")

# 2. Create the "engine" (the core interface to the database)
# connect_args={"check_same_thread": False} is required only for SQLite
engine_options = {}
if SQLALCHEMY_DATABASE_URL.startswith("sqlite"):
    engine_options["connect_args"] = {"check_same_thread": False}
    if SQLALCHEMY_DATABASE_URL.endswith(":memory:"):
        engine_options["poolclass"] = StaticPool
engine = create_engine(SQLALCHEMY_DATABASE_URL, **engine_options)

# 3. Create a SessionLocal class (each time we need to talk to the DB, we create a session)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 4. Create a Base class (all our database models will inherit from this)
Base = declarative_base()

# 5. A helper function we will use later to open and close database connections safely
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
