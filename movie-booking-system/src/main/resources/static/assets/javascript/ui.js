export function renderLoading(element, message = "Loading...") {
  element.innerHTML = `<div class="loading-state">${message}</div>`;
}

export function renderEmpty(element, message = "Nothing to display.") {
  element.innerHTML = `<div class="empty-state">${message}</div>`;
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function showToast(message, type = "success") {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <div class="font-semibold mb-1">${type === "success" ? "Success" : "Error"}</div>
    <div class="text-sm text-white/75">${escapeHtml(message)}</div>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3200);
}

export function getStatusClass(status) {
  const value = String(status || "").toLowerCase();

  if (["active", "confirmed"].includes(value)) return "status-active";
  if (["inactive", "cancelled"].includes(value)) return "status-inactive";
  if (["pending"].includes(value)) return "status-pending";
  return "";
}