#!/bin/bash
# AdvinoManager Setup Script

echo "Setting up AdvinoManager application..."

# Navigate to backend directory and create virtual environment
cd backend
echo "Setting up Python virtual environment..."
python -m venv venv

# Activate virtual environment (Windows)
if [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
    source venv/Scripts/activate
else
    source venv/bin/activate
fi

# Install Python dependencies
echo "Installing Python dependencies..."
pip install -r requirements.txt

# Initialize Alembic migration
echo "Initializing database migration..."
alembic revision --autogenerate -m "Initial migration"

# Navigate to frontend directory
cd ../frontend
echo "Installing Node.js dependencies..."
npm install

# Create package-lock.json if not exists
if [ ! -f package-lock.json ]; then
    npm install
fi

echo "Setup complete!"
echo ""
echo "To start the application:"
echo "1. Start Docker containers: docker-compose up -d"
echo "2. Run database migrations: cd backend && alembic upgrade head"
echo "3. Access the application at:"
echo "   - Frontend: http://localhost:3000"
echo "   - Backend API: http://localhost:8000"
echo "   - API Documentation: http://localhost:8000/docs"
