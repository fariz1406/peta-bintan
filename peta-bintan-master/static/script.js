/* static/script.js */

// 1. Inisialisasi Peta Bintan
const map = L.map("map").setView([1.1, 104.5], 10);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);

const markerGroup = L.layerGroup().addTo(map);
let userMarker = null;

// 2. Helper Fungsi untuk membuat Ikon Pin Kustom berdasarkan kategori
function getCustomIcon(kategori) {
  let iconClass = "fa-location-dot";
  let bgColor = "bg-gray-500";

  if (kategori === "pantai") {
    iconClass = "fa-umbrella-beach";
    bgColor = "bg-blue-500";
  } else if (kategori === "alam") {
    iconClass = "fa-tree";
    bgColor = "bg-emerald-500";
  } else if (kategori === "budaya") {
    iconClass = "fa-monument";
    bgColor = "bg-amber-500";
  } else if (kategori === "kuliner") {
    iconClass = "fa-utensils";
    bgColor = "bg-rose-500";
  }

  const htmlContent = `
        <div class="flex items-center justify-center w-8 h-8 ${bgColor} text-white rounded-full shadow-md border-2 border-white transform transition-transform hover:scale-110">
            <i class="fa-solid ${iconClass} text-sm"></i>
        </div>
    `;

  return L.divIcon({
    html: htmlContent,
    className: "",
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
}

// 3. Fungsi merender Peta dengan Popup Mewah dan Pin Kustom
function tampilkanDiPeta(dataLokasi) {
  markerGroup.clearLayers();

  if (!dataLokasi || dataLokasi.length === 0) {
    alert("Tidak ada destinasi yang cocok dengan filter atau pencarian Anda.");
    return;
  }

  const bounds = [];

  // DAFTAR GAMBAR ACAK DARI UNSPLASH (Tema: Tropis, Pantai, Alam)
  const unsplashFallbacks = [
    "https://images.unsplash.com/photo-1540202404-b7111422ee51?w=400&h=200&fit=crop", // Pantai Lagoi vibes
    "https://images.unsplash.com/photo-1498623116890-37e912163d5d?w=400&h=200&fit=crop", // Alam hijau
    "https://images.unsplash.com/photo-1519046904884-53103b34b206?w=400&h=200&fit=crop", // Pasir pantai
    "https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=400&h=200&fit=crop", // Pemandangan laut
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=200&fit=crop", // Tropis cerah
  ];

  dataLokasi.forEach((loc) => {
    // Memilih satu gambar Unsplash secara konsisten berdasarkan ID lokasi
    const fallbackIndex = loc.id.charCodeAt(loc.id.length - 1) % unsplashFallbacks.length;
    const fallbackImage = unsplashFallbacks[fallbackIndex];

    // Logika gambar: Pakai URL dari database, jika kosong pakai Unsplash acak
    let imgUrl = loc.gambar;
    if (!imgUrl || imgUrl === "None" || imgUrl.trim() === "") {
      imgUrl = fallbackImage;
    }

    let colorBadge = "bg-gray-500";
    if (loc.kategori === "pantai") colorBadge = "bg-blue-500";
    else if (loc.kategori === "alam") colorBadge = "bg-emerald-500";
    else if (loc.kategori === "budaya") colorBadge = "bg-amber-500";
    else if (loc.kategori === "kuliner") colorBadge = "bg-rose-500";

    const popupContent = `
            <div class="w-full flex flex-col">
                <!-- Tambahkan properti onerror agar jika link mati, kembali ke gambar Unsplash -->
                <img src="${imgUrl}" alt="${loc.nama}" onerror="this.onerror=null; this.src='${fallbackImage}';" class="w-full h-32 object-cover bg-slate-200">
                <div class="p-4 flex flex-col">
                    <h3 class="font-bold text-base text-gray-800 leading-tight">${loc.nama}</h3>
                    
                    <div class="flex gap-2 mt-2">
                        <span class="text-[10px] font-bold uppercase tracking-wider text-white ${colorBadge} px-2 py-0.5 rounded-full">${loc.kategori}</span>
                        <span class="text-[10px] font-bold uppercase tracking-wider text-white bg-slate-600 px-2 py-0.5 rounded-full">Rp ${loc.harga > 0 ? loc.harga / 1000 + "k" : "Gratis"}</span>
                    </div>
                    
                    <div class="mt-3 text-sm text-gray-600 flex items-center gap-2">
                        <i class="fa-solid fa-people-group w-4 text-center"></i>
                        <span>Status: <b class="text-gray-800">${loc.keramaian}</b></span>
                    </div>
                    
                    ${
                      loc.info_live
                        ? `
                    <div class="mt-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded px-2.5 py-1.5 flex items-center gap-1.5 w-max">
                        <i class="fa-solid fa-satellite-dish animate-pulse"></i>
                        <span>Live: ${loc.info_live}</span>
                    </div>
                    `
                        : ""
                    }
                    
                    <button onclick="saveToItinerary('${loc.id}')" class="mt-4 block w-full text-center bg-white border border-brand-teal text-brand-teal hover:bg-teal-50 font-bold py-2.5 rounded-lg transition-colors text-sm shadow-sm">
                        <i class="fa-regular fa-heart mr-1.5"></i> Simpan ke Rencana
                    </button>

                    <a href="https://www.google.com/maps/dir/?api=1&destination=${loc.lat},${loc.lng}" target="_blank" class="mt-2 block w-full text-center bg-brand-blue hover:bg-blue-600 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm shadow-sm">
                        <i class="fa-solid fa-location-arrow mr-1.5"></i> Arahkan Rute
                    </a>
                </div>
            </div>
        `;

    const marker = L.marker([loc.lat, loc.lng], { icon: getCustomIcon(loc.kategori) }).bindPopup(popupContent);
    markerGroup.addLayer(marker);
    bounds.push([loc.lat, loc.lng]);
  });

  if (bounds.length > 0) {
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
  }
}

// 4. Logika GPS Lokasi Saya
document.getElementById("btn-lokasi").addEventListener("click", () => {
  if (!navigator.geolocation) {
    alert("Browser Anda tidak mendukung fitur lokasi GPS.");
    return;
  }

  const icon = document.querySelector("#btn-lokasi i");
  icon.classList.add("fa-spin");

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;

      if (userMarker) {
        map.removeLayer(userMarker);
      }

      const userIcon = L.divIcon({
        html: '<div class="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-[0_0_0_4px_rgba(59,130,246,0.3)] animate-pulse"></div>',
        className: "",
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });

      userMarker = L.marker([lat, lng], { icon: userIcon, zIndexOffset: 1000 }).addTo(map);
      userMarker.bindPopup('<div class="text-center p-1"><b class="text-sm text-brand-blue">Anda berada di sini</b></div>').openPopup();

      map.setView([lat, lng], 13);
      icon.classList.remove("fa-spin");
    },
    (error) => {
      console.error(error);
      alert("Gagal mendapatkan lokasi. Pastikan Anda mengizinkan akses GPS di browser.");
      icon.classList.remove("fa-spin");
    },
    { enableHighAccuracy: true },
  );
});

