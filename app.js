(() => {
  'use strict';

  const STORAGE_KEY = 'calmpath_app_state_v2';
  const I18N = window.CALMPATH_I18N;

  /* ==================== STRUCTURAL DATA ==================== */
  const WEEKLY_SCORES = [1, 2, 3, 4, 5];

  const BOOKS_DATA = [
    {
      id: 'burnout-reset',
      author: 'Dr. Nadia Kusuma, M.Psi., Psikolog',
      coverStyle: 'navy',
      coverText: 'COGNITIVE\nRESET',
      featured: true
    },
    {
      id: 'emotional-regulation',
      coverStyle: 'teal',
      coverText: '',
      featured: false
    }
  ];

  const VIDEOS_DATA = [
    {
      id: 'deadline-overwhelm',
      duration: '4:20',
      progress: 0,
      hasProgressBar: false
    },
    {
      id: 'mindful-breath',
      duration: '3:00',
      progress: 65,
      hasProgressBar: true
    }
  ];

  const PSYCHOLOGISTS_DATA = [
    {
      id: 'nadia',
      name: 'Dr. Nadia Kusuma, M.Psi',
      rating: '4.9',
      tags: ['affordable', 'stress', 'chat'],
      avatarColor: '#F7C6D9',
      hairColor: '#2B215A',
      slots: ['Today 15:00 WIB', 'Today 17:30 WIB', 'Tomorrow 09:30 WIB']
    },
    {
      id: 'dimas',
      name: 'Dimas Prasetyo, M.Psi',
      rating: '4.8',
      tags: ['affordable', 'stress', 'chat'],
      avatarColor: '#BFEAF2',
      hairColor: '#241B5B',
      slots: ['Tomorrow 10:00 WIB', 'Tomorrow 14:00 WIB', 'Thu 16:00 WIB']
    },
    {
      id: 'putri',
      name: 'Putri Wulandari, M.Psi',
      rating: '4.9',
      tags: ['affordable', 'chat'],
      avatarColor: '#E5DCFA',
      hairColor: '#3A2B6B',
      slots: ['Today 19:00 WIB', 'Tomorrow 11:00 WIB', 'Fri 18:00 WIB']
    }
  ];

  const DEFAULT_HABITS = [
    { id: 'workout', done: true },
    { id: 'stretching', done: true },
    { id: 'walk', done: false },
    { id: 'water', done: true },
    { id: 'sleep', done: false },
    { id: 'meals', done: false }
  ];

  function createInitialState() {
    return {
      currentScreen: 'login',
      language: 'en',
      user: {
        name: 'Rose Park',
        firstName: 'Rose',
        role: 'Candidate · PT Nusantara Kreatif · Jakarta',
        email: 'rose.park@calmpath.id',
        streak: 7
      },
      selectedMood: 'Good',
      moodScore: 4.2,
      moodPeriod: 'week',
      dailyCheckin: {
        step: 0,
        tab: 'questions',
        answers: Array(8).fill(null),
        completed: false
      },
      weeklyCheck: {
        step: 0,
        tab: 'questions',
        answers: [null, null, null, null, null],
        completed: false
      },
      learn: {
        filter: 'all',
        search: '',
        bookmarks: ['mindful-breath'],
        videoProgress: {
          'deadline-overwhelm': 0,
          'mindful-breath': 65
        }
      },
      habits: DEFAULT_HABITS.map((h) => ({ ...h })),
      counseling: {
        view: 'psychologists',
        chip: 'all',
        sessions: []
      },
      privacy: {
        moodTrend: true,
        activity: true,
        participation: false
      },
      preCompanyResult: null
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      const base = createInitialState();
      const validLang = I18N.UI[parsed.language] ? parsed.language : 'en';
      return {
        ...base,
        ...parsed,
        language: validLang,
        user: { ...base.user, ...(parsed.user || {}) },
        dailyCheckin: { ...base.dailyCheckin, ...(parsed.dailyCheckin || {}) },
        weeklyCheck: { ...base.weeklyCheck, ...(parsed.weeklyCheck || {}) },
        learn: { ...base.learn, ...(parsed.learn || {}) },
        counseling: { ...base.counseling, ...(parsed.counseling || {}) },
        privacy: { ...base.privacy, ...(parsed.privacy || {}) },
        habits: Array.isArray(parsed.habits) && parsed.habits.length === 6
          ? base.habits.map((def, i) => ({ id: def.id, done: Boolean(parsed.habits[i]?.done) }))
          : base.habits
      };
    } catch {
      return createInitialState();
    }
  }

  let state = loadState();
  let authMode = 'login';
  let activeTimerId = null;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }

  /* ==================== I18N HELPERS ==================== */
  function getLang() {
    return I18N.UI[state.language] ? state.language : 'en';
  }

  function t(key, vars = {}) {
    const lang = getLang();
    let str = I18N.UI[lang][key] ?? I18N.UI.en[key] ?? key;
    Object.keys(vars).forEach((k) => {
      str = str.replaceAll(`{${k}}`, vars[k]);
    });
    return str;
  }

  function getMoodLabel(moodKey) {
    const keyMap = {
      Low: 'moodLow',
      Meh: 'moodMeh',
      Okay: 'moodOkay',
      Good: 'moodGood',
      Great: 'moodGreat'
    };
    return t(keyMap[moodKey] || 'moodGood');
  }

  function renderLanguageControls() {
    const lang = getLang();
    const meta = I18N.LANG_META.find((m) => m.code === lang) || I18N.LANG_META[0];
    document.getElementById('langCurrentCode').textContent = meta.short;
    const profileBadge = document.getElementById('profileLangBadge');
    if (profileBadge) profileBadge.textContent = meta.short;

    const menuEl = document.getElementById('langMenu');
    if (menuEl) {
      menuEl.innerHTML = I18N.LANG_META.map((item) => `
        <button type="button" class="lang-option ${item.code === lang ? 'active' : ''}" data-set-lang="${item.code}" role="option" aria-selected="${item.code === lang}">
          <span>${item.native}</span>
          <span class="lang-option-code">${item.short}</span>
        </button>
      `).join('');
    }

    const gridEl = document.getElementById('profileLangGrid');
    if (gridEl) {
      gridEl.innerHTML = I18N.LANG_META.map((item) => `
        <button type="button" class="lang-card-btn ${item.code === lang ? 'active' : ''}" data-set-lang="${item.code}">
          <span>${item.native}</span>
          <span class="lang-card-code">${item.short}</span>
        </button>
      `).join('');
    }

    const loginLangEl = document.getElementById('loginLangBar');
    if (loginLangEl) {
      loginLangEl.innerHTML = I18N.LANG_META.map((item) => `
        <button type="button" class="login-lang-btn ${item.code === lang ? 'active' : ''}" data-set-lang="${item.code}">
          <span>${item.native}</span>
        </button>
      `).join('');
    }
  }

  function applyStaticTranslations() {
    const lang = getLang();
    document.documentElement.lang = lang;
    document.title = t('pageTitle');

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      el.innerHTML = t(el.dataset.i18nHtml);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
    });

    renderAuthTexts();
    renderLanguageControls();
  }

  function setLanguage(langCode) {
    if (!I18N.UI[langCode]) return;
    state.language = langCode;
    saveState();
    applyStaticTranslations();

    const s = state.currentScreen;
    if (s === 'home') renderHome();
    if (s === 'daily-checkin') renderDailyCheckin();
    if (s === 'weekly-check') renderWeeklyCheck();
    if (s === 'learn') renderLearn();
    if (s === 'track') renderTrack();
    if (s === 'counseling') renderCounseling();
    if (s === 'profile') renderProfile();

    const meta = I18N.LANG_META.find((m) => m.code === langCode);
    showToast(t('langChangedToast', { lang: meta ? meta.native : langCode }));
  }

  /* ==================== CUSTOM ILLUSTRATIONS ==================== */
  function getMascotSVG() {
    return `<img src="logo.png" alt="CALMPATH Logo" class="mascot-img" />`;
  }

  function getAvatarSVG(bg = '#FCE3EE', hair = '#2E235C') {
    return `
      <svg viewBox="0 0 64 64" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <rect width="64" height="64" fill="${bg}"/>
        <path d="M16 32 C16 14, 48 14, 48 32 L49 48 L15 48 Z" fill="${hair}"/>
        <path d="M14 64 C16 49, 48 49, 50 64 Z" fill="#4FD6E2"/>
        <circle cx="32" cy="31" r="11.5" fill="#FFE0D2"/>
        <path d="M21 28 C25 22, 39 22, 43 28 C38 24, 26 24, 21 28 Z" fill="${hair}"/>
        <circle cx="28" cy="31" r="1.4" fill="#231A5C"/>
        <circle cx="36" cy="31" r="1.4" fill="#231A5C"/>
        <path d="M29.5 35.5 Q32 37.5 34.5 35.5" fill="none" stroke="#C85B7B" stroke-width="1.6" stroke-linecap="round"/>
      </svg>
    `;
  }

  function getMoodFaceSVG(type) {
    const map = {
      Low: `<svg viewBox="0 0 28 28" width="22" height="22"><circle cx="14" cy="14" r="11" fill="#F2E4EC" stroke="#8C7E99" stroke-width="1.6"/><circle cx="10.5" cy="11.5" r="1.2" fill="#6E6582"/><circle cx="17.5" cy="11.5" r="1.2" fill="#6E6582"/><path d="M10 18 Q14 15 18 18" fill="none" stroke="#6E6582" stroke-width="1.6" stroke-linecap="round"/></svg>`,
      Meh: `<svg viewBox="0 0 28 28" width="22" height="22"><circle cx="14" cy="14" r="11" fill="#F7E8EF" stroke="#8C7E99" stroke-width="1.6"/><circle cx="10.5" cy="11.5" r="1.2" fill="#6E6582"/><circle cx="17.5" cy="11.5" r="1.2" fill="#6E6582"/><path d="M10.5 17.5 Q14 16 17.5 17.5" fill="none" stroke="#6E6582" stroke-width="1.6" stroke-linecap="round"/></svg>`,
      Okay: `<svg viewBox="0 0 28 28" width="22" height="22"><circle cx="14" cy="14" r="11" fill="#FAF0F5" stroke="#8C7E99" stroke-width="1.6"/><circle cx="10.5" cy="11.5" r="1.2" fill="#6E6582"/><circle cx="17.5" cy="11.5" r="1.2" fill="#6E6582"/><line x1="10.5" y1="16.8" x2="17.5" y2="16.8" stroke="#6E6582" stroke-width="1.6" stroke-linecap="round"/></svg>`,
      Good: `<svg viewBox="0 0 28 28" width="22" height="22"><circle cx="14" cy="14" r="11" fill="#82EAEE" stroke="#18A4B4" stroke-width="1.7"/><circle cx="10.5" cy="11.5" r="1.3" fill="#231A5C"/><circle cx="17.5" cy="11.5" r="1.3" fill="#231A5C"/><path d="M10 15.5 Q14 19 18 15.5" fill="none" stroke="#231A5C" stroke-width="1.7" stroke-linecap="round"/></svg>`,
      Great: `<svg viewBox="0 0 28 28" width="22" height="22"><circle cx="14" cy="14" r="11" fill="#FFE0EE" stroke="#D93D76" stroke-width="1.6"/><path d="M9.2 12 Q10.5 10 11.8 12" fill="none" stroke="#231A5C" stroke-width="1.5" stroke-linecap="round"/><path d="M16.2 12 Q17.5 10 18.8 12" fill="none" stroke="#231A5C" stroke-width="1.5" stroke-linecap="round"/><path d="M9.5 15.5 Q14 20 18.5 15.5" fill="none" stroke="#D93D76" stroke-width="1.8" stroke-linecap="round"/></svg>`
    };
    return map[type] || map.Good;
  }

  function hydrateStaticSVGs() {
    document.querySelectorAll('.mascot-badge').forEach((el) => {
      el.innerHTML = getMascotSVG();
    });
    document.querySelectorAll('[data-avatar="rose"]').forEach((el) => {
      el.innerHTML = getAvatarSVG();
    });
    document.querySelectorAll('.mood-face').forEach((el) => {
      const tile = el.closest('.mood-tile');
      if (tile) el.innerHTML = getMoodFaceSVG(tile.dataset.mood);
    });
  }

  /* ==================== TOAST & MODAL HELPERS ==================== */
  let toastTimeout = null;
  function showToast(msg) {
    const toast = document.getElementById('toastBanner');
    toast.textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.add('hidden');
    }, 2400);
  }

  function openModal(title, htmlContent, onBind) {
    const modal = document.getElementById('appModal');
    document.getElementById('modalTitle').textContent = title;
    const body = document.getElementById('modalBody');
    body.innerHTML = htmlContent;
    modal.classList.remove('hidden');
    if (typeof onBind === 'function') onBind(body);
  }

  function closeModal() {
    if (activeTimerId) {
      clearInterval(activeTimerId);
      activeTimerId = null;
    }
    document.getElementById('appModal').classList.add('hidden');
  }

  /* ==================== NAVIGATION / ROUTER ==================== */
  const CHROME_SCREENS = new Set(['home', 'learn', 'track', 'counseling', 'profile']);

  function navigateTo(screenName) {
    state.currentScreen = screenName;
    saveState();

    document.querySelectorAll('.screen').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `screen-${screenName}`);
    });

    const showChrome = CHROME_SCREENS.has(screenName);
    document.getElementById('appTopbar').classList.toggle('hidden', !showChrome);
    document.getElementById('bottomNav').classList.toggle('hidden', !showChrome);

    document.querySelectorAll('#bottomNav .nav-item, #desktopNav .desktop-nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nav === screenName);
    });

    window.scrollTo(0, 0);

    if (screenName === 'home') renderHome();
    if (screenName === 'daily-checkin') renderDailyCheckin();
    if (screenName === 'weekly-check') renderWeeklyCheck();
    if (screenName === 'learn') renderLearn();
    if (screenName === 'track') renderTrack();
    if (screenName === 'counseling') renderCounseling();
    if (screenName === 'profile') renderProfile();
  }

  /* ==================== AUTH / LOGIN ==================== */
  function renderAuthTexts() {
    const isSignup = authMode === 'signup';
    document.getElementById('signupNameGroup').classList.toggle('hidden', !isSignup);
    document.getElementById('authCardTitle').textContent = isSignup ? t('signupTitle') : t('loginTitle');
    document.getElementById('authCardSub').textContent = isSignup ? t('signupSub') : t('loginSub');
    document.getElementById('authSubmitText').textContent = isSignup ? t('btnCreateAccount') : t('btnLogin');
    document.getElementById('authFooterPrompt').textContent = isSignup ? t('alreadyHaveAccount') : t('newToCalmpath');
    document.getElementById('toggleAuthModeBtn').textContent = isSignup ? t('loginInsteadLink') : t('createAccountLink');
  }

  function bindAuth() {
    const form = document.getElementById('loginForm');
    const toggleModeBtn = document.getElementById('toggleAuthModeBtn');
    const togglePwdBtn = document.getElementById('togglePwdBtn');
    const pwdInput = document.getElementById('authPasswordInput');

    togglePwdBtn.addEventListener('click', () => {
      const isPwd = pwdInput.type === 'password';
      pwdInput.type = isPwd ? 'text' : 'password';
    });

    toggleModeBtn.addEventListener('click', () => {
      authMode = authMode === 'login' ? 'signup' : 'login';
      renderAuthTexts();
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailVal = document.getElementById('authEmailInput').value.trim();
      const nameVal = document.getElementById('authNameInput').value.trim();

      if (authMode === 'signup' && nameVal) {
        state.user.name = nameVal;
        state.user.firstName = nameVal.split(' ')[0];
      } else if (emailVal && emailVal.includes('@')) {
        const prefix = emailVal.split('@')[0].replace(/[._-]/g, ' ');
        const formatted = prefix.charAt(0).toUpperCase() + prefix.slice(1);
        if (formatted.length >= 2) {
          state.user.firstName = formatted.split(' ')[0];
          state.user.name = formatted;
        }
      } else {
        state.user.name = 'Rose Park';
        state.user.firstName = 'Rose';
      }

      if (emailVal) state.user.email = emailVal;
      saveState();
      showToast(t('welcomeBackToast', { name: state.user.firstName }));
      navigateTo('home');
    });

    document.getElementById('forgotPwdBtn').addEventListener('click', () => {
      openModal(
        t('resetPwdTitle'),
        `<p>${t('resetPwdDesc')}</p>
         <input type="email" id="resetEmailField" class="text-input" placeholder="rose.park@calmpath.id" />
         <button type="button" class="btn-navy btn-full" id="sendResetBtn">${t('sendRecoveryBtn')}</button>`,
        (body) => {
          body.querySelector('#sendResetBtn').addEventListener('click', () => {
            closeModal();
            showToast(t('recoverySentToast'));
          });
        }
      );
    });

    document.getElementById('otpLoginBtn').addEventListener('click', () => {
      openModal(
        t('otpModalTitle'),
        `<p>${t('otpModalDesc')}</p>
         <button type="button" class="btn-blush btn-full" id="googleQuickBtn">${t('googleQuickBtn')}</button>
         <button type="button" class="btn-navy btn-full" id="otpQuickBtn">${t('otpQuickBtn')}</button>`,
        (body) => {
          body.querySelector('#googleQuickBtn').addEventListener('click', () => {
            state.user.name = 'Rose Park';
            state.user.firstName = 'Rose';
            closeModal();
            showToast(t('signedInGoogleToast'));
            navigateTo('home');
          });
          body.querySelector('#otpQuickBtn').addEventListener('click', () => {
            closeModal();
            showToast(t('signedInOtpToast'));
            navigateTo('home');
          });
        }
      );
    });
  }

  /* ==================== SVG CHART RENDERERS ==================== */
  function buildSmoothPath(points) {
    if (points.length === 0) return '';
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cx1 = p0.x + (p1.x - p0.x) * 0.45;
      const cx2 = p0.x + (p1.x - p0.x) * 0.55;
      d += ` C ${cx1} ${p0.y}, ${cx2} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  }

  function renderHomeMoodChart() {
    const container = document.getElementById('homeMoodChart');
    const isWeek = state.moodPeriod === 'week';
    const lang = getLang();

    const labels = isWeek
      ? I18N.UI[lang].daysWeek
      : I18N.UI[lang].weeksMonth;
    const values = isWeek
      ? [3.3, 3.8, 3.2, 4.0, 3.9, 4.4, state.moodScore]
      : [3.1, 3.4, 3.6, 3.5, 4.0, 4.1, state.moodScore];

    document.getElementById('moodStatsSubtitle').textContent = isWeek
      ? t('moodStatsWeekSub')
      : t('moodStatsMonthSub');

    const W = 320;
    const H = 104;
    const padX = 18;
    const padTop = 14;
    const padBot = 24;
    const usableW = W - padX * 2;
    const usableH = H - padTop - padBot;

    const pts = values.map((v, idx) => {
      const x = padX + (idx / (values.length - 1)) * usableW;
      const norm = Math.max(1.5, Math.min(5, v));
      const y = padTop + ((5 - norm) / 3.5) * usableH;
      return { x, y, v: Number(v).toFixed(1), label: labels[idx] };
    });

    const linePath = buildSmoothPath(pts);
    const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${H - padBot} L ${pts[0].x} ${H - padBot} Z`;

    container.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="100%" height="104" overflow="visible">
        <defs>
          <linearGradient id="moodStrokeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#3BD2DF"/>
            <stop offset="55%" stop-color="#7B6FE0"/>
            <stop offset="100%" stop-color="#D93D76"/>
          </linearGradient>
          <linearGradient id="moodFillGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#D93D76" stop-opacity="0.18"/>
            <stop offset="100%" stop-color="#3BD2DF" stop-opacity="0.01"/>
          </linearGradient>
        </defs>
        <line x1="${padX}" y1="${padTop}" x2="${W - padX}" y2="${padTop}" stroke="#F3EBF1" stroke-dasharray="3 3"/>
        <line x1="${padX}" y1="${padTop + usableH * 0.5}" x2="${W - padX}" y2="${padTop + usableH * 0.5}" stroke="#F3EBF1" stroke-dasharray="3 3"/>
        <line x1="${padX}" y1="${H - padBot}" x2="${W - padX}" y2="${H - padBot}" stroke="#EFE5EC"/>
        <path d="${areaPath}" fill="url(#moodFillGrad)"/>
        <path d="${linePath}" fill="none" stroke="url(#moodStrokeGrad)" stroke-width="2.6" stroke-linecap="round"/>
        ${pts.map((p, i) => `
          <circle class="chart-dot" data-idx="${i}" cx="${p.x}" cy="${p.y}" r="3.8" fill="#FFFFFF" stroke="${i > 3 ? '#D93D76' : '#3BD2DF'}" stroke-width="2.2" style="cursor:pointer"/>
          <text x="${p.x}" y="${H - 6}" text-anchor="middle" font-size="9.5" font-weight="600" fill="#8A809E">${p.label}</text>
        `).join('')}
      </svg>
    `;

    container.querySelectorAll('.chart-dot').forEach((dot) => {
      dot.addEventListener('mouseenter', () => {
        const idx = Number(dot.dataset.idx);
        const p = pts[idx];
        const existing = container.querySelector('.chart-tooltip');
        if (existing) existing.remove();
        const tip = document.createElement('div');
        tip.className = 'chart-tooltip';
        tip.textContent = `${p.label}: ${p.v} / 5`;
        tip.style.left = `${(p.x / W) * 100}%`;
        tip.style.top = `${p.y}px`;
        container.appendChild(tip);
      });
      dot.addEventListener('mouseleave', () => {
        const existing = container.querySelector('.chart-tooltip');
        if (existing) existing.remove();
      });
    });
  }

  function renderTrackDualChart() {
    const container = document.getElementById('trackDualChart');
    const doneCount = state.habits.filter((h) => h.done).length;
    const todayAct = Math.round(2.5 + (doneCount / 6) * 2.3);

    const labels = I18N.UI[getLang()].daysWeek;
    const moodVals = [3.1, 3.6, 3.2, 4.0, 4.1, 4.4, state.moodScore];
    const actVals = [2.6, 3.5, 3.8, 3.5, 4.3, 4.2, todayAct];

    const W = 320;
    const H = 104;
    const padX = 18;
    const padTop = 12;
    const padBot = 24;
    const usableW = W - padX * 2;
    const usableH = H - padTop - padBot;

    const toPts = (arr) => arr.map((v, i) => ({
      x: padX + (i / (arr.length - 1)) * usableW,
      y: padTop + ((5 - Math.max(1.5, Math.min(5, v))) / 3.5) * usableH
    }));

    const mPts = toPts(moodVals);
    const aPts = toPts(actVals);

    container.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="100%" height="104">
        <line x1="${padX}" y1="${padTop}" x2="${W - padX}" y2="${padTop}" stroke="#F3EBF1" stroke-dasharray="3 3"/>
        <line x1="${padX}" y1="${padTop + usableH * 0.5}" x2="${W - padX}" y2="${padTop + usableH * 0.5}" stroke="#F3EBF1" stroke-dasharray="3 3"/>
        <line x1="${padX}" y1="${H - padBot}" x2="${W - padX}" y2="${H - padBot}" stroke="#EFE5EC"/>
        <path d="${buildSmoothPath(aPts)}" fill="none" stroke="#3BD2DF" stroke-width="2.4" stroke-linecap="round"/>
        <path d="${buildSmoothPath(mPts)}" fill="none" stroke="#D93D76" stroke-width="2.4" stroke-linecap="round"/>
        ${labels.map((lbl, i) => `
          <circle cx="${aPts[i].x}" cy="${aPts[i].y}" r="2.8" fill="#3BD2DF"/>
          <circle cx="${mPts[i].x}" cy="${mPts[i].y}" r="2.8" fill="#D93D76"/>
          <text x="${mPts[i].x}" y="${H - 6}" text-anchor="middle" font-size="9.5" font-weight="600" fill="#8A809E">${lbl}</text>
        `).join('')}
      </svg>
    `;
  }

  /* ==================== SCREEN 2: HOME ==================== */
  function renderHome() {
    const hour = new Date().getHours();
    const partKey = hour < 12 ? 'partMorning' : hour < 18 ? 'partAfternoon' : 'partEvening';
    document.getElementById('greetingTitle').textContent = t('greeting', {
      part: t(partKey),
      name: state.user.firstName
    });

    const answeredCount = state.dailyCheckin.answers.filter((a) => a !== null).length;
    document.getElementById('homeCheckinBadge').textContent = t('questionsProgress', { n: answeredCount });
    document.getElementById('homeStartDailyBtn').textContent = state.dailyCheckin.completed
      ? t('viewDailySummary')
      : answeredCount > 0
        ? t('resumeDailyCheckin')
        : t('startDailyCheckin');

    document.getElementById('moodHelperText').textContent = state.dailyCheckin.completed
      ? t('moodSavedHelper', { mood: getMoodLabel(state.selectedMood) })
      : t('moodDefaultHelper');

    document.querySelectorAll('#moodSelector .mood-tile').forEach((tile) => {
      tile.classList.toggle('active', tile.dataset.mood === state.selectedMood);
    });

    document.getElementById('homeStreakVal').textContent = `${state.user.streak}d`;
    document.getElementById('homeMoodVal').textContent = Number(state.moodScore).toFixed(1);

    const doneCount = state.habits.filter((h) => h.done).length;
    document.getElementById('homeActiveVal').textContent = `${25 + doneCount * 7}m`;

    document.querySelectorAll('#moodPeriodToggle .seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.period === state.moodPeriod);
    });

    renderHomeMoodChart();
  }

  function bindHome() {
    document.querySelectorAll('#moodSelector .mood-tile').forEach((tile) => {
      tile.addEventListener('click', () => {
        state.selectedMood = tile.dataset.mood;
        state.moodScore = parseFloat(tile.dataset.score);
        saveState();
        renderHome();
        showToast(t('moodUpdatedToast', { mood: getMoodLabel(state.selectedMood) }));
      });
    });

    document.querySelectorAll('#moodPeriodToggle .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.moodPeriod = btn.dataset.period;
        saveState();
        renderHome();
      });
    });

    document.getElementById('shortcutWatchVideo').addEventListener('click', () => {
      state.learn.filter = 'videos';
      saveState();
      navigateTo('learn');
    });
  }

  /* ==================== SCREEN 3: DAILY CHECK-IN ==================== */
  function renderDailyCheckin() {
    const dc = state.dailyCheckin;
    const questions = I18N.DAILY_QUESTIONS_BY_LANG[getLang()];
    const total = questions.length;
    const currentQ = questions[dc.step];

    const answered = dc.answers.filter((x) => x !== null).length;
    const pct = dc.tab === 'summary' ? 100 : Math.max(12.5, ((dc.step + 1) / total) * 100);
    document.getElementById('dailyProgressBar').style.width = `${pct}%`;
    document.getElementById('dailyStepCounter').textContent =
      dc.tab === 'summary' ? t('doneLabel') : `Q${dc.step + 1} / ${total}`;

    document.querySelectorAll('#dailyFlowTabs .flow-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.tab === dc.tab);
    });

    const card = document.getElementById('dailyCardContent');

    if (dc.tab === 'questions') {
      const selectedIdx = dc.answers[dc.step];
      card.innerHTML = `
        <div class="question-meta-row">
          <span class="pill-badge pill-lavender">${currentQ.category}</span>
          <span class="question-count">${t('questionOf', { n: dc.step + 1, total })}</span>
        </div>
        <h2 class="question-title">${currentQ.question}</h2>
        <div class="options-stack">
          ${currentQ.options.map((opt, idx) => `
            <button type="button" class="option-pill-btn ${selectedIdx === idx ? 'selected' : ''}" data-opt="${idx}">
              <span>${opt}</span>
            </button>
          `).join('')}
        </div>
        <div class="question-nav-row">
          <button type="button" class="btn-prev-pill" id="dailyPrevBtn" ${dc.step === 0 ? 'disabled' : ''}>${t('btnPrevious')}</button>
          <button type="button" class="btn-navy flex-1" id="dailyNextBtn">
            ${dc.step === total - 1 ? t('btnReviewSync') : t('btnNextQuestion')}
          </button>
        </div>
      `;

      card.querySelectorAll('.option-pill-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          dc.answers[dc.step] = Number(btn.dataset.opt);
          saveState();
          renderDailyCheckin();
        });
      });

      card.querySelector('#dailyPrevBtn').addEventListener('click', () => {
        if (dc.step > 0) {
          dc.step--;
          saveState();
          renderDailyCheckin();
        }
      });

      card.querySelector('#dailyNextBtn').addEventListener('click', () => {
        if (dc.answers[dc.step] === null) {
          dc.answers[dc.step] = 0;
        }
        if (dc.step < total - 1) {
          dc.step++;
        } else {
          dc.tab = 'review';
        }
        saveState();
        renderDailyCheckin();
      });
    } else if (dc.tab === 'review') {
      card.innerHTML = `
        <div class="question-meta-row">
          <span class="pill-badge pill-lavender">${t('tabReview')}</span>
          <span class="question-count">${t('answeredOf', { n: answered, total })}</span>
        </div>
        <div class="review-list">
          ${questions.map((q, idx) => {
            const ansIdx = dc.answers[idx];
            const ansText = ansIdx !== null ? q.options[ansIdx] : t('notAnsweredYet');
            return `
              <div class="review-item">
                <div class="review-item-text">
                  <div class="review-item-q">${idx + 1}. ${q.category}</div>
                  <div class="review-item-a">${ansText}</div>
                </div>
                <button type="button" class="review-edit-btn" data-jump="${idx}">${t('btnEdit')}</button>
              </div>
            `;
          }).join('')}
        </div>
        <button type="button" class="btn-navy btn-full" id="syncDailyBtn">${t('btnSyncSave')}</button>
      `;

      card.querySelectorAll('.review-edit-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          dc.step = Number(btn.dataset.jump);
          dc.tab = 'questions';
          saveState();
          renderDailyCheckin();
        });
      });

      card.querySelector('#syncDailyBtn').addEventListener('click', () => {
        dc.answers = dc.answers.map((a) => (a === null ? 0 : a));
        dc.completed = true;
        dc.tab = 'summary';
        saveState();
        renderDailyCheckin();
        showToast(t('dailySavedToast'));
      });
    } else {
      const avgWeight = dc.answers.reduce((acc, v) => acc + (v === null ? 0 : 3 - v), 0) / total;
      const toneLabel = avgWeight >= 2.2 ? t('toneSteady') : avgWeight >= 1.3 ? t('toneGentle') : t('toneSoftCare');
      card.innerHTML = `
        <div class="question-meta-row">
          <span class="pill-badge pill-mint">${t('savedPrivatelyBadge')}</span>
          <span class="question-count">${t('complete8of8')}</span>
        </div>
        <div class="summary-score-box">
          <div class="summary-big-score">${toneLabel}</div>
          <p class="summary-sub">${t('dailySummaryDesc', { name: state.user.firstName })}</p>
        </div>
        <div class="question-nav-row">
          <button type="button" class="btn-soft-outline" id="retakeDailyBtn">${t('btnEditAnswers')}</button>
          <button type="button" class="btn-navy flex-1" data-nav="home">${t('btnBackHome')}</button>
        </div>
      `;

      card.querySelector('#retakeDailyBtn').addEventListener('click', () => {
        dc.tab = 'questions';
        dc.step = 0;
        saveState();
        renderDailyCheckin();
      });
    }
  }

  function bindDailyCheckin() {
    document.querySelectorAll('#dailyFlowTabs .flow-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.dailyCheckin.tab = tab.dataset.tab;
        saveState();
        renderDailyCheckin();
      });
    });
  }

  /* ==================== SCREEN 4: WEEKLY WELL-BEING CHECK ==================== */
  function renderWeeklyCheck() {
    const wc = state.weeklyCheck;
    const lang = getLang();
    const questions = I18N.WEEKLY_QUESTIONS_BY_LANG[lang];
    const scaleLabels = I18N.WEEKLY_SCALE_BY_LANG[lang];
    const total = questions.length;
    const currentQ = questions[wc.step];

    document.getElementById('weeklyStepCounter').textContent =
      wc.tab === 'result' ? t('resultLabel') : t('ofTotal', { n: wc.step + 1, total });
    const pct = wc.tab === 'result' ? 100 : ((wc.step + 1) / total) * 100;
    document.getElementById('weeklyProgressBar').style.width = `${pct}%`;

    document.querySelectorAll('#weeklyFlowTabs .flow-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.tab === wc.tab);
    });

    const card = document.getElementById('weeklyCardContent');

    if (wc.tab === 'questions') {
      const selectedScore = wc.answers[wc.step] ?? 4;
      card.innerHTML = `
        <div class="question-meta-row">
          <span class="pill-badge pill-lavender">${currentQ.category}</span>
          <span class="question-count">${t('questionOf', { n: wc.step + 1, total })}</span>
        </div>
        <h2 class="question-title">${currentQ.question}</h2>
        <div class="options-stack">
          ${WEEKLY_SCORES.map((score, idx) => `
            <button type="button" class="option-pill-btn ${selectedScore === score ? 'selected' : ''}" data-score="${score}">
              <span>${scaleLabels[idx]}</span>
              <span class="option-score-badge">${score}</span>
            </button>
          `).join('')}
        </div>
        <div class="question-nav-row">
          <button type="button" class="btn-prev-pill" id="weeklyBackBtn">${wc.step === 0 ? t('navHome') : t('btnBack')}</button>
          <button type="button" class="btn-navy flex-1" id="weeklyContinueBtn">
            ${wc.step === total - 1 ? t('btnSeeResult') : t('btnContinue')}
          </button>
        </div>
      `;

      card.querySelectorAll('.option-pill-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          wc.answers[wc.step] = Number(btn.dataset.score);
          saveState();
          renderWeeklyCheck();
        });
      });

      card.querySelector('#weeklyBackBtn').addEventListener('click', () => {
        if (wc.step === 0) {
          navigateTo('home');
        } else {
          wc.step--;
          saveState();
          renderWeeklyCheck();
        }
      });

      card.querySelector('#weeklyContinueBtn').addEventListener('click', () => {
        if (wc.answers[wc.step] === null) wc.answers[wc.step] = 4;
        if (wc.step < total - 1) {
          wc.step++;
        } else {
          wc.completed = true;
          wc.tab = 'result';
        }
        saveState();
        renderWeeklyCheck();
      });
    } else {
      const filled = wc.answers.map((v) => (v === null ? 4 : v));
      const rawSum = filled.reduce((a, b) => a + b, 0);
      const pctScore = Math.round((rawSum / 25) * 100);
      const level = pctScore >= 72 ? t('levelThriving') : pctScore >= 50 ? t('levelModerate') : t('levelExtraCare');

      card.innerHTML = `
        <div class="question-meta-row">
          <span class="pill-badge pill-cyan">${t('who5Badge')}</span>
          <span class="question-count">${t('completedLabel')}</span>
        </div>
        <div class="summary-score-box">
          <div class="summary-big-score">${pctScore}%</div>
          <div style="font-weight:800; color:var(--navy); margin-top:4px;">${level}</div>
          <p class="summary-sub">${t('weeklySummaryDesc')}</p>
        </div>
        <div class="question-nav-row">
          <button type="button" class="btn-soft-outline" data-nav="counseling">${t('btnTalkCounselor')}</button>
          <button type="button" class="btn-navy flex-1" data-nav="home">${t('btnBackHome')}</button>
        </div>
      `;
    }
  }

  function bindWeeklyCheck() {
    document.querySelectorAll('#weeklyFlowTabs .flow-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.weeklyCheck.tab = tab.dataset.tab;
        saveState();
        renderWeeklyCheck();
      });
    });
  }

  /* ==================== SCREEN 5: LEARN ==================== */
  function getLocalizedBook(baseBook) {
    const tBook = I18N.BOOKS_BY_LANG[getLang()][baseBook.id];
    return { ...baseBook, ...tBook };
  }

  function getLocalizedVideo(baseVid) {
    const tVid = I18N.VIDEOS_BY_LANG[getLang()][baseVid.id];
    return { ...baseVid, ...tVid };
  }

  function renderLearn() {
    const query = state.learn.search.trim().toLowerCase();
    const filter = state.learn.filter;

    document.querySelectorAll('#learnTabs .seg-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.filter === filter);
    });

    const books = BOOKS_DATA.map(getLocalizedBook);
    const videos = VIDEOS_DATA.map(getLocalizedVideo);

    const filteredBooks = books.filter((b) =>
      !query || b.title.toLowerCase().includes(query) || (b.author || '').toLowerCase().includes(query) || b.badge.toLowerCase().includes(query)
    );
    const filteredVideos = videos.filter((v) =>
      !query || v.title.toLowerCase().includes(query) || v.tag.toLowerCase().includes(query)
    );

    document.getElementById('learnBooksSection').classList.toggle('hidden', filter === 'videos');
    document.getElementById('learnVideosSection').classList.toggle('hidden', filter === 'books');
    document.getElementById('learnColumns').classList.toggle('single-col', filter !== 'all');

    const booksList = document.getElementById('learnBooksList');
    booksList.innerHTML = filteredBooks.length
      ? filteredBooks.map((book) => {
          const isSaved = state.learn.bookmarks.includes(book.id);
          if (book.featured) {
            return `
              <div class="book-card">
                <div class="book-cover cover-navy">${book.coverText.replace('\n', '<br/>')}</div>
                <div class="book-info">
                  <div class="book-meta-row">
                    <span class="pill-badge pill-lavender">${book.badge}</span>
                    <span class="muted-label">${book.readTime}</span>
                  </div>
                  <h3 class="book-title">${book.title}</h3>
                  <p class="book-author">${book.author}</p>
                  <div class="book-actions-row">
                    <button type="button" class="btn-read-sm" data-read-book="${book.id}">${t('btnReadNow')}</button>
                    <button type="button" class="bookmark-btn ${isSaved ? 'saved' : ''}" data-bookmark="${book.id}" aria-label="Bookmark">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.1"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
                    </button>
                  </div>
                </div>
              </div>
            `;
          }
          return `
            <div class="book-card">
              <div class="book-cover cover-teal">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
              </div>
              <div class="book-info">
                <div class="book-meta-row">
                  <h3 class="book-title">${book.title}</h3>
                  <span class="pill-badge pill-cyan-soft">${book.badge}</span>
                </div>
                <p class="book-author">${book.author}</p>
              </div>
              <button type="button" class="btn-read-outline" data-read-book="${book.id}">${t('btnRead')}</button>
            </div>
          `;
        }).join('')
      : `<div class="card"><p class="muted-label">${t('noBooksMatch', { query })}</p></div>`;

    const videosList = document.getElementById('learnVideosList');
    videosList.innerHTML = filteredVideos.length
      ? filteredVideos.map((vid) => {
          const isSaved = state.learn.bookmarks.includes(vid.id);
          const pct = state.learn.videoProgress[vid.id] ?? vid.progress;
          return `
            <div class="video-card" data-play-video="${vid.id}">
              <div class="video-thumb">
                ${vid.id === 'mindful-breath'
                  ? `<div style="width:28px;height:28px;">${getMascotSVG()}</div>`
                  : `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#188C7E" stroke-width="2"><circle cx="12" cy="12" r="9"/><polygon points="10 8 16 12 10 16 10 8" fill="#188C7E"/></svg>`}
                ${!vid.hasProgressBar ? `<span class="video-duration-tag">${vid.duration}</span>` : ''}
              </div>
              <div class="video-info">
                ${!vid.hasProgressBar ? `<span class="pill-badge pill-mint" style="margin-bottom:4px;">${vid.tag}</span>` : ''}
                <h3 class="book-title">${vid.title}</h3>
                ${vid.hasProgressBar
                  ? `<p class="book-author">${pct === 100 ? t('completed100') : `${vid.leftPrefix} · ${pct}%`}</p>
                     <div class="video-progress-bar"><div class="video-progress-fill" style="width:${pct}%"></div></div>`
                  : ''}
              </div>
              <button type="button" class="bookmark-btn ${isSaved ? 'saved' : ''}" data-bookmark="${vid.id}" aria-label="Bookmark">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.1"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
              </button>
            </div>
          `;
        }).join('')
      : `<div class="card"><p class="muted-label">${t('noVideosMatch', { query })}</p></div>`;

    booksList.querySelectorAll('[data-read-book]').forEach((btn) => {
      btn.addEventListener('click', () => openBookReader(btn.dataset.readBook));
    });

    document.querySelectorAll('#screen-learn [data-bookmark]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.bookmark;
        const idx = state.learn.bookmarks.indexOf(id);
        if (idx >= 0) {
          state.learn.bookmarks.splice(idx, 1);
          showToast(t('removedBookmarkToast'));
        } else {
          state.learn.bookmarks.push(id);
          showToast(t('savedBookmarkToast'));
        }
        saveState();
        renderLearn();
      });
    });

    videosList.querySelectorAll('[data-play-video]').forEach((card) => {
      card.addEventListener('click', () => openVideoPlayer(card.dataset.playVideo));
    });
  }

  function openBookReader(bookId) {
    const base = BOOKS_DATA.find((b) => b.id === bookId);
    if (!base) return;
    const book = getLocalizedBook(base);
    openModal(
      book.title,
      `<span class="pill-badge pill-lavender" style="align-self:flex-start;">${book.author}</span>
       <p><strong>${t('overviewLabel')}</strong> ${book.summary}</p>
       ${book.chapters.map((ch) => `<div style="background:var(--blush);padding:11px;border-radius:14px;border:1px solid var(--blush-border);color:var(--navy);">${ch}</div>`).join('')}
       <button type="button" class="btn-navy btn-full" id="finishBookBtn">${t('btnMarkRead')}</button>`,
      (body) => {
        body.querySelector('#finishBookBtn').addEventListener('click', () => {
          closeModal();
          showToast(t('readingSavedToast'));
        });
      }
    );
  }

  function openVideoPlayer(videoId) {
    const base = VIDEOS_DATA.find((v) => v.id === videoId);
    if (!base) return;
    const vid = getLocalizedVideo(base);
    let seconds = 0;
    let running = true;

    openModal(
      vid.title,
      `<div style="background:linear-gradient(135deg,#d8f8fb,#fde4ef);border-radius:18px;padding:24px;text-align:center;">
         <div style="width:62px;height:62px;margin:0 auto 10px;">${getMascotSVG()}</div>
         <div id="breathTimerDisplay" style="font-size:26px;font-weight:800;color:var(--navy);">00:00</div>
         <div style="font-size:12px;font-weight:700;color:var(--cyan-text);margin-top:4px;">${vid.breathCycle}</div>
       </div>
       <div class="question-nav-row">
         <button type="button" class="btn-soft-outline" id="togglePlayBtn">${t('btnPause')}</button>
         <button type="button" class="btn-navy flex-1" id="completeSessionBtn">${t('btnCompleteSession')}</button>
       </div>`,
      (body) => {
        const display = body.querySelector('#breathTimerDisplay');
        const toggleBtn = body.querySelector('#togglePlayBtn');

        activeTimerId = setInterval(() => {
          if (!running) return;
          seconds++;
          const m = String(Math.floor(seconds / 60)).padStart(2, '0');
          const s = String(seconds % 60).padStart(2, '0');
          display.textContent = `${m}:${s}`;
        }, 1000);

        toggleBtn.addEventListener('click', () => {
          running = !running;
          toggleBtn.textContent = running ? t('btnPause') : t('btnResume');
        });

        body.querySelector('#completeSessionBtn').addEventListener('click', () => {
          state.learn.videoProgress[vid.id] = 100;
          saveState();
          closeModal();
          renderLearn();
          showToast(t('mindfulCompletedToast'));
        });
      }
    );
  }

  function bindLearn() {
    document.getElementById('learnSearchInput').addEventListener('input', (e) => {
      state.learn.search = e.target.value;
      renderLearn();
    });

    document.querySelectorAll('#learnTabs .seg-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.learn.filter = tab.dataset.filter;
        saveState();
        renderLearn();
      });
    });
  }

  /* ==================== SCREEN 6: TRACK ==================== */
  function renderTrack() {
    const lang = getLang();
    const habitTexts = I18N.HABITS_BY_LANG[lang];
    const doneCount = state.habits.filter((h) => h.done).length;
    document.getElementById('checklistCounter').textContent = t('doneCounter', {
      done: doneCount,
      total: state.habits.length
    });
    document.getElementById('trackStreakPill').textContent = `${Math.max(5, state.user.streak - 2)}${t('dayStreakSuffix')}`;

    const grid = document.getElementById('habitChecklistGrid');
    grid.innerHTML = state.habits.map((h) => {
      const text = habitTexts[h.id];
      return `
        <button type="button" class="habit-tile ${h.done ? 'done' : ''}" data-habit="${h.id}">
          <span class="habit-check-circle">
            ${h.done ? `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
          </span>
          <span>
            <span class="habit-name">${text.title}</span>
            <span class="habit-sub">${text.target}</span>
          </span>
        </button>
      `;
    }).join('');

    grid.querySelectorAll('.habit-tile').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = state.habits.find((h) => h.id === btn.dataset.habit);
        if (item) {
          item.done = !item.done;
          saveState();
          renderTrack();
          const title = habitTexts[item.id].title;
          showToast(t(item.done ? 'habitCheckedToast' : 'habitUncheckedToast', { title }));
        }
      });
    });

    renderTrackDualChart();
  }

  /* ==================== SCREEN 7: COUNSELING ==================== */
  function getLocalizedPsychologist(baseP) {
    const tP = I18N.PSYCHOLOGISTS_BY_LANG[getLang()][baseP.id];
    return { ...baseP, ...tP };
  }

  function renderCounseling() {
    const view = state.counseling.view;
    document.querySelectorAll('#counselingViewToggle .seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.cview === view);
    });

    document.getElementById('psychologistsSection').classList.toggle('hidden', view !== 'psychologists');
    document.getElementById('mySessionsSection').classList.toggle('hidden', view !== 'sessions');

    document.querySelectorAll('#counselingChips .chip-btn').forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.chip === state.counseling.chip);
    });

    const filtered = PSYCHOLOGISTS_DATA
      .filter((p) => state.counseling.chip === 'all' || p.tags.includes(state.counseling.chip))
      .map(getLocalizedPsychologist);

    const listEl = document.getElementById('psychologistsList');
    listEl.innerHTML = filtered.map((p) => `
      <div class="psych-card">
        <div class="psych-avatar">${getAvatarSVG(p.avatarColor, p.hairColor)}</div>
        <div class="psych-body">
          <div class="psych-top-row">
            <h3 class="psych-name">${p.name}</h3>
            <span class="psych-rating">★ ${p.rating}</span>
          </div>
          <p class="psych-meta">${p.meta}</p>
          <div class="psych-actions-row">
            <span class="price-badge">${p.price}</span>
            <button type="button" class="btn-profile-sm" data-psych-profile="${p.id}">${t('btnProfile')}</button>
            <button type="button" class="btn-book-sm" data-psych-book="${p.id}">${t('btnBookSession')}</button>
          </div>
        </div>
      </div>
    `).join('');

    listEl.querySelectorAll('[data-psych-profile]').forEach((btn) => {
      btn.addEventListener('click', () => openPsychProfileModal(btn.dataset.psychProfile));
    });
    listEl.querySelectorAll('[data-psych-book]').forEach((btn) => {
      btn.addEventListener('click', () => openBookSessionModal(btn.dataset.psychBook));
    });

    const sessionsEl = document.getElementById('mySessionsList');
    if (state.counseling.sessions.length === 0) {
      sessionsEl.innerHTML = `
        <div class="card" style="text-align:center; padding:24px 16px;">
          <h3 class="card-title">${t('noSessionsTitle')}</h3>
          <p class="card-sub" style="margin:6px 0 14px;">${t('noSessionsSub')}</p>
          <button type="button" class="btn-navy" id="browsePsychBtn">${t('btnBrowsePsych')}</button>
        </div>
      `;
      sessionsEl.querySelector('#browsePsychBtn').addEventListener('click', () => {
        state.counseling.view = 'psychologists';
        saveState();
        renderCounseling();
      });
    } else {
      sessionsEl.innerHTML = state.counseling.sessions.map((s) => `
        <div class="card">
          <div class="card-header-row">
            <h3 class="psych-name">${s.psychName}</h3>
            <span class="pill-badge pill-mint">${s.mode === 'Chat' ? t('privateChat') : t('videoCall')}</span>
          </div>
          <p class="psych-meta" style="margin:4px 0 10px;">${s.slot} · ${t('privateEncrypted')}</p>
          <div class="question-nav-row">
            <button type="button" class="btn-soft-outline" data-cancel-session="${s.id}">${t('btnCancel')}</button>
            <button type="button" class="btn-navy flex-1" data-join-session="${s.id}">${t('btnJoinRoom')}</button>
          </div>
        </div>
      `).join('');

      sessionsEl.querySelectorAll('[data-cancel-session]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.counseling.sessions = state.counseling.sessions.filter((s) => s.id !== btn.dataset.cancelSession);
          saveState();
          renderCounseling();
          showToast(t('sessionCancelledToast'));
        });
      });

      sessionsEl.querySelectorAll('[data-join-session]').forEach((btn) => {
        btn.addEventListener('click', () => {
          showToast(t('roomReadyToast'));
        });
      });
    }
  }

  function openPsychProfileModal(psychId) {
    const base = PSYCHOLOGISTS_DATA.find((x) => x.id === psychId);
    if (!base) return;
    const p = getLocalizedPsychologist(base);
    openModal(
      p.name,
      `<div style="display:flex;align-items:center;gap:12px;">
         <div class="psych-avatar">${getAvatarSVG(p.avatarColor, p.hairColor)}</div>
         <div>
           <div style="font-weight:800;color:var(--navy);">★ ${p.rating} · ${t('verifiedHimpsi')}</div>
           <div style="font-size:11.5px;color:var(--text-sec);">${p.meta}</div>
         </div>
       </div>
       <p>${p.bio}</p>
       <span class="price-badge" style="align-self:flex-start;">${p.price}</span>
       <button type="button" class="btn-navy btn-full" id="modalBookFromProfile">${t('btnBookSession')}</button>`,
      (body) => {
        body.querySelector('#modalBookFromProfile').addEventListener('click', () => {
          closeModal();
          openBookSessionModal(p.id);
        });
      }
    );
  }

  function openBookSessionModal(psychId) {
    const base = PSYCHOLOGISTS_DATA.find((x) => x.id === psychId);
    if (!base) return;
    const p = getLocalizedPsychologist(base);
    let selectedMode = 'Video';
    let selectedSlot = p.slots[0];

    openModal(
      `${t('bookTitlePrefix')} · ${p.name}`,
      `<p>${t('chooseFormatSlot')}</p>
       <div class="segmented-pill" id="modalModeGroup" style="align-self:flex-start;">
         <button type="button" class="seg-btn active" data-mode="Video">${t('videoCall')}</button>
         <button type="button" class="seg-btn" data-mode="Chat">${t('privateChat')}</button>
       </div>
       <div class="options-stack" id="modalSlotGroup">
         ${p.slots.map((slot, idx) => `
           <button type="button" class="option-pill-btn ${idx === 0 ? 'selected' : ''}" data-slot="${slot}">
             <span>${slot}</span>
             <span class="option-score-badge">${p.price.split('·')[1] || 'Rp 75k'}</span>
           </button>
         `).join('')}
       </div>
       <button type="button" class="btn-navy btn-full" id="confirmBookingBtn">${t('btnConfirmBooking')}</button>`,
      (body) => {
        body.querySelectorAll('#modalModeGroup .seg-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            selectedMode = btn.dataset.mode;
            body.querySelectorAll('#modalModeGroup .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
          });
        });
        body.querySelectorAll('#modalSlotGroup .option-pill-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            selectedSlot = btn.dataset.slot;
            body.querySelectorAll('#modalSlotGroup .option-pill-btn').forEach((b) => b.classList.toggle('selected', b === btn));
          });
        });
        body.querySelector('#confirmBookingBtn').addEventListener('click', () => {
          state.counseling.sessions.unshift({
            id: `sess_${Date.now()}`,
            psychName: p.name,
            mode: selectedMode,
            slot: selectedSlot
          });
          state.counseling.view = 'sessions';
          saveState();
          closeModal();
          renderCounseling();
          showToast(t('sessionBookedToast'));
        });
      }
    );
  }

  function bindCounseling() {
    document.querySelectorAll('#counselingViewToggle .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.counseling.view = btn.dataset.cview;
        saveState();
        renderCounseling();
      });
    });

    document.querySelectorAll('#counselingChips .chip-btn').forEach((chip) => {
      chip.addEventListener('click', () => {
        state.counseling.chip = chip.dataset.chip;
        saveState();
        renderCounseling();
      });
    });

    document.getElementById('counselingCrisisBtn').addEventListener('click', openSosModal);
  }

  /* ==================== SCREEN 8: PROFILE ==================== */
  function renderProfile() {
    document.getElementById('profileUserName').textContent = state.user.name;
    document.getElementById('profileUserRole').textContent = state.user.role;
    document.getElementById('profileStreakBadge').innerHTML = `
      <svg width="12" height="12" viewBox="0 0 24 24" fill="#18A4B4"><path d="M12 2c1 4-2 6-2 10a4 4 0 0 0 8 0c0-3-2-5-2-7 2 1 4 3.5 4 7a8 8 0 1 1-16 0c0-4 3-7 8-10z"/></svg>
      ${state.user.streak}d
    `;

    document.getElementById('preCompanyBtnLabel').textContent = state.preCompanyResult
      ? t('retakePreCompanyBtn', { score: state.preCompanyResult })
      : t('startPreCompanyBtn');

    document.getElementById('shareMoodToggle').checked = state.privacy.moodTrend;
    document.getElementById('shareActivityToggle').checked = state.privacy.activity;
    document.getElementById('shareParticipationToggle').checked = state.privacy.participation;

    renderLanguageControls();
  }

  function openPreCompanyTestModal() {
    let idx = 0;
    const questions = I18N.PRE_COMPANY_BY_LANG[getLang()];
    const answers = Array(questions.length).fill(0);

    function drawQuestion(body) {
      const item = questions[idx];
      body.innerHTML = `
        <div class="question-meta-row" style="margin-bottom:4px;">
          <span class="pill-badge pill-mint">${item.pillar}</span>
          <span class="question-count">${t('ofTotal', { n: idx + 1, total: questions.length })}</span>
        </div>
        <h4 style="font-size:15px;font-weight:800;color:var(--navy);">${item.q}</h4>
        <div class="options-stack" style="margin-bottom:6px;">
          ${item.options.map((opt, oIdx) => `
            <button type="button" class="option-pill-btn ${answers[idx] === oIdx ? 'selected' : ''}" data-pc-opt="${oIdx}">
              <span>${opt}</span>
            </button>
          `).join('')}
        </div>
        <button type="button" class="btn-navy btn-full" id="pcNextBtn">
          ${idx === questions.length - 1 ? t('btnFinishEval') : t('btnNextPillar')}
        </button>
      `;

      body.querySelectorAll('[data-pc-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          answers[idx] = Number(btn.dataset.pcOpt);
          drawQuestion(body);
        });
      });

      body.querySelector('#pcNextBtn').addEventListener('click', () => {
        if (idx < questions.length - 1) {
          idx++;
          drawQuestion(body);
        } else {
          const score = Math.round(78 + answers.filter((a) => a === 0).length * 4.5);
          state.preCompanyResult = Math.min(98, score);
          saveState();
          closeModal();
          renderProfile();
          showToast(t('preCompanyToast', { score: state.preCompanyResult }));
        }
      });
    }

    openModal(t('preCompanyModalTitle'), '', drawQuestion);
  }

  function bindProfile() {
    document.getElementById('startPreCompanyBtn').addEventListener('click', openPreCompanyTestModal);

    document.getElementById('savePrivacyBtn').addEventListener('click', () => {
      state.privacy.moodTrend = document.getElementById('shareMoodToggle').checked;
      state.privacy.activity = document.getElementById('shareActivityToggle').checked;
      state.privacy.participation = document.getElementById('shareParticipationToggle').checked;
      saveState();
      showToast(t('privacySavedToast'));
    });

    document.getElementById('signOutBtn').addEventListener('click', () => {
      showToast(t('signedOutToast'));
      navigateTo('login');
    });
  }

  /* ==================== GLOBAL SOS, LANGUAGE & NAVIGATION ==================== */
  function openSosModal() {
    openModal(
      t('sosModalTitle'),
      `<div style="background:#ffe7ea;border:1px solid #f7c2c9;border-radius:16px;padding:12px;color:#931e31;">
         ${t('sosBannerHtml')}
       </div>
       <div style="display:flex;flex-direction:column;gap:8px;">
         <div class="review-item">
           <div>
             <div class="review-item-q">Layanan SEJIWA (Kemenkes RI)</div>
             <div class="review-item-a">${t('sejiwaSub')}</div>
           </div>
           <a href="tel:119" class="btn-navy-xs" style="text-decoration:none;">${t('call119')}</a>
         </div>
         <div class="review-item">
           <div>
             <div class="review-item-q">Into The Light Indonesia</div>
             <div class="review-item-a">${t('itlSub')}</div>
           </div>
           <button type="button" class="btn-read-outline" id="sosGroundBtn">${t('btnBreathe')}</button>
         </div>
       </div>`,
      (body) => {
        body.querySelector('#sosGroundBtn').addEventListener('click', () => {
          closeModal();
          openVideoPlayer('mindful-breath');
        });
      }
    );
  }

  function bindGlobal() {
    const langBtn = document.getElementById('langSwitcherBtn');
    const langMenu = document.getElementById('langMenu');
    const langWrap = document.getElementById('langDropdownWrap');

    langBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = langMenu.classList.contains('hidden');
      langMenu.classList.toggle('hidden', !willOpen);
      langBtn.setAttribute('aria-expanded', String(willOpen));
    });

    document.body.addEventListener('click', (e) => {
      const langTarget = e.target.closest('[data-set-lang]');
      if (langTarget) {
        langMenu.classList.add('hidden');
        langBtn.setAttribute('aria-expanded', 'false');
        setLanguage(langTarget.dataset.setLang);
        return;
      }

      if (!langWrap.contains(e.target)) {
        langMenu.classList.add('hidden');
        langBtn.setAttribute('aria-expanded', 'false');
      }

      const navTarget = e.target.closest('[data-nav]');
      if (navTarget) {
        navigateTo(navTarget.dataset.nav);
      }
    });

    document.getElementById('openSosBtn').addEventListener('click', openSosModal);
    document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
    document.getElementById('appModal').addEventListener('click', (e) => {
      if (e.target.id === 'appModal') closeModal();
    });
  }

  /* ==================== INIT ==================== */
  hydrateStaticSVGs();
  applyStaticTranslations();
  bindAuth();
  bindHome();
  bindDailyCheckin();
  bindWeeklyCheck();
  bindLearn();
  bindCounseling();
  bindProfile();
  bindGlobal();

  navigateTo(state.currentScreen || 'login');
})();
