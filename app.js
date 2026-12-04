const DB_KEY = "snipeit_clone_data_v1";

const INITIAL_DATA = {
  assets: [
    {
      id: "a1",
      name: "Laptop Kinh Doanh 01",
      tag: "IT-LAP-001",
      serial: "8H92K13",
      model: "Dell Latitude 5440 (i5-1335U / 16GB / 512GB)",
      status: "Deployed",
      assignedTo: "Trần Minh Tuấn",
      notes: "Kèm sạc Type-C 65W"
    },
    {
      id: "a2",
      name: "Workstation Kỹ Thuật 04",
      tag: "IT-PC-004",
      serial: "4CE31209XY",
      model: "HP ProDesk 400 G9 (i7-12700 / 32GB / 1TB NVMe)",
      status: "Ready to Deploy",
      assignedTo: "",
      notes: "Đã cài sẵn Windows 11 Pro & VPN"
    },
    {
      id: "a3",
      name: "MacBook Pro Thiết Kế",
      tag: "IT-MAC-002",
      serial: "C02ZN19LMD6R",
      model: "MacBook Pro 14 M3 Pro (18GB / 512GB)",
      status: "Deployed",
      assignedTo: "Lê Thu Hà",
      notes: "Bàn giao dự án Media"
    },
    {
      id: "a4",
      name: "Laptop Kế Toán 03",
      tag: "IT-LAP-009",
      serial: "PF3X910A",
      model: "Lenovo ThinkPad T14 Gen 4 (i5 / 16GB / 512GB)",
      status: "Pending",
      assignedTo: "",
      notes: "Đang thay pin tại hãng"
    }
  ],
  people: [
    { id: "p1", name: "Trần Minh Tuấn", email: "tuan.tm@company.vn", dept: "Kinh doanh" },
    { id: "p2", name: "Lê Thu Hà", email: "ha.lt@company.vn", dept: "Marketing" },
    { id: "p3", name: "Phạm Hoàng Nam", email: "nam.ph@company.vn", dept: "Kỹ thuật IT" }
  ],
  accessories: [
    { id: "acc1", name: "Chuột không dây Logitech M331", category: "Chuột", total: 20, remaining: 14 },
    { id: "acc2", name: "Cáp chuyển USB-C sang HDMI", category: "Cáp / Adapter", total: 15, remaining: 11 }
  ],
  licenses: [
    { id: "lic1", name: "Microsoft 365 Business Standard", key: "M365-ENT-8821-9901", seats: 50, expiry: "2027-01-15" },
    { id: "lic2", name: "Windows 11 Pro Volume", key: "W269N-WFGWX-YVC9B-4J6C9", seats: 30, expiry: "Vĩnh viễn" }
  ],
  logs: [
    {
      time: "04/12/2026 09:15",
      action: "Checkout",
      target: "IT-LAP-001 (Dell Latitude 5440)",
      person: "Trần Minh Tuấn",
      note: "Bàn giao máy mới nhận việc"
    },
    {
      time: "03/12/2026 16:40",
      action: "Checkout",
      target: "IT-MAC-002 (MacBook Pro 14)",
      person: "Lê Thu Hà",
      note: "Cấp phát phòng Marketing"
    }
  ]
};

function loadDB() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(INITIAL_DATA));
  } catch (e) {
    return JSON.parse(JSON.stringify(INITIAL_DATA));
  }
}

let db = loadDB();

function saveDB() {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
  renderAll();
}

// Navigation giữa các tab chuẩn Snipe-IT
window.switchView = function (viewName) {
  document.querySelectorAll(".view-section").forEach(sec => sec.classList.add("hidden"));
  const target = document.getElementById(`view-${viewName}`);
  if (target) target.classList.remove("hidden");

  document.querySelectorAll(".nav-item").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });
};

