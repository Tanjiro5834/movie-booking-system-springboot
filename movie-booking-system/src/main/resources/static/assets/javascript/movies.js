import { api } from "./api.js";
import { renderEmpty, renderLoading, showToast, escapeHtml } from "./ui.js";
import { api } from "./api.js";
import { parseDurationToMinutes, formatRuntime } from "./format.js"; // Add this
import { filterBookableSchedules } from "./schedules-util.js"; // Add this

// ─── Element lookups ───
const moviesGrid = document.getElementById("moviesGrid");
const moviesMeta = document.getElementById("moviesMeta");
const movieSearch = document.getElementById("movieSearch");
// FIX #3: removed dead `refreshMoviesBtn` const (button no longer in HTML)

// ─── Carousel element lookups ───
const featuredCarousel = document.getElementById("featuredCarousel");
const featuredSlides = document.getElementById("featuredSlides");
const carouselDots = document.getElementById("carouselDots");
const prevBtn = document.querySelector("[data-carousel-prev]");
const nextBtn = document.querySelector("[data-carousel-next]");
const pauseBtn = document.querySelector("[data-carousel-pause]");

const AUTOPLAY_MS = 6000;
const FEATURED_COUNT = 5;
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
);

let allMovies = [];
let featured = [];
let slideIndex = 0;
let autoplayId = null;
let isPaused = false;

// ─── Movie field accessors ───
function getMovieTitle(movie) {
  return movie?.title ?? movie?.name ?? "Untitled Movie";
}

function getMovieDescription(movie) {
  return movie?.description ?? movie?.summary ?? "No synopsis available.";
}

function getMovieGenre(movie) {
  return movie?.genre ?? "";
}

function getMovieRating(movie) {
  return movie?.rating ?? "";
}

function getMoviePosterUrl(movie) {
  return String(movie?.posterUrl ?? "").trim();
}

