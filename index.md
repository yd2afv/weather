---
layout: default
title: Prakiraan Cuaca
---

<link rel="stylesheet" href="{{ '/assets/css/weather.css' | relative_url }}">

<div id="weather-app">
  <div class="weather-header">
    <h2>Kondisi Cuaca Saat Ini</h2>
    <span id="last-updated" class="badge">Memuat data...</span>
  </div>

  <!-- Kartu Cuaca Saat Ini -->
  <div id="current-weather" class="card current-card">
    <p class="loading-text">Mengambil data terbaru dari Open-Meteo...</p>
  </div>

  <!-- Prakiraan Harian (3 Hari) -->
  <h3>Prakiraan 3 Hari ke Depan</h3>
  <div id="daily-forecast" class="daily-grid"></div>

  <!-- Prakiraan Per Jam (Hari Ini) -->
  <h3>Detail Per Jam (24 Jam Pertama)</h3>
  <div class="table-wrapper">
    <table id="hourly-table">
      <thead>
        <tr>
          <th>Waktu</th>
          <th>Suhu</th>
          <th>Hujan</th>
          <th>Lembap</th>
          <th>Angin</th>
          <th>Tekanan</th>
          <th>Suhu Tanah (6cm)</th>
        </tr>
      </thead>
      <tbody id="hourly-body"></tbody>
    </table>
  </div>
</div>

<script src="{{ '/assets/js/weather.js' | relative_url }}"></script>
