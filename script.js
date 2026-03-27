/* ─────────────────────────────────────────────────────────
   Christopreneur Academy — Telegram Mini App
   ───────────────────────────────────────────────────────── */

// ── 1. TELEGRAM WEBAPP INIT ──────────────────────────────
const tg = window.Telegram?.WebApp;

if (tg) {
  tg.ready();
  tg.expand();
  tg.setHeaderColor('#0B0F1A');
  tg.setBackgroundColor('#0B0F1A');
}

// Greet user if Telegram user data is available
const tgUser = tg?.initDataUnsafe?.user;
if (tgUser) {
  const name = tgUser.first_name || tgUser.username || 'Visionary';
  document.getElementById('user-greeting').textContent = `Welcome back, ${name} 👑`;
}

// ── 2. LESSON DATA ───────────────────────────────────────
const LESSONS = [
  {
    id: 1,
    emoji: '🔥',
    title: 'Kingdom Business Foundations',
    num: 'Lesson 01',
    duration: '42 min · 4 chapters',
    price: '$9.99',
    priceRaw: 999,
    desc: 'Discover how to build a business that honors God and serves humanity. This lesson unpacks the theology of work, dominion, and marketplace ministry for the modern believer.',
    chapters: [
      'The Theology of Entrepreneurship',
      'Dominion vs. Domination in Business',
      'The Kingdom Business Model',
      'Stewardship & Accountability'
    ],
    unlocked: false
  },
  {
    id: 2,
    emoji: '📖',
    title: 'Faith-Driven Financial Intelligence',
    num: 'Lesson 02',
    duration: '55 min · 5 chapters',
    price: '$12.99',
    priceRaw: 1299,
    desc: 'Learn how biblical financial principles translate into real-world wealth building. Seed, multiply, and steward resources with kingdom precision and financial wisdom.',
    chapters: [
      'Tithing, Giving & Gospel Financing',
      'Biblical Wealth vs. Worldly Wealth',
      'The Six-Bucket Income System',
      'Investing as an Act of Worship',
      'Debt, Risk & Faith'
    ],
    unlocked: false
  },
  {
    id: 3,
    emoji: '🚀',
    title: 'Content, Brand & Kingdom Influence',
    num: 'Lesson 03',
    duration: '38 min · 3 chapters',
    price: '$7.99',
    priceRaw: 799,
    desc: 'Your voice is a kingdom asset. Learn how to craft a personal brand, create compelling content, and build influence as a Christopreneur in a distracted digital world.',
    chapters: [
      'Your Brand as Ministry',
      'Content Creation for Kingdom Impact',
      'Building an Audience That Converts'
    ],
    unlocked: false
  }
];

// ── 3. STATE ─────────────────────────────────────────────
const state = {
  lessons: JSON.parse(localStorage.getItem('cp_lessons') || 'null') || LESSONS,
  currentLesson: null
};

function saveState() {
  localStorage.setItem('cp_lessons', JSON.stringify(state.lessons));
}

function getLessonById(id) {
  return state.lessons.find(l => l.id === id);
}

// ── 4. SCREEN ROUTER ─────────────────────────────────────
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

// ── 5. WELCOME SCREEN ────────────────────────────────────
document.getElementById('enter-btn').addEventListener('click', () => {
  renderLessons();
  showScreen('lessons-screen');
  updateProgressRing();
});

// ── 6. LESSONS LIST ──────────────────────────────────────
function renderLessons() {
  const container = document.getElementById('lessons-list');
  container.innerHTML = '';

  state.lessons.forEach(lesson => {
    const isUnlocked = lesson.unlocked;
    const card = document.createElement('div');
    card.className = `lesson-card ${isUnlocked ? 'unlocked' : 'locked'}`;
    card.innerHTML = `
      <div class="lesson-icon">${lesson.emoji}</div>
      <div class="lesson-meta">
        <div class="lesson-num">${lesson.num}</div>
        <div class="lesson-name">${lesson.title}</div>
        <div class="lesson-dur">${lesson.duration}</div>
      </div>
      <div class="lesson-status">${isUnlocked ? '✅' : '🔒'}</div>
    `;
    card.addEventListener('click', () => openLesson(lesson.id));
    container.appendChild(card);
  });
}

function updateProgressRing() {
  const unlocked = state.lessons.filter(l => l.unlocked).length;
  const total    = state.lessons.length;
  const pct      = (unlocked / total) * 100;
  const circ     = 100; // stroke-dasharray

  const circle = document.getElementById('progress-circle');
  circle.style.strokeDashoffset = circ - pct;

  document.getElementById('progress-label').textContent = `${unlocked}/${total}`;
}

// ── 7. BACK BUTTON ───────────────────────────────────────
document.getElementById('back-btn').addEventListener('click', () => {
  showScreen('welcome-screen');
});

