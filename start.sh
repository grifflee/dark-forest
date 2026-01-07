#!/bin/bash
# Start script for Dark Forest game server

# Make sure we're in the right directory
cd "$(dirname "$0")"

# Check if Python 3 is available
if command -v python3 &> /dev/null; then
    python3 server.py
elif command -v python &> /dev/null; then
    python server.py
else
    echo "Error: Python 3 is required but not found."
    echo "Please install Python 3 to run the server."
    exit 1
fi

