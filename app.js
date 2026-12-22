(() => {
  'use strict';

  const STORAGE_KEY = 'calmpath_app_state_v1';

  /* ==================== DEFAULT DATA & STATE ==================== */
  const DAILY_QUESTIONS = [
    {
      category: 'Emotional tone',
      question: 'How steady has your mood felt since waking up today?',
      options: [
        'Steady & calm',
        'Mostly okay, slight ups and downs',
        'Tense or easily overwhelmed',
        'Low energy or drained'
      ]
    },
    {
      category: 'Energy level',
      question: 'How would you describe your physical & mental energy right now?',
      options: [
        'Refreshed and focused',
        'Manageable, pacing myself',
        'A bit sluggish or unfocused',
        'Exhausted and needing rest'
      ]
    },
    {
      category: 'Stress load',
      question: 'How heavy do your tasks or deadlines feel today?',
      options: [
        'Light and clear',
        'Busy, but under control',
        'Pressured with tight timelines',
        'Overwhelming and hard to prioritize'
      ]
    },
    {
      category: 'Sleep quality',
      question: 'How restorative was your sleep last night?',
      options: [
        'Deep and uninterrupted (7+ hrs)',
        'Decent, woke up briefly',
        'Light or restless sleep',
        'Very short or poor sleep'
      ]
    },
    {
      category: 'Social connection',
      question: 'How connected do you feel with people around you today?',
      options: [
        'Supported and understood',
        'Neutral, keeping to myself comfortably',
        'Slightly distant or hesitant',
        'Lonely or disconnected'
      ]
    },
    {
      category: 'Mindfulness',
      question: 'Have you taken a short pause or mindful breath today?',
      options: [
        'Yes, took intentional breaks',
        'Brief pause between tasks',
        'Not yet, been rushing non-stop',
        'Forgot to pause at all'
      ]
    },
    {
      category: 'Body signals',
      question: 'Are you noticing any physical tension (shoulders, jaw, or headache)?',
      options: [
        'Relaxed and comfortable',
        'Mild stiffness only',
        'Noticeable tightness in neck/shoulders',
        'Strong tension or fatigue'
      ]
    },
    {
      category: 'Gentle intention',
      question: 'What small act of care would help you most today?',
      options: [
        'A 10-minute walk outdoors',
        'Hydrating & stretching gently',
        'Setting a firm boundary after work',
        'Winding down early tonight'
      ]
    }
  ];

  const WEEKLY_QUESTIONS = [
    {
      category: 'Mood',
      question: 'Over the past week, how often have you felt cheerful and in good spirits?'
    },
    {
      category: 'Calm',
      question: 'Over the past week, how often have you felt calm and relaxed?'
    },
    {
      category: 'Energy',
      question: 'Over the past week, how often have you felt active and vigorous?'
    },
    {
      category: 'Sleep',
      question: 'Over the past week, how often did you wake up feeling fresh and rested?'
    },
    {
      category: 'Interest',
      question: 'Over the past week, how often has your daily life been filled with things that interest you?'
    }
  ];

  const WEEKLY_SCALE = [
    { label: 'Never', score: 1 },
    { label: 'Rarely', score: 2 },
    { label: 'Sometimes', score: 3 },
    { label: 'Often', score: 4 },
    { label: 'Always', score: 5 }
  ];

  const BOOKS_DATA = [
    {
      id: 'burnout-reset',
      badge: 'Clinical Guide',
      readTime: '12 min read',
      title: 'The Burnout Reset: Boundaries',
      author: 'Dr. Nadia Kusuma, M.Psi., Psikolog',
      coverStyle: 'navy',
      coverText: 'COGNITIVE\nRESET',
      featured: true,
      summary: 'A practical clinical framework to spot early emotional exhaustion, protect recovery windows, and communicate healthy boundaries without guilt.',
      chapters: [
        '1. Recognizing Quiet Exhaustion: Burnout rarely arrives overnight. It begins as emotional flatness, Sunday dread, and reduced recovery after normal sleep.',
        '2. The 3-Layer Boundary Matrix: Separate urgent work from noisy expectations. Use clear "time-boxed availability" statements with teammates.',
        '3. Micro-Recovery Rituals: Two 8-minute screen-free transitions per day lower baseline cortisol and restore prefrontal focus.'
      ]
    },
    {
      id: 'emotional-regulation',
      badge: 'Exclusive',
      readTime: '8 min read',
      title: 'Emotional Regulation',
      author: 'HIMPSI Clinical Press · 8 min read',
      coverStyle: 'teal',
      coverText: '',
      featured: false,
      summary: 'Evidence-based grounding and cognitive reframing tools curated with licensed Indonesian clinical psychologists.',
      chapters: [
        '1. Name It to Tame It: Labeling an emotion ("I notice tightness and worry") shifts activity from the amygdala toward executive regulation.',
        '2. The 90-Second Physiological Wave: Most acute stress surges peak and subside within 90 seconds when not fueled by rumination.',
        '3. Compassionate Reframing: Replace harsh self-criticism with objective, supportive self-talk.'
      ]
    }
  ];

  const VIDEOS_DATA = [
    {
      id: 'deadline-overwhelm',
      duration: '4:20',
      tag: 'Stress relief',
      title: 'Calming deadline overwhelm',
      subtitle: '4:20 · Guided grounding',
      progress: 0,
      hasProgressBar: false,
      breathCycle: 'Inhale 4s · Hold 2s · Exhale 6s'
    },
    {
      id: 'mindful-breath',
      duration: '3:00',
      tag: 'Mindfulness',
      title: '3-min mindful breath',
      subtitle: '1:15 left · 65%',
      progress: 65,
      hasProgressBar: true,
      breathCycle: 'Inhale 4s · Hold 4s · Exhale 4s'
    }
  ];

  const PSYCHOLOGISTS_DATA = [
    {
      id: 'nadia',
      name: 'Dr. Nadia Kusuma, M.Psi',
      rating: '4.9',
      meta: 'Anxiety · Burnout · Today 15:00 WIB',
      price: 'Affordable · Rp 75k',
      tags: ['affordable', 'stress', 'chat'],
      avatarColor: '#F7C6D9',
      hairColor: '#2B215A',
      bio: 'Clinical psychologist with 8+ years specializing in workplace burnout, generalized anxiety, and cognitive behavioral therapy (CBT).',
      modes: ['Chat', 'Video'],
      slots: ['Today 15:00 WIB', 'Today 17:30 WIB', 'Tomorrow 09:30 WIB']
    },
    {
      id: 'dimas',
      name: 'Dimas Prasetyo, M.Psi',
      rating: '4.8',
      meta: 'Stress · Career · Tomorrow 10:00 WIB',
      price: 'Affordable · Rp 65k',
      tags: ['affordable', 'stress', 'chat'],
      avatarColor: '#BFEAF2',
      hairColor: '#241B5B',
      bio: 'Industrial & counseling psychologist helping early-career professionals and job candidates navigate transitions and stress resilience.',
      modes: ['Chat', 'Video'],
      slots: ['Tomorrow 10:00 WIB', 'Tomorrow 14:00 WIB', 'Thu 16:00 WIB']
    },
    {
      id: 'putri',
      name: 'Putri Wulandari, M.Psi',
      rating: '4.9',
      meta: 'Relationships · Self-care · Today 19:00',
      price: 'Affordable · Rp 80k',
      tags: ['affordable', 'chat'],
      avatarColor: '#E5DCFA',
      hairColor: '#3A2B6B',
      bio: 'Mindfulness-based counselor focusing on interpersonal boundaries, self-compassion, and sustainable daily routines.',
      modes: ['Chat', 'Video'],
      slots: ['Today 19:00 WIB', 'Tomorrow 11:00 WIB', 'Fri 18:00 WIB']
    }
  ];

  const DEFAULT_HABITS = [
    { id: 'workout', title: 'Light workout', target: '15 / 15m', done: true },
    { id: 'stretching', title: 'Stretching', target: '10 / 10m', done: true },
    { id: 'walk', title: 'Evening walk', target: '8 / 15m', done: false },
    { id: 'water', title: 'Water intake', target: '6 / 6 cups', done: true },
    { id: 'sleep', title: 'Sleep time', target: '22:30 WIB', done: false },
    { id: 'meals', title: 'Balanced meals', target: '2 / 3 meals', done: false }
  ];

  const PRE_COMPANY_QUESTIONS = [
    {
      pillar: 'Cognitive',
      q: 'When given multiple conflicting priorities at work, what is your first step?',
      options: [
        'Map impact vs. urgency and clarify expectations',
        'Start immediately on the quickest task',
        'Ask a teammate to take over one task'
      ]
    },
    {
      pillar: 'Personality',
      q: 'In team collaboration, which style best describes you?',
      options: [
        'Structured communicator who aligns goals early',
        'Flexible supporter who adapts to team flow',
        'Independent problem-solver who works quietly'
      ]
    },
    {
      pillar: 'Work Resilience',
      q: 'After receiving unexpected constructive feedback, how do you typically respond?',
      options: [
        'Reflect calmly and turn it into clear next steps',
        'Feel tense briefly, then review objectively',
        'Worry about it for the rest of the day'
      ]
    },
    {
      pillar: 'Culture & Job Fit',
      q: 'What workplace habit helps you thrive long-term?',
      options: [
        'Psychological safety and transparent feedback',
        'Fast-paced autonomy with clear outcomes',
        'Predictable routines and steady mentoring'
      ]
    }
  ];

  function createInitialState() {
    return {
      currentScreen: 'login',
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
        answers: Array(DAILY_QUESTIONS.length).fill(null),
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
      return {
        ...base,
        ...parsed,
        user: { ...base.user, ...(parsed.user || {}) },
        dailyCheckin: { ...base.dailyCheckin, ...(parsed.dailyCheckin || {}) },
        weeklyCheck: { ...base.weeklyCheck, ...(parsed.weeklyCheck || {}) },
        learn: { ...base.learn, ...(parsed.learn || {}) },
        counseling: { ...base.counseling, ...(parsed.counseling || {}) },
        privacy: { ...base.privacy, ...(parsed.privacy || {}) },
        habits: Array.isArray(parsed.habits) && parsed.habits.length === 6 ? parsed.habits : base.habits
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

  /* ==================== CUSTOM SVG ILLUSTRATIONS ==================== */
  function getMascotSVG() {
    return `
      <svg viewBox="0 0 80 80" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="cpGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#4FE0EC"/>
            <stop offset="100%" stop-color="#FF659C"/>
          </linearGradient>
        </defs>
        <circle cx="40" cy="40" r="36" fill="#FFF7FA"/>
        <!-- Soft aura petals -->
        <path d="M40 12 C48 16, 54 22, 50 28 C44 26, 36 26, 30 28 C26 22, 32 16, 40 12 Z" fill="#FF77A8"/>
        <circle cx="24" cy="24" r="5.5" fill="#46D7E4"/>
        <circle cx="56" cy="24" r="5.5" fill="#46D7E4"/>
        <!-- Body / lotus pose -->
        <ellipse cx="40" cy="56" rx="20" ry="11" fill="#FF72A3"/>
        <path d="M23 56 Q40 46 57 56 Q40 66 23 56 Z" fill="#241B5B" opacity="0.16"/>
        <!-- Head -->
        <circle cx="40" cy="36" r="14" fill="#FFE7DC"/>
        <!-- Hair / hood -->
        <path d="M26 36 C26 24, 54 24, 54 36 C50 31, 30 31, 26 36 Z" fill="#2BBBC9"/>
        <!-- Calm closed happy eyes -->
        <path d="M33 36 Q35.5 38.5 38 36" fill="none" stroke="#241B5B" stroke-width="2" stroke-linecap="round"/>
        <path d="M42 36 Q44.5 38.5 47 36" fill="none" stroke="#241B5B" stroke-width="2" stroke-linecap="round"/>
        <!-- Smile & blush -->
        <circle cx="31.5" cy="39.5" r="2.2" fill="#FF92B4" opacity="0.7"/>
        <circle cx="48.5" cy="39.5" r="2.2" fill="#FF92B4" opacity="0.7"/>
        <path d="M37.5 41.5 Q40 43.5 42.5 41.5" fill="none" stroke="#241B5B" stroke-width="1.8" stroke-linecap="round"/>
        <!-- Heart hands -->
        <circle cx="40" cy="52" r="5" fill="#3CD2DF"/>
        <path d="M40 54.5 L37.3 51.8 A1.8 1.8 0 0 1 40 49.6 A1.8 1.8 0 0 1 42.7 51.8 Z" fill="#FFFFFF"/>
      </svg>
    `;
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

    window.scrollTo({ top: 0, behavior: 'instant' });

    if (screenName === 'home') renderHome();
    if (screenName === 'daily-checkin') renderDailyCheckin();
    if (screenName === 'weekly-check') renderWeeklyCheck();
    if (screenName === 'learn') renderLearn();
    if (screenName === 'track') renderTrack();
    if (screenName === 'counseling') renderCounseling();
    if (screenName === 'profile') renderProfile();
  }

  /* ==================== AUTH / LOGIN ==================== */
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
      const isSignup = authMode === 'signup';
      document.getElementById('signupNameGroup').classList.toggle('hidden', !isSignup);
      document.getElementById('authCardTitle').textContent = isSignup
        ? 'Create your safe space'
        : 'Welcome to your safe space';
      document.getElementById('authCardSub').textContent = isSignup
        ? 'Join CALMPATH to track moods, gentle habits, and counseling.'
        : 'Log in to track your mood, habits, and private counseling.';
      document.getElementById('authSubmitText').textContent = isSignup ? 'Create Account' : 'Log In';
      document.getElementById('authFooterPrompt').textContent = isSignup
        ? 'Already have an account?'
        : 'New to CALMPATH?';
      toggleModeBtn.textContent = isSignup ? 'Log in instead' : 'Create an account';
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
      showToast(`Welcome back, ${state.user.firstName}!`);
      navigateTo('home');
    });

    document.getElementById('forgotPwdBtn').addEventListener('click', () => {
      openModal(
        'Reset Password',
        `<p>Enter your registered email or phone number and we'll send a private recovery link.</p>
         <input type="email" id="resetEmailField" class="text-input" placeholder="rose.park@calmpath.id" />
         <button type="button" class="btn-navy btn-full" id="sendResetBtn">Send Recovery Link</button>`,
        (body) => {
          body.querySelector('#sendResetBtn').addEventListener('click', () => {
            closeModal();
            showToast('Recovery link sent to your inbox');
          });
        }
      );
    });

    document.getElementById('otpLoginBtn').addEventListener('click', () => {
      openModal(
        'Continue with Google or OTP',
        `<p>Choose an instant sign-in method for your private account.</p>
         <button type="button" class="btn-blush btn-full" id="googleQuickBtn">Continue as Rose Park (Google)</button>
         <button type="button" class="btn-navy btn-full" id="otpQuickBtn">Send 6-digit WhatsApp / SMS OTP</button>`,
        (body) => {
          body.querySelector('#googleQuickBtn').addEventListener('click', () => {
            state.user.name = 'Rose Park';
            state.user.firstName = 'Rose';
            closeModal();
            showToast('Signed in with Google');
            navigateTo('home');
          });
          body.querySelector('#otpQuickBtn').addEventListener('click', () => {
            closeModal();
            showToast('OTP verified · Signed in!');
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

    const labels = isWeek
      ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      : ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'Now'];
    const values = isWeek
      ? [3.3, 3.8, 3.2, 4.0, 3.9, 4.4, state.moodScore]
      : [3.1, 3.4, 3.6, 3.5, 4.0, 4.1, state.moodScore];

    document.getElementById('moodStatsSubtitle').textContent = isWeek
      ? 'Dec 8 – Dec 14 · Steady upward trend'
      : 'Nov – Dec · +18% emotional steadiness';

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

    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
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
    const partOfDay = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
    document.getElementById('greetingTitle').textContent = `Good ${partOfDay}, ${state.user.firstName}`;

    const answeredCount = state.dailyCheckin.answers.filter((a) => a !== null).length;
    document.getElementById('homeCheckinBadge').textContent = `${answeredCount} of 8 questions`;
    document.getElementById('homeStartDailyBtn').textContent = state.dailyCheckin.completed
      ? 'View Daily Summary'
      : answeredCount > 0
        ? 'Resume Daily Check-in'
        : 'Start Daily Check-in';

    document.getElementById('moodHelperText').textContent = state.dailyCheckin.completed
      ? `Today's mood (${state.selectedMood}) is saved privately.`
      : "Complete your 2-minute daily check-in to save today's mood.";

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
        showToast(`Mood updated to ${state.selectedMood}`);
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
    const total = DAILY_QUESTIONS.length;
    const currentQ = DAILY_QUESTIONS[dc.step];

    const answered = dc.answers.filter((x) => x !== null).length;
    const pct = dc.tab === 'summary' ? 100 : Math.max(12.5, ((dc.step + 1) / total) * 100);
    document.getElementById('dailyProgressBar').style.width = `${pct}%`;
    document.getElementById('dailyStepCounter').textContent =
      dc.tab === 'summary' ? 'Done' : `Q${dc.step + 1} / ${total}`;

    document.querySelectorAll('#dailyFlowTabs .flow-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.tab === dc.tab);
    });

    const card = document.getElementById('dailyCardContent');

    if (dc.tab === 'questions') {
      const selectedIdx = dc.answers[dc.step];
      card.innerHTML = `
        <div class="question-meta-row">
          <span class="pill-badge pill-lavender">${currentQ.category}</span>
          <span class="question-count">Question ${dc.step + 1} of ${total}</span>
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
          <button type="button" class="btn-prev-pill" id="dailyPrevBtn" ${dc.step === 0 ? 'disabled' : ''}>Previous</button>
          <button type="button" class="btn-navy flex-1" id="dailyNextBtn">
            ${dc.step === total - 1 ? 'Review & Sync' : 'Next question'}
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
          <span class="pill-badge pill-lavender">Review &amp; Sync</span>
          <span class="question-count">${answered} of ${total} answered</span>
        </div>
        <div class="review-list">
          ${DAILY_QUESTIONS.map((q, idx) => {
            const ansIdx = dc.answers[idx];
            const ansText = ansIdx !== null ? q.options[ansIdx] : 'Not answered yet';
            return `
              <div class="review-item">
                <div class="review-item-text">
                  <div class="review-item-q">${idx + 1}. ${q.category}</div>
                  <div class="review-item-a">${ansText}</div>
                </div>
                <button type="button" class="review-edit-btn" data-jump="${idx}">Edit</button>
              </div>
            `;
          }).join('')}
        </div>
        <button type="button" class="btn-navy btn-full" id="syncDailyBtn">Sync &amp; Save Check-in</button>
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
        showToast('Daily check-in saved privately!');
      });
    } else {
      const avgWeight = dc.answers.reduce((acc, v) => acc + (v === null ? 0 : 3 - v), 0) / total;
      const toneLabel = avgWeight >= 2.2 ? 'Steady & Balanced' : avgWeight >= 1.3 ? 'Gentle & Managing' : 'Needs Soft Care';
      card.innerHTML = `
        <div class="question-meta-row">
          <span class="pill-badge pill-mint">Saved Privately</span>
          <span class="question-count">8 of 8 complete</span>
        </div>
        <div class="summary-score-box">
          <div class="summary-big-score">${toneLabel}</div>
          <p class="summary-sub">Thank you for checking in, ${state.user.firstName}. Your reflection is synced to your personal mood trend.</p>
        </div>
        <div class="question-nav-row">
          <button type="button" class="btn-soft-outline" id="retakeDailyBtn">Edit answers</button>
          <button type="button" class="btn-navy flex-1" data-nav="home">Back to Home</button>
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
    const total = WEEKLY_QUESTIONS.length;
    const currentQ = WEEKLY_QUESTIONS[wc.step];

    document.getElementById('weeklyStepCounter').textContent =
      wc.tab === 'result' ? 'Result' : `${wc.step + 1} of ${total}`;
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
          <span class="question-count">Question ${wc.step + 1} of ${total}</span>
        </div>
        <h2 class="question-title">${currentQ.question}</h2>
        <div class="options-stack">
          ${WEEKLY_SCALE.map((item) => `
            <button type="button" class="option-pill-btn ${selectedScore === item.score ? 'selected' : ''}" data-score="${item.score}">
              <span>${item.label}</span>
              <span class="option-score-badge">${item.score}</span>
            </button>
          `).join('')}
        </div>
        <div class="question-nav-row">
          <button type="button" class="btn-prev-pill" id="weeklyBackBtn">${wc.step === 0 ? 'Home' : 'Back'}</button>
          <button type="button" class="btn-navy flex-1" id="weeklyContinueBtn">
            ${wc.step === total - 1 ? 'See Result' : 'Continue'}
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
      const level = pctScore >= 72 ? 'Thriving Well-being' : pctScore >= 50 ? 'Moderate Balance' : 'Extra Care Suggested';

      card.innerHTML = `
        <div class="question-meta-row">
          <span class="pill-badge pill-cyan">WHO-5 Index</span>
          <span class="question-count">Completed</span>
        </div>
        <div class="summary-score-box">
          <div class="summary-big-score">${pctScore}%</div>
          <div style="font-weight:800; color:var(--navy); margin-top:4px;">${level}</div>
          <p class="summary-sub">Based on your 5 weekly reflections. Try a 3-min mindful breath or book a gentle check-in with a counselor anytime.</p>
        </div>
        <div class="question-nav-row">
          <button type="button" class="btn-soft-outline" data-nav="counseling">Talk to Counselor</button>
          <button type="button" class="btn-navy flex-1" data-nav="home">Back to Home</button>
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
  function renderLearn() {
    const query = state.learn.search.trim().toLowerCase();
    const filter = state.learn.filter;

    document.querySelectorAll('#learnTabs .seg-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.filter === filter);
    });

    const filteredBooks = BOOKS_DATA.filter((b) =>
      !query || b.title.toLowerCase().includes(query) || b.author.toLowerCase().includes(query) || b.badge.toLowerCase().includes(query)
    );
    const filteredVideos = VIDEOS_DATA.filter((v) =>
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
                    <button type="button" class="btn-read-sm" data-read-book="${book.id}">Read now</button>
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
              <button type="button" class="btn-read-outline" data-read-book="${book.id}">Read</button>
            </div>
          `;
        }).join('')
      : `<div class="card"><p class="muted-label">No books match "${query}".</p></div>`;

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
                  ? `<p class="book-author">${pct === 100 ? 'Completed · 100%' : `1:15 left · ${pct}%`}</p>
                     <div class="video-progress-bar"><div class="video-progress-fill" style="width:${pct}%"></div></div>`
                  : ''}
              </div>
              <button type="button" class="bookmark-btn ${isSaved ? 'saved' : ''}" data-bookmark="${vid.id}" aria-label="Bookmark">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.1"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
              </button>
            </div>
          `;
        }).join('')
      : `<div class="card"><p class="muted-label">No guided videos match "${query}".</p></div>`;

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
          showToast('Removed from bookmarks');
        } else {
          state.learn.bookmarks.push(id);
          showToast('Saved to your library');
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
    const book = BOOKS_DATA.find((b) => b.id === bookId);
    if (!book) return;
    openModal(
      book.title,
      `<span class="pill-badge pill-lavender" style="align-self:flex-start;">${book.author}</span>
       <p><strong>Overview:</strong> ${book.summary}</p>
       ${book.chapters.map((ch) => `<div style="background:var(--blush);padding:11px;border-radius:14px;border:1px solid var(--blush-border);color:var(--navy);">${ch}</div>`).join('')}
       <button type="button" class="btn-navy btn-full" id="finishBookBtn">Mark Chapter Read</button>`,
      (body) => {
        body.querySelector('#finishBookBtn').addEventListener('click', () => {
          closeModal();
          showToast('Reading progress saved');
        });
      }
    );
  }

  function openVideoPlayer(videoId) {
    const vid = VIDEOS_DATA.find((v) => v.id === videoId);
    if (!vid) return;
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
         <button type="button" class="btn-soft-outline" id="togglePlayBtn">Pause</button>
         <button type="button" class="btn-navy flex-1" id="completeSessionBtn">Complete Session</button>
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
          toggleBtn.textContent = running ? 'Pause' : 'Resume';
        });

        body.querySelector('#completeSessionBtn').addEventListener('click', () => {
          state.learn.videoProgress[vid.id] = 100;
          saveState();
          closeModal();
          renderLearn();
          showToast('Mindful session completed!');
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
    const doneCount = state.habits.filter((h) => h.done).length;
    document.getElementById('checklistCounter').textContent = `${doneCount} of ${state.habits.length} done`;
    document.getElementById('trackStreakPill').textContent = `${Math.max(5, state.user.streak - 2)}-day streak`;

    const grid = document.getElementById('habitChecklistGrid');
    grid.innerHTML = state.habits.map((h) => `
      <button type="button" class="habit-tile ${h.done ? 'done' : ''}" data-habit="${h.id}">
        <span class="habit-check-circle">
          ${h.done ? `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
        </span>
        <span>
          <span class="habit-name">${h.title}</span>
          <span class="habit-sub">${h.target}</span>
        </span>
      </button>
    `).join('');

    grid.querySelectorAll('.habit-tile').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = state.habits.find((h) => h.id === btn.dataset.habit);
        if (item) {
          item.done = !item.done;
          saveState();
          renderTrack();
          showToast(item.done ? `${item.title} checked off!` : `${item.title} unchecked`);
        }
      });
    });

    renderTrackDualChart();
  }

  /* ==================== SCREEN 7: COUNSELING ==================== */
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

    const filtered = PSYCHOLOGISTS_DATA.filter(
      (p) => state.counseling.chip === 'all' || p.tags.includes(state.counseling.chip)
    );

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
            <button type="button" class="btn-profile-sm" data-psych-profile="${p.id}">Profile</button>
            <button type="button" class="btn-book-sm" data-psych-book="${p.id}">Book Session</button>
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
          <h3 class="card-title">No upcoming sessions yet</h3>
          <p class="card-sub" style="margin:6px 0 14px;">Book a private chat or video session with a licensed psychologist.</p>
          <button type="button" class="btn-navy" id="browsePsychBtn">Browse Psychologists</button>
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
            <span class="pill-badge pill-mint">${s.mode}</span>
          </div>
          <p class="psych-meta" style="margin:4px 0 10px;">${s.slot} · Private &amp; encrypted</p>
          <div class="question-nav-row">
            <button type="button" class="btn-soft-outline" data-cancel-session="${s.id}">Cancel</button>
            <button type="button" class="btn-navy flex-1" data-join-session="${s.id}">Join Room</button>
          </div>
        </div>
      `).join('');

      sessionsEl.querySelectorAll('[data-cancel-session]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.counseling.sessions = state.counseling.sessions.filter((s) => s.id !== btn.dataset.cancelSession);
          saveState();
          renderCounseling();
          showToast('Session cancelled');
        });
      });

      sessionsEl.querySelectorAll('[data-join-session]').forEach((btn) => {
        btn.addEventListener('click', () => {
          showToast('Private counseling room is ready');
        });
      });
    }
  }

  function openPsychProfileModal(psychId) {
    const p = PSYCHOLOGISTS_DATA.find((x) => x.id === psychId);
    if (!p) return;
    openModal(
      p.name,
      `<div style="display:flex;align-items:center;gap:12px;">
         <div class="psych-avatar">${getAvatarSVG(p.avatarColor, p.hairColor)}</div>
         <div>
           <div style="font-weight:800;color:var(--navy);">★ ${p.rating} · Verified HIMPSI</div>
           <div style="font-size:11.5px;color:var(--text-sec);">${p.meta}</div>
         </div>
       </div>
       <p>${p.bio}</p>
       <span class="price-badge" style="align-self:flex-start;">${p.price}</span>
       <button type="button" class="btn-navy btn-full" id="modalBookFromProfile">Book Session</button>`,
      (body) => {
        body.querySelector('#modalBookFromProfile').addEventListener('click', () => {
          closeModal();
          openBookSessionModal(p.id);
        });
      }
    );
  }

  function openBookSessionModal(psychId) {
    const p = PSYCHOLOGISTS_DATA.find((x) => x.id === psychId);
    if (!p) return;
    let selectedMode = 'Video';
    let selectedSlot = p.slots[0];

    openModal(
      `Book · ${p.name}`,
      `<p>Choose session format &amp; available time:</p>
       <div class="segmented-pill" id="modalModeGroup" style="align-self:flex-start;">
         <button type="button" class="seg-btn active" data-mode="Video">Video Call</button>
         <button type="button" class="seg-btn" data-mode="Chat">Private Chat</button>
       </div>
       <div class="options-stack" id="modalSlotGroup">
         ${p.slots.map((slot, idx) => `
           <button type="button" class="option-pill-btn ${idx === 0 ? 'selected' : ''}" data-slot="${slot}">
             <span>${slot}</span>
             <span class="option-score-badge">${p.price.split('·')[1] || 'Rp 75k'}</span>
           </button>
         `).join('')}
       </div>
       <button type="button" class="btn-navy btn-full" id="confirmBookingBtn">Confirm Booking</button>`,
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
          showToast('Counseling session booked!');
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
      ${state.user.streak}d streak
    `;

    document.getElementById('preCompanyBtnLabel').textContent = state.preCompanyResult
      ? `Readiness score: ${state.preCompanyResult}% · Retake`
      : 'Start pre-company test (5 min)';

    document.getElementById('shareMoodToggle').checked = state.privacy.moodTrend;
    document.getElementById('shareActivityToggle').checked = state.privacy.activity;
    document.getElementById('shareParticipationToggle').checked = state.privacy.participation;
  }

  function openPreCompanyTestModal() {
    let idx = 0;
    const answers = Array(PRE_COMPANY_QUESTIONS.length).fill(0);

    function drawQuestion(body) {
      const item = PRE_COMPANY_QUESTIONS[idx];
      body.innerHTML = `
        <div class="question-meta-row" style="margin-bottom:4px;">
          <span class="pill-badge pill-mint">${item.pillar}</span>
          <span class="question-count">${idx + 1} of ${PRE_COMPANY_QUESTIONS.length}</span>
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
          ${idx === PRE_COMPANY_QUESTIONS.length - 1 ? 'Finish Evaluation' : 'Next Pillar'}
        </button>
      `;

      body.querySelectorAll('[data-pc-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          answers[idx] = Number(btn.dataset.pcOpt);
          drawQuestion(body);
        });
      });

      body.querySelector('#pcNextBtn').addEventListener('click', () => {
        if (idx < PRE_COMPANY_QUESTIONS.length - 1) {
          idx++;
          drawQuestion(body);
        } else {
          const score = Math.round(78 + answers.filter((a) => a === 0).length * 4.5);
          state.preCompanyResult = Math.min(98, score);
          saveState();
          closeModal();
          renderProfile();
          showToast(`Pre-company readiness: ${state.preCompanyResult}%`);
        }
      });
    }

    openModal('Pre-Company Assessment', '', drawQuestion);
  }

  function bindProfile() {
    document.getElementById('startPreCompanyBtn').addEventListener('click', openPreCompanyTestModal);

    document.getElementById('savePrivacyBtn').addEventListener('click', () => {
      state.privacy.moodTrend = document.getElementById('shareMoodToggle').checked;
      state.privacy.activity = document.getElementById('shareActivityToggle').checked;
      state.privacy.participation = document.getElementById('shareParticipationToggle').checked;
      saveState();
      showToast('Anonymous sharing preferences saved');
    });

    document.getElementById('signOutBtn').addEventListener('click', () => {
      showToast('Signed out safely');
      navigateTo('login');
    });
  }

  /* ==================== GLOBAL SOS & NAVIGATION BINDINGS ==================== */
  function openSosModal() {
    openModal(
      'Immediate Crisis Support',
      `<div style="background:#ffe7ea;border:1px solid #f7c2c9;border-radius:16px;padding:12px;color:#931e31;">
         <strong>You are not alone.</strong> Free, confidential emergency mental health support is available 24/7.
       </div>
       <div style="display:flex;flex-direction:column;gap:8px;">
         <div class="review-item">
           <div>
             <div class="review-item-q">Layanan SEJIWA (Kemenkes RI)</div>
             <div class="review-item-a">119 ext. 8 · 24/7 Counseling</div>
           </div>
           <a href="tel:119" class="btn-navy-xs" style="text-decoration:none;">Call 119</a>
         </div>
         <div class="review-item">
           <div>
             <div class="review-item-q">Into The Light Indonesia</div>
             <div class="review-item-a">Crisis &amp; peer guidance directory</div>
           </div>
           <button type="button" class="btn-read-outline" id="sosGroundBtn">Breathe</button>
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
    document.body.addEventListener('click', (e) => {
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
