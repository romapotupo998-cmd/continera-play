
/* Continera Play — web shell. Original home screen, icons, wallpaper and dock are preserved. */
const appNames = {
  maps: 'Карти', music: 'Музика', phone: 'Телефон', messages: 'Повідомлення',
  calendar: 'Календар', weather: 'Погода', spotify: 'Spotify', youtube: 'YouTube',
  'youtube-music': 'YouTube Music', player: 'Плеєр', chrome: 'Chrome', settings: 'Налаштування'
};
const disabledApps = new Set(['music', 'phone', 'messages']);
const appArea = document.querySelector('.app-area');
const appScreen = document.getElementById('app-screen');
const appTitle = document.getElementById('app-screen-title');
const appContent = document.getElementById('app-screen-content');
const layoutButton = document.querySelector('.layout-button');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const localLoad = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } };
const localSave = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const openExternal = url => window.open(url, '_blank', 'noopener,noreferrer');
const shell = (className, body) => `<section class="cp-app ${className}">${body}</section>`;

function renderApp(id) {
  if (id === 'settings') return shell('cp-settings', renderSettings());
  if (disabledApps.has(id)) {
    const reason = id === 'settings' ? 'Цей розділ буде реалізовано пізніше.' : 'Цей додаток у Continera Play не працюватиме.';
    return shell('cp-disabled', `<div class="cp-disabled-icon">${id === 'settings' ? '⚙' : '—'}</div><h2>${esc(appNames[id])}</h2><p>${reason}</p><span class="cp-disabled-tag">НЕДОСТУПНО</span>`);
  }
  switch (id) {
    case 'maps': return shell('cp-maps', `
      <div class="maps-topbar"><div class="maps-brand"><span class="maps-pin">●</span><strong>Google Maps</strong></div><form id="map-search" class="maps-search"><span>⌕</span><input name="place" placeholder="Пошук у Google Maps" autocomplete="off" required><button aria-label="Шукати">⌕</button></form><button class="maps-account" title="Обліковий запис">●</button></div>
      <div class="maps-body"><aside class="maps-sidebar"><div class="maps-shortcuts"><button data-map-query="restaurants near me"><b>♧</b>Ресторани</button><button data-map-query="gas stations near me"><b>⛽</b>АЗС</button><button data-map-query="parking near me"><b>P</b>Паркування</button><button data-map-query="coffee near me"><b>☕</b>Кав'ярні</button></div><div class="maps-hint">Шукай місця, адреси та маршрути. Натисни на поле пошуку, щоб почати.</div><a class="maps-open" href="https://maps.google.com/" target="_blank" rel="noopener">Відкрити Google Maps ↗</a></aside><div class="maps-view"><iframe id="maps-frame" title="Google Maps" src="https://www.google.com/maps?output=embed" loading="lazy" allowfullscreen></iframe><div class="maps-float"><button id="maps-locate" title="Моє місцезнаходження">◎</button><button id="maps-zoom" title="Відкрити на весь екран">⛶</button></div></div></div>`);
    case 'calendar': return shell('cp-calendar', `
      <div class="gcal-top"><div class="gcal-brand"><span class="gcal-logo"><i></i><b>31</b></span><strong>Календар</strong></div><button class="gcal-today" id="cal-today">Сьогодні</button><button class="gcal-arrow" id="cal-prev">‹</button><button class="gcal-arrow" id="cal-next">›</button><h2 id="cal-month-label"></h2><span class="gcal-spacer"></span><button class="gcal-open" id="gcal-open">Відкрити Google Calendar ↗</button></div>
      <div class="gcal-toolbar"><span>Місяць</span><span class="gcal-account">●</span></div><div class="gcal-grid-wrap"><div class="gcal-weekdays"><span>Нд</span><span>Пн</span><span>Вт</span><span>Ср</span><span>Чт</span><span>Пт</span><span>Сб</span></div><div id="gcal-grid" class="gcal-grid"></div></div>
      <div class="gcal-add-row"><form id="event-form"><input name="title" placeholder="Назва події" required><input name="date" type="date" required><input name="time" type="time"><button class="gcal-create">Створити подію</button></form></div><div id="gcal-event-list" class="gcal-event-list"></div>`);
    case 'weather': return shell('cp-weather', `
      <div class="ios-weather-head"><div><div class="ios-location" id="weather-place">Погода</div><div class="ios-temp" id="weather-temp">--°</div><div class="ios-condition" id="weather-condition">Завантаження погоди…</div><div class="ios-hi-lo" id="weather-hi-lo">Макс.: --°  Мін.: --°</div></div><div class="ios-weather-symbol" id="weather-symbol">☀</div></div>
      <form id="weather-form" class="ios-weather-search"><span>⌕</span><input name="city" value="Warsaw" placeholder="Пошук міста" required><button>Показати</button></form>
      <div id="weather-result"><div class="ios-weather-card"><div class="ios-card-title">ПОГОДИННИЙ ПРОГНОЗ</div><div class="ios-hourly" id="weather-hourly"><span>Завантаження…</span></div></div><div class="ios-weather-card"><div class="ios-card-title">ПРОГНОЗ НА 7 ДНІВ</div><div id="weather-daily"></div></div><div class="ios-weather-details" id="weather-details"></div></div><div class="ios-weather-credit">Дані прогнозу: Open-Meteo</div>`);
    case 'spotify': return shell('cp-spotify', `
      <div class="spotify-layout"><aside class="spotify-side"><div class="spotify-logo">Spotify</div><button class="sp-nav active" data-sp-view="home">⌂ <span>Головна</span></button><button class="sp-nav" data-sp-view="search">⌕ <span>Пошук</span></button><div class="sp-library-title">Твоя медіатека</div><div class="sp-library-card"><b>♫</b><span>Створи власну бібліотеку</span><small>Плейлисти та улюблені треки</small></div><a href="https://open.spotify.com/" target="_blank" rel="noopener" class="sp-external">Відкрити Spotify ↗</a></aside><main class="spotify-main"><header class="sp-top"><div><button class="sp-round">‹</button><button class="sp-round">›</button></div><button class="sp-premium" id="sp-login">Увійти в Spotify ↗</button></header><div id="sp-view"><h1>Гарного прослуховування</h1><form id="spotify-search" class="sp-search"><span>⌕</span><input name="q" placeholder="Що бажаєш послухати?" required><button>Пошук</button></form><div class="sp-categories"><button data-sp-query="Популярні треки">Популярне</button><button data-sp-query="Нові релізи">Нові релізи</button><button data-sp-query="Плейлисти">Плейлисти</button></div><div class="sp-note">Підключи офіційний Spotify-плеєр: встав посилання на трек, альбом або плейлист.</div><form id="spotify-embed-form" class="sp-embed-form"><input name="url" placeholder="Посилання Spotify (open.spotify.com/...)" required><button>Відкрити плеєр</button></form><div id="spotify-embed" class="sp-embed"></div></div></main></div>`);
    case 'youtube': return shell('cp-youtube', `
      <div class="yt-layout"><aside class="yt-side"><button class="yt-side-item active">⌂ <span>Головна</span></button><button class="yt-side-item" data-yt-query="shorts">▣ <span>Shorts</span></button><button class="yt-side-item" data-yt-query="subscriptions">▤ <span>Підписки</span></button><hr><button class="yt-side-item" data-yt-query="history">◷ <span>Історія</span></button><button class="yt-side-item" data-yt-query="music">♫ <span>Музика</span></button><a class="yt-side-link" href="https://www.youtube.com/" target="_blank" rel="noopener">YouTube ↗</a></aside><main class="yt-main"><header class="yt-top"><div class="yt-brand"><span class="yt-play">▶</span><b>YouTube</b><sup>PL</sup></div><form id="youtube-search" class="yt-search"><input name="q" placeholder="Пошук" required><button>⌕</button></form><button class="yt-signin" id="yt-open">Увійти ↗</button></header><div class="yt-chips"><button class="selected">Усі</button><button data-yt-query="music">Музика</button><button data-yt-query="gaming">Ігри</button><button data-yt-query="trucks">Вантажівки</button><button data-yt-query="news">Новини</button><button data-yt-query="live">Трансляції</button></div><div class="yt-content"><div class="yt-welcome"><div class="yt-welcome-logo">▶</div><h2>YouTube</h2><p>Шукай відео та відкривай їх на YouTube. Відтворення вбудованого відео доступне за прямим посиланням.</p><form id="youtube-video-form"><input name="url" placeholder="Посилання на відео YouTube"><button>Відкрити відео</button></form></div><div id="youtube-player" class="yt-player"></div></div></main></div>`);
    case 'youtube-music': return shell('cp-ytmusic', `
      <div class="ytm-layout"><aside class="ytm-side"><div class="ytm-brand"><span>♫</span> YouTube Music</div><button class="ytm-nav active">⌂ <span>Головна</span></button><button class="ytm-nav" data-ytm-query="explore">⌕ <span>Огляд</span></button><button class="ytm-nav" data-ytm-query="library">▤ <span>Медіатека</span></button><a href="https://music.youtube.com/" target="_blank" rel="noopener">Відкрити YouTube Music ↗</a></aside><main class="ytm-main"><header class="ytm-top"><form id="ytmusic-search"><span>⌕</span><input name="q" placeholder="Пошук пісень, альбомів, виконавців" required><button>Пошук</button></form><button id="ytm-open">Увійти ↗</button></header><div class="ytm-content"><h1>Музика для тебе</h1><div class="ytm-tabs"><button class="active">Для тебе</button><button data-ytm-query="new releases">Новинки</button><button data-ytm-query="charts">Чарти</button><button data-ytm-query="moods">Настрій і жанри</button></div><div class="ytm-feature"><div class="ytm-feature-art">♫</div><div><small>YOUTUBE MUSIC</small><h2>Слухай улюблену музику</h2><p>Знайди трек або відкрий офіційний сервіс.</p><button id="ytm-start">Відкрити сервіс ↗</button></div></div><div id="ytm-results" class="ytm-results"></div></div></main></div>`);
    case 'player': return shell('cp-player', `
      <div class="player-top"><div><div class="player-eyebrow">CONTINERA AUDIO</div><h2>Моя музика</h2><p>Локальна медіатека з послідовним відтворенням треків.</p></div><label class="player-add">＋ Додати музику<input id="player-files" type="file" accept="audio/*" multiple></label></div>
      <div class="player-body"><div class="player-art-wrap"><div class="player-art" id="player-art">♫</div><div class="player-current"><small>ЗАРАЗ ВІДТВОРЮЄТЬСЯ</small><h2 id="player-name">Нічого не відтворюється</h2><p id="player-subtitle">Додай аудіофайли до своєї медіатеки</p></div><div class="player-progress"><span id="player-current-time">0:00</span><input id="player-seek" type="range" min="0" max="1000" value="0"><span id="player-duration">0:00</span></div><div class="player-controls"><button id="player-prev" title="Попередній трек">⏮</button><button id="player-play" class="player-play" title="Відтворити">▶</button><button id="player-next" title="Наступний трек">⏭</button></div><audio id="player-audio" preload="metadata"></audio></div><div class="player-queue"><div class="player-queue-head"><h3>Черга відтворення</h3><span id="player-count">0 треків</span></div><div id="player-list" class="player-list"><div class="player-empty">Тут з'являться додані аудіофайли.</div></div></div></div>`);
    case 'chrome': return shell('cp-chrome', `
      <div class="chrome-window"><div class="chrome-tabs"><div class="chrome-tab active"><span class="chrome-tab-icon">🌐</span><span id="chrome-tab-title">Нова вкладка</span><button id="chrome-tab-close">×</button></div><button class="chrome-new-tab" id="chrome-new-tab">＋</button></div><div class="chrome-toolbar"><button id="chrome-back" title="Назад">‹</button><button id="chrome-forward" title="Уперед">›</button><button id="chrome-reload" title="Оновити">↻</button><form id="chrome-address-form"><span>ⓘ</span><input id="chrome-address" name="address" placeholder="Пошук у Google або введіть URL" autocomplete="off"><button>Перейти</button></form><button id="chrome-menu">⋮</button></div><div class="chrome-bookmarks"><button data-chrome-url="https://www.google.com/">Google</button><button data-chrome-url="https://www.youtube.com/">YouTube</button><button data-chrome-url="https://maps.google.com/">Maps</button><button data-chrome-url="https://calendar.google.com/">Calendar</button></div><div class="chrome-page" id="chrome-page"><div class="chrome-newtab-content"><div class="chrome-big-logo">G</div><form id="chrome-home-search"><input name="q" placeholder="Пошук Google або введіть URL" required><button>⌕</button></form><div class="chrome-shortcuts"><button data-chrome-url="https://www.google.com/">Google</button><button data-chrome-url="https://www.youtube.com/">YouTube</button><button data-chrome-url="https://maps.google.com/">Maps</button></div><p>Деякі сайти забороняють показ у вбудованому вікні. Для них доступне відкриття в окремій вкладці браузера.</p></div></div></div>`);
    default: return shell('cp-disabled', `<h2>${esc(appNames[id] || 'Програма')}</h2><p>Розділ недоступний.</p>`);
  }
}

