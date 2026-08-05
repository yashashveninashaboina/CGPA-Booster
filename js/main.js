/**
 * Common Logic for CGPA Booster Application.
 * Manages Dark Mode, sidebar toggles, common profile headers, and toast notifications.
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // Initialize Dark Mode Preference
  initTheme();

  // Populate Global Profile Info in Headers
  updateGlobalProfileUI();

  // Bind Common Event Listeners
  bindCommonEvents();

  // Highlight Current Menu Link
  highlightActiveMenu();
});

/**
 * Theme Management: Toggles light-mode class on HTML root element.
 * Persists value directly in localStorage.
 */
function initTheme() {
  const isLight = localStorage.getItem('theme_light') === 'true';
  if (isLight) {
    document.documentElement.classList.add('light-mode');
  } else {
    document.documentElement.classList.remove('light-mode');
  }
}

function toggleTheme() {
  const isLight = document.documentElement.classList.toggle('light-mode');
  localStorage.setItem('theme_light', isLight);
  showToast(isLight ? 'Switched to Light Mode' : 'Switched to Dark Mode', 'info');
}

/**
 * Synchronizes the user profile details (avatar, name, and current major/semester)
 * across the header bar and sidebar.
 */
function updateGlobalProfileUI() {
  if (!window.AppDB) return;

  const profile = window.AppDB.getProfile();
  
  // Update header navigation widget elements
  const navNameEl = document.querySelector('.nav-profile-name');
  const navSemEl = document.querySelector('.nav-profile-semester');
  const navAvatarEl = document.querySelector('.nav-avatar');

  if (navNameEl) navNameEl.textContent = profile.name;
  if (navSemEl) navSemEl.textContent = profile.currentSemester;
  if (navAvatarEl) {
    navAvatarEl.src = getAvatarPath(profile.avatar);
    navAvatarEl.alt = profile.name;
  }

  // Update sidebar elements (if present on the page)
  const sidebarNameEl = document.querySelector('.sidebar-name');
  const sidebarMajorEl = document.querySelector('.sidebar-major');
  const sidebarSemEl = document.querySelector('.sidebar-badge');
  const sidebarAvatarEl = document.querySelector('.sidebar-avatar');

  if (sidebarNameEl) sidebarNameEl.textContent = profile.name;
  if (sidebarMajorEl) sidebarMajorEl.textContent = profile.major;
  if (sidebarSemEl) sidebarSemEl.textContent = profile.currentSemester;
  if (sidebarAvatarEl) {
    sidebarAvatarEl.src = getAvatarPath(profile.avatar);
    sidebarAvatarEl.alt = profile.name;
  }
}

/**
 * Translates the avatar identifier into a data URI containing SVG graphic contents.
 * This guarantees zero network dependencies and high visual quality.
 */
function getAvatarPath(avatarId) {
  const svgTemplates = {
    'avatar-grad': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#6366F1;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#8B5CF6;stop-opacity:1" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="50" fill="url(#grad1)"/>
      <path d="M50 20 L80 35 L50 50 L20 35 Z" fill="#FFF"/>
      <path d="M30 40 L30 65 C30 75, 70 75, 70 65 L70 40" fill="none" stroke="#FFF" stroke-width="4"/>
      <path d="M75 37 L75 55 L78 55 L78 37" fill="#F59E0B"/>
      <polygon points="73,55 80,55 76.5,62" fill="#F59E0B"/>
    </svg>`,
    'avatar-code': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <defs>
        <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#06B6D4;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#3B82F6;stop-opacity:1" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="50" fill="url(#grad2)"/>
      <path d="M35 40 L25 50 L35 60" fill="none" stroke="#FFF" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M65 40 L75 50 L65 60" fill="none" stroke="#FFF" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M55 35 L45 65" fill="none" stroke="#FFF" stroke-width="6" stroke-linecap="round"/>
    </svg>`,
    'avatar-book': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <defs>
        <linearGradient id="grad3" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#10B981;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#059669;stop-opacity:1" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="50" fill="url(#grad3)"/>
      <path d="M25 35 Q50 45 75 35 L75 65 Q50 75 25 65 Z" fill="#FFF"/>
      <path d="M50 42 L50 69" fill="none" stroke="#E2E8F0" stroke-width="4"/>
      <path d="M25 35 L25 65" fill="none" stroke="#E2E8F0" stroke-width="4"/>
      <path d="M75 35 L75 65" fill="none" stroke="#E2E8F0" stroke-width="4"/>
    </svg>`,
    'avatar-rocket': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <defs>
        <linearGradient id="grad4" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#EF4444;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#F59E0B;stop-opacity:1" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="50" fill="url(#grad4)"/>
      <path d="M50 20 C60 40 60 60 50 75 C40 60 40 40 50 20 Z" fill="#FFF"/>
      <path d="M50 20 L50 75" fill="none" stroke="#E2E8F0" stroke-width="2"/>
      <path d="M43 55 L32 63 L35 48 Z" fill="#FFF"/>
      <path d="M57 55 L68 63 L65 48 Z" fill="#FFF"/>
      <circle cx="50" cy="42" r="5" fill="#EF4444"/>
      <path d="M47 75 L50 85 L53 75 Z" fill="#F59E0B"/>
    </svg>`
  };

  const svgString = svgTemplates[avatarId] || svgTemplates['avatar-grad'];
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svgString);
}

