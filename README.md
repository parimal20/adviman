# AdvinoManager - Complete Business Management System

A comprehensive modular system for managing HRMS, Finance, Project Management, and Travel & Expense operations.

## 📦 Tech Stack
- **Frontend**: React.js + TypeScript + Material-UI
- **Backend**: FastAPI + Pydantic + SQLAlchemy + Alembic
- **Database**: PostgreSQL
- **Deployment**: Docker + Docker Compose

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js (v16+) & npm
- Python (3.11+)
- Git

### 1. Clone & Setup
```bash
git clone https://github.com/Apurv-AdvinoNex/AdvinoManager.git
cd AdvinoManager

# Run setup script
# On Windows:
setup.bat

# On Linux/Mac:
chmod +x setup.sh
./setup.sh
```

### 2. Start the Application
```bash
# Start all services with Docker
docker-compose up -d

# Run database migrations
cd backend
alembic upgrade head
```

### 3. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **Database**: localhost:5432 (postgres/postgres)

## 📁 Project Structure

```
AdvinoManager/
├── backend/
│   ├── app/
│   │   ├── core/                # Core configuration
│   │   ├── hrms/               # HRMS module
│   │   ├── finance/            # Finance module
│   │   ├── projects/           # Project management
│   │   ├── travel/             # Travel & expense
│   │   └── main.py             # FastAPI app
│   ├── alembic/                # Database migrations
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/         # Shared components
│   │   ├── pages/              # Page components
│   │   ├── services/           # API services
│   │   └── App.tsx
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## 🔧 Features

### HRMS (Human Resource Management)
- ✅ Employee management
- ✅ Attendance tracking
- ✅ Leave management
- 🔄 Payroll processing (coming soon)

### Finance Management
- ✅ Chart of accounts
- ✅ Invoice management
- ✅ Expense tracking
- 🔄 Financial reporting (coming soon)

### Project Management
- ✅ Project tracking
- ✅ Task management
- ✅ Time tracking
- 🔄 Resource allocation (coming soon)

### Travel & Expense
- ✅ Travel request management
- ✅ Expense submission
- ✅ Approval workflows
- 🔄 Policy enforcement (coming soon)

## 🛠️ Development

### Backend Development
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend Development
```bash
cd frontend
npm install
npm start
```

### Database Operations
```bash
cd backend

# Create new migration
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head

# Rollback migration
alembic downgrade -1
```

## 📊 API Endpoints

### HRMS Endpoints
- `POST /api/v1/hrms/employees/` - Create employee
- `GET /api/v1/hrms/employees/` - List employees
- `GET /api/v1/hrms/employees/{id}` - Get employee
- `PUT /api/v1/hrms/employees/{id}` - Update employee
- `POST /api/v1/hrms/attendance/` - Record attendance
- `POST /api/v1/hrms/leaves/` - Submit leave request

### Finance Endpoints
- `POST /api/v1/finance/accounts/` - Create account
- `GET /api/v1/finance/accounts/` - List accounts
- `POST /api/v1/finance/invoices/` - Create invoice
- `GET /api/v1/finance/invoices/` - List invoices
- `POST /api/v1/finance/expenses/` - Create expense

### Projects Endpoints
- `POST /api/v1/projects/` - Create project
- `GET /api/v1/projects/` - List projects
- `POST /api/v1/projects/tasks/` - Create task
- `GET /api/v1/projects/tasks/project/{id}` - List project tasks

### Travel Endpoints
- `POST /api/v1/travel/requests/` - Create travel request
- `GET /api/v1/travel/requests/` - List travel requests
- `POST /api/v1/travel/expenses/` - Create travel expense

## 🔒 Environment Variables

Create a `.env` file in the root directory:

```env
# Database Configuration
DATABASE_URL=postgresql://postgres:postgres@db:5432/advinomgr
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=advinomgr

# Application Configuration
SECRET_KEY=your-secret-key-here-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# API Configuration
API_V1_STR=/api/v1
PROJECT_NAME=AdvinoManager

# Environment
ENVIRONMENT=development
Create a `.env` in project root and `frontend/.env` for local dev.

Security (production): set strong secrets and admin creds via environment variables. Do NOT commit them.

- SECRET_KEY: long random string (32+ bytes). Example generation:
   - Python: `import secrets; print(secrets.token_urlsafe(64))`
- ADMIN_USERNAME / ADMIN_PASSWORD: bootstrap admin; change periodically and restrict usage.
- ACCESS_TOKEN_EXPIRE_MINUTES: set reasonable expiry (e.g., 60).

Example `.env` (do not use these in prod):

```
DATABASE_URL=postgresql://postgres:postgres@db:5432/advinomgr
API_V1_STR=/api/v1
SECRET_KEY=change-me-in-prod
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin
DEBUG=true
```
```

## 🐳 Docker Commands

```bash
# Build and start all services
docker-compose up --build

# Start in background
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f

# Rebuild specific service
docker-compose build backend
docker-compose build frontend
```

## 🧪 Testing

```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd frontend
npm test
```

## 📈 Monitoring

- **Health Check**: GET http://localhost:8000/health
- **API Documentation**: http://localhost:8000/docs
- **Database Logs**: `docker-compose logs db`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🔧 Troubleshooting

### Common Issues

1. **Database Connection Error**
   ```bash
   docker-compose down
   docker-compose up -d db
   # Wait for database to be ready, then:
   docker-compose up backend frontend
   ```

2. **Port Already in Use**
   ```bash
   # Check what's using the port
   netstat -ano | findstr :3000
   netstat -ano | findstr :8000
   ```

3. **Frontend Dependencies Issues**
   ```bash
   cd frontend
   rm -rf node_modules package-lock.json
   npm install
   ```

4. **Backend Module Import Errors**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

## 📞 Support

For support, please create an issue in the GitHub repository or contact the development team.

---

**AdvinoManager** - Streamlining business operations with modern technology.