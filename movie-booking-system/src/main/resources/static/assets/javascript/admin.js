import { api } from "./api.js";
import { renderEmpty, renderLoading, showToast, escapeHtml, getStatusClass } from "./ui.js";

const adminMovies = document.getElementById("adminMovies");

const movieForm = document.getElementById("movieForm");
const movieIdInput = document.getElementById("movieId");
const movieTitleInput = document.getElementById("movieTitle");
const movieDescriptionInput = document.getElementById("movieDescription");
const movieGenreInput = document.getElementById("movieGenre");
const movieReleaseDateInput = document.getElementById("movieReleaseDate");
const moviePopularityInput = document.getElementById("moviePopularity");

const movieFormTitle = document.getElementById("movieFormTitle");
const movieFormModeBadge = document.getElementById("movieFormModeBadge");
const resetMovieFormBtn = document.getElementById("resetMovieFormBtn");

const movieSearchInput = document.getElementById("movieSearchInput");
const movieSortBy = document.getElementById("movieSortBy");
const movieStatusFilter = document.getElementById("movieStatusFilter");

let moviesState = [];

function normalizeText(value) {
  return String(value ?? "").trim().toLowerCase();
}

function getMovieTitle(movie) {
  return movie?.title ?? movie?.name ?? "";
}

function getMovieDescription(movie) {
  return movie?.description ?? movie?.summary ?? "";
}

function getMovieGenre(movie) {
  return movie?.genre ?? movie?.category ?? "";
}

function getMovieReleaseDate(movie) {
  return movie?.releaseDate ?? movie?.date ?? movie?.createdAt ?? "";
}

function getMoviePopularity(movie) {
  const value = movie?.popularity ?? movie?.views ?? movie?.bookingCount ?? 0;
  return Number(value) || 0;
}

function isMovieActive(movie) {
  return Boolean(movie?.active);
}

function resetMovieForm() {
  movieForm.reset();
  movieIdInput.value = "";
  movieFormTitle.textContent = "Add Movie";
  movieFormModeBadge.textContent = "Create";
  movieFormModeBadge.className = "status-badge status-active";
}

