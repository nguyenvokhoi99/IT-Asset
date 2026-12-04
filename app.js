const STORAGE_KEY = "it_asset_manager_v1";

const DEFAULT_ASSETS = [
  {
    id: "1",
    tag: "IT-LAP-001",
    type: "Laptop",
    model: "Dell Latitude 5440",
    serial: "8H92K13",
    specs: "Core i5-1335U / 16GB RAM / 512GB NVMe / Win 11 Pro",
    user: "Trần Minh Tuấn - Kinh doanh",
    status: "Đang sử dụng",
    note: "Bàn giao 01/2026, kèm sạc 65W"
  },
  {
    id: "2",
    tag: "IT-PC-014",
    type: "PC",
    model: "HP ProDesk 400 G9 SFF",
    serial: "4CE31209XY",
    specs: "Core i7-12700 / 32GB RAM / 1TB NVMe / Win 11 Pro",
    user: "Kho IT - Tầng 2",
    status: "Sẵn sàng",
    note: "Đã cài sẵn Office & VPN chuẩn công ty"
  },
  {
    id: "3",
    tag: "IT-MON-022",
    type: "Monitor",
    model: "Dell UltraSharp U2422H",
    serial: "CN-09V2H-74261",
    specs: "24 inch FHD IPS / USB-C Hub",
    user: "Phòng Kỹ thuật",
    status: "Bảo trì",
    note: "Lỗi cổng DisplayPort, chờ gửi bảo hành"
  }
];

let assets = JSON.parse(localStorage.getItem(STORAGE_KEY)) || DEFAULT_ASSETS;

const tableBody = document.getElementById("assetTableBody");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const filterType = document.getElementById("filterType");
const filterStatus = document.getElementById("filterStatus");

const modal = document.getElementById("assetModal");
const modalTitle = document.getElementById("modalTitle");
const assetForm = document.getElementById("assetForm");

function saveAssets() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(assets));
  render();
}

function updateStats() {
  document.getElementById("statTotal").textContent = assets.length;
  document.getElementById("statInUse").textContent = assets.filter(a => a.status === "Đang sử dụng").length;
  document.getElementById("statAvailable").textContent = assets.filter(a => a.status === "Sẵn sàng").length;
  document.getElementById("statRepair").textContent = assets.filter(a => a.status === "Bảo trì").length;
}

function getStatusBadge(status) {
  if (status === "Đang sử dụng") return `<span class="badge badge-use">${status}</span>`;
  if (status === "Sẵn sàng") return `<span class="badge badge-ready">${status}</span>`;
  return `<span class="badge badge-repair">${status}</span>`;
}

