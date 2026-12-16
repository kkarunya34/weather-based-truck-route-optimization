
import { useState } from 'react'
import axios from 'axios'
import { MapContainer, TileLayer, GeoJSON } from 'react-leaflet'
import {
  MapPin,
  Truck,
  CloudRain,
  Wind,
  Thermometer,
  Route,
  LoaderCircle
} from 'lucide-react'

import 'leaflet/dist/leaflet.css'
import './App.css'

// Render backend URL
const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  'https://weather-based-truck-route-optimization.onrender.com'
).replace(/\/+$/, '')

function App() {
  const [startLat, setStartLat] = useState('')
  const [startLon, setStartLon] = useState('')
  const [endLat, setEndLat] = useState('')
  const [endLon, setEndLon] = useState('')

  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const calculateRoutes = async (e) => {
    e.preventDefault()

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/calculate/`,
        {
          params: {
            start_lat: startLat,
            start_lon: startLon,
            end_lat: endLat,
            end_lon: endLon,
          },
          timeout: 60000,
        }
      )

      setResult(response.data)

      console.log('API Response:', response.data)
      console.log('Route comparison:', response.data.route_comparison)
      console.log(
        'Number of routes:',
        response.data.route_comparison?.length
      )

    } catch (err) {
      console.error('API Error:', err)

      if (err.response) {
        setError(
          err.response.data?.message ||
          `Backend error: ${err.response.status} - ${err.response.statusText}`
        )
      } else if (err.request) {
        setError(
          'Cannot connect to the backend. Check whether Render is running and CORS is configured correctly.'
        )
      } else {
        setError(err.message || 'An unexpected error occurred.')
      }

    } finally {
      setLoading(false)
    }
  }

  const weather = result?.weather
  const risk = result?.weather_risk
  const recommendation = result?.recommendation

  const alternativeRoutes = result?.route_comparison || []
  const routeDistance = Number(recommendation?.distance_km)

  return (
    <div className="app">

      <header className="topbar">
        <div className="brand">
          <Truck size={30} />
          <div>
            <h2>WEATHER ROUTE</h2>
            <span>SMART TRUCK ROUTING SYSTEM</span>
          </div>
        </div>

        <div className="status">● SYSTEM READY</div>
      </header>

      <main className="dashboard">

        <section className="welcome">
          <p className="eyebrow">
            INTELLIGENT TRANSPORTATION
          </p>

          <h1>Weather-Based Truck Routing</h1>

          <p>
            Plan routes with live weather information and route comparisons.
          </p>
        </section>

        <section className="panel">

          <h2>
            <MapPin size={20} /> Plan Your Journey
          </h2>

          <form onSubmit={calculateRoutes}>

            <div className="location-grid">

              <div>
                <h3>Starting Location</h3>

                <label>Latitude</label>

                <input
                  type="number"
                  step="any"
                  min="-90"
                  max="90"
                  required
                  value={startLat}
                  onChange={(e) => setStartLat(e.target.value)}
                  placeholder="13.0827"
                />

                <label>Longitude</label>

                <input
                  type="number"
                  step="any"
                  min="-180"
                  max="180"
                  required
                  value={startLon}
                  onChange={(e) => setStartLon(e.target.value)}
                  placeholder="80.2707"
                />
              </div>

              <div>
                <h3>Destination</h3>

                <label>Latitude</label>

                <input
                  type="number"
                  step="any"
                  min="-90"
                  max="90"
                  required
                  value={endLat}
                  onChange={(e) => setEndLat(e.target.value)}
                  placeholder="11.0168"
                />

                <label>Longitude</label>

                <input
                  type="number"
                  step="any"
                  min="-180"
                  max="180"
                  required
                  value={endLon}
                  onChange={(e) => setEndLon(e.target.value)}
                  placeholder="76.9558"
                />
              </div>

            </div>

            <button
              className="calculate-btn"
              type="submit"
              disabled={loading}
            >

              {loading ? (
                <LoaderCircle className="spin" size={18} />
              ) : (
                <Route size={18} />
              )}

              {loading
                ? 'Calculating Routes...'
                : 'Calculate Best Route'}

            </button>

          </form>

          {error && (
            <p className="error">
              {error}
            </p>
          )}

        </section>

        {result && (
          <>

            <section className="metrics">

              <div className="metric-card">
                <Thermometer />

                <span>Temperature</span>

                <strong>
                  {weather?.temperature_2m ?? '--'} °C
                </strong>
              </div>

              <div className="metric-card">
                <CloudRain />

                <span>Precipitation</span>

                <strong>
                  {weather?.precipitation ?? '--'} mm
                </strong>
              </div>

              <div className="metric-card">
                <Wind />

                <span>Wind Speed</span>

                <strong>
                  {weather?.wind_speed_10m ?? '--'} km/h
                </strong>
              </div>

              <div className="metric-card">
                <CloudRain />

                <span>Weather Risk</span>

                <strong>
                  {risk?.risk ?? 'Unknown'}
                </strong>
              </div>

            </section>

            <section className="panel recommendation">

              <h2>Recommended Route</h2>

              <h3>
                Route {recommendation?.recommended_route}
              </h3>

              <p>
                {recommendation?.selection_reason}
              </p>

              <div className="recommendation-details">

                <span>
                  Distance:
                  <strong>
                    {' '}{recommendation?.distance_km} km
                  </strong>
                </span>

                <span>
                  Duration:
                  <strong>
                    {' '}{recommendation?.duration_minutes} min
                  </strong>
                </span>

                <span>
                  Weather risk:
                  <strong>
                    {' '}{recommendation?.weather_risk}
                  </strong>
                </span>

              </div>

              <p>
                {recommendation?.weather_message}
              </p>

            </section>

            <section className="panel">

              <h2>Alternative Routes</h2>

              {alternativeRoutes.length > 1 ? (

                <div className="route-list">

                  {alternativeRoutes.map((route) => (

                    <div
                      className="route-card"
                      key={route.route_number}
                    >

                      <h3>
                        Route {route.route_number}
                      </h3>

                      <p>
                        Distance: {route.distance_km} km
                      </p>

                      <p>
                        Duration: {route.duration_minutes} minutes
                      </p>

                    </div>

                  ))}

                </div>

              ) : routeDistance > 100 ? (

                <p>
                  Alternative routes are unavailable for journeys
                  above 100 km due to the routing API limitation.
                  The main recommended route is displayed above.
                </p>

              ) : (

                <p>
                  No alternative routes were returned by the routing
                  service for this journey. The main recommended
                  route is displayed above.
                </p>

              )}

            </section>

            <section className="panel">

              <h2>Route Map</h2>

              <MapContainer
                center={[
                  Number(startLat),
                  Number(startLon)
                ]}
                zoom={7}
                className="map"
                key={`${startLat}-${startLon}-${endLat}-${endLon}`}
              >

                <TileLayer
                  attribution="&copy; OpenStreetMap contributors"
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {result.routes?.map((route, index) => (

                  <GeoJSON
                    key={index}
                    data={route}
                    style={{
                      color:
                        index ===
                        Number(recommendation?.recommended_route) - 1
                          ? '#16a34a'
                          : '#64748b',
                      weight: 5,
                    }}
                  />

                ))}

              </MapContainer>

            </section>

          </>
        )}

      </main>

    </div>
  )
}

export default App
