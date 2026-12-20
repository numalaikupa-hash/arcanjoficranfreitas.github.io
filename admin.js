// ===== KONFIGURASI =====
const ADMIN_PASSWORD = "admin123";
const DB_NAME = "galeri_db";
const DB_VERSION = 1;
const STORE_FOTO = "foto";
const STORE_VIDEO = "video";
const MAX_STORAGE = 5 * 1024 * 1024 * 1024; // 5 GB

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

// ===== TAMBAH DATA =====
function tambahData(storeName, data) {
  return new Promise(async (resolve, reject) => {
    const db = await bukaDB();
    const tx = db.transaction(storeName, "readwrite");
    const store = tx.objectStore(storeName);
    store.add(data);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// ===== AMBIL SEMUA =====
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

// ===== AMBIL SATU =====
function ambilSatu(storeName, id) {
  return new Promise(async (resolve, reject) => {
    const db = await bukaDB();
    const tx = db.transaction(storeName, "readonly");
    const store = tx.objectStore(storeName);
    const request = store.get(id);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// ===== UPDATE DATA =====
function updateData(storeName, data) {
  return new Promise(async (resolve, reject) => {
    const db = await bukaDB();
    const tx = db.transaction(storeName, "readwrite");
    const store = tx.objectStore(storeName);
    store.put(data);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// ===== HAPUS DATA =====
function hapusData(storeName, id) {
  return new Promise(async (resolve, reject) => {
    const db = await bukaDB();
    const tx = db.transaction(storeName, "readwrite");
    const store = tx.objectStore(storeName);
    store.delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// ===== ELEMEN =====
const loginScreen = document.getElementById("loginScreen");
const adminDashboard = document.getElementById("adminDashboard");
const passwordInput = document.getElementById("passwordInput");
const loginBtn = document.getElementById("loginBtn");
const loginError = document.getElementById("loginError");
const logoutBtn = document.getElementById("logoutBtn");

const uploadFoto = document.getElementById("uploadFoto");
const btnUploadFoto = document.getElementById("btnUploadFoto");
const dropFoto = document.getElementById("dropFoto");
const previewFoto = document.getElementById("previewFoto");
const uploadVideo = document.getElementById("uploadVideo");
const btnUploadVideo = document.getElementById("btnUploadVideo");
const dropVideo = document.getElementById("dropVideo");
const previewVideo = document.getElementById("previewVideo");

const adminListFoto = document.getElementById("adminListFoto");
const adminListVideo = document.getElementById("adminListVideo");
const statFoto = document.getElementById("statFoto");
const statVideo = document.getElementById("statVideo");
const statSize = document.getElementById("statSize");
const storageFill = document.getElementById("storageFill");
const storageText = document.getElementById("storageText");

if (sessionStorage.getItem("admin_logged_in") === "true") {
  tampilkanDashboard();
}

function tampilkanDashboard() {
  loginScreen.style.display = "none";
  adminDashboard.style.display = "block";
  renderAdminLists();
}

loginBtn.addEventListener("click", () => {
  const pass = passwordInput.value.trim();
  if (pass === ADMIN_PASSWORD) {
    sessionStorage.setItem("admin_logged_in", "true");
    loginError.classList.remove("show");
    tampilkanDashboard();
  } else {
    loginError.classList.add("show");
    passwordInput.value = "";
  }
});

passwordInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") loginBtn.click();
});

logoutBtn.addEventListener("click", () => {
  sessionStorage.removeItem("admin_logged_in");
  location.reload();
});

// ===== FILE → BASE64 =====
function fileKeBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ===== FORMAT UKURAN =====
function formatSize(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB";
  if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  return (bytes / (1024 * 1024 * 1024)).toFixed(2) + " GB";
}

// ===== DROPZONE =====
function setupDropzone(dropzone, input, previewContainer) {
  dropzone.addEventListener("click", () => input.click());

  dropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropzone.classList.add("dragover");
  });

  dropzone.addEventListener("dragleave", () => {
    dropzone.classList.remove("dragover");
  });

  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.classList.remove("dragover");
    if (e.dataTransfer.files.length) {
      input.files = e.dataTransfer.files;
      tampilkanPreview(input.files, previewContainer);
    }
  });

  input.addEventListener("change", () => {
    tampilkanPreview(input.files, previewContainer);
  });
}

function tampilkanPreview(files, container) {
  container.innerHTML = "";
  Array.from(files).forEach((file) => {
    const item = document.createElement("div");
    item.className = "preview-item";

    if (file.type.startsWith("image/")) {
      const img = document.createElement("img");
      img.src = URL.createObjectURL(file);
      item.appendChild(img);
    } else if (file.type.startsWith("video/")) {
      const vid = document.createElement("video");
      vid.src = URL.createObjectURL(file);
      vid.muted = true;
      item.appendChild(vid);
    }
    container.appendChild(item);
  });
}

setupDropzone(dropFoto, uploadFoto, previewFoto);
setupDropzone(dropVideo, uploadVideo, previewVideo);

// ===== CEK STORAGE =====
async function cekStorage() {
  const foto = await ambilSemua(STORE_FOTO);
  const video = await ambilSemua(STORE_VIDEO);

  let totalSize = 0;
  [...foto, ...video].forEach((item) => {
    totalSize += item.data.length;
  });

  return totalSize;
}

// ===== UPLOAD FOTO =====
btnUploadFoto.addEventListener("click", async () => {
  const files = uploadFoto.files;
  if (!files.length) {
    alert("Hili foto uluk!");
    return;
  }

  const totalSizeSekarang = await cekStorage();
  if (totalSizeSekarang >= MAX_STORAGE) {
    alert("❌ Espasu nakonu! Limite 5 GB. Hasai konteúdu uluk.");
    return;
  }

  for (let file of files) {
    try {
      const base64 = await fileKeBase64(file);
      await tambahData(STORE_FOTO, { nama: file.name, data: base64 });
    } catch (err) {
      console.error("Fallu upload:", err);
    }
  }

  alert(`✅ ${files.length} foto susesu upload!`);
  uploadFoto.value = "";
  previewFoto.innerHTML = "";
  renderAdminLists();
});

// ===== UPLOAD VIDEO =====
btnUploadVideo.addEventListener("click", async () => {
  const files = uploadVideo.files;
  if (!files.length) {
    alert("Hili video uluk!");
    return;
  }

  const totalSizeSekarang = await cekStorage();
  if (totalSizeSekarang >= MAX_STORAGE) {
    alert("❌ Espasu nakonu! Limite 5 GB. Hasai konteúdu uluk.");
    return;
  }

  for (let file of files) {
    try {
      const base64 = await fileKeBase64(file);
      await tambahData(STORE_VIDEO, { nama: file.name, data: base64 });
    } catch (err) {
      console.error("Fallu upload:", err);
    }
  }

  alert(`✅ ${files.length} video susesu upload!`);
  uploadVideo.value = "";
  previewVideo.innerHTML = "";
  renderAdminLists();
});

// ===== MODAL GANTI =====
function bukaModalGanti(type, id) {
  // Buat modal dinamis
  const modal = document.createElement("div");
  modal.className = "ganti-modal active";
  modal.innerHTML = `
    <div class="ganti-modal-box">
      <h2>🔄 Ganti ${type === "foto" ? "Foto" : "Video"}</h2>
      <p>Hili file foun atu ganti konten ne'e</p>
      <input type="file" id="gantiFileInput" accept="${type === "foto" ? "image/*" : "video/*"}" />
      <div class="ganti-modal-actions">
        <button class="enter-btn" id="gantiConfirmBtn">
          <span>Ganti</span>
        </button>
        <button class="back-btn" id="gantiCancelBtn">
          <span>Kansela</span>
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  const fileInput = modal.querySelector("#gantiFileInput");
  const confirmBtn = modal.querySelector("#gantiConfirmBtn");
  const cancelBtn = modal.querySelector("#gantiCancelBtn");

  // Kansela
  cancelBtn.addEventListener("click", () => modal.remove());
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.remove();
  });

  // Konfirmasi ganti
  confirmBtn.addEventListener("click", async () => {
    const file = fileInput.files[0];
    if (!file) {
      alert("Hili file uluk!");
      return;
    }

    try {
      const base64 = await fileKeBase64(file);
      const storeName = type === "foto" ? STORE_FOTO : STORE_VIDEO;

      // Ambil data lama, update dengan data baru
      const dataLama = await ambilSatu(storeName, id);
      if (dataLama) {
        dataLama.data = base64;
        dataLama.nama = file.name;
        await updateData(storeName, dataLama);
      }

      alert(`✅ ${type === "foto" ? "Foto" : "Video"} susesu ganti!`);
      modal.remove();
      renderAdminLists();
    } catch (err) {
      console.error("Fallu ganti:", err);
      alert("❌ Fallu ganti! Koko fali.");
    }
  });
}

// ===== RENDER ADMIN LIST =====
async function renderAdminLists() {
  const daftarFoto = await ambilSemua(STORE_FOTO);
  const daftarVideo = await ambilSemua(STORE_VIDEO);

  statFoto.textContent = daftarFoto.length;
  statVideo.textContent = daftarVideo.length;

  let totalSize = 0;
  [...daftarFoto, ...daftarVideo].forEach((item) => {
    totalSize += item.data.length;
  });

  statSize.textContent = formatSize(totalSize);

  const persen = Math.min((totalSize / MAX_STORAGE) * 100, 100);
  storageFill.style.width = persen + "%";
  storageFill.classList.remove("warning", "full");
  if (persen > 90) storageFill.classList.add("full");
  else if (persen > 70) storageFill.classList.add("warning");

  storageText.textContent = `${formatSize(totalSize)} / 5 GB (${persen.toFixed(2)}%)`;

  // Foto list
  adminListFoto.innerHTML = "";
  if (daftarFoto.length === 0) {
    adminListFoto.innerHTML = '<p style="color:#8a8578;font-style:italic;grid-column:1/-1;">Seidauk iha foto.</p>';
  }
  daftarFoto.forEach((foto) => {
    const div = document.createElement("div");
    div.className = "admin-item";
    div.innerHTML = `
      <img src="${foto.data}" alt="${foto.nama}" />
      <button class="edit-btn" data-type="foto" data-id="${foto.id}" title="Ganti">🔄</button>
      <button class="del-btn" data-type="foto" data-id="${foto.id}" title="Hasai">✕</button>
    `;
    adminListFoto.appendChild(div);
  });

  // Video list
  adminListVideo.innerHTML = "";
  if (daftarVideo.length === 0) {
    adminListVideo.innerHTML = '<p style="color:#8a8578;font-style:italic;grid-column:1/-1;">Seidauk iha video.</p>';
  }
  daftarVideo.forEach((vid) => {
    const div = document.createElement("div");
    div.className = "admin-item";
    div.innerHTML = `
      <video src="${vid.data}" muted></video>
      <button class="edit-btn" data-type="video" data-id="${vid.id}" title="Ganti">🔄</button>
      <button class="del-btn" data-type="video" data-id="${vid.id}" title="Hasai">✕</button>
    `;
    adminListVideo.appendChild(div);
  });

  // Event hapus
  document.querySelectorAll(".del-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const type = btn.dataset.type;
      const id = parseInt(btn.dataset.id);
      if (!confirm(`Hasai ${type} ne'e?`)) return;

      if (type === "foto") {
        await hapusData(STORE_FOTO, id);
      } else {
        await hapusData(STORE_VIDEO, id);
      }
      renderAdminLists();
    });
  });

  // Event ganti
  document.querySelectorAll(".edit-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const type = btn.dataset.type;
      const id = parseInt(btn.dataset.id);
      bukaModalGanti(type, id);
    });
  });
}