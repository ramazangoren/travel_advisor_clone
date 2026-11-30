/** Current weather from Open-Meteo (free, no API key). */
export type Weather = { temperature: number; code: number; label: string; icon: string };

const CODES: [number[], string, string][] = [
  [[0], "Clear", "☀️"],
  [[1, 2], "Partly cloudy", "⛅"],
  [[3], "Overcast", "☁️"],
  [[45, 48], "Fog", "🌫️"],
  [[51, 53, 55, 56, 57], "Drizzle", "🌦️"],
  [[61, 63, 65, 66, 67, 80, 81, 82], "Rain", "🌧️"],
  [[71, 73, 75, 77, 85, 86], "Snow", "🌨️"],
  [[95, 96, 99], "Thunderstorm", "⛈️"],
];

export async function getWeather(lat: number, lng: number): Promise<Weather | null> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lng.toFixed(3)}&current=temperature_2m,weather_code`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const json = await res.json();
    const code: number = json.current.weather_code;
    const [, label, icon] = CODES.find(([codes]) => codes.includes(code)) ?? [[], "Weather", "🌡️"];
    return { temperature: Math.round(json.current.temperature_2m), code, label, icon };
  } catch {
    return null;
  }
}
