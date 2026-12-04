// Responsive project background media controller
// Desktop (> 960px): lazy YouTube-nocookie embeds created on first hover/focus with instant thumbnail fallback
// Mobile (<= 960px): lazy compressed MP4/WebM looping background videos (only active video loads/plays)
(function () {
  'use strict';

  const MOBILE_QUERY = '(max-width: 960px)';
  const mql = window.matchMedia(MOBILE_QUERY);
  const section = document.querySelector('#selected_work');
  const bg = document.querySelector('#selected_work .bg');
  const projectLinks = Array.from(document.querySelectorAll('#selected_work ol li a[data-video]'));

  if (!section || !bg || projectLinks.length === 0) {
    return;
  }

  const desktopCache = new Map();
  const mobileCache = new Map();
  let activeDesktopId = null;
  let activeMobileSlug = null;

  function ensureDesktopWrapper(link) {
    const videoId = link.getAttribute('data-video');
    if (!videoId) return null;
    if (desktopCache.has(videoId)) return desktopCache.get(videoId);

    const wrapper = document.createElement('div');
    wrapper.className = 'bg-media bg-media--desktop';
    if (link.getAttribute('data-video-zoom') === 'true') {
      wrapper.classList.add('video-zoomed');
    }
    wrapper.dataset.videoId = videoId;

    // Instant visual feedback while iframe buffers on first hover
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
    bg.appendChild(wrapper);
    desktopCache.set(videoId, wrapper);
    return wrapper;
  }

  function showDesktopVideo(link) {
    if (mql.matches) return;
    const videoId = link.getAttribute('data-video');
    if (!videoId) return;

    const wrapper = ensureDesktopWrapper(link);
    desktopCache.forEach((el, id) => {
      el.classList.toggle('is-active', id === videoId);
    });
    activeDesktopId = videoId;
    section.classList.add('has-active-bg');
    return wrapper;
  }

  function hideDesktopVideos() {
    if (mql.matches) return;
    desktopCache.forEach((el) => el.classList.remove('is-active'));
    activeDesktopId = null;
    section.classList.remove('has-active-bg');
  }

  function ensureMobileVideo(slug) {
    if (!slug) return null;
    if (mobileCache.has(slug)) return mobileCache.get(slug);

    const wrapper = document.createElement('div');
    wrapper.className = 'bg-media bg-media--mobile';
    wrapper.dataset.mediaSlug = slug;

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
    const target = ensureMobileVideo(slug);
    mobileCache.forEach((entry, key) => {
      const isCurrent = key === slug;
      entry.wrapper.classList.toggle('is-active', isCurrent);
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
    });
    activeMobileSlug = slug;
    section.classList.add('has-active-bg');
    return target;
  }

  function pauseAllMobileMedia() {
    mobileCache.forEach((entry) => {
      entry.wrapper.classList.remove('is-active');
      if (!entry.video.paused) {
        entry.video.pause();
      }
    });
    activeMobileSlug = null;
  }

  // Bind desktop hover + keyboard focus listeners (mouseenter/mouseleave prevent bubbling flicker)
  projectLinks.forEach((link) => {
    link.addEventListener('mouseenter', () => showDesktopVideo(link));
    link.addEventListener('mouseleave', () => hideDesktopVideos());
    link.addEventListener('focus', () => showDesktopVideo(link));
    link.addEventListener('blur', () => hideDesktopVideos());
  });

  // Cleanly switch modes when crossing the 960px breakpoint
  function handleBreakpointChange(e) {
    if (e.matches) {
      desktopCache.forEach((el) => el.classList.remove('is-active'));
      activeDesktopId = null;
    } else {
      pauseAllMobileMedia();
      section.classList.remove('has-active-bg');
    }
  }

  if (typeof mql.addEventListener === 'function') {
    mql.addEventListener('change', handleBreakpointChange);
  }

  // Expose synchronous API for mobile-scroll.js (no polling timers needed)
  window.MASS60Media = {
    isMobile: function () {
      return mql.matches;
    },
    activateMobileMedia: activateMobileMedia,
    pauseAllMobileMedia: pauseAllMobileMedia,
    getActiveDesktopId: function () {
      return activeDesktopId;
    },
    getActiveMobileSlug: function () {
      return activeMobileSlug;
    }
  };
})();
