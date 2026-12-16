
from django.http import JsonResponse
from django.views.decorators.http import require_GET

from routing.services import (
    get_alternative_routes,
    get_weather,
    assess_weather_risk,
    compare_routes,
    select_best_route
)

def home(request):
    return JsonResponse({
        "message": "Weather-Aware Truck Routing API is working!",
        "status": "success"
    })


@require_GET
def calculate_routes(request):
    try:
        start_lon = float(request.GET.get("start_lon"))
        start_lat = float(request.GET.get("start_lat"))

        end_lon = float(request.GET.get("end_lon"))
        end_lat = float(request.GET.get("end_lat"))

        # Get alternative truck routes
        routes = get_alternative_routes(
            [start_lon, start_lat],
            [end_lon, end_lat]
        )

        # Get weather at the destination
        weather = get_weather(end_lat, end_lon)

        # Assess weather risk
        risk_result = assess_weather_risk(weather)
        route_comparison = compare_routes(routes)
        recommendation = select_best_route(
    route_comparison,
    risk_result
)

        return JsonResponse({
    "status": "success",
    "route_count": len(routes),
    "routes": routes,
    "route_comparison": route_comparison,
    "weather": weather["current"],
    "weather_risk": risk_result,
     "recommendation": recommendation
})

    except (TypeError, ValueError):
        return JsonResponse({
            "status": "error",
            "message": "Please provide valid start and destination coordinates."
        }, status=400)

    except Exception as error:
        return JsonResponse({
            "status": "error",
            "message": str(error)
        }, status=502)
