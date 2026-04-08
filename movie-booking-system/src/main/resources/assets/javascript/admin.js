import { api } from "./api.js";
import { renderEmpty, renderLoading, showToast, escapeHtml, getStatusClass } from "./ui.js";

const adminMovies = document.getElementById("adminMovies");
const adminSchedules = document.getElementById("adminSchedules");
const adminSeats = document.getElementById("adminSeats");
const adminBookings = document.getElementById("adminBookings");

function movieTemplate(movie) {
  return `
    <article class="admin-card">
      <div class="flex items-start justify-between gap-4">
        <div>
          <h3 class="text-lg font-semibold">${escapeHtml(movie?.title ?? movie?.name ?? "Untitled Movie")}</h3>
          <p class="text-white/55 mt-2">${escapeHtml(movie?.description ?? "No description available.")}</p>
        </div>
        <span class="status-badge ${getStatusClass(movie?.active ? "active" : "inactive")}">
          ${movie?.active ? "Active" : "Inactive"}
        </span>
      </div>

      <div class="mt-4 flex flex-wrap gap-2">
        <button class="action-btn movie-activate-btn" data-id="${movie.id}">Activate</button>
        <button class="action-btn movie-deactivate-btn" data-id="${movie.id}">Deactivate</button>
        <button class="action-btn movie-delete-btn" data-id="${movie.id}">Delete</button>
      </div>
    </article>
  `;
}

function scheduleTemplate(schedule) {
  return `
    <article class="admin-card">
      <h3 class="text-lg font-semibold">${escapeHtml(schedule?.startTime ?? schedule?.showTime ?? `Schedule ${schedule?.id ?? ""}`)}</h3>
      <p class="mt-2 text-white/60">ID: ${escapeHtml(schedule?.id ?? "N/A")}</p>
      <div class="mt-4">
        <button class="action-btn schedule-delete-btn" data-id="${schedule.id}">Delete</button>
      </div>
    </article>
  `;
}

function seatTemplate(seat) {
  const label = `${seat?.row ?? seat?.seatRow ?? ""}${seat?.number ?? seat?.seatNumber ?? ""}`;

  return `
    <article class="admin-card">
      <div class="flex items-center justify-between gap-4">
        <div>
          <h3 class="text-lg font-semibold">${escapeHtml(label)}</h3>
          <p class="text-white/60 mt-1">Type: ${escapeHtml(seat?.type ?? "N/A")}</p>
        </div>
        <span class="status-badge ${getStatusClass(seat?.active ? "active" : "inactive")}">
          ${seat?.active ? "Active" : "Inactive"}
        </span>
      </div>

      <div class="mt-4 flex flex-wrap gap-2">
        <button class="action-btn seat-activate-btn" data-id="${seat.id}">Activate</button>
        <button class="action-btn seat-deactivate-btn" data-id="${seat.id}">Deactivate</button>
        <button class="action-btn seat-delete-btn" data-id="${seat.id}">Delete</button>
      </div>
    </article>
  `;
}

function bookingTemplate(booking) {
  const status = booking?.status ?? "UNKNOWN";

  return `
    <article class="admin-card">
      <div class="flex items-start justify-between gap-4">
        <div>
          <h3 class="text-lg font-semibold">Booking #${escapeHtml(booking?.id ?? "N/A")}</h3>
          <p class="text-white/60 mt-1">${escapeHtml(booking?.email ?? "N/A")}</p>
        </div>
        <span class="status-badge ${getStatusClass(status)}">${escapeHtml(status)}</span>
      </div>

      <div class="mt-4 flex flex-wrap gap-2">
        <button class="action-btn booking-confirm-btn" data-id="${booking.id}">Set Status</button>
        <button class="action-btn booking-cancel-btn" data-id="${booking.id}">Cancel</button>
        <button class="action-btn booking-delete-btn" data-id="${booking.id}">Delete</button>
      </div>
    </article>
  `;
}

