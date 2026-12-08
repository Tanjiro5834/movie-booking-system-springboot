import { api } from "./api.js";
import {
  renderEmpty,
  renderLoading,
  showToast,
  escapeHtml,
  getStatusClass,
} from "./ui.js";

import { renderSeatMap } from "./seat-map.js";
import { api } from "./api.js";
import { parseDurationToMinutes, formatRuntime } from "./format.js"; // Add
import { filterBookableSchedules } from "./schedules-util.js"; // Add

const params = new URLSearchParams(window.location.search);
const movieId = params.get("id");

const movieDetails = document.getElementById("movieDetails");
const scheduleList = document.getElementById("scheduleList");
const seatsContainer = document.getElementById("seats");
const seatSelectionNotice = document.getElementById("seatSelectionNotice");
const selectedScheduleText = document.getElementById("selectedScheduleText");
const selectedSeatsText = document.getElementById("selectedSeatsText");
const bookingForm = document.getElementById("bookingForm");

let activeSeats = [];
let bookedSeatIds = [];
let selectedSeatIds = [];
let selectedScheduleId = null;

const seatMapViewport = document.getElementById("seatMapViewport");
const seatZoomInBtn = document.getElementById("seatZoomInBtn");
const seatZoomOutBtn = document.getElementById("seatZoomOutBtn");
const seatZoomResetBtn = document.getElementById("seatZoomResetBtn");

let seatZoom = 1;

function getSeatLabel(seat) {
  const row = seat?.row ?? seat?.seatRow ?? "";
  const number = seat?.number ?? seat?.seatNumber ?? "";
  return `${row}${number}`;
}

function parseDurationToMinutes(duration) {
  if (!duration) return 0;
  if (typeof duration === "number") return Math.round(duration / 60);

  const str = String(duration).trim();
  if (/^\d+$/.test(str)) return Math.round(Number(str) / 60);

  const match = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?$/i.exec(str);
  if (!match) return 0;

  const hours = Number(match[1] || 0);
  const minutes = Number(match[2] || 0);
  const seconds = Number(match[3] || 0);
  return Math.round(hours * 60 + minutes + seconds / 60);
}

function formatRuntime(minutes) {
  const mins = Number(minutes) || 0;
  if (mins <= 0) return "";
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  if (hrs === 0) return `${rem}m`;
  if (rem === 0) return `${hrs}h`;
  return `${hrs}h ${rem}m`;
}

function renderMovieBannerDetails(container, movie) {
  const title = escapeHtml(movie?.title || "Untitled Movie");
  const description = escapeHtml(
    movie?.description || "No synopsis available.",
  );
  const genre = escapeHtml(movie?.genre || "General");
  const rating = escapeHtml(movie?.rating || "Unrated");
  const releaseDate = escapeHtml(movie?.releaseDate || "TBA");
  const runtime = escapeHtml(
    formatRuntime(parseDurationToMinutes(movie?.duration)),
  );
  const posterUrl = String(movie?.posterUrl ?? "").trim();

  const posterHtml = posterUrl
    ? `<img src="${escapeHtml(posterUrl)}" alt="${title}" class="w-36 sm:w-44 aspect-[2/3] object-cover rounded-xl border border-[var(--border)] shrink-0" />`
    : `<div class="w-36 sm:w-44 aspect-[2/3] rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] flex items-center justify-center text-xs text-[var(--text-subtle)] shrink-0">No Poster</div>`;

  const metaParts = [rating, genre, runtime]
    .filter(Boolean)
    .map(
      (item) =>
        `<span class="text-xs font-semibold text-[var(--text-muted)]">${item}</span>`,
    )
    .join(`<span class="text-[var(--text-subtle)]">•</span>`);

  container.innerHTML = `
    <div class="flex flex-col sm:flex-row gap-6 items-start">
      ${posterHtml}
      <div class="flex-1 min-w-0">
        <div class="flex flex-wrap items-center gap-2 mb-2">
          <span class="status-badge ${getStatusClass(movie?.active ? "active" : "inactive")}">
            ${movie?.active ? "Now Showing" : "Unavailable"}
          </span>
          ${metaParts}
        </div>
        <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight">${title}</h1>
        <p class="mt-3 text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">${description}</p>
        <p class="mt-4 text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
          Release Date: <span class="text-[var(--text)]">${releaseDate}</span>
        </p>
      </div>
    </div>
  `;
}

