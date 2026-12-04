const STORE_KEY = "shelfit_enterprise_v1";

const SEED_DATA = {
  assets: [
    {
      id: "ast-101",
      name: "MacBook Pro 14 M3 Pro",
      tag: "VFC-MAC-001",
      category: "Laptop",
      serial: "C02ZN19LMD6R",
      specs: "Apple M3 Pro / 18GB Unified / 512GB SSD / macOS",
      price: 49900000,
      warranty: "2027-08-15",
      status: "In Use",
      assignee: "Lê Thu Hà",
      location: "Văn phòng Quận 7 - HCM"
    },
    {
      id: "ast-102",
      name: "Dell Latitude 5440 Business",
      tag: "VFC-LAP-014",
      category: "Laptop",
      serial: "8H92K13",
      specs: "Core i5-1335U / 16GB DDR4 / 512GB NVMe / Win 11 Pro",
      price: 22500000,
      warranty: "2027-03-20",
      status: "In Use",
      assignee: "Trần Minh Tuấn",
      location: "Văn phòng Quận 7 - HCM"
    },
    {
      id: "ast-103",
      name: "HP ProDesk 400 G9 Workstation",
      tag: "VFC-PC-008",
      category: "Workstation",
      serial: "4CE31209XY",
      specs: "Core i7-12700 / 32GB RAM / 1TB NVMe / Win 11 Pro",
      price: 26800000,
      warranty: "2027-11-10",
      status: "Available",
      assignee: "",
      location: "Kho IT - Tầng 2"
    },
    {
      id: "ast-104",
      name: "Dell UltraSharp U2723QE 4K",
      tag: "VFC-MON-021",
      category: "Monitor",
      serial: "CN-09V2H-74261",
      specs: "27 inch 4K IPS Black / USB-C Hub 90W",
      price: 13200000,
      warranty: "2026-12-30",
      status: "Available",
      assignee: "",
      location: "Kho IT - Tầng 2"
    },
    {
      id: "ast-105",
      name: "FortiGate 60F Next-Gen Firewall",
      tag: "VFC-NET-002",
      category: "Network",
      serial: "FGT60FTK2309812",
      specs: "10x GE RJ45 Ports / Dual WAN / FortiOS 7.4",
      price: 18500000,
      warranty: "2027-05-01",
      status: "Maintenance",
      assignee: "",
      location: "Phòng Server - Rack 01"
    }
  ],
  people: [
    { id: "usr-1", name: "Lê Thu Hà", role: "Product Designer", dept: "Marketing & Design", email: "ha.lt@vfc.com.vn" },
    { id: "usr-2", name: "Trần Minh Tuấn", role: "Account Executive", dept: "Kinh doanh", email: "tuan.tm@vfc.com.vn" },
    { id: "usr-3", name: "Phạm Hoàng Nam", role: "System Engineer", dept: "Hạ tầng IT", email: "nam.ph@vfc.com.vn" },
    { id: "usr-4", name: "Đỗ Lan Anh", role: "Kế toán trưởng", dept: "Tài chính - Kế toán", email: "anh.dl@vfc.com.vn" }
  ],
  licenses: [
    { id: "lic-1", name: "Microsoft 365 Business Standard", key: "M365-VFC-ENT-2026", used: 42, total: 50, expiry: "2027-06-30" },
    { id: "lic-2", name: "Adobe Creative Cloud All Apps", key: "ADB-CC-TEAM-9921", used: 6, total: 10, expiry: "2027-02-15" },
    { id: "lic-3", name: "FortiClient VPN Enterprise", key: "FCT-EMS-5501-VFC", used: 38, total: 50, expiry: "2027-09-01" }
  ],
  logs: [
    {
      id: "log-1",
      assetId: "ast-101",
      type: "checkout",
      title: "Bàn giao VFC-MAC-001 cho Lê Thu Hà",
      note: "Kèm sạc MagSafe 70W và túi chống sốc",
      time: "04/12/2026 09:30"
    },
    {
      id: "log-2",
      assetId: "ast-102",
      type: "checkout",
      title: "Bàn giao VFC-LAP-014 cho Trần Minh Tuấn",
      note: "Cấp mới nhân sự phòng Kinh doanh",
      time: "02/12/2026 14:15"
    }
  ]
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(SEED_DATA));
  } catch (err) {
    return JSON.parse(JSON.stringify(SEED_DATA));
  }
}

