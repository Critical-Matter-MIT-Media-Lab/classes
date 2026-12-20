// Responsive project background media controller + full-video lightbox modal
// Desktop (> 960px): lazy YouTube-nocookie embed (if data-video set) OR lazy local compressed MP4 loop on hover/focus
// Mobile (<= 960px): lazy compressed MP4 looping background videos (only active video loads/plays)
// Click: opens external URL (if https://) OR plays local full-length MP4 in an accessible dark lightbox modal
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

  function getProjectTitle(link) {
    const titleNode = link.childNodes[0];
    return titleNode ? titleNode.textContent.trim() : 'Project';
  }

  function getProjectAuthors(link) {
    const authorsEl = link.querySelector('.project-authors');
    return authorsEl ? authorsEl.textContent.trim() : '';
  }

  function buildPlaceholderStage(link, modeLabel) {
    const stage = document.createElement('div');
    stage.className = 'bg-placeholder';
    const accent = link.getAttribute('data-accent');
    if (accent) {
      stage.style.setProperty('--accent', accent);
    }
    const label = document.createElement('span');
    label.className = 'bg-placeholder-label';
    label.textContent = getProjectTitle(link) + ' · ' + modeLabel;
    stage.appendChild(label);
    return stage;
  }

  function createLoopVideo(slug) {
    const video = document.createElement('video');
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'none';
    video.poster = 'media/' + slug + '-poster.webp';
    video.src = 'media/' + slug + '.mp4';
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    return video;
  }

  function ensureDesktopEntry(link) {
    const slug = link.getAttribute('data-media');
    const videoId = (link.getAttribute('data-video') || '').trim();
    const stillSrc = (link.getAttribute('data-still') || '').trim();
    const isPlaceholder = link.getAttribute('data-placeholder') === 'true';
    const key = videoId || (stillSrc ? 'still:' + slug : isPlaceholder ? 'placeholder:' + slug : 'local:' + slug);
    if (desktopCache.has(key)) return { key, entry: desktopCache.get(key) };

    const wrapper = document.createElement('div');
    wrapper.className = 'bg-media bg-media--desktop';
    if (link.getAttribute('data-video-zoom') === 'true') {
      wrapper.classList.add('video-zoomed');
    }
    wrapper.dataset.mediaKey = key;

    let video = null;

    if (stillSrc) {
      const img = document.createElement('img');
      img.className = 'bg-still';
      img.alt = '';
      img.decoding = 'async';
      img.src = stillSrc;
      wrapper.appendChild(img);
    } else if (isPlaceholder) {
      wrapper.appendChild(buildPlaceholderStage(link, 'Preview Pending'));
    } else if (videoId) {
      const thumb = document.createElement('img');
      thumb.className = 'bg-thumb';
      thumb.alt = '';
      thumb.decoding = 'async';
      thumb.src = slug
        ? 'media/' + slug + '-poster.webp'
        : 'https://i.ytimg.com/vi/' + encodeURIComponent(videoId) + '/hqdefault.jpg';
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
    } else {
      video = createLoopVideo(slug);
      wrapper.appendChild(video);
    }

    bg.appendChild(wrapper);
    const entry = { wrapper, video, loaded: false };
    desktopCache.set(key, entry);
    return { key, entry };
  }

  function showDesktopVideo(link) {
    if (mql.matches) return;
    const { key } = ensureDesktopEntry(link);
    desktopCache.forEach((entry, k) => {
      const isCurrent = k === key;
      entry.wrapper.classList.toggle('is-active', isCurrent);
      if (entry.video) {
        if (isCurrent) {
          if (!entry.loaded) {
            entry.video.preload = 'auto';
            entry.video.load();
            entry.loaded = true;
          }
          const p = entry.video.play();
          if (p && typeof p.catch === 'function') p.catch(function () {});
        } else if (!entry.video.paused) {
          entry.video.pause();
        }
      }
    });
    activeDesktopKey = key;
    section.classList.add('has-active-bg');
  }

  function hideDesktopVideos() {
    if (mql.matches) return;
    desktopCache.forEach((entry) => {
      entry.wrapper.classList.remove('is-active');
      if (entry.video && !entry.video.paused) {
        entry.video.pause();
      }
    });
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
    const stillSrc = link ? (link.getAttribute('data-still') || '').trim() : '';
    const isPlaceholder = !link || link.getAttribute('data-placeholder') === 'true';

    const wrapper = document.createElement('div');
    wrapper.className = 'bg-media bg-media--mobile';
    wrapper.dataset.mediaSlug = slug;

    if (stillSrc) {
      const img = document.createElement('img');
      img.className = 'bg-still';
      img.alt = '';
      img.decoding = 'async';
      img.src = stillSrc;
      wrapper.appendChild(img);
      bg.appendChild(wrapper);
      const entry = { wrapper, video: null, loaded: true };
      mobileCache.set(slug, entry);
      return entry;
    }

    if (isPlaceholder) {
      wrapper.appendChild(buildPlaceholderStage(link, 'Preview Pending'));
      bg.appendChild(wrapper);
      const entry = { wrapper, video: null, loaded: true };
      mobileCache.set(slug, entry);
      return entry;
    }

    const video = createLoopVideo(slug);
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

  // Lightbox modal for full-length local project films (used when no external YouTube URL is set)
  let modalEl = null;
  let modalVideo = null;
  let modalTitle = null;
  let modalAuthors = null;
  let lastFocusedLink = null;

  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement('div');
    modalEl.className = 'video-modal';
    modalEl.setAttribute('role', 'dialog');
    modalEl.setAttribute('aria-modal', 'true');
    modalEl.setAttribute('aria-label', 'Project film player');
    modalEl.hidden = true;

    modalEl.innerHTML =
      '<div class="video-modal__backdrop" data-modal-close></div>' +
      '<div class="video-modal__dialog">' +
      '  <div class="video-modal__header">' +
      '    <div class="video-modal__meta">' +
      '      <h3 class="video-modal__title"></h3>' +
      '      <p class="video-modal__authors"></p>' +
      '    </div>' +
      '    <button type="button" class="video-modal__close" aria-label="Close video" data-modal-close>&times;</button>' +
      '  </div>' +
      '  <video class="video-modal__player" controls playsinline preload="metadata"></video>' +
      '</div>';

    document.body.appendChild(modalEl);
    modalVideo = modalEl.querySelector('.video-modal__player');
    modalTitle = modalEl.querySelector('.video-modal__title');
    modalAuthors = modalEl.querySelector('.video-modal__authors');

    modalEl.addEventListener('click', (e) => {
      if (e.target && e.target.hasAttribute('data-modal-close')) {
        closeModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalEl && !modalEl.hidden) {
        closeModal();
      }
    });

    return modalEl;
  }

  function openModal(link) {
    const fullSrc = link.getAttribute('data-full-video');
    if (!fullSrc) return;
    ensureModal();
    lastFocusedLink = link;

    hideDesktopVideos();
    pauseAllMobileMedia();

    const slug = link.getAttribute('data-media');
    modalTitle.textContent = getProjectTitle(link);
    modalAuthors.textContent = getProjectAuthors(link);
    modalVideo.poster = slug ? 'media/' + slug + '-poster.webp' : '';
    modalVideo.src = fullSrc;
    modalEl.hidden = false;
    document.body.classList.add('is-modal-open');

    const closeBtn = modalEl.querySelector('.video-modal__close');
    if (closeBtn) closeBtn.focus();

    const p = modalVideo.play();
    if (p && typeof p.catch === 'function') p.catch(function () {});
  }

  function closeModal() {
    if (!modalEl || modalEl.hidden) return;
    modalVideo.pause();
    modalVideo.removeAttribute('src');
    modalVideo.load();
    modalEl.hidden = true;
    document.body.classList.remove('is-modal-open');
    if (lastFocusedLink) {
      lastFocusedLink.focus();
      lastFocusedLink = null;
    }
  }

  projectLinks.forEach((link) => {
    link.addEventListener('mouseenter', () => showDesktopVideo(link));
    link.addEventListener('mouseleave', () => hideDesktopVideos());
    link.addEventListener('focus', () => showDesktopVideo(link));
    link.addEventListener('blur', () => hideDesktopVideos());
    link.addEventListener('click', (e) => {
      if (e.defaultPrevented) return;
      // On mobile, first tap on an inactive item previews it via mobile-scroll.js instead of opening the modal
      if (mql.matches && !link.classList.contains('mobile-active')) {
        return;
      }
      const href = (link.getAttribute('href') || '').trim();
      const fullSrc = (link.getAttribute('data-full-video') || '').trim();
      if (fullSrc && !/^https?:\/\//i.test(href)) {
        e.preventDefault();
        openModal(link);
        return;
      }
      if (link.getAttribute('data-placeholder') === 'true' && href === '#selected_work') {
        e.preventDefault();
      }
    });
  });

  function handleBreakpointChange(e) {
    if (e.matches) {
      desktopCache.forEach((entry) => {
        entry.wrapper.classList.remove('is-active');
        if (entry.video && !entry.video.paused) entry.video.pause();
      });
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
    isModalOpen: function () {
      return Boolean(modalEl && !modalEl.hidden);
    },
    activateMobileMedia: activateMobileMedia,
    pauseAllMobileMedia: pauseAllMobileMedia,
    openModal: openModal,
    closeModal: closeModal,
    getActiveDesktopKey: function () {
      return activeDesktopKey;
    },
    getActiveMobileSlug: function () {
      return activeMobileSlug;
    }
  };
})();
