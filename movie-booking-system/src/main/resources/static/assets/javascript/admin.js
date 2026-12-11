import { api } from "./api.js";
import {
  renderEmpty,
  renderLoading,
  showToast,
  escapeHtml,
  getStatusClass,
} from "./ui.js";

const adminMovies = document.getElementById("adminMovies");

const movieForm = document.getElementById("movieForm");
const movieIdInput = document.getElementById("movieId");
const movieTitleInput = document.getElementById("movieTitle");
const movieDescriptionInput = document.getElementById("movieDescription");
const movieDurationMinutesInput = document.getElementById(
  "movieDurationMinutes",
);
const movieRatingInput = document.getElementById("movieRating");
const movieScoreRatingInput = document.getElementById("movieScoreRating");
const movieGenreInput = document.getElementById("movieGenre");
const movieReleaseDateInput = document.getElementById("movieReleaseDate");
const movieTrailerUrlInput = document.getElementById("movieTrailerUrl");
const moviePosterUrlInput = document.getElementById("moviePosterUrl");

const movieCastRows = document.getElementById("movieCastRows");
const addCastRowBtn = document.getElementById("addCastRowBtn");

const moviePosterPreview = document.getElementById("moviePosterPreview");
const moviePosterPlaceholder = document.getElementById(
  "moviePosterPlaceholder",
);

const movieFormTitle = document.getElementById("movieFormTitle");
const movieFormModeBadge = document.getElementById("movieFormModeBadge");
const resetMovieFormBtn = document.getElementById("resetMovieFormBtn");

const movieSearchInput = document.getElementById("movieSearchInput");
const movieSortBy = document.getElementById("movieSortBy");
const movieStatusFilter = document.getElementById("movieStatusFilter");

let moviesState = [];