let state = loadState();
let currentStatusFilter = "ALL";

function saveState() {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
  renderAll();
}

function showToast(msg) {
  const container = document.getElementById("toastContainer");
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 2800);
}

function esc(val) {
  return String(val || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatVND(num) {
  return Number(num || 0).toLocaleString("vi-VN") + " ₫";
}

function initials(name) {
  return String(name || "?")
    .split(" ")
    .slice(-2)
    .map(w => w[0])
    .join("")
    .toUpperCase();
}

function statusChip(status) {
  const map = {
    "In Use": `<span class="status-chip chip-use">Đang sử dụng</span>`,
    "Available": `<span class="status-chip chip-avail">Sẵn sàng</span>`,
    "Maintenance": `<span class="status-chip chip-maint">Bảo trì</span>`,
    "Retired": `<span class="status-chip chip-retire">Thanh lý</span>`
  };
  return map[status] || status;
}

// NAVIGATION
const TAB_TITLES = {
  overview: "Dashboard",
  assets: "Tài sản (Assets)",
  people: "Nhân sự & Phòng ban",
  licenses: "Bản quyền & SaaS",
  audits: "Nhật ký bàn giao"
};

window.switchTab = function (tabName) {
  document.querySelectorAll(".tab-content").forEach(el => el.classList.add("hidden"));
  const activeTab = document.getElementById(`tab-${tabName}`);
  if (activeTab) activeTab.classList.remove("hidden");

  document.querySelectorAll(".nav-link").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });
  document.getElementById("currentPageTitle").textContent = TAB_TITLES[tabName] || "Dashboard";
};

document.querySelectorAll(".nav-link").forEach(btn => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

window.focusCommandSearch = function () {
  switchTab("assets");
  document.getElementById("globalSearchInput").focus();
};

document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    focusCommandSearch();
  }
});

// RENDER OVERVIEW
function renderOverview() {
  const total = state.assets.length;
  const inUse = state.assets.filter(a => a.status === "In Use").length;
  const avail = state.assets.filter(a => a.status === "Available").length;
  const totalVal = state.assets.reduce((sum, a) => sum + Number(a.price || 0), 0);

  document.getElementById("navAssetCount").textContent = total;
  document.getElementById("navPeopleCount").textContent = state.people.length;

  document.getElementById("kpiTotalAssets").textContent = total;
  document.getElementById("kpiDeployed").textContent = inUse;
  document.getElementById("kpiDeployRate").textContent = `Chiếm ${total ? Math.round((inUse / total) * 100) : 0}% tổng kho`;
  document.getElementById("kpiReady").textContent = avail;
  document.getElementById("kpiTotalValue").textContent = formatVND(totalVal);

  // Category distribution bars
  const categories = ["Laptop", "Workstation", "Monitor", "Network"];
  document.getElementById("categoryBars").innerHTML = categories.map(cat => {
    const count = state.assets.filter(a => a.category === cat).length;
    const pct = total ? Math.round((count / total) * 100) : 0;
    return `
      <div>
        <div class="bar-item-head">
          <strong>${cat}</strong>
          <span>${count} thiết bị (${pct}%)</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${pct}%"></div>
        </div>
      </div>
    `;
  }).join("");

  // Recent timeline
  document.getElementById("recentTimeline").innerHTML = renderTimelineHTML(state.logs.slice(0, 5));
  document.getElementById("fullTimeline").innerHTML = renderTimelineHTML(state.logs);
}

