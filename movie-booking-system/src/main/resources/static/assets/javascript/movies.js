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
  return movie?.description ?? movie?.summary ?? "No description available.";
}

function movieCardTemplate(movie) {
  const title = escapeHtml(getMovieTitle(movie));
  const description = escapeHtml(getMovieDescription(movie));
  const id = movie?.id;

  return `
    <article class="movie-card">
      <div class="movie-poster p-5 flex items-start justify-between">
        <span class="movie-badge">Now Showing</span>
        <span class="movie-badge text-white/70">ID ${escapeHtml(id)}</span>
      </div>

      <div class="p-5">
        <h3 class="text-2xl font-semibold tracking-tight">${title}</h3>
        <p class="mt-3 text-white/60 leading-7 line-clamp-3">${description}</p>

        <div class="mt-6 flex items-center justify-between gap-3">
          <button class="secondary-btn" data-movie-id="${id}">
            View Details
          </button>
          <a href="movie-details.html?id=${encodeURIComponent(id)}" class="primary-btn">
            Book Now
          </a>
        </div>
      </div>
    </article>
  `;
}

function renderMovies(movies) {
  if (!Array.isArray(movies) || !movies.length) {
    moviesMeta.textContent = "0 movies";
    return renderEmpty(moviesGrid, "No movies available.");
  }

  moviesMeta.textContent = `${movies.length} movie${movies.length > 1 ? "s" : ""}`;

  moviesGrid.innerHTML = movies.map(movieCardTemplate).join("");

  moviesGrid.querySelectorAll("[data-movie-id]").forEach(button => {
    button.addEventListener("click", () => {
      const id = button.getAttribute("data-movie-id");
      window.location.href = `movie-details.html?id=${encodeURIComponent(id)}`;
    });
  });
}

function applySearch() {
  const keyword = movieSearch.value.trim().toLowerCase();

  const filtered = allMovies.filter(movie => {
    const text = `${getMovieTitle(movie)} ${getMovieDescription(movie)}`.toLowerCase();
    return text.includes(keyword);
  });

  renderMovies(filtered);
}

async function loadMovies() {
  try {
    renderLoading(moviesGrid, "Fetching active movies...");
    const movies = await api.get("/api/movies/active");
    allMovies = Array.isArray(movies) ? movies : [];
    renderMovies(allMovies);
  } catch (error) {
    renderEmpty(moviesGrid, "Failed to load active movies.");
    showToast(error.message || "Failed to load movies.", "error");
  }
}

movieSearch?.addEventListener("input", applySearch);
refreshMoviesBtn?.addEventListener("click", loadMovies);

loadMovies();