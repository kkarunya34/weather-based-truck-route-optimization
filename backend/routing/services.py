
import os
import requests





def get_alternative_routes(start, end):
    """
    Fetch routes between two locations.
    Coordinates format: [longitude, latitude]
    """

    api_key = os.getenv("OPENROUTESERVICE_API_KEY")

    if not api_key:
        raise ValueError("OpenRouteService API key is missing.")

    url = (
        "https://api.heigit.org/openrouteservice/"
        "v2/directions/driving-car/geojson"
    )

    headers = {
        "Authorization": api_key,
        "Content-Type": "application/json",
        "Accept": "application/geo+json"
    }

    body = {
        "coordinates": [start, end],
        "alternative_routes": {
            "target_count": 3,
            "share_factor": 0.6,
            "weight_factor": 1.4
        }
    }

    try:
        response = requests.post(
            url,
            json=body,
            headers=headers,
            timeout=30
        )

        if response.status_code == 400 and "100000.0 meters" in response.text:

            print("Distance exceeds 100 km. Fetching normal route instead.")

            body = {
                "coordinates": [start, end]
            }

            response = requests.post(
                url,
                json=body,
                headers=headers,
                timeout=30
            )

        print("API STATUS:", response.status_code)
        print("API RESPONSE:", response.text)

        response.raise_for_status()

        data = response.json()
        return data.get("features", [])

    except requests.exceptions.RequestException as error:
        raise Exception(
            f"Routing API failed: {error}"
        ) from error

def get_weather(latitude, longitude):
    """
    Get weather forecast for a given location using Open-Meteo.
    """

    url = "https://api.open-meteo.com/v1/forecast"

    params = {
        "latitude": latitude,
        "longitude": longitude,
        "current": "temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m",
        "hourly": "precipitation_probability,precipitation,wind_speed_10m",
        "forecast_days": 1,
        "timezone": "auto"
    }

    try:
        response = requests.get(
            url,
            params=params,
            timeout=30
        )

        response.raise_for_status()

        data = response.json()

        return data

    except requests.exceptions.RequestException as error:
        raise Exception(
            f"Weather API request failed: {error}"
        ) from error


def assess_weather_risk(weather):
    """
    Classify weather conditions based on precipitation,
    wind speed and weather code.
    """

    current = weather["current"]

    precipitation = current["precipitation"]
    wind_speed = current["wind_speed_10m"]
    weather_code = current["weather_code"]

    risk = "Low"
    reasons = []

    if precipitation >= 7.5:
        risk = "High"
        reasons.append("Heavy precipitation")

    elif precipitation >= 2.5:
        risk = "Moderate"
        reasons.append("Moderate precipitation")

    if wind_speed >= 60:
        risk = "High"
        reasons.append("Strong wind")

    elif wind_speed >= 40:
        if risk != "High":
            risk = "Moderate"
        reasons.append("Moderate wind")

    if weather_code in [95, 96, 99]:
        risk = "High"
        reasons.append("Thunderstorm")

    elif weather_code in [65, 67, 82, 86]:
        risk = "High"
        reasons.append("Heavy rain or snow showers")

    elif weather_code in [51, 53, 55, 61, 63, 71, 73, 75, 80, 81, 85]:
        if risk != "High":
            risk = "Moderate"
        reasons.append("Rain or snow")

    if not reasons:
        reasons.append("No significant weather risk detected")

    return {
        "risk": risk,
        "reasons": reasons
    }

def compare_routes(routes):
    """
    Calculate total distance and travel time for each route.
    """

    comparison = []

    for index, route in enumerate(routes):

        segments = route["properties"]["segments"]

        total_distance = sum(
            segment["distance"] for segment in segments
        )

        total_duration = sum(
            segment["duration"] for segment in segments
        )

        comparison.append({
            "route_number": index + 1,
            "distance_km": round(total_distance / 1000, 2),
            "duration_minutes": round(total_duration / 60, 2)
        })

    return comparison

def select_best_route(route_comparison, weather_risk):
    """
    Select the fastest route and provide a weather warning.
    """

    fastest_route = min(
        route_comparison,
        key=lambda route: route["duration_minutes"]
    )

    risk_level = weather_risk["risk"]

    if risk_level == "High":
        weather_message = "High weather risk. Travel with caution."
    elif risk_level == "Moderate":
        weather_message = "Moderate weather risk. Drive carefully."
    else:
        weather_message = "Low weather risk. Conditions look favorable."

    return {
        "recommended_route": fastest_route["route_number"],
        "distance_km": fastest_route["distance_km"],
        "duration_minutes": fastest_route["duration_minutes"],
        "selection_reason": "Fastest available route",
        "weather_risk": risk_level,
        "weather_message": weather_message
    }