function renderTimelineHTML(items) {
  if (!items.length) return `<p style="color:var(--text-muted)">Chưa có lịch sử hoạt động.</p>`;
  return items.map(item => `
    <div class="timeline-item">
      <div class="tl-dot ${item.type === 'checkout' ? 'out' : 'in'}">
        <i data-lucide="${item.type === 'checkout' ? 'arrow-up-right' : 'arrow-down-left'}"></i>
      </div>
      <div class="tl-content">
        <div class="tl-title"><strong>${esc(item.title)}</strong></div>
        <div class="tl-sub">${esc(item.note)} • ${esc(item.time)}</div>
      </div>
    </div>
  `).join("");
}

// RENDER ASSETS TABLE
function renderAssetsTable() {
  const q = document.getElementById("globalSearchInput").value.toLowerCase().trim();
  const cat = document.getElementById("categoryFilter").value;

  const filtered = state.assets.filter(a => {
    const matchQ =
      a.name.toLowerCase().includes(q) ||
      a.tag.toLowerCase().includes(q) ||
      a.serial.toLowerCase().includes(q) ||
      a.specs.toLowerCase().includes(q) ||
      (a.assignee && a.assignee.toLowerCase().includes(q));
    const matchStatus = currentStatusFilter === "ALL" || a.status === currentStatusFilter;
    const matchCat = cat === "ALL" || a.category === cat;
    return matchQ && matchStatus && matchCat;
  });

  document.getElementById("assetsTableBody").innerHTML = filtered.map(a => `
    <tr>
      <td>
        <div class="asset-primary-cell">
          <span class="asset-title-link" onclick="openDetailDrawer('${a.id}')">${esc(a.name)}</span>
          <span class="mono-badge">${esc(a.tag)}</span>
        </div>
      </td>
      <td>${esc(a.category)}</td>
      <td><span class="mono-badge">${esc(a.serial)}</span></td>
      <td style="max-width:260px; color:var(--text-secondary)">${esc(a.specs || "—")}</td>
      <td>
        ${a.assignee
          ? `<div class="user-chip"><span class="avatar-circle">${initials(a.assignee)}</span><strong>${esc(a.assignee)}</strong></div>`
          : `<span style="color:var(--text-muted)">Trong kho</span>`}
      </td>
      <td>${statusChip(a.status)}</td>
      <td style="color:var(--text-secondary)">${esc(a.warranty || "—")}</td>
      <td class="text-right">
        <div class="row-actions">
          ${a.assignee
            ? `<button class="btn btn-secondary btn-sm" onclick="openAssignModal('${a.id}', 'checkin')">Thu hồi</button>`
            : `<button class="btn btn-primary btn-sm" onclick="openAssignModal('${a.id}', 'checkout')">Bàn giao</button>`}
          <button class="btn btn-secondary btn-sm" onclick="openDetailDrawer('${a.id}')">Chi tiết</button>
        </div>
      </td>
    </tr>
  `).join("");
}

// RENDER PEOPLE & LICENSES
function renderPeopleAndLicenses() {
  document.getElementById("peopleGrid").innerHTML = state.people.map(p => {
    const holding = state.assets.filter(a => a.assignee === p.name);
    return `
      <div class="person-card">
        <div class="person-head">
          <div class="avatar-lg">${initials(p.name)}</div>
          <div>
            <strong>${esc(p.name)}</strong>
            <div style="font-size:0.8rem; color:var(--text-secondary)">${esc(p.role)} • ${esc(p.dept)}</div>
            <div style="font-size:0.78rem; color:var(--text-muted)">${esc(p.email)}</div>
          </div>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; padding-top:10px; border-top:1px solid var(--border)">
          <span style="font-size:0.82rem; color:var(--text-secondary)">Đang giữ: <strong>${holding.length} thiết bị</strong></span>
          <button class="btn btn-secondary btn-sm" onclick="deletePerson('${p.id}')">Xóa</button>
        </div>
      </div>
    `;
  }).join("");

  document.getElementById("licensesTableBody").innerHTML = state.licenses.map(l => {
    const pct = l.total ? Math.round((l.used / l.total) * 100) : 0;
    return `
      <tr>
        <td><strong>${esc(l.name)}</strong></td>
        <td><span class="mono-badge">${esc(l.key)}</span></td>
        <td style="width:220px">
          <div style="font-size:0.8rem; margin-bottom:4px"><strong>${l.used}</strong> / ${l.total} seats (${pct}%)</div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
        </td>
        <td>${esc(l.expiry || "Vĩnh viễn")}</td>
        <td class="text-right">
          <button class="btn btn-secondary btn-sm" onclick="deleteLicense('${l.id}')">Xóa</button>
        </td>
      </tr>
    `;
  }).join("");
}