document.querySelectorAll(".nav-item").forEach(btn => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

// Helper Escape HTML
function esc(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getStatusHTML(status) {
  const map = {
    "Deployed": `<span class="badge b-deployed"><span class="dot"></span>Deployed</span>`,
    "Ready to Deploy": `<span class="badge b-ready"><span class="dot"></span>Ready to Deploy</span>`,
    "Pending": `<span class="badge b-pending"><span class="dot"></span>Pending</span>`,
    "Archived": `<span class="badge b-archived"><span class="dot"></span>Archived</span>`
  };
  return map[status] || status;
}

// Render Dashboard
function renderDashboard() {
  document.getElementById("dashAssetsCount").textContent = db.assets.length;
  document.getElementById("dashLicensesCount").textContent = db.licenses.length;
  document.getElementById("dashAccessoriesCount").textContent = db.accessories.length;
  document.getElementById("dashPeopleCount").textContent = db.people.length;

  const recentLogs = db.logs.slice(0, 6);
  document.getElementById("dashLogsBody").innerHTML = recentLogs.map(l => `
    <tr>
      <td>${esc(l.time)}</td>
      <td><strong>${esc(l.action)}</strong></td>
      <td>${esc(l.target)}</td>
      <td>${esc(l.person)}</td>
      <td>${esc(l.note)}</td>
    </tr>
  `).join("");

  const statuses = ["Deployed", "Ready to Deploy", "Pending", "Archived"];
  document.getElementById("statusSummaryBox").innerHTML = statuses.map(st => {
    const count = db.assets.filter(a => a.status === st).length;
    return `
      <div class="status-row">
        <span>${getStatusHTML(st)}</span>
        <strong>${count} thiết bị</strong>
      </div>
    `;
  }).join("");
}

// Render Assets Table
function renderAssets() {
  const keyword = document.getElementById("globalSearch").value.toLowerCase().trim();
  const statusFilter = document.getElementById("assetStatusFilter").value;

  const list = db.assets.filter(a => {
    const matchText =
      a.name.toLowerCase().includes(keyword) ||
      a.tag.toLowerCase().includes(keyword) ||
      a.serial.toLowerCase().includes(keyword) ||
      a.model.toLowerCase().includes(keyword) ||
      (a.assignedTo && a.assignedTo.toLowerCase().includes(keyword));
    const matchStatus = statusFilter === "ALL" || a.status === statusFilter;
    return matchText && matchStatus;
  });

  document.getElementById("assetsTableBody").innerHTML = list.map(a => {
    const isCheckedOut = Boolean(a.assignedTo);
    const checkBtn = isCheckedOut
      ? `<button class="btn btn-checkin" onclick="openCheckModal('${a.id}', 'checkin')">Checkin</button>`
      : `<button class="btn btn-checkout" onclick="openCheckModal('${a.id}', 'checkout')">Checkout</button>`;

    return `
      <tr>
        <td><strong>${esc(a.name)}</strong></td>
        <td><span class="tag-pill">${esc(a.tag)}</span></td>
        <td><span class="tag-pill">${esc(a.serial)}</span></td>
        <td>${esc(a.model)}</td>
        <td>${getStatusHTML(a.status)}</td>
        <td>${a.assignedTo ? `👤 <strong>${esc(a.assignedTo)}</strong>` : '<span style="color:#999">—</span>'}</td>
        <td><button class="btn btn-light btn-xs" onclick="showQR('${a.id}')">QR</button></td>
        <td>${checkBtn}</td>
        <td>
          <button class="btn btn-light btn-xs" onclick="openAssetModal('${a.id}')">Sửa</button>
          <button class="btn btn-danger btn-xs" onclick="deleteAsset('${a.id}')">Xóa</button>
        </td>
      </tr>
    `;
  }).join("");
}

// Render Accessories, Licenses, People, Logs
function renderOthers() {
  document.getElementById("accessoriesTableBody").innerHTML = db.accessories.map(acc => `
    <tr>
      <td><strong>${esc(acc.name)}</strong></td>
      <td>${esc(acc.category)}</td>
      <td>${acc.total}</td>
      <td><strong>${acc.remaining}</strong></td>
      <td><button class="btn btn-danger btn-xs" onclick="deleteItem('accessories', '${acc.id}')">Xóa</button></td>
    </tr>
  `).join("");

  document.getElementById("licensesTableBody").innerHTML = db.licenses.map(lic => `
    <tr>
      <td><strong>${esc(lic.name)}</strong></td>
      <td><span class="tag-pill">${esc(lic.key)}</span></td>
      <td>${lic.seats}</td>
      <td>${esc(lic.expiry || "Không thời hạn")}</td>
      <td><button class="btn btn-danger btn-xs" onclick="deleteItem('licenses', '${lic.id}')">Xóa</button></td>
    </tr>
  `).join("");

  document.getElementById("peopleTableBody").innerHTML = db.people.map(p => {
    const holdingCount = db.assets.filter(a => a.assignedTo === p.name).length;
    return `
      <tr>
        <td><strong>${esc(p.name)}</strong></td>
        <td>${esc(p.email)}</td>
        <td>${esc(p.dept)}</td>
        <td><span class="tag-pill">${holdingCount} thiết bị</span></td>
        <td><button class="btn btn-danger btn-xs" onclick="deleteItem('people', '${p.id}')">Xóa</button></td>
      </tr>
    `;
  }).join("");

  document.getElementById("fullLogsBody").innerHTML = db.logs.map(l => `
    <tr>
      <td>${esc(l.time)}</td>
      <td><strong>${esc(l.action)}</strong></td>
      <td>${esc(l.target)}</td>
      <td>${esc(l.person)}</td>
      <td>${esc(l.note)}</td>
    </tr>
  `).join("");
}

function renderAll() {
  renderDashboard();
  renderAssets();
  renderOthers();
}

// Modals Control
window.closeModals = function () {
  document.querySelectorAll(".modal").forEach(m => m.classList.add("hidden"));
};

document.getElementById("btnQuickAdd").addEventListener("click", () => openAssetModal());

window.openAssetModal = function (id = "") {
  const form = document.getElementById("assetForm");
  form.reset();
  document.getElementById("editAssetId").value = id;

  if (id) {
    const item = db.assets.find(a => a.id === id);
    if (!item) return;
    document.getElementById("assetModalTitle").textContent = `Cập nhật: ${item.tag}`;
    document.getElementById("fAssetName").value = item.name;
    document.getElementById("fAssetTag").value = item.tag;
    document.getElementById("fAssetSerial").value = item.serial;
    document.getElementById("fAssetStatus").value = item.status;
    document.getElementById("fAssetModel").value = item.model;
    document.getElementById("fAssetNotes").value = item.notes;
  } else {
    document.getElementById("assetModalTitle").textContent = "Thêm Tài sản mới";
  }
  document.getElementById("assetModal").classList.remove("hidden");
};

document.getElementById("assetForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("editAssetId").value;
  const existing = db.assets.find(a => a.id === id);

  const payload = {
    id: id || "a" + Date.now(),
    name: document.getElementById("fAssetName").value.trim(),
    tag: document.getElementById("fAssetTag").value.trim(),
    serial: document.getElementById("fAssetSerial").value.trim(),
    status: document.getElementById("fAssetStatus").value,
    model: document.getElementById("fAssetModel").value.trim(),
    notes: document.getElementById("fAssetNotes").value.trim(),
    assignedTo: existing ? existing.assignedTo : ""
  };

  if (id) {
    const idx = db.assets.findIndex(a => a.id === id);
    db.assets[idx] = payload;
  } else {
    db.assets.unshift(payload);
  }
  saveDB();
  closeModals();
  switchView("assets");
});

// Checkout / Checkin Workflow chuẩn Snipe-IT
window.openCheckModal = function (assetId, type) {
  const asset = db.assets.find(a => a.id === assetId);
  if (!asset) return;

  document.getElementById("checkAssetId").value = assetId;
  document.getElementById("checkActionType").value = type;
  document.getElementById("checkNote").value = "";
  document.getElementById("checkAssetInfo").textContent = `Thiết bị: [${asset.tag}] ${asset.name} - ${asset.model}`;

  const userGroup = document.getElementById("checkoutUserGroup");
  const submitBtn = document.getElementById("checkSubmitBtn");

  if (type === "checkout") {
    document.getElementById("checkModalTitle").textContent = "Bàn giao Tài sản (Checkout)";
    userGroup.classList.remove("hidden");
    submitBtn.textContent = "Xác nhận Bàn giao";
    document.getElementById("checkUserSelect").innerHTML = db.people
      .map(p => `<option value="${esc(p.name)}">${esc(p.name)} (${esc(p.dept)})</option>`)
      .join("");
  } else {
    document.getElementById("checkModalTitle").textContent = `Thu hồi Tài sản từ ${asset.assignedTo} (Checkin)`;
    userGroup.classList.add("hidden");
    submitBtn.textContent = "Xác nhận Thu hồi về kho";
  }

  document.getElementById("checkModal").classList.remove("hidden");
};

document.getElementById("checkForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const assetId = document.getElementById("checkAssetId").value;
  const type = document.getElementById("checkActionType").value;
  const note = document.getElementById("checkNote").value.trim();
  const asset = db.assets.find(a => a.id === assetId);
  if (!asset) return;

  const now = new Date().toLocaleString("vi-VN", { hour12: false }).slice(0, 16);

  if (type === "checkout") {
    const user = document.getElementById("checkUserSelect").value;
    asset.assignedTo = user;
    asset.status = "Deployed";
    db.logs.unshift({
      time: now,
      action: "Checkout",
      target: `${asset.tag} (${asset.name})`,
      person: user,
      note: note || "Bàn giao thiết bị"
    });
  } else {
    const prevUser = asset.assignedTo;
    asset.assignedTo = "";
    asset.status = "Ready to Deploy";
    db.logs.unshift({
      time: now,
      action: "Checkin",
      target: `${asset.tag} (${asset.name})`,
      person: prevUser,
      note: note || "Thu hồi thiết bị về kho"
    });
  }

  saveDB();
  closeModals();
});

