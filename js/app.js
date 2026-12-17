// কৃষি বাংলা (KrishiBangla) - সম্পূর্ণ ইন্টারেক্টিভ অ্যাপ্লিকেশন লজিক

(() => {
  const I = window.KrishiIcons;
  const Loc = window.KrishiLocations;
  const CropData = window.KrishiCrops;
  const DiseaseData = window.KrishiDiseases;
  const SeedListings = window.KrishiMarketplaceSeed;

  const STORAGE_KEYS = {
    USER: 'krishi_bangla_user_v1',
    USERS_DB: 'krishi_bangla_users_db_v1',
    LISTINGS: 'krishi_bangla_listings_v1',
    BUYER_DISTRICT: 'krishi_bangla_buyer_district_v1',
    MESSAGES: 'krishi_bangla_messages_v1',
  };

  function safeJsonParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function loadInitialListings() {
    const saved = safeJsonParse(localStorage.getItem(STORAGE_KEYS.LISTINGS), null);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    return SeedListings.map((item) => ({ ...item }));
  }

  const state = {
    activeSection: 'home',
    mobileMenuOpen: false,
    profileMenuOpen: false,
    currentUser: safeJsonParse(localStorage.getItem(STORAGE_KEYS.USER), null),
    usersDb: safeJsonParse(localStorage.getItem(STORAGE_KEYS.USERS_DB), [
      {
        name: 'মোঃ করিম মিয়া',
        phone: '01711-009988',
        role: 'farmer',
        district: 'বগুড়া',
        upazila: 'শিবগঞ্জ',
        password: '1234',
      },
      {
        name: 'তানভীর আহমেদ',
        phone: '01812-334455',
        role: 'buyer',
        district: 'ঢাকা',
        upazila: 'সাভার',
        password: '1234',
      },
    ]),

    // গ্যালারি স্টেট
    cropCategory: 'সব ফসল',
    cropSearch: '',
    selectedCrop: null,
    videoMode: 'interactive', // 'interactive' | 'youtube'
    videoPlaying: false,
    videoChapterIdx: 0,
    videoTimerId: null,
    voiceEnabled: false,
    customYoutubeId: '',

    // স্ক্যানার স্টেট
    scannerCropHint: 'auto',
    scanImage: null,
    scanning: false,
    scanStepText: 'ছবি বিশ্লেষণ শুরু হচ্ছে...',
    scanResult: null,
    cameraStream: null,

    // মার্কেটপ্লেস স্টেট
    marketTab: 'buyer', // 'buyer' | 'seller'
    buyerDistrict:
      localStorage.getItem(STORAGE_KEYS.BUYER_DISTRICT) ||
      (safeJsonParse(localStorage.getItem(STORAGE_KEYS.USER), null)?.district || 'ঢাকা'),
    marketSearch: '',
    marketCategory: 'সব',
    onlyNearby: false,
    listings: loadInitialListings(),
    sellerPreviewImage: 'images/crops/tomato.jpg',
    messagesByPost: safeJsonParse(localStorage.getItem(STORAGE_KEYS.MESSAGES), {}),

    // অথ মডাল স্টেট
    authTab: 'register', // 'register' | 'login'
    toastTimer: null,
  };

  // -------------------- টোস্ট নোটিফিকেশন --------------------
  function showToast(msg) {
    const box = document.getElementById('toastBox');
    if (!box) return;
    box.innerHTML = `${I.check('icon')} <span>${escapeHtml(msg)}</span>`;
    box.classList.add('show');
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      box.classList.remove('show');
    }, 3400);
  }

  function saveUserSession(user) {
    state.currentUser = user;
    if (user) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
      state.buyerDistrict = user.district;
      localStorage.setItem(STORAGE_KEYS.BUYER_DISTRICT, user.district);
    } else {
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  }

  function persistListings() {
    localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(state.listings));
  }

  // -------------------- ১. টপ নেভিগেশন বার --------------------
  function renderNavbar() {
    const navEl = document.getElementById('topNavbar');
    const items = [
      { id: 'home', label: 'হোম', icon: I.home('icon-sm') },
      { id: 'crops', label: 'ফসল ও চাষাবাদ', icon: I.book('icon-sm') },
      { id: 'scanner', label: 'রোগ নির্ণয় (AI স্ক্যানার)', icon: I.scan('icon-sm') },
      { id: 'marketplace', label: 'কৃষি মার্কেটপ্লেস', icon: I.store('icon-sm') },
    ];

    const userHtml = state.currentUser
      ? `
        <div class="user-chip">
          <button type="button" class="user-chip-btn" id="profileChipBtn">
            <div class="user-avatar">${escapeHtml(state.currentUser.name.slice(0, 1))}</div>
            <div class="user-meta">
              <div class="user-name">${escapeHtml(state.currentUser.name)}</div>
              <div class="user-loc">${I.mapPin('icon-sm')} <span>${escapeHtml(state.currentUser.district)}</span></div>
            </div>
          </button>
          ${
            state.profileMenuOpen
              ? `
            <div class="user-dropdown">
              <div style="border-bottom:1px solid #e7f0e7; padding-bottom:0.6rem; margin-bottom:0.55rem;">
                <div style="font-weight:700; color:#042f24;">${escapeHtml(state.currentUser.name)}</div>
                <div style="font-size:0.78rem; color:#047857;">${
                  state.currentUser.role === 'farmer' ? 'নিবন্ধিত কৃষক ও বিক্রেতা' : 'নিবন্ধিত ক্রেতা'
                }</div>
                <div style="font-size:0.75rem; color:#4b6350; margin-top:0.2rem;">
                  ${escapeHtml(state.currentUser.upazila)}, ${escapeHtml(state.currentUser.district)}
                </div>
              </div>
              <button type="button" class="nav-link" style="width:100%; justify-content:flex-start;" data-action="go-seller">
                ${I.store('icon-sm')} <span>আমার মার্কেটপ্লেস প্যানেল</span>
              </button>
              <button type="button" class="nav-link" style="width:100%; justify-content:flex-start; color:#b91c1c;" data-action="logout">
                ${I.logOut('icon-sm')} <span>লগআউট করুন</span>
              </button>
            </div>
          `
              : ''
          }
        </div>
      `
      : `
        <button type="button" class="btn-profile" id="openAuthBtn">
          ${I.user('icon')}
          <span>প্রোফাইল তৈরি / লগইন</span>
        </button>
      `;

    navEl.innerHTML = `
      <div class="container">
        <div class="navbar-inner">
          <button type="button" class="brand-btn" data-nav="home">
            <div class="brand-logo">
              ${I.sprout('icon-lg')}
              <span class="brand-logo-dot"></span>
            </div>
            <div>
              <div class="brand-title">
                <span>কৃষি বাংলা</span>
                <span class="brand-pill">স্মার্ট কৃষি</span>
              </div>
              <div class="brand-subtitle">আধুনিক চাষাবাদ, AI ডাক্তার ও বাজার</div>
            </div>
          </button>

          <div class="nav-right">
            <nav class="nav-links" aria-label="প্রধান মেনু">
              ${items
                .map(
                  (it) => `
                <button type="button" class="nav-link ${state.activeSection === it.id ? 'active' : ''}" data-nav="${it.id}">
                  ${it.icon}
                  <span>${it.label}</span>
                </button>
              `
                )
                .join('')}
            </nav>
            ${userHtml}
          </div>

          <div class="mobile-controls">
            ${
              !state.currentUser
                ? `<button type="button" class="btn-profile" style="padding:0.48rem 0.75rem; font-size:0.8rem;" id="openAuthBtnMobile">${I.user('icon-sm')} <span>লগইন</span></button>`
                : `<button type="button" class="btn-profile" style="padding:0.45rem 0.75rem; font-size:0.78rem;" data-action="go-seller">${escapeHtml(state.currentUser.name.split(' ')[0])}</button>`
            }
            <button type="button" class="mobile-menu-btn" id="mobileMenuToggle" aria-label="মেনু">
              ${state.mobileMenuOpen ? I.x('icon') : I.menu('icon')}
            </button>
          </div>
        </div>
      </div>

      <div class="mobile-drawer ${state.mobileMenuOpen ? 'open' : ''}">
        <div style="display:flex; flex-direction:column; gap:0.35rem;">
          ${items
            .map(
              (it) => `
            <button type="button" class="nav-link ${state.activeSection === it.id ? 'active' : ''}" style="justify-content:flex-start; width:100%;" data-nav="${it.id}">
              ${it.icon}
              <span>${it.label}</span>
            </button>
          `
            )
            .join('')}
          ${
            state.currentUser
              ? `<button type="button" class="nav-link" style="justify-content:flex-start; color:#b91c1c;" data-action="logout">${I.logOut('icon-sm')} <span>লগআউট (${escapeHtml(state.currentUser.name)})</span></button>`
              : `<button type="button" class="btn-profile" style="justify-content:center; margin-top:0.4rem;" id="openAuthBtnDrawer">${I.user('icon-sm')} <span>প্রোফাইল তৈরি / লগইন</span></button>`
          }
        </div>
      </div>
    `;

    navEl.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => navigateTo(btn.getAttribute('data-nav')));
    });
    const authBtn = document.getElementById('openAuthBtn');
    const authBtnMob = document.getElementById('openAuthBtnMobile');
    const authBtnDrw = document.getElementById('openAuthBtnDrawer');
    [authBtn, authBtnMob, authBtnDrw].forEach((b) => {
      if (b) b.addEventListener('click', () => openAuthModal('register'));
    });

    const chipBtn = document.getElementById('profileChipBtn');
    if (chipBtn) {
      chipBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.profileMenuOpen = !state.profileMenuOpen;
        renderNavbar();
      });
    }

    const mobToggle = document.getElementById('mobileMenuToggle');
    if (mobToggle) {
      mobToggle.addEventListener('click', () => {
        state.mobileMenuOpen = !state.mobileMenuOpen;
        renderNavbar();
      });
    }

    navEl.querySelectorAll('[data-action="logout"]').forEach((b) => {
      b.addEventListener('click', () => {
        saveUserSession(null);
        state.profileMenuOpen = false;
        state.mobileMenuOpen = false;
        renderNavbar();
        renderMarketplaceSection();
        showToast('সফলভাবে লগআউট সম্পন্ন হয়েছে');
      });
    });

    navEl.querySelectorAll('[data-action="go-seller"]').forEach((b) => {
      b.addEventListener('click', () => {
        state.profileMenuOpen = false;
        state.mobileMenuOpen = false;
        state.marketTab = 'seller';
        navigateTo('marketplace');
        renderMarketplaceSection();
      });
    });
  }

  function navigateTo(sectionId) {
    state.activeSection = sectionId;
    state.mobileMenuOpen = false;
    state.profileMenuOpen = false;
    renderNavbar();
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // -------------------- হিরো সেকশন --------------------
  function renderHero() {
    const heroEl = document.getElementById('home');
    heroEl.innerHTML = `
      <img src="images/hero-banner.jpg" alt="বাংলার সবুজ ও সোনালী ফসলের মাঠ" class="hero-bg-img" />
      <div class="hero-overlay"></div>
      <div class="container">
        <div class="hero-grid">
          <div>
            <div class="hero-badge">
              ${I.sparkles('icon-sm')}
              <span>বাংলাদেশের আধুনিক ডিজিটাল কৃষি ও মার্কেটপ্লেস</span>
            </div>
            <h1 class="hero-title">
              সবুজ মাঠ, সোনালী ফসল—
              <span class="hero-title-accent">স্মার্ট প্রযুক্তিতে কৃষকের সমৃদ্ধি</span>
            </h1>
            <p class="hero-desc">
              একই প্ল্যাটফর্মে পান বাংলাদেশের প্রধান ২০টি ফসল ও শাকসবজির ধাপে ধাপে চাষাবাদ গাইড,
              কৃত্রিম বুদ্ধিমত্তা (AI) দিয়ে তাৎক্ষণিক রোগ নির্ণয় ও প্রতিকার এবং মধ্যস্বত্বভোগী ছাড়াই
              নিজ এলাকার ক্রেতা-বিক্রেতার সরাসরি কৃষি মার্কেটপ্লেস।
            </p>
            <div class="hero-actions">
              <button type="button" class="btn-gold" data-jump="crops">
                ${I.sprout('icon')}
                <span>ফসল ও চাষাবাদ গাইড</span>
                ${I.arrowRight('icon-sm')}
              </button>
              <button type="button" class="btn-glass" data-jump="scanner">
                ${I.scan('icon')}
                <span>AI রোগ নির্ণয় স্ক্যানার</span>
              </button>
              <button type="button" class="btn-glass" data-jump="marketplace">
                ${I.store('icon')}
                <span>কৃষি মার্কেটপ্লেস</span>
              </button>
            </div>

            <div class="hero-stats">
              <div class="stat-card">
                <div class="stat-value">${Loc.toBn(CropData.CROPS.length)}+</div>
                <div class="stat-label">প্রধান ফসল ও গাইড</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">২৪/৭</div>
                <div class="stat-label">AI রোগ নির্ণয় সেবা</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">${Loc.toBn(state.listings.length)}+</div>
                <div class="stat-label">তাজা ফসলের পোস্ট</div>
              </div>
            </div>
          </div>

          <div class="hero-showcase">
            <div class="hero-showcase-img-wrap">
              <img src="images/hero-banner.jpg" alt="আধুনিক কৃষি খামার" />
              <div class="hero-showcase-caption">
                <span style="display:inline-flex; align-items:center; gap:0.35rem; background:#059669; padding:0.28rem 0.72rem; border-radius:999px; font-size:0.78rem; font-weight:700;">
                  ${I.shield('icon-sm')} আধুনিক ও বিষমুক্ত চাষাবাদ
                </span>
                <span style="font-size:0.78rem; color:#fef08a; font-weight:600;">বাংলাদেশ কৃষি তথ্য সেবা</span>
              </div>
            </div>

            <div class="hero-tip-grid">
              <div class="hero-tip-box">
                <div class="hero-tip-title">${I.sun('icon-sm')} <span>মৌসুমী আবহাওয়া বার্তা</span></div>
                <p class="hero-tip-text">কুয়াশা ও শিশিরে আলু এবং টমেটো ক্ষেতে নাবী ধ্বসা প্রতিরোধে নিয়মিত পাতা পরীক্ষা করুন।</p>
              </div>
              <div class="hero-tip-box">
                <div class="hero-tip-title" style="color:#6ee7b7;">${I.droplets('icon-sm')} <span>স্মার্ট সেচ পরামর্শ</span></div>
                <p class="hero-tip-text">ধান চাষে পর্যায়ক্রমিক সেচ (AWD) পদ্ধতি অনুসরণ করলে ২৫% পর্যন্ত সেচ খরচ সাশ্রয় হয়।</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    heroEl.querySelectorAll('[data-jump]').forEach((b) => {
      b.addEventListener('click', () => navigateTo(b.getAttribute('data-jump')));
    });
  }

  // -------------------- ২. ফসল ও চাষাবাদ গ্যালারি --------------------
  function getFilteredCrops() {
    const q = state.cropSearch.trim().toLowerCase();
    return CropData.CROPS.filter((crop) => {
      const catMatch = state.cropCategory === 'সব ফসল' || crop.category === state.cropCategory;
      const textMatch =
        !q ||
        crop.nameBn.toLowerCase().includes(q) ||
        crop.nameEn.toLowerCase().includes(q) ||
        crop.summary.toLowerCase().includes(q) ||
        crop.varieties.some((v) => v.toLowerCase().includes(q));
      return catMatch && textMatch;
    });
  }

  function renderCropsSection() {
    const sec = document.getElementById('crops');
    const filtered = getFilteredCrops();

    sec.innerHTML = `
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">${I.book('icon-sm')} <span>কৃষি জ্ঞানভাণ্ডার (${Loc.toBn(CropData.CROPS.length)}টি ফসল)</span></div>
            <h2 class="section-title">ফসল ও চাষাবাদ গ্যালারি</h2>
            <p class="section-subtitle">
              বাংলাদেশের আবহাওয়া উপযোগী শাকসবজি, ধান-গম, ফলমূল ও মসলার বিজ্ঞানসম্মত চাষাবাদ পদ্ধতি জানতে যেকোনো ফসলের কার্ডে ক্লিক করুন।
            </p>
          </div>
        </div>

        <div class="filter-bar">
          <div class="pill-group" role="tablist" aria-label="ফসলের ধরন">
            ${CropData.CATEGORIES.map(
              (cat) => `
              <button type="button" class="pill-btn ${state.cropCategory === cat ? 'active' : ''}" data-crop-cat="${escapeHtml(cat)}">
                ${escapeHtml(cat)}
              </button>
            `
            ).join('')}
          </div>

          <div class="search-box">
            <span class="search-box-icon">${I.search('icon-sm')}</span>
            <input
              type="text"
              class="input-field"
              id="cropSearchInput"
              placeholder="ফসলের নাম খুঁজুন (যেমন: ধান, টমেটো, আম)..."
              value="${escapeHtml(state.cropSearch)}"
            />
          </div>
        </div>

        ${
          filtered.length === 0
            ? `<div class="panel-card" style="text-align:center; padding:3rem;">
                 <p style="font-size:1.1rem; font-weight:700; color:#064e3b;">দুঃখিত, এই নামে কোনো ফসল পাওয়া যায়নি।</p>
                 <button type="button" class="btn-gold" id="resetCropFilterBtn">সব ফসল দেখুন</button>
               </div>`
            : `<div class="crop-grid">
                ${filtered
                  .map(
                    (crop) => `
                  <article class="crop-card" data-crop-id="${crop.id}" tabindex="0" role="button" aria-label="${escapeHtml(crop.nameBn)} চাষাবাদ গাইড">
                    <div class="crop-thumb">
                      <img src="${crop.image}" alt="${escapeHtml(crop.nameBn)}" loading="lazy" />
                      <div class="crop-thumb-overlay"></div>
                      <span class="crop-cat-badge">${escapeHtml(crop.category)}</span>
                      <span class="crop-season-badge">${escapeHtml(crop.season)}</span>
                    </div>
                    <div class="crop-body">
                      <h3 class="crop-title">${escapeHtml(crop.nameBn)}</h3>
                      <p class="crop-summary">${escapeHtml(crop.summary)}</p>
                      <div class="crop-footer">
                        <span>ভিডিও ও চাষাবাদ গাইড দেখুন</span>
                        ${I.arrowRight('icon-sm')}
                      </div>
                    </div>
                  </article>
                `
                  )
                  .join('')}
              </div>`
        }
      </div>
    `;

    sec.querySelectorAll('[data-crop-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.cropCategory = btn.getAttribute('data-crop-cat');
        renderCropsSection();
      });
    });

    const searchInp = document.getElementById('cropSearchInput');
    if (searchInp) {
      searchInp.addEventListener('input', (e) => {
        state.cropSearch = e.target.value;
        const pos = e.target.selectionStart;
        renderCropsSection();
        const nextInp = document.getElementById('cropSearchInput');
        if (nextInp) {
          nextInp.focus();
          nextInp.setSelectionRange(pos, pos);
        }
      });
    }

    const resetBtn = document.getElementById('resetCropFilterBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.cropCategory = 'সব ফসল';
        state.cropSearch = '';
        renderCropsSection();
      });
    }

    sec.querySelectorAll('[data-crop-id]').forEach((card) => {
      const openFn = () => openCropModal(card.getAttribute('data-crop-id'));
      card.addEventListener('click', openFn);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openFn();
        }
      });
    });
  }

  // -------------------- ফসল বিস্তারিত ও ভিডিও মডাল --------------------
  function stopVideoBriefing() {
    state.videoPlaying = false;
    if (state.videoTimerId) {
      clearInterval(state.videoTimerId);
      state.videoTimerId = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  function speakChapterText(text) {
    if (!state.voiceEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'bn-BD';
      utter.rate = 0.95;
      window.speechSynthesis.speak(utter);
    } catch {
      // ব্রাউজার স্পিচ সাপোর্ট না করলে নীরবে উপেক্ষা করা হবে
    }
  }

  function extractYoutubeId(input) {
    if (!input) return '';
    const trimmed = input.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
    const match = trimmed.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : '';
  }

  function openCropModal(cropId) {
    const crop = CropData.CROPS.find((c) => c.id === cropId);
    if (!crop) return;
    stopVideoBriefing();
    state.selectedCrop = crop;
    state.videoMode = 'interactive';
    state.videoChapterIdx = 0;
    state.customYoutubeId = '';
    renderCropModal();
    document.getElementById('cropModal').classList.add('open');
  }

  function closeCropModal() {
    stopVideoBriefing();
    state.selectedCrop = null;
    document.getElementById('cropModal').classList.remove('open');
  }

  function renderCropModal() {
    const modal = document.getElementById('cropModal');
    const crop = state.selectedCrop;
    if (!crop) return;

    const chapters = [
      { label: '১. মাটি নির্বাচন', title: 'মাটি নির্বাচন ও জমি তৈরি', text: crop.steps.soil },
      { label: '২. বীজ বপন', title: 'বীজ বপন ও চারা রোপণ', text: crop.steps.sowing },
      { label: '৩. সার ও সেচ', title: 'সার ও সেচ ব্যবস্থাপনা', text: crop.steps.fertilizerIrrigation },
      { label: '৪. ফসল সংগ্রহ', title: 'ফসল সংগ্রহ ও সংরক্ষণ', text: crop.steps.harvesting },
    ];
    const activeChap = chapters[state.videoChapterIdx] || chapters[0];
    const ytSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(crop.youtubeQuery)}`;

    modal.innerHTML = `
      <div class="modal-card">
        <button type="button" class="modal-close" id="closeCropModalBtn" aria-label="বন্ধ করুন">${I.x('icon')}</button>
        <div style="padding:1.65rem 1.8rem 2rem;">
          <!-- হেডার -->
          <div style="display:flex; flex-wrap:wrap; gap:1.15rem; align-items:center; padding-right:2.5rem; margin-bottom:1.25rem;">
            <img src="${crop.image}" alt="${escapeHtml(crop.nameBn)}" style="width:92px; height:92px; border-radius:18px; object-fit:cover; border:2px solid #a7f3d0; box-shadow:0 6px 16px rgba(4,120,87,0.16);" />
            <div style="flex:1; min-width:220px;">
              <div style="display:flex; flex-wrap:wrap; gap:0.45rem; margin-bottom:0.4rem;">
                <span class="pill-btn active" style="padding:0.2rem 0.68rem; font-size:0.75rem; cursor:default;">${escapeHtml(crop.category)}</span>
                <span style="background:#fef3c7; color:#92400e; padding:0.2rem 0.68rem; border-radius:999px; font-size:0.75rem; font-weight:700;">${escapeHtml(crop.season)}</span>
              </div>
              <h2 style="margin:0; font-size:1.65rem; font-weight:700; color:#042f24;">${escapeHtml(crop.nameBn)} — পূর্ণাঙ্গ চাষাবাদ গাইড</h2>
              <div style="display:flex; flex-wrap:wrap; gap:1rem; margin-top:0.35rem; font-size:0.84rem; color:#4b6350;">
                <span><strong>জীবনকাল:</strong> ${escapeHtml(crop.duration)}</span>
                <span><strong>সম্ভাব্য ফলন:</strong> ${escapeHtml(crop.expectedYield)}</span>
              </div>
            </div>
          </div>

          <!-- জনপ্রিয় জাত -->
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.45rem; margin-bottom:1.15rem;">
            <span style="font-size:0.82rem; font-weight:700; color:#065f46;">উন্নত জাতসমূহ:</span>
            ${crop.varieties
              .map(
                (v) =>
                  `<span style="background:#ecfdf5; border:1px solid #a7f3d0; color:#065f46; padding:0.18rem 0.62rem; border-radius:999px; font-size:0.78rem; font-weight:600;">${escapeHtml(v)}</span>`
              )
              .join('')}
          </div>

          <!-- ভিডিও এম্বেড অপশন -->
          <div style="background:#f4f9f4; border:1px solid #d5e8d6; border-radius:22px; padding:1rem;">
            <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.6rem; margin-bottom:0.85rem;">
              <div style="display:flex; align-items:center; gap:0.45rem; font-weight:700; color:#042f24;">
                ${I.youtube('icon')}
                <span>চাষাবাদ ভিডিও টিউটোরিয়াল</span>
              </div>
              <div style="display:flex; gap:0.4rem;">
                <button type="button" class="pill-btn ${state.videoMode === 'interactive' ? 'active' : ''}" data-vmode="interactive">
                  ইন্টারঅ্যাক্টিভ ভিডিও গাইড
                </button>
                <button type="button" class="pill-btn ${state.videoMode === 'youtube' ? 'active' : ''}" data-vmode="youtube">
                  ইউটিউব ভিডিও এম্বেড
                </button>
              </div>
            </div>

            ${
              state.videoMode === 'interactive'
                ? `
              <div class="video-stage">
                <img src="${crop.image}" alt="${escapeHtml(crop.nameBn)}" class="video-bg-anim ${state.videoPlaying ? '' : 'paused'}" />
                <div class="video-hud">
                  <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.5rem;">
                    <span style="background:rgba(251,191,36,0.92); color:#451a03; padding:0.22rem 0.68rem; border-radius:999px; font-size:0.75rem; font-weight:700;">
                      অধ্যায় ${Loc.toBn(state.videoChapterIdx + 1)}/৪ • ${escapeHtml(activeChap.title)}
                    </span>
                    <button type="button" id="toggleVoiceBtn" style="display:inline-flex; align-items:center; gap:0.35rem; background:rgba(255,255,255,0.16); color:#fff; border:1px solid rgba(255,255,255,0.3); padding:0.26rem 0.7rem; border-radius:999px; font-size:0.75rem; font-weight:600; cursor:pointer;">
                      ${I.volume('icon-sm')}
                      <span>${state.voiceEnabled ? 'বাংলা ভয়েস চালু' : 'ভয়েস শুনুন'}</span>
                    </button>
                  </div>

                  <div style="margin:auto 0; text-align:center; padding:0.5rem;">
                    <button type="button" id="videoPlayToggleBtn" style="width:62px; height:62px; border-radius:999px; border:2px solid #fde047; background:rgba(4,120,87,0.9); color:#fde047; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; box-shadow:0 10px 25px rgba(0,0,0,0.4);">
                      ${state.videoPlaying ? I.pause('icon-lg') : I.play('icon-lg')}
                    </button>
                    <div style="margin-top:0.55rem; font-size:0.84rem; color:#fef08a; font-weight:600;">
                      ${state.videoPlaying ? 'চলছে — ধাপে ধাপে চাষাবাদ গাইড' : 'ভিডিও গাইড চালাতে প্লে বাটনে ক্লিক করুন'}
                    </div>
                  </div>

                  <div>
                    <div style="background:rgba(0,0,0,0.62); border-radius:12px; padding:0.62rem 0.85rem; font-size:0.86rem; line-height:1.5; color:#f0fdf4; border-left:3px solid #fbbf24; margin-bottom:0.6rem;">
                      ${escapeHtml(activeChap.text)}
                    </div>
                    <div style="display:flex; flex-wrap:wrap; gap:0.35rem;">
                      ${chapters
                        .map(
                          (ch, idx) => `
                        <button type="button" data-vchap="${idx}" style="flex:1; min-width:110px; padding:0.35rem 0.5rem; border-radius:10px; border:1px solid ${
                            idx === state.videoChapterIdx ? '#fbbf24' : 'rgba(255,255,255,0.22)'
                          }; background:${
                            idx === state.videoChapterIdx ? 'rgba(251,191,36,0.25)' : 'rgba(255,255,255,0.08)'
                          }; color:#fff; font-size:0.75rem; font-weight:700; cursor:pointer;">
                          ${escapeHtml(ch.label)}
                        </button>
                      `
                        )
                        .join('')}
                    </div>
                  </div>
                </div>
              </div>
            `
                : `
              <div style="background:#03221a; border-radius:18px; padding:1rem; color:#fff;">
                <div style="display:flex; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.8rem;">
                  <input type="text" id="youtubeUrlInput" class="input-field" style="flex:1; min-width:200px;" placeholder="যেকোনো ইউটিউব ভিডিও লিংক বা ID পেস্ট করুন..." value="${escapeHtml(state.customYoutubeId)}" />
                  <button type="button" id="loadYoutubeBtn" class="btn-gold" style="padding:0.58rem 1rem; font-size:0.85rem;">ভিডিও চালান</button>
                </div>
                ${
                  state.customYoutubeId
                    ? `<div style="position:relative; padding-top:52%; border-radius:14px; overflow:hidden; background:#000;">
                         <iframe src="https://www.youtube-nocookie.com/embed/${escapeHtml(state.customYoutubeId)}" title="${escapeHtml(crop.nameBn)} চাষাবাদ ভিডিও" style="position:absolute; inset:0; width:100%; height:100%; border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                       </div>`
                    : `<div style="text-align:center; padding:1.6rem 1rem; border:1px dashed rgba(252,211,77,0.4); border-radius:14px; background:rgba(255,255,255,0.05);">
                         <p style="margin:0 0 0.85rem; font-size:0.9rem; color:#d1fae5;">${escapeHtml(crop.videoHighlight)}</p>
                         <a href="${ytSearchUrl}" target="_blank" rel="noopener noreferrer" class="btn-gold" style="text-decoration:none; display:inline-flex;">
                           ${I.youtube('icon-sm')}
                           <span>YouTube-এ "${escapeHtml(crop.nameBn)}" চাষাবাদ ভিডিও দেখুন</span>
                         </a>
                         <p style="margin:0.7rem 0 0; font-size:0.76rem; color:#a7f3d0;">অথবা উপরের বক্সে পছন্দের ইউটিউব ভিডিওর লিংক পেস্ট করে সরাসরি এখানে দেখুন।</p>
                       </div>`
                }
              </div>
            `
            }
          </div>

          <!-- ৪ ধাপের বিস্তারিত ব্যাখ্যা -->
          <div style="margin-top:1.35rem;">
            <h3 style="margin:0 0 0.75rem; font-size:1.18rem; font-weight:700; color:#042f24;">ধাপে ধাপে সম্পূর্ণ চাষাবাদ নিয়মাবলি</h3>
            <div class="guide-steps-grid">
              <div class="guide-step-card guide-step-soil">
                <div style="display:flex; align-items:center; gap:0.45rem; font-weight:700; color:#065f46; margin-bottom:0.4rem;">
                  ${I.layers('icon-sm')} <span>১. মাটি নির্বাচন ও জমি তৈরি</span>
                </div>
                <p style="margin:0; font-size:0.88rem; color:#1f3b26;">${escapeHtml(crop.steps.soil)}</p>
              </div>

              <div class="guide-step-card guide-step-sow">
                <div style="display:flex; align-items:center; gap:0.45rem; font-weight:700; color:#92400e; margin-bottom:0.4rem;">
                  ${I.sprout('icon-sm')} <span>২. বীজ বপন ও চারা রোপণ</span>
                </div>
                <p style="margin:0; font-size:0.88rem; color:#451a03;">${escapeHtml(crop.steps.sowing)}</p>
              </div>

              <div class="guide-step-card guide-step-fert">
                <div style="display:flex; align-items:center; gap:0.45rem; font-weight:700; color:#0f766e; margin-bottom:0.4rem;">
                  ${I.droplets('icon-sm')} <span>৩. সার ও সেচ ব্যবস্থাপনা</span>
                </div>
                <p style="margin:0; font-size:0.88rem; color:#134e4a;">${escapeHtml(crop.steps.fertilizerIrrigation)}</p>
              </div>

              <div class="guide-step-card guide-step-harv">
                <div style="display:flex; align-items:center; gap:0.45rem; font-weight:700; color:#9a3412; margin-bottom:0.4rem;">
                  ${I.packageBox('icon-sm')} <span>৪. ফসল সংগ্রহের নিয়ম</span>
                </div>
                <p style="margin:0; font-size:0.88rem; color:#431407;">${escapeHtml(crop.steps.harvesting)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('closeCropModalBtn').addEventListener('click', closeCropModal);
    modal.querySelectorAll('[data-vmode]').forEach((b) => {
      b.addEventListener('click', () => {
        stopVideoBriefing();
        state.videoMode = b.getAttribute('data-vmode');
        renderCropModal();
      });
    });

    const playBtn = document.getElementById('videoPlayToggleBtn');
    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (state.videoPlaying) {
          stopVideoBriefing();
          renderCropModal();
        } else {
          state.videoPlaying = true;
          speakChapterText(chapters[state.videoChapterIdx].text);
          state.videoTimerId = setInterval(() => {
            state.videoChapterIdx = (state.videoChapterIdx + 1) % chapters.length;
            speakChapterText(chapters[state.videoChapterIdx].text);
            renderCropModal();
          }, 7500);
          renderCropModal();
        }
      });
    }

    const voiceBtn = document.getElementById('toggleVoiceBtn');
    if (voiceBtn) {
      voiceBtn.addEventListener('click', () => {
        state.voiceEnabled = !state.voiceEnabled;
        if (state.voiceEnabled) {
          speakChapterText(chapters[state.videoChapterIdx].text);
          showToast('বাংলা অডিও গাইড চালু হয়েছে');
        } else if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
        renderCropModal();
      });
    }

    modal.querySelectorAll('[data-vchap]').forEach((b) => {
      b.addEventListener('click', () => {
        state.videoChapterIdx = Number(b.getAttribute('data-vchap'));
        if (state.voiceEnabled) speakChapterText(chapters[state.videoChapterIdx].text);
        renderCropModal();
      });
    });

    const loadYtBtn = document.getElementById('loadYoutubeBtn');
    if (loadYtBtn) {
      loadYtBtn.addEventListener('click', () => {
        const raw = document.getElementById('youtubeUrlInput')?.value || '';
        const ytId = extractYoutubeId(raw);
        if (!ytId) {
          showToast('সঠিক ইউটিউব ভিডিও লিংক অথবা ১১ অক্ষরের ভিডিও ID দিন');
          return;
        }
        state.customYoutubeId = ytId;
        renderCropModal();
      });
    }
  }

  // -------------------- ৩. এআই রোগ নির্ণয় স্ক্যানার --------------------
  function renderScannerSection() {
    const sec = document.getElementById('scanner');

    const sampleThumbs = DiseaseData.SAMPLE_PRESETS.map((p) => ({
      ...p,
      dataUrl: DiseaseData.createSampleLeafDataUrl(p.id),
    }));

    const res = state.scanResult;

    sec.innerHTML = `
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker section-kicker-gold">${I.scan('icon-sm')} <span>এআই ক্রপ ডক্টর (AI Scanner)</span></div>
            <h2 class="section-title">এআই রোগ নির্ণয় ও সমাধান</h2>
            <p class="section-subtitle">
              আক্রান্ত পাতা বা ফসলের ছবি তুলুন কিংবা আপলোড করুন—সাথে সাথে ফসলের রোগ, কারণ ও সঠিক সার-কীটনাশকের বাংলা নির্দেশনা পান।
            </p>
          </div>
        </div>

        <div class="scanner-shell">
          <div class="scanner-grid">
            <!-- বাম অংশ: ক্যামেরা / আপলোড ও নমুনা -->
            <div>
              <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.75rem; margin-bottom:0.9rem;">
                <label for="scannerCropSelect" style="font-size:0.9rem; font-weight:700; color:#fde047;">ফসল নির্বাচন (ঐচ্ছিক):</label>
                <select id="scannerCropSelect" class="select-field" style="max-width:250px; background:#03261c; color:#ffffff; border-color:rgba(167,243,208,0.4);">
                  <option value="auto" ${state.scannerCropHint === 'auto' ? 'selected' : ''}>স্বয়ংক্রিয় শনাক্তকরণ (Auto AI)</option>
                  <option value="rice" ${state.scannerCropHint === 'rice' ? 'selected' : ''}>ধান</option>
                  <option value="tomato" ${state.scannerCropHint === 'tomato' ? 'selected' : ''}>টমেটো ও আলু</option>
                  <option value="brinjal" ${state.scannerCropHint === 'brinjal' ? 'selected' : ''}>বেগুন</option>
                  <option value="chili" ${state.scannerCropHint === 'chili' ? 'selected' : ''}>মরিচ</option>
                  <option value="gourd" ${state.scannerCropHint === 'gourd' ? 'selected' : ''}>লাউ / শসা / কুমড়া</option>
                  <option value="mango" ${state.scannerCropHint === 'mango' ? 'selected' : ''}>আম / পেঁপে / ফল</option>
                </select>
              </div>

              <div class="scanner-dropzone" id="scannerDropzone">
                ${
                  state.scanImage
                    ? `<div class="preview-stage">
                         <img src="${state.scanImage}" alt="বিশ্লেষণের জন্য ফসলের ছবি" />
                         ${
                           state.scanning
                             ? `<div class="scan-laser"></div>
                                <div class="scan-overlay-msg">
                                  <span>${escapeHtml(state.scanStepText)}</span>
                                </div>`
                             : ''
                         }
                       </div>`
                    : `<div style="padding:1.4rem 0.5rem;">
                         <div style="width:62px; height:62px; border-radius:18px; background:rgba(251,191,36,0.16); border:1px solid rgba(252,211,77,0.45); color:#fde047; display:inline-flex; align-items:center; justify-content:center; margin-bottom:0.8rem;">
                           ${I.scan('icon-lg')}
                         </div>
                         <h3 style="margin:0 0 0.3rem; font-size:1.12rem; font-weight:700;">আক্রান্ত পাতা বা ফসলের ছবি দিন</h3>
                         <p style="margin:0; font-size:0.84rem; color:#d1fae5;">ছবি এখানে টেনে আনুন অথবা নিচের দুটি বাটন ব্যবহার করুন</p>
                       </div>`
                }

                <input type="file" id="diseaseFileInput" accept="image/*" style="display:none;" />

                <div class="scanner-btn-row">
                  <button type="button" class="btn-capture" id="openCameraBtn">
                    ${I.camera('icon')}
                    <span>ক্যামেরা দিয়ে ছবি তুলুন (Capture)</span>
                  </button>
                  <button type="button" class="btn-upload" id="triggerUploadBtn">
                    ${I.upload('icon')}
                    <span>ছবি আপলোড করুন (Upload)</span>
                  </button>
                </div>
              </div>

              <!-- দ্রুত নমুনা পরীক্ষা -->
              <div style="margin-top:1.15rem;">
                <div style="font-size:0.83rem; font-weight:700; color:#fde047; margin-bottom:0.35rem;">
                  সরাসরি পরীক্ষার জন্য নমুনা ছবি (১-ক্লিকে পরীক্ষা করুন):
                </div>
                <div class="sample-grid">
                  ${sampleThumbs
                    .map(
                      (s) => `
                    <button type="button" class="sample-btn" data-sample-id="${s.id}">
                      <img src="${s.dataUrl}" alt="${escapeHtml(s.title)}" class="sample-thumb" />
                      <div style="min-width:0;">
                        <div style="font-size:0.78rem; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(s.title)}</div>
                        <div style="font-size:0.7rem; color:#a7f3d0;">${escapeHtml(s.cropLabel)}</div>
                      </div>
                    </button>
                  `
                    )
                    .join('')}
                </div>
              </div>
            </div>

            <!-- ডান অংশ: রিপোর্ট কার্ড -->
            <div>
              ${
                res
                  ? `
                <div class="report-card">
                  <div style="display:flex; flex-wrap:wrap; align-items:flex-start; justify-content:space-between; gap:0.75rem; border-bottom:1.5px solid #e7f0e7; padding-bottom:0.9rem;">
                    <div>
                      <div style="font-size:0.78rem; font-weight:700; color:#047857;">AI ডায়াগনস্টিক রিপোর্ট • ${escapeHtml(res.crop)}</div>
                      <h3 style="margin:0.2rem 0 0; font-size:1.35rem; font-weight:700; color:#042f24;">${escapeHtml(res.diseaseName)}</h3>
                      <div style="font-size:0.8rem; color:#4b6350; margin-top:0.15rem;">${escapeHtml(res.pathogenType)}</div>
                    </div>
                    <div style="text-align:right;">
                      <span class="severity-pill ${res.severityClass}">${escapeHtml(res.severity)}</span>
                      <div style="font-size:0.8rem; font-weight:700; color:#065f46; margin-top:0.35rem;">নিশ্চয়তা: ${Loc.toBn(res.confidence)}%</div>
                    </div>
                  </div>

                  <!-- পিক্সেল রঙ বিশ্লেষণ বার -->
                  <div style="margin-top:0.85rem; background:#f7faf5; border:1px solid #e2ede1; border-radius:14px; padding:0.75rem;">
                    <div style="font-size:0.78rem; font-weight:600; color:#1c3a23; margin-bottom:0.5rem;">${escapeHtml(res.observationNote)}</div>
                    <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:0.65rem;">
                      <div>
                        <div style="font-size:0.72rem; font-weight:700; color:#065f46;">সুস্থ সবুজ (${Loc.toBn(res.metrics.healthyGreen)}%)</div>
                        <div class="metric-bar-bg"><div class="metric-bar-fill" style="width:${Math.min(100, res.metrics.healthyGreen)}%; background:#10b981;"></div></div>
                      </div>
                      <div>
                        <div style="font-size:0.72rem; font-weight:700; color:#b45309;">হলুদ দাগ (${Loc.toBn(res.metrics.yellowing)}%)</div>
                        <div class="metric-bar-bg"><div class="metric-bar-fill" style="width:${Math.min(100, res.metrics.yellowing)}%; background:#f59e0b;"></div></div>
                      </div>
                      <div>
                        <div style="font-size:0.72rem; font-weight:700; color:#991b1b;">ক্ষত/পচা দাগ (${Loc.toBn(res.metrics.lesionSpots)}%)</div>
                        <div class="metric-bar-bg"><div class="metric-bar-fill" style="width:${Math.min(100, res.metrics.lesionSpots)}%; background:#ef4444;"></div></div>
                      </div>
                    </div>
                  </div>

                  <div class="report-box report-box-cause">
                    <div style="font-size:0.88rem; font-weight:700; color:#92400e; margin-bottom:0.25rem;">রোগের কারণ ও প্রধান লক্ষণ</div>
                    <p style="margin:0 0 0.45rem; font-size:0.85rem; color:#451a03;">${escapeHtml(res.cause)}</p>
                    <ul style="margin:0; padding-left:1.15rem; font-size:0.82rem; color:#78350f;">
                      ${res.symptoms.map((sym) => `<li>${escapeHtml(sym)}</li>`).join('')}
                    </ul>
                  </div>

                  <div class="report-box report-box-fert">
                    <div style="display:flex; align-items:center; gap:0.4rem; font-size:0.88rem; font-weight:700; color:#065f46; margin-bottom:0.25rem;">
                      ${I.sprout('icon-sm')} <span>প্রস্তাবিত সার ব্যবস্থাপনা</span>
                    </div>
                    <p style="margin:0; font-size:0.85rem; color:#064e3b;">${escapeHtml(res.fertilizerAdvice)}</p>
                  </div>

                  <div class="report-box report-box-chem">
                    <div style="display:flex; align-items:center; gap:0.4rem; font-size:0.88rem; font-weight:700; color:#1e40af; margin-bottom:0.25rem;">
                      ${I.flask('icon-sm')} <span>প্রতিকার (কীটনাশক / ছত্রাকনাশক মাত্রা)</span>
                    </div>
                    <p style="margin:0; font-size:0.85rem; color:#1e3a8a;">${escapeHtml(res.chemicalTreatment)}</p>
                  </div>

                  <div class="report-box report-box-org">
                    <div style="display:flex; align-items:center; gap:0.4rem; font-size:0.88rem; font-weight:700; color:#166534; margin-bottom:0.25rem;">
                      ${I.shield('icon-sm')} <span>জৈব ও আগাম প্রতিরোধ</span>
                    </div>
                    <p style="margin:0; font-size:0.85rem; color:#14532d;">${escapeHtml(res.organicPrevention)}</p>
                  </div>

                  <div class="no-print" style="display:flex; flex-wrap:wrap; gap:0.6rem; margin-top:1rem;">
                    <button type="button" class="btn-call" id="printReportBtn" style="padding:0.62rem 1rem;">
                      ${I.printer('icon-sm')} <span>রিপোর্ট প্রিন্ট / সেভ করুন</span>
                    </button>
                    <button type="button" class="btn-msg" id="resetScanBtn" style="padding:0.62rem 1rem;">
                      <span>অন্য ছবি স্ক্যান করুন</span>
                    </button>
                  </div>
                </div>
              `
                  : `
                <div class="report-card" style="text-align:center; padding:2.6rem 1.6rem;">
                  <div style="width:68px; height:68px; border-radius:20px; background:#ecfdf5; color:#047857; display:inline-flex; align-items:center; justify-content:center; margin-bottom:0.9rem;">
                    ${I.flask('icon-lg')}
                  </div>
                  <h3 style="margin:0 0 0.45rem; font-size:1.3rem; font-weight:700; color:#042f24;">রোগ নির্ণয় রিপোর্ট এখানে প্রদর্শিত হবে</h3>
                  <p style="margin:0 0 1.15rem; font-size:0.92rem; color:#4b6350;">
                    বাম পাশ থেকে <strong>ক্যামেরা দিয়ে ছবি তুলুন</strong>, <strong>ছবি আপলোড করুন</strong> অথবা নিচের যেকোনো একটি <strong>নমুনা ছবিতে</strong> ক্লিক করে তাৎক্ষণিক AI রোগ নির্ণয় দেখুন।
                  </p>
                  <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.7rem; text-align:left;">
                    <div style="background:#f7faf5; border:1px solid #e1ede0; border-radius:14px; padding:0.75rem;">
                      <div style="font-size:0.82rem; font-weight:700; color:#047857;">১. তাৎক্ষণিক শনাক্তকরণ</div>
                      <div style="font-size:0.78rem; color:#4b6350;">পাতার দাগ ও রঙ বিশ্লেষণ করে রোগ ও পোকা নির্ণয়</div>
                    </div>
                    <div style="background:#fffbeb; border:1px solid #fde68a; border-radius:14px; padding:0.75rem;">
                      <div style="font-size:0.82rem; font-weight:700; color:#92400e;">২. সঠিক সার ও ওষুধের মাত্রা</div>
                      <div style="font-size:0.78rem; color:#78350f;">প্রতি লিটার পানিতে সঠিক ওষুধ ও জৈব সমাধান</div>
                    </div>
                  </div>
                </div>
              `
              }
            </div>
          </div>
        </div>
      </div>
    `;

    const cropSel = document.getElementById('scannerCropSelect');
    if (cropSel) {
      cropSel.addEventListener('change', (e) => {
        state.scannerCropHint = e.target.value;
      });
    }

    const fileInp = document.getElementById('diseaseFileInput');
    const upBtn = document.getElementById('triggerUploadBtn');
    if (upBtn && fileInp) {
      upBtn.addEventListener('click', () => fileInp.click());
      fileInp.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => runDiseaseAnalysis(reader.result, null);
        reader.readAsDataURL(file);
      });
    }

    const dropzone = document.getElementById('scannerDropzone');
    if (dropzone) {
      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('dragover');
      });
      dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        const file = e.dataTransfer?.files?.[0];
        if (file && file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onload = () => runDiseaseAnalysis(reader.result, null);
          reader.readAsDataURL(file);
        }
      });
    }

    const camBtn = document.getElementById('openCameraBtn');
    if (camBtn) {
      camBtn.addEventListener('click', openCameraModal);
    }

    sec.querySelectorAll('[data-sample-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-sample-id');
        const preset = DiseaseData.SAMPLE_PRESETS.find((p) => p.id === id);
        const dataUrl = DiseaseData.createSampleLeafDataUrl(id);
        runDiseaseAnalysis(dataUrl, preset ? preset.diseaseKey : null);
      });
    });

    const printBtn = document.getElementById('printReportBtn');
    if (printBtn) printBtn.addEventListener('click', () => window.print());

    const resetBtn = document.getElementById('resetScanBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.scanImage = null;
        state.scanResult = null;
        state.scanning = false;
        renderScannerSection();
      });
    }
  }

  function runDiseaseAnalysis(imageDataUrl, presetKey) {
    state.scanImage = imageDataUrl;
    state.scanning = true;
    state.scanResult = null;
    state.scanStepText = 'পাতার রঙ ও দাগ বিশ্লেষণ করা হচ্ছে...';
    renderScannerSection();

    setTimeout(() => {
      if (!state.scanning) return;
      state.scanStepText = 'রোগ ও পোকার ডেটাবেজের সাথে মিলানো হচ্ছে...';
      renderScannerSection();
    }, 650);

    setTimeout(async () => {
      const result = await DiseaseData.analyzeCropImage(imageDataUrl, state.scannerCropHint, presetKey);
      state.scanning = false;
      state.scanResult = result;
      renderScannerSection();
      showToast('AI রোগ নির্ণয় রিপোর্ট তৈরি হয়েছে');
    }, 1350);
  }

  // ক্যামেরা ক্যাপচার মডাল
  function openCameraModal() {
    const modal = document.getElementById('cameraModal');
    modal.innerHTML = `
      <div class="modal-card modal-card-sm">
        <button type="button" class="modal-close" id="closeCameraModalBtn" aria-label="বন্ধ করুন">${I.x('icon')}</button>
        <div style="padding:1.5rem;">
          <h3 style="margin:0 0 0.4rem; font-size:1.25rem; font-weight:700; color:#042f24;">ক্যামেরা দিয়ে ফসলের ছবি তুলুন</h3>
          <p style="margin:0 0 1rem; font-size:0.86rem; color:#4b6350;">আক্রান্ত পাতা বা ফল ক্যামেরার ফ্রেমের ভেতর পরিষ্কারভাবে ধরুন।</p>
          <div id="cameraFeedBox" style="background:#042f24; border-radius:18px; overflow:hidden; height:280px; display:flex; align-items:center; justify-content:center; color:#d1fae5; text-align:center; padding:1rem;">
            <span>ক্যামেরা চালু করা হচ্ছে...</span>
          </div>
          <div style="display:flex; gap:0.7rem; margin-top:1rem;">
            <button type="button" class="btn-gold" id="captureSnapBtn" style="flex:1; justify-content:center;" disabled>
              ${I.camera('icon')} <span>ছবি ক্যাপচার করুন</span>
            </button>
            <button type="button" class="btn-msg" id="fallbackUploadFromCamBtn" style="padding:0.75rem 1rem;">
              ${I.upload('icon-sm')} <span>ফাইল থেকে নিন</span>
            </button>
          </div>
        </div>
      </div>
    `;
    modal.classList.add('open');

    document.getElementById('closeCameraModalBtn').addEventListener('click', closeCameraModal);
    document.getElementById('fallbackUploadFromCamBtn').addEventListener('click', () => {
      closeCameraModal();
      document.getElementById('diseaseFileInput')?.click();
    });

    const box = document.getElementById('cameraFeedBox');
    const snapBtn = document.getElementById('captureSnapBtn');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      box.innerHTML = `<div style="font-size:0.9rem; line-height:1.6;">
        <p style="margin:0 0 0.5rem; font-weight:700; color:#fde047;">এই ব্রাউজার বা ডিভাইসে সরাসরি ক্যামেরা পাওয়া যায়নি।</p>
        <p style="margin:0;">অনুগ্রহ করে <strong>"ফাইল থেকে নিন"</strong> বাটনে ক্লিক করে গ্যালারি থেকে ছবি আপলোড করুন অথবা স্ক্যানারের নমুনা ছবি ব্যবহার করুন।</p>
      </div>`;
      return;
    }

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment' } })
      .then((stream) => {
        state.cameraStream = stream;
        box.innerHTML = `<video id="liveCameraVideo" autoplay playsinline style="width:100%; height:100%; object-fit:cover;"></video>`;
        const video = document.getElementById('liveCameraVideo');
        video.srcObject = stream;
        snapBtn.disabled = false;
        snapBtn.addEventListener('click', () => {
          const canvas = document.createElement('canvas');
          canvas.width = video.videoWidth || 640;
          canvas.height = video.videoHeight || 480;
          canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
          closeCameraModal();
          runDiseaseAnalysis(dataUrl, null);
        });
      })
      .catch(() => {
        box.innerHTML = `<div style="font-size:0.88rem; line-height:1.6;">
          <p style="margin:0 0 0.45rem; font-weight:700; color:#fde047;">ক্যামেরা অ্যাক্সেস পাওয়া যায়নি বা অনুমতি দেওয়া হয়নি।</p>
          <p style="margin:0;">নিচের <strong>"ফাইল থেকে নিন"</strong> বাটনে ক্লিক করে ছবি আপলোড করতে পারেন।</p>
        </div>`;
      });
  }

  function closeCameraModal() {
    if (state.cameraStream) {
      state.cameraStream.getTracks().forEach((t) => t.stop());
      state.cameraStream = null;
    }
    document.getElementById('cameraModal').classList.remove('open');
  }

  // -------------------- ৪. কৃষি মার্কেটপ্লেস ও লোকেশন-ভিত্তিক সার্চ --------------------
  function renderMarketplaceSection() {
    const sec = document.getElementById('marketplace');

    sec.innerHTML = `
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">${I.store('icon-sm')} <span>সরাসরি কৃষক-ক্রেতা বাজার</span></div>
            <h2 class="section-title">কৃষি মার্কেটপ্লেস ও লোকেশন-ভিত্তিক সার্চ</h2>
            <p class="section-subtitle">
              কোনো মধ্যস্বত্বভোগী ছাড়াই নিজ এলাকার বা সারাদেশের কৃষকদের কাছ থেকে সরাসরি তাজা ফসল কিনুন অথবা কৃষক প্যানেল থেকে আপনার উৎপাদিত ফসল পোস্ট করুন।
            </p>
          </div>

          <div class="market-tabs" role="tablist">
            <button type="button" class="market-tab ${state.marketTab === 'buyer' ? 'active' : ''}" data-mtab="buyer">
              ${I.search('icon-sm')} <span>ক্রেতা (গ্রাহক) পোর্টাল</span>
            </button>
            <button type="button" class="market-tab ${state.marketTab === 'seller' ? 'active' : ''}" data-mtab="seller">
              ${I.plus('icon-sm')} <span>বিক্রেতা (কৃষক) প্যানেল</span>
            </button>
          </div>
        </div>

        <div id="marketplaceBody"></div>
      </div>
    `;

    sec.querySelectorAll('[data-mtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.marketTab = btn.getAttribute('data-mtab');
        renderMarketplaceSection();
      });
    });

    if (state.marketTab === 'buyer') {
      renderBuyerPortal();
    } else {
      renderSellerPanel();
    }
  }

  function renderBuyerPortal() {
    const body = document.getElementById('marketplaceBody');
    const q = state.marketSearch.trim().toLowerCase();

    // প্রতিটি পোস্টের সাথে ক্রেতার দূরত্ব যোগ করে কাছ থেকে দূরের ক্রমে সাজানো
    const enriched = state.listings
      .map((post) => {
        const prox = Loc.getProximityMeta(state.buyerDistrict, post.district);
        return { ...post, prox };
      })
      .filter((post) => {
        const catOk = state.marketCategory === 'সব' || post.category === state.marketCategory;
        const nearOk = !state.onlyNearby || post.prox.tier !== 'distant';
        const qOk =
          !q ||
          post.cropName.toLowerCase().includes(q) ||
          post.district.toLowerCase().includes(q) ||
          post.upazila.toLowerCase().includes(q) ||
          post.sellerName.toLowerCase().includes(q);
        return catOk && nearOk && qOk;
      })
      .sort((a, b) => a.prox.distanceKm - b.prox.distanceKm);

    body.innerHTML = `
      <!-- লোকেশন অগ্রাধিকার ফিল্টার বার -->
      <div class="location-banner">
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.8rem;">
          <div style="width:44px; height:44px; border-radius:14px; background:#ecfdf5; color:#047857; display:flex; align-items:center; justify-content:center;">
            ${I.mapPin('icon-lg')}
          </div>
          <div>
            <div style="font-size:0.95rem; font-weight:700; color:#042f24;">
              আপনার এলাকার ফসল আগে দেখতে জেলা নির্বাচন করুন
            </div>
            <div style="font-size:0.8rem; color:#4b6350;">
              বর্তমান অবস্থান: <strong style="color:#047857;">${escapeHtml(state.buyerDistrict)}</strong> — প্রথমে নিজ ও আশেপাশের এলাকার ফসল এবং পরে দূরবর্তী এলাকার ফসল দেখানো হচ্ছে।
            </div>
          </div>
        </div>

        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.6rem;">
          <select id="buyerDistrictSelect" class="select-field" style="width:auto; min-width:170px;">
            ${Loc.BANGLADESH_LOCATIONS.map(
              (loc) =>
                `<option value="${escapeHtml(loc.district)}" ${
                  state.buyerDistrict === loc.district ? 'selected' : ''
                }>${escapeHtml(loc.district)} (${escapeHtml(loc.division)})</option>`
            ).join('')}
          </select>
          <button type="button" class="btn-gold" id="detectLocationBtn" style="padding:0.65rem 1rem; font-size:0.84rem;">
            ${I.navigation('icon-sm')} <span>বর্তমান এলাকা সেট করুন</span>
          </button>
        </div>
      </div>

      <!-- সার্চ ও ক্যাটাগরি ফিল্টার -->
      <div class="filter-bar">
        <div class="pill-group">
          ${['সব', 'দানাদার ফসল', 'শাকসবজি', 'ফলমূল', 'মসলা ও অর্থকরী']
            .map(
              (cat) =>
                `<button type="button" class="pill-btn ${state.marketCategory === cat ? 'active' : ''}" data-mcat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
            )
            .join('')}
        </div>

        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.75rem;">
          <label style="display:inline-flex; align-items:center; gap:0.4rem; font-size:0.84rem; font-weight:600; color:#132a17; cursor:pointer;">
            <input type="checkbox" id="onlyNearbyCheck" ${state.onlyNearby ? 'checked' : ''} style="accent-color:#047857; width:16px; height:16px;" />
            <span>শুধু নিজ ও কাছাকাছি এলাকা</span>
          </label>
          <div class="search-box" style="min-width:220px;">
            <span class="search-box-icon">${I.search('icon-sm')}</span>
            <input type="text" id="marketSearchInput" class="input-field" placeholder="ফসল বা এলাকা খুঁজুন..." value="${escapeHtml(state.marketSearch)}" />
          </div>
        </div>
      </div>

      <!-- ফসলের লিস্টিং কার্ডসমূহ -->
      ${
        enriched.length === 0
          ? `<div class="panel-card" style="text-align:center; padding:3rem;">
               <p style="font-size:1.05rem; font-weight:700; color:#042f24;">নির্বাচিত ফিল্টারে কোনো ফসল পাওয়া যায়নি।</p>
               <button type="button" class="btn-gold" id="resetMarketFilterBtn">সব এলাকার ফসল দেখুন</button>
             </div>`
          : `<div class="market-grid">
              ${enriched
                .map(
                  (post) => `
                <article class="market-card">
                  <div class="market-thumb">
                    <img src="${post.image}" alt="${escapeHtml(post.cropName)}" loading="lazy" />
                    <span class="proximity-badge ${post.prox.badgeClass}">
                      ${I.mapPin('icon-sm')}
                      <span>${escapeHtml(post.prox.label)}</span>
                    </span>
                    <span class="market-price-tag">${escapeHtml(post.pricePerUnit)}</span>
                  </div>

                  <div class="market-body">
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:0.5rem; margin-bottom:0.25rem;">
                      <span style="font-size:0.74rem; font-weight:700; color:#047857; background:#ecfdf5; padding:0.15rem 0.55rem; border-radius:999px;">${escapeHtml(post.category)}</span>
                      <span style="font-size:0.74rem; color:#64748b;">${escapeHtml(post.postedAt)}</span>
                    </div>

                    <h3 style="margin:0.15rem 0 0.3rem; font-size:1.15rem; font-weight:700; color:#042f24;">${escapeHtml(post.cropName)}</h3>

                    <div style="display:flex; flex-wrap:wrap; gap:0.65rem; font-size:0.8rem; color:#1f3b26; margin-bottom:0.5rem;">
                      <span><strong>পরিমাণ:</strong> ${escapeHtml(post.quantity)}</span>
                      <span><strong>স্থান:</strong> ${escapeHtml(post.upazila)}, ${escapeHtml(post.district)}</span>
                    </div>

                    <p style="margin:0 0 0.7rem; font-size:0.83rem; color:#4b6350; line-height:1.48;">
                      ${escapeHtml(post.description)}
                    </p>

                    <div style="display:flex; align-items:center; gap:0.45rem; font-size:0.8rem; font-weight:600; color:#065f46; border-top:1px dashed #dfebe0; padding-top:0.55rem;">
                      ${I.shield('icon-sm')}
                      <span>বিক্রেতা: ${escapeHtml(post.sellerName)}</span>
                    </div>

                    <div class="market-actions">
                      <button type="button" class="btn-call" data-call-id="${post.id}">
                        ${I.phone('icon-sm')} <span>কল করুন</span>
                      </button>
                      <button type="button" class="btn-msg" data-msg-id="${post.id}">
                        ${I.message('icon-sm')} <span>মেসেজ পাঠান</span>
                      </button>
                    </div>
                  </div>
                </article>
              `
                )
                .join('')}
            </div>`
      }
    `;

    document.getElementById('buyerDistrictSelect')?.addEventListener('change', (e) => {
      state.buyerDistrict = e.target.value;
      localStorage.setItem(STORAGE_KEYS.BUYER_DISTRICT, state.buyerDistrict);
      renderBuyerPortal();
      showToast(`${state.buyerDistrict} জেলার কাছাকাছি ফসলগুলো আগে সাজানো হয়েছে`);
    });

    document.getElementById('detectLocationBtn')?.addEventListener('click', () => {
      if (!navigator.geolocation) {
        showToast('ব্রাউজার লোকেশন সাপোর্ট করে না; ড্রপডাউন থেকে জেলা নির্বাচন করুন');
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const nearest = Loc.findNearestDistrict(pos.coords.latitude, pos.coords.longitude);
          state.buyerDistrict = nearest.district;
          localStorage.setItem(STORAGE_KEYS.BUYER_DISTRICT, state.buyerDistrict);
          renderBuyerPortal();
          showToast(`আপনার নিকটবর্তী জেলা "${nearest.district}" সেট করা হয়েছে`);
        },
        () => {
          showToast('লোকেশন অনুমতি মেলেনি; ড্রপডাউন থেকে আপনার জেলা বেছে নিন');
        }
      );
    });

    body.querySelectorAll('[data-mcat]').forEach((b) => {
      b.addEventListener('click', () => {
        state.marketCategory = b.getAttribute('data-mcat');
        renderBuyerPortal();
      });
    });

    document.getElementById('onlyNearbyCheck')?.addEventListener('change', (e) => {
      state.onlyNearby = e.target.checked;
      renderBuyerPortal();
    });

    const mSearch = document.getElementById('marketSearchInput');
    if (mSearch) {
      mSearch.addEventListener('input', (e) => {
        state.marketSearch = e.target.value;
        const pos = e.target.selectionStart;
        renderBuyerPortal();
        const nextM = document.getElementById('marketSearchInput');
        if (nextM) {
          nextM.focus();
          nextM.setSelectionRange(pos, pos);
        }
      });
    }

    document.getElementById('resetMarketFilterBtn')?.addEventListener('click', () => {
      state.marketCategory = 'সব';
      state.marketSearch = '';
      state.onlyNearby = false;
      renderBuyerPortal();
    });

    body.querySelectorAll('[data-call-id]').forEach((btn) => {
      btn.addEventListener('click', () => openContactModal(btn.getAttribute('data-call-id'), 'call'));
    });

    body.querySelectorAll('[data-msg-id]').forEach((btn) => {
      btn.addEventListener('click', () => openContactModal(btn.getAttribute('data-msg-id'), 'message'));
    });
  }

  function renderSellerPanel() {
    const body = document.getElementById('marketplaceBody');
    const user = state.currentUser;

    if (!user) {
      body.innerHTML = `
        <div class="panel-card" style="text-align:center; padding:3rem 1.5rem; max-width:680px; margin:0 auto;">
          <div style="width:68px; height:68px; border-radius:20px; background:#fef3c7; color:#b45309; display:inline-flex; align-items:center; justify-content:center; margin-bottom:0.9rem;">
            ${I.user('icon-lg')}
          </div>
          <h3 style="margin:0 0 0.5rem; font-size:1.4rem; font-weight:700; color:#042f24;">ফসল বিক্রি পোস্ট করতে কৃষক প্রোফাইল লগইন করুন</h3>
          <p style="margin:0 0 1.4rem; font-size:0.94rem; color:#4b6350;">
            নিরাপদ কেনাবেচার জন্য প্রোফাইলধারী কৃষকরাই ফসলের নাম, ছবি, পরিমাণ, দাম ও এলাকার তথ্য দিয়ে পাবলিক পোস্ট করতে পারেন।
          </p>
          <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:0.8rem;">
            <button type="button" class="btn-gold" id="sellerOpenAuthBtn">
              ${I.user('icon-sm')} <span>প্রোফাইল তৈরি / লগইন করুন</span>
            </button>
            <button type="button" class="btn-call" id="quickDemoFarmerBtn" style="padding:0.82rem 1.25rem; font-size:0.92rem;">
              ${I.sparkles('icon-sm')} <span>ডেমো কৃষক হিসেবে দ্রুত প্রবেশ</span>
            </button>
          </div>
        </div>
      `;

      document.getElementById('sellerOpenAuthBtn')?.addEventListener('click', () => openAuthModal('register'));
      document.getElementById('quickDemoFarmerBtn')?.addEventListener('click', () => {
        const demoFarmer = state.usersDb.find((u) => u.role === 'farmer') || state.usersDb[0];
        saveUserSession(demoFarmer);
        renderNavbar();
        renderMarketplaceSection();
        showToast(`স্বাগতম ${demoFarmer.name}! এখন আপনি ফসল বিক্রি পোস্ট করতে পারবেন`);
      });
      return;
    }

    const activeDistrictObj = Loc.getLocationByDistrict(user.district);
    const myPosts = state.listings.filter((l) => l.phone === user.phone || l.sellerName === user.name);

    body.innerHTML = `
      <div class="seller-layout">
        <!-- নতুন ফসল পোস্ট ফর্ম -->
        <div class="panel-card">
          <h3 style="margin:0 0 0.3rem; font-size:1.3rem; font-weight:700; color:#042f24;">উৎপাদিত ফসল বিক্রির পাবলিক পোস্ট করুন</h3>
          <p style="margin:0 0 1.2rem; font-size:0.86rem; color:#4b6350;">
            পোস্ট করার সাথে সাথে ক্রেতা পোর্টালে আপনার এলাকার ক্রেতাদের কাছে ফসলটি সবার আগে প্রদর্শিত হবে।
          </p>

          <form id="sellerPostForm" style="display:flex; flex-direction:column; gap:0.95rem;">
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label" for="postCropName">ফসলের নাম *</label>
                <input type="text" id="postCropName" class="input-field" placeholder="যেমন: তাজা দেশি আলু / আম্রপালি আম" required />
              </div>

              <div class="form-group">
                <label class="form-label" for="postCategory">ফসলের ধরন *</label>
                <select id="postCategory" class="select-field">
                  <option value="শাকসবজি">শাকসবজি</option>
                  <option value="দানাদার ফসল">দানাদার ফসল</option>
                  <option value="ফলমূল">ফলমূল</option>
                  <option value="মসলা ও অর্থকরী">মসলা ও অর্থকরী</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label" for="postQuantity">পরিমাণ ও একক *</label>
                <input type="text" id="postQuantity" class="input-field" placeholder="যেমন: ৫০ মণ বা ৩০০ কেজি" required />
              </div>

              <div class="form-group">
                <label class="form-label" for="postPrice">দাম (৳ টাকা) *</label>
                <input type="text" id="postPrice" class="input-field" placeholder="যেমন: ৳ ১,২০০ / মণ (৳ ৩০/কেজি)" required />
              </div>

              <div class="form-group">
                <label class="form-label" for="postDistrict">জেলা *</label>
                <select id="postDistrict" class="select-field">
                  ${Loc.BANGLADESH_LOCATIONS.map(
                    (loc) =>
                      `<option value="${escapeHtml(loc.district)}" ${
                        user.district === loc.district ? 'selected' : ''
                      }>${escapeHtml(loc.district)}</option>`
                  ).join('')}
                </select>
              </div>

              <div class="form-group">
                <label class="form-label" for="postUpazila">উপজেলা / এলাকা *</label>
                <select id="postUpazila" class="select-field">
                  ${activeDistrictObj.upazilas
                    .map(
                      (u) => `<option value="${escapeHtml(u)}" ${user.upazila === u ? 'selected' : ''}>${escapeHtml(u)}</option>`
                    )
                    .join('')}
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="postPhone">যোগাযোগের মোবাইল নম্বর *</label>
              <input type="tel" id="postPhone" class="input-field" value="${escapeHtml(user.phone)}" required />
            </div>

            <!-- ফসলের ছবি আপলোড বা নির্বাচন -->
            <div class="form-group">
              <label class="form-label">ফসলের ছবি আপলোড করুন অথবা তালিকা থেকে বাছাই করুন</label>
              <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.9rem; background:#f7faf5; border:1px solid #dce8d9; border-radius:16px; padding:0.75rem;">
                <img id="sellerCropPreviewImg" src="${state.sellerPreviewImage}" alt="ফসলের ছবি প্রিভিউ" style="width:76px; height:64px; border-radius:12px; object-fit:cover; border:1.5px solid #047857;" />
                <div style="flex:1; min-width:180px;">
                  <input type="file" id="postImageUpload" accept="image/*" style="display:none;" />
                  <button type="button" id="postImageUploadBtn" class="pill-btn active" style="font-size:0.8rem;">
                    ${I.upload('icon-sm')} নিজের ছবি আপলোড করুন
                  </button>
                  <div style="display:flex; flex-wrap:wrap; gap:0.3rem; margin-top:0.45rem;">
                    ${CropData.CROPS.slice(0, 8)
                      .map(
                        (c) =>
                          `<button type="button" data-preset-img="${c.image}" title="${escapeHtml(c.nameBn)}" style="padding:0; border:2px solid ${
                            state.sellerPreviewImage === c.image ? '#f59e0b' : 'transparent'
                          }; border-radius:8px; overflow:hidden; width:34px; height:28px; cursor:pointer;">
                            <img src="${c.image}" alt="${escapeHtml(c.nameBn)}" style="width:100%; height:100%; object-fit:cover;" />
                          </button>`
                      )
                      .join('')}
                  </div>
                </div>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="postDescription">ফসলের গুণগত মান ও বিবরণ</label>
              <textarea id="postDescription" class="textarea-field" rows="3" placeholder="যেমন: আজ সকালে ক্ষেত থেকে তোলা সম্পূর্ণ বিষমুক্ত ফসল, পাইকারি ও খুচরা বিক্রি হবে..."></textarea>
            </div>

            <button type="submit" class="btn-gold" style="justify-content:center; padding:0.9rem;">
              ${I.plus('icon')} <span>পাবলিক মার্কেটপ্লেসে পোস্ট প্রকাশ করুন</span>
            </button>
          </form>
        </div>

        <!-- কৃষকের নিজের প্রকাশিত পোস্টসমূহ -->
        <div class="panel-card">
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:1rem;">
            <h3 style="margin:0; font-size:1.18rem; font-weight:700; color:#042f24;">আপনার প্রকাশিত পোস্টসমূহ (${Loc.toBn(myPosts.length)})</h3>
            <span style="font-size:0.78rem; color:#047857; font-weight:700;">${escapeHtml(user.name)}</span>
          </div>

          ${
            myPosts.length === 0
              ? `<div style="background:#f7faf5; border:1px dashed #cfe0d2; border-radius:16px; padding:2rem 1rem; text-align:center; color:#4b6350; font-size:0.9rem;">
                   আপনি এখনো কোনো ফসল পোস্ট করেননি। বাম পাশের ফর্ম পূরণ করে প্রথম ফসলটি পোস্ট করুন!
                 </div>`
              : `<div style="display:flex; flex-direction:column; gap:0.8rem;">
                  ${myPosts
                    .map(
                      (p) => `
                    <div style="display:flex; gap:0.8rem; align-items:center; background:#f8fbf7; border:1px solid #dce8d9; border-radius:16px; padding:0.75rem;">
                      <img src="${p.image}" alt="${escapeHtml(p.cropName)}" style="width:66px; height:60px; border-radius:12px; object-fit:cover; flex-shrink:0;" />
                      <div style="flex:1; min-width:0;">
                        <div style="font-weight:700; color:#042f24; font-size:0.95rem;">${escapeHtml(p.cropName)}</div>
                        <div style="font-size:0.78rem; color:#047857; font-weight:600;">${escapeHtml(p.pricePerUnit)} • ${escapeHtml(p.quantity)}</div>
                        <div style="font-size:0.75rem; color:#64748b;">${escapeHtml(p.upazila)}, ${escapeHtml(p.district)} • ${escapeHtml(p.postedAt)}</div>
                      </div>
                      <button type="button" data-del-post="${p.id}" title="পোস্ট মুছুন" style="border:none; background:#fee2e2; color:#991b1b; padding:0.45rem; border-radius:10px; cursor:pointer;">
                        ${I.trash('icon-sm')}
                      </button>
                    </div>
                  `
                    )
                    .join('')}
                </div>`
          }
        </div>
      </div>
    `;

    // জেলা বদলালে উপজেলা তালিকা আপডেট
    const distSel = document.getElementById('postDistrict');
    const upaSel = document.getElementById('postUpazila');
    distSel?.addEventListener('change', () => {
      const loc = Loc.getLocationByDistrict(distSel.value);
      upaSel.innerHTML = loc.upazilas.map((u) => `<option value="${escapeHtml(u)}">${escapeHtml(u)}</option>`).join('');
    });

    const imgFileInp = document.getElementById('postImageUpload');
    document.getElementById('postImageUploadBtn')?.addEventListener('click', () => imgFileInp?.click());
    imgFileInp?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        state.sellerPreviewImage = reader.result;
        document.getElementById('sellerCropPreviewImg').src = reader.result;
      };
      reader.readAsDataURL(f);
    });

    body.querySelectorAll('[data-preset-img]').forEach((b) => {
      b.addEventListener('click', () => {
        state.sellerPreviewImage = b.getAttribute('data-preset-img');
        document.getElementById('sellerCropPreviewImg').src = state.sellerPreviewImage;
      });
    });

    document.getElementById('sellerPostForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const newPost = {
        id: 'post-' + Date.now(),
        cropName: document.getElementById('postCropName').value.trim(),
        category: document.getElementById('postCategory').value,
        quantity: document.getElementById('postQuantity').value.trim(),
        pricePerUnit: document.getElementById('postPrice').value.trim(),
        district: document.getElementById('postDistrict').value,
        upazila: document.getElementById('postUpazila').value,
        sellerName: user.name,
        phone: document.getElementById('postPhone').value.trim(),
        image: state.sellerPreviewImage,
        description:
          document.getElementById('postDescription').value.trim() ||
          'কৃষকের ক্ষেত থেকে সরাসরি সংগৃহীত সতেজ ফসল।',
        postedAt: 'এইমাত্র',
        verified: true,
      };
      state.listings.unshift(newPost);
      persistListings();
      renderHero();
      state.marketTab = 'buyer';
      state.buyerDistrict = newPost.district;
      localStorage.setItem(STORAGE_KEYS.BUYER_DISTRICT, newPost.district);
      renderMarketplaceSection();
      showToast('আপনার ফসলের পাবলিক পোস্ট সফলভাবে প্রকাশিত হয়েছে!');
    });

    body.querySelectorAll('[data-del-post]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-del-post');
        state.listings = state.listings.filter((p) => p.id !== id);
        persistListings();
        renderHero();
        renderSellerPanel();
        showToast('পোস্টটি মুছে ফেলা হয়েছে');
      });
    });
  }

  // -------------------- কল ও সরাসরি মেসেজিং মডাল --------------------
  function openContactModal(postId, mode) {
    const post = state.listings.find((p) => p.id === postId);
    if (!post) return;
    const modal = document.getElementById('contactModal');
    const thread = state.messagesByPost[post.id] || [
      {
        sender: 'seller',
        text: `আসসালামু আলাইকুম! আমি ${post.sellerName} (${post.upazila}, ${post.district})। ${post.cropName} সম্পর্কে কিছু জানতে চাইলে নির্দ্বিধায় মেসেজ করুন বা কল দিন।`,
        time: 'এখনই',
      },
    ];

    modal.innerHTML = `
      <div class="modal-card modal-card-sm">
        <button type="button" class="modal-close" id="closeContactModalBtn" aria-label="বন্ধ করুন">${I.x('icon')}</button>
        <div style="padding:1.55rem;">
          <div style="display:flex; align-items:center; gap:0.8rem; border-bottom:1px solid #e2eee3; padding-bottom:0.9rem; margin-bottom:1rem;">
            <img src="${post.image}" alt="${escapeHtml(post.cropName)}" style="width:58px; height:58px; border-radius:14px; object-fit:cover;" />
            <div>
              <h3 style="margin:0; font-size:1.12rem; font-weight:700; color:#042f24;">${escapeHtml(post.sellerName)}</h3>
              <div style="font-size:0.82rem; color:#047857; font-weight:600;">${escapeHtml(post.cropName)} • ${escapeHtml(post.pricePerUnit)}</div>
              <div style="font-size:0.76rem; color:#4b6350;">${escapeHtml(post.upazila)}, ${escapeHtml(post.district)}</div>
            </div>
          </div>

          ${
            mode === 'call'
              ? `<div style="text-align:center; padding:0.75rem 0;">
                   <div style="font-size:0.88rem; color:#4b6350; margin-bottom:0.4rem;">কৃষকের সরাসরি মোবাইল নম্বর:</div>
                   <div style="font-size:1.65rem; font-weight:700; color:#042f24; letter-spacing:0.5px; margin-bottom:1rem;">${escapeHtml(post.phone)}</div>
                   <div style="display:flex; gap:0.65rem; justify-content:center;">
                     <a href="tel:${escapeHtml(post.phone.replace(/-/g, ''))}" class="btn-call" style="padding:0.75rem 1.3rem;">
                       ${I.phone('icon-sm')} <span>এখনই কল করুন</span>
                     </a>
                     <button type="button" class="btn-msg" id="copyPhoneBtn" style="padding:0.75rem 1.1rem;">নম্বর কপি করুন</button>
                   </div>
                 </div>`
              : `<div>
                   <div id="chatThreadBox" style="background:#f4f9f4; border:1px solid #dce8d9; border-radius:16px; padding:0.85rem; height:220px; overflow-y:auto; display:flex; flex-direction:column; gap:0.55rem; margin-bottom:0.75rem;">
                     ${thread
                       .map(
                         (m) => `
                       <div style="align-self:${m.sender === 'buyer' ? 'flex-end' : 'flex-start'}; max-width:84%; background:${
                           m.sender === 'buyer' ? '#047857' : '#ffffff'
                         }; color:${m.sender === 'buyer' ? '#ffffff' : '#132a17'}; border:1px solid ${
                           m.sender === 'buyer' ? 'transparent' : '#dce8d9'
                         }; padding:0.55rem 0.8rem; border-radius:14px; font-size:0.85rem;">
                         <div>${escapeHtml(m.text)}</div>
                         <div style="font-size:0.68rem; opacity:0.75; margin-top:0.15rem; text-align:right;">${escapeHtml(m.time)}</div>
                       </div>
                     `
                       )
                       .join('')}
                   </div>

                   <div style="display:flex; flex-wrap:wrap; gap:0.35rem; margin-bottom:0.6rem;">
                     ${['মোট কত কেজি/মণ আছে?', 'পাইকারি দাম কত রাখা যাবে?', 'ডেলিভারি সুবিধা আছে কি?']
                       .map(
                         (tpl) =>
                           `<button type="button" class="pill-btn" data-quick-msg="${escapeHtml(tpl)}" style="font-size:0.74rem; padding:0.25rem 0.65rem;">${escapeHtml(tpl)}</button>`
                       )
                       .join('')}
                   </div>

                   <form id="chatSendForm" style="display:flex; gap:0.5rem;">
                     <input type="text" id="chatMsgInput" class="input-field" placeholder="আপনার মেসেজ লিখুন..." required />
                     <button type="submit" class="btn-gold" style="padding:0.65rem 1rem; font-size:0.86rem;">পাঠান</button>
                   </form>
                 </div>`
          }
        </div>
      </div>
    `;

    modal.classList.add('open');
    document.getElementById('closeContactModalBtn').addEventListener('click', () => {
      modal.classList.remove('open');
    });

    document.getElementById('copyPhoneBtn')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(post.phone);
      showToast(`নম্বর কপি হয়েছে: ${post.phone}`);
    });

    const sendChat = (text) => {
      if (!text) return;
      const list = state.messagesByPost[post.id] || [...thread];
      list.push({ sender: 'buyer', text, time: 'এখনই' });
      list.push({
        sender: 'seller',
        text: `ধন্যবাদ! আপনার বার্তা পেয়েছি। ${post.cropName} সম্পর্কে বিস্তারিত কথা বলতে ${post.phone} নম্বরে কল দিতে পারেন অথবা ঠিকানা দিন।`,
        time: 'এইমাত্র',
      });
      state.messagesByPost[post.id] = list;
      localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(state.messagesByPost));
      openContactModal(post.id, 'message');
    };

    modal.querySelectorAll('[data-quick-msg]').forEach((b) => {
      b.addEventListener('click', () => sendChat(b.getAttribute('data-quick-msg')));
    });

    document.getElementById('chatSendForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = document.getElementById('chatMsgInput').value.trim();
      sendChat(val);
    });
  }

  // -------------------- প্রোফাইল তৈরি / লগইন মডাল --------------------
  function openAuthModal(tab = 'register') {
    state.authTab = tab;
    renderAuthModal();
    document.getElementById('authModal').classList.add('open');
  }

  function closeAuthModal() {
    document.getElementById('authModal').classList.remove('open');
  }

  function renderAuthModal() {
    const modal = document.getElementById('authModal');
    const defaultLoc = Loc.BANGLADESH_LOCATIONS[0];

    modal.innerHTML = `
      <div class="modal-card modal-card-sm">
        <button type="button" class="modal-close" id="closeAuthModalBtn" aria-label="বন্ধ করুন">${I.x('icon')}</button>
        <div style="padding:1.6rem;">
          <div style="display:flex; align-items:center; gap:0.65rem; margin-bottom:1rem;">
            <div class="brand-logo" style="width:40px; height:40px;">${I.sprout('icon')}</div>
            <div>
              <h3 style="margin:0; font-size:1.25rem; font-weight:700; color:#042f24;">কৃষি বাংলা প্রোফাইল</h3>
              <div style="font-size:0.78rem; color:#4b6350;">ফসল বিক্রি ও যোগাযোগের জন্য প্রোফাইল তৈরি বা লগইন করুন</div>
            </div>
          </div>

          <div class="market-tabs" style="width:100%; display:grid; grid-template-columns:1fr 1fr; margin-bottom:1.1rem;">
            <button type="button" class="market-tab ${state.authTab === 'register' ? 'active' : ''}" data-authtab="register" style="justify-content:center; padding:0.55rem;">নতুন প্রোফাইল তৈরি</button>
            <button type="button" class="market-tab ${state.authTab === 'login' ? 'active' : ''}" data-authtab="login" style="justify-content:center; padding:0.55rem;">লগইন করুন</button>
          </div>

          ${
            state.authTab === 'register'
              ? `<form id="registerForm" style="display:flex; flex-direction:column; gap:0.75rem;">
                   <div class="form-group">
                     <label class="form-label">আপনার পূর্ণ নাম *</label>
                     <input type="text" id="regName" class="input-field" placeholder="যেমন: মোঃ আব্দুর রহিম" required />
                   </div>
                   <div class="form-grid">
                     <div class="form-group">
                       <label class="form-label">মোবাইল নম্বর *</label>
                       <input type="tel" id="regPhone" class="input-field" placeholder="017XXXXXXXX" required />
                     </div>
                     <div class="form-group">
                       <label class="form-label">পেশা / ভূমিকা *</label>
                       <select id="regRole" class="select-field">
                         <option value="farmer">কৃষক (বিক্রেতা)</option>
                         <option value="buyer">ক্রেতা / পাইকার</option>
                       </select>
                     </div>
                   </div>
                   <div class="form-grid">
                     <div class="form-group">
                       <label class="form-label">জেলা *</label>
                       <select id="regDistrict" class="select-field">
                         ${Loc.BANGLADESH_LOCATIONS.map(
                           (loc) => `<option value="${escapeHtml(loc.district)}">${escapeHtml(loc.district)}</option>`
                         ).join('')}
                       </select>
                     </div>
                     <div class="form-group">
                       <label class="form-label">উপজেলা *</label>
                       <select id="regUpazila" class="select-field">
                         ${defaultLoc.upazilas.map((u) => `<option value="${escapeHtml(u)}">${escapeHtml(u)}</option>`).join('')}
                       </select>
                     </div>
                   </div>
                   <div class="form-group">
                     <label class="form-label">পাসওয়ার্ড *</label>
                     <input type="password" id="regPass" class="input-field" placeholder="কমপক্ষে ৪ অক্ষর" required />
                   </div>
                   <button type="submit" class="btn-gold" style="justify-content:center; margin-top:0.25rem;">
                     প্রোফাইল তৈরি সম্পন্ন করুন
                   </button>
                 </form>`
              : `<form id="loginForm" style="display:flex; flex-direction:column; gap:0.85rem;">
                   <div class="form-group">
                     <label class="form-label">মোবাইল নম্বর *</label>
                     <input type="tel" id="loginPhone" class="input-field" placeholder="01711-009988" required />
                   </div>
                   <div class="form-group">
                     <label class="form-label">পাসওয়ার্ড *</label>
                     <input type="password" id="loginPass" class="input-field" placeholder="পাসওয়ার্ড দিন" required />
                   </div>
                   <button type="submit" class="btn-gold" style="justify-content:center;">লগইন করুন</button>
                 </form>`
          }

          <div style="margin-top:1.1rem; border-top:1px dashed #dce8d9; padding-top:0.85rem;">
            <div style="font-size:0.78rem; font-weight:700; color:#4b6350; margin-bottom:0.45rem;">তাৎক্ষণিক পরীক্ষা করার জন্য ১-ক্লিক ডেমো প্রোফাইল:</div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.5rem;">
              <button type="button" class="pill-btn" data-demo-idx="0" style="font-size:0.76rem;">কৃষক: করিম মিয়া (বগুড়া)</button>
              <button type="button" class="pill-btn" data-demo-idx="1" style="font-size:0.76rem;">ক্রেতা: তানভীর (ঢাকা)</button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('closeAuthModalBtn').addEventListener('click', closeAuthModal);
    modal.querySelectorAll('[data-authtab]').forEach((b) => {
      b.addEventListener('click', () => {
        state.authTab = b.getAttribute('data-authtab');
        renderAuthModal();
      });
    });

    const regDist = document.getElementById('regDistrict');
    const regUpa = document.getElementById('regUpazila');
    regDist?.addEventListener('change', () => {
      const loc = Loc.getLocationByDistrict(regDist.value);
      regUpa.innerHTML = loc.upazilas.map((u) => `<option value="${escapeHtml(u)}">${escapeHtml(u)}</option>`).join('');
    });

    document.getElementById('registerForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const newUser = {
        name: document.getElementById('regName').value.trim(),
        phone: document.getElementById('regPhone').value.trim(),
        role: document.getElementById('regRole').value,
        district: document.getElementById('regDistrict').value,
        upazila: document.getElementById('regUpazila').value,
        password: document.getElementById('regPass').value,
      };
      state.usersDb.push(newUser);
      localStorage.setItem(STORAGE_KEYS.USERS_DB, JSON.stringify(state.usersDb));
      saveUserSession(newUser);
      closeAuthModal();
      renderNavbar();
      renderMarketplaceSection();
      showToast(`স্বাগতম ${newUser.name}! আপনার প্রোফাইল তৈরি সম্পন্ন হয়েছে`);
    });

    document.getElementById('loginForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const phone = document.getElementById('loginPhone').value.trim();
      const pass = document.getElementById('loginPass').value;
      const found = state.usersDb.find((u) => u.phone === phone && u.password === pass);
      if (!found) {
        showToast('মোবাইল নম্বর বা পাসওয়ার্ড মেলেনি। নিচের ডেমো প্রোফাইল দিয়েও ঢুকতে পারেন।');
        return;
      }
      saveUserSession(found);
      closeAuthModal();
      renderNavbar();
      renderMarketplaceSection();
      showToast(`স্বাগতম ${found.name}! লগইন সফল হয়েছে`);
    });

    modal.querySelectorAll('[data-demo-idx]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = Number(b.getAttribute('data-demo-idx'));
        const user = state.usersDb[idx];
        if (!user) return;
        saveUserSession(user);
        closeAuthModal();
        renderNavbar();
        renderMarketplaceSection();
        showToast(`ডেমো প্রোফাইল "${user.name}" দিয়ে লগইন হয়েছে`);
      });
    });
  }

  // -------------------- ফুটার --------------------
  function renderFooter() {
    const footerEl = document.getElementById('siteFooter');
    footerEl.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <div style="display:flex; align-items:center; gap:0.65rem; margin-bottom:0.75rem;">
              <div class="brand-logo" style="width:40px; height:40px;">${I.sprout('icon')}</div>
              <span style="font-size:1.3rem; font-weight:700; color:#fff;">কৃষি বাংলা</span>
            </div>
            <p style="margin:0; font-size:0.88rem; color:#a7f3d0; max-width:390px;">
              বাংলাদেশের কৃষকদের জন্য আধুনিক চাষাবাদ জ্ঞান, AI ভিত্তিক রোগ নির্ণয় এবং এলাকা-ভিত্তিক সরাসরি বাজার সংযোগ প্ল্যাটফর্ম।
            </p>
          </div>

          <div>
            <h4 style="margin:0 0 0.7rem; color:#fde047; font-size:1rem;">দ্রুত মেনু</h4>
            <div style="display:flex; flex-direction:column; gap:0.4rem; font-size:0.88rem;">
              <a href="#home" style="color:#d1fae5; text-decoration:none;">হোম</a>
              <a href="#crops" style="color:#d1fae5; text-decoration:none;">ফসল ও চাষাবাদ গাইড</a>
              <a href="#scanner" style="color:#d1fae5; text-decoration:none;">রোগ নির্ণয় (AI স্ক্যানার)</a>
              <a href="#marketplace" style="color:#d1fae5; text-decoration:none;">কৃষি মার্কেটপ্লেস</a>
            </div>
          </div>

          <div>
            <h4 style="margin:0 0 0.7rem; color:#fde047; font-size:1rem;">জরুরি কৃষি সহায়তা</h4>
            <p style="margin:0 0 0.35rem; font-size:0.86rem;">কৃষি কল সেন্টার হেল্পলাইন: <strong style="color:#fff;">১৬১২৩</strong></p>
            <p style="margin:0; font-size:0.84rem; color:#a7f3d0;">প্রতিদিন সকাল ৭টা – রাত ১০টা পর্যন্ত কৃষি পরামর্শ সেবা চালু থাকে।</p>
          </div>
        </div>

        <div style="margin-top:2rem; padding-top:1.25rem; border-top:1px solid rgba(167,243,208,0.2); display:flex; flex-wrap:wrap; justify-content:space-between; gap:0.75rem; font-size:0.8rem; color:#a7f3d0;">
          <span>© ২০২৬ কৃষি বাংলা • সবুজ ও সোনালী ফসলের আধুনিক ডিজিটাল প্ল্যাটফর্ম</span>
          <span>বাংলাদেশের সকল কৃষক ও ক্রেতার জন্য নির্মিত</span>
        </div>
      </div>
    `;
  }

  // -------------------- গ্লোবাল ইভেন্ট ও ইনিশিয়ালাইজেশন --------------------
  function initModalsBackdropClose() {
    ['cropModal', 'authModal', 'cameraModal', 'contactModal'].forEach((id) => {
      const el = document.getElementById(id);
      el?.addEventListener('click', (e) => {
        if (e.target === el) {
          if (id === 'cropModal') closeCropModal();
          else if (id === 'cameraModal') closeCameraModal();
          else el.classList.remove('open');
        }
      });
    });

    document.addEventListener('click', () => {
      if (state.profileMenuOpen) {
        state.profileMenuOpen = false;
        renderNavbar();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeCropModal();
        closeCameraModal();
        closeAuthModal();
        document.getElementById('contactModal')?.classList.remove('open');
      }
    });
  }

  function initScrollSpy() {
    const sections = ['home', 'crops', 'scanner', 'marketplace'];
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && state.activeSection !== entry.target.id) {
            state.activeSection = entry.target.id;
            renderNavbar();
          }
        });
      },
      { threshold: 0.32 }
    );
    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }

  function init() {
    renderNavbar();
    renderHero();
    renderCropsSection();
    renderScannerSection();
    renderMarketplaceSection();
    renderFooter();
    initModalsBackdropClose();
    initScrollSpy();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
