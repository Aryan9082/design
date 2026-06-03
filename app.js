/* ============================================================
   LeadPilot — Application Logic
   ============================================================ */

'use strict';

// ─────────────────────────────────────────────
// DATA LAYER
// ─────────────────────────────────────────────

const REPS = [
  { name: 'Arjun Sharma',  initials: 'AS', color: '#6366f1', leads: 54, converted: 12, rate: 22.2 },
  { name: 'Priya Nair',    initials: 'PN', color: '#10b981', leads: 47, converted: 9,  rate: 19.1 },
  { name: 'Rahul Mehta',   initials: 'RM', color: '#f59e0b', leads: 61, converted: 11, rate: 18.0 },
  { name: 'Sneha Patel',   initials: 'SP', color: '#ec4899', leads: 43, converted: 7,  rate: 16.3 },
  { name: 'Karan Singh',   initials: 'KS', color: '#3b82f6', leads: 43, converted: 10, rate: 23.3 },
];

const SOURCES = ['Website','WhatsApp','Instagram','Referral','Facebook','Walk-in'];
const STATUS_LIST = ['New','Contacted','Qualified','Not Interested','Converted'];

const NAMES = [
  'Ravi Shankar','Anita Sharma','Vikram Iyer','Kavya Reddy','Rohan Patel',
  'Nisha Mehta','Aditya Kumar','Deepa Krishnan','Suresh Babu','Pooja Nair',
  'Manish Gupta','Shreya Singh','Karan Kapoor','Divya Pillai','Aryan Joshi',
  'Meera Thomas','Rajesh Verma','Swathi Menon','Nitin Bhatia','Preethi Rao',
  'Ajay Tiwari','Lakshmi Iyer','Rahul Sinha','Sonal Desai','Varun Nambiar',
  'Anusha Mishra','Dinesh Chawla','Renuka Mohan','Santosh Kumar','Pallavi Ghosh',
  'Abhijit Roy','Tanvi Shah','Gaurav Malhotra','Sukanya Dey','Harish Pandey',
  'Vidya Nair','Sanjay Goel','Uma Krishnamurthy','Rohit Agarwal','Juhi Sharma',
  'Manoj Pillai','Sunita Rawat','Prakash Hegde','Nandini Jain','Tarun Saxena',
  'Rashmi Choudhury','Vivek Murthy','Sangeeta Rao','Akash Dubey','Bhavna Patel',
];

const CITIES = ['Bangalore','Mumbai','Delhi','Hyderabad','Chennai','Pune','Kolkata','Ahmedabad','Jaipur','Surat'];

