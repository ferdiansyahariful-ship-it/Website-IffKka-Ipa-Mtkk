/* =========================
   SPLASH SCREEN ANIMATION
========================= */

const logoWrap = document.getElementById('logoWrap');
const progressFill = document.getElementById('progressFill');
const enterButton = document.getElementById('enterButton');
const splash = document.getElementById('splash');
const homePage = document.getElementById('homePage');
const backSplash = document.getElementById('backSplash');
const centerStage = document.querySelector('.center-stage');

const stages = [
  { name: 'TRANSLASI', cls: 'translasi', duration: 1150 },
  { name: 'REFLEKSI', cls: 'refleksi', duration: 1050 },
  { name: 'ROTASI', cls: 'rotasi', duration: 1250 },
  { name: 'DILATASI', cls: 'dilatasi', duration: 1300 }
];

let stageTimers = [];

function runStage(index) {

  if (index >= stages.length) {
    progressFill.style.width = '100%';
    enterButton.classList.add('visible');
    return;
  }

  const stage = stages[index];
  centerStage.classList.toggle('reflection-active', stage.cls === 'refleksi');

  stages.forEach(item => {
    logoWrap.classList.remove(item.cls);
  });

  void logoWrap.offsetWidth;

  logoWrap.classList.add(stage.cls);

  const completed = stages
    .slice(0, index)
    .reduce((sum, item) => sum + item.duration, 0);

  const total = stages.reduce((sum, item) => sum + item.duration, 0);

  progressFill.style.width = ((completed / total) * 100) + '%';

  stageTimers.push(
    setTimeout(() => runStage(index + 1), stage.duration)
  );
}

runStage(0);

function showHome(event) {
  if (event) event.preventDefault();

  // Cegah klik berulang saat transisi sedang berjalan.
  if (document.body.classList.contains('changing-page')) return;

  const transition = document.getElementById('pageTransition');
  document.body.classList.add('changing-page');
  enterButton.disabled = true;
  transition.classList.remove('run');
  void transition.offsetWidth;
  transition.classList.add('run');

  // Saat bidang putih menutupi layar, tampilkan dashboard di belakangnya.
  window.setTimeout(() => {
    splash.style.display = 'none';
    homePage.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'instant' });

    if (citySelect && citySelect.value) {
      loadCity(citySelect.value);
    }
  }, 390);

  transition.addEventListener('animationend', function finishTransition() {
    transition.classList.remove('run');
    document.body.classList.remove('changing-page');
    enterButton.disabled = false;
    transition.removeEventListener('animationend', finishTransition);
  }, { once: true });
}

function showSplash() {
  homePage.classList.remove('active');
  splash.style.display = 'flex';
  enterButton.classList.add('visible');
  enterButton.disabled = false;
  window.scrollTo({ top: 0, behavior: 'instant' });
}

enterButton.addEventListener('click', showHome);
backSplash.addEventListener('click', showSplash);


/* =========================
   CITY DATA
========================= */

const cityData = {

  tuban: { name: 'Tuban', lat: -6.8976, lon: 112.0649 },
  malang: { name: 'Malang', lat: -7.9666, lon: 112.6326 },
  surabaya: { name: 'Surabaya', lat: -7.2575, lon: 112.7521 },
  jakarta: { name: 'Jakarta', lat: -6.2088, lon: 106.8456 },

  madrid: { name: 'Madrid', lat: 40.4168, lon: -3.7038 },
  milan: { name: 'Milan', lat: 45.4642, lon: 9.1900 },
  rome: { name: 'Roma', lat: 41.9028, lon: 12.4964 },
  turin: { name: 'Turin', lat: 45.0703, lon: 7.6869 },
  barcelona: { name: 'Barcelona', lat: 41.3874, lon: 2.1686 },

  london: { name: 'London', lat: 51.5072, lon: -0.1276 },
  manchester: { name: 'Manchester', lat: 53.4808, lon: -2.2426 },
  liverpool: { name: 'Liverpool', lat: 53.4084, lon: -2.9916 },

  munich: { name: 'Munich', lat: 48.1351, lon: 11.5820 },
  paris: { name: 'Paris', lat: 48.8566, lon: 2.3522 },
  istanbul: { name: 'Istanbul', lat: 41.0082, lon: 28.9784 }

};

