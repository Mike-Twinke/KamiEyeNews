export interface WeatherData {
  location: string;
  temperature: number;
  description: string;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  pressure: number;
  visibility: number;
  uvIndex?: number;
  condition: string;
  icon: string;
  timestamp: string;
}

export interface WeatherForecast {
  date: string;
  maxTemp: number;
  minTemp: number;
  description: string;
  icon: string;
  humidity: number;
  windSpeed: number;
}

export interface WeatherResponse {
  current: WeatherData;
  forecast?: WeatherForecast[];
  location: {
    name: string;
    country: string;
    region?: string;
  };
}

export async function getCurrentWeather(location: string): Promise<WeatherData | null> {
  try {
    // Using OpenWeatherMap API - free tier allows 1000 calls/day
    const API_KEY = process.env.OPENWEATHER_API_KEY;
    
    if (!API_KEY) {
      console.warn('OpenWeather API key not found');
      return null;
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(location)}&appid=${API_KEY}&units=metric&lang=en`;
    const response = await fetch(url);

    if (!response.ok) {
      console.error('Weather API request failed:', response.status);
      if (response.status === 401) {
        console.error('Invalid API key. Check that the key is correct and activated.');
      }
      return null;
    }

    const data = await response.json();

    return {
      location: `${data.name}, ${data.sys.country}`,
      temperature: Math.round(data.main.temp),
      description: data.weather[0].description,
      feelsLike: Math.round(data.main.feels_like),
      humidity: data.main.humidity,
      windSpeed: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
      pressure: data.main.pressure,
      visibility: data.visibility ? Math.round(data.visibility / 1000) : 0, // Convert m to km
      condition: data.weather[0].main,
      icon: data.weather[0].icon,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Error fetching weather data:', error);
    return null;
  }
}

export async function getWeatherForecast(location: string, days: number = 5): Promise<WeatherForecast[]> {
  try {
    const API_KEY = process.env.OPENWEATHER_API_KEY;
    
    if (!API_KEY) {
      console.warn('OpenWeather API key not found');
      return [];
    }

    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(location)}&appid=${API_KEY}&units=metric&lang=en`
    );

    if (!response.ok) {
      console.error('Weather forecast API request failed:', response.status);
      return [];
    }

    const data = await response.json();

    // Group forecasts by date and get daily summaries
    const dailyForecasts: { [key: string]: any[] } = {};
    
    data.list.forEach((item: any) => {
      const date = item.dt_txt.split(' ')[0]; // Get date part
      if (!dailyForecasts[date]) {
        dailyForecasts[date] = [];
      }
      dailyForecasts[date].push(item);
    });

    const forecast: WeatherForecast[] = [];
    
    Object.keys(dailyForecasts).slice(0, days).forEach(date => {
      const dayData = dailyForecasts[date];
      const temps = dayData.map(item => item.main.temp);
      const maxTemp = Math.round(Math.max(...temps));
      const minTemp = Math.round(Math.min(...temps));
      
      // Use midday forecast for description (around 12:00)
      const middayForecast = dayData.find(item => item.dt_txt.includes('12:00:00')) || dayData[0];
      
      forecast.push({
        date,
        maxTemp,
        minTemp,
        description: middayForecast.weather[0].description,
        icon: middayForecast.weather[0].icon,
        humidity: middayForecast.main.humidity,
        windSpeed: Math.round(middayForecast.wind.speed * 3.6)
      });
    });

    return forecast;
  } catch (error) {
    console.error('Error fetching weather forecast:', error);
    return [];
  }
}

export function formatTemperature(temp: number, unit: 'C' | 'F' = 'C'): string {
  if (unit === 'F') {
    return `${Math.round(temp * 9/5 + 32)}°F`;
  }
  return `${temp}°C`;
}

export function getWeatherEmoji(condition: string): string {
  const weatherEmojis: { [key: string]: string } = {
    'Clear': '☀️',
    'Clouds': '☁️',
    'Rain': '🌧️',
    'Drizzle': '🌦️',
    'Thunderstorm': '⛈️',
    'Snow': '🌨️',
    'Mist': '🌫️',
    'Smoke': '🌫️',
    'Haze': '🌫️',
    'Dust': '🌫️',
    'Fog': '🌫️',
    'Sand': '🌫️',
    'Ash': '🌫️',
    'Squall': '🌬️',
    'Tornado': '🌪️'
  };
  
  return weatherEmojis[condition] || '🌤️';
}