/**
 * Event bindings shared across multiple pages.
 */
function bindCommonEvents() {
  // Theme Toggle click handler
  const themeToggleBtns = document.querySelectorAll('.theme-toggle');
  themeToggleBtns.forEach(btn => {
    btn.addEventListener('click', toggleTheme);
  });

  // Mobile Hamburger menu handler
  const hamburger = document.querySelector('.hamburger');
  const sidebar = document.querySelector('.sidebar');
  if (hamburger && sidebar) {
    hamburger.addEventListener('click', () => {
      sidebar.classList.toggle('active');
      hamburger.classList.toggle('active');
      
      // Animate hamburger bars
      const spans = hamburger.querySelectorAll('span');
      if (hamburger.classList.contains('active')) {
        spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(5px, -6px)';
      } else {
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      }
    });

    // Close sidebar if clicking outside
    document.addEventListener('click', (e) => {
      if (!sidebar.contains(e.target) && !hamburger.contains(e.target) && sidebar.classList.contains('active')) {
        sidebar.classList.remove('active');
        hamburger.classList.remove('active');
        const spans = hamburger.querySelectorAll('span');
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      }
    });
  }

  // Handle updates to profile variables triggered from settings page
  window.addEventListener('databaseUpdated', () => {
    updateGlobalProfileUI();
  });
}

/**
 * Highlights navigation items corresponding to the current active html file.
 */
function highlightActiveMenu() {
  const currentPath = window.location.pathname;
  const pageName = currentPath.substring(currentPath.lastIndexOf('/') + 1);

  // Selector for both top nav links and sidebar links
  const links = document.querySelectorAll('.nav-link, .sidebar-menu-item');

  links.forEach(item => {
    let href = '';
    if (item.tagName === 'A') {
      href = item.getAttribute('href');
    } else {
      const anchor = item.querySelector('a');
      if (anchor) href = anchor.getAttribute('href');
    }

    if (!href) return;
    
    // Normalize relative paths (e.g. "../index.html" or "pages/dashboard.html")
    const cleanHref = href.substring(href.lastIndexOf('/') + 1);

    if (pageName === cleanHref || (pageName === '' && cleanHref === 'index.html')) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });
}

/**
 * Dynamic toast notification generator.
 * Creates clean sliding elements in bottom-right corner.
 * @param {string} message Text to display
 * @param {'success'|'error'|'warning'|'info'} type Styled banner preset
 */
function showToast(message, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  // Custom Icon based on Notification Type
  let icon = '';
  if (type === 'success') {
    icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
  } else if (type === 'error') {
    icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;
  } else if (type === 'warning') {
    icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`;
  } else {
    // Info
    icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
  }

  toast.innerHTML = `
    <span class="toast-icon">${icon}</span>
    <span class="toast-message">${message}</span>
  `;

  container.appendChild(toast);

  // Auto-remove with fade-out
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.4s ease';
    setTimeout(() => {
      toast.remove();
      if (container.children.length === 0) {
        container.remove();
      }
    }, 400);
  }, 3000);
}

// Make helper functions available to specific scripts as well
window.showToast = showToast;
window.getAvatarPath = getAvatarPath;
window.updateGlobalProfileUI = updateGlobalProfileUI;
