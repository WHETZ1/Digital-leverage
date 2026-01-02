from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, PageBreak
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from io import BytesIO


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