function fillMovieForm(movie) {
  movieIdInput.value = movie?.id ?? "";
  movieTitleInput.value = getMovieTitle(movie);
  movieDescriptionInput.value = getMovieDescription(movie);
  movieGenreInput.value = getMovieGenre(movie);
  movieReleaseDateInput.value = getMovieReleaseDate(movie) || "";
  moviePopularityInput.value = getMoviePopularity(movie) || "";

  movieFormTitle.textContent = "Edit Movie";
  movieFormModeBadge.textContent = "Edit";
  movieFormModeBadge.className = "status-badge status-pending";

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

function buildMoviePayload() {
  const payload = {
    title: movieTitleInput.value.trim(),
    description: movieDescriptionInput.value.trim()
  };

  // Keep only if supported by your MovieRequest DTO
  if (movieGenreInput.value.trim() !== "") {
    payload.genre = movieGenreInput.value.trim();
  }

  if (movieReleaseDateInput.value.trim() !== "") {
    payload.releaseDate = movieReleaseDateInput.value.trim();
  }

  if (moviePopularityInput.value.trim() !== "") {
    payload.popularity = Number(moviePopularityInput.value);
  }

  return payload;
}

function movieTemplate(movie) {
  const title = escapeHtml(getMovieTitle(movie) || "Untitled Movie");
  const description = escapeHtml(getMovieDescription(movie) || "No description available.");
  const genre = escapeHtml(getMovieGenre(movie) || "Unspecified");
  const releaseDate = escapeHtml(getMovieReleaseDate(movie) || "N/A");
  const popularity = escapeHtml(getMoviePopularity(movie));
  const active = isMovieActive(movie);

  return `
    <article class="admin-card">
      <div class="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-4">
        <div class="flex-1">
          <div class="flex flex-wrap items-center gap-2">
            <h3 class="text-lg font-semibold">${title}</h3>
            <span class="status-badge ${getStatusClass(active ? "active" : "inactive")}">
              ${active ? "Active" : "Inactive"}
            </span>
          </div>

          <p class="text-white/60 mt-3 leading-7">${description}</p>

          <div class="grid sm:grid-cols-3 gap-3 mt-4">
            <div class="rounded-2xl border border-white/8 bg-white/[0.03] p-3">
              <p class="text-[11px] uppercase tracking-[0.14em] text-white/40 mb-1">Genre</p>
              <p class="text-sm text-white/80">${genre}</p>
            </div>

            <div class="rounded-2xl border border-white/8 bg-white/[0.03] p-3">
              <p class="text-[11px] uppercase tracking-[0.14em] text-white/40 mb-1">Release Date</p>
              <p class="text-sm text-white/80">${releaseDate}</p>
            </div>

            <div class="rounded-2xl border border-white/8 bg-white/[0.03] p-3">
              <p class="text-[11px] uppercase tracking-[0.14em] text-white/40 mb-1">Popularity</p>
              <p class="text-sm text-white/80">${popularity}</p>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap gap-2 xl:justify-end">
          <button class="action-btn movie-edit-btn" data-id="${movie.id}">Edit</button>
          ${
            active
              ? `<button class="action-btn movie-deactivate-btn" data-id="${movie.id}">Deactivate</button>`
              : `<button class="action-btn movie-activate-btn" data-id="${movie.id}">Activate</button>`
          }
          <button class="action-btn movie-delete-btn" data-id="${movie.id}">Delete</button>
        </div>
      </div>
    </article>
  `;
}

function sortMovies(movies) {
  const value = movieSortBy.value;

  const sorted = [...movies];

  switch (value) {
    case "title-asc":
      sorted.sort((a, b) => getMovieTitle(a).localeCompare(getMovieTitle(b)));
      break;
    case "title-desc":
      sorted.sort((a, b) => getMovieTitle(b).localeCompare(getMovieTitle(a)));
      break;
    case "genre":
      sorted.sort((a, b) => getMovieGenre(a).localeCompare(getMovieGenre(b)));
      break;
    case "releaseDate-desc":
      sorted.sort((a, b) => new Date(getMovieReleaseDate(b) || 0) - new Date(getMovieReleaseDate(a) || 0));
      break;
    case "releaseDate-asc":
      sorted.sort((a, b) => new Date(getMovieReleaseDate(a) || 0) - new Date(getMovieReleaseDate(b) || 0));
      break;
    case "popularity-desc":
      sorted.sort((a, b) => getMoviePopularity(b) - getMoviePopularity(a));
      break;
    case "popularity-asc":
      sorted.sort((a, b) => getMoviePopularity(a) - getMoviePopularity(b));
      break;
    case "status":
      sorted.sort((a, b) => Number(isMovieActive(b)) - Number(isMovieActive(a)));
      break;
    default:
      break;
  }

  return sorted;
}

function filterMovies(movies) {
  const keyword = normalizeText(movieSearchInput.value);
  const status = movieStatusFilter.value;

  return movies.filter(movie => {
    const text = [
      getMovieTitle(movie),
      getMovieDescription(movie),
      getMovieGenre(movie)
    ].join(" ").toLowerCase();

    const matchesKeyword = !keyword || text.includes(keyword);

    const matchesStatus =
      status === "all" ||
      (status === "active" && isMovieActive(movie)) ||
      (status === "inactive" && !isMovieActive(movie));

    return matchesKeyword && matchesStatus;
  });
}

function bindMovieActions() {
  adminMovies.querySelectorAll(".movie-edit-btn").forEach(button => {
    button.addEventListener("click", () => {
      const movieId = Number(button.dataset.id);
      const movie = moviesState.find(item => Number(item.id) === movieId);
      if (movie) fillMovieForm(movie);
    });
  });

  adminMovies.querySelectorAll(".movie-activate-btn").forEach(button => {
    button.addEventListener("click", async () => {
      try {
        await api.patch(`/api/movies/${button.dataset.id}/activate`);
        showToast("Movie activated.");
        await loadMovies();
      } catch (error) {
        showToast(error.message || "Failed to activate movie.", "error");
      }
    });
  });

  adminMovies.querySelectorAll(".movie-deactivate-btn").forEach(button => {
    button.addEventListener("click", async () => {
      try {
        await api.patch(`/api/movies/${button.dataset.id}/deactivate`);
        showToast("Movie deactivated.");
        await loadMovies();
      } catch (error) {
        showToast(error.message || "Failed to deactivate movie.", "error");
      }
    });
  });

  adminMovies.querySelectorAll(".movie-delete-btn").forEach(button => {
    button.addEventListener("click", async () => {
      const confirmed = window.confirm("Delete this movie?");
      if (!confirmed) return;

      try {
        await api.delete(`/api/movies/${button.dataset.id}`);
        showToast("Movie deleted.");
        await loadMovies();
      } catch (error) {
        showToast(error.message || "Failed to delete movie.", "error");
      }
    });
  });
}

function renderMovies() {
  const filtered = filterMovies(moviesState);
  const sorted = sortMovies(filtered);

  document.getElementById("moviesCount").textContent = sorted.length;

  if (!sorted.length) {
    return renderEmpty(adminMovies, "No movies found.");
  }

  adminMovies.innerHTML = sorted.map(movieTemplate).join("");
  bindMovieActions();
}

async function loadMovies() {
  try {
    renderLoading(adminMovies, "Loading movies...");
    const movies = await api.get("/api/movies");
    moviesState = Array.isArray(movies) ? movies : [];
    renderMovies();
  } catch (error) {
    renderEmpty(adminMovies, "Failed to load movies.");
    showToast(error.message || "Failed to load movies.", "error");
  }
}

movieForm?.addEventListener("submit", async event => {
  event.preventDefault();

  const title = movieTitleInput.value.trim();
  if (!title) {
    showToast("Movie title is required.", "error");
    return;
  }

  const payload = buildMoviePayload();
  const movieId = movieIdInput.value.trim();

  try {
    if (movieId) {
      await api.put(`/api/movies/${movieId}`, payload);
      showToast("Movie updated.");
    } else {
      await api.post("/api/movies", payload);
      showToast("Movie created.");
    }

    resetMovieForm();
    await loadMovies();
  } catch (error) {
    showToast(error.message || "Failed to save movie.", "error");
  }
});

resetMovieFormBtn?.addEventListener("click", resetMovieForm);
movieSearchInput?.addEventListener("input", renderMovies);
movieSortBy?.addEventListener("change", renderMovies);
movieStatusFilter?.addEventListener("change", renderMovies);