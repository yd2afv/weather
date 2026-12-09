---
layout: default
title: Prakiraan Cuaca
---

<style>
  /* Penyesuaian gaya agar menyatu dengan Jekyll Theme Minimal */
  .weather-box {
    border: 1px solid #e5e5e5;
    border-radius: 6px;
    padding: 16px;
    margin-bottom: 20px;
    background-color: #fafafa;
  }
  .weather-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: 12px;
    margin-top: 12px;
  }
  .stat-item {
    background: #ffffff;
    border: 1px solid #eaeaea;
    padding: 10px 12px;
    border-radius: 4px;
  }
  .stat-label {
    font-size: 12px;
    color: #777;
    display: block;
    margin-bottom: 4px;
  }
  .stat-value {
    font-size: 16px;
    font-weight: 700;
    color: #222;
  }
  .temp-hero {
    font-size: 36px;
    font-weight: 700;
    color: #267CB9;
    line-height: 1.1;
  }
  .table-wrapper {
    overflow-x: auto;
    margin-bottom: 24px;
  }
  table.weather-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  table.weather-table th, table.weather-table td {
    padding: 8px 10px;
    border-bottom: 1px solid #e5e5e5;
    text-align: left;
    white-space: nowrap;
  }
  table.weather-table th {
    background-color: #f4f4f4;
    font-weight: 700;
    color: #333;
  }
  .btn-refresh {
    background-color: #267CB9;
    color: #fff;
    border: none;
    padding: 6px 14px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 13px;
  }
  .btn-refresh:hover {
    background-color: #1d5f8f;
  }
  .status-text {
    font-size: 12px;
    color: #666;
    margin-left: 10px;
  }
</style>

<div style="margin-bottom: 16px;">
  <button class="btn-refresh" onclick="loadWeather()">Perbarui Data</button>
  <span id="status-msg" class="status-text">Memuat data cuaca...</span>
</div>

## Kondisi Saat Ini

<div class="weather-box">
  <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
    <div>
      <div id="cur-temp" class="temp-hero">--°C</div>
      <div id="cur-cond" style="font-weight: 600; margin-top: 4px;">Memuat...</div>
    </div>
    <div style="text-align: right; font-size: 12px; color: #666;">
      <div id="meta-coord">Koordinat: -7.43576, 109.1268962</div>
      <div id="meta-elev">Elevasi: -- mdpl</div>
      <div id="meta-time">Waktu: --</div>
    </div>
  </div>

  <div class="weather-grid">
    <div class="stat-item">
      <span class="stat-label">Curah Hujan</span>
      <span id="cur-rain" class="stat-value">-- mm</span>
    </div>
    <div class="stat-item">
      <span class="stat-label">Kelembapan</span>
      <span id="cur-hum" class="stat-value">--%</span>
    </div>
    <div class="stat-item">
      <span class="stat-label">Kecepatan Angin</span>
      <span id="cur-wind" class="stat-value">-- km/j</span>
    </div>
    <div class="stat-item">
      <span class="stat-label">Hembusan Angin</span>
      <span id="cur-gust" class="stat-value">-- km/j</span>
    </div>
    <div class="stat-item">
      <span class="stat-label">Arah Angin</span>
      <span id="cur-dir" class="stat-value">--°</span>
    </div>
    <div class="stat-item">
      <span class="stat-label">Tekanan Udara</span>
      <span id="cur-press" class="stat-value">-- hPa</span>
    </div>
  </div>
</div>

## Prakiraan Harian (3 Hari)

<div class="table-wrapper">
  <table class="weather-table">
    <thead>
      <tr>
        <th>Tanggal</th>
        <th>Suhu Maks / Min</th>
        <th>Total Hujan</th>
        <th>Angin Maks</th>
        <th>Hembusan Maks</th>
      </tr>
    </thead>
    <tbody id="daily-tbody">
      <tr><td colspan="5">Memuat prakiraan harian...</td></tr>
    </tbody>
  </table>
</div>

## Prakiraan Per Jam (72 Jam)

<div class="table-wrapper">
  <table class="weather-table">
    <thead>
      <tr>
        <th>Waktu</th>
        <th>Suhu</th>
        <th>Hujan</th>
        <th>Lembap</th>
        <th>Angin</th>
        <th>Hembusan</th>
        <th>Arah</th>
        <th>Tekanan</th>
        <th>Jarak Pandang</th>
        <th>Suhu Tanah (6cm)</th>
      </tr>
    </thead>
    <tbody id="hourly-tbody">
      <tr><td colspan="10">Memuat prakiraan per jam...</td></tr>
    </tbody>
  </table>
</div>

