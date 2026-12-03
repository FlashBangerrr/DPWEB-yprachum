const STATIONS = [
  "สถานีหัวลำโพง",
  "สถานีพระจอมเกล้า",
  "สถานีชุมทางฉะเชิงเทรา",
  "สถานีชลบุรี"
];

const TRAINS = [
  { id: "ORD-283", name: "ธรรมดา ขบวน 283", from: "สถานีหัวลำโพง", to: "สถานีชลบุรี", depart: "06:55", arrive: "09:42", classType: "ชั้น 3 พัดลม", price: 40 },
  { id: "EXC-997", name: "รถนำเที่ยว ขบวน 997", from: "สถานีหัวลำโพง", to: "สถานีชลบุรี", depart: "06:45", arrive: "08:50", classType: "ชั้น 2 นั่งปรับอากาศ", price: 170 },
  { id: "ORD-283B", name: "ธรรมดา ขบวน 283", from: "สถานีพระจอมเกล้า", to: "สถานีชลบุรี", depart: "07:42", arrive: "09:42", classType: "ชั้น 3 พัดลม", price: 30 },
  { id: "ORD-275", name: "ธรรมดา ขบวน 275", from: "สถานีหัวลำโพง", to: "สถานีชุมทางฉะเชิงเทรา", depart: "05:55", arrive: "07:25", classType: "ชั้น 3 พัดลม", price: 13 },
  { id: "ORD-284", name: "ธรรมดา ขบวน 284", from: "สถานีชลบุรี", to: "สถานีพระจอมเกล้า", depart: "14:20", arrive: "16:25", classType: "ชั้น 3 พัดลม", price: 30 },
  { id: "ORD-284H", name: "ธรรมดา ขบวน 284", from: "สถานีชลบุรี", to: "สถานีหัวลำโพง", depart: "14:20", arrive: "17:35", classType: "ชั้น 3 พัดลม", price: 40 }
];

const dateInput = document.getElementById("travelDate");
if (dateInput && !dateInput.value) {
  dateInput.valueAsDate = new Date();
}

const themeToggle = document.getElementById("themeToggle");
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    themeToggle.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
  });
}

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("active");
  });
}

const swapBtn = document.getElementById("swapBtn");
if (swapBtn) {
  swapBtn.addEventListener("click", () => {
    const origin = document.getElementById("origin");
    const dest = document.getElementById("destination");
    const temp = origin.value;
    origin.value = dest.value;
    dest.value = temp;
  });
}

const resultsContainer = document.getElementById("trainResults");

document.querySelectorAll(".pick-origin").forEach((btn) => {
  btn.addEventListener("click", () => {
    const station = btn.dataset.station;
    const originSelect = document.getElementById("origin");
    const destSelect = document.getElementById("destination");

    originSelect.value = station;
    if (originSelect.value === destSelect.value) {
      destSelect.value = STATIONS.find((s) => s !== originSelect.value) || "สถานีชลบุรี";
    }

    if (resultsContainer) {
      resultsContainer.innerHTML = `<p style="color:#1d4ed8;font-weight:600;">เลือกสถานีต้นทางเป็น "${station}" แล้ว กรุณากด "ค้นหาขบวนรถ"</p>`;
    }
    document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
  });
});

let currentBooking = null;
let selectedSeats = [];

const searchForm = document.getElementById("searchForm");
if (searchForm) {
  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const origin = document.getElementById("origin").value;
    const destination = document.getElementById("destination").value;
    const passengers = parseInt(document.getElementById("passengers").value, 10) || 1;

    if (origin === destination) {
      resultsContainer.innerHTML = `<p style="color:#ef4444;font-weight:600;">กรุณาเลือกสถานีต้นทางและปลายทางที่แตกต่างกัน</p>`;
      return;
    }

    let matched = TRAINS.filter((t) => t.from === origin && t.to === destination);
    if (matched.length === 0) {
      const fromIdx = STATIONS.indexOf(origin);
      const toIdx = STATIONS.indexOf(destination);
      const stops = Math.max(1, Math.abs(toIdx - fromIdx));
      matched = [
        {
          id: "EAST-101",
          name: "ขบวนรถสายตะวันออก",
          from: origin,
          to: destination,
          depart: "09:15",
          arrive: `${String(9 + stops).padStart(2, "0")}:45`,
          classType: "ชั้น 3 พัดลม",
          price: stops * 15
        }
      ];
    }

    resultsContainer.innerHTML = matched
      .map(
        (train) => `
        <div class="train-item">
          <div class="train-info">
            <h4>${train.name} (${train.from} ➔ ${train.to})</h4>
            <div class="train-meta">ออก ${train.depart} น. • ถึง ${train.arrive} น. • ${train.classType}</div>
          </div>
          <div class="train-action">
            <span class="price">${train.price.toLocaleString()} ฿ / ท่าน</span>
            <button type="button" class="btn-primary open-seat-btn" data-id="${train.id}" data-name="${train.name}" data-from="${train.from}" data-to="${train.to}" data-depart="${train.depart}" data-price="${train.price}" data-pax="${passengers}">
              เลือกที่นั่ง
            </button>
          </div>
        </div>`
      )
      .join("");

    document.querySelectorAll(".open-seat-btn").forEach((btn) => {
      btn.addEventListener("click", () => openSeatModal(btn.dataset));
    });
  });
}

