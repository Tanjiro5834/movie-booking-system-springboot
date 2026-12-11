import { api } from "./api.js";
import {
  renderEmpty,
  renderLoading,
  showToast,
  escapeHtml,
  getStatusClass,
} from "./ui.js";

const historyContainer = document.getElementById("history");
const lookupForm = document.getElementById("lookupBookingForm");
const emailInput = document.getElementById("emailInput");

let currentEmail = "";

function maskEmail(email) {
  const clean = String(email ?? "").trim();
  const atIndex = clean.indexOf("@");
  if (atIndex <= 1) return clean || "N/A";
  const local = clean.slice(0, atIndex);
  const domain = clean.slice(atIndex);
  return `${local[0]}${"*".repeat(Math.min(local.length - 1, 4))}${domain}`;
}

function getBookingId(booking) {
  return booking?.id ?? "—";
}

function formatShowtime(booking) {
  return (
    booking?.scheduleStartTime ??
    booking?.showTime ??
    booking?.startTime ??
    (booking?.scheduleId ? `Schedule #${booking.scheduleId}` : "N/A")
  );
}

function bookingTemplate(booking) {
  const id = booking?.id;
  const status = String(booking?.status ?? "UNKNOWN").toUpperCase();
  const canCancel = status !== "CANCELLED" && status !== "COMPLETED";
  const rawEmail = booking?.customerEmail ?? booking?.email ?? currentEmail;

  return `
    <article class="booking-card">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p class="text-xs uppercase tracking-[0.22em] text-[var(--text-subtle)]">Ticket</p>
          <h3 class="text-xl font-semibold tracking-tight mt-1">Booking #${escapeHtml(getBookingId(booking))}</h3>
        </div>

        <div class="flex items-center gap-2.5">
          <span class="status-badge ${getStatusClass(status)}">${escapeHtml(status)}</span>
          ${
            canCancel && id != null
              ? `<button type="button" class="secondary-btn text-xs py-1.5 px-3 text-red-500 border-red-500/30 hover:bg-red-500/10 cancel-ticket-btn" data-booking-id="${escapeHtml(id)}">Cancel Ticket</button>`
              : ""
          }
        </div>
      </div>

      <div class="grid md:grid-cols-2 gap-4 mt-5 text-sm text-[var(--text-muted)]">
        <div class="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
          <p class="text-[var(--text-subtle)] mb-2 uppercase tracking-[0.16em] text-[11px]">Customer</p>
          <p class="font-medium text-[var(--text)]">${escapeHtml(booking?.customerName ?? "N/A")}</p>
          <p class="mt-1">${escapeHtml(maskEmail(rawEmail))}</p>
        </div>

        <div class="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
          <p class="text-[var(--text-subtle)] mb-2 uppercase tracking-[0.16em] text-[11px]">Schedule &amp; Ticket</p>
          <p class="font-medium text-[var(--text)]">${escapeHtml(booking?.movieTitle ?? "N/A")}</p>
          <p class="mt-1">Showtime: ${escapeHtml(formatShowtime(booking))}</p>
          <p class="mt-1">Seat: ${escapeHtml(booking?.seatLabel ?? "N/A")}</p>
          <p class="mt-1">Amount: ₱${escapeHtml(Number(booking?.amount ?? 0).toFixed(2))}</p>
        </div>
      </div>
    </article>
  `;
}

function bindCancelButtons() {
  historyContainer?.querySelectorAll(".cancel-ticket-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const bookingId = btn.dataset.bookingId;
      if (!bookingId || !currentEmail) return;

      const confirmed = window.confirm(
        `Cancel Booking #${bookingId}? This action cannot be undone.`,
      );
      if (!confirmed) return;

      try {
        await api.post(
          `/api/bookings/${encodeURIComponent(bookingId)}/cancel?email=${encodeURIComponent(currentEmail)}`,
        );
        showToast(`Booking #${bookingId} cancelled.`);
        await loadHistoryByEmail(currentEmail);
      } catch (error) {
        showToast(error.message || "Failed to cancel ticket.", "error");
      }
    });
  });
}

async function loadHistoryByEmail(email) {
  const cleanEmail = String(email ?? "").trim();
  if (!cleanEmail) {
    renderEmpty(
      historyContainer,
      "Enter an email address to view your bookings.",
    );
    return;
  }

  currentEmail = cleanEmail;

  try {
    renderLoading(historyContainer, "Loading your bookings...");
    const bookings = await api.get(
      `/api/bookings/customer?email=${encodeURIComponent(cleanEmail)}`,
    );

    if (!Array.isArray(bookings) || !bookings.length) {
      return renderEmpty(
        historyContainer,
        "No bookings found for this email address.",
      );
    }

    historyContainer.innerHTML = bookings.map(bookingTemplate).join("");
    bindCancelButtons();
  } catch (error) {
    renderEmpty(historyContainer, "Unable to load bookings right now.");
    showToast(error.message || "Failed to load bookings.", "error");
  }
}

lookupForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  loadHistoryByEmail(emailInput?.value ?? "");
});

if (window.location.search) {
  window.history.replaceState({}, document.title, window.location.pathname);
}

renderEmpty(
  historyContainer,
  "Enter your email address above to view all your tickets.",
);
