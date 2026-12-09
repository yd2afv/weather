const API_URL = "https://api.open-meteo.com/v1/forecast?latitude=-7.43576&longitude=109.1268962&daily=temperature_2m_max,temperature_2m_min,wind_speed_10m_max,wind_gusts_10m_max,rain_sum&hourly=temperature_2m,relative_humidity_2m,rain,surface_pressure,visibility,wind_speed_10m,wind_direction_10m,wind_gusts_10m,soil_temperature_6cm&models=best_match&current=temperature_2m,rain,relative_humidity_2m,wind_speed_10m,wind_direction_10m,surface_pressure,wind_gusts_10m&timezone=Asia%2FBangkok&forecast_days=3";

function getWindDirection(deg) {
  const dirs = ['U', 'TL', 'T', 'TG', 'S', 'BD', 'B', 'BL'];
  return dirs[Math.round(deg / 45) % 8];
}

function formatDateID(dateStr) {
  const options = { weekday: 'long', day: 'numeric', month: 'short' };
  return new Date(dateStr).toLocaleDateString('id-ID', options);
}

async function loadWeather() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Gagal terhubung ke server Open-Meteo");
    const data = await response.json();

    renderCurrent(data);
    renderDaily(data);
    renderHourly(data);
  } catch (error) {
    document.getElementById("current-weather").innerHTML = 
      `<p style="color: #d93025;">Terjadi kesalahan memuat data: ${error.message}</p>`;
  }
}

function renderCurrent(data) {
  const cur = data.current;
  const units = data.current_units;
  const statusHujan = cur.rain > 0 ? `Hujan (${cur.rain} ${units.rain})` : "Tidak Hujan / Berawan";

  document.getElementById("last-updated").textContent = 
    `Pembaruan: ${cur.time.replace("T", " ")} WIB`;

  document.getElementById("current-weather").innerHTML = `
    <div class="current-main">
      <div class="temp-big">${cur.temperature_2m}${units.temperature_2m}</div>
      <div class="weather-status">${statusHujan}</div>
    </div>
    <div class="metrics-grid">
      <div class="metric-item">
        <span>Kelembapan</span>
        <strong>${cur.relative_humidity_2m}${units.relative_humidity_2m}</strong>
      </div>
      <div class="metric-item">
        <span>Kecepatan Angin</span>
        <strong>${cur.wind_speed_10m} ${units.wind_speed_10m} (${getWindDirection(cur.wind_direction_10m)})</strong>
      </div>
      <div class="metric-item">
        <span>Hembusan Angin</span>
        <strong>${cur.wind_gusts_10m} ${units.wind_gusts_10m}</strong>
      </div>
      <div class="metric-item">
        <span>Tekanan Udara</span>
        <strong>${cur.surface_pressure} ${units.surface_pressure}</strong>
      </div>
      <div class="metric-item">
        <span>Koordinat & Elevasi</span>
        <strong>${data.latitude.toFixed(3)}, ${data.longitude.toFixed(3)} (${data.elevation}m)</strong>
      </div>
    </div>
  `;
}

function renderDaily(data) {
  const daily = data.daily;
  const units = data.daily_units;
  const container = document.getElementById("daily-forecast");
  container.innerHTML = "";

  for (let i = 0; i < daily.time.length; i++) {
    const card = document.createElement("div");
    card.className = "daily-card";
    card.innerHTML = `
      <div class="daily-date">${formatDateID(daily.time[i])}</div>
      <div class="daily-temp">${daily.temperature_2m_min[i]}° – ${daily.temperature_2m_max[i]}°C</div>
      <div class="daily-sub">
        Total Hujan: <strong>${daily.rain_sum[i]} ${units.rain_sum}</strong><br>
        Angin Maks: ${daily.wind_speed_10m_max[i]} ${units.wind_speed_10m_max}<br>
        Hembusan Maks: ${daily.wind_gusts_10m_max[i]} ${units.wind_gusts_10m_max}
      </div>
    `;
    container.appendChild(card);
  }
}

function renderHourly(data) {
  const hourly = data.hourly;
  const tbody = document.getElementById("hourly-body");
  tbody.innerHTML = "";

  // Menampilkan 24 jam pertama
  for (let i = 0; i < 24; i++) {
    const timeLabel = hourly.time[i].split("T")[1];
    const rainVal = hourly.rain[i];
    const rainClass = rainVal > 0 ? "rain-highlight" : "";

    const row = document.createElement("tr");
    row.innerHTML = `
      <td><strong>${timeLabel}</strong></td>
      <td>${hourly.temperature_2m[i]}°C</td>
      <td class="${rainClass}">${rainVal} mm</td>
      <td>${hourly.relative_humidity_2m[i]}%</td>
      <td>${hourly.wind_speed_10m[i]} km/j (${getWindDirection(hourly.wind_direction_10m[i])})</td>
      <td>${hourly.surface_pressure[i]} hPa</td>
      <td>${hourly.soil_temperature_6cm[i]}°C</td>
    `;
    tbody.appendChild(row);
  }
}

document.addEventListener("DOMContentLoaded", loadWeather);