function renderAll() {
  renderOverview();
  renderAssetsTable();
  renderPeopleAndLicenses();
  if (window.lucide) lucide.createIcons();
}

// SLIDE-OVER DRAWER
window.openDetailDrawer = function (assetId) {
  const a = state.assets.find(x => x.id === assetId);
  if (!a) return;

  document.getElementById("drawerTag").textContent = a.tag;
  document.getElementById("drawerName").textContent = a.name;
  document.getElementById("qrBoxTag").textContent = a.tag;
  document.getElementById("qrBoxSerial").textContent = `S/N: ${a.serial}`;

  const qrBox = document.getElementById("drawerQrCode");
  qrBox.innerHTML = "";
  if (typeof QRCode !== "undefined") {
    new QRCode(qrBox, {
      text: `ASSET:${a.tag}|SN:${a.serial}|NAME:${a.name}`,
      width: 92,
      height: 92
    });
  }

  document.getElementById("drawerActionButtons").innerHTML = `
    ${a.assignee
      ? `<button class="btn btn-primary btn-sm" onclick="openAssignModal('${a.id}', 'checkin')">Thu hồi về kho</button>`
      : `<button class="btn btn-primary btn-sm" onclick="openAssignModal('${a.id}', 'checkout')">Bàn giao nhân viên</button>`}
    <button class="btn btn-secondary btn-sm" onclick="openAssetDrawer('${a.id}')">Chỉnh sửa</button>
    <button class="btn btn-secondary btn-sm" style="color:var(--rose)" onclick="deleteAsset('${a.id}')">Xóa thiết bị</button>
  `;

  document.getElementById("drawerSpecList").innerHTML = `
    <div class="spec-row"><span class="spec-key">Trạng thái</span><span class="spec-val">${statusChip(a.status)}</span></div>
    <div class="spec-row"><span class="spec-key">Người sử dụng</span><span class="spec-val">${esc(a.assignee || "Chưa bàn giao")}</span></div>
    <div class="spec-row"><span class="spec-key">Danh mục</span><span class="spec-val">${esc(a.category)}</span></div>
    <div class="spec-row"><span class="spec-key">Serial Number</span><span class="spec-val">${esc(a.serial)}</span></div>
    <div class="spec-row"><span class="spec-key">Cấu hình</span><span class="spec-val">${esc(a.specs || "—")}</span></div>
    <div class="spec-row"><span class="spec-key">Vị trí</span><span class="spec-val">${esc(a.location || "—")}</span></div>
    <div class="spec-row"><span class="spec-key">Nguyên giá</span><span class="spec-val">${formatVND(a.price)}</span></div>
    <div class="spec-row"><span class="spec-key">Hạn bảo hành</span><span class="spec-val">${esc(a.warranty || "—")}</span></div>
  `;

  const assetLogs = state.logs.filter(l => l.assetId === a.id);
  document.getElementById("drawerHistory").innerHTML = renderTimelineHTML(assetLogs);

  document.getElementById("detailDrawer").classList.remove("hidden");
  if (window.lucide) lucide.createIcons();
};

window.closeDrawerOnBackdrop = function (e) {
  if (e.target.id === "detailDrawer") closeAllOverlays();
};

window.closeAllOverlays = function () {
  document.querySelectorAll(".drawer-backdrop, .modal-backdrop").forEach(el => el.classList.add("hidden"));
};