<script>
  const API_URL = "https://api.open-meteo.com/v1/forecast?latitude=-7.43576&longitude=109.1268962&daily=temperature_2m_max,temperature_2m_min,wind_speed_10m_max,wind_gusts_10m_max,rain_sum&hourly=temperature_2m,relative_humidity_2m,rain,surface_pressure,visibility,wind_speed_10m,wind_direction_10m,wind_gusts_10m,soil_temperature_6cm&models=best_match&current=temperature_2m,rain,relative_humidity_2m,wind_speed_10m,wind_direction_10m,surface_pressure,wind_gusts_10m&timezone=Asia%2FBangkok&forecast_days=3";

  function getWindDirText(deg) {
    const dirs = ['U', 'TL', 'T', 'TG', 'S', 'BD', 'B', 'BL'];
    const idx = Math.round(((deg %= 360) < 0 ? deg + 360 : deg) / 45) % 8;
    return `${deg}° (${dirs[idx]})`;
  }

  function formatIndoDate(dateStr) {
    const [y, m, d] = dateStr.split('-');
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }

  async function loadWeather() {
    const statusEl = document.getElementById('status-msg');
    statusEl.textContent = "Mengambil data terbaru...";

    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      renderData(data);
      statusEl.textContent = `Terakhir diperbarui: ${new Date().toLocaleTimeString('id-ID')} WIB`;
    } catch (err) {
      statusEl.textContent = `Gagal memuat data API (${err.message})`;
      console.error(err);
    }
  }

  function renderData(data) {
    const c = data.current;
    const d = data.daily;
    const h = data.hourly;

    // Metadata
    document.getElementById('meta-coord').textContent = `Koordinat: ${data.latitude}, ${data.longitude}`;
    document.getElementById('meta-elev').textContent = `Elevasi: ${data.elevation} mdpl`;
    document.getElementById('meta-time').textContent = `Waktu Data: ${c.time.replace('T', ' ')} ${data.timezone_abbreviation}`;

    // Kondisi Saat Ini
    document.getElementById('cur-temp').textContent = `${c.temperature_2m}°C`;
    document.getElementById('cur-cond').textContent = c.rain > 0 ? "Hujan / Gerimis" : "Cerah Berawan";
    document.getElementById('cur-rain').textContent = `${c.rain} mm`;
    document.getElementById('cur-hum').textContent = `${c.relative_humidity_2m}%`;
    document.getElementById('cur-wind').textContent = `${c.wind_speed_10m} km/j`;
    document.getElementById('cur-gust').textContent = `${c.wind_gusts_10m} km/j`;
    document.getElementById('cur-dir').textContent = getWindDirText(c.wind_direction_10m);
    document.getElementById('cur-press').textContent = `${c.surface_pressure} hPa`;

    // Tabel Harian
    const dailyBody = document.getElementById('daily-tbody');
    dailyBody.innerHTML = '';
    for (let i = 0; i < d.time.length; i++) {
      dailyBody.innerHTML += `
        <tr>
          <td><strong>${formatIndoDate(d.time[i])}</strong></td>
          <td>${d.temperature_2m_max[i]}°C / ${d.temperature_2m_min[i]}°C</td>
          <td>${d.rain_sum[i]} mm</td>
          <td>${d.wind_speed_10m_max[i]} km/j</td>
          <td>${d.wind_gusts_10m_max[i]} km/j</td>
        </tr>
      `;
    }

    // Tabel Per Jam (Mulai dari jam saat ini)
    const hourlyBody = document.getElementById('hourly-tbody');
    hourlyBody.innerHTML = '';
    const currentPrefix = c.time.slice(0, 13);
    let startIdx = h.time.findIndex(t => t.startsWith(currentPrefix));
    if (startIdx === -1) startIdx = 0;

    for (let i = startIdx; i < h.time.length; i++) {
      const [datePart, timePart] = h.time[i].split('T');
      const shortDate = datePart.slice(5);
      const visKm = (h.visibility[i] / 1000).toFixed(1);

      hourlyBody.innerHTML += `
        <tr>
          <td><strong>${shortDate} ${timePart}</strong></td>
          <td>${h.temperature_2m[i]}°C</td>
          <td>${h.rain[i]} mm</td>
          <td>${h.relative_humidity_2m[i]}%</td>
          <td>${h.wind_speed_10m[i]} km/j</td>
          <td>${h.wind_gusts_10m[i]} km/j</td>
          <td>${getWindDirText(h.wind_direction_10m[i])}</td>
          <td>${h.surface_pressure[i]} hPa</td>
          <td>${visKm} km</td>
          <td>${h.soil_temperature_6cm[i]}°C</td>
        </tr>
      `;
    }
  }

  document.addEventListener('DOMContentLoaded', loadWeather);
</script>