const citySelect = document.getElementById('citySelect');
const cityCards = document.querySelectorAll('.city-card');

let latestRequest = 0;


/* =========================
   CITY SELECTION
========================= */

function selectCity(key) {

  citySelect.value = key;

  cityCards.forEach(card => {
    card.classList.toggle(
      'active',
      card.dataset.city === key
    );
  });

  loadCity(key);
}

// Klik kartu tetap memilih kota, sedangkan klik fotonya membuka pratinjau.
cityCards.forEach(card => {
  card.addEventListener('click', () => {
    selectCity(card.dataset.city);
  });

  const photo = card.querySelector('img');
  if (photo) {
    photo.addEventListener('click', event => {
      event.stopPropagation();
      selectCity(card.dataset.city);
      openPhotoLightbox(photo);
    });
  }
});

const photoLightbox = document.getElementById('photoLightbox');
const lightboxImage = document.getElementById('lightboxImage');
const lightboxCaption = document.getElementById('lightboxCaption');
const closePhotoLightbox = document.getElementById('closePhotoLightbox');
let previousPhotoFocus = null;

function openPhotoLightbox(photo) {
  previousPhotoFocus = photo;
  lightboxImage.src = photo.currentSrc || photo.src;
  lightboxImage.alt = photo.alt || 'Foto kota';
  lightboxCaption.textContent = photo.title || photo.alt || 'Foto kota';
  photoLightbox.classList.add('is-open');
  photoLightbox.setAttribute('aria-hidden', 'false');
  document.body.classList.add('lightbox-open');
  closePhotoLightbox.focus();
}

function closePhotoPreview() {
  if (!photoLightbox.classList.contains('is-open')) return;
  photoLightbox.classList.remove('is-open');
  photoLightbox.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('lightbox-open');
  lightboxImage.src = '';
  if (previousPhotoFocus) previousPhotoFocus.focus();
}

closePhotoLightbox.addEventListener('click', closePhotoPreview);
photoLightbox.querySelectorAll('[data-close-lightbox]').forEach(element => {
  element.addEventListener('click', closePhotoPreview);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closePhotoPreview();
});

citySelect.addEventListener('change', () => {
  selectCity(citySelect.value);
});


/* =========================
   WEATHER LABEL
========================= */

function weatherLabel(code) {

  if (code === 0) return 'Cerah';

  if ([1, 2, 3].includes(code)) {
    return 'Cerah berawan / berawan';
  }

  if ([45, 48].includes(code)) return 'Berkabut';

  if ([51, 53, 55, 56, 57].includes(code)) {
    return 'Gerimis';
  }

  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return 'Hujan';
  }

  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return 'Salju';
  }

  if ([95, 96, 99].includes(code)) {
    return 'Hujan petir';
  }

  return 'Kondisi cuaca terkini';
}


/* =========================
   AQI CATEGORY
========================= */

