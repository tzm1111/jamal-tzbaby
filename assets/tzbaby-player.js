/* TZBABY opt-in player. Loaded lazily, only after a visitor clicks play.
   No autoplay: audio starts only from an explicit click. */
(function () {
  'use strict';
  var BASE = window.__TZBABY_BASE__ || './';
  var KEY = 'tzbaby-player-v1';
  var ALBUMS = [
    { name: 'NIGHT', cover: 'assets/tzbaby-360135978.jpg', tracks: [
      { id: 'door-closes-at-ten', title: 'Door Closes at Ten', dur: '4:26' },
      { id: 'streetlight-serenade', title: 'Streetlight Serenade', dur: '4:05' },
      { id: 'first-light-no-alarm', title: 'First Light (No Alarm)', dur: '4:40' }
    ]},
    { name: 'HORIZON', cover: 'assets/tzbaby-360369484.jpg', tracks: [
      { id: 'first-step', title: 'First Step', dur: '7:09' },
      { id: 'desert-wind', title: 'Desert Wind', dur: '6:39' }
    ]},
    { name: 'Midnight Pulse', cover: 'assets/tzbaby-360369939.jpg', tracks: [
      { id: 'twilight-folds', title: 'Twilight Folds (暮色折纸)', dur: '2:25' },
      { id: 'dawn-echoes', title: 'Dawn Echoes (晨雾回响)', dur: '4:49' },
      { id: 'midnight-radio', title: 'Midnight Radio (子夜电台)', dur: '1:29' }
    ]},
    { name: 'Chuchotements Nocturnes', cover: 'assets/tzbaby-360370124.jpg', tracks: [
      { id: 'pluie-sur-toit', title: 'Pluie sur Toit (屋顶雨声)', dur: '3:41' },
      { id: 'bande-magnetique', title: 'Bande Magnétique (磁带回响)', dur: '3:58' }
    ]},
    { name: 'NEON AFRO DRIVE', cover: 'assets/tzbaby-360382028.jpg', tracks: [
      { id: 'city-palm', title: 'City Palm', dur: '2:57' },
      { id: 'no-gps-love', title: 'No GPS Love', dur: '2:17' },
      { id: 'sabi-me', title: 'Sabi Me', dur: '3:20' }
    ]}
  ];
  var QUEUE = [];
  ALBUMS.forEach(function (a) {
    a.tracks.forEach(function (t) {
      QUEUE.push({ id: t.id, title: t.title, dur: t.dur, album: a.name, cover: a.cover });
    });
  });

  var audio = new Audio();
  audio.preload = 'none';
  var idx = 0;
  var dock = null, els = {};
  var saveTimer = 0;

  function loadState() {
    try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; }
  }
  function saveState(wasPlaying) {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        id: QUEUE[idx].id, index: idx,
        time: Math.floor(audio.currentTime || 0),
        wasPlaying: !!wasPlaying, listened: true, at: Date.now()
      }));
    } catch (e) {}
    if (window.__TZBABY_REFRESH_NAV__) window.__TZBABY_REFRESH_NAV__();
  }

  var ICONS = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 6h2v12H6zM20 6.5v11L10 12z"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16 6h2v12h-2zM4 6.5v11L14 12z"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };

  function buildDock() {
    dock = document.createElement('div');
    dock.className = 'tzb-dock';
    dock.setAttribute('role', 'region');
    dock.setAttribute('aria-label', 'TZBABY 播放器');
    var groups = ALBUMS.map(function (a) {
      var rows = a.tracks.map(function (t) {
        return '<button type="button" class="tzb-track" data-tzb-track="' + t.id + '" aria-label="播放《' + t.title + '》，' + a.name + '，时长 ' + t.dur + '">' +
          '<span class="tzb-eq">▶</span><span class="tzb-t">' + t.title + '</span>' +
          '<time>' + t.dur + '</time></button>';
      }).join('');
      return '<div class="tzb-group" role="group" aria-label="' + a.name + '"><h4>' + a.name + '</h4>' + rows + '</div>';
    }).join('');
    dock.innerHTML =
      '<div class="tzb-bar">' +
        '<img class="tzb-cover" alt=""/>' +
        '<div class="tzb-meta"><div class="tzb-title"></div><div class="tzb-album"></div></div>' +
        '<button type="button" class="tzb-btn" data-tzb="prev" aria-label="上一首">' + ICONS.prev + '</button>' +
        '<button type="button" class="tzb-btn tzb-play" data-tzb="toggle" aria-label="播放">' + ICONS.play + '</button>' +
        '<button type="button" class="tzb-btn" data-tzb="next" aria-label="下一首">' + ICONS.next + '</button>' +
        '<button type="button" class="tzb-btn" data-tzb="expand" aria-label="展开曲目" aria-expanded="false" aria-controls="tzb-panel">' + ICONS.list + '</button>' +
        '<button type="button" class="tzb-btn" data-tzb="close" aria-label="关闭播放器">' + ICONS.close + '</button>' +
      '</div>' +
      '<div class="tzb-panel" id="tzb-panel" aria-label="曲目列表"><div class="tzb-status"></div>' + groups + '</div>' +
      '<div class="tzb-progress" role="slider" aria-label="播放进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="0:00" tabindex="0"><i></i></div>' +
      '<div class="tzb-live" aria-live="polite" role="status"></div>';
    document.body.appendChild(dock);
    els = {
      cover: dock.querySelector('.tzb-cover'),
      title: dock.querySelector('.tzb-title'),
      album: dock.querySelector('.tzb-album'),
      play: dock.querySelector('[data-tzb="toggle"]'),
      expand: dock.querySelector('[data-tzb="expand"]'),
      status: dock.querySelector('.tzb-status'),
      bar: dock.querySelector('.tzb-progress i'),
      progress: dock.querySelector('.tzb-progress'),
      live: dock.querySelector('.tzb-live')
    };
    dock.addEventListener('click', function (ev) {
      var trackBtn = ev.target.closest('[data-tzb-track]');
      if (trackBtn) { playId(trackBtn.getAttribute('data-tzb-track'), 0); return; }
      var btn = ev.target.closest('[data-tzb]');
      if (!btn) return;
      var act = btn.getAttribute('data-tzb');
      if (act === 'toggle') toggle();
      else if (act === 'next') step(1);
      else if (act === 'prev') step(-1);
      else if (act === 'expand') {
        var open = dock.classList.toggle('tzb-expanded');
        els.expand.setAttribute('aria-expanded', open ? 'true' : 'false');
        els.expand.setAttribute('aria-label', open ? '收起曲目' : '展开曲目');
      } else if (act === 'close') close();
    });
    els.progress.addEventListener('click', function (ev) {
      if (!audio.duration) return;
      var r = els.progress.getBoundingClientRect();
      audio.currentTime = audio.duration * Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width));
      saveState(!audio.paused);
    });
    els.progress.addEventListener('keydown', function (ev) {
      if (!audio.duration) return;
      var handled = true;
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
      else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') audio.currentTime = Math.max(0, audio.currentTime - 5);
      else if (ev.key === 'PageUp') audio.currentTime = Math.min(audio.duration, audio.currentTime + 15);
      else if (ev.key === 'PageDown') audio.currentTime = Math.max(0, audio.currentTime - 15);
      else if (ev.key === 'Home') audio.currentTime = 0;
      else if (ev.key === 'End') audio.currentTime = Math.max(0, audio.duration - 1);
      else handled = false;
      if (handled) { ev.preventDefault(); updateProgress(); saveState(!audio.paused); }
    });
    dock.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Escape') return;
      ev.preventDefault();
      if (dock.classList.contains('tzb-expanded')) {
        dock.classList.remove('tzb-expanded');
        els.expand.setAttribute('aria-expanded', 'false');
        els.expand.setAttribute('aria-label', '展开曲目');
        els.expand.focus();
      } else close();
    });
    document.body.classList.add('tzb-dock-open');
    requestAnimationFrame(function () { dock.classList.add('tzb-open'); });
  }

  function render() {
    var t = QUEUE[idx];
    els.cover.src = BASE + t.cover;
    els.cover.alt = t.album + ' 专辑封面';
    els.title.textContent = t.title;
    els.album.textContent = t.album + ' · TZBABY';
    dock.querySelectorAll('[data-tzb-track]').forEach(function (b) {
      var cur = b.getAttribute('data-tzb-track') === t.id;
      b.classList.toggle('tzb-current', cur);
      if (cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    if (els.live && els.live.getAttribute('data-track') !== t.id) {
      els.live.setAttribute('data-track', t.id);
      els.live.textContent = '正在播放：' + t.title + '，' + t.album;
    }
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: t.title, artist: 'TZBABY', album: t.album,
        artwork: [{ src: new URL(BASE + t.cover, location.href).href, sizes: '512x512', type: 'image/jpeg' }]
      });
    }
  }
  function renderPlayState() {
    var playing = !audio.paused;
    els.play.innerHTML = playing ? ICONS.pause : ICONS.play;
    els.play.classList.toggle('tzb-playing', playing);
    els.play.setAttribute('aria-label', playing ? '暂停' : '播放');
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = playing ? 'playing' : 'paused';
  }

  function playAt(i, seekTo) {
    idx = ((i % QUEUE.length) + QUEUE.length) % QUEUE.length;
    var t = QUEUE[idx];
    if (!dock) buildDock();
    render();
    var src = BASE + 'assets/audio/' + t.id + '.m4a';
    if (audio.getAttribute('data-track') !== t.id) {
      audio.src = src;
      audio.setAttribute('data-track', t.id);
    }
    var start = function () {
      if (seekTo && seekTo > 0 && audio.duration && seekTo < audio.duration - 2) {
        try { audio.currentTime = seekTo; } catch (e) {}
      }
      audio.play().catch(function () { renderPlayState(); });
    };
    if (audio.readyState >= 1) start();
    else {
      audio.addEventListener('loadedmetadata', start, { once: true });
      audio.load();
    }
    saveState(true);
  }
  function playId(id, seekTo) {
    var i = QUEUE.findIndex(function (t) { return t.id === id; });
    playAt(i >= 0 ? i : 0, seekTo || 0);
  }
  function toggle() {
    if (audio.paused) audio.play().catch(function () {});
    else audio.pause();
  }
  function step(d) { playAt(idx + d, 0); }
  function close() {
    saveState(false);
    audio.pause();
    document.body.classList.remove('tzb-dock-open');
    var navBtn = document.querySelector('.tzb-nav-btn');
    if (navBtn && dock && dock.contains(document.activeElement)) navBtn.focus();
    if (dock) {
      dock.classList.remove('tzb-open');
      var d = dock; dock = null;
      setTimeout(function () { d.remove(); }, 420);
    }
  }

  audio.addEventListener('play', function () { renderPlayState(); saveState(true); });
  audio.addEventListener('pause', function () { renderPlayState(); saveState(false); });
  audio.addEventListener('ended', function () { step(1); });
  audio.addEventListener('error', function () {
    if (els.status) els.status.textContent = '这一首没加载出来，换一首试试。';
  });
  function fmt(sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2);
  }
  function updateProgress() {
    if (!els.bar || !audio.duration) return;
    var pct = audio.currentTime / audio.duration * 100;
    els.bar.style.width = pct + '%';
    els.progress.setAttribute('aria-valuenow', String(Math.round(pct)));
    els.progress.setAttribute('aria-valuetext', fmt(audio.currentTime) + ' / ' + fmt(audio.duration));
  }
  audio.addEventListener('timeupdate', function () {
    updateProgress();
    var now = Date.now();
    if (now - saveTimer > 5000) { saveTimer = now; saveState(!audio.paused); }
  });
  window.addEventListener('beforeunload', function () { if (dock) saveState(!audio.paused); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && dock) saveState(!audio.paused);
  });

  if ('mediaSession' in navigator) {
    navigator.mediaSession.setActionHandler('play', function () { audio.play().catch(function () {}); });
    navigator.mediaSession.setActionHandler('pause', function () { audio.pause(); });
    navigator.mediaSession.setActionHandler('previoustrack', function () { step(-1); });
    navigator.mediaSession.setActionHandler('nexttrack', function () { step(1); });
    try {
      navigator.mediaSession.setActionHandler('seekto', function (d) {
        if (d.seekTime != null) audio.currentTime = d.seekTime;
      });
    } catch (e) {}
  }

  window.TZBABYPlayer = {
    open: function (opts) {
      opts = opts || {};
      if (opts.trackId) { playId(opts.trackId, 0); return; }
      var st = loadState();
      if (opts.resume && st && st.listened && st.id) {
        playId(st.id, st.time || 0);
      } else {
        playAt(0, 0);
      }
    },
    _audio: audio,
    _queue: QUEUE
  };
})();
