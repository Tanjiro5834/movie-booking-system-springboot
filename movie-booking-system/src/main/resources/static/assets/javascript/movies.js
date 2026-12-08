import { api } from "./api.js";
import { renderEmpty, renderLoading, showToast, escapeHtml } from "./ui.js";

const moviesGrid = document.getElementById("moviesGrid");
const moviesMeta = document.getElementById("moviesMeta");
const movieSearch = document.getElementById("movieSearch");
const refreshMoviesBtn = document.getElementById("refreshMoviesBtn");

let allMovies = [];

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
    renderMovies(allMovies);
  } catch (error) {
    renderEmpty(moviesGrid, "Unable to load movies right now.");
    showToast(error.message || "Failed to load movies.", "error");
  }
}

movieSearch?.addEventListener("input", applySearch);
refreshMoviesBtn?.addEventListener("click", loadMovies);

loadMovies();