const defaultSettings = { theme: 'dark', timezone: 'local', widgets: { navigation: true, music: true, weather: true } };
function getSettings() { const saved = localLoad('cp-settings', {}); return { ...defaultSettings, ...saved, widgets: { ...defaultSettings.widgets, ...(saved.widgets || {}) } }; }
function renderSettings() {
  const s = getSettings();
  return `<div class="settings-layout"><nav class="settings-nav"><button class="settings-nav-item active" data-settings-page="main">⚙ <span>Налаштування</span></button></nav><div class="settings-main" id="settings-main"><div class="settings-heading"><small>CONTINERA PLAY</small><h2>Налаштування</h2><p>Персоналізуй свій простір.</p></div><div class="settings-group"><button class="settings-row" data-settings-page="appearance"><span class="settings-row-icon">◐</span><span><b>Вигляд</b><small>Колір і шпалери</small></span><strong>›</strong></button><button class="settings-row" data-settings-page="datetime"><span class="settings-row-icon">◷</span><span><b>Дата й час</b><small>Часовий пояс і формат часу</small></span><strong>›</strong></button><button class="settings-row" data-settings-page="widgets"><span class="settings-row-icon">▦</span><span><b>Віджети</b><small>Керування панеллю віджетів</small></span><strong>›</strong></button></div><div class="settings-footnote">Continera Play · Персоналізація</div></div></div>`;
}
function settingsPage(page) {
  const s=getSettings();
  if(page==='appearance') return `<button class="settings-back" data-settings-page="main">‹ Налаштування</button><div class="settings-heading"><small>ПЕРСОНАЛІЗАЦІЯ</small><h2>Вигляд</h2><p>Налаштуй зовнішній вигляд Continera Play.</p></div><div class="settings-group"><div class="settings-row static"><span class="settings-row-icon">◐</span><span><b>Колір Continera Play</b><small>Світлий або темний режим</small></span></div><div class="settings-choice"><button data-theme="light" class="${s.theme==='light'?'selected':''}"><span class="theme-preview light-preview">☀</span><b>Світлий</b></button><button data-theme="dark" class="${s.theme==='dark'?'selected':''}"><span class="theme-preview dark-preview">☾</span><b>Темний</b></button></div><div class="settings-row static"><span class="settings-row-icon">▧</span><span><b>Шпалери</b><small>Встанови власне зображення</small></span></div><div class="wallpaper-settings"><div class="wallpaper-preview" id="settings-wallpaper-preview"></div><label class="settings-action">Вибрати зображення<input type="file" id="wallpaper-file" accept="image/*"></label><button class="settings-secondary" id="wallpaper-reset">Відновити стандартні шпалери</button></div><button class="settings-row" id="fullscreen-toggle" type="button" aria-pressed="false"><span class="settings-row-icon">⛶</span><span><b>Повноекранний режим</b><small id="fullscreen-status">Вимкнено</small></span><strong id="fullscreen-state">›</strong></button></div>`;
  if(page==='datetime') {
    const zones = typeof Intl.supportedValuesOf==='function' ? Intl.supportedValuesOf('timeZone') : ['Europe/Warsaw','Europe/Kyiv','Europe/London','America/New_York','Asia/Tokyo'];
    const options = ['local',...zones].map(z=>`<option value="${esc(z)}" ${s.timezone===z?'selected':''}>${z==='local'?'Автоматично (часовий пояс пристрою)':z}</option>`).join('');
    return `<button class="settings-back" data-settings-page="main">‹ Налаштування</button><div class="settings-heading"><small>СИСТЕМА</small><h2>Дата й час</h2><p>Вибери часовий пояс для годинника Continera Play.</p></div><div class="settings-group"><label class="settings-field"><span><b>Часовий пояс</b><small>Використовується для годинника на бічній панелі.</small></span><select id="timezone-select">${options}</select></label><div class="settings-time-preview">Поточний час: <strong id="settings-time-preview">--:--</strong></div></div>`;
  }
  if(page==='widgets') return `<button class="settings-back" data-settings-page="main">‹ Налаштування</button><div class="settings-heading"><small>ГОЛОВНИЙ ЕКРАН</small><h2>Віджети</h2><p>Обери, які картки показувати на панелі віджетів.</p></div><div class="settings-group">${[['navigation','Навігація','Швидкий доступ до карт'],['music','Музика','Керування музикою'],['weather','Погода','Поточна погода']].map(([id,name,desc])=>`<label class="settings-toggle-row"><span><b>${name}</b><small>${desc}</small></span><input type="checkbox" data-widget-toggle="${id}" ${s.widgets[id]?'checked':''}><i></i></label>`).join('')}</div><p class="settings-note">Щоб відкрити панель віджетів, натисни кнопку <b>layout-panel-left</b> на головному екрані. Натисни її ще раз, щоб повернутися до програм.</p>`;
  return renderSettings();
}
function saveSettings(s) { localSave('cp-settings',s); applySettings(); }
function applySettings() {
  const s=getSettings(); document.documentElement.dataset.theme=s.theme;
  const wall=document.querySelector('.wallpaper'); if(wall){ const custom=localLoad('cp-wallpaper',''); wall.src=custom||'img/wallpapers/volvo_fh16.jpg'; }
  updateClock();
}
function initSettings() {
  const layout = appContent.querySelector('.settings-layout');
  if (!layout) return;
  const root = layout.querySelector('.settings-main');
  if (!root || layout.dataset.settingsBound === 'true') return;
  layout.dataset.settingsBound = 'true';

  const showPage = page => {
    root.innerHTML = page === 'main'
      ? `<div class="settings-heading"><small>CONTINERA PLAY</small><h2>Налаштування</h2><p>Персоналізуй свій простір.</p></div><div class="settings-group"><button class="settings-row" data-settings-page="appearance"><span class="settings-row-icon">◐</span><span><b>Вигляд</b><small>Колір і шпалери</small></span><strong>›</strong></button><button class="settings-row" data-settings-page="datetime"><span class="settings-row-icon">◷</span><span><b>Дата й час</b><small>Часовий пояс і формат часу</small></span><strong>›</strong></button><button class="settings-row" data-settings-page="widgets"><span class="settings-row-icon">▦</span><span><b>Віджети</b><small>Керування панеллю віджетів</small></span><strong>›</strong></button></div><div class="settings-footnote">Continera Play · Персоналізація</div>`
      : settingsPage(page);

    layout.querySelectorAll('[data-settings-page="main"]').forEach(el => {
      el.classList.toggle('active', page === 'main');
    });

    if (page === 'appearance') {
      const preview = root.querySelector('#settings-wallpaper-preview');
      if (preview) {
        const wall = localLoad('cp-wallpaper', '');
        preview.style.backgroundImage = `url("${wall || 'img/wallpapers/volvo_fh16.jpg'}")`;
      }

      updateFullscreenSettingsUI();
    }
    if (page === 'datetime') {
      const preview = root.querySelector('#settings-time-preview');
      if (preview) preview.textContent = formatClock(new Date());
    }
  };

  layout.addEventListener('click', e => {
    const fullscreenButton = e.target.closest('#fullscreen-toggle');
    if (fullscreenButton && layout.contains(fullscreenButton)) {
      e.preventDefault();
      e.stopPropagation();
      toggleContineraFullscreen();
      return;
    }

    const nav = e.target.closest('[data-settings-page]');
    if (nav && layout.contains(nav)) {
      e.preventDefault();
      e.stopPropagation();
      showPage(nav.dataset.settingsPage);
      return;
    }

    const theme = e.target.closest('[data-theme]');
    if (theme && layout.contains(theme)) {
      const s = getSettings();
      s.theme = theme.dataset.theme;
      saveSettings(s);
      showPage('appearance');
      return;
    }

    if (e.target.closest('#wallpaper-reset')) {
      localStorage.removeItem('cp-wallpaper');
      applySettings();
      showPage('appearance');
    }
  });

  layout.addEventListener('change', e => {
    if (e.target.id === 'timezone-select') {
      const s = getSettings();
      s.timezone = e.target.value;
      saveSettings(s);
      const preview = root.querySelector('#settings-time-preview');
      if (preview) preview.textContent = formatClock(new Date());
    }

    if (e.target.matches('[data-widget-toggle]')) {
      const s = getSettings();
      s.widgets[e.target.dataset.widgetToggle] = e.target.checked;
      saveSettings(s);
    }

    if (e.target.id === 'wallpaper-file' && e.target.files?.[0]) {
      const file = e.target.files[0];
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          localStorage.setItem('cp-wallpaper', reader.result);
          applySettings();
          const preview = root.querySelector('#settings-wallpaper-preview');
          if (preview) preview.style.backgroundImage = `url("${reader.result}")`;
        } catch {
          alert('Зображення завелике. Спробуй вибрати файл меншого розміру.');
        }
      };
      reader.readAsDataURL(file);
    }
  });

  showPage('main');
}
function formatClock(date) { const s=getSettings(); const opts={hour:'2-digit',minute:'2-digit'}; if(s.timezone!=='local')opts.timeZone=s.timezone; try{return new Intl.DateTimeFormat('uk-UA',opts).format(date);}catch{return new Intl.DateTimeFormat('uk-UA',{hour:'2-digit',minute:'2-digit'}).format(date);} }
function renderWidgets() {
  const s = getSettings();
  const cards = [];

  if (s.widgets.navigation) {
    cards.push(`
      <section class="widget-card widget-navigation">
        <span class="widget-kicker">НАВІГАЦІЯ</span>
        <div class="widget-map" id="widget-map">
          <div class="widget-map-placeholder">
            <span>⌖</span>
            <b>Завантаження карти...</b>
          </div>
        </div>
      </section>
    `);
  }

  if (s.widgets.music) {
    cards.push(`
      <section class="widget-card widget-music">
        <span class="widget-kicker">МУЗИКА</span>
        <div class="widget-music-content">
          <div class="widget-cover" id="widget-cover">♫</div>
          <div class="widget-track">
            <b id="widget-track-title">Нічого не відтворюється</b>
            <small id="widget-track-artist">Continera Player</small>
          </div>
        </div>
        <div class="widget-controls">
          <button id="widget-prev">⏮</button>
          <button id="widget-play">▶</button>
          <button id="widget-next">⏭</button>
        </div>
      </section>
    `);
  }

  if (s.widgets.weather) {
    cards.push(`
      <section class="widget-card widget-weather">
        <span class="widget-kicker">ПОГОДА</span>
        <div class="widget-weather-content">
          <span id="widget-weather-icon">☀</span>
          <b id="widget-temperature">--°</b>
        </div>
        <p id="widget-weather-description">Завантаження погоди...</p>
        <small id="widget-weather-city">Warsaw</small>
      </section>
    `);
  }

  return `<div class="widgets-panel">${cards.join('')}</div>`;
}