function getAqiCategory(value) {

  if (!Number.isFinite(value)) {
    return {
      label: 'Data AQI tidak tersedia',
      className: 'aqi-unavailable',
      impact: 'Dampak kesehatan belum dapat ditentukan karena data AQI belum tersedia.',
      activity: 'Tunggu hingga data kualitas udara berhasil dimuat sebelum menentukan aktivitas luar ruangan.'
    };
  }

  if (value <= 50) {
    return {
      label: 'Baik',
      className: 'aqi-good',
      impact: 'Kualitas udara tergolong baik. Risiko gangguan kesehatan akibat polusi udara umumnya rendah.',
      activity: 'Aktivitas luar ruangan seperti berjalan, bersepeda, dan olahraga dapat dilakukan seperti biasa.'
    };
  }

  if (value <= 100) {
    return {
      label: 'Sedang',
      className: 'aqi-moderate',
      impact: 'Kualitas udara masih dapat diterima. Sebagian kecil orang yang sangat sensitif terhadap polusi mungkin mengalami ketidaknyamanan.',
      activity: 'Aktivitas luar ruangan umumnya masih dapat dilakukan. Kelompok yang sangat sensitif sebaiknya memperhatikan kondisi tubuh.'
    };
  }

  if (value <= 150) {
    return {
      label: 'Tidak sehat bagi kelompok sensitif',
      className: 'aqi-sensitive',
      impact: 'Anak-anak, lansia, serta orang dengan gangguan pernapasan atau penyakit jantung dapat lebih berisiko mengalami gejala.',
      activity: 'Kelompok sensitif sebaiknya mengurangi aktivitas fisik berat di luar ruangan.'
    };
  }

  if (value <= 200) {
    return {
      label: 'Tidak sehat',
      className: 'aqi-unhealthy',
      impact: 'Sebagian masyarakat dapat mulai mengalami dampak kesehatan. Kelompok sensitif berpotensi mengalami dampak yang lebih serius.',
      activity: 'Kurangi aktivitas fisik di luar ruangan, terutama olahraga berat.'
    };
  }

  if (value <= 300) {
    return {
      label: 'Sangat tidak sehat',
      className: 'aqi-very-unhealthy',
      impact: 'Risiko dampak kesehatan meningkat bagi seluruh kelompok masyarakat, terutama kelompok sensitif.',
      activity: 'Hindari aktivitas fisik di luar ruangan dan pilih kegiatan di dalam ruangan.'
    };
  }

  return {
    label: 'Berbahaya',
    className: 'aqi-hazardous',
    impact: 'Kondisi ini merupakan peringatan kesehatan serius. Semua orang dapat berisiko mengalami dampak kesehatan.',
    activity: 'Hindari kegiatan di luar ruangan dan ikuti arahan otoritas kesehatan setempat.'
  };
}


/* =========================
   UPDATE AQI GUIDANCE
========================= */

function updateAqiGuidance(value) {

  const category = getAqiCategory(value);

  const aqiValue = document.getElementById('aqiValue');
  const aqiStatus = document.getElementById('aqiStatus');
  const chip = document.getElementById('aqiCategoryChip');

  const summary = document.getElementById('guidanceSummary');
  const impact = document.getElementById('healthImpact');
  const activity = document.getElementById('activityAdvice');

  const classes = [
    'aqi-good',
    'aqi-moderate',
    'aqi-sensitive',
    'aqi-unhealthy',
    'aqi-very-unhealthy',
    'aqi-hazardous',
    'aqi-unavailable'
  ];

  [aqiValue, aqiStatus, chip].forEach(element => {

    element.classList.remove(...classes);
    element.classList.add(category.className);

  });

  summary.textContent = Number.isFinite(value)
    ? `AQI ${Math.round(value)} termasuk kategori ${category.label.toLowerCase()}.`
    : 'Panduan akan menyesuaikan setelah data AQI tersedia.';

  impact.textContent = category.impact;
  activity.textContent = category.activity;
}


/* =========================
   LOAD LIVE CITY DATA
========================= */