// ── 8. LESSON DETAIL ─────────────────────────────────────
function openLesson(id) {
  const lesson = getLessonById(id);
  if (!lesson) return;
  state.currentLesson = lesson;

  const container = document.getElementById('detail-inner');

  const chaptersHTML = lesson.chapters.map((ch, i) => `
    <div class="chapter-item">
      <div class="chapter-num">${i + 1}</div>
      <span>${ch}</span>
    </div>
  `).join('');

  const actionHTML = lesson.unlocked
    ? `<div style="display:flex;flex-direction:column;align-items:center;gap:14px;">
         <div class="detail-unlocked-badge">✅ Unlocked · Full Access</div>
         <button class="detail-access-btn" onclick="showToast('Starting lesson...')">
           ▶ Start Lesson
           <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
         </button>
       </div>`
    : `<button class="detail-unlock-btn" onclick="openPaymentModal(${lesson.id})">
         🔐 Unlock for ${lesson.price}
         <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
       </button>`;

  container.innerHTML = `
    <button class="detail-back" onclick="goBackFromDetail()">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
    </button>
    <span class="detail-emoji">${lesson.emoji}</span>
    <div class="detail-num">${lesson.num}</div>
    <h2 class="detail-title">${lesson.title}</h2>
    <div class="detail-dur">⏱ ${lesson.duration}</div>
    <div class="detail-divider"></div>
    <p class="detail-body">${lesson.desc}</p>
    <div class="detail-chapters">${chaptersHTML}</div>
    ${actionHTML}
  `;

  showScreen('detail-screen');
}

function goBackFromDetail() {
  renderLessons();
  updateProgressRing();
  showScreen('lessons-screen');
}

// expose to inline onclick
window.goBackFromDetail  = goBackFromDetail;
window.openPaymentModal  = openPaymentModal;
window.showToast         = showToast;

// ── 9. PAYMENT MODAL ─────────────────────────────────────
function openPaymentModal(id) {
  const lesson = getLessonById(id);
  if (!lesson) return;
  state.currentLesson = lesson;

  document.getElementById('modal-lesson-title').textContent = lesson.title;
  document.getElementById('modal-lesson-desc').textContent  = `Get lifetime access to "${lesson.title}".`;
  document.getElementById('modal-price').textContent        = lesson.price;

  document.getElementById('payment-modal').classList.remove('hidden');

  // Tell Telegram to show the main button (optional native button)
  if (tg?.MainButton) {
    tg.MainButton.setText(`Pay ${lesson.price}`);
    tg.MainButton.show();
    tg.MainButton.onClick(initiatePayment);
  }
}

document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('pay-btn').addEventListener('click', initiatePayment);

function closeModal() {
  document.getElementById('payment-modal').classList.add('hidden');
  tg?.MainButton?.hide();
}

function initiatePayment() {
  const lesson = state.currentLesson;
  if (!lesson) return;

  closeModal();

  // ── Telegram Invoice ─────────────────────────────────
  // In production, your bot backend would generate an invoice link
  // via the Telegram Bot API (sendInvoice) and you'd pass it here.
  // For demo/local, we simulate with a confirm dialog fallback.

  if (tg?.openInvoice) {
    // Real integration: replace 'YOUR_INVOICE_LINK' with a server-generated link
    // Example: tg.openInvoice('https://t.me/$INVOICE_SLUG', handlePaymentResult);
    tg.openInvoice('YOUR_INVOICE_LINK', handlePaymentResult);
  } else {
    // Fallback for browser preview / no Telegram context
    simulatePayment(lesson);
  }
}

function handlePaymentResult(status) {
  // status: 'paid' | 'cancelled' | 'failed'
  if (status === 'paid') {
    unlockLesson(state.currentLesson.id);
  } else if (status === 'cancelled') {
    showToast('Payment cancelled.', false);
  } else {
    showToast('Payment failed. Try again.', false);
  }
}

function simulatePayment(lesson) {
  // Demo-only: simulate a successful payment after a short delay
  showToast(`Processing payment for "${lesson.title}"...`, null);
  setTimeout(() => {
    unlockLesson(lesson.id);
  }, 1600);
}

function unlockLesson(id) {
  const lesson = state.lessons.find(l => l.id === id);
  if (lesson) {
    lesson.unlocked = true;
    saveState();
    showToast(`"${lesson.title}" unlocked! 🎉`);

    // Refresh the detail view if we're on it
    if (document.getElementById('detail-screen').classList.contains('active')) {
      openLesson(id);
    }

    renderLessons();
    updateProgressRing();
  }
}

// ── 10. TOAST ────────────────────────────────────────────
function showToast(msg, isSuccess = true) {
  const toast   = document.getElementById('toast');
  const msgEl   = document.getElementById('toast-msg');
  const iconEl  = toast.querySelector('.toast-icon');

  msgEl.textContent    = msg;
  iconEl.textContent   = isSuccess === null ? '⏳' : isSuccess ? '✅' : '❌';
  toast.classList.remove('hidden');

  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.add('hidden'), 2800);
}

// ── 11. TELEGRAM BACK BUTTON ─────────────────────────────
if (tg?.BackButton) {
  tg.BackButton.onClick(() => {
    if (document.getElementById('detail-screen').classList.contains('active')) {
      goBackFromDetail();
    } else if (document.getElementById('lessons-screen').classList.contains('active')) {
      showScreen('welcome-screen');
      tg.BackButton.hide();
    }
  });

  // Watch screen changes to toggle TG back button
  const observer = new MutationObserver(() => {
    const onWelcome = document.getElementById('welcome-screen').classList.contains('active');
    if (onWelcome) tg.BackButton.hide(); else tg.BackButton.show();
  });

  document.querySelectorAll('.screen').forEach(s => {
    observer.observe(s, { attributes: true, attributeFilter: ['class'] });
  });
}

// ── 12. CLOSE MODAL ON BACKDROP CLICK ────────────────────
document.getElementById('payment-modal').addEventListener('click', function (e) {
  if (e.target === this) closeModal();
});
