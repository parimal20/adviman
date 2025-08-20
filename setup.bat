@echo off
REM AdvinoManager Setup Script for Windows

echo Setting up AdvinoManager application...

REM Navigate to backend directory
cd backend
echo Setting up Python virtual environment...
python -m venv venv

REM Activate virtual environment
call venv\Scripts\activate

REM Install Python dependencies
echo Installing Python dependencies...
pip install -r requirements.txt

REM Navigate to frontend directory
cd ..\frontend
echo Installing Node.js dependencies...
npm install

echo Setup complete!
echo.
echo To start the application:
echo 1. Start Docker containers: docker-compose up -d
echo 2. (Optional) Run database migrations: docker-compose exec backend alembic upgrade head
echo 3. Access the application at:
echo    - Frontend: http://localhost:3000
echo    - Backend API: http://localhost:8000
echo    - API Documentation: http://localhost:8000/docs
echo    - Database: localhost:5432 (postgres/postgres)
echo.
echo Note: If this is the first time running, database tables are created automatically.
echo For manual migration management, use: docker-compose exec backend alembic [command]
