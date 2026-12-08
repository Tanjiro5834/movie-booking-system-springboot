const STORAGE_KEY = "cinereserve_theme";

const ICON_SUN = `
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"
       stroke="currentColor" stroke-width="2" stroke-linecap="round"
       stroke-linejoin="round" class="w-[18px] h-[18px]">
    <circle cx="12" cy="12" r="4"/>
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41
             M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
  </svg>`;

const ICON_MOON = `
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"
       stroke="currentColor" stroke-width="2" stroke-linecap="round"
       stroke-linejoin="round" class="w-[18px] h-[18px]">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
  </svg>`;

function currentTheme() {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function paintToggle(btn) {
  const theme = currentTheme();
  btn.innerHTML = theme === "dark" ? ICON_SUN : ICON_MOON;
  btn.setAttribute(
    "aria-label",
    theme === "dark" ? "Switch to light theme" : "Switch to dark theme",
  );
  btn.setAttribute("title", btn.getAttribute("aria-label"));
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch (e) {}
  document.querySelectorAll("[data-theme-toggle]").forEach(paintToggle);
}

export function initTheme() {
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    paintToggle(btn);
    btn.addEventListener("click", () => {
      applyTheme(currentTheme() === "dark" ? "light" : "dark");
    });
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initTheme, { once: true });
} else {
  initTheme();
}
