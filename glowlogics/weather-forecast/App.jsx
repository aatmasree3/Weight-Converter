import { useEffect, useState } from 'react'
import axios from 'axios'

const OPEN_METEO_BASE_URL = 'https://api.open-meteo.com/v1'

function formatWind(kmh) {
  return `${Math.round(kmh)} km/h`
}

function getWeatherIcon(code) {
  // Map WMO weather codes to simple icons
  const iconMap = {
    0: '☀️', // Clear sky
    1: '🌤️', // Partly cloudy
    2: '⛅', // Partly cloudy
    3: '☁️', // Overcast
    45: '🌫️', // Foggy
    48: '🌫️', // Depositing rime fog
    51: '🌧️', // Light drizzle
    53: '🌧️', // Moderate drizzle
    55: '🌧️', // Dense drizzle
    61: '🌧️', // Slight rain
    63: '🌧️', // Moderate rain
    65: '🌧️', // Heavy rain
    71: '🌨️', // Slight snow
    73: '🌨️', // Moderate snow
    75: '🌨️', // Heavy snow
    95: '⛈️', // Thunderstorm
  }
  return iconMap[code] || '🌤️'
}

export default function App() {
  const [query, setQuery] = useState('')
  const [city, setCity] = useState('')
  const [current, setCurrent] = useState(null)
  const [forecast, setForecast] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('favoriteCities')
    return saved ? JSON.parse(saved) : []
  })

  useEffect(() => {
    localStorage.setItem('favoriteCities', JSON.stringify(favorites))
  }, [favorites])

  async function fetchWeather(targetCity) {
    const name = (targetCity || query).trim()
    if (!name) {
      setError('Enter a city name')
      return
    }
    setLoading(true)
    setError('')
    setCity(name)
    
    try {
      // First get coordinates for the city
      const geoRes = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
        params: { name, count: 1 }
      })
      
      if (!geoRes.data.results || geoRes.data.results.length === 0) {
        setError('City not found. Try a different city name.')
        return
      }
      
      const { latitude, longitude, name: cityName } = geoRes.data.results[0]
      
      // Get current weather and forecast
      const weatherRes = await axios.get(`${OPEN_METEO_BASE_URL}/forecast`, {
        params: {
          latitude,
          longitude,
          current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code',
          daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,weather_code',
          timezone: 'auto'
        }
      })

      const data = weatherRes.data
      
      // Format current weather
      setCurrent({
        name: cityName,
        temp: data.current.temperature_2m,
        humidity: data.current.relative_humidity_2m,
        wind: data.current.wind_speed_10m,
        weather_code: data.current.weather_code,
        description: getWeatherDescription(data.current.weather_code)
      })

      // Format 5-day forecast
      const days = data.daily.time.slice(0, 5).map((date, index) => ({
        date,
        max: Math.round(data.daily.temperature_2m_max[index]),
        min: Math.round(data.daily.temperature_2m_min[index]),
        humidity: data.daily.precipitation_probability_max[index],
        wind: formatWind(data.daily.wind_speed_10m_max[index]),
        icon: getWeatherIcon(data.daily.weather_code[index])
      }))

      setForecast(days)
    } catch (err) {
      setError('Failed to fetch weather. Try again.')
      setCurrent(null)
      setForecast([])
    } finally {
      setLoading(false)
    }
  }

  function getWeatherDescription(code) {
    const descriptions = {
      0: 'Clear sky',
      1: 'Partly cloudy',
      2: 'Partly cloudy',
      3: 'Overcast',
      45: 'Foggy',
      48: 'Foggy',
      51: 'Light drizzle',
      53: 'Moderate drizzle',
      55: 'Dense drizzle',
      61: 'Light rain',
      63: 'Moderate rain',
      65: 'Heavy rain',
      71: 'Light snow',
      73: 'Moderate snow',
      75: 'Heavy snow',
      95: 'Thunderstorm'
    }
    return descriptions[code] || 'Unknown'
  }

  function toggleFavorite(name) {
    setFavorites((prev) =>
      prev.includes(name)
        ? prev.filter((c) => c !== name)
        : [...prev, name]
    )
  }

  function handleSubmit(e) {
    e.preventDefault()
    fetchWeather()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-indigo-100 p-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 text-center mb-6">Weather Dashboard</h1>

        <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter city (e.g., London)"
            className="flex-1 px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          <button
            type="submit"
            className="px-5 py-3 rounded-lg bg-sky-600 text-white hover:bg-sky-700"
            disabled={loading}
          >
            {loading ? 'Loading…' : 'Search'}
          </button>
        </form>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 border border-red-200">
            {error}
          </div>
        )}

        {favorites.length > 0 && (
          <div className="mb-6">
            <div className="text-sm text-gray-600 mb-2">Favorites</div>
            <div className="flex flex-wrap gap-2">
              {favorites.map((c) => (
                <button
                  key={c}
                  className="px-3 py-1 rounded-full bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
                  onClick={() => fetchWeather(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        {current && (
          <div className="bg-white rounded-xl shadow p-5 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xl font-semibold text-gray-800">{current.name}</div>
                <div className="text-gray-500 capitalize">{current.description}</div>
              </div>
              <div className="text-4xl font-bold text-sky-600">{Math.round(current.temp)}°C</div>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-4 text-sm text-gray-600">
              <div>Humidity: <span className="font-medium">{current.humidity}%</span></div>
              <div>Wind: <span className="font-medium">{formatWind(current.wind)}</span></div>
              <div>Weather: <span className="font-medium">{getWeatherIcon(current.weather_code)}</span></div>
            </div>
            <div className="mt-4">
              <button
                className={`px-4 py-2 rounded-lg border ${favorites.includes(current.name) ? 'bg-yellow-100 border-yellow-300 text-yellow-800' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'}`}
                onClick={() => toggleFavorite(current.name)}
              >
                {favorites.includes(current.name) ? '★ Favorited' : '☆ Add to Favorites'}
              </button>
            </div>
          </div>
        )}

        {forecast.length > 0 && (
          <div className="bg-white rounded-xl shadow p-5">
            <div className="text-lg font-semibold text-gray-800 mb-3">5-Day Forecast</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
              {forecast.map((d) => (
                <div key={d.date} className="rounded-lg border border-gray-200 p-4 text-center">
                  <div className="text-sm text-gray-500">{new Date(d.date).toLocaleDateString()}</div>
                  <div className="text-3xl my-2">{d.icon}</div>
                  <div className="font-semibold text-gray-800">
                    {d.min}° / {d.max}°C
                  </div>
                  <div className="text-sm text-gray-600">Rain chance: {d.humidity}%</div>
                  <div className="text-sm text-gray-600">Wind: {d.wind}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