// FIX #2: helper is now actually used by the carousel template below
function getMovieBackdropUrl(movie) {
  return String(movie?.backdropUrl ?? "").trim() || getMoviePosterUrl(movie);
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

// ═══════════════════════════════════════════════════════════════
//  Featured carousel
// FIX #5: block moved below helpers so data flow reads top-down
// ═══════════════════════════════════════════════════════════════
function featuredSlideTemplate(movie, index) {
  const id = movie?.id;
  const title = escapeHtml(getMovieTitle(movie));
  const genre = escapeHtml(getMovieGenre(movie));
  const rating = escapeHtml(getMovieRating(movie));
  const runtime = escapeHtml(
    formatRuntime(parseDurationToMinutes(movie?.duration)),
  );
  const synopsis = escapeHtml(getMovieDescription(movie));

  // FIX #2: use backdrop helper (auto-upgrades to backdropUrl when it exists)
  const backdrop = getMovieBackdropUrl(movie);
  const poster = getMoviePosterUrl(movie);

  const artLayers = backdrop
    ? `
      <div class="hero-bg-blur" style="background-image:url('${escapeHtml(backdrop)}')" aria-hidden="true"></div>
      <img class="hero-bg-sharp" src="${escapeHtml(backdrop)}" alt="" aria-hidden="true" loading="eager" decoding="async" />
    `
    : `<div class="hero-bg-blur" aria-hidden="true"></div>`;

  const frontPoster = poster
    ? `<img class="hero-poster" src="${escapeHtml(poster)}" alt="${title} poster" loading="lazy" decoding="async" />`
    : `<div class="hero-poster hero-poster-empty" aria-hidden="true">No Poster</div>`;

  const meta = [rating, genre, runtime]
    .filter(Boolean)
    .map((m) => `<span class="hero-meta-item">${m}</span>`)
    .join(`<span class="hero-meta-sep" aria-hidden="true">•</span>`);

  return `
    <article class="hero-slide" role="group" aria-roledescription="slide"
             aria-label="${index + 1} of ${featured.length}"
             data-index="${index}" ${index === 0 ? "" : "hidden"}>
      <div class="hero-art">
        ${artLayers}
        <div class="hero-scrim" aria-hidden="true"></div>
      </div>

      <div class="hero-content">
        <span class="hero-eyebrow">
          <span class="hero-eyebrow-dot" aria-hidden="true"></span> Featured
        </span>
        <h1 class="hero-title">${title}</h1>
        ${meta ? `<div class="hero-meta">${meta}</div>` : ""}
        <p class="hero-synopsis">${synopsis}</p>

        <div class="hero-actions">
          <a class="primary-btn" href="movie-details.html?id=${encodeURIComponent(id)}">
            Book Now
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 6l6 6-6 6"/>
            </svg>
          </a>
        </div>
      </div>

      <div class="hero-poster-frame">${frontPoster}</div>
    </article>
  `;
}

function renderFeatured() {
  if (!featuredCarousel) return;
  if (!featured.length) {
    featuredSlides.innerHTML = `<div class="empty-state">No featured movies right now.</div>`;
    carouselDots.innerHTML = "";
    prevBtn?.setAttribute("disabled", "");
    nextBtn?.setAttribute("disabled", "");
    pauseBtn?.setAttribute("disabled", "");
    return;
  }

  featuredSlides.innerHTML = featured.map(featuredSlideTemplate).join("");

  carouselDots.innerHTML = featured
    .map(
      (m, i) => `
      <button type="button" class="carousel-dot ${i === 0 ? "is-active" : ""}"
              role="tab" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"
              aria-label="Show ${escapeHtml(getMovieTitle(m))}" data-slide-to="${i}"></button>
    `,
    )
    .join("");

  prevBtn?.removeAttribute("disabled");
  nextBtn?.removeAttribute("disabled");
  pauseBtn?.removeAttribute("disabled");

  goToSlide(0, { animate: false });
  startAutoplay();
}

function goToSlide(index, { animate = true } = {}) {
  if (!featured.length) return;
  const total = featured.length;
  slideIndex = ((index % total) + total) % total;

  featuredSlides.querySelectorAll(".hero-slide").forEach((el, i) => {
    const active = i === slideIndex;
    el.hidden = !active;
    el.classList.toggle("is-active", active && animate);
  });

  carouselDots.querySelectorAll(".carousel-dot").forEach((dot, i) => {
    const active = i === slideIndex;
    dot.classList.toggle("is-active", active);
    dot.setAttribute("aria-selected", String(active));
    dot.tabIndex = active ? 0 : -1;
  });
}

function nextSlide() {
  goToSlide(slideIndex + 1);
}
function prevSlide() {
  goToSlide(slideIndex - 1);
}

function startAutoplay() {
  stopAutoplay();
  if (prefersReducedMotion.matches || isPaused || featured.length < 2) return;
  autoplayId = window.setInterval(nextSlide, AUTOPLAY_MS);
}
function stopAutoplay() {
  if (autoplayId != null) {
    window.clearInterval(autoplayId);
    autoplayId = null;
  }
}

function setPaused(paused) {
  isPaused = paused;
  if (pauseBtn) {
    pauseBtn.setAttribute("aria-pressed", String(paused));
    pauseBtn.setAttribute(
      "aria-label",
      paused ? "Play automatic slideshow" : "Pause automatic slideshow",
    );
    pauseBtn.classList.toggle("is-paused", paused);
  }
  if (paused) stopAutoplay();
  else startAutoplay();
}

prevBtn?.addEventListener("click", () => {
  prevSlide();
  startAutoplay();
});
nextBtn?.addEventListener("click", () => {
  nextSlide();
  startAutoplay();
});

carouselDots?.addEventListener("click", (e) => {
  const btn = e.target.closest(".carousel-dot");
  if (!btn) return;
  goToSlide(Number(btn.dataset.slideTo));
  startAutoplay();
});

pauseBtn?.addEventListener("click", () => setPaused(!isPaused));

featuredCarousel?.addEventListener("mouseenter", stopAutoplay);
featuredCarousel?.addEventListener("mouseleave", () => {
  if (!isPaused) startAutoplay();
});
featuredCarousel?.addEventListener("focusin", stopAutoplay);
featuredCarousel?.addEventListener("focusout", (e) => {
  if (!featuredCarousel.contains(e.relatedTarget) && !isPaused) startAutoplay();
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopAutoplay();
  else if (!isPaused) startAutoplay();
});

featuredCarousel?.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") {
    e.preventDefault();
    nextSlide();
    startAutoplay();
  } else if (e.key === "ArrowLeft") {
    e.preventDefault();
    prevSlide();
    startAutoplay();
  }
});