/* Continera Play — transitions between apps and home */
let screenAnimation = null;
let screenTransitionToken = 0;

function cancelScreenAnimation() {
  screenTransitionToken++;

  if (screenAnimation) {
    screenAnimation.cancel();
    screenAnimation = null;
  }
}

function showApp(id) {
  if (!appNames[id]) return;

  cancelScreenAnimation();

  appTitle.textContent = appNames[id];
  appContent.innerHTML = renderApp(id);

  appArea.hidden = true;
  appScreen.hidden = false;

  document.title = `${appNames[id]} — Continera Play`;

  initializeApp(id);
}

function showHome() {
  if (appScreen.hidden) {
    appArea.hidden = false;
    document.title = 'Continera Play';
    return;
  }

  cancelScreenAnimation();

  const token = screenTransitionToken;
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion || typeof appScreen.animate !== 'function') {
    appScreen.hidden = true;
    appArea.hidden = false;
    document.title = 'Continera Play';
    return;
  }

  const animation = appScreen.animate(
    [
      {
        opacity: 1,
        transform: 'translateY(0) scale(1)'
      },
      {
        opacity: 0,
        transform: 'translateY(12px) scale(0.975)'
      }
    ],
    {
      duration: 260,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      fill: 'forwards'
    }
  );

  screenAnimation = animation;

  animation.finished.then(() => {
    if (token !== screenTransitionToken) return;

    appScreen.hidden = true;
    appArea.hidden = false;
    document.title = 'Continera Play';

    animation.cancel();
    screenAnimation = null;
  }).catch(() => {});
}

