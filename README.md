# Smart Estimator OMNI | 2025 Enterprise

A sophisticated project estimation and management tool built with React, FastAPI, and MongoDB.

## Features

### 📊 Task Management Board
- Create, manage, and track jobs with different status levels (Draft, Active, Completed, Paid)
- Visual cards with color-coded status indicators
- Click status pills to cycle through workflow stages
- Quick delete functionality for each task

### ⚡ Quick Entry Table
- **NEW FEATURE**: Spreadsheet-like interface for rapid data entry
- Inline editing of worker/task name, role, hours, and materials
- Real-time rate display based on selected role
- Automatic total calculation as you type
- Add rows instantly with "+ ADD ROW" button
- Update or delete entries with one click
- Grand total display at the bottom
- Perfect for on-site estimating and quick quotes

### 💰 Finance Dashboard
- Comprehensive financial overview table
- Real-time calculations for labor, materials, and tax
- Automatic 10% GST application
- Export to CSV for external analysis

### 📈 Statistics Dashboard
- Real-time totals for:
  - Total Gross Revenue
  - Total Hours
  - Total Materials Cost
  - GST (10% Tax)

### 🤖 AI Assist
- **Labor Optimization**: Analyzes task efficiency and provides recommendations
- **Financial Integrity**: Reviews profit margins and cash flow health

### 🔒 Security
- PIN lock feature (default: 1234)
- Encrypts/blurs content when locked
- Client-side security for quick protection

### 📤 Export Features
- CSV export for all project data
- PDF print functionality
- Formatted for professional reports

## Technical Stack

### Backend (FastAPI)
- **Framework**: FastAPI
- **Database**: MongoDB (Motor async driver)
- **API Endpoints**:
  - `GET /api/` - Health check
  - `POST /api/tasks` - Create new task
  - `GET /api/tasks` - Get all tasks
  - `PUT /api/tasks/{id}` - Update task
  - `DELETE /api/tasks/{id}` - Delete task
  - `GET /api/stats` - Get calculated statistics

### Frontend (React)
- **Framework**: React 19
- **Styling**: Tailwind CSS
- **UI Library**: Radix UI components
- **Font**: Outfit (Google Fonts)
- **HTTP Client**: Axios

## Data Model

### Task Schema
```json
{
  "id": "uuid",
  "name": "string",
  "materials": "float",
  "status": "Draft | Active | Completed | Paid",
  "complexity": "Low | Medium | High",
  "role": "Apprentice | Tradesman | Master",
  "hours": "int",
  "net": "float",
  "total": "float",
  "created_at": "datetime"
}
```

### Pricing Matrix
- **Apprentice**: $30/hour - Entry-level tasks, site prep, cleaning, basic labor
- **Tradesman**: $65/hour - Standard skilled work, installations, troubleshooting
- **Master**: $110/hour - Design, high-voltage, complex logic, or project oversight

### Complexity Hours
- **Low**: 2 hours
- **Medium**: 5 hours
- **High**: 13 hours

### Calculations
- **Labor Cost (net)**: hours × hourly_rate
- **Total Cost**: (labor + materials) × 1.1 (includes 10% GST)

## Getting Started

### Prerequisites
- Node.js 16+
- Python 3.8+
- MongoDB

### Installation

1. **Backend Setup**
```bash
cd backend
pip install -r requirements.txt
```

2. **Frontend Setup**
```bash
cd frontend
yarn install
```

### Running the Application

**Backend** (runs on port 8001):
```bash
sudo supervisorctl start backend
```

**Frontend** (runs on port 3000):
```bash
sudo supervisorctl start frontend
```

**Check Status**:
```bash
sudo supervisorctl status
```

### Environment Variables

**Backend** (`/app/backend/.env`):
- `MONGO_URL` - MongoDB connection string
- `DB_NAME` - Database name
- `CORS_ORIGINS` - Allowed CORS origins

**Frontend** (`/app/frontend/.env`):
- `REACT_APP_BACKEND_URL` - Backend API URL

