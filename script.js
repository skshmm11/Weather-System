const contentEl = document.getElementById('content');
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const locateBtn = document.getElementById('locateBtn');
const clockEl = document.getElementById('clock');

function tickClock(){
  const now = new Date();
  clockEl.textContent = now.toLocaleTimeString('en-GB', {hour12:false});
}
tickClock();
setInterval(tickClock, 1000);

// WMO weather code -> { label, icon(svg string) }
const WMO = {
  0:  ['Clear sky', iconSun],
  1:  ['Mainly clear', iconSun],
  2:  ['Partly cloudy', iconCloudSun],
  3:  ['Overcast', iconCloud],
  45: ['Fog', iconFog],
  48: ['Rime fog', iconFog],
  51: ['Light drizzle', iconRain],
  53: ['Drizzle', iconRain],
  55: ['Dense drizzle', iconRain],
  56: ['Freezing drizzle', iconRain],
  57: ['Freezing drizzle', iconRain],
  61: ['Slight rain', iconRain],
  63: ['Rain', iconRain],
  65: ['Heavy rain', iconRain],
  66: ['Freezing rain', iconRain],
  67: ['Freezing rain', iconRain],
  71: ['Slight snow', iconSnow],
  73: ['Snow', iconSnow],
  75: ['Heavy snow', iconSnow],
  77: ['Snow grains', iconSnow],
  80: ['Rain showers', iconRain],
  81: ['Rain showers', iconRain],
  82: ['Violent showers', iconRain],
  85: ['Snow showers', iconSnow],
  86: ['Snow showers', iconSnow],
  95: ['Thunderstorm', iconStorm],
  96: ['Thunderstorm, hail', iconStorm],
  99: ['Thunderstorm, hail', iconStorm],
};

function svgWrap(inner){
  return `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
}
function iconSun(){
  return svgWrap(`<circle cx="32" cy="32" r="13" fill="#E8A33D"/>
  <g stroke="#E8A33D" stroke-width="3" stroke-linecap="round">
    <line x1="32" y1="6" x2="32" y2="13"/>
    <line x1="32" y1="51" x2="32" y2="58"/>
    <line x1="6" y1="32" x2="13" y2="32"/>
    <line x1="51" y1="32" x2="58" y2="32"/>
    <line x1="13.5" y1="13.5" x2="18.5" y2="18.5"/>
    <line x1="45.5" y1="45.5" x2="50.5" y2="50.5"/>
    <line x1="13.5" y1="50.5" x2="18.5" y2="45.5"/>
    <line x1="45.5" y1="18.5" x2="50.5" y2="13.5"/>
  </g>`);
}
function iconCloud(){
  return svgWrap(`<path d="M18 42a10 10 0 0 1 -1-19.9A13 13 0 0 1 42 20a9 9 0 0 1 -2 22H18z" fill="#9FAEBE"/>`);
}
function iconCloudSun(){
  return svgWrap(`<circle cx="24" cy="24" r="9" fill="#E8A33D"/>
  <path d="M24 34a10 10 0 0 1 -1-19.5A13 13 0 0 1 47 22a9 9 0 0 1 -2 22H24z" fill="#9FAEBE" transform="translate(0,4)"/>`);
}
function iconFog(){
  return svgWrap(`<g stroke="#9FAEBE" stroke-width="3" stroke-linecap="round">
    <line x1="10" y1="24" x2="54" y2="24"/>
    <line x1="16" y1="32" x2="48" y2="32"/>
    <line x1="10" y1="40" x2="54" y2="40"/>
  </g>`);
}
function iconRain(){
  return svgWrap(`<path d="M16 34a9 9 0 0 1 -0.6 -17.9A12 12 0 0 1 39 15a8 8 0 0 1 -1 17H16z" fill="#9FAEBE"/>
  <g stroke="#4FA8A0" stroke-width="3" stroke-linecap="round">
    <line x1="20" y1="42" x2="17" y2="50"/>
    <line x1="30" y1="42" x2="27" y2="50"/>
    <line x1="40" y1="42" x2="37" y2="50"/>
  </g>`);
}
function iconSnow(){
  return svgWrap(`<path d="M16 34a9 9 0 0 1 -0.6 -17.9A12 12 0 0 1 39 15a8 8 0 0 1 -1 17H16z" fill="#9FAEBE"/>
  <g stroke="#EDEEF0" stroke-width="2.5" stroke-linecap="round">
    <line x1="20" y1="42" x2="20" y2="50"/>
    <line x1="16.5" y1="46" x2="23.5" y2="46"/>
    <line x1="32" y1="42" x2="32" y2="50"/>
    <line x1="28.5" y1="46" x2="35.5" y2="46"/>
  </g>`);
}
function iconStorm(){
  return svgWrap(`<path d="M16 30a9 9 0 0 1 -0.6 -17.9A12 12 0 0 1 39 11a8 8 0 0 1 -1 17H16z" fill="#9FAEBE"/>
  <polygon points="30,34 22,48 28,48 24,58 38,42 31,42 36,34" fill="#E8A33D"/>`);
}

function weatherInfo(code){
  return WMO[code] || ['Unknown', iconCloud];
}

const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

async function geocodeCity(name){
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=en&format=json`;
  const res = await fetch(url);
  if(!res.ok) throw new Error('Geocoding request failed');
  const data = await res.json();
  if(!data.results || data.results.length === 0) throw new Error('City not found');
  const r = data.results[0];
  return {
    lat:r.latitude,
    lon:r.longitude,
    label:[r.name, r.admin1, r.country].filter(Boolean).join(', ')
  };
}