function navigateFromHash() {
  const id = location.hash.slice(1);

  if (appNames[id]) {
    showApp(id);
  } else {
    showHome();
  }
}

document.addEventListener('click', e => {
  const link = e.target.closest('a[href^="#"]'); if (!link) return;
  const id = link.getAttribute('href').slice(1); if (!appNames[id]) return;
  e.preventDefault(); if (location.hash !== `#${id}`) location.hash = id; else showApp(id);
});
let widgetsVisible=false;
layoutButton.addEventListener('click', () => { if(!appScreen.hidden){history.pushState(null, '', location.pathname + location.search);showHome();widgetsVisible=false;appArea.classList.remove('show-widgets');appArea.querySelector('.widgets-panel')?.remove();return;} widgetsVisible=!widgetsVisible; appArea.classList.toggle('show-widgets',widgetsVisible); appArea.querySelector('.widgets-panel')?.remove(); if(widgetsVisible)appArea.insertAdjacentHTML('beforeend',renderWidgets()); });
document.addEventListener('click',e=>{const b=e.target.closest('[data-widget-open]');if(!b)return;const id=b.dataset.widgetOpen;widgetsVisible=false;appArea.classList.remove('show-widgets');appArea.querySelector('.widgets-panel')?.remove();if(location.hash!==`#${id}`)location.hash=id;else showApp(id);});
window.addEventListener('hashchange', navigateFromHash); window.addEventListener('popstate', navigateFromHash);

