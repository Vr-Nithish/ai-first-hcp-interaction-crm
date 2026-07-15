import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from .models import Base

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/hcp_crm")

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def init_db():
  # Create all tables in the database if they do not exist
  try:
    Base.metadata.create_all(bind=engine)
    print("Database tables initialized successfully!")
  except Exception as e:
    print(f"Error initializing database: {e}")

def get_db():
  db = SessionLocal()
  try:
    yield db
  finally:
    db.close()