// ADD / EDIT ASSET MODAL
window.openAssetDrawer = function (editId = "") {
  closeAllOverlays();
  const form = document.getElementById("assetForm");
  form.reset();
  document.getElementById("fId").value = editId;

  if (editId) {
    const a = state.assets.find(x => x.id === editId);
    if (!a) return;
    document.getElementById("assetModalHeading").textContent = `Cập nhật ${a.tag}`;
    document.getElementById("fName").value = a.name;
    document.getElementById("fTag").value = a.tag;
    document.getElementById("fCategory").value = a.category;
    document.getElementById("fSerial").value = a.serial;
    document.getElementById("fSpecs").value = a.specs;
    document.getElementById("fPrice").value = a.price;
    document.getElementById("fWarranty").value = a.warranty;
    document.getElementById("fStatus").value = a.status;
    document.getElementById("fLocation").value = a.location;
  } else {
    document.getElementById("assetModalHeading").textContent = "Thêm thiết bị mới";
  }
  document.getElementById("assetModal").classList.remove("hidden");
};

document.getElementById("assetForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("fId").value;
  const old = state.assets.find(x => x.id === id);

  const item = {
    id: id || "ast-" + Date.now(),
    name: document.getElementById("fName").value.trim(),
    tag: document.getElementById("fTag").value.trim(),
    category: document.getElementById("fCategory").value,
    serial: document.getElementById("fSerial").value.trim(),
    specs: document.getElementById("fSpecs").value.trim(),
    price: Number(document.getElementById("fPrice").value || 0),
    warranty: document.getElementById("fWarranty").value,
    status: document.getElementById("fStatus").value,
    location: document.getElementById("fLocation").value.trim(),
    assignee: old ? old.assignee : ""
  };

  if (id) {
    const idx = state.assets.findIndex(x => x.id === id);
    state.assets[idx] = item;
    showToast(`Đã cập nhật thiết bị ${item.tag}`);
  } else {
    state.assets.unshift(item);
    showToast(`Đã thêm thiết bị ${item.tag}`);
  }
  saveState();
  closeAllOverlays();
  switchTab("assets");
});

// ASSIGN / CHECKIN MODAL
window.openAssignModal = function (assetId, mode) {
  closeAllOverlays();
  const a = state.assets.find(x => x.id === assetId);
  if (!a) return;

  document.getElementById("assignAssetId").value = assetId;
  document.getElementById("assignMode").value = mode;
  document.getElementById("assignNote").value = "";
  document.getElementById("assignTargetInfo").textContent = `${a.tag} — ${a.name} (SN: ${a.serial})`;

  const personField = document.getElementById("assignPersonField");
  if (mode === "checkout") {
    document.getElementById("assignModalTitle").textContent = "Bàn giao thiết bị cho nhân sự";
    personField.classList.remove("hidden");
    document.getElementById("assignPersonSelect").innerHTML = state.people
      .map(p => `<option value="${esc(p.name)}">${esc(p.name)} — ${esc(p.dept)}</option>`)
      .join("");
  } else {
    document.getElementById("assignModalTitle").textContent = `Thu hồi thiết bị từ ${a.assignee}`;
    personField.classList.add("hidden");
  }
  document.getElementById("assignModal").classList.remove("hidden");
};

document.getElementById("assignForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const assetId = document.getElementById("assignAssetId").value;
  const mode = document.getElementById("assignMode").value;
  const note = document.getElementById("assignNote").value.trim();
  const a = state.assets.find(x => x.id === assetId);
  if (!a) return;

  const now = new Date().toLocaleString("vi-VN", { hour12: false }).slice(0, 16);

  if (mode === "checkout") {
    const person = document.getElementById("assignPersonSelect").value;
    a.assignee = person;
    a.status = "In Use";
    state.logs.unshift({
      id: "log-" + Date.now(),
      assetId: a.id,
      type: "checkout",
      title: `Bàn giao ${a.tag} cho ${person}`,
      note: note || "Bàn giao sử dụng",
      time: now
    });
    showToast(`Đã bàn giao ${a.tag} cho ${person}`);
  } else {
    const prev = a.assignee;
    a.assignee = "";
    a.status = "Available";
    state.logs.unshift({
      id: "log-" + Date.now(),
      assetId: a.id,
      type: "checkin",
      title: `Thu hồi ${a.tag} từ ${prev} về kho`,
      note: note || "Đã kiểm tra tình trạng tốt",
      time: now
    });
    showToast(`Đã thu hồi ${a.tag} về kho`);
  }
  saveState();
  closeAllOverlays();
});