function initializeApp(id) {
  if (id === 'settings') initSettings();
  if (id === 'maps') initMaps();
  if (id === 'calendar') initCalendar();
  if (id === 'weather') { document.getElementById('weather-form').addEventListener('submit', e => { e.preventDefault(); loadWeather(new FormData(e.currentTarget).get('city')); }); loadWeather('Warsaw'); }
  if (id === 'spotify') initSpotify();
  if (id === 'youtube') initYoutube();
  if (id === 'youtube-music') initYtMusic();
  if (id === 'player') initPlayer();
  if (id === 'chrome') initChrome();
}
function initMaps() {
  const frame = document.getElementById('maps-frame');
  const search = q => { const clean = String(q || '').trim(); if (clean) frame.src = `https://www.google.com/maps?q=${encodeURIComponent(clean)}&output=embed`; };
  document.getElementById('map-search').addEventListener('submit', e => { e.preventDefault(); search(new FormData(e.currentTarget).get('place')); });
  appContent.querySelectorAll('[data-map-query]').forEach(b => b.addEventListener('click', () => search(b.dataset.mapQuery)));
  document.getElementById('maps-locate').addEventListener('click', () => { if (!navigator.geolocation) return; navigator.geolocation.getCurrentPosition(p => search(`${p.coords.latitude},${p.coords.longitude}`), () => alert('Не вдалося отримати місцезнаходження. Перевір дозвіл браузера.')); });
  document.getElementById('maps-zoom').addEventListener('click', () => { const el = document.querySelector('.maps-view'); if (!document.fullscreenElement) el.requestFullscreen?.(); else document.exitFullscreen?.(); });
}

let calendarMonth = new Date(); calendarMonth.setDate(1);
function initCalendar() {
  const grid = document.getElementById('gcal-grid');
  const render = () => {
    const year = calendarMonth.getFullYear(), month = calendarMonth.getMonth();
    document.getElementById('cal-month-label').textContent = new Intl.DateTimeFormat('uk-UA',{month:'long',year:'numeric'}).format(calendarMonth);
    const first = new Date(year,month,1), start = new Date(year,month,1-first.getDay()), today = new Date();
    const events = localLoad('cp-events', []); grid.innerHTML = '';
    for (let i=0;i<42;i++) { const d = new Date(start); d.setDate(start.getDate()+i); const iso = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; const cell = document.createElement('button'); cell.className = 'gcal-day' + (d.getMonth()!==month?' outside':'') + (d.toDateString()===today.toDateString()?' today':''); cell.innerHTML = `<span>${d.getDate()}</span>`; events.filter(x=>x.date===iso).slice(0,2).forEach(ev=>{const chip=document.createElement('small');chip.textContent=ev.title;cell.append(chip);}); cell.addEventListener('click',()=>{document.querySelector('#event-form [name="date"]').value=iso;document.querySelector('#event-form [name="title"]').focus();}); grid.append(cell); }
    const list = document.getElementById('gcal-event-list'); const sorted = events.slice().sort((a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||'')));
    list.innerHTML = sorted.length ? `<h3>Мої події</h3>` + sorted.map((ev,i)=>`<div class="gcal-event"><span class="gcal-event-dot"></span><div><b>${esc(ev.title)}</b><small>${esc(ev.date)} ${esc(ev.time||'')}</small></div><button data-remove-event="${i}" title="Видалити">×</button></div>`).join('') : '';
  };
  document.getElementById('cal-prev').onclick=()=>{calendarMonth.setMonth(calendarMonth.getMonth()-1);render();};
  document.getElementById('cal-next').onclick=()=>{calendarMonth.setMonth(calendarMonth.getMonth()+1);render();};
  document.getElementById('cal-today').onclick=()=>{calendarMonth=new Date();calendarMonth.setDate(1);render();};
  document.getElementById('gcal-open').onclick=()=>openExternal('https://calendar.google.com/calendar/u/0/r/month');
  document.getElementById('event-form').addEventListener('submit',e=>{e.preventDefault();const d=new FormData(e.currentTarget);const arr=localLoad('cp-events',[]);arr.push({title:d.get('title'),date:d.get('date'),time:d.get('time')});localSave('cp-events',arr);e.currentTarget.reset();render();});
  document.getElementById('gcal-event-list').addEventListener('click',e=>{const b=e.target.closest('[data-remove-event]');if(!b)return;const arr=localLoad('cp-events',[]);arr.splice(Number(b.dataset.removeEvent),1);localSave('cp-events',arr);render();}); render();
}

const weatherText = code => code===0?'Ясно': [1,2,3].includes(code)?'Мінлива хмарність':[45,48].includes(code)?'Туман':[51,53,55,56,57].includes(code)?'Мряка':[61,63,65,66,67,80,81,82].includes(code)?'Дощ':[71,73,75,77,85,86].includes(code)?'Сніг':[95,96,99].includes(code)?'Гроза':'Хмарно';
const weatherIcon = code => code===0?'☀': [1,2].includes(code)?'🌤':[3,45,48].includes(code)?'☁':[51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code)?'🌧':[71,73,75,77,85,86].includes(code)?'❄':[95,96,99].includes(code)?'⛈':'☁';
async function loadWeather(city) {
  const placeEl=document.getElementById('weather-place'); placeEl.textContent='Завантаження…';
  try {
    const geo=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=uk&format=json`).then(r=>{if(!r.ok)throw Error('Помилка пошуку міста');return r.json();});
    if(!geo.results?.length)throw Error('Місто не знайдено'); const p=geo.results[0];
    const w=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&forecast_days=7&timezone=auto`).then(r=>{if(!r.ok)throw Error('Не вдалося завантажити прогноз');return r.json();});
    const c=w.current,d=w.daily,h=w.hourly; placeEl.textContent=`${p.name}${p.country?', '+p.country:''}`; document.getElementById('weather-temp').textContent=`${Math.round(c.temperature_2m)}°`; document.getElementById('weather-condition').textContent=weatherText(c.weather_code); document.getElementById('weather-symbol').textContent=weatherIcon(c.weather_code); document.getElementById('weather-hi-lo').textContent=`Макс.: ${Math.round(d.temperature_2m_max[0])}°  Мін.: ${Math.round(d.temperature_2m_min[0])}°`;
    const now=new Date(); let start=h.time.findIndex(t=>new Date(t)>=now); if(start<0)start=0;
    document.getElementById('weather-hourly').innerHTML=Array.from({length:8},(_,i)=>{const n=start+i;return `<div><small>${i===0?'Зараз':new Intl.DateTimeFormat('uk-UA',{hour:'2-digit'}).format(new Date(h.time[n]))}</small><b>${weatherIcon(h.weather_code[n])}</b><strong>${Math.round(h.temperature_2m[n])}°</strong><small>${h.precipitation_probability[n]}%</small></div>`;}).join('');
    document.getElementById('weather-daily').innerHTML=d.time.map((day,i)=>`<div class="ios-day"><b>${i===0?'Сьогодні':new Intl.DateTimeFormat('uk-UA',{weekday:'short'}).format(new Date(day+'T12:00:00'))}</b><span>${weatherIcon(d.weather_code[i])}</span><small>${Math.round(d.temperature_2m_min[i])}°</small><div class="ios-tempbar"><i style="left:${Math.max(0,Math.min(85,(d.temperature_2m_min[i]+10)*2))}%"></i></div><strong>${Math.round(d.temperature_2m_max[i])}°</strong></div>`).join('');
    document.getElementById('weather-details').innerHTML=`<div><small>ВІДЧУВАЄТЬСЯ ЯК</small><b>${Math.round(c.apparent_temperature)}°</b></div><div><small>ВІТЕР</small><b>${Math.round(c.wind_speed_10m)} км/год</b></div><div><small>ВОЛОГІСТЬ</small><b>${c.relative_humidity_2m}%</b></div><div><small>ОПАДИ</small><b>${c.precipitation} мм</b></div><div><small>СХІД СОНЦЯ</small><b>${new Intl.DateTimeFormat('uk-UA',{hour:'2-digit',minute:'2-digit'}).format(new Date(d.sunrise[0]))}</b></div><div><small>ЗАХІД СОНЦЯ</small><b>${new Intl.DateTimeFormat('uk-UA',{hour:'2-digit',minute:'2-digit'}).format(new Date(d.sunset[0]))}</b></div>`;
  } catch(err) { placeEl.textContent=err.message||'Помилка'; }
}

