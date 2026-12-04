# CogniUX - AI Powered Cognitive Load Analyser

**Live demo:** https://cogniux-frontend-42md.onrender.com/

CogniUX analyses a screenshot of any user interface and estimates how much mental effort
(cognitive load) it demands from a user. It scores the design, highlights the problem
areas directly on the image, and suggests how to improve readability and layout.

> Final year project.

---

## Features

- **UI screenshot upload** with instant preview
- **Cognitive Load score** shown on a gauge chart (higher = harder to process)
- **Quality Score** progress bar (100 = well balanced UI)
- **Brightness and Complexity metrics** computed from the image
- **Problem region detection** - the image is divided into a 3x3 grid and each cell is flagged as
  `bright`, `dark` or `complex`, with an intensity value; the worst region is highlighted automatically
- **Issues and suggestions** in plain language (for example "High visual complexity" with a fix)
- **Downloadable PDF report** of the full analysis
- **Login / register screen** and a **free plan limit** (5 analyses) with a premium upgrade
  flow - these are front-end demo features only (no real accounts or payments)

## How it works

1. The user uploads a UI screenshot in the React frontend.
2. The image is sent to the Flask backend (`POST /analyze`).
3. The backend converts the image to RGB and computes:
   - **Average brightness** = mean of (R + G + B) / 3 over all pixels
   - **Visual complexity** = average brightness change between neighbouring pixels
4. A quality score starts at 100 and loses points for:
   - Too dark (average brightness below 80): -20
   - Too bright (average brightness above 200): -20
   - High complexity (above 50): -30
5. **Cognitive load = 100 - quality score.**
6. Each of the 9 grid regions is checked with the same measures to find problem areas.
7. The backend returns JSON, and the frontend renders the gauge, metrics, heatmap overlay and suggestions.

### API

`POST /analyze` - multipart form with an `image` file.

Example response:

```json
{
  "qualityScore": 80,
  "cognitiveLoad": 20,
  "brightness": 221,
  "complexity": 14,
  "issues": ["High brightness detected"],
  "suggestion": "Reduce brightness in highlighted sections to avoid eye strain",
  "regions": [
    { "x": 0, "y": 0, "width": 200, "height": 133, "type": "bright", "intensity": 0.9 }
  ],
  "imageWidth": 600,
  "imageHeight": 400
}
```

`GET /` - health check.

## Tech stack

| Part      | Technology                                   |
|-----------|----------------------------------------------|
| Frontend  | React 18, react-gauge-chart, jsPDF, CSS      |
| Backend   | Python, Flask, Flask-CORS, Pillow, Gunicorn  |
| Hosting   | Render (Static Site + Web Service)           |

## Project structure

```
cogniux/
├── frontend/          React app (src/, public/, package.json)
├── backend/           Flask API (app.py, requirements.txt)
├── render.yaml        Render blueprint (deploys both services)
└── README.md
```

## Run locally

**Requirements:** Node.js 18+ and Python 3.9+

Backend:

```bash
cd backend
pip install -r requirements.txt
python app.py
```

Runs on http://127.0.0.1:5000

Frontend (new terminal):

```bash
cd frontend
npm install
npm start
```

Opens on http://localhost:3000. By default it talks to `http://127.0.0.1:5000`.
To use another backend, set `REACT_APP_API_URL` (for example in `frontend/.env`).

## Deployment (Render)

- **Backend** - Web Service, root directory `backend`, build `pip install -r requirements.txt`,
  start `gunicorn app:app --timeout 120`
- **Frontend** - Static Site, root directory `frontend`, build `npm install && npm run build`,
  publish directory `build`, environment variable `REACT_APP_API_URL` = backend URL

Or deploy both at once with **New > Blueprint** using `render.yaml`.

> The free Render plan puts the backend to sleep when idle, so the first analysis after
> a break can take 30-60 seconds.

## Limitations and future scope

- Analysis uses brightness and pixel variation only (a rule-based heuristic, not a trained model)
- Login and payment are simulated on the client side
- Possible improvements: ML-based visual saliency, colour contrast (WCAG) checks, text-density
  detection, real authentication with a database, history of past analyses

## Author

Adhithya Subramaniam , Arsath Barvez , Ebramsha , Gobidurai
