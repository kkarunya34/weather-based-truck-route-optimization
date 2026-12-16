# Weather-Based Truck Route Optimization System

## Project Overview

The Weather-Based Truck Route Optimization System is a web application designed to help truck drivers select suitable routes based on travel distance, estimated duration, and weather conditions.

The system retrieves alternative routes and current weather information, compares the available routes, and recommends the fastest available route along with weather-risk information.

## Problem Statement

Truck drivers may face unexpected weather conditions during transportation. Choosing a route based only on distance or travel time may lead to delays and transportation difficulties.

This project aims to provide alternative routes and weather information to support better route selection.

## Key Features

- Fetch alternative routes between source and destination.
- Display route distance and estimated travel time.
- Retrieve current weather information.
- Calculate weather risk based on weather conditions.
- Compare alternative routes.
- Recommend the fastest available route.
- Display recommended and alternative routes on an interactive map.
- Show weather-related warnings.

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- React Leaflet
- Leaflet
- Axios
- Lucide React

### Backend
- Python
- Django
- Django REST Framework (if configured)

### APIs
- Open-Meteo Weather API
- HeiGIT / OpenRouteService Routing API

### Database
- SQLite

## Project Structure

```text
weather-truck-routing/
│
├── backend/
│   ├── config/
│   ├── routing/
│   ├── manage.py
│   ├── db.sqlite3
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## How to Run the Project

### 1. Clone the Repository

```bash
git clone https://github.com/kkarunya34/weather-based-truck-route-optimization.git

cd weather-based-truck-route-optimization
```

### 2. Backend Setup

Create and activate a Python virtual environment:

```bash
python -m venv venv
```

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install backend dependencies:

```bash
pip install -r backend/requirements.txt
```

Configure the required API credentials in the backend `.env` file.

Run database migrations:

```bash
cd backend
python manage.py migrate
```

Start the Django server:

```bash
python manage.py runserver
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local frontend URL displayed in the terminal.

## Working Process

1. The user enters the starting and destination locations.
2. The backend retrieves alternative routes.
3. Weather information is collected for the relevant locations.
4. The system evaluates weather risk.
5. Available routes are compared based on travel duration.
6. The recommended route and alternative routes are displayed on the map.

## Future Enhancements

- Real-time traffic integration.
- More advanced weather-based route scoring.
- Fuel consumption estimation.
- Improved route safety analysis.
- Cloud deployment.

## Project Status

Development and testing in progress.

## Author

## Author

**Karunya K. A.**

Electronics and Communication Engineering Student

GitHub: [kkarunya34](https://github.com/kkarunya34)