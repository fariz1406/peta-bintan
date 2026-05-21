const map = L.map("map").setView([1.1, 104.5], 10);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);

const markerGroup = L.layerGroup().addTo(map);
let userMarker = null;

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

function tampilkanDiPeta(dataLokasi) {
  markerGroup.clearLayers();

  if (!dataLokasi || dataLokasi.length === 0) {
    alert("Tidak ada destinasi yang cocok dengan filter atau pencarian Anda.");
    return;
  }

  const bounds = [];

  const unsplashFallbacks = [
    "https://images.unsplash.com/photo-1540202404-b7111422ee51?w=400&h=200&fit=crop",
    "https://images.unsplash.com/photo-1498623116890-37e912163d5d?w=400&h=200&fit=crop",
    "https://images.unsplash.com/photo-1519046904884-53103b34b206?w=400&h=200&fit=crop",
    "https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=400&h=200&fit=crop",
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=200&fit=crop",
  ];

  dataLokasi.forEach((loc) => {
    const fallbackIndex = loc.id.charCodeAt(loc.id.length - 1) % unsplashFallbacks.length;
    const fallbackImage = unsplashFallbacks[fallbackIndex];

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
                    
                    ${loc.info_live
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

                    <button onclick="window.showDescription('${loc.id}')" class="mt-2 block w-full text-center bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 font-bold py-2.5 rounded-lg transition-colors text-sm shadow-sm">
                        <i class="fa-solid fa-circle-info mr-1.5"></i> Lihat Deskripsi
                    </button>

                    <a href="https://www.google.com/maps/dir/?api=1&destination=${loc.lat},${loc.lng}" target="_blank" class="mt-2 block w-full text-center bg-brand-blue hover:bg-blue-600 !text-white font-semibold py-2.5 rounded-lg transition-colors text-sm shadow-sm">
                        <i class="fa-solid fa-location-arrow mr-1.5"></i> Arahkan Rute
                    </a>
                </div>
            </div>
        `;

    const marker = L.marker([loc.lat, loc.lng], { icon: getCustomIcon(loc.kategori) }).bindPopup(popupContent);
    
    marker.on('click', function(e) {
      if (window.selectingMapTarget) {
        setTimeout(() => map.closePopup(), 10);
        
        window.selectingMapTarget.value = loc.nama;
        window.selectingMapTarget.dataset.lat = loc.lat;
        window.selectingMapTarget.dataset.lng = loc.lng;

        document.querySelectorAll('.btn-pick-map').forEach(btn => {
          btn.textContent = "📍";
          btn.classList.replace("bg-blue-800", "bg-brand-blue");
        });
        window.selectingMapTarget = null;
      }
    });

    markerGroup.addLayer(marker);
    bounds.push([loc.lat, loc.lng]);
  });

  if (bounds.length > 0) {
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
  }
}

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
    if (typeof window.updateRouteDestinations === "function") {
      window.updateRouteDestinations(filteredData);
    }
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

window.showDescription = function(locId) {
  if (!window.currentDestinations) return;
  const loc = window.currentDestinations.find(d => d.id === locId);
  if (!loc) return;
  
  const panel = document.getElementById("description-panel");
  const title = document.getElementById("desc-title");
  const content = document.getElementById("desc-content");
  
  title.textContent = loc.nama;
  content.textContent = loc.deskripsi || "Belum ada deskripsi untuk tempat wisata ini.";
  
  panel.classList.remove("opacity-0", "translate-y-4", "md:translate-x-4", "pointer-events-none");
  panel.classList.add("opacity-100", "translate-y-0", "md:translate-x-0");
};

window.closeDescription = function() {
  const panel = document.getElementById("description-panel");
  panel.classList.remove("opacity-100", "translate-y-0", "md:translate-x-0");
  panel.classList.add("opacity-0", "translate-y-4", "md:translate-x-4", "pointer-events-none");
};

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

  let routePlannerControl = null;
  window.selectingMapTarget = null;
  let customMapMarkers = [];

  map.on("click", function (e) {
    if (window.selectingMapTarget) {
      const lat = e.latlng.lat;
      const lng = e.latlng.lng;
      window.selectingMapTarget.value = `Custom Location (${lat.toFixed(5)}, ${lng.toFixed(5)})`;
      window.selectingMapTarget.dataset.lat = lat;
      window.selectingMapTarget.dataset.lng = lng;

      const marker = L.marker([lat, lng], { title: "Custom Location" }).addTo(map);
      customMapMarkers.push(marker);

      document.querySelectorAll('.btn-pick-map').forEach(btn => {
        btn.textContent = "📍";
        btn.classList.replace("bg-blue-800", "bg-brand-blue");
      });
      window.selectingMapTarget = null;
    }
  });

  document.addEventListener("click", (e) => {
    const btn = e.target.closest('.btn-pick-map');
    if (btn) {
      const input = btn.previousElementSibling;
      if (input) {
        window.selectingMapTarget = input;
        document.querySelectorAll('.btn-pick-map').forEach(b => {
          b.textContent = "📍";
          b.classList.replace("bg-blue-800", "bg-brand-blue");
        });
        btn.textContent = "Memilih...";
        btn.classList.replace("bg-brand-blue", "bg-blue-800");
      }
    }
  });

  const tabMyTrip = document.getElementById("tab-mytrip");
  const tabDestination = document.getElementById("tab-destination");
  const contentMyTrip = document.getElementById("content-mytrip");
  const contentDestination = document.getElementById("content-destination");

  // Initial tab setup
  if (tabMyTrip && tabDestination) {
    tabMyTrip.classList.add("tab-active");
    tabDestination.classList.add("tab-inactive");
    // Clean up hardcoded classes from HTML to rely on custom CSS classes
    tabMyTrip.classList.remove("text-brand-blue", "bg-white", "shadow-sm");

    tabMyTrip.addEventListener("click", () => {
      tabMyTrip.classList.remove("tab-inactive");
      tabMyTrip.classList.add("tab-active");
      tabDestination.classList.remove("tab-active");
      tabDestination.classList.add("tab-inactive");
      
      contentMyTrip.classList.remove("hidden");
      contentDestination.classList.add("hidden");
    });

    tabDestination.addEventListener("click", () => {
      tabDestination.classList.remove("tab-inactive");
      tabDestination.classList.add("tab-active");
      tabMyTrip.classList.remove("tab-active");
      tabMyTrip.classList.add("tab-inactive");
      
      contentDestination.classList.remove("hidden");
      contentMyTrip.classList.add("hidden");
    });
  }
    const btnAddDest = document.getElementById("btn-add-dest");
    const dynamicDestContainer = document.getElementById("dynamic-destinations");

    if (btnAddDest && dynamicDestContainer) {
      btnAddDest.addEventListener("click", () => {
        const destCount = dynamicDestContainer.querySelectorAll('.destination-group').length + 1;

        const groupDiv = document.createElement("div");
        groupDiv.className = "destination-group animate-[fadeIn_0.3s_ease-out]";

        let optionsHtml = '<option value="">-- Pilih Destinasi --</option>';
        if (window.currentDestinations) {
          window.currentDestinations.forEach(dest => {
            optionsHtml += `<option value="${dest.id}">${dest.nama}</option>`;
          });
        }

        groupDiv.innerHTML = `
        <div class="flex justify-between items-end mb-1.5 mt-4">
          <label class="block text-xs font-bold text-slate-700">Destinasi ${destCount}</label>
          <button type="button" class="btn-remove-dest text-[10px] text-rose-500 hover:text-rose-700 font-bold"><i class="fa-solid fa-trash-can"></i> Hapus</button>
        </div>
        <div class="flex gap-2">
          <input type="text" list="dest-list" placeholder="Cari atau pilih di peta"
            class="route-input route-dest-input w-full px-3 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-brand-blue" autocomplete="off">
          <button type="button" class="btn-pick-map bg-brand-blue text-white px-3 py-2.5 rounded-xl text-xs font-bold hover:bg-blue-700 transition shadow-sm whitespace-nowrap">📍</button>
        </div>
      `;

        const removeBtn = groupDiv.querySelector('.btn-remove-dest');
        removeBtn.addEventListener('click', () => {
          groupDiv.remove();
          updateDestinationLabels();
        });

        dynamicDestContainer.appendChild(groupDiv);
      });
    }

    function updateDestinationLabels() {
      if (!dynamicDestContainer) return;
      const groups = dynamicDestContainer.querySelectorAll('.destination-group');
      groups.forEach((group, index) => {
        const label = group.querySelector('label');
        if (label) label.textContent = `Destinasi ${index + 1}`;
      });
    }

    const btnGenerateRoute = document.getElementById("btn-generate-route");
    if (btnGenerateRoute) {
      btnGenerateRoute.addEventListener("click", () => {
        const startInput = document.getElementById("route-start-input");
        const destInputs = document.querySelectorAll(".route-dest-input");

        const extractLatLng = (input) => {
          const val = input.value.trim();
          if (!val) return null;

          if (input.dataset.lat && input.dataset.lng && val.startsWith("Custom Location")) {
            return L.latLng(parseFloat(input.dataset.lat), parseFloat(input.dataset.lng));
          }

          if (window.currentDestinations) {
            const dest = window.currentDestinations.find(d => d.nama.toLowerCase() === val.toLowerCase());
            if (dest) {
              return L.latLng(dest.lat, dest.lng);
            }
          }
          return null;
        };

        const startPoint = extractLatLng(startInput);
        if (!startPoint) {
          alert("Silakan isi Titik Awal yang valid (dari list atau peta).");
          return;
        }

        let unvisitedDests = [];
        destInputs.forEach(input => {
          const pt = extractLatLng(input);
          if (pt) unvisitedDests.push(pt);
        });

        if (unvisitedDests.length === 0) {
          alert("Silakan isi minimal 1 destinasi wisata yang valid.");
          return;
        }

        const sortedWaypoints = [startPoint];
        let currentPoint = startPoint;

        while (unvisitedDests.length > 0) {
          let nearestIdx = 0;
          let minDistance = Infinity;

          for (let i = 0; i < unvisitedDests.length; i++) {
            const destPoint = unvisitedDests[i];
            const from = turf.point([currentPoint.lng, currentPoint.lat]);
            const to = turf.point([destPoint.lng, destPoint.lat]);
            const distance = turf.distance(from, to, { units: 'kilometers' });

            if (distance < minDistance) {
              minDistance = distance;
              nearestIdx = i;
            }
          }

          const nearestDest = unvisitedDests.splice(nearestIdx, 1)[0];
          sortedWaypoints.push(nearestDest);
          currentPoint = nearestDest;
        }

        if (routePlannerControl) {
          map.removeControl(routePlannerControl);
        }

        routePlannerControl = L.Routing.control({
          waypoints: sortedWaypoints,
          router: L.Routing.osrmv1({
            serviceUrl: "https://router.project-osrm.org/route/v1",
          }),
          lineOptions: {
            styles: [{ color: "#0f766e", opacity: 0.8, weight: 6 }],
          },
          createMarker: function (i, waypoint, n) {
            let label = i === 0 ? "Titik Mulai" : `Destinasi ${i}`;
            let bgColor = i === 0 ? "bg-emerald-600" : "bg-brand-blue";
            let iconClass = i === 0 ? "fa-flag-checkered" : "fa-location-dot";
            
            const htmlContent = `
              <div class="relative">
                <div class="flex items-center justify-center w-8 h-8 ${bgColor} text-white rounded-full shadow-md border-2 border-white z-10 relative">
                    <i class="fa-solid ${iconClass} text-sm"></i>
                </div>
                <div class="absolute top-8 left-1/2 transform -translate-x-1/2 ${bgColor} text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-md whitespace-nowrap border border-white z-20">
                    ${label}
                </div>
              </div>
            `;

            const icon = L.divIcon({
              html: htmlContent,
              className: "",
              iconSize: [32, 32],
              iconAnchor: [16, 16],
            });

            return L.marker(waypoint.latLng, {
              draggable: false,
              icon: icon
            });
          },
          fitSelectedRoutes: true,
          show: false,
        }).addTo(map);

        routePlannerControl.on('routesfound', function(e) {
          const routes = e.routes;
          const summary = routes[0].summary;
          const instructions = routes[0].instructions;
          
          let legs = [];
          let currentDistance = 0;
          let currentTime = 0;
          
          if (instructions) {
             for (let i = 0; i < instructions.length; i++) {
                currentDistance += instructions[i].distance;
                currentTime += instructions[i].time;
                if (instructions[i].type === 'WaypointReached' || instructions[i].type === 'DestinationReached') {
                   legs.push({ distance: currentDistance, time: currentTime });
                   currentDistance = 0;
                   currentTime = 0;
                }
             }
          }
          if (legs.length === 0) {
             legs.push({ distance: summary.totalDistance, time: summary.totalTime });
          }

          const summaryContainer = document.getElementById("route-summary");
          if (summaryContainer) {
              let html = '<h4 class="text-xs font-bold text-emerald-800 mb-3 border-b border-emerald-200 pb-1.5"><i class="fa-solid fa-clipboard-list mr-1"></i> Rincian Perjalanan</h4><div class="space-y-3">';
              
              let totalD = 0;
              let totalT = 0;

              legs.forEach((leg, index) => {
                 let dKm = (leg.distance / 1000).toFixed(1);
                 let tMin = Math.round(leg.time / 60);
                 let tStr = tMin > 60 ? `${Math.floor(tMin/60)}j ${tMin%60}m` : `${tMin}m`;
                 
                 totalD += leg.distance;
                 totalT += leg.time;

                 let fromLabel = index === 0 ? "Mulai" : `Dest. ${index}`;
                 let toLabel = `Dest. ${index + 1}`;
                 
                 html += `
                   <div class="flex justify-between items-center text-xs">
                     <span class="font-semibold text-slate-700">${fromLabel} <i class="fa-solid fa-arrow-right text-[10px] mx-1 text-slate-400"></i> ${toLabel}</span>
                     <div class="text-emerald-700 font-bold flex gap-2">
                        <span title="Jarak"><i class="fa-solid fa-road"></i> ${dKm}km</span>
                        <span title="Waktu"><i class="fa-solid fa-clock"></i> ${tStr}</span>
                     </div>
                   </div>
                 `;
              });

              let totD_km = (totalD / 1000).toFixed(1);
              let totT_min = Math.round(totalT / 60);
              let totTStr = totT_min > 60 ? `${Math.floor(totT_min/60)} jam ${totT_min%60} mnt` : `${totT_min} mnt`;

              html += `</div>
                <div class="mt-3 pt-2 border-t border-emerald-200 flex justify-between items-center text-sm font-bold text-emerald-900">
                   <span>Total Akhir</span>
                   <div class="flex gap-3">
                     <span>${totD_km} km</span>
                     <span>${totTStr}</span>
                   </div>
                </div>
              `;
              summaryContainer.innerHTML = html;
              summaryContainer.classList.remove("hidden");
          }
        });
      });
    }

    const btnClearRoute = document.getElementById("btn-clear-route");
    if (btnClearRoute) {
      btnClearRoute.addEventListener("click", () => {
        if (routePlannerControl) map.removeControl(routePlannerControl);
        
        const summaryContainer = document.getElementById("route-summary");
        if (summaryContainer) summaryContainer.classList.add("hidden");
        
        customMapMarkers.forEach(m => map.removeLayer(m));
        customMapMarkers = [];

        document.querySelectorAll(".route-input").forEach(input => {
          input.value = "";
          delete input.dataset.lat;
          delete input.dataset.lng;
        });

        if (dynamicDestContainer) {
          const groups = dynamicDestContainer.querySelectorAll('.destination-group');
          for (let i = 1; i < groups.length; i++) {
            groups[i].remove();
          }
        }

        map.setView([1.1, 104.5], 10);
      });
    }

    window.updateRouteDestinations = function (destinations) {
      const dataList = document.getElementById("dest-list");
      if (dataList && destinations) {
        dataList.innerHTML = "";
        destinations.forEach(dest => {
          const opt = document.createElement("option");
          opt.value = dest.nama;
          dataList.appendChild(opt);
        });
      }
    };

  });