const seatModal = document.getElementById("seatModal");
const seatGrid = document.getElementById("seatGrid");
const confirmBookingBtn = document.getElementById("confirmBookingBtn");

function openSeatModal(data) {
  currentBooking = {
    name: data.name,
    from: data.from,
    to: data.to,
    depart: data.depart,
    price: parseInt(data.price, 10),
    pax: parseInt(data.pax, 10),
    date: dateInput ? dateInput.value : ""
  };
  selectedSeats = [];

  document.getElementById("modalTrainTitle").textContent = `เลือกที่นั่ง — ${currentBooking.name}`;
  document.getElementById("modalTrainSub").textContent = `${currentBooking.from} ➔ ${currentBooking.to} | วันที่ ${currentBooking.date} (เลือก ${currentBooking.pax} ที่นั่ง)`;

  const occupied = ["A2", "B3", "C1", "D4"];
  const rows = ["A", "B", "C", "D"];
  seatGrid.innerHTML = "";

  rows.forEach((row) => {
    for (let col = 1; col <= 4; col++) {
      const code = `${row}${col}`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "seat-btn";
      btn.textContent = code;

      if (occupied.includes(code)) {
        btn.classList.add("occupied");
        btn.disabled = true;
      } else {
        btn.addEventListener("click", () => toggleSeat(code, btn));
      }
      seatGrid.appendChild(btn);
    }
  });

  updateSeatSummary();
  seatModal.classList.remove("hidden");
}

function toggleSeat(code, btn) {
  if (selectedSeats.includes(code)) {
    selectedSeats = selectedSeats.filter((s) => s !== code);
    btn.classList.remove("selected");
  } else {
    if (selectedSeats.length >= currentBooking.pax) {
      alert(`เลือกได้สูงสุด ${currentBooking.pax} ที่นั่งตามจำนวนผู้โดยสารครับ`);
      return;
    }
    selectedSeats.push(code);
    btn.classList.add("selected");
  }
  updateSeatSummary();
}

function updateSeatSummary() {
  document.getElementById("seatSummary").textContent = `เลือกที่นั่ง: ${selectedSeats.length} / ${currentBooking.pax} ที่นั่ง`;
  confirmBookingBtn.disabled = selectedSeats.length !== currentBooking.pax;
}

const closeModalBtn = document.getElementById("closeModal");
if (closeModalBtn) {
  closeModalBtn.addEventListener("click", () => {
    seatModal.classList.add("hidden");
  });
}

if (confirmBookingBtn) {
  confirmBookingBtn.addEventListener("click", () => {
    const total = currentBooking.price * currentBooking.pax;
    const bookingRef = "ER-" + Math.floor(100000 + Math.random() * 900000);
    const ticketBox = document.getElementById("ticketDisplay");

    ticketBox.classList.remove("empty");
    ticketBox.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--border);padding-bottom:0.75rem;">
        <strong style="font-size:1.2rem;color:var(--primary);">🚆 บัตรโดยสารอิเล็กทรอนิกส์</strong>
        <span style="font-family:monospace;font-weight:700;">รหัสอ้างอิง: ${bookingRef}</span>
      </div>
      <div class="ticket-grid">
        <div><strong>ขบวนรถ:</strong> ${currentBooking.name}</div>
        <div><strong>วันที่เดินทาง:</strong> ${currentBooking.date}</div>
        <div><strong>ต้นทาง:</strong> ${currentBooking.from}</div>
        <div><strong>ปลายทาง:</strong> ${currentBooking.to}</div>
        <div><strong>เวลาออก:</strong> ${currentBooking.depart} น.</div>
        <div><strong>ที่นั่ง:</strong> ${selectedSeats.join(", ")} (${currentBooking.pax} ท่าน)</div>
        <div style="grid-column:1 / -1;font-size:1.1rem;color:var(--primary);"><strong>ยอดชำระรวม:</strong> ${total.toLocaleString()} บาท (ยืนยันแล้ว)</div>
      </div>
    `;

    seatModal.classList.add("hidden");
    document.getElementById("my-ticket").scrollIntoView({ behavior: "smooth" });
  });
}