function formatScheduleText(schedule) {
  return (
    schedule?.startTime ??
    schedule?.showTime ??
    schedule?.dateTime ??
    schedule?.date ??
    "Showtime"
  );
}

function renderSchedules(schedules) {
  if (!Array.isArray(schedules) || !schedules.length) {
    return renderEmpty(
      scheduleList,
      "No showtimes available for this movie yet.",
    );
  }

  scheduleList.innerHTML = schedules
    .map(
      (schedule) => `
    <article class="schedule-card">
      <div class="flex items-start justify-between gap-4">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)]">Showtime</p>
          <h3 class="text-lg sm:text-xl font-bold tracking-tight mt-1">${escapeHtml(formatScheduleText(schedule))}</h3>
        </div>
        <span class="status-badge status-active">Open</span>
      </div>

      <div class="mt-4">
        <button
          type="button"
          class="primary-btn w-full schedule-select-btn"
          data-schedule-id="${schedule.id}"
          data-schedule-text="${escapeHtml(formatScheduleText(schedule))}"
        >
          Select Showtime
        </button>
      </div>
    </article>
  `,
    )
    .join("");

  scheduleList.querySelectorAll(".schedule-select-btn").forEach((button) => {
    button.addEventListener("click", async () => {
      selectedScheduleId = button.getAttribute("data-schedule-id");
      selectedScheduleText.textContent =
        button.getAttribute("data-schedule-text");
      selectedSeatIds = [];
      selectedSeatsText.textContent = "0";
      await loadSeatsForSchedule(selectedScheduleId);
    });
  });
}

function applySeatZoom() {
  seatMapViewport?.style.setProperty("--sm-zoom", seatZoom);
}

seatZoomInBtn?.addEventListener("click", () => {
  seatZoom = Math.min(1.4, Number((seatZoom + 0.1).toFixed(2)));
  applySeatZoom();
});

seatZoomOutBtn?.addEventListener("click", () => {
  seatZoom = Math.max(0.75, Number((seatZoom - 0.1).toFixed(2)));
  applySeatZoom();
});

seatZoomResetBtn?.addEventListener("click", () => {
  seatZoom = 1;
  applySeatZoom();
});

function splitRowIntoSections(rowSeats) {
  const sorted = [...rowSeats].sort((a, b) => {
    const numA = Number(a?.number ?? a?.seatNumber ?? 0);
    const numB = Number(b?.number ?? b?.seatNumber ?? 0);
    if (!Number.isNaN(numA) && !Number.isNaN(numB) && numA !== numB) {
      return numA - numB;
    }
    return String(a?.number ?? a?.seatNumber ?? "").localeCompare(
      String(b?.number ?? b?.seatNumber ?? ""),
    );
  });

  if (sorted.length < 8) {
    return { left: [], center: sorted, right: [] };
  }

  const sideSize = Math.max(2, Math.floor(sorted.length * 0.18));
  const left = sorted.slice(0, sideSize);
  const right = sorted.slice(sorted.length - sideSize);
  const center = sorted.slice(sideSize, sorted.length - sideSize);

  return { left, center, right };
}

function renderSeatButton(seat) {
  const seatId = seat?.id;
  const label = getSeatLabel(seat);
  const isBooked = bookedSeatIds.includes(seatId);
  const isSelected = selectedSeatIds.includes(seatId);

  return `
    <button
      type="button"
      class="seat-tile ${isBooked ? "is-booked" : ""} ${isSelected ? "is-selected" : ""}"
      data-seat-id="${seatId}"
      title="${escapeHtml(label)}${isBooked ? " (Unavailable)" : isSelected ? " (Selected)" : " (Available)"}"
      ${isBooked ? "disabled" : ""}
    >
      ${escapeHtml(label)}
    </button>
  `;
}

function renderSeats() {
  if (!activeSeats.length) {
    return renderEmpty(
      seatsContainer,
      "No seats available for this screening.",
    );
  }
  renderSeatMap(seatsContainer, activeSeats, bookedSeatIds, selectedSeatIds);
}

