// ==========================================
// PENGATURAN DAFTAR FOTO DI FOLDER "img/"
// ==========================================
const CONFIG = {
  folder: 'img/',
  // Masukkan nama file foto yang ada di dalam folder img/
  // Kamu bisa menambah atau mengurangi jumlah kartu di sini
  photos: [
    '1.jpg',
    '2.jpg',
    '3.jpg',
    '4.jpg',
    '5.jpg',
    '6.jpg',
    '7.jpg',
    '8.jpg'
  ]
};

const SUITS = ['♠', '♥', '♦', '♣'];

// State Aplikasi
let usedCards = new Set();
let currentCardIndex = null;
let timerInterval = null;
let durationSeconds = 15;

// Elemen DOM
const screens = {
  home: document.getElementById('screen-home'),
  board: document.getElementById('screen-board'),
  stage: document.getElementById('screen-stage')
};

const cardsGrid = document.getElementById('cards-grid');
const inputDuration = document.getElementById('input-duration');
const stageCardLabel = document.getElementById('stage-card-label');
const timerDisplay = document.getElementById('timer-display');
const timerBarFill = document.getElementById('timer-bar-fill');
const curtainOverlay = document.getElementById('curtain-overlay');
const poseImage = document.getElementById('pose-image');
const timeupBanner = document.getElementById('timeup-banner');
const cameraFlash = document.getElementById('camera-flash');

// Efek Suara Beep & Jepret Kamera (Tanpa perlu file MP3 tambahan)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playTone(freq, duration, type = 'sine') {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

// Navigasi Layar
function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
}

// Render Papan Kartu Remi
function renderBoard() {
  cardsGrid.innerHTML = '';
  CONFIG.photos.forEach((filename, index) => {
    const cardNumber = String(index + 1).padStart(2, '0');
    const suit = SUITS[index % SUITS.length];
    const isUsed = usedCards.has(index);

    const card = document.createElement('div');
    card.className = `playing-card ${isUsed ? 'used' : ''}`;
    card.innerHTML = `
      <div class="card-corner">
        <span>${cardNumber}</span>
        <span>${suit}</span>
      </div>
      <div class="card-center-number">${cardNumber}</div>
      <div class="card-corner bottom">
        <span>${cardNumber}</span>
        <span>${suit}</span>
      </div>
    `;

    card.addEventListener('click', () => openCardStage(index));
    cardsGrid.appendChild(card);
  });
}

// Buka Layar Foto untuk Kartu yang Dipilih
function openCardStage(index) {
  stopTimer();
  currentCardIndex = index;
  durationSeconds = Math.max(3, parseInt(inputDuration.value, 10) || 15);

  const cardNumber = String(index + 1).padStart(2, '0');
  stageCardLabel.textContent = `KARTU #${cardNumber}`;
  poseImage.src = CONFIG.folder + CONFIG.photos[index];

  // Reset UI Stage
  curtainOverlay.classList.remove('hidden');
  timeupBanner.classList.add('hidden');
  timerDisplay.textContent = `${durationSeconds}s`;
  timerDisplay.classList.remove('urgent');
  timerBarFill.style.width = '100%';

  showScreen('stage');
}

// Buka Tirai & Mulai Hitung Mundur
function revealAndStartTimer() {
  curtainOverlay.classList.add('hidden');
  usedCards.add(currentCardIndex);
  playTone(660, 0.15, 'triangle');

  const totalMs = durationSeconds * 1000;
  const startTime = Date.now();
  let lastSecond = durationSeconds;

  timerInterval = setInterval(() => {
    const elapsed = Date.now() - startTime;
    const remainingMs = Math.max(0, totalMs - elapsed);
    const remainingSec = Math.ceil(remainingMs / 1000);

    // Update Bar & Angka
    timerBarFill.style.width = `${(remainingMs / totalMs) * 100}%`;
    timerDisplay.textContent = `${remainingSec}s`;

    // Bunyi Detik Saat 5 Detik Terakhir
    if (remainingSec !== lastSecond && remainingSec > 0) {
      lastSecond = remainingSec;
      if (remainingSec <= 5) {
        timerDisplay.classList.add('urgent');
        playTone(880, 0.1, 'square');
      } else {
        playTone(440, 0.05, 'sine');
      }
    }

    // Waktu Habis!
    if (remainingMs <= 0) {
      stopTimer();
      triggerTimeUp();
    }
  }, 50);
}

function triggerTimeUp() {
  timerDisplay.textContent = '0s';
  timeupBanner.classList.remove('hidden');

  // Efek Kilatan Kamera & Suara Shutter
  cameraFlash.classList.add('flash');
  playTone(1200, 0.08, 'sawtooth');
  setTimeout(() => playTone(300, 0.25, 'triangle'), 90);
  setTimeout(() => cameraFlash.classList.remove('flash'), 200);
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

// Event Listeners
document.getElementById('btn-start').addEventListener('click', () => {
  renderBoard();
  showScreen('board');
});

document.getElementById('btn-back-home').addEventListener('click', () => {
  showScreen('home');
});

document.getElementById('btn-reset-cards').addEventListener('click', () => {
  usedCards.clear();
  renderBoard();
});

document.getElementById('btn-back-board').addEventListener('click', () => {
  stopTimer();
  renderBoard();
  showScreen('board');
});

document.getElementById('btn-reveal').addEventListener('click', revealAndStartTimer);