async function loadMovies() {
  try {
    renderLoading(adminMovies, "Loading movies...");
    const movies = await api.get("/api/movies");

    document.getElementById("moviesCount").textContent = Array.isArray(movies) ? movies.length : 0;

    if (!Array.isArray(movies) || !movies.length) {
      return renderEmpty(adminMovies, "No movies found.");
    }

    adminMovies.innerHTML = movies.map(movieTemplate).join("");

    adminMovies.querySelectorAll(".movie-activate-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        await api.patch(`/api/movies/${btn.dataset.id}/activate`);
        showToast("Movie activated.");
        loadMovies();
      });
    });

    adminMovies.querySelectorAll(".movie-deactivate-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        await api.patch(`/api/movies/${btn.dataset.id}/deactivate`);
        showToast("Movie deactivated.");
        loadMovies();
      });
    });

    adminMovies.querySelectorAll(".movie-delete-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        await api.delete(`/api/movies/${btn.dataset.id}`);
        showToast("Movie deleted.");
        loadMovies();
      });
    });
  } catch (error) {
    renderEmpty(adminMovies, "Failed to load movies.");
    showToast(error.message || "Failed to load movies.", "error");
  }
}

async function loadSchedules() {
  try {
    renderLoading(adminSchedules, "Loading schedules...");
    const schedules = await api.get("/api/schedules");

    document.getElementById("schedulesCount").textContent = Array.isArray(schedules) ? schedules.length : 0;

    if (!Array.isArray(schedules) || !schedules.length) {
      return renderEmpty(adminSchedules, "No schedules found.");
    }

    adminSchedules.innerHTML = schedules.map(scheduleTemplate).join("");

    adminSchedules.querySelectorAll(".schedule-delete-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        await api.delete(`/api/schedules/${btn.dataset.id}`);
        showToast("Schedule deleted.");
        loadSchedules();
      });
    });
  } catch (error) {
    renderEmpty(adminSchedules, "Failed to load schedules.");
    showToast(error.message || "Failed to load schedules.", "error");
  }
}

async function loadSeats() {
  try {
    renderLoading(adminSeats, "Loading seats...");
    const seats = await api.get("/api/seats");

    document.getElementById("seatsCount").textContent = Array.isArray(seats) ? seats.length : 0;

    if (!Array.isArray(seats) || !seats.length) {
      return renderEmpty(adminSeats, "No seats found.");
    }

    adminSeats.innerHTML = seats.map(seatTemplate).join("");

    adminSeats.querySelectorAll(".seat-activate-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        await api.patch(`/api/seats/${btn.dataset.id}/activate`);
        showToast("Seat activated.");
        loadSeats();
      });
    });

    adminSeats.querySelectorAll(".seat-deactivate-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        await api.patch(`/api/seats/${btn.dataset.id}/deactivate`);
        showToast("Seat deactivated.");
        loadSeats();
      });
    });

    adminSeats.querySelectorAll(".seat-delete-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        await api.delete(`/api/seats/${btn.dataset.id}`);
        showToast("Seat deleted.");
        loadSeats();
      });
    });
  } catch (error) {
    renderEmpty(adminSeats, "Failed to load seats.");
    showToast(error.message || "Failed to load seats.", "error");
  }
}

async function loadBookings() {
  try {
    renderLoading(adminBookings, "Loading bookings...");
    const bookings = await api.get("/api/bookings");

    document.getElementById("bookingsCount").textContent = Array.isArray(bookings) ? bookings.length : 0;

    if (!Array.isArray(bookings) || !bookings.length) {
      return renderEmpty(adminBookings, "No bookings found.");
    }

    adminBookings.innerHTML = bookings.map(bookingTemplate).join("");

    adminBookings.querySelectorAll(".booking-confirm-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const status = window.prompt("Enter booking status:");
        if (!status) return;

        await api.patch(`/api/bookings/${btn.dataset.id}/status`, { status });
        showToast("Booking status updated.");
        loadBookings();
      });
    });

    adminBookings.querySelectorAll(".booking-cancel-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        await api.post(`/api/bookings/${btn.dataset.id}/cancel`);
        showToast("Booking cancelled.");
        loadBookings();
      });
    });

    adminBookings.querySelectorAll(".booking-delete-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        await api.delete(`/api/bookings/${btn.dataset.id}`);
        showToast("Booking deleted.");
        loadBookings();
      });
    });
  } catch (error) {
    renderEmpty(adminBookings, "Failed to load bookings.");
    showToast(error.message || "Failed to load bookings.", "error");
  }
}

async function initDashboard() {
  await Promise.all([
    loadMovies(),
    loadSchedules(),
    loadSeats(),
    loadBookings()
  ]);
}

initDashboard();