async function loadSeatsForSchedule(scheduleId) {
  try {
    seatSelectionNotice.textContent = "Checking seat availability...";
    renderLoading(seatsContainer, "Loading seats...");

    const [seats, booked] = await Promise.all([
      api.get("/api/seats/active"),
      api.get(`/api/bookings/schedule/${scheduleId}/booked-seats`),
    ]);

    activeSeats = Array.isArray(seats) ? seats : [];
    bookedSeatIds = Array.isArray(booked) ? booked : [];

    seatSelectionNotice.textContent =
      "Tap available seats to add them to your reservation.";
    renderSeats();
  } catch (error) {
    renderEmpty(seatsContainer, "Unable to load seats right now.");
    showToast(error.message || "Failed to load seats.", "error");
  }
}

async function loadPageData() {
  if (!movieId) {
    renderEmpty(movieDetails, "No movie selected.");
    renderEmpty(scheduleList, "Choose a movie from the catalog first.");
    return;
  }

  try {
    renderLoading(movieDetails, "Loading movie details...");
    renderLoading(scheduleList, "Loading showtimes...");

    const [movie, schedules] = await Promise.all([
      api.get(`/api/movies/${movieId}`),
      api.get(`/api/schedules/movie/${movieId}`),
    ]);

    renderMovieBannerDetails(movieDetails, movie);

    const validSchedules = filterBookableSchedules(schedules);
    renderSchedules(validSchedules);

    // NEW: Handle preselection from Quick Booking Bar
    const preselectId = params.get("scheduleId");
    if (preselectId) {
      const btn = scheduleList.querySelector(
        `.schedule-select-btn[data-schedule-id="${CSS.escape(preselectId)}"]`,
      );
      if (btn) {
        btn.click(); // Triggers the existing click handler to load seats
      }
    }
    //renderSchedules(Array.isArray(schedules) ? schedules : []);
  } catch (error) {
    renderEmpty(movieDetails, "Unable to load movie details.");
    renderEmpty(scheduleList, "Unable to load showtimes.");
    showToast(error.message || "Failed to load movie details.", "error");
  }
}

seatsContainer.addEventListener("click", (event) => {
  const button = event.target.closest(".sm-seat:not(:disabled)");
  if (!button) return;

  const id = Number(button.dataset.seatId);
  const selected = !selectedSeatIds.includes(id);
  selectedSeatIds = selected
    ? [...selectedSeatIds, id]
    : selectedSeatIds.filter((seatId) => seatId !== id);

  button.classList.toggle("is-selected", selected);
  button.setAttribute("aria-pressed", selected);
  selectedSeatsText.textContent = selectedSeatIds.length;
});

bookingForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!selectedScheduleId) {
    return showToast("Please select a showtime first.", "error");
  }

  if (!selectedSeatIds.length) {
    return showToast("Please select at least one seat.", "error");
  }

  const customerName = document.getElementById("customerName")?.value?.trim();
  const customerEmail = document.getElementById("customerEmail")?.value?.trim();

  const bookingRequest = {
    customerName,
    customerEmail,
    scheduleId: Number(selectedScheduleId),
    seatIds: selectedSeatIds,
  };

  try {
    const bookBtn = document.getElementById("bookBtn");
    if (bookBtn) {
      bookBtn.disabled = true;
      bookBtn.textContent = "Reserving Seats...";
    }

    const booking = await api.post("/api/bookings", bookingRequest);

    showToast("Reservation confirmed.");
    selectedSeatIds = [];
    selectedSeatsText.textContent = "0";

    if (booking?.id != null) {
      window.location.href = `booking-history.html?email=${encodeURIComponent(customerEmail || "")}`;
      return;
    }

    await loadSeatsForSchedule(selectedScheduleId);
  } catch (error) {
    showToast(error.message || "Failed to complete reservation.", "error");
  } finally {
    const bookBtn = document.getElementById("bookBtn");
    if (bookBtn) {
      bookBtn.disabled = false;
      bookBtn.textContent = "Complete Reservation";
    }
  }
});

loadPageData();
