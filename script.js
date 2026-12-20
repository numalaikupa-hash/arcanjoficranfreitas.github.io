// ===== KONFIGURASI =====
const DB_NAME = "galeri_db";
const DB_VERSION = 1;
const STORE_FOTO = "foto";
const STORE_VIDEO = "video";

// ===== BUKA DATABASE =====
function bukaDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_FOTO)) {
        db.createObjectStore(STORE_FOTO, { keyPath: "id", autoIncrement: true });
      }
      if (!db.objectStoreNames.contains(STORE_VIDEO)) {
        db.createObjectStore(STORE_VIDEO, { keyPath: "id", autoIncrement: true });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// ===== AMBIL SEMUA DATA =====
function ambilSemua(storeName) {
  return new Promise(async (resolve, reject) => {
    const db = await bukaDB();
    const tx = db.transaction(storeName, "readonly");
    const store = tx.objectStore(storeName);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// ===== ELEMEN =====
const landing = document.getElementById("landing");
const enterFotoBtn = document.getElementById("enterFotoBtn");
const enterVideoBtn = document.getElementById("enterVideoBtn");
const backFromFoto = document.getElementById("backFromFoto");
const backFromVideo = document.getElementById("backFromVideo");
const mainContent = document.getElementById("mainContent");
const fotoSection = document.getElementById("fotoSection");
const videoSection = document.getElementById("videoSection");
const gallery = document.getElementById("gallery");
const videoGallery = document.getElementById("videoGallery");
const emptyFoto = document.getElementById("emptyFoto");
const emptyVideo = document.getElementById("emptyVideo");
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const closeBtn = document.getElementById("close");

document.body.style.overflow = "hidden";

// ===== EFEK KUPU-KUPU =====
const butterflyContainer = document.getElementById("butterflyContainer");
const butterflyEmojis = ["🦋", "🦋", "🦋", "🦋", "🦋", "🦋", "🦋", "🦋"];

function munculkanKupuKupu(e) {
  if (!butterflyContainer) return;

  // Ambil posisi klik (jika ada event), kalau tidak tengah layar
  let startX = window.innerWidth / 2;
  let startY = window.innerHeight / 2;

  if (e && e.clientX !== undefined) {
    startX = e.clientX;
    startY = e.clientY;
  } else if (e && e.currentTarget) {
    const rect = e.currentTarget.getBoundingClientRect();
    startX = rect.left + rect.width / 2;
    startY = rect.top + rect.height / 2;
  }

  for (let i = 0; i < 12; i++) {
    const butterfly = document.createElement("span");
    butterfly.className = "butterfly";
    if (Math.random() > 0.5) butterfly.classList.add("left");

    butterfly.textContent = butterflyEmojis[Math.floor(Math.random() * butterflyEmojis.length)];

    const offsetX = (Math.random() - 0.5) * 200;
    const offsetY = (Math.random() - 0.5) * 100;
    butterfly.style.left = (startX + offsetX) + "px";
    butterfly.style.top = (startY + offsetY) + "px";

    butterfly.style.fontSize = (Math.random() * 20 + 20) + "px";
    butterfly.style.animationDelay = (Math.random() * 0.5) + "s";

    butterflyContainer.appendChild(butterfly);

    setTimeout(() => butterfly.remove(), 5000);
  }
}

// ===== FUNGSI MASUK =====
function masukKe(pilihan) {
  landing.classList.add("hidden");
  document.body.style.overflow = "auto";
  fotoSection.style.display = "none";
  videoSection.style.display = "none";
  if (pilihan === "foto") fotoSection.style.display = "block";
  else videoSection.style.display = "block";
  setTimeout(() => {
    mainContent.classList.add("show");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, 400);
}

// ===== FUNGSI KEMBALI =====
function kembaliKeMenu() {
  document.querySelectorAll("video").forEach((v) => {
    v.pause(); v.controls = false; v.muted = true;
  });
  mainContent.classList.remove("show");
  fotoSection.style.display = "none";
  videoSection.style.display = "none";
  setTimeout(() => {
    landing.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, 300);
}

// ===== EVENT TOMBOL — SEMUA ADA KUPU-KUPU =====
enterFotoBtn.addEventListener("click", (e) => {
  munculkanKupuKupu(e);
  masukKe("foto");
});

enterVideoBtn.addEventListener("click", (e) => {
  munculkanKupuKupu(e);
  masukKe("video");
});

backFromFoto.addEventListener("click", (e) => {
  munculkanKupuKupu(e);
  kembaliKeMenu();
});

backFromVideo.addEventListener("click", (e) => {
  munculkanKupuKupu(e);
  kembaliKeMenu();
});

// ===== RENDER FOTO =====
async function renderFoto() {
  gallery.innerHTML = "";
  const daftarFoto = await ambilSemua(STORE_FOTO);

  if (daftarFoto.length === 0) {
    emptyFoto.classList.add("show");
    return;
  }
  emptyFoto.classList.remove("show");

  daftarFoto.forEach((foto) => {
    const img = document.createElement("img");
    img.src = foto.data;
    img.alt = foto.nama || "Foto";
    img.loading = "lazy";
    img.addEventListener("click", (e) => {
      munculkanKupuKupu(e);
      lightboxImg.src = foto.data;
      lightbox.classList.add("active");
    });
    gallery.appendChild(img);
  });
}

// ===== RENDER VIDEO =====
async function renderVideo() {
  videoGallery.innerHTML = "";
  const daftarVideo = await ambilSemua(STORE_VIDEO);

  if (daftarVideo.length === 0) {
    emptyVideo.classList.add("show");
    return;
  }
  emptyVideo.classList.remove("show");

  daftarVideo.forEach((vid) => {
    const video = document.createElement("video");
    video.src = vid.data;
    video.controls = false;
    video.muted = true;
    video.preload = "metadata";
    video.addEventListener("click", (e) => {
      munculkanKupuKupu(e);
      if (video.paused) {
        video.muted = false; video.controls = true; video.play();
      } else video.pause();
    });
    videoGallery.appendChild(video);
  });
}

// ===== LIGHTBOX =====
closeBtn.addEventListener("click", (e) => {
  munculkanKupuKupu(e);
  lightbox.classList.remove("active");
});

lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) {
    munculkanKupuKupu(e);
    lightbox.classList.remove("active");
  }
});

// ===== JALANKAN =====
renderFoto();
renderVideo();