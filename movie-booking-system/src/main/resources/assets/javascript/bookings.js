import { api } from "./api.js";
import { renderEmpty, renderLoading, showToast, escapeHtml, getStatusClass } from "./ui.js";

const historyContainer = document.getElementById("history");
const emailInput = document.getElementById("emailInput");
const searchHistoryBtn = document.getElementById("searchHistoryBtn");

function getBookingId(booking) {
  return booking?.id ?? "—";
}

function bookingTemplate(booking) {
  const status = booking?.status ?? "UNKNOWN";

  return `
    <article class="booking-card">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p class="text-xs uppercase tracking-[0.22em] text-white/40">Booking</p>
          <h3 class="text-xl font-semibold tracking-tight mt-2">Booking #${escapeHtml(getBookingId(booking))}</h3>
        </div>

        <span class="status-badge ${getStatusClass(status)}">${escapeHtml(status)}</span>
      </div>

      <div class="grid md:grid-cols-2 gap-4 mt-5 text-sm text-white/70">
        <div class="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
          <p class="text-white/40 mb-2 uppercase tracking-[0.16em] text-[11px]">Customer</p>
          <p>${escapeHtml(booking?.customerName ?? "N/A")}</p>
          <p class="mt-1">${escapeHtml(booking?.email ?? "N/A")}</p>
        </div>

        <div class="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
          <p class="text-white/40 mb-2 uppercase tracking-[0.16em] text-[11px]">Details</p>
          <p>Schedule ID: ${escapeHtml(booking?.scheduleId ?? "N/A")}</p>
          <p class="mt-1">Seats: ${escapeHtml(
            Array.isArray(booking?.seatIds) ? booking.seatIds.join(", ") : "N/A"
          )}</p>
        </div>
      </div>
    </article>
  `;
}

async function loadHistoryByEmail(email) {
  if (!email) {
    renderEmpty(historyContainer, "Enter an email to search booking history.");
    return;
  }

  try {
    renderLoading(historyContainer, "Loading booking history...");
    const bookings = await api.get(`/api/bookings/customer?email=${encodeURIComponent(email)}`);

    if (!Array.isArray(bookings) || !bookings.length) {
      return renderEmpty(historyContainer, "No booking history found for this email.");
    }

    historyContainer.innerHTML = bookings.map(bookingTemplate).join("");
  } catch (error) {
    renderEmpty(historyContainer, "Failed to load booking history.");
    showToast(error.message || "Failed to load booking history.", "error");
  }
}

searchHistoryBtn?.addEventListener("click", () => {
  loadHistoryByEmail(emailInput.value.trim());
});

const params = new URLSearchParams(window.location.search);
const emailFromQuery = params.get("email");

if (emailFromQuery && emailInput) {
  emailInput.value = emailFromQuery;
  loadHistoryByEmail(emailFromQuery);
}