// Dot keyboard: arrow keys move between dots (roving tabindex)
carouselDots?.addEventListener("keydown", (e) => {
  const dots = [...carouselDots.querySelectorAll(".carousel-dot")];
  const current = dots.indexOf(document.activeElement);
  if (current < 0) return;
  let target = null;
  if (e.key === "ArrowRight") target = (current + 1) % dots.length;
  if (e.key === "ArrowLeft") target = (current - 1 + dots.length) % dots.length;
  if (e.key === "Home") target = 0;
  if (e.key === "End") target = dots.length - 1;
  if (target == null) return;
  e.preventDefault();
  dots[target].focus();
  goToSlide(target);
  startAutoplay();
});

prefersReducedMotion.addEventListener?.("change", () => {
  if (prefersReducedMotion.matches) stopAutoplay();
  else if (!isPaused) startAutoplay();
});

// ═══════════════════════════════════════════════════════════════
//  Now Showing grid
// ═══════════════════════════════════════════════════════════════
function movieCardTemplate(movie) {
  const title = escapeHtml(getMovieTitle(movie));
  const description = escapeHtml(getMovieDescription(movie));
  const genre = escapeHtml(getMovieGenre(movie));
  const rating = escapeHtml(getMovieRating(movie));
  const runtime = escapeHtml(
    formatRuntime(parseDurationToMinutes(movie?.duration)),
  );
  const posterUrl = getMoviePosterUrl(movie);
  const id = movie?.id;

  const posterContent = posterUrl
    ? `<img src="${escapeHtml(posterUrl)}" alt="${title}" class="w-full h-full object-cover" loading="lazy" onerror="this.style.display='none'" />`
    : `<div class="w-full h-full flex items-center justify-center text-xs font-medium text-white/60 px-4 text-center">No Poster Available</div>`;

  const metaChips = [rating, genre, runtime]
    .filter(Boolean)
    .map(
      (item) =>
        `<span class="text-xs font-semibold text-[var(--text-muted)]">${item}</span>`,
    )
    .join(`<span class="text-[var(--text-subtle)]">•</span>`);

  return `
    <article class="movie-card">
      <div>
        <div class="relative aspect-[2/3] w-full bg-[var(--surface-muted)] overflow-hidden border-b border-[var(--border)]">
          ${posterContent}
          <div class="absolute top-3 left-3 flex items-center gap-2">
            <span class="movie-badge">Now Showing</span>
          </div>
        </div>

        <div class="p-5">
          ${metaChips ? `<div class="flex flex-wrap items-center gap-2 mb-2">${metaChips}</div>` : ""}
          <h3 class="text-xl font-bold tracking-tight">${title}</h3>
          <p class="mt-2 text-sm text-[var(--text-muted)] leading-relaxed line-clamp-3">${description}</p>
        </div>
      </div>

      <div class="px-5 pb-5 pt-2 flex items-center justify-between gap-3">
        <a href="movie-details.html?id=${encodeURIComponent(id)}" class="secondary-btn flex-1">
          Details
        </a>
        <a href="movie-details.html?id=${encodeURIComponent(id)}" class="primary-btn flex-1">
          Book Seats
        </a>
      </div>
    </article>
  `;
}

function renderMovies(movies) {
  if (!Array.isArray(movies) || !movies.length) {
    moviesMeta.textContent = "0 movies";
    return renderEmpty(moviesGrid, "No movies currently showing.");
  }

  moviesMeta.textContent = `${movies.length} movie${movies.length > 1 ? "s" : ""}`;
  moviesGrid.innerHTML = movies.map(movieCardTemplate).join("");
}

function applySearch() {
  const keyword = movieSearch.value.trim().toLowerCase();

  const filtered = allMovies.filter((movie) => {
    const text = [
      getMovieTitle(movie),
      getMovieDescription(movie),
      getMovieGenre(movie),
      getMovieRating(movie),
    ]
      .join(" ")
      .toLowerCase();

    return text.includes(keyword);
  });

  renderMovies(filtered);
}