// 5. Fungsi Pusat untuk Mengambil & Menyaring Data (Fetch)
async function fetchDestinasi() {
  const selectedKategori = document.getElementById("kategori").value;
  const inputBudget = document.getElementById("budget").value;
  const keramaianChecked = document.querySelector('input[name="keramaian"]:checked');
  const selectedKeramaian = keramaianChecked ? keramaianChecked.value : "Sangat Sepi";

  const searchKeyword = document.getElementById("search-input").value.toLowerCase();

  const btnText = document.getElementById("btn-text");
  const btnSpin = document.getElementById("btn-spin");
  const applyBtn = document.getElementById("apply-filter");
  const mapLoading = document.getElementById("map-loading");

  let apiUrl = "/api/search";
  if (window.location.href.startsWith("blob:") || window.location.protocol === "file:" || (window.location.hostname !== "127.0.0.1" && window.location.hostname !== "localhost")) {
    apiUrl = "http://127.0.0.1:5000/api/search";
  }

  btnText.textContent = "Menganalisis API...";
  btnSpin.classList.remove("hidden");
  applyBtn.disabled = true;
  applyBtn.classList.add("cursor-wait", "opacity-90");
  mapLoading.classList.replace("hidden", "flex");

  try {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kategori: selectedKategori,
        budget: inputBudget ? parseInt(inputBudget) : null,
        keramaian: selectedKeramaian,
      }),
    });

    if (!response.ok) throw new Error("Gagal mengambil data dari server");

    const data = await response.json();

    let filteredData = data.destinasi;
    if (searchKeyword.trim() !== "") {
      filteredData = filteredData.filter((loc) => loc.nama.toLowerCase().includes(searchKeyword));
    }

    window.currentDestinations = filteredData;
    tampilkanDiPeta(filteredData);
  } catch (error) {
    console.error("Terjadi kesalahan:", error);
  } finally {
    btnText.textContent = "Cari Destinasi";
    btnSpin.classList.add("hidden");
    applyBtn.disabled = false;
    applyBtn.classList.remove("cursor-wait", "opacity-90");
    mapLoading.classList.replace("flex", "hidden");
  }
}

