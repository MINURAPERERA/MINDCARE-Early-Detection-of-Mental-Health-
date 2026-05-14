cd "Backend"
# Copy and fill in your secrets
copy .env.example.env

# Create a virtual environment
python -m venv .venv
venv\Scripts\Activate

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn main:app --reload