## Usage

### Creating a Job (Standard Method)
1. Click "+ CREATE JOB" button
2. Fill in:
   - Task title
   - Materials cost
   - Status
   - Complexity level
   - Role/Skill level
3. Click "Save Job"

### Quick Entry Table (NEW - Fast Data Entry)
1. Navigate to "⚡ QUICK ENTRY" tab
2. Click "+ ADD ROW" to create a new entry
3. Edit directly in the table:
   - **Worker/Task**: Type the job name
   - **Trade/Role**: Select from dropdown (Apprentice/Tradesman/Master)
   - **Rate**: Auto-displays based on role selection
   - **Hours**: Enter custom hours (overrides complexity defaults)
   - **Materials**: Enter materials cost
   - **Total**: Automatically calculated
4. Click "SAVE" for new rows or "UPDATE" to save changes
5. Click "DEL" to remove an entry
6. View **Grand Total** at the bottom of the table

**Quick Entry Benefits:**
- ⚡ Faster than modal forms for multiple entries
- 📝 Inline editing without popup dialogs
- 🔢 Real-time calculations as you type
- 📊 Spreadsheet-like familiar interface
- 🎯 Perfect for estimating on-site or creating quick quotes

### Managing Jobs
- **Change Status**: Click the status pill on any card to cycle through Draft → Active → Completed → Paid
- **Delete Job**: Click the × button in the top-right corner of any card
- **View Finances**: Switch to the FINANCE tab to see detailed breakdown

### Using AI Assist
1. Navigate to "AI ASSIST" tab
2. Click "Labor Optimization" for efficiency analysis
3. Click "Financial Integrity" for profit/margin review

### Exporting Data
- **CSV Export**: Click "📊 EXPORT" to download all data as CSV
- **PDF Export**: Click "🖨️ PDF" to print or save as PDF

### Security
- Click "🔓 PIN LOCK" to lock the application
- Enter PIN (default: 1234) to unlock
- Content is blurred when locked

## API Testing

### Create Task
```bash
curl -X POST http://localhost:8001/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Switchboard Upgrade",
    "materials": 250,
    "status": "Active",
    "complexity": "Medium",
    "role": "Tradesman"
  }'
```

### Get All Tasks
```bash
curl http://localhost:8001/api/tasks
```

### Update Task Status
```bash
curl -X PUT http://localhost:8001/api/tasks/{task_id} \
  -H "Content-Type: application/json" \
  -d '{"status": "Completed"}'
```

### Get Statistics
```bash
curl http://localhost:8001/api/stats
```

### Delete Task
```bash
curl -X DELETE http://localhost:8001/api/tasks/{task_id}
```

## Project Structure

```
/app/
├── backend/
│   ├── server.py           # FastAPI application
│   ├── requirements.txt    # Python dependencies
│   └── .env               # Environment variables
├── frontend/
│   ├── src/
│   │   ├── App.js         # Main React component
│   │   ├── App.css        # Component styles
│   │   └── index.js       # Entry point
│   ├── package.json       # Node dependencies
│   └── .env              # Frontend environment variables
└── README.md             # This file
```

## Features in Detail

### Workflow Management
The application follows a structured workflow:
1. **Draft** - Initial planning stage
2. **Active** - Work in progress
3. **Completed** - Job finished, awaiting payment
4. **Paid** - Job completed and paid (slightly faded visual)

### Automatic Calculations
All calculations are handled by the backend:
- Hours are automatically assigned based on complexity
- Labor costs are calculated using role-specific rates
- 10% GST is automatically applied to all totals
- Statistics are updated in real-time

### Responsive Design
- Mobile-first design with Tailwind CSS
- Adapts to different screen sizes
- Print-optimized styling for PDF exports

## Browser Support
- Chrome (recommended)
- Firefox
- Safari
- Edge

## License
Private/Internal Use

## Support
For issues or questions, please contact the development team.
