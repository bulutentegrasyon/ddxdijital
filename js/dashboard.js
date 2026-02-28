/**
 * dashboard.js — Ana Dashboard İş Mantığı
 * ==========================================
 * Firma listesini çeker, istatistik kartlarını günceller,
 * firma tablosunu oluşturur ve firma işlemlerini yönetir.
 *
 * Bağımlılıklar: data.js, utils.js, app.js
 */

'use strict';

/* ═══════════════════════════════════════
   İSTATİSTİK HESAPLAMA
═══════════════════════════════════════ */

/**
 * İstatistik sayaçlarını günceller.
 * @param {Array} companies
 */
function updateStats(companies) {
  const total     = companies.length;
  const completed = companies.filter(c => c.status === 'completed').length;
  const progress  = companies.filter(c => c.status === 'in_progress').length;
  const newFirms  = companies.filter(c => c.status === 'new').length;

  $id('stat-total').textContent     = total;
  $id('stat-completed').textContent = completed;
  $id('stat-progress').textContent  = progress;
  $id('stat-new').textContent       = newFirms;
  $id('hdr-firm-count').textContent = total;
}

/* ═══════════════════════════════════════
   TABLO SATIRI OLUŞTURMA
═══════════════════════════════════════ */

/**
 * Durum badge HTML'i oluşturur.
 * @param {string} status
 * @returns {string} HTML
 */
function renderStatusBadge(status) {
  const s = STATUS_LABELS[status] || STATUS_LABELS['new'];
  return `<span class="badge ${s.cssClass}" role="status">${s.icon} ${s.text}</span>`;
}

/**
 * İşlem butonlarını oluşturur.
 * @param {Object} company
 * @returns {string} HTML
 */
function renderActionButtons(company) {
  const buttons = [];

  if (company.status === 'completed') {
    // Rapor butonu
    buttons.push(`
      <a href="rapor.html?firma=${company.id}"
         class="btn-report"
         title="Değerlendirme raporunu görüntüle"
         aria-label="${escapeHtml(company.name)} firmasının raporunu görüntüle">
        📊 Rapor
      </a>
    `);

    // İlerleme butonu — en az 2 geçmiş değerlendirme varsa
    const history = getAssessmentHistory(company.id);
    if (history.length >= 2) {
      buttons.push(`
        <a href="karsilastirma.html?firma=${company.id}"
           class="btn-progress"
           title="İlerleme karşılaştırmasını görüntüle"
           aria-label="${escapeHtml(company.name)} firmasının ilerleme karşılaştırması">
          📈 İlerleme
        </a>
      `);
    }

    // Yeni değerlendirme butonu
    buttons.push(`
      <button
        class="btn-new"
        onclick="confirmNewAssessment(${company.id}, '${escapeHtml(company.name).replace(/'/g, "\\'")}')"
        title="Yeni değerlendirme başlat"
        aria-label="${escapeHtml(company.name)} firması için yeni değerlendirme başlat">
        🔄 Yeni
      </button>
    `);
  } else if (company.status === 'new') {
    buttons.push(`
      <a href="degerlendirme.html?firma=${company.id}&boyut=0"
         class="btn-start"
         title="D3A değerlendirmesini başlat"
         aria-label="${escapeHtml(company.name)} firmasının değerlendirmesini başlat">
        ▶️ Başla
      </a>
    `);
  } else {
    buttons.push(`
      <a href="degerlendirme.html?firma=${company.id}&boyut=0"
         class="btn-edit"
         title="Değerlendirmeyi düzenle"
         aria-label="${escapeHtml(company.name)} firmasının değerlendirmesini düzenle">
        ✏️ Düzenle
      </a>
    `);
  }

  // Tüm firmalar için bilgi düzenleme butonu
  buttons.push(`
    <a href="firma-duzenle.html?firma=${company.id}"
       class="btn-edit-info"
       title="Firma bilgilerini düzenle"
       aria-label="${escapeHtml(company.name)} firma bilgilerini düzenle">
      ✏️
    </a>
  `);

  return `<div class="action-buttons" onclick="event.stopPropagation()">${buttons.join('')}</div>`;
}

/**
 * Yeni değerlendirme başlatmadan önce onay alır.
 * @param {number} firmaId
 * @param {string} firmaName
 */
function confirmNewAssessment(firmaId, firmaName) {
  const ok = confirm(
    `"${firmaName}" için yeni değerlendirme başlatılacak.\n\n` +
    `Mevcut değerlendirme geçmişe kaydedilmiştir. ` +
    `Cevaplar sıfırlanacak ve forma yönlendirileceksiniz.\n\n` +
    `Devam etmek istiyor musunuz?`
  );
  if (ok) startNewAssessment(firmaId);
}

/**
 * Tek bir tablo satırı HTML'i oluşturur.
 * @param {Object} company
 * @returns {string} HTML
 */
function renderCompanyRow(company) {
  // Mini aksiyon ilerleme göstergesi
  const progress = getActionProgress(company.id);
  let progressHtml = '';
  if (progress && progress.total > 0) {
    const pct = Math.round((progress.done / progress.total) * 100);
    progressHtml = `
      <div class="action-progress-mini">
        <div class="apm-bar"><div class="apm-fill" style="width:${pct}%"></div></div>
        <span class="apm-text">${progress.done}/${progress.total} aksiyon ✅</span>
      </div>
    `;
  }

  return `
    <tr class="animate-fadeIn company-row" onclick="window.location.href='firma-detay.html?firma=${company.id}'" style="cursor:pointer;" title="${escapeHtml(company.name)} detayına git">
      <td>
        <a href="firma-detay.html?firma=${company.id}"
           class="company-name company-name--link"
           title="${escapeHtml(company.name)} detayına git">
          ${escapeHtml(company.name)}
        </a>
        <div class="company-city">${escapeHtml(company.city)} / ${escapeHtml(company.district)}</div>
        ${progressHtml}
      </td>
      <td class="text-secondary">${escapeHtml(company.sector)}</td>
      <td>
        <span class="font-mono text-sm">${company.employees}</span>
        <span class="text-muted text-xs"> kişi</span>
      </td>
      <td>${renderStatusBadge(company.status)}</td>
      <td class="text-secondary text-sm">${formatDateTR(company.assessmentDate)}</td>
      <td>${renderActionButtons(company)}</td>
    </tr>
  `;
}

