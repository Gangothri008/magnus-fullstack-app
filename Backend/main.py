from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import create_engine, Column, Integer, String
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from typing import Optional
import jwt
import datetime
import shutil
import os

# 1. Database Setup (SQLite)
DATABASE_URL = "sqlite:///./magnus.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# 2. Database Table Model (Employee)
class EmployeeDB(Base):
    __tablename__ = "employees"
    id = Column(Integer, primary_key=True, index=True)
    first_name = Column(String, index=True)
    last_name = Column(String)
    email = Column(String, unique=True, index=True)
    mobile = Column(String)
    dob = Column(String)
    gender = Column(String)
    address = Column(String)
    country = Column(String)
    city = Column(String)
    skills = Column(String)  # Comma-separated skills

Base.metadata.create_all(bind=engine)

# 3. FastAPI App & CORS
app = FastAPI(title="Magnus Full-Stack API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SECRET_KEY = "magnus_secret_key_for_interview"

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# 4. Pydantic Schemas (Validation)
class LoginRequest(BaseModel):
    email: str
    password: str

class EmployeeSchema(BaseModel):
    first_name: str
    last_name: str
    email: str
    mobile: str
    dob: str
    gender: str
    address: str
    country: str
    city: str
    skills: str

# 5. Auth API (Login)
@app.post("/api/login")
def login(data: LoginRequest):
    if data.email == "training@jalaacademy.com" and data.password == "jobprogram":
        token = jwt.encode(
            {"sub": data.email, "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=5)},
            SECRET_KEY,
            algorithm="HS256"
        )
        return {"token": token, "user": data.email}
    raise HTTPException(status_code=401, detail="Invalid Email or Password")

# 6. CRUD Operations for Employee
@app.post("/api/employees")
def create_employee(emp: EmployeeSchema, db: Session = Depends(get_db)):
    db_emp = EmployeeDB(**emp.dict())
    db.add(db_emp)
    db.commit()
    db.refresh(db_emp)
    return db_emp

@app.get("/api/employees")
def get_employees(search: Optional[str] = "", db: Session = Depends(get_db)):
    if search:
        return db.query(EmployeeDB).filter(
            (EmployeeDB.first_name.contains(search)) | (EmployeeDB.mobile.contains(search))
        ).all()
    return db.query(EmployeeDB).all()

@app.put("/api/employees/{emp_id}")
def update_employee(emp_id: int, emp: EmployeeSchema, db: Session = Depends(get_db)):
    db_emp = db.query(EmployeeDB).filter(EmployeeDB.id == emp_id).first()
    if not db_emp:
        raise HTTPException(status_code=404, detail="Employee not found")
    for key, value in emp.dict().items():
        setattr(db_emp, key, value)
    db.commit()
    return {"message": "Employee updated successfully"}

@app.delete("/api/employees/{emp_id}")
def delete_employee(emp_id: int, db: Session = Depends(get_db)):
    db_emp = db.query(EmployeeDB).filter(EmployeeDB.id == emp_id).first()
    if not db_emp:
        raise HTTPException(status_code=404, detail="Employee not found")
    db.delete(db_emp)
    db.commit()
    return {"message": "Employee deleted successfully"}

# 7. More Menu Feature: File/Image Upload API
os.makedirs("uploads", exist_ok=True)

@app.post("/api/upload")
async def upload_image(file: UploadFile = File(...)):
    file_path = f"uploads/{file.filename}"
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    return {"filename": file.filename, "message": "File uploaded successfully!"}