async function loadMovies() {
  try {
    renderLoading(moviesGrid, "Loading active movies...");
    const movies = await api.get("/api/movies/active");
    allMovies = Array.isArray(movies) ? movies : [];

    // FIX #4: populate carousel from the same fetch
    featured = allMovies.slice(0, FEATURED_COUNT);
    renderFeatured();

    renderMovies(allMovies);
    populateQuickBookingMovies();
  } catch (error) {
    renderEmpty(moviesGrid, "Unable to load movies right now.");
    // FIX #4: carousel error state
    if (featuredSlides) {
      featuredSlides.innerHTML = `<div class="empty-state">Unable to load featured movies.</div>`;
    }
    showToast(error.message || "Failed to load movies.", "error");
  }
}

movieSearch?.addEventListener("input", applySearch);
// FIX #3: removed dead `refreshMoviesBtn` listener (undeclared identifier → ReferenceError)

// ═══════════════════════════════════════════════════════════════
//  Quick Booking Bar
// ═══════════════════════════════════════════════════════════════
const qbMovie = document.getElementById("qbMovie");
const qbDate = document.getElementById("qbDate");
const qbTime = document.getElementById("qbTime");
const qbSubmit = document.getElementById("qbSubmit");

let qbSchedules = [];

function populateQuickBookingMovies() {
  if (!qbMovie) return;
  qbMovie.innerHTML =
    `<option value="">Select a movie...</option>` +
    allMovies
      .map(
        (m) =>
          `<option value="${m.id}">${escapeHtml(getMovieTitle(m))}</option>`,
      )
      .join("");
}

qbMovie?.addEventListener("change", async (e) => {
  const movieId = e.target.value;
  qbDate.innerHTML = `<option value="">Select a date...</option>`;
  qbTime.innerHTML = `<option value="">Select a time...</option>`;
  qbDate.disabled = true;
  qbTime.disabled = true;
  qbSubmit.disabled = true;
  qbSchedules = [];

  if (!movieId) return;

  try {
    qbDate.innerHTML = `<option value="">Loading dates...</option>`;
    qbDate.disabled = false;

    const schedules = await api.get(`/api/schedules/movie/${movieId}`);
    qbSchedules = filterBookableSchedules(schedules);

    if (!qbSchedules.length) {
      qbDate.innerHTML = `<option value="">No upcoming showtimes</option>`;
      qbDate.disabled = true;
      return;
    }

    // Group by date string (YYYY-MM-DD)
    const dates = [
      ...new Set(qbSchedules.map((s) => s.startTime.split("T")[0])),
    ];

    // Format date labels (e.g., "Mon, Dec 9")
    qbDate.innerHTML =
      `<option value="">Select a date...</option>` +
      dates
        .map((d) => {
          const dateObj = new Date(d + "T00:00:00");
          const label = dateObj.toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
          });
          return `<option value="${d}">${label}</option>`;
        })
        .join("");
  } catch (err) {
    qbDate.innerHTML = `<option value="">Error loading</option>`;
    showToast("Failed to load showtimes.", "error");
  }
});

qbDate?.addEventListener("change", (e) => {
  const dateVal = e.target.value;
  qbTime.innerHTML = `<option value="">Select a time...</option>`;
  qbSubmit.disabled = true;

  if (!dateVal) {
    qbTime.disabled = true;
    return;
  }

  const timesForDate = qbSchedules.filter((s) =>
    s.startTime.startsWith(dateVal),
  );
  qbTime.disabled = false;

  qbTime.innerHTML =
    `<option value="">Select a time...</option>` +
    timesForDate
      .map((s) => {
        const timeStr = s.startTime.split("T")[1].substring(0, 5); // "14:00"
        const priceStr = s.price ? ` - $${s.price}` : "";
        return `<option value="${s.id}">${timeStr}${priceStr}</option>`;
      })
      .join("");
});

qbTime?.addEventListener("change", (e) => {
  qbSubmit.disabled = !e.target.value;
});

qbSubmit?.addEventListener("click", () => {
  const movieId = qbMovie.value;
  const scheduleId = qbTime.value;
  if (movieId && scheduleId) {
    window.location.href = `movie-details.html?id=${movieId}&scheduleId=${scheduleId}`;
  }
});

loadMovies();