/* ═══════════════════════════════════════
   TABLO RENDER
═══════════════════════════════════════ */

/**
 * Firma tablosunu yeniden oluşturur.
 * @param {Array} companies
 */
function renderCompanyTable(companies) {
  const tbody      = $id('company-tbody');
  const emptyState = $id('empty-state');

  if (!tbody) return;

  if (companies.length === 0) {
    tbody.innerHTML = '';
    emptyState?.classList.remove('hidden');
    return;
  }

  emptyState?.classList.add('hidden');

  // Yeniden en son eklenen üstte göster
  const sorted = [...companies].reverse();
  tbody.innerHTML = sorted.map(renderCompanyRow).join('');
}

/* ═══════════════════════════════════════
   XSS KORUMASI
═══════════════════════════════════════ */

/**
 * HTML özel karakterlerini kaçırır.
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  if (typeof str !== 'string') return String(str ?? '');
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ═══════════════════════════════════════
   FİLTRE
═══════════════════════════════════════ */

let _fSearch = '';
let _fStatus = 'all';
let _fSector = '';

/**
 * Filtre pill durumunu günceller (sayaçlar dahil).
 * @param {Array} all
 */
function updateFilterCounts(all) {
  const counts = { all: all.length, completed: 0, in_progress: 0, new: 0 };
  all.forEach(c => { if (counts[c.status] !== undefined) counts[c.status]++; });

  ['all', 'completed', 'in_progress', 'new'].forEach(key => {
    const el = document.getElementById(`pill-${key}`);
    if (el) el.textContent = counts[key] ?? 0;
  });
}

/**
 * Aktif filtreleri uygular ve tabloyu yeniden çizer.
 */
function applyFilters() {
  const all = getCompanies();
  updateFilterCounts(all);
  updateStats(all);

  let filtered = all;

  if (_fSearch) {
    const q = _fSearch.toLowerCase();
    filtered = filtered.filter(c =>
      (c.name          || '').toLowerCase().includes(q) ||
      (c.sector        || '').toLowerCase().includes(q) ||
      (c.city          || '').toLowerCase().includes(q) ||
      (c.contactPerson || '').toLowerCase().includes(q)
    );
  }

  if (_fStatus !== 'all') {
    filtered = filtered.filter(c => c.status === _fStatus);
  }

  if (_fSector) {
    filtered = filtered.filter(c => c.sector === _fSector);
  }

  // Filtre sonucu yoksa özel mesaj göster
  const tbody      = document.getElementById('company-tbody');
  const emptyState = document.getElementById('empty-state');
  const noResults  = document.getElementById('filter-no-results');

  if (all.length === 0) {
    if (tbody) tbody.innerHTML = '';
    emptyState?.classList.remove('hidden');
    noResults?.classList.add('hidden');
    return;
  }

  emptyState?.classList.add('hidden');

  if (filtered.length === 0) {
    if (tbody) tbody.innerHTML = '';
    noResults?.classList.remove('hidden');
    return;
  }

  noResults?.classList.add('hidden');
  renderCompanyTable(filtered);
}

/**
 * Arama kutusunu yönetir.
 */
function initFilterSearch() {
  const input    = document.getElementById('filter-search');
  const clearBtn = document.getElementById('filter-clear');
  if (!input) return;

  input.addEventListener('input', () => {
    _fSearch = input.value.trim();
    clearBtn?.classList.toggle('hidden', !_fSearch);
    applyFilters();
  });
}

/**
 * Arama kutusunu sıfırlar.
 */
function clearSearch() {
  const input    = document.getElementById('filter-search');
  const clearBtn = document.getElementById('filter-clear');
  if (input) { input.value = ''; input.focus(); }
  clearBtn?.classList.add('hidden');
  _fSearch = '';
  applyFilters();
}

/**
 * Durum filtresini seçer.
 * @param {string} status
 * @param {Element} btn
 */
function setStatusFilter(status, btn) {
  _fStatus = status;
  document.querySelectorAll('.filter-pill').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  applyFilters();
}

/**
 * Sektör filtresini seçer.
 * @param {string} sector
 */
function setSectorFilter(sector) {
  _fSector = sector;
  applyFilters();
}

/**
 * Sektör dropdown'ını doldurur.
 * @param {Array} companies
 */
function populateSectorFilter(companies) {
  const select = document.getElementById('filter-sector');
  if (!select) return;

  const sectors = [...new Set(companies.map(c => c.sector).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, 'tr')
  );

  sectors.forEach(s => {
    const opt = document.createElement('option');
    opt.value       = s;
    opt.textContent = s;
    select.appendChild(opt);
  });
}

/* ═══════════════════════════════════════
   BAŞLATMA
═══════════════════════════════════════ */

/**
 * Dashboard'u başlatır.
 */
function initDashboard() {
  const companies = getCompanies();
  populateSectorFilter(companies);
  initFilterSearch();
  applyFilters();
}

/* DOMContentLoaded'da çalıştır */
document.addEventListener('DOMContentLoaded', initDashboard);
