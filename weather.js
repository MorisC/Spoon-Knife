const WEATHER_CODES = {
  0: '晴朗',
  1: '大致晴朗',
  2: '局部多雲',
  3: '多雲',
  45: '有霧',
  48: '霧且有積冰',
  51: '小毛毛雨',
  53: '中等毛毛雨',
  55: '大毛毛雨',
  56: '小凍雨(毛毛雨)',
  57: '大凍雨(毛毛雨)',
  61: '小雨',
  63: '中雨',
  65: '大雨',
  66: '小凍雨',
  67: '大凍雨',
  71: '小雪',
  73: '中雪',
  75: '大雪',
  77: '飄雪粒',
  80: '短暫小雨',
  81: '短暫中雨',
  82: '短暫大雨',
  85: '短暫小雪',
  86: '短暫大雪',
  95: '雷雨',
  96: '雷雨伴隨小冰雹',
  99: '雷雨伴隨大冰雹',
};

const form = document.getElementById('weather-form');
const cityInput = document.getElementById('city-input');
const statusEl = document.getElementById('weather-status');
const resultEl = document.getElementById('weather-result');
const locationEl = document.getElementById('weather-location');
const tempEl = document.getElementById('weather-temp');
const descEl = document.getElementById('weather-desc');
const rangeEl = document.getElementById('weather-range');
const windEl = document.getElementById('weather-wind');
const updatedEl = document.getElementById('weather-updated');

function describeWeather(code) {
  return WEATHER_CODES[code] || '未知天氣狀況';
}

function setStatus(message) {
  statusEl.hidden = false;
  statusEl.textContent = message;
  resultEl.hidden = true;
}

async function geocodeCity(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=zh&format=json`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('地點查詢失敗，請稍後再試');
  }
  const data = await res.json();
  if (!data.results || data.results.length === 0) {
    throw new Error(`找不到「${city}」，請換個城市名稱再試一次`);
  }
  return data.results[0];
}

async function fetchWeather(latitude, longitude) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('天氣資料查詢失敗，請稍後再試');
  }
  return res.json();
}

function renderWeather(place, weather) {
  const current = weather.current_weather;
  const todayIndex = weather.daily.time.indexOf(current.time.slice(0, 10));
  const high = todayIndex >= 0 ? weather.daily.temperature_2m_max[todayIndex] : null;
  const low = todayIndex >= 0 ? weather.daily.temperature_2m_min[todayIndex] : null;

  const placeName = [place.name, place.admin1, place.country].filter(Boolean).join(', ');

  locationEl.textContent = `位置：${placeName}`;
  tempEl.textContent = `目前溫度：${current.temperature}°C`;
  descEl.textContent = `天氣狀況：${describeWeather(current.weathercode)}`;
  rangeEl.textContent = high !== null ? `今天高溫 ${high}°C ／ 低溫 ${low}°C` : '';
  windEl.textContent = `風速：${current.windspeed} km/h`;
  updatedEl.textContent = `更新時間：${current.time.replace('T', ' ')}`;

  statusEl.hidden = true;
  resultEl.hidden = false;
}

async function showWeatherFor(city) {
  setStatus(`正在查詢「${city}」的天氣…`);
  try {
    const place = await geocodeCity(city);
    const weather = await fetchWeather(place.latitude, place.longitude);
    renderWeather(place, weather);
  } catch (err) {
    setStatus(err.message || '發生錯誤，請稍後再試');
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const city = cityInput.value.trim() || '台北';
  showWeatherFor(city);
});

showWeatherFor(cityInput.value.trim() || '台北');
