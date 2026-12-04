// Responsive project background media controller (supports placeholder mode and live media)
// Desktop (> 960px): lazy YouTube-nocookie embeds created on first hover/focus with thumbnail fallback
// Mobile (<= 960px): lazy compressed MP4 looping background videos (only active video loads/plays)
(function () {
  'use strict';

  const MOBILE_QUERY = '(max-width: 960px)';
  const mql = window.matchMedia(MOBILE_QUERY);
  const section = document.querySelector('#selected_work');
  const bg = document.querySelector('#selected_work .bg');
  const projectLinks = Array.from(document.querySelectorAll('#selected_work ol li a[data-media]'));

  if (!section || !bg || projectLinks.length === 0) {
    return;
  }

  const desktopCache = new Map();
  const mobileCache = new Map();
  let activeDesktopKey = null;
  let activeMobileSlug = null;

  function buildPlaceholderStage(link, modeLabel) {
    const stage = document.createElement('div');
    stage.className = 'bg-placeholder';
    const accent = link.getAttribute('data-accent');
    if (accent) {
      stage.style.setProperty('--accent', accent);
    }
    const label = document.createElement('span');
    label.className = 'bg-placeholder-label';
    const titleNode = link.childNodes[0];
    const title = titleNode ? titleNode.textContent.trim() : 'Project';
    label.textContent = title + ' · ' + modeLabel;
    stage.appendChild(label);
    return stage;
  }

  function ensureDesktopWrapper(link) {
    const slug = link.getAttribute('data-media');
    const videoId = (link.getAttribute('data-video') || '').trim();
    const key = videoId || 'placeholder:' + slug;
    if (desktopCache.has(key)) return { key, wrapper: desktopCache.get(key) };

    const wrapper = document.createElement('div');
    wrapper.className = 'bg-media bg-media--desktop';
    if (link.getAttribute('data-video-zoom') === 'true') {
      wrapper.classList.add('video-zoomed');
    }
    wrapper.dataset.mediaKey = key;

    if (!videoId || link.getAttribute('data-placeholder') === 'true') {
      wrapper.appendChild(buildPlaceholderStage(link, '16:9 YouTube Preview Placeholder'));
    } else {
      const thumb = document.createElement('img');
      thumb.className = 'bg-thumb';
      thumb.alt = '';
      thumb.decoding = 'async';
      thumb.src = 'https://i.ytimg.com/vi/' + encodeURIComponent(videoId) + '/hqdefault.jpg';
      wrapper.appendChild(thumb);

      const start = link.getAttribute('data-video-start') || '0';
      const iframe = document.createElement('iframe');
      iframe.src =
        'https://www.youtube-nocookie.com/embed/' +
        encodeURIComponent(videoId) +
        '?autoplay=1&mute=1&loop=1&playlist=' +
        encodeURIComponent(videoId) +
        '&start=' +
        encodeURIComponent(start) +
        '&controls=0&modestbranding=1&playsinline=1&rel=0';
      iframe.title = link.textContent.trim() + ' background preview';
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.tabIndex = -1;
      wrapper.appendChild(iframe);
    }

    bg.appendChild(wrapper);
    desktopCache.set(key, wrapper);
    return { key, wrapper };
  }

  function showDesktopVideo(link) {
    if (mql.matches) return;
    const { key } = ensureDesktopWrapper(link);
    desktopCache.forEach((el, k) => {
      el.classList.toggle('is-active', k === key);
    });
    activeDesktopKey = key;
    section.classList.add('has-active-bg');
  }

  function hideDesktopVideos() {
    if (mql.matches) return;
    desktopCache.forEach((el) => el.classList.remove('is-active'));
    activeDesktopKey = null;
    section.classList.remove('has-active-bg');
  }

  function findLinkBySlug(slug) {
    return projectLinks.find((a) => a.getAttribute('data-media') === slug) || null;
  }

  function ensureMobileMedia(slug) {
    if (!slug) return null;
    if (mobileCache.has(slug)) return mobileCache.get(slug);

    const link = findLinkBySlug(slug);
    const isPlaceholder = !link || link.getAttribute('data-placeholder') === 'true';

    const wrapper = document.createElement('div');
    wrapper.className = 'bg-media bg-media--mobile';
    wrapper.dataset.mediaSlug = slug;

    if (isPlaceholder) {
      wrapper.appendChild(buildPlaceholderStage(link, '9:16 Mobile Loop Placeholder'));
      bg.appendChild(wrapper);
      const entry = { wrapper, video: null, loaded: true };
      mobileCache.set(slug, entry);
      return entry;
    }

    const video = document.createElement('video');
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'none';
    video.poster = 'media/' + slug + '-poster.webp';
    video.src = 'media/' + slug + '.mp4';
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');

    wrapper.appendChild(video);
    bg.appendChild(wrapper);

    const entry = { wrapper, video, loaded: false };
    mobileCache.set(slug, entry);
    return entry;
  }

  function activateMobileMedia(slug) {
    if (!slug) return;
    const target = ensureMobileMedia(slug);
    mobileCache.forEach((entry, key) => {
      const isCurrent = key === slug;
      entry.wrapper.classList.toggle('is-active', isCurrent);
      if (entry.video) {
        if (isCurrent) {
          if (!entry.loaded) {
            entry.video.preload = 'auto';
            entry.video.load();
            entry.loaded = true;
          }
          const playPromise = entry.video.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(function () {});
          }
        } else if (!entry.video.paused) {
          entry.video.pause();
        }
      }
    });
    activeMobileSlug = slug;
    section.classList.add('has-active-bg');
    return target;
  }

  function pauseAllMobileMedia() {
    mobileCache.forEach((entry) => {
      entry.wrapper.classList.remove('is-active');
      if (entry.video && !entry.video.paused) {
        entry.video.pause();
      }
    });
    activeMobileSlug = null;
  }

  projectLinks.forEach((link) => {
    link.addEventListener('mouseenter', () => showDesktopVideo(link));
    link.addEventListener('mouseleave', () => hideDesktopVideos());
    link.addEventListener('focus', () => showDesktopVideo(link));
    link.addEventListener('blur', () => hideDesktopVideos());
    // Prevent placeholder links from jumping scroll position on click
    link.addEventListener('click', (e) => {
      if (link.getAttribute('data-placeholder') === 'true' && link.getAttribute('href') === '#selected_work') {
        e.preventDefault();
      }
    });
  });

  function handleBreakpointChange(e) {
    if (e.matches) {
      desktopCache.forEach((el) => el.classList.remove('is-active'));
      activeDesktopKey = null;
    } else {
      pauseAllMobileMedia();
      section.classList.remove('has-active-bg');
    }
  }

  if (typeof mql.addEventListener === 'function') {
    mql.addEventListener('change', handleBreakpointChange);
  }

  window.MASS63Media = {
    isMobile: function () {
      return mql.matches;
    },
    activateMobileMedia: activateMobileMedia,
    pauseAllMobileMedia: pauseAllMobileMedia,
    getActiveDesktopKey: function () {
      return activeDesktopKey;
    },
    getActiveMobileSlug: function () {
      return activeMobileSlug;
    }
  };
})();