async function reverseGeocode(lat, lon){
  try{
    const url = `https://geocoding-api.open-meteo.com/v1/reverse?latitude=${lat}&longitude=${lon}&language=en&format=json`;
    const res = await fetch(url);
    const data = await res.json();
    if(data.results && data.results.length){
      const r = data.results[0];
      return [r.name, r.admin1, r.country].filter(Boolean).join(', ');
    }
  }catch(e){}
  return 'Current location';
}

async function fetchWeather(lat, lon){
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
    `&timezone=auto`;
  const res = await fetch(url);
  if(!res.ok) throw new Error('Weather request failed');
  return res.json();
}

function renderLoading(){
  contentEl.innerHTML = `<div class="status-msg">Taking reading…</div>`;
}
function renderError(msg){
  contentEl.innerHTML = `<div class="status-msg error">⚠ ${msg}</div>`;
}

function renderWeather(place, data){
  const c = data.current;
  const [label, iconFn] = weatherInfo(c.weather_code);

  let html = `
    <div class="readout">
      <div class="place">${place}</div>
      <div class="icon">${iconFn()}</div>
      <div class="temp">${Math.round(c.temperature_2m)}<span class="unit">°C</span></div>
      <div class="condition">${label} · feels ${Math.round(c.apparent_temperature)}°</div>
    </div>
    <div class="gauges">
      <div class="gauge">
        <div class="g-label">Humidity</div>
        <div class="g-val">${c.relative_humidity_2m}<span>%</span></div>
      </div>
      <div class="gauge">
        <div class="g-label">Wind</div>
        <div class="g-val">${Math.round(c.wind_speed_10m)}<span>km/h</span></div>
      </div>
      <div class="gauge">
        <div class="g-label">Pressure</div>
        <div class="g-val">${Math.round(c.surface_pressure)}<span>hPa</span></div>
      </div>
    </div>
    <div class="forecast">
  `;

  const daily = data.daily;
  for(let i=0; i<Math.min(6, daily.time.length); i++){
    const d = new Date(daily.time[i] + 'T00:00:00');
    const name = i===0 ? 'Today' : dayNames[d.getDay()];
    const [, dIconFn] = weatherInfo(daily.weather_code[i]);
    html += `
      <div class="fday">
        <div class="fd-name">${name}</div>
        ${dIconFn()}
        <div><span class="fd-hi">${Math.round(daily.temperature_2m_max[i])}°</span><span class="fd-lo">${Math.round(daily.temperature_2m_min[i])}°</span></div>
      </div>
    `;
  }
  html += `</div>`;

  contentEl.innerHTML = html;
}

async function loadCity(name){
  if(!name || !name.trim()) return;
  renderLoading();
  searchBtn.disabled = true;
  try{
    const loc = await geocodeCity(name.trim());
    const data = await fetchWeather(loc.lat, loc.lon);
    renderWeather(loc.label, data);
  }catch(err){
    renderError(err.message || 'Could not fetch weather.');
  }finally{
    searchBtn.disabled = false;
  }
}

async function loadCurrentLocation(){
  if(!navigator.geolocation){
    renderError('Geolocation is not supported by this browser.');
    return;
  }
  renderLoading();
  navigator.geolocation.getCurrentPosition(async (pos)=>{
    try{
      const {latitude, longitude} = pos.coords;
      const [label, data] = await Promise.all([
        reverseGeocode(latitude, longitude),
        fetchWeather(latitude, longitude)
      ]);
      renderWeather(label, data);
    }catch(err){
      renderError(err.message || 'Could not fetch weather.');
    }
  }, ()=>{
    renderError('Location access denied.');
  });
}

searchBtn.addEventListener('click', ()=> loadCity(cityInput.value));
cityInput.addEventListener('keydown', (e)=>{
  if(e.key === 'Enter') loadCity(cityInput.value);
});
locateBtn.addEventListener('click', loadCurrentLocation);

// initial demo reading
loadCity('London');