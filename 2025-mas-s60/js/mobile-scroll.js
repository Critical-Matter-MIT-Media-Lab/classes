// Mobile swipe-to-preview controller for #selected_work
(function () {
  'use strict';

  const MOBILE_QUERY = '(max-width: 960px)';
  const mql = window.matchMedia(MOBILE_QUERY);
  const projectSection = document.querySelector('#selected_work');
  const projectItems = Array.from(document.querySelectorAll('#selected_work ol li'));
  const mobileNavLinks = Array.from(document.querySelectorAll('.mobile-nav a[href^="#"]'));
  const totalProjects = projectItems.length;

  if (!projectSection || totalProjects === 0) {
    return;
  }

  let currentProjectIndex = Math.floor(Math.random() * totalProjects);
  let isLocked = false;
  let touchStartY = 0;
  let lastSwipeTime = 0;
  let scrollTimeout = null;
  const swipeCooldown = 350;
  const swipeThreshold = 30;

  function updateActiveProject(index) {
    currentProjectIndex = Math.max(0, Math.min(totalProjects - 1, index));

    projectItems.forEach((item, i) => {
      const link = item.querySelector('a');
      const isCurrent = i === currentProjectIndex;
      item.classList.toggle('mobile-active', isCurrent);
      if (link) {
        link.classList.toggle('mobile-active', isCurrent);
      }
    });

    const activeLink = projectItems[currentProjectIndex].querySelector('a');
    const slug = activeLink && activeLink.getAttribute('data-media');
    if (slug && window.MASS60Media && mql.matches) {
      window.MASS60Media.activateMobileMedia(slug);
    }
  }

  function isProjectSectionInView() {
    const rect = projectSection.getBoundingClientRect();
    return rect.top <= 80 && rect.bottom >= window.innerHeight - 80;
  }

  function lockScroll() {
    if (isLocked || !mql.matches) return;
    isLocked = true;
    document.body.style.overflow = 'hidden';
  }

  function unlockScroll() {
    if (!isLocked) return;
    isLocked = false;
    document.body.style.overflow = '';
  }

  function handleSwipe(direction) {
    const now = Date.now();
    if (now - lastSwipeTime < swipeCooldown) {
      return false;
    }
    lastSwipeTime = now;

    if (direction === 'down') {
      if (currentProjectIndex < totalProjects - 1) {
        updateActiveProject(currentProjectIndex + 1);
        return true;
      }
      unlockScroll();
      const teamSection = document.querySelector('#team');
      if (teamSection) {
        setTimeout(() => teamSection.scrollIntoView({ behavior: 'smooth' }), 30);
      }
      return false;
    }

    if (direction === 'up') {
      if (currentProjectIndex > 0) {
        updateActiveProject(currentProjectIndex - 1);
        return true;
      }
      unlockScroll();
      return false;
    }

    return false;
  }

  // Allow mobile header jump links (Team / Students) to escape the swipe lock immediately
  mobileNavLinks.forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      unlockScroll();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // On mobile: tapping an inactive project previews it first; tapping the active project opens YouTube
  projectItems.forEach((item, index) => {
    const link = item.querySelector('a');
    if (!link) return;
    link.addEventListener('click', (e) => {
      if (!mql.matches) return;
      if (index !== currentProjectIndex) {
        e.preventDefault();
        updateActiveProject(index);
      }
    });
  });

  document.addEventListener(
    'touchstart',
    (e) => {
      if (!mql.matches) return;
      touchStartY = e.touches[0].clientY;
      if (isProjectSectionInView() && !isLocked) {
        lockScroll();
      }
    },
    { passive: true }
  );

  document.addEventListener(
    'touchmove',
    (e) => {
      if (!mql.matches || !isLocked) return;
      e.preventDefault();
    },
    { passive: false }
  );

  document.addEventListener(
    'touchend',
    (e) => {
      if (!mql.matches || !isLocked) return;
      const touchEndY = e.changedTouches[0].clientY;
      const deltaY = touchStartY - touchEndY;
      if (Math.abs(deltaY) > swipeThreshold) {
        handleSwipe(deltaY > 0 ? 'down' : 'up');
      }
    },
    { passive: true }
  );

  window.addEventListener(
    'scroll',
    () => {
      if (!mql.matches || isLocked) return;
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        if (isProjectSectionInView()) {
          lockScroll();
          updateActiveProject(currentProjectIndex);
        }
      }, 150);
    },
    { passive: true }
  );

  function syncMode() {
    if (mql.matches) {
      updateActiveProject(currentProjectIndex);
      if (isProjectSectionInView()) {
        lockScroll();
      }
    } else {
      unlockScroll();
      projectItems.forEach((item) => {
        item.classList.remove('mobile-active');
        const link = item.querySelector('a');
        if (link) link.classList.remove('mobile-active');
      });
    }
  }

  if (typeof mql.addEventListener === 'function') {
    mql.addEventListener('change', syncMode);
  }

  syncMode();
})();
