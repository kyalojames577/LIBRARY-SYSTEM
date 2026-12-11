// ======================================
// 1. LIBRARY CONFIGURATION
// ======================================

const TOTAL_SEATS = 200;

const STORAGE_KEY = "smartLibrarySeats";
const RESERVATION_KEY = "smartLibraryReservations";

// ======================================
// 2. GET HTML ELEMENTS
// ======================================

const seatGrid = document.getElementById("seatGrid");

const totalSeatsDisplay = document.getElementById("totalSeats");

const availableSeatsDisplay = document.getElementById("availableSeats");

const reservedSeatsDisplay = document.getElementById("reservedSeats");

const reservationList = document.getElementById("reservationList");

// ======================================
// 3. LOAD DATA FROM LOCAL STORAGE
// ======================================

function loadData(key, fallback) {
  try {
    const savedData = localStorage.getItem(key);
    return savedData ? JSON.parse(savedData) : fallback;
  } catch (error) {
    console.error("Could not load saved data:", error);
    return fallback;
  }
}

// Create 200 seats the first time the application runs.
// The first 30 are sample occupied seats.

let seats = loadData(
  STORAGE_KEY,
  Array.from({ length: TOTAL_SEATS }, (_, index) => ({
    id: index + 1,
    status: index < 30 ? "occupied" : "available",
  })),
);

let reservations = loadData(RESERVATION_KEY, []);

// ======================================
// 4. SAVE DATA
// ======================================

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seats));

  localStorage.setItem(RESERVATION_KEY, JSON.stringify(reservations));
}

// ======================================
// 5. CHECK EXPIRED RESERVATIONS
// ======================================

function checkExpiredReservations() {
  const currentTime = Date.now();

  const expiredReservations = reservations.filter(
    (reservation) => reservation.expiresAt <= currentTime,
  );

  expiredReservations.forEach((reservation) => {
    const seat = seats.find((item) => item.id === reservation.seatId);

    if (seat && seat.status === "reserved") {
      seat.status = "available";
    }
  });

  reservations = reservations.filter(
    (reservation) => reservation.expiresAt > currentTime,
  );

  saveData();
}

// ======================================
// 6. DISPLAY LIBRARY STATISTICS
// ======================================

function updateStatistics() {
  const available = seats.filter((seat) => seat.status === "available").length;

  const reserved = seats.filter((seat) => seat.status === "reserved").length;

  totalSeatsDisplay.textContent = seats.length;

  availableSeatsDisplay.textContent = available;

  reservedSeatsDisplay.textContent = reserved;
}

// ======================================
// 7. DISPLAY SEATS
// ======================================

function displaySeats() {
  seatGrid.innerHTML = "";

  seats.forEach((seat) => {
    const seatButton = document.createElement("button");

    seatButton.classList.add("seat", seat.status);

    seatButton.textContent = seat.id;

    seatButton.type = "button";

    seatButton.title = `Seat ${seat.id} - ${seat.status}`;

    seatButton.disabled = seat.status !== "available";

    seatButton.addEventListener("click", function () {
      reserveSeat(seat.id);
    });

    seatGrid.appendChild(seatButton);
  });
}

// ======================================
// 8. RESERVE A SEAT
// ======================================

function reserveSeat(seatId) {
  const seat = seats.find((item) => item.id === seatId);

  // Check whether seat exists and is available

  if (!seat || seat.status !== "available") {
    alert("Sorry! This seat is not available.");

    return;
  }

  // Get student name

  const studentName = prompt("Enter your full name:");

  if (!studentName || !studentName.trim()) {
    alert("Please enter your name.");

    return;
  }

  // Get reservation duration

  const duration = Number(
    prompt("How many hours would you like to reserve this seat? (1-3)"),
  );

  if (![1, 2, 3].includes(duration)) {
    alert("Please select a duration of 1, 2 or 3 hours.");

    return;
  }

  // Calculate reservation expiry

  const expiresAt = Date.now() + duration * 60 * 60 * 1000;

  // Update seat status

  seat.status = "reserved";

  // Create reservation record

  const reservation = {
    id: Date.now(),

    seatId: seatId,

    studentName: studentName.trim(),

    duration: duration,

    reservedAt: Date.now(),

    expiresAt: expiresAt,
  };

  reservations.push(reservation);

  // Save and refresh the application

  saveData();

  renderApplication();

  alert(
    `Reservation successful!\n\n` +
      `Student: ${studentName}\n` +
      `Seat: ${seatId}\n` +
      `Duration: ${duration} hour(s)`,
  );
}

// ======================================
// 9. DISPLAY RESERVATIONS
// ======================================

function displayReservations() {
  reservationList.innerHTML = "";

  if (reservations.length === 0) {
    const message = document.createElement("p");

    message.textContent = "No active reservations yet.";

    reservationList.appendChild(message);

    return;
  }

  reservations.forEach((reservation) => {
    const card = document.createElement("div");

    card.classList.add("reservation-card");

    const details = document.createElement("p");

    details.textContent =
      `${reservation.studentName} - ` +
      `Seat ${reservation.seatId} - ` +
      `${reservation.duration} hour(s)`;

    const cancelButton = document.createElement("button");

    cancelButton.textContent = "Cancel Reservation";

    cancelButton.type = "button";

    cancelButton.classList.add("cancel-button");

    cancelButton.addEventListener("click", function () {
      cancelReservation(reservation.id);
    });

    card.appendChild(details);

    card.appendChild(cancelButton);

    reservationList.appendChild(card);
  });
}

// ======================================
// 10. CANCEL RESERVATION
// ======================================

function cancelReservation(reservationId) {
  const reservation = reservations.find((item) => item.id === reservationId);

  if (!reservation) return;

  const confirmed = confirm(
    "Are you sure you want to cancel this reservation?",
  );

  if (!confirmed) return;

  const seat = seats.find((item) => item.id === reservation.seatId);

  if (seat) {
    seat.status = "available";
  }

  reservations = reservations.filter((item) => item.id !== reservationId);

  saveData();

  renderApplication();

  alert("Reservation cancelled successfully.");
}

// ======================================
// 11. REFRESH THE APPLICATION
// ======================================

function renderApplication() {
  checkExpiredReservations();

  updateStatistics();

  displaySeats();

  displayReservations();
}

// ======================================
// 12. START THE APPLICATION
// ======================================

renderApplication();

// Check for expired reservations every minute

setInterval(renderApplication, 60000);
