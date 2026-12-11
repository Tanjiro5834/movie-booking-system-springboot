import { api } from "./api.js";
import {
  renderEmpty,
  renderLoading,
  showToast,
  escapeHtml,
  getStatusClass,
} from "./ui.js";

import { renderSeatMap } from "./seat-map.js";
import { parseDurationToMinutes, formatRuntime } from "./format.js";
import { filterBookableSchedules } from "./schedules-util.js";

const params = new URLSearchParams(window.location.search);
const movieId = params.get("id");

const movieDetails = document.getElementById("movieDetails");
const movieTrailerSection = document.getElementById("movieTrailerSection");
const movieTrailerContainer = document.getElementById("movieTrailerContainer");
const movieCastSection = document.getElementById("movieCastSection");
const movieCastGrid = document.getElementById("movieCastGrid");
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

function isSafeHttpUrl(url) {
  if (!url) return false;
  try {
    const parsed = new URL(String(url).trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function getYouTubeEmbedUrl(url) {
  if (!isSafeHttpUrl(url)) return null;
  try {
    const parsed = new URL(String(url).trim());
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    let videoId = null;
    if (host === "youtu.be") {
      videoId = parsed.pathname.split("/").filter(Boolean)[0] || null;
    } else if (host === "youtube.com" || host === "m.youtube.com") {
      if (parsed.pathname === "/watch") {
        videoId = parsed.searchParams.get("v");
      } else if (
        parsed.pathname.startsWith("/embed/") ||
        parsed.pathname.startsWith("/shorts/") ||
        parsed.pathname.startsWith("/v/")
      ) {
        videoId = parsed.pathname.split("/")[2] || null;
      }
    }

    if (!videoId || !/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      return null;
    }
    return `https://www.youtube.com/embed/${videoId}`;
  } catch {
    return null;
  }
}

function formatScoreRating(scoreRating) {
  if (scoreRating === null || scoreRating === undefined || scoreRating === "") {
    return null;
  }
  const num = Number(scoreRating);
  if (Number.isNaN(num)) return null;
  return `★ ${num.toFixed(1)}/10`;
}

function renderMovieBannerDetails(container, movie) {
  const title = escapeHtml(movie?.title || "Untitled Movie");
  const description = escapeHtml(
    movie?.description || "No synopsis available.",
  );
  const genre = escapeHtml(movie?.genre || "General");
  const rating = escapeHtml(movie?.rating || "Unrated");
  const scoreBadge = formatScoreRating(movie?.scoreRating);
  const releaseDate = escapeHtml(movie?.releaseDate || "TBA");
  const runtime = escapeHtml(
    formatRuntime(parseDurationToMinutes(movie?.duration)),
  );
  const posterUrl = String(movie?.posterUrl ?? "").trim();

  const posterHtml = isSafeHttpUrl(posterUrl)
    ? `<img src="${escapeHtml(posterUrl)}" alt="${title}" referrerpolicy="no-referrer" class="w-36 sm:w-44 aspect-[2/3] object-cover rounded-xl border border-[var(--border)] shrink-0" />`
    : `<div class="w-36 sm:w-44 aspect-[2/3] rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] flex items-center justify-center text-xs text-[var(--text-subtle)] shrink-0 text-center p-4">No Poster Available</div>`;

  const metaItems = [
    rating,
    scoreBadge ? escapeHtml(scoreBadge) : null,
    genre,
    runtime,
  ]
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
          ${metaItems}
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

function renderMovieTrailer(movie) {
  if (!movieTrailerSection || !movieTrailerContainer) return;

  const rawUrl = String(movie?.trailerUrl ?? "").trim();
  if (!rawUrl) {
    movieTrailerSection.classList.add("hidden");
    movieTrailerContainer.innerHTML = "";
    return;
  }

  const embedUrl = getYouTubeEmbedUrl(rawUrl);
  movieTrailerSection.classList.remove("hidden");

  if (embedUrl) {
    movieTrailerContainer.innerHTML = `
      <iframe
        src="${escapeHtml(embedUrl)}"
        title="${escapeHtml(movie?.title || "Movie")} Trailer"
        class="w-full h-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen
      ></iframe>
    `;
  } else if (isSafeHttpUrl(rawUrl)) {
    movieTrailerContainer.innerHTML = `
      <div class="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center bg-[var(--surface-muted)]">
        <p class="text-sm text-[var(--text-muted)]">Watch the official trailer on YouTube.</p>
        <a
          href="${escapeHtml(rawUrl)}"
          target="_blank"
          rel="noopener noreferrer"
          class="primary-btn"
        >
          Open Trailer on YouTube
        </a>
      </div>
    `;
  } else {
    movieTrailerSection.classList.add("hidden");
    movieTrailerContainer.innerHTML = "";
  }
}

function renderMovieCasts(movie) {
  if (!movieCastSection || !movieCastGrid) return;

  const casts = Array.isArray(movie?.casts) ? movie.casts : [];
  if (!casts.length) {
    movieCastSection.classList.add("hidden");
    movieCastGrid.innerHTML = "";
    return;
  }

  movieCastSection.classList.remove("hidden");
  movieCastGrid.innerHTML = casts
    .map((cast) => {
      const actorName = escapeHtml(cast?.actorName || "Unknown Actor");
      const characterRole = escapeHtml(cast?.characterRole || "Cast Member");
      const photoUrl = String(cast?.photoUrl ?? "").trim();

      const photoHtml = isSafeHttpUrl(photoUrl)
        ? `<img
            src="${escapeHtml(photoUrl)}"
            alt="${actorName}"
            loading="lazy"
            referrerpolicy="no-referrer"
            class="w-full aspect-square object-cover rounded-lg border border-[var(--border)] bg-[var(--surface-muted)]"
            onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
          />
          <div class="w-full aspect-square rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] hidden items-center justify-center text-xs text-[var(--text-subtle)] p-3 text-center">
            No Photo
          </div>`
        : `<div class="w-full aspect-square rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] flex items-center justify-center text-xs text-[var(--text-subtle)] p-3 text-center">
            No Photo
          </div>`;

      return `
        <article class="rounded-xl border border-[var(--border)] p-3 bg-[var(--surface)] flex flex-col">
          ${photoHtml}
          <h3 class="mt-3 text-sm sm:text-base font-bold leading-snug">${actorName}</h3>
          <p class="mt-0.5 text-xs sm:text-sm text-[var(--text-muted)]">${characterRole}</p>
        </article>
      `;
    })
    .join("");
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

function renderBookingConfirmation(bookings) {
  if (!Array.isArray(bookings) || !bookings.length) return;

  const summaryItems = bookings
    .map((item) => {
      const id = escapeHtml(item?.id ?? "—");
      const seat = escapeHtml(item?.seatLabel ?? "N/A");
      const amount = escapeHtml(Number(item?.amount ?? 0).toFixed(2));
      return `<li class="flex items-center justify-between gap-2 text-xs sm:text-sm py-1 border-b border-[var(--border)] last:border-b-0">
        <span class="font-semibold">Booking #${id}</span>
        <span class="text-[var(--text-muted)]">Seat ${seat} • ₱${amount}</span>
      </li>`;
    })
    .join("");

  const idsText = bookings
    .map((item) => `#${item?.id}`)
    .filter(Boolean)
    .join(", ");

  showToast(
    `Reservation confirmed (${idsText}). Save your Booking # to view in My Bookings.`,
  );

  const existingBanner = document.getElementById("bookingConfirmationBanner");
  if (existingBanner) existingBanner.remove();

  const banner = document.createElement("div");
  banner.id = "bookingConfirmationBanner";
  banner.className =
    "mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-2.5";
  banner.innerHTML = `
    <div class="flex items-center justify-between gap-2">
      <p class="text-sm font-bold">Reservation Confirmed (${bookings.length} ${bookings.length === 1 ? "Ticket" : "Tickets"})</p>
      <a href="booking-history.html" class="nav-pill text-xs">My Bookings</a>
    </div>
    <p class="text-xs text-[var(--text-muted)]">
      Keep your Booking # and email address handy to look up or cancel a ticket later.
    </p>
    <ul class="divide-y divide-[var(--border)]">${summaryItems}</ul>
  `;

  bookingForm?.parentElement?.appendChild(banner);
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
    renderMovieTrailer(movie);
    renderMovieCasts(movie);

    const validSchedules = filterBookableSchedules(schedules);
    renderSchedules(validSchedules);

    const preselectId = params.get("scheduleId");
    if (preselectId) {
      const btn = scheduleList.querySelector(
        `.schedule-select-btn[data-schedule-id="${CSS.escape(preselectId)}"]`,
      );
      if (btn) {
        btn.click();
      }
    }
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

    const created = await api.post("/api/bookings", bookingRequest);
    const createdBookings = Array.isArray(created)
      ? created
      : created
        ? [created]
        : [];

    selectedSeatIds = [];
    selectedSeatsText.textContent = "0";

    renderBookingConfirmation(createdBookings);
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
