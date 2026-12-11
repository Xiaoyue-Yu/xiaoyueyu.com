const views = Array.from(document.querySelectorAll('[data-view]'));
const viewLinks = Array.from(document.querySelectorAll('[data-view-link]'));
const overlayLayer = document.querySelector('[data-overlay-layer]');
const overlays = Array.from(document.querySelectorAll('[data-overlay]'));
const menuToggle = document.querySelector('[data-menu-toggle]');
const mobileMenu = document.querySelector('#mobile-menu');
const galleryOverlay = document.querySelector('[data-overlay="gallery"]');
const galleryImage = document.querySelector('.image-viewer-img');
const liveStatus = document.querySelector('[data-live-status]');
const backgroundElements = Array.from(document.querySelectorAll('.site-shell, .desktop-nav, .mobile-header, .mobile-menu, .site-footer, .skip-link'));
const siteTitle = 'Xiaoyue “Helen” Yu';
let activeGalleryGroup = [];
let activeGalleryIndex = 0;
let overlayOpener = null;

function closeMenu(restoreFocus = false) {
  if (!mobileMenu || !menuToggle) return;
  const wasOpen = !mobileMenu.hidden;
  mobileMenu.hidden = true;
  menuToggle.setAttribute('aria-expanded', 'false');
  if (wasOpen && restoreFocus) menuToggle.focus();
}

function closeOverlay(restoreFocus = true) {
  if (!overlayLayer || overlayLayer.hidden) return;
  overlayLayer.hidden = true;
  overlays.forEach(overlay => { overlay.hidden = true; });
  backgroundElements.forEach(element => { element.inert = false; });
  document.body.classList.remove('has-overlay');
  if (restoreFocus && overlayOpener?.isConnected) overlayOpener.focus({ preventScroll: true });
  overlayOpener = null;
}

function setActiveView(target, shouldPush = true, shouldFocus = shouldPush) {
  const nextView = views.find(view => view.dataset.view === target) || views.find(view => view.dataset.view === 'overview');
  const name = nextView.dataset.view;
  const parent = nextView.dataset.parentView || (name.startsWith('game-jam-') ? 'game-jam' : name);
  closeOverlay(false);
  closeMenu();
  views.forEach(view => {
    const active = view === nextView;
    view.classList.toggle('active', active);
    view.hidden = !active;
  });
  viewLinks.forEach(link => {
    const inNavigation = Boolean(link.closest('.desktop-nav, .mobile-menu'));
    const active = link.dataset.viewLink === (inNavigation ? parent : name);
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (shouldPush && window.location.hash !== `#${name}`) {
    history.pushState({ view: name }, '', `#${name}`);
  }
  const heading = nextView.querySelector('h1, h2');
  document.title = name === 'overview'
    ? `${siteTitle} | Human–AI Interaction & Learning`
    : `${heading?.textContent.trim() || name} | ${siteTitle}`;
  window.scrollTo(0, 0);
  if (shouldFocus && heading) {
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }
}

function openOverlay(name) {
  const overlay = overlays.find(item => item.dataset.overlay === name);
  if (!overlay || !overlayLayer) return;
  overlayOpener = document.activeElement;
  closeMenu();
  overlays.forEach(item => { item.hidden = item !== overlay; });
  overlayLayer.classList.toggle('is-gallery-open', name === 'gallery');
  overlayLayer.hidden = false;
  document.body.classList.add('has-overlay');
  backgroundElements.forEach(element => { element.inert = true; });
  overlay.querySelector('[data-close-overlay]')?.focus();
}

function setGalleryImage(index) {
  const image = activeGalleryGroup[index]?.querySelector('img');
  if (!image || !galleryImage) return;
  activeGalleryIndex = index;
  galleryImage.src = image.currentSrc || image.src;
  galleryImage.alt = image.alt;
  galleryOverlay.setAttribute('aria-label', `Image ${index + 1} of ${activeGalleryGroup.length}: ${image.alt}`);
  liveStatus.textContent = `Image ${index + 1} of ${activeGalleryGroup.length}`;
}

function moveGallery(direction) {
  if (activeGalleryGroup.length < 2) return;
  setGalleryImage((activeGalleryIndex + direction + activeGalleryGroup.length) % activeGalleryGroup.length);
}

viewLinks.forEach(link => {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    setActiveView(link.dataset.viewLink);
  });
});

