import { api } from "./api.js";

const params = new URLSearchParams(location.search);
const scheduleId = params.get("scheduleId");

const container = document.getElementById("seats");

let selected = [];

async function loadSeats() {
  const seats = await api.get("/api/seats/active");
  const booked = await api.get(`/api/bookings/schedule/${scheduleId}/booked-seats`);

  container.innerHTML = seats.map(s => {
    const isBooked = booked.includes(s.id);
    return `
      <button 
        class="m-1 p-2 ${isBooked ? 'bg-gray-600' : 'bg-purple-600'}"
        ${isBooked ? 'disabled' : ''}
        onclick="toggle(${s.id})">
        ${s.row}${s.number}
      </button>
    `;
  }).join("");
}

window.toggle = (id) => {
  if (selected.includes(id)) {
    selected = selected.filter(x => x !== id);
  } else {
    selected.push(id);
  }
};

window.book = async () => {
  await api.post("/api/bookings", {
    scheduleId,
    seatIds: selected
  });
  alert("Booked!");
};

loadSeats();