async function loadCity(key) {

  const city = cityData[key];

  if (!city) return;

  const requestId = ++latestRequest;

  document.getElementById('weatherDescription').textContent = 'Memuat cuaca...';
  document.getElementById('aqiStatus').textContent = 'Memuat kualitas udara...';

  document.getElementById('dataNote').textContent =
    `Mengambil data terkini untuk ${city.name}...`;

  updateAqiGuidance(null);

  const base =
    `latitude=${city.lat}&longitude=${city.lon}`;

  const weatherUrl =
    `https://api.open-meteo.com/v1/forecast?${base}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`;

  const airUrl =
    `https://air-quality-api.open-meteo.com/v1/air-quality?${base}&current=us_aqi,pm2_5,pm10&timezone=auto`;

  try {

    const [weatherRes, airRes] = await Promise.all([
      fetch(weatherUrl),
      fetch(airUrl)
    ]);

    if (!weatherRes.ok || !airRes.ok) {
      throw new Error('API tidak merespons');
    }

    const [weather, air] = await Promise.all([
      weatherRes.json(),
      airRes.json()
    ]);

    if (requestId !== latestRequest) return;

    const w = weather.current || {};
    const a = air.current || {};

    document.getElementById('temperatureValue').textContent =
      Number.isFinite(w.temperature_2m)
        ? `${Math.round(w.temperature_2m)}°C`
        : '--°C';

    document.getElementById('weatherDescription').textContent =
      weatherLabel(w.weather_code);
    document.getElementById('humidityValue').textContent =
      Number.isFinite(w.relative_humidity_2m) ? `${Math.round(w.relative_humidity_2m)}%` : '--%';
    document.getElementById('feelsLikeValue').textContent =
      Number.isFinite(w.apparent_temperature) ? `${Math.round(w.apparent_temperature)}°C` : '--°C';

    document.getElementById('aqiValue').textContent =
      Number.isFinite(a.us_aqi)
        ? Math.round(a.us_aqi)
        : '--';

    document.getElementById('aqiStatus').textContent =
      getAqiCategory(a.us_aqi).label;

    updateAqiGuidance(a.us_aqi);

    document.getElementById('pm25Value').textContent =
      Number.isFinite(a.pm2_5)
        ? `${a.pm2_5.toFixed(1)} µg/m³`
        : '-- µg/m³';

    document.getElementById('pm10Value').textContent =
      Number.isFinite(a.pm10)
        ? `${a.pm10.toFixed(1)} µg/m³`
        : '-- µg/m³';

    document.getElementById('homePm25Value').textContent =
      Number.isFinite(a.pm2_5) ? `${a.pm2_5.toFixed(1)} µg/m³` : '-- µg/m³';
    document.getElementById('homePm10Value').textContent =
      Number.isFinite(a.pm10) ? `${a.pm10.toFixed(1)} µg/m³` : '-- µg/m³';

    document.getElementById('windValue').textContent =
      Number.isFinite(w.wind_speed_10m)
        ? `${w.wind_speed_10m} km/jam`
        : '-- km/jam';

    const updated = w.time
      ? new Date(w.time).toLocaleString('id-ID', {
          dateStyle: 'medium',
          timeStyle: 'short'
        })
      : 'waktu tidak tersedia';

    document.getElementById('dataNote').textContent =
      `${city.name} · Data Open-Meteo · Diperbarui: ${updated}. Nilai dapat berubah mengikuti pembaruan penyedia data.`;

  } catch (error) {

    if (requestId !== latestRequest) return;

    document.getElementById('weatherDescription').textContent =
      'Data cuaca belum dapat dimuat';

    document.getElementById('aqiStatus').textContent =
      'Data kualitas udara belum dapat dimuat';

    updateAqiGuidance(null);

    document.getElementById('dataNote').textContent =
      'Periksa koneksi internet lalu pilih kota kembali. Data real-time memerlukan akses internet.';

  }
}


/* =========================
   TEMPERATURE SIMULATOR
========================= */

const temperatureSlider =
  document.getElementById('temperatureSlider');

const simTemperature =
  document.getElementById('simTemperatureValue');

const simStatus =
  document.getElementById('simulatorStatus');

const simStatusTitle =
  document.getElementById('simulatorStatusTitle');

const simStatusText =
  document.getElementById('simulatorStatusText');

const sweatLevel =
  document.getElementById('sweatLevel');

const sweatResponse =
  document.getElementById('sweatExplanation');

const sweatBar =
  document.getElementById('sweatBar');

const adhLevel =
  document.getElementById('adhLevel');

const adhResponse =
  document.getElementById('adhExplanation');

const adhBar =
  document.getElementById('adhBar');

const urineLevel =
  document.getElementById('urineLevel');

const urineResponse =
  document.getElementById('urineExplanation');

const urineBar =
  document.getElementById('urineBar');