function randomEl(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function genPhone() {
  const prefixes = ['98','97','96','90','88','87','70','77','80'];
  return `+91 ${randomEl(prefixes)}${randomInt(100,999)} ${randomInt(10000,99999)}`;
}

function genDate(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function generateLeads(count = 50) {
  return Array.from({ length: count }, (_, i) => {
    const name = NAMES[i % NAMES.length];
    const parts = name.split(' ');
    const initials = (parts[0][0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
    const rep = randomEl(REPS);
    const status = randomEl(STATUS_LIST);
    const source = randomEl(SOURCES);
    const priority = randomEl(['High','Normal','Low']);
    const city = randomEl(CITIES);
    const daysAgo = randomInt(0, 90);
    const colors = ['#6366f1','#10b981','#f59e0b','#ec4899','#3b82f6','#14b8a6','#ef4444','#8b5cf6'];
    return {
      id: i + 1,
      name,
      initials,
      color: randomEl(colors),
      phone: genPhone(),
      email: `${parts[0].toLowerCase()}.${parts[1] ? parts[1].toLowerCase() : 'x'}@gmail.com`,
      status,
      source,
      rep: rep.name,
      repColor: rep.color,
      repInitials: rep.initials,
      date: genDate(daysAgo),
      daysAgo,
      priority,
      city,
    };
  });
}

const ALL_LEADS = generateLeads(50);

// ─────────────────────────────────────────────
// UTILITY
// ─────────────────────────────────────────────

function statusClass(s) {
  return {
    'New': 'status-new',
    'Contacted': 'status-contacted',
    'Qualified': 'status-qualified',
    'Not Interested': 'status-not-interested',
    'Converted': 'status-converted',
  }[s] || 'status-new';
}

function priorityColor(p) {
  return { 'High': '#ef4444', 'Normal': '#f59e0b', 'Low': '#10b981' }[p] || '#f59e0b';
}

function showToast(msg, type = 'info') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast toast-${type} show`;
  clearTimeout(t._timer);
  t._timer = setTimeout(() => { t.className = 'toast'; }, 3000);
}

// ─────────────────────────────────────────────
// NAVIGATION
// ─────────────────────────────────────────────

const SCREEN_MAP = {
  dashboard: { screen: 'screen-dashboard', title: 'Dashboard', bc: 'Dashboard' },
  leads: { screen: 'screen-leads', title: 'Lead Listing', bc: 'Lead Listing' },
  management: { screen: 'screen-management', title: 'Lead Management', bc: 'Lead Management' },
  details: { screen: 'screen-details', title: 'Lead Details', bc: 'Lead Details' },
};

let currentScreen = 'dashboard';

function navigateTo(key, leadId = null) {
  // Hide all screens
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  const info = SCREEN_MAP[key];
  if (!info) return;

  document.getElementById(info.screen).classList.add('active');
  document.getElementById('page-title').textContent = info.title;
  document.getElementById('breadcrumb-current').textContent = info.bc;

  const navEl = document.getElementById(`nav-${key}`);
  if (navEl) navEl.classList.add('active');

  currentScreen = key;

  if (key === 'details' && leadId !== null) {
    renderDetailView(leadId);
  }
}

document.querySelectorAll('.nav-item[data-screen]').forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    const s = item.getAttribute('data-screen');
    if (['dashboard','leads','management'].includes(s)) navigateTo(s);
    else showToast(`${s.charAt(0).toUpperCase() + s.slice(1)} coming soon`, 'info');
  });
});

// ─────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────

function renderFunnel() {
  const data = [
    { label: 'New Leads',    val: 2481, color: '#6366f1' },
    { label: 'Contacted',   val: 1842, color: '#3b82f6' },
    { label: 'Qualified',   val: 874,  color: '#f59e0b' },
    { label: 'In Negotiation', val: 521, color: '#10b981' },
    { label: 'Converted',   val: 412,  color: '#10b981' },
  ];
  const max = data[0].val;
  const container = document.getElementById('funnel-chart');
  container.innerHTML = data.map((d, i) => {
    const pct = Math.round((d.val / max) * 100);
    const width = 45 + pct * 0.55;
    return `<div class="funnel-step" style="background:${d.color}22;border:1px solid ${d.color}44;margin:0 ${(100-width)/2}%;">
      <span class="funnel-label">${d.label}</span>
      <span style="display:flex;align-items:center;gap:8px">
        <span class="funnel-val" style="color:${d.color}">${d.val.toLocaleString()}</span>
        <span class="funnel-pct" style="color:${d.color}99">${i===0?'100%':Math.round((d.val/max)*100)+'%'}</span>
      </span>
    </div>`;
  }).join('');
}

function renderDonut() {
  const sourceData = [
    { label: 'Website',   val: 32, color: '#6366f1' },
    { label: 'WhatsApp',  val: 24, color: '#10b981' },
    { label: 'Instagram', val: 18, color: '#ec4899' },
    { label: 'Referral',  val: 14, color: '#f59e0b' },
    { label: 'Facebook',  val: 8,  color: '#3b82f6' },
    { label: 'Walk-in',   val: 4,  color: '#14b8a6' },
  ];

  const canvas = document.getElementById('donut-canvas');
  const ctx = canvas.getContext('2d');
  const cx = 90, cy = 90, r = 70, ir = 48;
  const total = sourceData.reduce((a, b) => a + b.val, 0);
  let angle = -Math.PI / 2;

  ctx.clearRect(0, 0, 180, 180);

  sourceData.forEach(d => {
    const sweep = (d.val / total) * 2 * Math.PI;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = d.color;
    ctx.fill();
    angle += sweep;
  });

  // Donut hole
  ctx.beginPath();
  ctx.arc(cx, cy, ir, 0, 2 * Math.PI);
  ctx.fillStyle = '#161728';
  ctx.fill();

  // Center text
  ctx.fillStyle = '#f0f1ff';
  ctx.font = 'bold 18px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('2.4K', cx, cy - 7);
  ctx.fillStyle = '#8b8fa8';
  ctx.font = '10px Inter, sans-serif';
  ctx.fillText('Total', cx, cy + 10);

  const legend = document.getElementById('donut-legend');
  legend.innerHTML = sourceData.map(d => `
    <div class="legend-item">
      <span class="legend-dot" style="background:${d.color}"></span>
      <span class="legend-label">${d.label}</span>
      <span class="legend-val">${d.val}%</span>
    </div>
  `).join('');
}

function renderTrendChart() {
  const canvas = document.getElementById('trend-canvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  const data = [42,58,37,71,64,89,55,78,94,63,47,82,91,67,73,86,52,95,80,68,74,61,88,75,59,83,70,96];
  const max = Math.max(...data) + 10;
  const pad = { t: 10, r: 10, b: 25, l: 30 };
  const chartW = W - pad.l - pad.r;
  const chartH = H - pad.t - pad.b;

  ctx.clearRect(0, 0, W, H);

  // Grid lines
  const gridLines = 4;
  for (let i = 0; i <= gridLines; i++) {
    const y = pad.t + (chartH / gridLines) * i;
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    ctx.moveTo(pad.l, y);
    ctx.lineTo(pad.l + chartW, y);
    ctx.stroke();

    const val = Math.round(max - (max / gridLines) * i);
    ctx.fillStyle = '#555772';
    ctx.font = '9px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(val, pad.l - 4, y + 3);
  }

  // Gradient fill
  const gradFill = ctx.createLinearGradient(0, pad.t, 0, pad.t + chartH);
  gradFill.addColorStop(0, 'rgba(99,102,241,0.3)');
  gradFill.addColorStop(1, 'rgba(99,102,241,0.02)');

  const pts = data.map((v, i) => ({
    x: pad.l + (i / (data.length - 1)) * chartW,
    y: pad.t + chartH - (v / max) * chartH
  }));

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    const cp1x = pts[i - 1].x + (pts[i].x - pts[i - 1].x) * 0.5;
    const cp1y = pts[i - 1].y;
    const cp2x = pts[i - 1].x + (pts[i].x - pts[i - 1].x) * 0.5;
    const cp2y = pts[i].y;
    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, pts[i].x, pts[i].y);
  }
  ctx.lineTo(pts[pts.length - 1].x, pad.t + chartH);
  ctx.lineTo(pts[0].x, pad.t + chartH);
  ctx.closePath();
  ctx.fillStyle = gradFill;
  ctx.fill();

  // Line
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    const cp1x = pts[i - 1].x + (pts[i].x - pts[i - 1].x) * 0.5;
    const cp1y = pts[i - 1].y;
    const cp2x = pts[i - 1].x + (pts[i].x - pts[i - 1].x) * 0.5;
    const cp2y = pts[i].y;
    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, pts[i].x, pts[i].y);
  }
  ctx.strokeStyle = '#6366f1';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function renderTeamTable() {
  const tbody = document.getElementById('team-table-body');
  const colors = ['#6366f1','#10b981','#f59e0b','#ec4899','#3b82f6'];
  const sorted = [...REPS].sort((a, b) => b.converted - a.converted);
  tbody.innerHTML = sorted.map((r, i) => {
    const barColor = r.rate > 22 ? '#10b981' : r.rate > 18 ? '#f59e0b' : '#6366f1';
    return `<tr>
      <td><div class="rep-cell">
        <div class="rep-av" style="background:${colors[i]}">${r.initials}</div>
        <span class="rep-name">${r.name}</span>
      </div></td>
      <td style="color:var(--text-primary);font-weight:600">${r.leads}</td>
      <td>${Math.round(r.leads * 0.8)}</td>
      <td style="color:var(--green);font-weight:600">${r.converted}</td>
      <td>${r.rate.toFixed(1)}%</td>
      <td>
        <div class="score-bar-wrap">
          <div class="score-bar-bg">
            <div class="score-bar-fill" style="width:${r.rate/30*100}%;background:${barColor}"></div>
          </div>
          <span class="score-text">${Math.round(r.rate * 4)}</span>
        </div>
      </td>
    </tr>`;
  }).join('');
}

const ACTIVITY_DATA = [
  { color: '#10b981', text: '<strong>Arjun Sharma</strong> converted lead <strong>Kavya Reddy</strong> to customer', time: '2 min ago' },
  { color: '#6366f1', text: '<strong>Priya Nair</strong> updated status of <strong>Rohan Patel</strong> → Qualified', time: '8 min ago' },
  { color: '#f59e0b', text: '<strong>Rahul Mehta</strong> scheduled follow-up for <strong>Nisha Mehta</strong>', time: '15 min ago' },
  { color: '#3b82f6', text: '<strong>AI Auto-Assign</strong> routed 3 new leads from Instagram to Arjun', time: '22 min ago' },
  { color: '#ec4899', text: '<strong>Sneha Patel</strong> logged a call with <strong>Aditya Kumar</strong> (8 min)', time: '31 min ago' },
  { color: '#10b981', text: '<strong>New lead</strong> from Website: <strong>Deepa Krishnan</strong> — Bangalore', time: '47 min ago' },
  { color: '#ef4444', text: '<strong>Duplicate detected</strong> for +91 98234 11222, merged automatically', time: '1h ago' },
];

function renderActivityFeed() {
  const feed = document.getElementById('activity-feed');
  feed.innerHTML = ACTIVITY_DATA.map(a => `
    <div class="activity-item">
      <div class="activity-dot-wrap">
        <div class="activity-dot" style="background:${a.color}"></div>
      </div>
      <div class="activity-content">
        <div class="activity-text">${a.text}</div>
        <div class="activity-time">${a.time}</div>
      </div>
    </div>
  `).join('');
}

// Chart period tabs
document.querySelectorAll('.chart-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.chart-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderTrendChart();
  });
});

// ─────────────────────────────────────────────
// LEAD LISTING
// ─────────────────────────────────────────────

let currentPage = 1;
const PAGE_SIZE = 15;
let filteredLeads = [...ALL_LEADS];
let selectedLeads = new Set();
let sortCol = 'daysAgo';
let sortDir = 1;

function applyFilters() {
  const q = (document.getElementById('lead-search-input')?.value || '').toLowerCase();
  const st = document.getElementById('filter-status')?.value || '';
  const src = document.getElementById('filter-source')?.value || '';
  const rep = document.getElementById('filter-rep')?.value || '';

  filteredLeads = ALL_LEADS.filter(l => {
    const matchQ = !q || l.name.toLowerCase().includes(q) || l.phone.includes(q) || l.email.includes(q);
    const matchSt = !st || l.status === st;
    const matchSrc = !src || l.source === src;
    const matchRep = !rep || l.rep === rep;
    return matchQ && matchSt && matchSrc && matchRep;
  });

  // Sort
  filteredLeads.sort((a, b) => {
    let va = a[sortCol], vb = b[sortCol];
    if (typeof va === 'string') va = va.toLowerCase();
    if (typeof vb === 'string') vb = vb.toLowerCase();
    return (va > vb ? 1 : va < vb ? -1 : 0) * sortDir;
  });

  currentPage = 1;
  renderLeadsTable();
  updateStripCounts();
}

function renderLeadsTable() {
  const tbody = document.getElementById('leads-tbody');
  const start = (currentPage - 1) * PAGE_SIZE;
  const page = filteredLeads.slice(start, start + PAGE_SIZE);

  tbody.innerHTML = page.map(l => `
    <tr class="${selectedLeads.has(l.id) ? 'selected' : ''}" data-id="${l.id}">
      <td class="col-check">
        <input type="checkbox" class="lead-cb" data-id="${l.id}" ${selectedLeads.has(l.id) ? 'checked' : ''} />
      </td>
      <td>
        <div class="lead-name-cell">
          <div class="lead-av" style="background:${l.color}">${l.initials}</div>
          <div>
            <div class="lead-main-name">${l.name}</div>
            <div class="lead-sub">${l.city}</div>
          </div>
        </div>
      </td>
      <td class="contact-cell">
        <div class="phone">${l.phone}</div>
        <div>${l.email}</div>
      </td>
      <td><span class="status-badge ${statusClass(l.status)}">${l.status}</span></td>
      <td><span class="source-tag">${l.source}</span></td>
      <td>
        <div class="rep-cell" style="gap:6px">
          <div class="rep-av" style="background:${l.repColor};width:22px;height:22px;font-size:9px">${l.repInitials}</div>
          <span style="font-size:12px;color:var(--text-secondary)">${l.rep.split(' ')[0]}</span>
        </div>
      </td>
      <td style="color:var(--text-muted);font-size:12px">${l.date}</td>
      <td>
        <span class="priority-dot priority-${l.priority.toLowerCase()}"></span>
        <span style="font-size:12px;color:var(--text-secondary);margin-left:5px">${l.priority}</span>
      </td>
      <td>
        <div class="row-actions">
          <button class="row-action-btn view-lead-btn" data-id="${l.id}" title="View">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
          <button class="row-action-btn" title="Call">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.42A2 2 0 0 1 3.6 1.24h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
          </button>
          <button class="row-action-btn" title="More">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `).join('');

  // Bind view buttons
  tbody.querySelectorAll('.view-lead-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const id = parseInt(btn.getAttribute('data-id'));
      navigateTo('details', id);
    });
  });

  // Row click
  tbody.querySelectorAll('tr[data-id]').forEach(row => {
    row.addEventListener('click', e => {
      if (e.target.tagName === 'INPUT' || e.target.closest('button')) return;
      const id = parseInt(row.getAttribute('data-id'));
      navigateTo('details', id);
    });
  });

  // Checkboxes
  tbody.querySelectorAll('.lead-cb').forEach(cb => {
    cb.addEventListener('change', () => {
      const id = parseInt(cb.getAttribute('data-id'));
      if (cb.checked) selectedLeads.add(id);
      else selectedLeads.delete(id);
      updateBulkActions();
    });
  });

  renderPagination();
}

function updateStripCounts() {
  document.getElementById('strip-all').textContent = ALL_LEADS.length;
  STATUS_LIST.forEach(s => {
    const key = s.toLowerCase().replace(/\s+/g, '');
    const el = document.getElementById(`strip-${key === 'notinterested' ? 'notint' : key}`);
    if (el) el.textContent = ALL_LEADS.filter(l => l.status === s).length;
  });
  document.getElementById('pagination-info').textContent =
    `Showing ${Math.min((currentPage-1)*PAGE_SIZE+1, filteredLeads.length)}–${Math.min(currentPage*PAGE_SIZE, filteredLeads.length)} of ${filteredLeads.length} leads`;
}

function renderPagination() {
  const total = Math.ceil(filteredLeads.length / PAGE_SIZE);
  const nums = document.getElementById('page-numbers');
  nums.innerHTML = '';

  for (let i = 1; i <= Math.min(total, 5); i++) {
    const btn = document.createElement('button');
    btn.className = `page-num ${i === currentPage ? 'active' : ''}`;
    btn.textContent = i;
    btn.addEventListener('click', () => { currentPage = i; renderLeadsTable(); });
    nums.appendChild(btn);
  }

  document.getElementById('prev-page').disabled = currentPage <= 1;
  document.getElementById('next-page').disabled = currentPage >= total;

  document.getElementById('pagination-info').textContent =
    `Showing ${Math.min((currentPage-1)*PAGE_SIZE+1, filteredLeads.length)}–${Math.min(currentPage*PAGE_SIZE, filteredLeads.length)} of ${filteredLeads.length} leads`;
}

function updateBulkActions() {
  const bar = document.getElementById('bulk-actions');
  const cnt = document.getElementById('bulk-count');
  if (selectedLeads.size > 0) {
    bar.classList.add('visible');
    cnt.textContent = `${selectedLeads.size} selected`;
  } else {
    bar.classList.remove('visible');
  }
}

// Select all
document.getElementById('select-all-leads')?.addEventListener('change', e => {
  const checked = e.target.checked;
  const start = (currentPage - 1) * PAGE_SIZE;
  filteredLeads.slice(start, start + PAGE_SIZE).forEach(l => {
    if (checked) selectedLeads.add(l.id);
    else selectedLeads.delete(l.id);
  });
  renderLeadsTable();
  updateBulkActions();
});

// Filters
['lead-search-input','filter-status','filter-source','filter-rep'].forEach(id => {
  document.getElementById(id)?.addEventListener('input', applyFilters);
  document.getElementById(id)?.addEventListener('change', applyFilters);
});

document.getElementById('clear-filters-btn')?.addEventListener('click', () => {
  document.getElementById('lead-search-input').value = '';
  document.getElementById('filter-status').value = '';
  document.getElementById('filter-source').value = '';
  document.getElementById('filter-rep').value = '';
  applyFilters();
  showToast('Filters cleared', 'info');
});

// Status strip
document.querySelectorAll('.strip-item').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.strip-item').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.getAttribute('data-filter-strip');
    document.getElementById('filter-status').value = f;
    applyFilters();
  });
});

// Pagination
document.getElementById('prev-page')?.addEventListener('click', () => {
  if (currentPage > 1) { currentPage--; renderLeadsTable(); }
});
document.getElementById('next-page')?.addEventListener('click', () => {
  const total = Math.ceil(filteredLeads.length / PAGE_SIZE);
  if (currentPage < total) { currentPage++; renderLeadsTable(); }
});

// Bulk
document.getElementById('bulk-cancel-btn')?.addEventListener('click', () => {
  selectedLeads.clear();
  renderLeadsTable();
  updateBulkActions();
});

document.getElementById('bulk-assign-btn')?.addEventListener('click', () => {
  showToast(`Assigning ${selectedLeads.size} leads...`, 'info');
  selectedLeads.clear();
  renderLeadsTable();
  updateBulkActions();
});

document.getElementById('bulk-status-btn')?.addEventListener('click', () => {
  showToast(`Updating status for ${selectedLeads.size} leads`, 'info');
  selectedLeads.clear();
  renderLeadsTable();
  updateBulkActions();
});

// Sortable columns
document.querySelectorAll('.sortable').forEach(th => {
  th.addEventListener('click', () => {
    const col = th.getAttribute('data-col');
    if (sortCol === col) sortDir *= -1;
    else { sortCol = col; sortDir = 1; }
    applyFilters();
  });
});

// Export
document.getElementById('export-btn')?.addEventListener('click', () => {
  showToast('Exporting leads as CSV...', 'success');
});

// ─────────────────────────────────────────────
// LEAD DETAILS
// ─────────────────────────────────────────────

const TIMELINE_DATA = [
  { type: 'call', title: 'Outgoing Call', desc: 'Spoke for 12 minutes. Discussed premium package pricing and features.', time: '2 Jun 2025 · 10:30 AM' },
  { type: 'status', title: 'Status Changed', desc: 'Status updated: Contacted → Qualified', time: '2 Jun 2025 · 10:45 AM' },
  { type: 'note', title: 'Note Added', desc: 'Customer asked for brochure. Sending via WhatsApp.', time: '1 Jun 2025 · 3:15 PM' },
  { type: 'email', title: 'Email Sent', desc: 'Product catalogue and pricing sheet sent to ravi.shankar@gmail.com', time: '31 May 2025 · 11:00 AM' },
  { type: 'call', title: 'Incoming Call', desc: 'Lead called in asking about availability. Scheduled demo.', time: '29 May 2025 · 2:45 PM' },
  { type: 'status', title: 'Lead Created', desc: 'Lead added via Instagram campaign. Auto-assigned to Arjun Sharma.', time: '28 May 2025 · 9:00 AM' },
];

const CALL_LOG_DATA = [
  { type: 'outgoing', desc: 'Outgoing Call — 12 min 34 sec', meta: '2 Jun 2025 · 10:30 AM · Arjun Sharma', duration: '12:34' },
  { type: 'incoming', desc: 'Incoming Call — 4 min 12 sec', meta: '29 May 2025 · 2:45 PM · Arjun Sharma', duration: '04:12' },
  { type: 'missed', desc: 'Missed Call', meta: '28 May 2025 · 11:15 AM · Arjun Sharma', duration: '—' },
];

function renderDetailView(leadId) {
  const lead = ALL_LEADS.find(l => l.id === leadId) || ALL_LEADS[0];

  document.getElementById('detail-avatar').textContent = lead.initials;
  document.getElementById('detail-avatar').style.background = `linear-gradient(135deg, ${lead.color}, ${lead.repColor})`;
  document.getElementById('detail-name').textContent = lead.name;
  document.getElementById('detail-status-badge').textContent = lead.status;
  document.getElementById('detail-status-badge').className = `status-badge ${statusClass(lead.status)}`;
  document.getElementById('detail-priority').textContent = lead.priority + ' Priority';
  document.getElementById('detail-phone').textContent = lead.phone;
  document.getElementById('detail-email').textContent = lead.email;
  document.getElementById('detail-location').textContent = lead.city;
  document.getElementById('detail-source').textContent = lead.source;
  document.getElementById('detail-rep').textContent = lead.rep;
  document.getElementById('detail-date').textContent = lead.date;

  // Status flow
  document.querySelectorAll('.status-flow-btn').forEach(btn => {
    const isActive = btn.getAttribute('data-status') === lead.status;
    btn.className = `status-flow-btn${isActive ? ' active' : ''}`;
  });

  // Timeline
  const timeline = document.getElementById('activity-timeline');
  const iconMap = { call: 'call-icon', note: 'note-icon', status: 'status-icon', email: 'email-icon' };
  const svgMap = {
    call: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.42A2 2 0 0 1 3.6 1.24h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    note: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
    status: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    email: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
  };

  timeline.innerHTML = TIMELINE_DATA.map(t => `
    <div class="timeline-item">
      <div class="timeline-icon-wrap ${iconMap[t.type]}">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${svgMap[t.type]}</svg>
      </div>
      <div class="timeline-content">
        <div class="timeline-title">${t.title}</div>
        <div class="timeline-desc">${t.desc}</div>
        <div class="timeline-time">${t.time}</div>
      </div>
    </div>
  `).join('');

  // Call log
  const callLog = document.getElementById('call-log');
  const callSvg = {
    outgoing: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.42A2 2 0 0 1 3.6 1.24h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    incoming: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.42A2 2 0 0 1 3.6 1.24h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    missed: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  };
  callLog.innerHTML = CALL_LOG_DATA.map(c => `
    <div class="call-entry">
      <div class="call-type-icon call-${c.type}">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${callSvg[c.type]}</svg>
      </div>
      <div class="call-info">
        <div class="call-desc">${c.desc}</div>
        <div class="call-meta">${c.meta}</div>
      </div>
      <div class="call-duration">${c.duration}</div>
    </div>
  `).join('');

  document.getElementById('call-count-badge').textContent = `${CALL_LOG_DATA.length} calls`;

  // Status flow update
  document.querySelectorAll('.status-flow-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const st = btn.getAttribute('data-status');
      document.querySelectorAll('.status-flow-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      // Update in data
      const l = ALL_LEADS.find(x => x.id === leadId);
      if (l) l.status = st;
      document.getElementById('detail-status-badge').textContent = st;
      document.getElementById('detail-status-badge').className = `status-badge ${statusClass(st)}`;
      showToast(`Status updated to ${st}`, 'success');
    });
  });
}

document.getElementById('back-to-leads')?.addEventListener('click', () => navigateTo('leads'));
document.getElementById('call-now-btn')?.addEventListener('click', () => showToast('Initiating call...', 'info'));
document.getElementById('log-call-btn')?.addEventListener('click', () => showToast('Call logged successfully', 'success'));
document.getElementById('save-note-btn')?.addEventListener('click', () => showToast('Note saved', 'success'));

// ─────────────────────────────────────────────
// LEAD MANAGEMENT
// ─────────────────────────────────────────────

const UNASSIGNED = ALL_LEADS.filter(l => l.daysAgo < 3).slice(0, 12);

function renderManagement() {
  // Unassigned list
  const list = document.getElementById('unassigned-list');
  document.getElementById('unassigned-count').textContent = `${UNASSIGNED.length} leads`;

  list.innerHTML = UNASSIGNED.map(l => `
    <div class="unassigned-lead-item">
      <div class="lead-av" style="background:${l.color}">${l.initials}</div>
      <div class="unassigned-info">
        <div class="unassigned-name">${l.name}</div>
        <div class="unassigned-meta">${l.source} · ${l.city}</div>
      </div>
      <span class="source-tag" style="font-size:10px">${l.status}</span>
      <button class="assign-btn" title="Assign">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
      </button>
    </div>
  `).join('');

  list.querySelectorAll('.assign-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const item = btn.closest('.unassigned-lead-item');
      const repAssigned = randomEl(REPS).name;
      item.style.opacity = '0';
      item.style.transform = 'translateX(10px)';
      item.style.transition = 'all 0.3s ease';
      setTimeout(() => item.remove(), 300);
      showToast(`Lead assigned to ${repAssigned}`, 'success');
    });
  });

  // Reps grid
  const repsGrid = document.getElementById('reps-grid');
  repsGrid.innerHTML = REPS.map(r => {
    const load = Math.round((r.leads / 70) * 100);
    const barColor = load > 80 ? '#ef4444' : load > 60 ? '#f59e0b' : '#10b981';
    return `<div class="rep-card">
      <div class="rep-card-avatar" style="background:${r.color}">${r.initials}</div>
      <div class="rep-card-info">
        <div class="rep-card-name">${r.name}</div>
        <div class="rep-card-load">${r.leads} leads · ${r.rate.toFixed(1)}% conversion</div>
      </div>
      <div class="rep-load-bar">
        <div class="rep-load-fill" style="width:${load}%;background:${barColor}"></div>
      </div>
      <div class="rep-card-count">${r.leads}</div>
    </div>`;
  }).join('');

  // Follow-ups
  const followupData = [
    { time: 'Today 10:00', lead: 'Kavya Reddy', note: 'Call back re: premium package decision', rep: 'Arjun Sharma', urgency: '#ef4444' },
    { time: 'Today 2:30 PM', lead: 'Rohan Patel', note: 'Share updated pricing after GST changes', rep: 'Priya Nair', urgency: '#ef4444' },
    { time: 'Tomorrow 11 AM', lead: 'Deepa Krishnan', note: 'Demo session scheduled', rep: 'Rahul Mehta', urgency: '#f59e0b' },
    { time: '5 Jun · 3 PM', lead: 'Aditya Kumar', note: 'Follow up on email sent', rep: 'Sneha Patel', urgency: '#f59e0b' },
    { time: '7 Jun · 10 AM', lead: 'Vikram Iyer', note: 'Quarterly review done — decision pending', rep: 'Karan Singh', urgency: '#10b981' },
    { time: '10 Jun · 2 PM', lead: 'Nisha Mehta', note: 'Check in after trial period', rep: 'Arjun Sharma', urgency: '#10b981' },
  ];

  const followupList = document.getElementById('followup-list');
  followupList.innerHTML = followupData.map(f => `
    <div class="followup-item">
      <div class="followup-urgency" style="background:${f.urgency}"></div>
      <div class="followup-time">${f.time}</div>
      <div class="followup-info">
        <div class="followup-lead">${f.lead}</div>
        <div class="followup-note">${f.note}</div>
      </div>
      <div class="followup-rep">${f.rep}</div>
    </div>
  `).join('');
}

// Mgmt tabs
document.querySelectorAll('.mgmt-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.mgmt-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    showToast(`Switched to ${tab.textContent}`, 'info');
  });
});

document.getElementById('load-balance-btn')?.addEventListener('click', () => {
  showToast('AI Smart Balance applied — leads redistributed', 'success');
});

document.getElementById('add-followup-btn')?.addEventListener('click', () => {
  showToast('Follow-up scheduled', 'success');
});

// ─────────────────────────────────────────────
// ADD LEAD MODAL
// ─────────────────────────────────────────────

document.getElementById('add-lead-btn')?.addEventListener('click', () => {
  document.getElementById('add-lead-modal').classList.add('open');
});

['close-add-lead','cancel-add-lead'].forEach(id => {
  document.getElementById(id)?.addEventListener('click', () => {
    document.getElementById('add-lead-modal').classList.remove('open');
  });
});

document.getElementById('add-lead-modal')?.addEventListener('click', e => {
  if (e.target === document.getElementById('add-lead-modal')) {
    document.getElementById('add-lead-modal').classList.remove('open');
  }
});

// Duplicate detection simulation
document.getElementById('new-lead-phone')?.addEventListener('input', e => {
  const val = e.target.value.replace(/\D/g,'');
  const alert = document.getElementById('duplicate-alert');
  // Simulate duplicate at certain digit count
  if (val.length >= 10 && Math.random() < 0.2) {
    alert.style.display = 'flex';
  } else {
    alert.style.display = 'none';
  }
});

document.getElementById('submit-add-lead')?.addEventListener('click', () => {
  const name = document.getElementById('new-lead-name').value.trim();
  const phone = document.getElementById('new-lead-phone').value.trim();
  if (!name || !phone) {
    showToast('Please fill in required fields', 'error');
    return;
  }
  const source = document.getElementById('new-lead-source').value;
  const repSel = document.getElementById('new-lead-rep').value;
  const rep = repSel === 'Auto-Assign (AI)' ? randomEl(REPS) : REPS.find(r => r.name === repSel) || REPS[0];
  const parts = name.split(' ');
  const initials = (parts[0][0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
  const colors = ['#6366f1','#10b981','#f59e0b','#ec4899','#3b82f6','#14b8a6'];
  const newLead = {
    id: ALL_LEADS.length + 1,
    name, initials, color: randomEl(colors), phone,
    email: `${parts[0].toLowerCase()}@gmail.com`,
    status: 'New', source, rep: rep.name, repColor: rep.color, repInitials: rep.initials,
    date: new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}),
    daysAgo: 0, priority: document.getElementById('new-lead-priority').value,
    city: randomEl(CITIES),
  };
  ALL_LEADS.unshift(newLead);
  applyFilters();
  document.getElementById('add-lead-modal').classList.remove('open');
  document.getElementById('new-lead-name').value = '';
  document.getElementById('new-lead-phone').value = '';
  showToast(`Lead "${name}" added${repSel === 'Auto-Assign (AI)' ? ` and auto-assigned to ${rep.name}` : ''}`, 'success');
});

// ─────────────────────────────────────────────
// INIT
// ─────────────────────────────────────────────

function init() {
  renderFunnel();
  renderDonut();
  renderTrendChart();
  renderTeamTable();
  renderActivityFeed();
  applyFilters();
  renderManagement();

  // Simulate live activity updates
  const newActivities = [
    { color: '#10b981', text: '<strong>Karan Singh</strong> qualified lead <strong>Tanvi Shah</strong>', time: 'Just now' },
    { color: '#6366f1', text: '<strong>New Instagram lead</strong> added: <strong>Gaurav Malhotra</strong> — Delhi', time: 'Just now' },
    { color: '#f59e0b', text: '<strong>Auto-Assign AI</strong> routed 2 leads from Website to Priya Nair', time: 'Just now' },
  ];

  let actIdx = 0;
  setInterval(() => {
    const feed = document.getElementById('activity-feed');
    if (!feed || currentScreen !== 'dashboard') return;
    const newItem = newActivities[actIdx % newActivities.length];
    actIdx++;
    const div = document.createElement('div');
    div.className = 'activity-item';
    div.innerHTML = `
      <div class="activity-dot-wrap">
        <div class="activity-dot" style="background:${newItem.color}"></div>
      </div>
      <div class="activity-content">
        <div class="activity-text">${newItem.text}</div>
        <div class="activity-time">${newItem.time}</div>
      </div>
    `;
    feed.insertBefore(div, feed.firstChild);
    if (feed.children.length > 8) feed.removeChild(feed.lastChild);
  }, 12000);
}

document.addEventListener('DOMContentLoaded', init);
