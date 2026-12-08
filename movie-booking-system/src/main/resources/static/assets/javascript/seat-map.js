import { escapeHtml } from "./ui.js";

const TOTAL_COLS = 29;
const SIDES = [
  [4, 5],
  [25, 26],
];
const STANDARD = [SIDES[0], [9, 21], SIDES[1]];

// [from, to] grid columns per row. Gaps between ranges = aisles.
const LAYOUT = {
  A: [SIDES[0], [11, 19], SIDES[1]],
  B: STANDARD,
  C: STANDARD,
  D: STANDARD,
  E: STANDARD,
  F: STANDARD,
  G: STANDARD,
  H: STANDARD,
  I: STANDARD,
  J: STANDARD,
  K: [
    [1, 5],
    [9, 21],
    [25, 29],
  ],
  L: [[1, 29]],
};

const range = ([from, to]) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

const rowOf = (seat) =>
  String(seat.row ?? seat.seatRow ?? "A")
    .trim()
    .toUpperCase();
const numberOf = (seat) => Number(seat.number ?? seat.seatNumber ?? 0);

function columnsFor(row, count) {
  const cols = (LAYOUT[row] ?? []).flatMap(range);
  if (count <= cols.length) return cols.slice(0, count);
  // Unknown row or too many seats: center them so none are hidden
  const start = Math.max(1, Math.floor((TOTAL_COLS - count) / 2) + 1);
  return range([start, start + count - 1]);
}

function seatButton(seat, column, booked, selected) {
  const label = escapeHtml(`${rowOf(seat)}${numberOf(seat)}`);
  const isBooked = booked.has(seat.id);
  const isSelected = selected.has(seat.id);

  return `<button type="button"
    class="sm-seat ${isSelected ? "is-selected" : ""}"
    style="grid-column:${column}"
    data-seat-id="${seat.id}"
    title="${label}" aria-label="Seat ${label}${isBooked ? ", unavailable" : ""}"
    aria-pressed="${isSelected}"
    ${isBooked ? "disabled" : ""}></button>`;
}

export function renderSeatMap(container, seats, bookedIds, selectedIds) {
  const booked = new Set(bookedIds);
  const selected = new Set(selectedIds);
  const rows = Map.groupBy
    ? Map.groupBy(seats, rowOf)
    : seats.reduce(
        (m, s) => m.set(rowOf(s), [...(m.get(rowOf(s)) ?? []), s]),
        new Map(),
      );

  container.innerHTML = [...rows]
    .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
    .map(([row, rowSeats]) => {
      const sorted = [...rowSeats].sort((a, b) => numberOf(a) - numberOf(b));
      const cols = columnsFor(row, sorted.length);

      return `<div class="sm-row">
        <span class="sm-label">${escapeHtml(row)}</span>
        <div class="sm-grid" style="--cols:${Math.max(TOTAL_COLS, sorted.length)}">
          ${sorted.map((s, i) => seatButton(s, cols[i], booked, selected)).join("")}
        </div>
      </div>`;
    })
    .join("");
}
