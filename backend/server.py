from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.responses import StreamingResponse
from fastapi.security import OAuth2PasswordRequestForm, OAuth2PasswordBearer
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, PageBreak
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from io import BytesIO
from auth import (
    get_password_hash, 
    verify_password, 
    create_access_token, 
    get_current_user as auth_get_current_user,
    check_permission,
    Token,
    User,
    UserInDB,
    ACCESS_TOKEN_EXPIRE_MINUTES
)

# OAuth2 scheme for token
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login", auto_error=False)


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Helper function to get current user with db access
async def get_current_user(token: str = Depends(oauth2_scheme)):
    return await auth_get_current_user(token, db)


# Define Models for Smart Estimator
class Task(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    materials: float = 0.0
    status: str = "Active"
    complexity: str = "Medium"
    role: str = "Tradesman"
    hours: int = 5
    net: float = 0.0
    total: float = 0.0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# SWMS Models
class Hazard(BaseModel):
    hazard: str
    risk_level: str  # Low, Medium, High, Extreme
    control_measures: List[str]
    ppe_required: List[str]

class SWMS(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    project_name: str
    site_address: str
    date: str
    company_name: str = "Digital Leverage"
    supervisor: str
    workers: List[str] = []
    work_description: str
    high_risk_activities: List[str] = []
    hazards: List[Hazard] = []
    emergency_contacts: str = "000 (Emergency)"
    first_aid_location: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SWMSCreate(BaseModel):
    project_name: str
    site_address: str
    date: str
    company_name: str = "Digital Leverage"
    supervisor: str
    workers: List[str] = []
    work_description: str
    high_risk_activities: List[str] = []
    hazards: List[Hazard] = []
    emergency_contacts: str = "000 (Emergency)"
    first_aid_location: str

class SWMSUpdate(BaseModel):
    project_name: Optional[str] = None
    site_address: Optional[str] = None
    date: Optional[str] = None
    company_name: Optional[str] = None
    supervisor: Optional[str] = None
    workers: Optional[List[str]] = None
    work_description: Optional[str] = None
    high_risk_activities: Optional[List[str]] = None
    hazards: Optional[List[Hazard]] = None
    emergency_contacts: Optional[str] = None
    first_aid_location: Optional[str] = None

class TaskCreate(BaseModel):
    name: str
    materials: float = 0.0
    status: str = "Active"
    complexity: str = "Medium"
    role: str = "Tradesman"

class TaskUpdate(BaseModel):
    name: Optional[str] = None
    materials: Optional[float] = None
    status: Optional[str] = None
    complexity: Optional[str] = None
    role: Optional[str] = None
    hours: Optional[int] = None  # Allow manual hours override
    assigned_workers: Optional[List[str]] = None  # NEW: Worker assignments
    assigned_to: Optional[str] = None  # NEW: Client assignment

# User Management Models
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    company_name: str
    role: str = "admin"  # admin, supervisor, worker, client

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    email: str
    full_name: str
    company_name: str
    role: str
    is_active: bool
    created_at: datetime

# Job Assignment Models
class WorkerAssignment(BaseModel):
    task_id: str
    worker_emails: List[str]
    notes: Optional[str] = None

class ClientShare(BaseModel):
    task_id: str
    client_email: str
    message: Optional[str] = None

# Comment/Communication Models
class Comment(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    task_id: Optional[str] = None
    swms_id: Optional[str] = None
    user_email: str
    user_name: str
    content: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CommentCreate(BaseModel):
    content: str

class Stats(BaseModel):
    total_gross: float
    total_hours: int
    total_materials: float
    total_tax: float


# Helper functions for calculations
def get_hourly_rate(role: str) -> int:
    rates = {
        "Apprentice": 30,
        "Tradesman": 65,
        "Master": 110
    }
    return rates.get(role, 65)

def get_hours_by_complexity(complexity: str) -> int:
    hours_map = {
        "Low": 2,
        "Medium": 5,
        "High": 13
    }
    return hours_map.get(complexity, 5)

def calculate_task_values(task_data: dict, manual_hours: bool = False) -> dict:
    # Use manual hours if provided, otherwise calculate from complexity
    if not manual_hours or 'hours' not in task_data or task_data['hours'] is None:
        hours = get_hours_by_complexity(task_data.get("complexity", "Medium"))
        task_data["hours"] = hours
    else:
        hours = task_data["hours"]
    
    rate = get_hourly_rate(task_data.get("role", "Tradesman"))
    net = hours * rate
    materials = task_data.get("materials", 0.0)
    total = (net + materials) * 1.1  # 10% GST
    
    task_data["net"] = net
    task_data["total"] = total
    return task_data


# Routes
@api_router.get("/")
async def root():
    return {"message": "Smart Estimator OMNI API - Ready"}

# Authentication Routes
@api_router.post("/auth/register", response_model=UserResponse)
async def register(user_data: UserCreate):
    """Register new user"""
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    hashed_password = get_password_hash(user_data.password)
    user_dict = {
        "email": user_data.email,
        "full_name": user_data.full_name,
        "company_name": user_data.company_name,
        "role": user_data.role,
        "hashed_password": hashed_password,
        "is_active": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_dict)
    
    return UserResponse(
        email=user_dict["email"],
        full_name=user_dict["full_name"],
        company_name=user_dict["company_name"],
        role=user_dict["role"],
        is_active=user_dict["is_active"],
        created_at=datetime.fromisoformat(user_dict["created_at"])
    )

@api_router.post("/auth/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    """Login user"""
    user = await db.users.find_one({"email": form_data.username})
    if not user or not verify_password(form_data.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user["email"], "role": user["role"]},
        expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@api_router.get("/auth/me", response_model=UserResponse)
async def get_current_user_info(current_user: dict = Depends(lambda token=Depends(oauth2_scheme): get_current_user(token, db))):
    """Get current user info"""
    if not current_user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    return UserResponse(
        email=current_user["email"],
        full_name=current_user["full_name"],
        company_name=current_user["company_name"],
        role=current_user["role"],
        is_active=current_user["is_active"],
        created_at=datetime.fromisoformat(current_user["created_at"]) if isinstance(current_user["created_at"], str) else current_user["created_at"]
    )

@api_router.get("/users", response_model=List[UserResponse])
async def list_users(current_user: dict = Depends(lambda token=Depends(oauth2_scheme): get_current_user(token, db))):
    """List all users (admin/supervisor only)"""
    if current_user:
        check_permission(current_user, "supervisor")
    
    users = await db.users.find({}, {"_id": 0, "hashed_password": 0}).to_list(1000)
    
    return [UserResponse(
        email=u["email"],
        full_name=u["full_name"],
        company_name=u["company_name"],
        role=u["role"],
        is_active=u["is_active"],
        created_at=datetime.fromisoformat(u["created_at"]) if isinstance(u["created_at"], str) else u["created_at"]
    ) for u in users]

@api_router.post("/tasks", response_model=Task)
async def create_task(task_input: TaskCreate):
    task_dict = task_input.model_dump()
    task_dict = calculate_task_values(task_dict)
    task_obj = Task(**task_dict)
    
    doc = task_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.tasks.insert_one(doc)
    return task_obj

@api_router.get("/tasks", response_model=List[Task])
async def get_tasks():
    tasks = await db.tasks.find({}, {"_id": 0}).to_list(1000)
    
    for task in tasks:
        if isinstance(task.get('created_at'), str):
            task['created_at'] = datetime.fromisoformat(task['created_at'])
    
    return tasks

@api_router.put("/tasks/{task_id}", response_model=Task)
async def update_task(task_id: str, task_update: TaskUpdate):
    existing_task = await db.tasks.find_one({"id": task_id}, {"_id": 0})
    if not existing_task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    update_data = task_update.model_dump(exclude_unset=True)
    
    # Check if hours were manually provided
    manual_hours = 'hours' in update_data and update_data['hours'] is not None
    
    # Merge with existing data
    for key, value in update_data.items():
        existing_task[key] = value
    
    # Recalculate values
    existing_task = calculate_task_values(existing_task, manual_hours=manual_hours)
    
    await db.tasks.update_one({"id": task_id}, {"$set": existing_task})
    
    if isinstance(existing_task.get('created_at'), str):
        existing_task['created_at'] = datetime.fromisoformat(existing_task['created_at'])
    
    return Task(**existing_task)

@api_router.delete("/tasks/{task_id}")
async def delete_task(task_id: str):
    result = await db.tasks.delete_one({"id": task_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task deleted successfully"}

@api_router.get("/stats", response_model=Stats)
async def get_stats():
    tasks = await db.tasks.find({}, {"_id": 0}).to_list(1000)
    
    total_labor = sum(task.get('net', 0) for task in tasks)
    total_materials = sum(task.get('materials', 0) for task in tasks)
    total_hours = sum(task.get('hours', 0) for task in tasks)
    total_tax = (total_labor + total_materials) * 0.10
    total_gross = total_labor + total_materials + total_tax
    
    return Stats(
        total_gross=total_gross,
        total_hours=total_hours,
        total_materials=total_materials,
        total_tax=total_tax
    )

# Worker Assignment & Communication
@api_router.post("/tasks/{task_id}/assign")
async def assign_workers(task_id: str, assignment: WorkerAssignment):
    """Assign workers to a task"""
    task = await db.tasks.find_one({"id": task_id}, {"_id": 0})
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    # Update task with worker assignments
    await db.tasks.update_one(
        {"id": task_id},
        {"$set": {"assigned_workers": assignment.worker_emails}}
    )
    
    # Create notification records
    for worker_email in assignment.worker_emails:
        notification = {
            "id": str(uuid.uuid4()),
            "type": "task_assigned",
            "task_id": task_id,
            "recipient_email": worker_email,
            "message": f"You've been assigned to: {task.get('name')}",
            "notes": assignment.notes,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "read": False
        }
        await db.notifications.insert_one(notification)
    
    return {"message": f"Task assigned to {len(assignment.worker_emails)} workers"}

@api_router.post("/tasks/{task_id}/share")
async def share_with_client(task_id: str, share_data: ClientShare):
    """Share task with client"""
    task = await db.tasks.find_one({"id": task_id}, {"_id": 0})
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    # Update task with client assignment
    await db.tasks.update_one(
        {"id": task_id},
        {"$set": {"shared_with_client": share_data.client_email}}
    )
    
    # Create notification
    notification = {
        "id": str(uuid.uuid4()),
        "type": "quote_shared",
        "task_id": task_id,
        "recipient_email": share_data.client_email,
        "message": f"Quote shared for: {task.get('name')}",
        "custom_message": share_data.message,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "read": False
    }
    await db.notifications.insert_one(notification)
    
    return {"message": "Task shared with client", "share_link": f"/client/view/{task_id}"}

@api_router.post("/tasks/{task_id}/comments", response_model=Comment)
async def add_task_comment(task_id: str, comment_data: CommentCreate, current_user: dict = Depends(lambda token=Depends(oauth2_scheme): get_current_user(token, db))):
    """Add comment to task"""
    if not current_user:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    comment = Comment(
        task_id=task_id,
        user_email=current_user["email"],
        user_name=current_user["full_name"],
        content=comment_data.content
    )
    
    doc = comment.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.comments.insert_one(doc)
    return comment

@api_router.get("/tasks/{task_id}/comments", response_model=List[Comment])
async def get_task_comments(task_id: str):
    """Get all comments for a task"""
    comments = await db.comments.find({"task_id": task_id}, {"_id": 0}).to_list(1000)
    
    for comment in comments:
        if isinstance(comment.get('created_at'), str):
            comment['created_at'] = datetime.fromisoformat(comment['created_at'])
    
    return comments

@api_router.get("/notifications")
async def get_notifications(current_user: dict = Depends(lambda token=Depends(oauth2_scheme): get_current_user(token, db))):
    """Get user notifications"""
    if not current_user:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    notifications = await db.notifications.find(
        {"recipient_email": current_user["email"]},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    
    return notifications

@api_router.put("/notifications/{notification_id}/read")
async def mark_notification_read(notification_id: str):
    """Mark notification as read"""
    await db.notifications.update_one(
        {"id": notification_id},
        {"$set": {"read": True}}
    )
    return {"message": "Notification marked as read"}

# SWMS Endpoints
@api_router.post("/swms", response_model=SWMS)
async def create_swms(swms_input: SWMSCreate):
    swms_dict = swms_input.model_dump()
    swms_obj = SWMS(**swms_dict)
    
    doc = swms_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.swms.insert_one(doc)
    return swms_obj

@api_router.get("/swms", response_model=List[SWMS])
async def get_all_swms():
    swms_list = await db.swms.find({}, {"_id": 0}).to_list(1000)
    
    for swms in swms_list:
        if isinstance(swms.get('created_at'), str):
            swms['created_at'] = datetime.fromisoformat(swms['created_at'])
    
    return swms_list

@api_router.get("/swms/{swms_id}", response_model=SWMS)
async def get_swms(swms_id: str):
    swms = await db.swms.find_one({"id": swms_id}, {"_id": 0})
    if not swms:
        raise HTTPException(status_code=404, detail="SWMS not found")
    
    if isinstance(swms.get('created_at'), str):
        swms['created_at'] = datetime.fromisoformat(swms['created_at'])
    
    return SWMS(**swms)

@api_router.put("/swms/{swms_id}", response_model=SWMS)
async def update_swms(swms_id: str, swms_update: SWMSUpdate):
    existing_swms = await db.swms.find_one({"id": swms_id}, {"_id": 0})
    if not existing_swms:
        raise HTTPException(status_code=404, detail="SWMS not found")
    
    update_data = swms_update.model_dump(exclude_unset=True)
    
    for key, value in update_data.items():
        existing_swms[key] = value
    
    await db.swms.update_one({"id": swms_id}, {"$set": existing_swms})
    
    if isinstance(existing_swms.get('created_at'), str):
        existing_swms['created_at'] = datetime.fromisoformat(existing_swms['created_at'])
    
    return SWMS(**existing_swms)

@api_router.delete("/swms/{swms_id}")
async def delete_swms(swms_id: str):
    result = await db.swms.delete_one({"id": swms_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="SWMS not found")
    return {"message": "SWMS deleted successfully"}

# PDF Generation for SWMS
def generate_swms_pdf(swms: dict) -> BytesIO:
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, topMargin=20*mm, bottomMargin=20*mm)
    story = []
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#ff6600'),
        spaceAfter=30,
        alignment=TA_CENTER,
        fontName='Helvetica-Bold'
    )
    
    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=14,
        textColor=colors.HexColor('#ff6600'),
        spaceAfter=12,
        spaceBefore=12,
        fontName='Helvetica-Bold'
    )
    
    # Title
    story.append(Paragraph("SAFE WORK METHOD STATEMENT", title_style))
    story.append(Spacer(1, 10*mm))
    
    # Project Details Table
    project_data = [
        ['Project Name:', swms.get('project_name', 'N/A')],
        ['Site Address:', swms.get('site_address', 'N/A')],
        ['Date:', swms.get('date', 'N/A')],
        ['Company:', swms.get('company_name', 'Digital Leverage')],
        ['Supervisor:', swms.get('supervisor', 'N/A')],
    ]
    
    project_table = Table(project_data, colWidths=[60*mm, 120*mm])
    project_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#f0f0f0')),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTNAME', (1, 0), (1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('GRID', (0, 0), (-1, -1), 1, colors.grey),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('LEFTPADDING', (0, 0), (-1, -1), 6),
        ('RIGHTPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 8),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
    ]))
    
    story.append(project_table)
    story.append(Spacer(1, 8*mm))
    
    # Workers
    story.append(Paragraph("Workers on Site", heading_style))
    workers = swms.get('workers', [])
    if workers:
        workers_text = ', '.join([w for w in workers if w])
        story.append(Paragraph(workers_text, styles['Normal']))
    else:
        story.append(Paragraph('No workers listed', styles['Normal']))
    story.append(Spacer(1, 6*mm))
    
    # Work Description
    story.append(Paragraph("Work Description", heading_style))
    story.append(Paragraph(swms.get('work_description', 'N/A'), styles['Normal']))
    story.append(Spacer(1, 6*mm))
    
    # High Risk Activities
    story.append(Paragraph("High Risk Activities", heading_style))
    activities = swms.get('high_risk_activities', [])
    if activities:
        for activity in activities:
            if activity:
                story.append(Paragraph(f"• {activity}", styles['Normal']))
    else:
        story.append(Paragraph('No high-risk activities listed', styles['Normal']))
    story.append(Spacer(1, 8*mm))
    
    # Hazard Assessment
    story.append(Paragraph("Hazard Identification & Risk Assessment", heading_style))
    hazards = swms.get('hazards', [])
    
    if hazards:
        for idx, hazard in enumerate(hazards, 1):
            # Hazard header
            hazard_title = f"Hazard #{idx}: {hazard.get('hazard', 'N/A')}"
            story.append(Paragraph(hazard_title, styles['Heading3']))
            
            # Risk level with color
            risk_level = hazard.get('risk_level', 'Medium')
            risk_colors = {
                'Low': colors.green,
                'Medium': colors.orange,
                'High': colors.red,
                'Extreme': colors.darkred
            }
            risk_color = risk_colors.get(risk_level, colors.orange)
            
            risk_data = [['Risk Level:', risk_level]]
            risk_table = Table(risk_data, colWidths=[40*mm, 50*mm])
            risk_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (0, 0), colors.HexColor('#f0f0f0')),
                ('BACKGROUND', (1, 0), (1, 0), risk_color),
                ('TEXTCOLOR', (1, 0), (1, 0), colors.white),
                ('FONTNAME', (0, 0), (0, 0), 'Helvetica-Bold'),
                ('FONTNAME', (1, 0), (1, 0), 'Helvetica-Bold'),
                ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                ('GRID', (0, 0), (-1, -1), 1, colors.grey),
                ('TOPPADDING', (0, 0), (-1, -1), 6),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
            ]))
            story.append(risk_table)
            story.append(Spacer(1, 4*mm))
            
            # Control Measures
            story.append(Paragraph("<b>Control Measures:</b>", styles['Normal']))
            controls = hazard.get('control_measures', [])
            if controls:
                for control in controls:
                    if control:
                        story.append(Paragraph(f"  ✓ {control}", styles['Normal']))
            else:
                story.append(Paragraph('  No control measures listed', styles['Normal']))
            story.append(Spacer(1, 3*mm))
            
            # PPE Required
            story.append(Paragraph("<b>PPE Required:</b>", styles['Normal']))
            ppe_list = hazard.get('ppe_required', [])
            if ppe_list:
                for ppe in ppe_list:
                    if ppe:
                        story.append(Paragraph(f"  • {ppe}", styles['Normal']))
            else:
                story.append(Paragraph('  No PPE specified', styles['Normal']))
            
            story.append(Spacer(1, 6*mm))
    else:
        story.append(Paragraph('No hazards identified', styles['Normal']))
    
    # Emergency Information
    story.append(PageBreak())
    story.append(Paragraph("Emergency Information", heading_style))
    
    emergency_data = [
        ['Emergency Contacts:', swms.get('emergency_contacts', '000 (Emergency)')],
        ['First Aid Location:', swms.get('first_aid_location', 'N/A')],
    ]
    
    emergency_table = Table(emergency_data, colWidths=[60*mm, 120*mm])
    emergency_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#ffcccc')),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('GRID', (0, 0), (-1, -1), 2, colors.red),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('LEFTPADDING', (0, 0), (-1, -1), 8),
        ('RIGHTPADDING', (0, 0), (-1, -1), 8),
        ('TOPPADDING', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
    ]))
    
    story.append(emergency_table)
    story.append(Spacer(1, 10*mm))
    
    # Footer
    story.append(Spacer(1, 20*mm))
    footer_text = f"Generated by Digital Leverage | {datetime.now().strftime('%d/%m/%Y %H:%M')}"
    story.append(Paragraph(footer_text, styles['Normal']))
    
    # Build PDF
    doc.build(story)
    buffer.seek(0)
    return buffer

@api_router.get("/swms/{swms_id}/pdf")
async def download_swms_pdf(swms_id: str):
    swms = await db.swms.find_one({"id": swms_id}, {"_id": 0})
    if not swms:
        raise HTTPException(status_code=404, detail="SWMS not found")
    
    # Generate PDF
    pdf_buffer = generate_swms_pdf(swms)
    
    # Create filename
    project_name = swms.get('project_name', 'SWMS').replace(' ', '_')
    filename = f"SWMS_{project_name}_{swms_id[:8]}.pdf"
    
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename={filename}"
        }
    )

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()