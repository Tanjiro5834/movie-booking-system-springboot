const STORAGE_KEY = "cinereserve_theme";

function getPreferredTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(STORAGE_KEY, theme);

  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.innerHTML =
      theme === "dark"
        ? `<span>☀️</span><span class="hidden sm:inline">Light</span>`
        : `<span>🌙</span><span class="hidden sm:inline">Dark</span>`;
    btn.setAttribute(
      "aria-label",
      `Switch to ${theme === "dark" ? "light" : "dark"} mode`,
    );
  });
}

applyTheme(getPreferredTheme());

document.addEventListener("DOMContentLoaded", () => {
  applyTheme(getPreferredTheme());

  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const current =
        document.documentElement.getAttribute("data-theme") || "light";
      applyTheme(current === "dark" ? "light" : "dark");
    });
  });
});
