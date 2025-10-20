#!/bin/bash
# Activate virtual environment, run Python backend, then start npm dev server concurrently

set -e  # Exit on errors

# Activate the Python virtual environment
source .venv/bin/activate

# Start the Python backend in the background
echo "Starting Python backend..."
python backend/app.py &

# Store backend process ID
BACKEND_PID=$!

# Start the npm dev server
echo "Starting frontend..."
cd frontend
npm run dev &

# Store frontend process ID
FRONTEND_PID=$!

# Trap SIGINT (Ctrl+C) and terminate both processes gracefully
trap "echo 'Stopping...'; kill $BACKEND_PID $FRONTEND_PID; exit 0" SIGINT

# Wait for both processes to finish
wait