// ==========================================
// FUNGSI ITINERARY (RENCANA PERJALANAN)
// ==========================================

async function loadItinerary() {
  try {
    const response = await fetch("/api/itinerary/list");
    const data = await response.json();

    const listContainer = document.getElementById("itinerary-list");
    const emptyState = document.getElementById("itinerary-empty");
    const countBadge = document.getElementById("itinerary-count");

    const items = listContainer.querySelectorAll(".itinerary-item");
    items.forEach((el) => el.remove());

    countBadge.textContent = data.length;

    if (data.length === 0) {
      emptyState.classList.remove("hidden");
      return;
    }

    emptyState.classList.add("hidden");

    data.forEach((item) => {
      const div = document.createElement("div");
      div.className = "itinerary-item bg-slate-50 border border-slate-100 p-3 rounded-xl flex items-center gap-3 group animate-[fadeIn_0.3s_ease-out]";
      div.innerHTML = `
                <div class="w-10 h-10 rounded-lg bg-white flex items-center justify-center text-brand-blue shadow-sm shrink-0">
                    <i class="fa-solid fa-location-dot"></i>
                </div>
                <div class="flex-1 min-w-0">
                    <h4 class="text-xs font-bold text-slate-800 truncate">${item.nama}</h4>
                    <p class="text-[10px] text-slate-500 capitalize">${item.kategori}</p>
                </div>
                <button onclick="removeFromItinerary(${item.itinerary_id})" class="text-slate-300 hover:text-rose-500 p-1.5 transition-colors" title="Hapus">
                    <i class="fa-solid fa-trash-can text-xs"></i>
                </button>
            `;
      listContainer.appendChild(div);
    });
  } catch (err) {
    console.error("Gagal memuat itinerary", err);
  }
}

async function saveToItinerary(destId) {
  try {
    const response = await fetch("/api/itinerary/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ destinasi_id: destId }),
    });
    const res = await response.json();
    if (response.ok) {
      alert(res.pesan);
      loadItinerary();
    } else {
      alert(res.pesan);
    }
  } catch (err) {
    alert("Gagal menyimpan rencana.");
  }
}

async function removeFromItinerary(id) {
  if (!confirm("Hapus destinasi ini dari rencana perjalanan Anda?")) return;
  try {
    const response = await fetch(`/api/itinerary/remove/${id}`, { method: "DELETE" });
    if (response.ok) loadItinerary();
  } catch (err) {
    alert("Gagal menghapus.");
  }
}