function updateTemperatureSimulation(value) {

  const temp = Number(value);

  simTemperature.textContent = `${temp}°C`;

  let status, tone, statusText;
  let sweatLabel, sweat, sweatPct;
  let adhLabel, adh, adhPct;
  let urineLabel, urine, urinePct;

  if (temp <= 18) {

    status = 'Kondisi dingin';
    tone = 'cold';

    statusText =
      'Tubuh cenderung mengurangi pelepasan panas dan produksi keringat.';

    sweatLabel = 'Rendah';
    sweatPct = 20;

    adhLabel = 'Dapat menurun';
    adhPct = 30;

    urineLabel = 'Dapat meningkat';
    urinePct = 75;

    sweat =
      'Produksi keringat umumnya berkurang karena tubuh tidak perlu banyak melepaskan panas melalui penguapan.';

    adh =
      'Pada kondisi dingin, pelepasan ADH dapat menurun. Besarnya respons berbeda pada setiap orang.';

    urine =
      'Urine dapat meningkat (cold diuresis) karena lebih sedikit air diserap kembali oleh ginjal.';

  } else if (temp <= 27) {

    status = 'Kondisi sejuk hingga nyaman';
    tone = 'mild';

    statusText =
      'Tubuh relatif nyaman dan menjaga suhu serta keseimbangan cairan.';

    sweatLabel = 'Normal / sedikit';
    sweatPct = 35;

    adhLabel = 'Menyesuaikan kebutuhan';
    adhPct = 45;

    urineLabel = 'Relatif normal';
    urinePct = 50;

    sweat =
      'Keringat biasanya sedikit atau dalam jumlah normal untuk membantu menjaga suhu tubuh.';

    adh =
      'ADH membantu menjaga keseimbangan air sesuai kebutuhan tubuh.';

    urine =
      'Produksi urine cenderung mengikuti keseimbangan cairan yang masuk dan keluar.';

  } else if (temp <= 34) {

    status = 'Kondisi hangat';
    tone = 'warm';

    statusText =
      'Tubuh mulai meningkatkan pelepasan panas melalui penguapan keringat.';

    sweatLabel = 'Mulai meningkat';
    sweatPct = 65;

    adhLabel = 'Dapat meningkat';
    adhPct = 65;

    urineLabel = 'Cenderung berkurang';
    urinePct = 35;

    sweat =
      'Produksi keringat mulai meningkat. Penguapan keringat membantu melepaskan panas dari tubuh.';

    adh =
      'Jika cairan banyak hilang melalui keringat, pelepasan ADH dapat meningkat untuk membantu menghemat air.';

    urine =
      'Ginjal dapat menyerap kembali lebih banyak air sehingga urine cenderung lebih sedikit dan pekat.';

  } else {

    status = 'Kondisi sangat panas';
    tone = 'hot';

    statusText =
      'Tubuh membutuhkan pelepasan panas lebih besar dan perlu menjaga cairan.';

    sweatLabel = 'Tinggi';
    sweatPct = 90;

    adhLabel = 'Dapat meningkat';
    adhPct = 85;

    urineLabel = 'Dapat lebih sedikit';
    urinePct = 20;

    sweat =
      'Keringat dapat meningkat untuk membantu mendinginkan tubuh. Pastikan tubuh mendapat cairan yang cukup.';

    adh =
      'Kehilangan cairan yang lebih besar dapat merangsang peningkatan ADH agar ginjal menyerap kembali lebih banyak air.';

    urine =
      'Urine dapat menjadi lebih sedikit dan pekat karena tubuh berusaha mempertahankan cairan.';

  }

  simStatus.className = `simulator-status ${tone}`;

  simStatusTitle.textContent = status;
  simStatusText.textContent = statusText;

  sweatLevel.textContent = sweatLabel;
  sweatResponse.textContent = sweat;
  sweatBar.style.width = `${sweatPct}%`;

  adhLevel.textContent = adhLabel;
  adhResponse.textContent = adh;
  adhBar.style.width = `${adhPct}%`;

  urineLevel.textContent = urineLabel;
  urineResponse.textContent = urine;
  urineBar.style.width = `${urinePct}%`;
}

temperatureSlider.addEventListener('input', event => {
  updateTemperatureSimulation(event.target.value);
});

updateTemperatureSimulation(temperatureSlider.value);


/* =========================
   USE LIVE TEMPERATURE
========================= */

document.getElementById('useLiveTemperature')
  .addEventListener('click', () => {

    const liveValue = Number.parseFloat(
      document.getElementById('temperatureValue').textContent
    );

    if (!Number.isFinite(liveValue)) {
      alert('Data suhu kota belum tersedia.');
      return;
    }

    const boundedValue = Math.max(
      10,
      Math.min(45, Math.round(liveValue))
    );

    temperatureSlider.value = boundedValue;

    updateTemperatureSimulation(boundedValue);

  });


/* =========================
   SIDEBAR ACTIVE STATE
========================= */

document.querySelectorAll('.sidebar-link').forEach(link => {

  link.addEventListener('click', () => {

    document.querySelectorAll('.sidebar-link')
      .forEach(item => item.classList.remove('active'));

    link.classList.add('active');

  });

});