document.querySelectorAll('[data-open-overlay]').forEach(button => {
  button.addEventListener('click', () => openOverlay(button.dataset.openOverlay));
});
document.querySelectorAll('[data-close-overlay]').forEach(button => {
  button.addEventListener('click', () => closeOverlay());
});
document.querySelectorAll('[data-gallery-item]').forEach(button => {
  button.addEventListener('click', () => {
    const group = button.closest('.archive-gallery, .case-study');
    activeGalleryGroup = group ? Array.from(group.querySelectorAll('[data-gallery-item]')) : [button];
    galleryOverlay.classList.toggle('is-single', activeGalleryGroup.length < 2);
    setGalleryImage(Math.max(0, activeGalleryGroup.indexOf(button)));
    openOverlay('gallery');
  });
});
galleryOverlay?.querySelector('[data-gallery-prev]')?.addEventListener('click', () => moveGallery(-1));
galleryOverlay?.querySelector('[data-gallery-next]')?.addEventListener('click', () => moveGallery(1));
overlayLayer?.addEventListener('click', event => {
  if (event.target === overlayLayer) closeOverlay();
});
menuToggle?.addEventListener('click', () => {
  const open = mobileMenu.hidden;
  mobileMenu.hidden = !open;
  menuToggle.setAttribute('aria-expanded', String(open));
});
document.addEventListener('click', event => {
  if (!event.target.closest('#mobile-menu, [data-menu-toggle]')) closeMenu();
});
const desktopMedia = window.matchMedia('(min-width: 901px)');
desktopMedia.addEventListener('change', event => { if (event.matches) closeMenu(); });

window.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeOverlay();
    closeMenu(true);
    return;
  }
  const dialog = overlays.find(overlay => !overlay.hidden);
  if (!dialog) return;
  if (event.key === 'Tab') {
    const focusable = Array.from(dialog.querySelectorAll('a[href], button, [tabindex="0"]'))
      .filter(element => !element.disabled && element.getClientRects().length);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }
  if (dialog === galleryOverlay && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
    event.preventDefault();
    moveGallery(event.key === 'ArrowLeft' ? -1 : 1);
  }
});

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* Try the selection fallback when clipboard permission is unavailable. */ }
  const focused = document.activeElement;
  const helper = document.createElement('textarea');
  helper.value = text;
  helper.setAttribute('readonly', '');
  helper.style.cssText = 'position:fixed;opacity:0';
  document.body.appendChild(helper);
  let copied = false;
  try {
    helper.select();
    copied = document.execCommand('copy');
  } catch { /* The email address remains available as a mailto link. */ }
  finally {
    helper.remove();
    focused?.focus({ preventScroll: true });
  }
  return copied;
}

document.querySelectorAll('[data-copy-email]').forEach(button => {
  const label = button.querySelector('[data-copy-label]');
  let resetTimer;
  button.addEventListener('click', async () => {
    const copied = await copyText(button.dataset.copyEmail);
    liveStatus.textContent = copied ? 'Email address copied.' : 'Could not copy. You can select the email address or open the email link.';
    label.textContent = copied ? 'Copied!' : 'Try again';
    button.classList.toggle('is-copied', copied);
    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      label.textContent = 'Copy email';
      button.classList.remove('is-copied');
    }, 1800);
  });
});

window.addEventListener('hashchange', () => setActiveView(window.location.hash.slice(1), false, true));
setActiveView(window.location.hash.slice(1), false, false);