// 6. Event Listeners untuk Interaksi UI
document.addEventListener("DOMContentLoaded", () => {
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const closeSidebarBtn = document.getElementById("close-sidebar");
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("mobile-overlay");

  const openSidebar = () => {
    sidebar.classList.remove("hidden");
    setTimeout(() => {
      sidebar.classList.remove("sidebar-closed");
      sidebar.classList.add("sidebar-open");
      overlay.classList.remove("hidden");
      setTimeout(() => overlay.classList.remove("opacity-0"), 10);
    }, 10);
  };

  const closeSidebar = () => {
    sidebar.classList.remove("sidebar-open");
    sidebar.classList.add("sidebar-closed");
    overlay.classList.add("opacity-0");
    setTimeout(() => {
      overlay.classList.add("hidden");
      if (window.innerWidth < 768) {
        sidebar.classList.add("hidden");
      }
    }, 300);
  };

  mobileMenuBtn.addEventListener("click", openSidebar);
  closeSidebarBtn.addEventListener("click", closeSidebar);
  overlay.addEventListener("click", closeSidebar);

  document.getElementById("filter-form").addEventListener("submit", (e) => {
    e.preventDefault();
    fetchDestinasi();
    if (window.innerWidth < 768) closeSidebar();
  });

  document.getElementById("search-input").addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      fetchDestinasi();
    }
  });

  document.getElementById("reset-filter").addEventListener("click", () => {
    document.getElementById("filter-form").reset();
    document.getElementById("search-input").value = "";
    fetchDestinasi();
  });

  setTimeout(() => {
    fetchDestinasi();
  }, 300);

  loadItinerary();

  // ==========================================
  // LOGIKA ROUTE BUFFERING (SEARCH ALONG ROUTE)
  // ==========================================
  let startPoint = null;
  let endPoint = null;
  let selectingMode = null;
  let routingControl = null;
  let startMarker = null;
  let endMarker = null;
  const BUFFER_RADIUS_METERS = 200;

  const btnSetStart = document.getElementById("btn-set-start");
  const btnSetEnd = document.getElementById("btn-set-end");
  const inputStart = document.getElementById("start-input");
  const inputEnd = document.getElementById("end-input");

  if (btnSetStart) {
    btnSetStart.addEventListener("click", () => {
      selectingMode = "start";
      btnSetStart.textContent = "Memilih...";
      btnSetStart.classList.replace("bg-brand-blue", "bg-blue-800");
    });
  }

  if (btnSetEnd) {
    btnSetEnd.addEventListener("click", () => {
      selectingMode = "end";
      btnSetEnd.textContent = "Memilih...";
      btnSetEnd.classList.replace("bg-brand-blue", "bg-blue-800");
    });
  }

  map.on("click", function (e) {
    if (selectingMode === "start") {
      startPoint = e.latlng;
      inputStart.value = `${startPoint.lat.toFixed(5)}, ${startPoint.lng.toFixed(5)}`;

      if (startMarker) map.removeLayer(startMarker);
      startMarker = L.marker(startPoint, { title: "Titik Awal" }).addTo(map);

      selectingMode = null;
      btnSetStart.textContent = "Pilih";
      btnSetStart.classList.replace("bg-blue-800", "bg-brand-blue");
    } else if (selectingMode === "end") {
      endPoint = e.latlng;
      inputEnd.value = `${endPoint.lat.toFixed(5)}, ${endPoint.lng.toFixed(5)}`;

      if (endMarker) map.removeLayer(endMarker);
      endMarker = L.marker(endPoint, { title: "Titik Tujuan" }).addTo(map);

      selectingMode = null;
      btnSetEnd.textContent = "Pilih";
      btnSetEnd.classList.replace("bg-blue-800", "bg-brand-blue");
    }
  });

  const btnCalculate = document.getElementById("btn-calculate");
  if (btnCalculate) {
    btnCalculate.addEventListener("click", () => {
      if (!startPoint || !endPoint) {
        alert("Silakan pilih Titik Awal dan Titik Tujuan di peta terlebih dahulu.");
        return;
      }

      if (routingControl) {
        map.removeControl(routingControl);
      }

      routingControl = L.Routing.control({
        waypoints: [
          L.latLng(startPoint.lat, startPoint.lng),
          L.latLng(endPoint.lat, endPoint.lng),
        ],
        router: L.Routing.osrmv1({
          serviceUrl: "https://router.project-osrm.org/route/v1",
        }),
        lineOptions: {
          styles: [{ color: "#0284c7", opacity: 0.8, weight: 6 }],
        },
        createMarker: function () {
          return null;
        },
        fitSelectedRoutes: true,
        show: false,
      }).addTo(map);

      routingControl.on("routesfound", function (e) {
        const route = e.routes[0];
        const coordinates = route.coordinates;
        terapkanFilterSpasial(coordinates);
      });
    });
  }

  function terapkanFilterSpasial(routeCoords) {
    const lineStringCoords = routeCoords.map((coord) => [coord.lng, coord.lat]);
    const routeLine = turf.lineString(lineStringCoords);

    let foundCount = 0;
    const destinationsInRadius = [];

    if (window.currentDestinations) {
      window.currentDestinations.forEach((dest) => {
        const pt = turf.point([dest.lng, dest.lat]);
        const distance = turf.pointToLineDistance(pt, routeLine, { units: "meters" });

        if (distance <= BUFFER_RADIUS_METERS) {
          foundCount++;
          destinationsInRadius.push({ ...dest, distance: distance });
        }
      });
    }

    tampilkanDiPeta(destinationsInRadius);
  }

  const btnResetRoute = document.getElementById("btn-reset-route");
  if (btnResetRoute) {
    btnResetRoute.addEventListener("click", () => {
      if (routingControl) map.removeControl(routingControl);
      if (startMarker) map.removeLayer(startMarker);
      if (endMarker) map.removeLayer(endMarker);

      startPoint = null;
      endPoint = null;
      inputStart.value = "";
      inputEnd.value = "";

      if (window.currentDestinations) {
        tampilkanDiPeta(window.currentDestinations);
      }
      map.setView([1.1, 104.5], 10);
    });
  }
});
