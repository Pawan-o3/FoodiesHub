// ------- Elements
const bookingForm = document.getElementById("bookingForm");
const reservationsList = document.getElementById("reservations");
const successMsg = document.getElementById("successMsg");
const dateInput = document.getElementById("date");
const timeSelect = document.getElementById("time");
const tableSelect = document.getElementById("table"); // fixed table select

// ------- Fixed time slots & tables
const FIXED_SLOTS = ["6:00 PM", "7:00 PM", "8:00 PM", "9:00 PM"];
const FIXED_TABLES = ["Table 1", "Table 2", "Table 3", "Table 4", "Table 5", "Table 6"];

// ------- Storage helpers
const STORAGE_KEY = "foodieshub_reservations_v3";
const loadReservations = () =>
  JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
const saveReservations = (data) =>
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

let reservations = loadReservations(); // {name, phone, date, time, guests, table}

// ------- Utils
const todayISO = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString().split("T")[0];
};

// Initialize date min=today
dateInput.min = todayISO();

// ------- Render reservations
function displayReservations() {
  reservationsList.innerHTML = "";
  const sorted = [...reservations].sort((a, b) => {
    if (a.date === b.date) {
      if (a.time === b.time) return a.table.localeCompare(b.table);
      return FIXED_SLOTS.indexOf(a.time) - FIXED_SLOTS.indexOf(b.time);
    }
    return a.date.localeCompare(b.date);
  });

  sorted.forEach((r) => {
    const li = document.createElement("li");
    const left = document.createElement("div");
    left.innerHTML = `
      <strong>${r.name}</strong> (${r.phone})
      <span class="badge">${r.guests} guests</span>
    `;
    const right = document.createElement("div");
    right.innerHTML = `
      <span class="badge">${r.date}</span> 
      <span class="badge">${r.time}</span> 
      <span class="badge">${r.table}</span>
    `;
    const del = document.createElement("button");
    del.className = "delete";
    del.textContent = "Delete";
    del.onclick = () => {
      reservations = reservations.filter((res) => res !== r);
      saveReservations(reservations);
      displayReservations();
      if (dateInput.value && timeSelect.value) {
        updateTableOptions(dateInput.value, timeSelect.value);
        updateTimeSlots(dateInput.value);
      }
    };
    right.appendChild(del);

    li.appendChild(left);
    li.appendChild(right);
    reservationsList.appendChild(li);
  });
}

// ------- Slot disabling logic
function updateTimeSlots(selectedDate) {
  [...timeSelect.options].forEach((opt, idx) => {
    if (idx === 0) return; // skip placeholder
    const value = opt.value || opt.textContent;
    const bookedAll = reservations.filter(
      (r) => r.date === selectedDate && r.time === value
    );

    opt.disabled = bookedAll.length >= FIXED_TABLES.length;
    opt.textContent = opt.disabled ? `${value} (Full)` : value.replace(" (Full)", "");
  });

  // reset table select if chosen time is full
  if (timeSelect.value && timeSelect.selectedOptions[0]?.disabled) {
    timeSelect.value = "";
    tableSelect.innerHTML = `<option value="">Select Table</option>`;
  }
}

// ------- Table disabling logic
function updateTableOptions(selectedDate, selectedTime) {
  tableSelect.innerHTML = `<option value="">Select Table</option>`;
  FIXED_TABLES.forEach((table) => {
    const booked = reservations.some(
      (r) => r.date === selectedDate && r.time === selectedTime && r.table === table
    );
    const opt = document.createElement("option");
    opt.value = table;
    opt.textContent = booked ? `${table} (Booked)` : table;
    opt.disabled = booked;
    tableSelect.appendChild(opt);
  });
}

// react to date/time change
dateInput.addEventListener("change", (e) => {
  updateTimeSlots(e.target.value);
  if (timeSelect.value) updateTableOptions(e.target.value, timeSelect.value);
});
timeSelect.addEventListener("change", (e) => {
  if (dateInput.value) updateTableOptions(dateInput.value, e.target.value);
});

// ------- Form submit
bookingForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const date = dateInput.value;
  const time = timeSelect.value;
  const table = tableSelect.value;
  const guests = parseInt(document.getElementById("guests").value, 10);

  if (!name || !phone || !date || !time || !table || !guests) {
    alert("⚠️ Please fill all fields correctly.");
    return;
  }
  if (date < todayISO()) {
    alert("⚠️ Please choose today or a future date.");
    return;
  }

  const exists = reservations.some(
    (r) => r.date === date && r.time === time && r.table === table
  );
  if (exists) {
    alert("❌ This table is already booked for the selected time.");
    updateTableOptions(date, time);
    return;
  }

  const booking = { name, phone, date, time, table, guests };
  reservations.push(booking);
  saveReservations(reservations);

  successMsg.textContent = `✅ ${table} reserved for ${name} at ${time} on ${date}`;
  bookingForm.reset();

  displayReservations();
  updateTimeSlots(date);
  updateTableOptions(date, time);
});

// ------- Menu modal
const modal = document.getElementById("menuModal");
const closeBtn = document.querySelector(".close");
const modalImg = document.getElementById("modalImg");
const modalName = document.getElementById("modalName");
const modalDesc = document.getElementById("modalDesc");
const modalPrice = document.getElementById("modalPrice");

document.querySelectorAll(".menu-item").forEach((card) => {
  card.addEventListener("click", () => {
    modalImg.src = card.dataset.img;
    modalName.textContent = card.dataset.name;
    modalDesc.textContent = card.dataset.desc;
    modalPrice.textContent = card.dataset.price;
    modal.style.display = "grid";
    modal.setAttribute("aria-hidden", "false");
  });
});
closeBtn.addEventListener("click", () => {
  modal.style.display = "none";
  modal.setAttribute("aria-hidden", "true");
});
window.addEventListener("click", (e) => {
  if (e.target === modal) {
    modal.style.display = "none";
    modal.setAttribute("aria-hidden", "true");
  }
});

// ------- Initial render
displayReservations();
if (dateInput.value) updateTimeSlots(dateInput.value);