// QR Generator
window.showQR = function (assetId) {
  const asset = db.assets.find(a => a.id === assetId);
  if (!asset) return;

  const container = document.getElementById("qrcodeContainer");
  container.innerHTML = "";
  if (typeof QRCode !== "undefined") {
    new QRCode(container, {
      text: `TAG:${asset.tag}|SN:${asset.serial}|MODEL:${asset.model}`,
      width: 110,
      height: 110
    });
  } else {
    container.textContent = `[QR: ${asset.tag}]`;
  }

  document.getElementById("qrTagText").textContent = asset.tag;
  document.getElementById("qrModelText").textContent = asset.model;
  document.getElementById("qrSerialText").textContent = `S/N: ${asset.serial}`;
  document.getElementById("qrModal").classList.remove("hidden");
};

// Other Modals
window.openPersonModal = () => document.getElementById("personModal").classList.remove("hidden");
window.openAccessoryModal = () => document.getElementById("accessoryModal").classList.remove("hidden");
window.openLicenseModal = () => document.getElementById("licenseModal").classList.remove("hidden");

document.getElementById("personForm").addEventListener("submit", (e) => {
  e.preventDefault();
  db.people.push({
    id: "p" + Date.now(),
    name: document.getElementById("pName").value.trim(),
    email: document.getElementById("pEmail").value.trim(),
    dept: document.getElementById("pDept").value.trim()
  });
  e.target.reset();
  saveDB();
  closeModals();
});

