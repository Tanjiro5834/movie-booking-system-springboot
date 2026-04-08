import { api } from "./api.js";
import { renderEmpty, renderLoading, showToast, escapeHtml, getStatusClass } from "./ui.js";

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

function getMovieTitle(movie) {
  return movie?.title ?? movie?.name ?? "Untitled Movie";
}

function getMovieDescription(movie) {
  return movie?.description ?? movie?.summary ?? "No description available.";
}

function getSeatLabel(seat) {
  const row = seat?.row ?? seat?.seatRow ?? "";
  const number = seat?.number ?? seat?.seatNumber ?? "";
  return `${row}${number}`;
}

function renderMovieDetails(movie) {
  movieDetails.innerHTML = `
    <div class="grid lg:grid-cols-[1fr_0.9fr] gap-8 items-center">
      <div>
        <p class="text-xs uppercase tracking-[0.28em] text-white/45">Movie Details</p>
        <h1 class="text-4xl md:text-5xl font-semibold tracking-[-0.04em] mt-3">${escapeHtml(getMovieTitle(movie))}</h1>
        <p class="mt-5 text-white/65 leading-8 text-lg">${escapeHtml(getMovieDescription(movie))}</p>
      </div>

      <div class="rounded-[28px] min-h-[280px] border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.03] p-5 flex flex-col justify-between">
        <div>
          <span class="status-badge ${getStatusClass(movie?.active ? "active" : "inactive")}">
            ${movie?.active ? "Active" : "Inactive"}
          </span>
        </div>
        <div>
          <p class="text-white/40 text-sm uppercase tracking-[0.2em]">Ready for booking</p>
          <p class="text-white/75 mt-3 leading-7">
            Choose a schedule below, then select seats and complete the reservation form.
          </p>
        </div>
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
    `Schedule ${schedule?.id ?? ""}`
  );
}

function renderSchedules(schedules) {
  if (!Array.isArray(schedules) || !schedules.length) {
    return renderEmpty(scheduleList, "No schedules found for this movie.");
  }

  scheduleList.innerHTML = schedules.map(schedule => `
    <article class="schedule-card">
      <div class="flex items-start justify-between gap-4">
        <div>
          <p class="text-xs uppercase tracking-[0.22em] text-white/40">Schedule</p>
          <h3 class="text-xl font-semibold tracking-tight mt-2">${escapeHtml(formatScheduleText(schedule))}</h3>
        </div>
        <span class="status-badge status-active">Available</span>
      </div>

      <div class="mt-5">
        <button class="primary-btn w-full schedule-select-btn" data-schedule-id="${schedule.id}" data-schedule-text="${escapeHtml(formatScheduleText(schedule))}">
          Select This Schedule
        </button>
      </div>
    </article>
  `).join("");

  scheduleList.querySelectorAll(".schedule-select-btn").forEach(button => {
    button.addEventListener("click", async () => {
      selectedScheduleId = button.getAttribute("data-schedule-id");
      selectedScheduleText.textContent = button.getAttribute("data-schedule-text");
      selectedSeatIds = [];
      selectedSeatsText.textContent = "0";
      await loadSeatsForSchedule(selectedScheduleId);
    });
  });
}

function renderSeats() {
  if (!Array.isArray(activeSeats) || !activeSeats.length) {
    return renderEmpty(seatsContainer, "No active seats available.");
  }

  seatsContainer.innerHTML = activeSeats.map(seat => {
    const seatId = seat?.id;
    const isBooked = bookedSeatIds.includes(seatId);
    const isSelected = selectedSeatIds.includes(seatId);

    return `
      <button
        type="button"
        class="seat-btn ${isBooked ? "booked" : ""} ${isSelected ? "selected" : ""}"
        data-seat-id="${seatId}"
        ${isBooked ? "disabled" : ""}
      >
        ${escapeHtml(getSeatLabel(seat))}
      </button>
    `;
  }).join("");

  seatsContainer.querySelectorAll(".seat-btn:not(:disabled)").forEach(button => {
    button.addEventListener("click", () => {
      const seatId = Number(button.getAttribute("data-seat-id"));

      if (selectedSeatIds.includes(seatId)) {
        selectedSeatIds = selectedSeatIds.filter(id => id !== seatId);
      } else {
        selectedSeatIds.push(seatId);
      }

      selectedSeatsText.textContent = String(selectedSeatIds.length);
      renderSeats();
    });
  });
}

async function loadSeatsForSchedule(scheduleId) {
  try {
    seatSelectionNotice.textContent = "Loading active seats and booked seats...";
    renderLoading(seatsContainer, "Loading seats...");

    const [seats, booked] = await Promise.all([
      api.get("/api/seats/active"),
      api.get(`/api/bookings/schedule/${scheduleId}/booked-seats`)
    ]);

    activeSeats = Array.isArray(seats) ? seats : [];
    bookedSeatIds = Array.isArray(booked) ? booked : [];

    seatSelectionNotice.textContent = "Select from the available seats below.";
    renderSeats();
  } catch (error) {
    renderEmpty(seatsContainer, "Failed to load seats.");
    showToast(error.message || "Failed to load seats.", "error");
  }
}

async function loadPageData() {
  if (!movieId) {
    renderEmpty(movieDetails, "Missing movie id.");
    renderEmpty(scheduleList, "Cannot load schedules without a movie id.");
    return;
  }

  try {
    renderLoading(movieDetails, "Loading movie details...");
    renderLoading(scheduleList, "Loading schedules...");

    const [movie, schedules] = await Promise.all([
      api.get(`/api/movies/${movieId}`),
      api.get(`/api/schedules/movie/${movieId}`)
    ]);

    renderMovieDetails(movie);
    renderSchedules(Array.isArray(schedules) ? schedules : []);
  } catch (error) {
    renderEmpty(movieDetails, "Failed to load movie details.");
    renderEmpty(scheduleList, "Failed to load schedules.");
    showToast(error.message || "Failed to load movie details.", "error");
  }
}

bookingForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!selectedScheduleId) {
    return showToast("Please select a schedule first.", "error");
  }

  if (!selectedSeatIds.length) {
    return showToast("Please select at least one seat.", "error");
  }

  const customerName = document.getElementById("customerName")?.value?.trim();
  const customerEmail = document.getElementById("customerEmail")?.value?.trim();

  const bookingRequest = {
    customerName,
    email: customerEmail,
    scheduleId: Number(selectedScheduleId),
    seatIds: selectedSeatIds
  };

  try {
    const bookBtn = document.getElementById("bookBtn");
    if (bookBtn) {
      bookBtn.disabled = true;
      bookBtn.textContent = "Processing Booking...";
    }

    const booking = await api.post("/api/bookings", bookingRequest);

    showToast("Booking created successfully.");
    selectedSeatIds = [];
    selectedSeatsText.textContent = "0";

    if (booking?.id != null) {
      window.location.href = `booking-history.html?email=${encodeURIComponent(customerEmail || "")}`;
      return;
    }

    await loadSeatsForSchedule(selectedScheduleId);
  } catch (error) {
    showToast(error.message || "Failed to create booking.", "error");
  } finally {
    const bookBtn = document.getElementById("bookBtn");
    if (bookBtn) {
      bookBtn.disabled = false;
      bookBtn.textContent = "Confirm Booking";
    }
  }
});

loadPageData();