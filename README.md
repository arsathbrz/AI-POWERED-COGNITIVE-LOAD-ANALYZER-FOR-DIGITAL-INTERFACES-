# CogniUX - AI Powered Cognitive Load Analyser

Upload a UI screenshot and get a cognitive load score, brightness/complexity analysis,
problem regions heatmap, suggestions and a PDF report.

**Stack:** React (frontend) + Flask / Pillow (backend)

## Run locally

Backend:
```bash
cd backend
pip install -r requirements.txt
python app.py        # http://127.0.0.1:5000
```

Frontend (new terminal):
```bash
cd frontend
npm install
npm start            # http://localhost:3000
```

## Deploy on Render

Backend = Web Service (root `backend`, build `pip install -r requirements.txt`, start `gunicorn app:app --timeout 120`).
Frontend = Static Site (root `frontend`, build `npm install && npm run build`, publish `build`,
env var `REACT_APP_API_URL` = your backend URL).