document.getElementById("accessoryForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const qty = Number(document.getElementById("accQty").value);
  db.accessories.push({
    id: "acc" + Date.now(),
    name: document.getElementById("accName").value.trim(),
    category: document.getElementById("accCat").value.trim(),
    total: qty,
    remaining: qty
  });
  e.target.reset();
  saveDB();
  closeModals();
});

document.getElementById("licenseForm").addEventListener("submit", (e) => {
  e.preventDefault();
  db.licenses.push({
    id: "lic" + Date.now(),
    name: document.getElementById("licName").value.trim(),
    key: document.getElementById("licKey").value.trim(),
    seats: Number(document.getElementById("licSeats").value),
    expiry: document.getElementById("licExp").value
  });
  e.target.reset();
  saveDB();
  closeModals();
});

window.deleteAsset = function (id) {
  if (confirm("Xóa tài sản này?")) {
    db.assets = db.assets.filter(a => a.id !== id);
    saveDB();
  }
};

window.deleteItem = function (collection, id) {
  if (confirm("Xác nhận xóa mục này?")) {
    db[collection] = db[collection].filter(x => x.id !== id);
    saveDB();
  }
};

// Export CSV
document.getElementById("btnExportCSV").addEventListener("click", () => {
  const headers = ["AssetTag", "TenThietBi", "Serial", "Model", "TrangThai", "NguoiSuDung", "GhiChu"];
  const rows = db.assets.map(a => [a.tag, a.name, a.serial, a.model, a.status, a.assignedTo, a.notes]
    .map(v => `"${String(v || "").replace(/"/g, '""')}"`).join(","));
  const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `SnipeIT_Assets_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
});

// Search & Filter listeners
document.getElementById("globalSearch").addEventListener("input", () => {
  switchView("assets");
  renderAssets();
});
document.getElementById("assetStatusFilter").addEventListener("change", renderAssets);

document.getElementById("btnResetDemo").addEventListener("click", () => {
  if (confirm("Khôi phục toàn bộ dữ liệu mẫu ban đầu?")) {
    db = JSON.parse(JSON.stringify(INITIAL_DATA));
    saveDB();
  }
});

renderAll();