function initSpotify() {
  const doSearch=q=>openExternal(`https://open.spotify.com/search/${encodeURIComponent(q)}`);
  document.getElementById('spotify-search').addEventListener('submit',e=>{e.preventDefault();doSearch(new FormData(e.currentTarget).get('q'));});
  appContent.querySelectorAll('[data-sp-query]').forEach(b=>b.onclick=()=>doSearch(b.dataset.spQuery));
  document.getElementById('sp-login').onclick=()=>openExternal('https://accounts.spotify.com/');
  document.getElementById('spotify-embed-form').addEventListener('submit',e=>{e.preventDefault();const url=new FormData(e.currentTarget).get('url').trim();let uri='';try{const u=new URL(url);if(!u.hostname.endsWith('spotify.com'))throw Error();const parts=u.pathname.split('/').filter(Boolean);const type=parts[0],id=parts[1];if(!['track','album','playlist','artist','episode','show'].includes(type)||!id)throw Error();uri=`https://open.spotify.com/embed/${type}/${id}`;}catch{alert('Встав посилання на трек, альбом, виконавця або плейлист Spotify.');return;}document.getElementById('spotify-embed').innerHTML=`<iframe title="Spotify player" src="${uri}" width="100%" height="352" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;});
}
function initYoutube() {
  const search=q=>openExternal(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`);
  document.getElementById('youtube-search').addEventListener('submit',e=>{e.preventDefault();search(new FormData(e.currentTarget).get('q'));});
  appContent.querySelectorAll('[data-yt-query]').forEach(b=>b.onclick=()=>search(b.dataset.ytQuery));
  document.getElementById('yt-open').onclick=()=>openExternal('https://www.youtube.com/');
  document.getElementById('youtube-video-form').addEventListener('submit',e=>{e.preventDefault();const raw=new FormData(e.currentTarget).get('url');let video='';try{const u=new URL(raw);if(u.hostname.includes('youtu.be'))video=u.pathname.slice(1);else video=u.searchParams.get('v')||u.pathname.split('/').filter(Boolean).pop();}catch{} if(!/^[\w-]{11}$/.test(video)){alert('Не вдалося знайти ID відео. Встав повне посилання YouTube.');return;}document.getElementById('youtube-player').innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${video}" title="YouTube video player" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;});
}
function initYtMusic() {
  const search=q=>openExternal(`https://music.youtube.com/search?q=${encodeURIComponent(q)}`);
  document.getElementById('ytmusic-search').addEventListener('submit',e=>{e.preventDefault();search(new FormData(e.currentTarget).get('q'));});
  appContent.querySelectorAll('[data-ytm-query]').forEach(b=>b.onclick=()=>search(b.dataset.ytmQuery));
  document.getElementById('ytm-open').onclick=()=>openExternal('https://music.youtube.com/'); document.getElementById('ytm-start').onclick=()=>openExternal('https://music.youtube.com/');
}

/* Continera Player — persistent playlist */
let playerTracks = [];
let playerIndex = -1;
let playerUrls = [];

const PLAYER_STORAGE_KEY = 'cp-player-playlist';
const PLAYER_DB_NAME = 'continera-play-db';
const PLAYER_DB_VERSION = 1;
const PLAYER_STORE_NAME = 'tracks';

const formatTime = s => {
  if (!Number.isFinite(s)) return '0:00';
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};

function createPlayerId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return `track-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function openPlayerDB() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('Цей браузер не підтримує IndexedDB.'));
      return;
    }

    const request = indexedDB.open(PLAYER_DB_NAME, PLAYER_DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(PLAYER_STORE_NAME)) {
        db.createObjectStore(PLAYER_STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Не вдалося відкрити сховище музики.'));
  });
}

async function savePlayerFile(id, file, name, duration = 0) {
  const db = await openPlayerDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PLAYER_STORE_NAME, 'readwrite');
    transaction.objectStore(PLAYER_STORE_NAME).put({
      id,
      name,
      file,
      duration
    });

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };
    transaction.onerror = () => {
      const error = transaction.error;
      db.close();
      reject(error || new Error('Не вдалося зберегти аудіофайл.'));
    };
    transaction.onabort = () => {
      const error = transaction.error;
      db.close();
      reject(error || new Error('Збереження аудіофайлу перервано.'));
    };
  });
}

async function getPlayerFiles() {
  const db = await openPlayerDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PLAYER_STORE_NAME, 'readonly');
    const request = transaction.objectStore(PLAYER_STORE_NAME).getAll();

    request.onsuccess = () => {
      const result = request.result || [];
      db.close();
      resolve(result);
    };
    request.onerror = () => {
      const error = request.error;
      db.close();
      reject(error || new Error('Не вдалося прочитати медіатеку.'));
    };
  });
}

async function deletePlayerFile(id) {
  const db = await openPlayerDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PLAYER_STORE_NAME, 'readwrite');
    transaction.objectStore(PLAYER_STORE_NAME).delete(id);

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };
    transaction.onerror = () => {
      const error = transaction.error;
      db.close();
      reject(error || new Error('Не вдалося видалити аудіофайл.'));
    };
    transaction.onabort = () => {
      const error = transaction.error;
      db.close();
      reject(error || new Error('Видалення аудіофайлу перервано.'));
    };
  });
}

function savePlayerMetadata() {
  const metadata = {
    version: 1,
    tracks: playerTracks.map(track => ({
      id: track.id,
      name: track.name,
      duration: Number.isFinite(track.duration) ? track.duration : 0
    })),
    currentId: playerTracks[playerIndex]?.id || null
  };

  try {
    localSave(PLAYER_STORAGE_KEY, metadata);
  } catch (error) {
    console.error('Continera Player: не вдалося зберегти список треків.', error);
  }
}

async function loadSavedPlayer() {
  const saved = localLoad(PLAYER_STORAGE_KEY, null);

  if (!saved || !Array.isArray(saved.tracks) || saved.tracks.length === 0) {
    playerTracks = [];
    playerIndex = -1;
    return;
  }

  try {
    const storedFiles = await getPlayerFiles();
    const filesById = new Map(storedFiles.map(record => [record.id, record]));

    playerTracks = saved.tracks
      .map(item => {
        const record = filesById.get(item.id);
        if (!record || !record.file) return null;

        const file = record.file;
        const url = URL.createObjectURL(file);
        playerUrls.push(url);

        return {
          id: item.id,
          name: item.name || record.name || file.name || 'Невідомий трек',
          file,
          url,
          duration: Number(item.duration || record.duration || 0)
        };
      })
      .filter(Boolean);

    const selectedId = saved.currentId;
    playerIndex = selectedId
      ? playerTracks.findIndex(track => track.id === selectedId)
      : -1;

    if (playerIndex < 0 && playerTracks.length) playerIndex = 0;

    // Оновлюємо LocalStorage, якщо деяких файлів у IndexedDB вже немає.
    savePlayerMetadata();
  } catch (error) {
    console.error('Continera Player: помилка відновлення медіатеки.', error);
    playerTracks = [];
    playerIndex = -1;
    alert('Не вдалося відновити музичну медіатеку. Перевір доступність сховища браузера.');
  }
}

function revokePlayerUrl(track) {
  if (!track?.url) return;
  URL.revokeObjectURL(track.url);
  playerUrls = playerUrls.filter(url => url !== track.url);
}

function initPlayer() {
  const audio = document.getElementById('player-audio');
  const input = document.getElementById('player-files');
  const list = document.getElementById('player-list');

  const nameEl = document.getElementById('player-name');
  const subtitleEl = document.getElementById('player-subtitle');
  const playButton = document.getElementById('player-play');
  const currentTimeEl = document.getElementById('player-current-time');
  const durationEl = document.getElementById('player-duration');
  const seek = document.getElementById('player-seek');
  const countEl = document.getElementById('player-count');

  let loadToken = 0;

  const draw = () => {
    countEl.textContent = `${playerTracks.length} треків`;

    list.innerHTML = playerTracks.length
      ? playerTracks.map((track, index) => `
          <button class="player-track ${index === playerIndex ? 'playing' : ''}" data-play-track="${index}">
            <span class="player-track-num">${index === playerIndex ? '♫' : String(index + 1).padStart(2, '0')}</span>
            <span class="player-track-name">
              <b>${esc(track.name)}</b>
              <small>${track.duration ? formatTime(track.duration) : 'Локальний файл'}</small>
            </span>
            <span class="player-track-state">${index === playerIndex ? '▶' : ''}</span>
            <span class="player-track-remove" data-remove-track="${index}" title="Видалити">×</span>
          </button>
        `).join('')
      : '<div class="player-empty">Тут з\'являться додані аудіофайли.</div>';
  };

  const updateCurrentTrack = () => {
    const track = playerTracks[playerIndex];

    if (!track) {
      nameEl.textContent = 'Нічого не відтворюється';
      subtitleEl.textContent = 'Додай аудіофайли до своєї медіатеки';
      playButton.textContent = '▶';
      currentTimeEl.textContent = '0:00';
      durationEl.textContent = '0:00';
      seek.value = 0;
      return;
    }

    nameEl.textContent = track.name;
    subtitleEl.textContent = `Трек ${playerIndex + 1} із ${playerTracks.length}`;
    durationEl.textContent = formatTime(track.duration);
  };

  const play = async index => {
    if (index < 0 || index >= playerTracks.length) return;

    const track = playerTracks[index];
    const token = ++loadToken;

    playerIndex = index;
    savePlayerMetadata();
    draw();
    updateCurrentTrack();

    audio.pause();
    audio.src = track.url;
    audio.load();

    try {
      await audio.play();

      if (token !== loadToken) return;
      playButton.textContent = 'Ⅱ';
    } catch (error) {
      if (token !== loadToken) return;
      playButton.textContent = '▶';
      console.warn('Continera Player: браузер не почав відтворення.', error);
    }
  };

  const stopAndClearAudio = () => {
    loadToken++;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    playButton.textContent = '▶';
    currentTimeEl.textContent = '0:00';
    durationEl.textContent = '0:00';
    seek.value = 0;
  };

  const addFiles = async files => {
    const validFiles = [...files].filter(file => file.type.startsWith('audio/'));
    if (!validFiles.length) return;

    input.disabled = true;

    let addedCount = 0;
    let failedCount = 0;

    for (const file of validFiles) {
      const id = createPlayerId();
      const name = file.name.replace(/\.[^.]+$/, '');
      const url = URL.createObjectURL(file);

      try {
        await savePlayerFile(id, file, name, 0);

        playerTracks.push({
          id,
          name,
          file,
          url,
          duration: 0
        });

        playerUrls.push(url);
        addedCount++;
      } catch (error) {
        URL.revokeObjectURL(url);
        failedCount++;
        console.error('Continera Player: не вдалося зберегти файл.', error);
      }
    }

    input.disabled = false;
    input.value = '';

    savePlayerMetadata();
    draw();

    if (playerIndex === -1 && playerTracks.length) {
      const firstIndex = playerTracks.length - addedCount;
      if (addedCount > 0) await play(Math.max(0, firstIndex));
    }

    if (failedCount > 0) {
      alert(`Не вдалося зберегти ${failedCount} файл(ів). Перевір вільне місце у сховищі браузера.`);
    }
  };

  input.addEventListener('change', e => {
    addFiles(e.target.files);
  });

  list.addEventListener('click', async e => {
    const removeButton = e.target.closest('[data-remove-track]');

    if (removeButton) {
      e.preventDefault();
      e.stopPropagation();

      const index = Number(removeButton.dataset.removeTrack);
      const track = playerTracks[index];
      if (!track) return;

      const wasCurrent = index === playerIndex;

      if (wasCurrent) stopAndClearAudio();

      playerTracks.splice(index, 1);
      revokePlayerUrl(track);

      if (wasCurrent) {
        if (playerTracks.length) {
          playerIndex = Math.min(index, playerTracks.length - 1);
          updateCurrentTrack();
        } else {
          playerIndex = -1;
          updateCurrentTrack();
        }
      } else if (index < playerIndex) {
        playerIndex--;
        updateCurrentTrack();
      }

      savePlayerMetadata();
      draw();

      try {
        await deletePlayerFile(track.id);
      } catch (error) {
        console.error('Continera Player: не вдалося видалити файл зі сховища.', error);
        alert('Трек прибрано з плейлиста, але не вдалося видалити його копію зі сховища браузера.');
      }

      return;
    }

    const trackButton = e.target.closest('[data-play-track]');
    if (trackButton) {
      await play(Number(trackButton.dataset.playTrack));
    }
  });

  playButton.addEventListener('click', async () => {
    if (playerIndex < 0) {
      if (playerTracks.length) await play(0);
      return;
    }

    if (audio.paused) {
      try {
        await audio.play();
        playButton.textContent = 'Ⅱ';
      } catch (error) {
        playButton.textContent = '▶';
        console.warn('Continera Player: не вдалося почати відтворення.', error);
      }
    } else {
      audio.pause();
      playButton.textContent = '▶';
    }
  });

  document.getElementById('player-next').addEventListener('click', async () => {
    if (playerTracks.length) {
      await play((playerIndex + 1) % playerTracks.length);
    }
  });

  document.getElementById('player-prev').addEventListener('click', async () => {
    if (playerTracks.length) {
      await play((playerIndex - 1 + playerTracks.length) % playerTracks.length);
    }
  });

  audio.addEventListener('play', () => {
    playButton.textContent = 'Ⅱ';
  });

  audio.addEventListener('pause', () => {
    playButton.textContent = '▶';
  });

  audio.addEventListener('ended', async () => {
    if (playerIndex < playerTracks.length - 1) {
      await play(playerIndex + 1);
    } else {
      playButton.textContent = '▶';
    }
  });

  audio.addEventListener('loadedmetadata', () => {
    const track = playerTracks[playerIndex];

    if (track && Number.isFinite(audio.duration)) {
      track.duration = audio.duration;
      savePlayerMetadata();
      draw();
    }

    durationEl.textContent = formatTime(audio.duration);
  });

  audio.addEventListener('timeupdate', () => {
    currentTimeEl.textContent = formatTime(audio.currentTime);
    seek.value = audio.duration
      ? audio.currentTime / audio.duration * 1000
      : 0;
  });

  seek.addEventListener('input', e => {
    if (audio.duration) {
      audio.currentTime = audio.duration * Number(e.target.value) / 1000;
    }
  });

  // Відновлюємо список після завантаження сторінки.
  // Відтворення автоматично не запускаємо.
  loadSavedPlayer().then(() => {
    draw();
    updateCurrentTrack();
  });
}

function initChrome() {
  const address=document.getElementById('chrome-address'), page=document.getElementById('chrome-page'), title=document.getElementById('chrome-tab-title'); let current='';
  const normalize=value=>{let v=value.trim();if(!v)return '';if(/^https?:\/\//i.test(v))return v;if(/^[\w-]+(\.[\w-]+)+(\/.*)?$/i.test(v))return `https://${v}`;return `https://www.google.com/search?q=${encodeURIComponent(v)}`;};
  const navigate=value=>{const url=normalize(value);if(!url)return;current=url;address.value=url;title.textContent=new URL(url).hostname;page.innerHTML=`<iframe title="Вебсторінка" src="${esc(url)}" referrerpolicy="no-referrer-when-downgrade"></iframe><div class="chrome-frame-fallback">Якщо сайт не завантажився, він забороняє вбудовування. <button id="chrome-open-external">Відкрити в окремій вкладці ↗</button></div>`;document.getElementById('chrome-open-external').onclick=()=>openExternal(url);};
  document.getElementById('chrome-address-form').addEventListener('submit',e=>{e.preventDefault();navigate(address.value);});
  document.getElementById('chrome-home-search').addEventListener('submit',e=>{e.preventDefault();navigate(new FormData(e.currentTarget).get('q'));});
  appContent.querySelectorAll('[data-chrome-url]').forEach(b=>b.onclick=()=>navigate(b.dataset.chromeUrl));
  document.getElementById('chrome-back').onclick=()=>{if(current)history.back();}; document.getElementById('chrome-forward').onclick=()=>history.forward(); document.getElementById('chrome-reload').onclick=()=>{if(current)navigate(current);};
  document.getElementById('chrome-new-tab').onclick=()=>{address.value='';title.textContent='Нова вкладка';page.innerHTML=document.querySelector('.chrome-newtab-content')?.outerHTML||'<div class="chrome-newtab-content">Нова вкладка</div>';};
  document.getElementById('chrome-tab-close').onclick=()=>{address.value='';title.textContent='Нова вкладка';page.innerHTML='<div class="chrome-newtab-content"><div class="chrome-big-logo">G</div><p>Нова вкладка</p></div>';};
  document.getElementById('chrome-menu').onclick=()=>openExternal('https://www.google.com/chrome/');
}

function updateClock(){const el=document.querySelector('.time');if(el)el.textContent=formatClock(new Date());}
applySettings();setInterval(updateClock,15000);navigateFromHash();


/* Continera Play — Fullscreen Mode */

async function toggleContineraFullscreen() {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await document.documentElement.requestFullscreen({
        navigationUI: 'hide'
      });
    }
  } catch (error) {
    console.error('Continera Fullscreen:', error);
    alert('Не вдалося увімкнути повноекранний режим. Перевір підтримку браузера.');
  }
}

function updateFullscreenSettingsUI() {
  const active = Boolean(document.fullscreenElement);

  const status = document.getElementById('fullscreen-status');
  const state = document.getElementById('fullscreen-state');
  const button = document.getElementById('fullscreen-toggle');

  if (status) {
    status.textContent = active ? 'Увімкнено' : 'Вимкнено';
  }

  if (state) {
    state.textContent = active ? '✓' : '›';
  }

  if (button) {
    button.setAttribute('aria-pressed', String(active));
  }
}

document.addEventListener('fullscreenchange', () => {
  const active = Boolean(document.fullscreenElement);

  document.body.classList.toggle('fullscreen-mode', active);

  updateFullscreenSettingsUI();
});