// PEOPLE & LICENSES MODALS
window.openPersonModal = () => document.getElementById("personModal").classList.remove("hidden");
window.openLicenseModal = () => document.getElementById("licenseModal").classList.remove("hidden");

document.getElementById("personForm").addEventListener("submit", (e) => {
  e.preventDefault();
  state.people.push({
    id: "usr-" + Date.now(),
    name: document.getElementById("pFullName").value.trim(),
    role: document.getElementById("pRole").value.trim(),
    dept: document.getElementById("pDept").value.trim(),
    email: document.getElementById("pEmail").value.trim()
  });
  e.target.reset();
  saveState();
  closeAllOverlays();
  showToast("Đã thêm nhân sự mới");
});

document.getElementById("licenseForm").addEventListener("submit", (e) => {
  e.preventDefault();
  state.licenses.push({
    id: "lic-" + Date.now(),
    name: document.getElementById("lName").value.trim(),
    key: document.getElementById("lKey").value.trim(),
    used: Number(document.getElementById("lUsed").value),
    total: Number(document.getElementById("lTotal").value),
    expiry: document.getElementById("lExpiry").value
  });
  e.target.reset();
  saveState();
  closeAllOverlays();
  showToast("Đã thêm bản quyền phần mềm");
});

window.deleteAsset = function (id) {
  if (confirm("Xóa thiết bị này khỏi hệ thống?")) {
    state.assets = state.assets.filter(a => a.id !== id);
    saveState();
    closeAllOverlays();
    showToast("Đã xóa thiết bị");
  }
};

window.deletePerson = function (id) {
  if (confirm("Xóa nhân sự này?")) {
    state.people = state.people.filter(p => p.id !== id);
    saveState();
  }
};

window.deleteLicense = function (id) {
  if (confirm("Xóa bản quyền này?")) {
    state.licenses = state.licenses.filter(l => l.id !== id);
    saveState();
  }
};

// FILTER EVENTS
document.querySelectorAll("#statusFilterPills .pill").forEach(pill => {
  pill.addEventListener("click", () => {
    document.querySelectorAll("#statusFilterPills .pill").forEach(p => p.classList.remove("active"));
    pill.classList.add("active");
    currentStatusFilter = pill.dataset.status;
    renderAssetsTable();
  });
});

document.getElementById("categoryFilter").addEventListener("change", renderAssetsTable);
document.getElementById("globalSearchInput").addEventListener("input", () => {
  switchTab("assets");
  renderAssetsTable();
});

// EXPORT CSV & RESET
document.getElementById("btnExportAll").addEventListener("click", () => {
  const headers = ["AssetTag", "TenThietBi", "DanhMuc", "Serial", "CauHinh", "NguoiSuDung", "TrangThai", "NguyenGia", "BaoHanh"];
  const rows = state.assets.map(a => [a.tag, a.name, a.category, a.serial, a.specs, a.assignee, a.status, a.price, a.warranty]
    .map(v => `"${String(v || "").replace(/"/g, '""')}"`).join(","));
  const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `VFC_IT_Assets_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
});

document.getElementById("btnResetData").addEventListener("click", () => {
  if (confirm("Khôi phục lại dữ liệu mẫu mặc định?")) {
    state = JSON.parse(JSON.stringify(SEED_DATA));
    saveState();
    showToast("Đã khôi phục dữ liệu mẫu");
  }
});

renderAll();