function render() {
  updateStats();
  const keyword = searchInput.value.toLowerCase().trim();
  const typeVal = filterType.value;
  const statusVal = filterStatus.value;

  const filtered = assets.filter(item => {
    const matchKeyword =
      item.tag.toLowerCase().includes(keyword) ||
      item.model.toLowerCase().includes(keyword) ||
      item.serial.toLowerCase().includes(keyword) ||
      (item.user && item.user.toLowerCase().includes(keyword)) ||
      (item.specs && item.specs.toLowerCase().includes(keyword));
    const matchType = typeVal === "ALL" || item.type === typeVal;
    const matchStatus = statusVal === "ALL" || item.status === statusVal;
    return matchKeyword && matchType && matchStatus;
  });

  tableBody.innerHTML = "";

  if (filtered.length === 0) {
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");

  filtered.forEach(item => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><span class="code-tag">${escapeHTML(item.tag)}</span></td>
      <td>${escapeHTML(item.type)}</td>
      <td><strong>${escapeHTML(item.model)}</strong></td>
      <td><span class="code-tag">${escapeHTML(item.serial)}</span></td>
      <td>${escapeHTML(item.specs || "-")}</td>
      <td>${escapeHTML(item.user || "Chưa bàn giao")}</td>
      <td>${getStatusBadge(item.status)}</td>
      <td>
        <div class="actions-cell">
          <button class="btn btn-secondary btn-sm" onclick="editAsset('${item.id}')">Sửa</button>
          <button class="btn btn-danger btn-sm" onclick="deleteAsset('${item.id}')">Xóa</button>
        </div>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

document.getElementById("btnOpenModal").addEventListener("click", () => {
  assetForm.reset();
  document.getElementById("assetId").value = "";
  modalTitle.textContent = "Thêm thiết bị mới";
  modal.classList.remove("hidden");
});

function closeModal() {
  modal.classList.add("hidden");
}
document.getElementById("btnCloseModal").addEventListener("click", closeModal);
document.getElementById("btnCancelModal").addEventListener("click", closeModal);

assetForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("assetId").value;
  const payload = {
    id: id || Date.now().toString(),
    tag: document.getElementById("assetTag").value.trim(),
    type: document.getElementById("assetType").value,
    model: document.getElementById("assetModel").value.trim(),
    serial: document.getElementById("assetSerial").value.trim(),
    specs: document.getElementById("assetSpecs").value.trim(),
    user: document.getElementById("assetUser").value.trim(),
    status: document.getElementById("assetStatus").value,
    note: document.getElementById("assetNote").value.trim()
  };

  if (id) {
    const idx = assets.findIndex(a => a.id === id);
    if (idx !== -1) assets[idx] = payload;
  } else {
    assets.unshift(payload);
  }

  saveAssets();
  closeModal();
});

window.editAsset = function (id) {
  const item = assets.find(a => a.id === id);
  if (!item) return;

  document.getElementById("assetId").value = item.id;
  document.getElementById("assetTag").value = item.tag;
  document.getElementById("assetType").value = item.type;
  document.getElementById("assetModel").value = item.model;
  document.getElementById("assetSerial").value = item.serial;
  document.getElementById("assetSpecs").value = item.specs;
  document.getElementById("assetUser").value = item.user;
  document.getElementById("assetStatus").value = item.status;
  document.getElementById("assetNote").value = item.note;

  modalTitle.textContent = `Cập nhật thiết bị (${item.tag})`;
  modal.classList.remove("hidden");
};

window.deleteAsset = function (id) {
  const item = assets.find(a => a.id === id);
  if (!item) return;
  if (confirm(`Bạn có chắc muốn xóa tài sản "${item.tag} - ${item.model}"?`)) {
    assets = assets.filter(a => a.id !== id);
    saveAssets();
  }
};

document.getElementById("btnExport").addEventListener("click", () => {
  const headers = ["MaTaiSan", "Loai", "Model", "Serial", "CauHinh", "NguoiSuDung", "TrangThai", "GhiChu"];
  const rows = assets.map(a => [
    a.tag, a.type, a.model, a.serial, a.specs, a.user, a.status, a.note
  ].map(val => `"${String(val || "").replace(/"/g, '""')}"`).join(","));

  const csvContent = "﻿" + [headers.join(","), ...rows].join("
");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `IT_Assets_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
});

document.getElementById("importFile").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (event) {
    const lines = event.target.result.split(/?
/).filter(line => line.trim() !== "");
    if (lines.length <= 1) return alert("File CSV không có dữ liệu!");

    const imported = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || [];
      const clean = cols.map(c => c.replace(/^"|"$/g, "").replace(/""/g, '"'));
      if (clean[0] && clean[2]) {
        imported.push({
          id: Date.now().toString() + i,
          tag: clean[0],
          type: clean[1] || "Laptop",
          model: clean[2],
          serial: clean[3] || "",
          specs: clean[4] || "",
          user: clean[5] || "",
          status: clean[6] || "Sẵn sàng",
          note: clean[7] || ""
        });
      }
    }

    if (imported.length > 0) {
      assets = [...imported, ...assets];
      saveAssets();
      alert(`Đã nhập thành công ${imported.length} thiết bị!`);
    }
    e.target.value = "";
  };
  reader.readAsText(file, "UTF-8");
});

searchInput.addEventListener("input", render);
filterType.addEventListener("change", render);
filterStatus.addEventListener("change", render);

render();