function normalizeText(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

function getMovieTitle(movie) {
  return movie?.title ?? "";
}

function getMovieDescription(movie) {
  return movie?.description ?? "";
}

function getMovieGenre(movie) {
  return movie?.genre ?? "";
}

function getMovieRating(movie) {
  return movie?.rating ?? "";
}

function getMovieScoreRating(movie) {
  if (
    movie?.scoreRating === null ||
    movie?.scoreRating === undefined ||
    movie?.scoreRating === ""
  ) {
    return "";
  }
  return String(movie.scoreRating);
}

function getMovieTrailerUrl(movie) {
  return String(movie?.trailerUrl ?? "").trim();
}

function getMovieReleaseDate(movie) {
  return movie?.releaseDate ?? "";
}

function getMoviePosterUrl(movie) {
  return String(movie?.posterUrl ?? "").trim();
}

function isMovieActive(movie) {
  return Boolean(movie?.active);
}

/**
 * Converts backend Duration values (ISO-8601 e.g. "PT2H15M" / "PT135M" or numeric seconds)
 * into total minutes.
 */
function parseDurationToMinutes(duration) {
  if (!duration) return 0;

  if (typeof duration === "number") {
    return Math.round(duration / 60);
  }

  const str = String(duration).trim();
  if (/^\d+$/.test(str)) {
    return Math.round(Number(str) / 60);
  }

  const match = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?$/i.exec(str);
  if (!match) return 0;

  const hours = Number(match[1] || 0);
  const minutes = Number(match[2] || 0);
  const seconds = Number(match[3] || 0);

  return Math.round(hours * 60 + minutes + seconds / 60);
}

function formatRuntime(minutes) {
  const mins = Number(minutes) || 0;
  if (mins <= 0) return "N/A";
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  if (hrs === 0) return `${rem}m`;
  if (rem === 0) return `${hrs}h`;
  return `${hrs}h ${rem}m (${mins}m)`;
}

function toIsoDurationMinutes(minutes) {
  const mins = Math.max(1, Math.round(Number(minutes) || 0));
  return `PT${mins}M`;
}

function createCastRowElement(cast = {}) {
  const row = document.createElement("div");
  row.className =
    "cast-row rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 space-y-2";

  row.innerHTML = `
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
      <input
        type="text"
        class="field-input cast-actor-input"
        placeholder="Actor name (e.g. Robert Downey Jr.)"
        value="${escapeHtml(cast?.actorName ?? "")}"
      />
      <input
        type="text"
        class="field-input cast-role-input"
        placeholder="Role (e.g. Doctor Doom)"
        value="${escapeHtml(cast?.characterRole ?? "")}"
      />
    </div>
    <div class="flex items-center gap-2">
      <input
        type="url"
        class="field-input cast-photo-input flex-1"
        placeholder="Photo URL (https://...)"
        value="${escapeHtml(cast?.photoUrl ?? "")}"
      />
      <button
        type="button"
        class="secondary-btn text-xs py-2 px-2.5 cast-remove-btn shrink-0"
        title="Remove cast"
      >
        Remove
      </button>
    </div>
  `;

  row.querySelector(".cast-remove-btn")?.addEventListener("click", () => {
    row.remove();
  });

  return row;
}

function setCastRows(casts = []) {
  if (!movieCastRows) return;
  movieCastRows.innerHTML = "";
  const list = Array.isArray(casts) ? casts : [];
  list.forEach((cast) => {
    movieCastRows.appendChild(createCastRowElement(cast));
  });
}

function collectCastPayload() {
  if (!movieCastRows) return [];
  const rows = [...movieCastRows.querySelectorAll(".cast-row")];
  const casts = [];

  rows.forEach((row, index) => {
    const actorName =
      row.querySelector(".cast-actor-input")?.value?.trim() || "";
    const characterRole =
      row.querySelector(".cast-role-input")?.value?.trim() || "";
    const photoUrl =
      row.querySelector(".cast-photo-input")?.value?.trim() || "";

    if (!actorName && !characterRole && !photoUrl) {
      return;
    }

    casts.push({
      actorName,
      characterRole,
      photoUrl: photoUrl || null,
      displayOrder: index + 1,
    });
  });

  return casts;
}

addCastRowBtn?.addEventListener("click", () => {
  movieCastRows?.appendChild(createCastRowElement());
});

function updatePosterPreview(url) {
  const cleanUrl = String(url ?? "").trim();
  if (!cleanUrl) {
    moviePosterPreview.removeAttribute("src");
    moviePosterPreview.classList.add("hidden");
    moviePosterPlaceholder.classList.remove("hidden");
    moviePosterPlaceholder.textContent = "Portrait poster preview (2:3)";
    return;
  }

  moviePosterPreview.src = cleanUrl;
  moviePosterPreview.classList.remove("hidden");
  moviePosterPlaceholder.classList.add("hidden");
}

moviePosterUrlInput?.addEventListener("input", () => {
  updatePosterPreview(moviePosterUrlInput.value);
});

moviePosterPreview?.addEventListener("error", () => {
  moviePosterPreview.classList.add("hidden");
  moviePosterPlaceholder.classList.remove("hidden");
  moviePosterPlaceholder.textContent = "Unable to load image from this URL";
});

function resetMovieForm() {
  movieForm.reset();
  movieIdInput.value = "";
  if (movieScoreRatingInput) movieScoreRatingInput.value = "";
  if (movieTrailerUrlInput) movieTrailerUrlInput.value = "";
  setCastRows([]);
  movieFormTitle.textContent = "Add Movie";
  movieFormModeBadge.textContent = "New";
  movieFormModeBadge.className = "status-badge status-active";
  updatePosterPreview("");
}

function fillMovieForm(movie) {
  const mins = parseDurationToMinutes(movie?.duration);

  movieIdInput.value = movie?.id ?? "";
  movieTitleInput.value = getMovieTitle(movie);
  movieDescriptionInput.value = getMovieDescription(movie);
  movieDurationMinutesInput.value = mins > 0 ? String(mins) : "";
  movieRatingInput.value = getMovieRating(movie);
  if (movieScoreRatingInput) {
    movieScoreRatingInput.value = getMovieScoreRating(movie);
  }
  movieGenreInput.value = getMovieGenre(movie);
  movieReleaseDateInput.value = getMovieReleaseDate(movie);
  if (movieTrailerUrlInput) {
    movieTrailerUrlInput.value = getMovieTrailerUrl(movie);
  }
  moviePosterUrlInput.value = getMoviePosterUrl(movie);
  setCastRows(movie?.casts || []);

  updatePosterPreview(getMoviePosterUrl(movie));

  movieFormTitle.textContent = "Edit Movie";
  movieFormModeBadge.textContent = "Editing";
  movieFormModeBadge.className = "status-badge status-pending";

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
}

function buildMoviePayload() {
  const minutes = Number(movieDurationMinutesInput.value);
  const existingMovie = movieIdInput.value
    ? moviesState.find((item) => Number(item.id) === Number(movieIdInput.value))
    : null;

  const rawScore = movieScoreRatingInput?.value?.trim();
  const parsedScore =
    rawScore !== undefined && rawScore !== "" ? Number(rawScore) : null;

  return {
    title: movieTitleInput.value.trim(),
    description: movieDescriptionInput.value.trim() || null,
    duration: toIsoDurationMinutes(minutes),
    rating: movieRatingInput.value.trim() || null,
    scoreRating:
      parsedScore !== null && !Number.isNaN(parsedScore) ? parsedScore : null,
    trailerUrl: movieTrailerUrlInput?.value?.trim() || null,
    genre: movieGenreInput.value.trim() || null,
    releaseDate: movieReleaseDateInput.value.trim() || null,
    posterUrl: moviePosterUrlInput.value.trim() || null,
    active: existingMovie ? Boolean(existingMovie.active) : true,
    casts: collectCastPayload(),
  };
}

function movieTemplate(movie) {
  const title = escapeHtml(getMovieTitle(movie) || "Untitled Movie");
  const description = escapeHtml(
    getMovieDescription(movie) || "No synopsis provided.",
  );
  const genre = escapeHtml(getMovieGenre(movie) || "Unspecified");
  const rating = escapeHtml(getMovieRating(movie) || "Unrated");
  const score = getMovieScoreRating(movie);
  const scoreBadge =
    score !== ""
      ? `<span class="status-badge status-active">★ ${escapeHtml(score)}/10</span>`
      : "";
  const releaseDate = escapeHtml(getMovieReleaseDate(movie) || "N/A");
  const posterUrl = getMoviePosterUrl(movie);
  const runtimeLabel = escapeHtml(
    formatRuntime(parseDurationToMinutes(movie?.duration)),
  );
  const active = isMovieActive(movie);
  const castCount = Array.isArray(movie?.casts) ? movie.casts.length : 0;

  const bannerHtml = posterUrl
    ? `<img src="${escapeHtml(posterUrl)}" alt="${title}" class="w-24 sm:w-28 aspect-[2/3] object-cover rounded-xl border border-[var(--border)] shrink-0" />`
    : `<div class="w-24 sm:w-28 aspect-[2/3] rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] flex items-center justify-center text-[11px] font-medium text-[var(--text-subtle)] text-center px-2 shrink-0">No Poster</div>`;

  return `
    <article class="admin-card">
      <div class="flex flex-col sm:flex-row gap-4">
        ${bannerHtml}

        <div class="flex-1 min-w-0">
          <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <h3 class="text-lg font-bold tracking-tight">${title}</h3>
                <span class="status-badge ${getStatusClass(active ? "active" : "inactive")}">
                  ${active ? "Showing" : "Hidden"}
                </span>
                <span class="status-badge status-pending">${rating}</span>
                ${scoreBadge}
                ${castCount > 0 ? `<span class="text-xs font-medium text-[var(--text-muted)]">${castCount} cast</span>` : ""}
              </div>
              <p class="text-sm text-[var(--text-muted)] mt-2 line-clamp-2">${description}</p>
            </div>

            <div class="flex flex-wrap gap-2 shrink-0">
              <button type="button" class="action-btn movie-edit-btn" data-id="${movie.id}">Edit</button>
              ${
                active
                  ? `<button type="button" class="action-btn movie-deactivate-btn" data-id="${movie.id}">Hide</button>`
                  : `<button type="button" class="action-btn movie-activate-btn" data-id="${movie.id}">Show</button>`
              }
              <button type="button" class="action-btn movie-delete-btn" data-id="${movie.id}">Delete</button>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-4">
            <div class="sub-panel px-3 py-2">
              <span class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-subtle)] block">Running Time</span>
              <span class="text-sm font-semibold">${runtimeLabel}</span>
            </div>

            <div class="sub-panel px-3 py-2">
              <span class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-subtle)] block">Genre</span>
              <span class="text-sm font-semibold">${genre}</span>
            </div>

            <div class="sub-panel px-3 py-2">
              <span class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-subtle)] block">Release Date</span>
              <span class="text-sm font-semibold">${releaseDate}</span>
            </div>
          </div>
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
    case "duration-desc":
      sorted.sort(
        (a, b) =>
          parseDurationToMinutes(b?.duration) -
          parseDurationToMinutes(a?.duration),
      );
      break;
    case "duration-asc":
      sorted.sort(
        (a, b) =>
          parseDurationToMinutes(a?.duration) -
          parseDurationToMinutes(b?.duration),
      );
      break;
    case "releaseDate-desc":
      sorted.sort(
        (a, b) =>
          new Date(getMovieReleaseDate(b) || 0) -
          new Date(getMovieReleaseDate(a) || 0),
      );
      break;
    case "releaseDate-asc":
      sorted.sort(
        (a, b) =>
          new Date(getMovieReleaseDate(a) || 0) -
          new Date(getMovieReleaseDate(b) || 0),
      );
      break;
    case "status":
      sorted.sort(
        (a, b) => Number(isMovieActive(b)) - Number(isMovieActive(a)),
      );
      break;
    default:
      break;
  }

  return sorted;
}

function filterMovies(movies) {
  const keyword = normalizeText(movieSearchInput.value);
  const status = movieStatusFilter.value;

  return movies.filter((movie) => {
    const text = [
      getMovieTitle(movie),
      getMovieDescription(movie),
      getMovieGenre(movie),
      getMovieRating(movie),
    ]
      .join(" ")
      .toLowerCase();

    const matchesKeyword = !keyword || text.includes(keyword);
    const matchesStatus =
      status === "all" ||
      (status === "active" && isMovieActive(movie)) ||
      (status === "inactive" && !isMovieActive(movie));

    return matchesKeyword && matchesStatus;
  });
}

function bindMovieActions() {
  adminMovies.querySelectorAll(".movie-edit-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const movieId = Number(button.dataset.id);
      const movie = moviesState.find((item) => Number(item.id) === movieId);
      if (movie) fillMovieForm(movie);
    });
  });

  adminMovies.querySelectorAll(".movie-activate-btn").forEach((button) => {
    button.addEventListener("click", async () => {
      try {
        await api.patch(`/api/movies/${button.dataset.id}/activate`);
        showToast("Movie is now showing.");
        await loadMovies();
      } catch (error) {
        showToast(error.message || "Failed to update movie status.", "error");
      }
    });
  });

  adminMovies.querySelectorAll(".movie-deactivate-btn").forEach((button) => {
    button.addEventListener("click", async () => {
      try {
        await api.patch(`/api/movies/${button.dataset.id}/deactivate`);
        showToast("Movie hidden from catalog.");
        await loadMovies();
      } catch (error) {
        showToast(error.message || "Failed to update movie status.", "error");
      }
    });
  });

  adminMovies.querySelectorAll(".movie-delete-btn").forEach((button) => {
    button.addEventListener("click", async () => {
      const confirmed = window.confirm("Remove this movie permanently?");
      if (!confirmed) return;

      try {
        await api.delete(`/api/movies/${button.dataset.id}`);
        showToast("Movie removed.");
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

  const countEl = document.getElementById("moviesCount");
  if (countEl) countEl.textContent = String(sorted.length);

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

movieForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const title = movieTitleInput.value.trim();
  const minutes = Number(movieDurationMinutesInput.value);

  if (!title) {
    showToast("Movie title is required.", "error");
    return;
  }

  if (!minutes || minutes < 1) {
    showToast("Running time must be at least 1 minute.", "error");
    return;
  }

  const payload = buildMoviePayload();
  const incompleteCast = payload.casts.find(
    (c) => !c.actorName || !c.characterRole,
  );
  if (incompleteCast) {
    showToast(
      "Please enter both actor name and role for each added cast row.",
      "error",
    );
    return;
  }

  const movieId = movieIdInput.value.trim();

  try {
    if (movieId) {
      await api.put(`/api/movies/${movieId}`, payload);
      showToast("Movie updated.");
    } else {
      await api.post("/api/movies", payload);
      showToast("Movie added.");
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

const adminLoginGate = document.getElementById("adminLoginGate");
const adminContent = document.getElementById("adminContent");
const adminLoginForm = document.getElementById("adminLoginForm");
const adminLoginError = document.getElementById("adminLoginError");

function setAdminAuthenticated(isAuth) {
  adminLoginGate?.classList.toggle("hidden", isAuth);
  adminContent?.classList.toggle("hidden", !isAuth);
}

adminLoginForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  adminLoginError?.classList.add("hidden");

  const username = document.getElementById("adminUsername")?.value?.trim();
  const password = document.getElementById("adminPassword")?.value ?? "";

  try {
    const res = await api.post("/api/auth/login", { username, password });
    if (res?.authenticated && res?.role === "ROLE_ADMIN") {
      setAdminAuthenticated(true);
      await loadMovies();
    } else {
      throw new Error("Admin role required.");
    }
  } catch (error) {
    if (adminLoginError) {
      adminLoginError.textContent = "Invalid username or password.";
      adminLoginError.classList.remove("hidden");
    }
    showToast(error.message || "Login failed.", "error");
  }
});

async function initAdmin() {
  try {
    const me = await api.get("/api/auth/me");
    if (me?.authenticated && me?.role === "ROLE_ADMIN") {
      setAdminAuthenticated(true);
      await loadMovies();
      return;
    }
  } catch (_) {
    // Fall through to login gate
  }
  setAdminAuthenticated(false);
}

initAdmin();
