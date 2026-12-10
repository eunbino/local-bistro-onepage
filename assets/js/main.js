/* =========================================================
   온기 키친 — main.js
   Vanilla JavaScript (ES2019+, no build step, no dependencies).
   Modules
   1. Theme (light / dark, remembered)
   2. Header state + mobile navigation
   3. Scroll spy + reveal on scroll
   4. Menu tabs (with keyboard support)
   5. Live open / closed status
   6. Copy to clipboard helper
   7. Reservation form validation + summary
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Theme ---------------------------------- */
  var STORAGE_KEY = 'onggi-theme';
  var themeToggle = document.getElementById('themeToggle');

  function readStoredTheme() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (err) { return null; }
  }
  function storeTheme(value) {
    try { localStorage.setItem(STORAGE_KEY, value); } catch (err) { /* private mode */ }
  }
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeToggle) {
      var isDark = theme === 'dark';
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute('aria-label', isDark ? '라이트 모드로 전환' : '다크 모드로 전환');
    }
  }

  var stored = readStoredTheme();
  var systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(stored || (systemDark ? 'dark' : 'light'));

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      storeTheme(next);
    });
  }
  // Follow the OS only while the visitor has not chosen a theme.
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (event) {
    if (!readStoredTheme()) applyTheme(event.matches ? 'dark' : 'light');
  });

  /* ---------- 2. Header state + mobile nav -------------- */
  var header = document.getElementById('siteHeader');
  var navToggle = document.getElementById('navToggle');
  var nav = document.getElementById('primaryNav');

  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle('is-stuck', window.scrollY > 8);
  }
  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  function setNav(open) {
    document.body.classList.toggle('nav-open', open);
    if (navToggle) {
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    }
  }

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      setNav(!document.body.classList.contains('nav-open'));
    });
  }
  if (nav) {
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setNav(false);
    });
  }
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && document.body.classList.contains('nav-open')) {
      setNav(false);
      if (navToggle) navToggle.focus();
    }
  });
  document.addEventListener('click', function (event) {
    if (!document.body.classList.contains('nav-open')) return;
    if (event.target.closest('#primaryNav') || event.target.closest('#navToggle')) return;
    setNav(false);
  });

  /* ---------- 3. Scroll spy + reveal -------------------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__link'));
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute('href');
      return id && id.length > 1 ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (section) { spy.observe(section); });
  }

  var revealTargets = document.querySelectorAll('.reveal');
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    var revealer = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealTargets.forEach(function (el) { revealer.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- 4. Menu tabs ------------------------------ */
  var tabList = document.querySelector('.tabs');
  var tabs = tabList ? Array.prototype.slice.call(tabList.querySelectorAll('.tab')) : [];

  function activateTab(tab) {
    tabs.forEach(function (item) {
      var selected = item === tab;
      item.classList.toggle('is-active', selected);
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      var panel = document.getElementById(item.getAttribute('aria-controls'));
      if (panel) {
        panel.classList.toggle('is-active', selected);
        panel.hidden = !selected;
      }
    });
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () { activateTab(tab); });
    tab.addEventListener('keydown', function (event) {
      var next = null;
      if (event.key === 'ArrowRight') next = tabs[(index + 1) % tabs.length];
      if (event.key === 'ArrowLeft') next = tabs[(index - 1 + tabs.length) % tabs.length];
      if (event.key === 'Home') next = tabs[0];
      if (event.key === 'End') next = tabs[tabs.length - 1];
      if (!next) return;
      event.preventDefault();
      activateTab(next);
      next.focus();
    });
  });

  /* ---------- 5. Live open / closed status -------------- */
  // Opening hours mirrored from the visit section:
  // Tue–Sun 11:30–22:00, break 15:00–17:00, closed Mondays.
  var HOURS = { open: 11 * 60 + 30, close: 22 * 60, breakStart: 15 * 60, breakEnd: 17 * 60 };
  var statusEl = document.getElementById('openStatus');
  var statusText = document.getElementById('openStatusText');

  function minutesOfDay(date) { return date.getHours() * 60 + date.getMinutes(); }

  function computeStatus(now) {
    var day = now.getDay();            // 0 = Sunday … 6 = Saturday
    var minutes = minutesOfDay(now);
    if (day === 1) return { state: 'closed', label: '오늘 휴무 (월요일)' };
    if (minutes < HOURS.open) return { state: 'closed', label: '영업 준비 중 · 11:30 오픈' };
    if (minutes >= HOURS.close) return { state: 'closed', label: '영업 종료 · 내일 11:30 오픈' };
    if (minutes >= HOURS.breakStart && minutes < HOURS.breakEnd) {
      return { state: 'break', label: '브레이크 타임 · 17:00 재개' };
    }
    return { state: 'open', label: '영업 중 · 22:00까지' };
  }

  function renderStatus() {
    if (!statusEl || !statusText) return;
    var status = computeStatus(new Date());
    statusEl.setAttribute('data-state', status.state);
    statusText.textContent = status.label;
  }
  renderStatus();
  window.setInterval(renderStatus, 60 * 1000);

  /* ---------- 6. Copy helper ---------------------------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy') ? resolve() : reject(new Error('copy failed'));
      } catch (err) {
        reject(err);
      } finally {
        document.body.removeChild(area);
      }
    });
  }

  function flashLabel(button, label) {
    var original = button.textContent;
    button.textContent = label;
    window.setTimeout(function () { button.textContent = original; }, 1600);
  }

  var copyAddressBtn = document.getElementById('copyAddress');
  if (copyAddressBtn) {
    copyAddressBtn.addEventListener('click', function () {
      copyText(copyAddressBtn.dataset.address || '')
        .then(function () { flashLabel(copyAddressBtn, '복사되었습니다'); })
        .catch(function () { flashLabel(copyAddressBtn, '복사 실패'); });
    });
  }

  /* ---------- 7. Reservation form ----------------------- */
  var form = document.getElementById('reserveForm');
  if (!form) return;

  var nameInput = document.getElementById('name');
  var phoneInput = document.getElementById('phone');
  var dateInput = document.getElementById('date');
  var timeInput = document.getElementById('time');
  var partyInput = document.getElementById('party');
  var memoInput = document.getElementById('memo');
  var agreeInput = document.getElementById('agree');
  var memoCount = document.getElementById('memoCount');
  var resultBox = document.getElementById('formResult');
  var resultPre = document.getElementById('resultText');
  var copyResultBtn = document.getElementById('copyResult');
  var editResultBtn = document.getElementById('editResult');

  // Date picker: today onward, 90 days ahead. Mondays stay disabled (weekly closing day).
  var today = new Date();
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var toISODate = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  if (dateInput) {
    dateInput.min = toISODate(today);
    var limit = new Date(today.getTime());
    limit.setDate(limit.getDate() + 90);
    dateInput.max = toISODate(limit);
  }

  function setError(input, message) {
    var errorEl = document.getElementById(input.id + 'Error');
    if (errorEl) errorEl.textContent = message || '';
    if (message) {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }
    return !message;
  }

  function validateName() {
    var value = nameInput.value.trim();
    if (!value) return setError(nameInput, '성함을 입력해 주세요.');
    if (value.length < 2) return setError(nameInput, '두 글자 이상 입력해 주세요.');
    return setError(nameInput, '');
  }

  function validatePhone() {
    var digits = phoneInput.value.replace(/[^0-9]/g, '');
    if (!digits) return setError(phoneInput, '연락처를 입력해 주세요.');
    if (!/^0\d{8,10}$/.test(digits)) return setError(phoneInput, '010-1234-5678 형식으로 입력해 주세요.');
    return setError(phoneInput, '');
  }

  function validateDate() {
    var value = dateInput.value;
    if (!value) return setError(dateInput, '방문 날짜를 선택해 주세요.');
    var picked = new Date(value + 'T00:00:00');
    var startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (picked < startOfToday) return setError(dateInput, '지난 날짜는 선택할 수 없습니다.');
    if (picked.getDay() === 1) return setError(dateInput, '월요일은 정기 휴무입니다. 다른 날짜를 선택해 주세요.');
    return setError(dateInput, '');
  }

  function validateTime() {
    if (!timeInput.value) return setError(timeInput, '시간을 선택해 주세요.');
    return setError(timeInput, '');
  }

  function validateParty() {
    if (!partyInput.value) return setError(partyInput, '인원을 선택해 주세요.');
    return setError(partyInput, '');
  }

  function validateAgree() {
    var errorEl = document.getElementById('agreeError');
    if (!agreeInput.checked) {
      if (errorEl) errorEl.textContent = '개인정보 수집·이용에 동의해 주세요.';
      return false;
    }
    if (errorEl) errorEl.textContent = '';
    return true;
  }

  nameInput.addEventListener('blur', validateName);
  phoneInput.addEventListener('blur', validatePhone);
  dateInput.addEventListener('change', validateDate);
  timeInput.addEventListener('change', validateTime);
  partyInput.addEventListener('change', validateParty);
  agreeInput.addEventListener('change', validateAgree);

  if (memoInput && memoCount) {
    memoInput.addEventListener('input', function () {
      memoCount.textContent = String(memoInput.value.length);
    });
  }

  function formatPhone(value) {
    var digits = value.replace(/[^0-9]/g, '');
    if (digits.length === 11) return digits.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3');
    if (digits.length === 10) return digits.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
    return value.trim();
  }

  function buildSummary() {
    var dateLabel = dateInput.value.replace(/-/g, '.');
    var party = partyInput.value;
    var lines = [
      '[온기 키친 예약 문의]',
      '· 성함: ' + nameInput.value.trim() + ' / ' + formatPhone(phoneInput.value),
      '· 일시: ' + dateLabel + ' ' + timeInput.value,
      '· 인원: ' + party
    ];
    if (memoInput && memoInput.value.trim()) {
      lines.push('· 요청: ' + memoInput.value.trim());
    }
    lines.push('', '(이 문의는 사이트 데모에서 생성된 내용입니다.)');
    return lines.join('\n');
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var checks = [validateName(), validatePhone(), validateDate(), validateTime(), validateParty(), validateAgree()];
    if (checks.indexOf(false) !== -1) {
      var firstInvalid = form.querySelector('[aria-invalid="true"]') || (!agreeInput.checked ? agreeInput : null);
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    resultPre.textContent = buildSummary();
    resultBox.hidden = false;
    resultBox.focus();
  });

  if (copyResultBtn) {
    copyResultBtn.addEventListener('click', function () {
      copyText(resultPre.textContent || '')
        .then(function () { flashLabel(copyResultBtn, '복사되었습니다'); })
        .catch(function () { flashLabel(copyResultBtn, '복사 실패'); });
    });
  }

  if (editResultBtn) {
    editResultBtn.addEventListener('click', function () {
      resultBox.hidden = true;
      nameInput.focus();
    });
  }

  document.getElementById('year').textContent = String(new Date().getFullYear());
})();
