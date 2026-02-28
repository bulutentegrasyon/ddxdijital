/**
 * sidebar.js — Global Navigasyon & Firma Analizi Süreci
 * =======================================================
 * Sidebar davranışı:
 *   - Genel sayfalar (index, firmalar, firma-ekle…): sadece ana menü
 *   - Firma sayfaları (?firma=N olan URL): ana menü + aktif firmanın 5 adımlı süreci
 *
 * Bağımlılıklar: data.js, utils.js, app.js
 */

'use strict';

(function () {

  /* ─── SAYFA & FİRMA TESPİTİ ─── */
  const CURRENT_PAGE = window.location.pathname.split('/').pop() || 'index.html';
  const firmaId      = parseInt(new URLSearchParams(window.location.search).get('firma'), 10) || null;

  /* ─── VERİ HAZIRLA ─── */
  if (typeof initMockData === 'function') initMockData();
  const companies     = (typeof getCompanies === 'function') ? getCompanies() : [];
  const currentFirm   = firmaId ? (companies.find(c => c.id === firmaId) || null) : null;

  /* ─── ANA NAVİGASYON ─── */
  const MAIN_NAV = [
    { href: 'index.html',               icon: '📊', label: 'Analiz',      pages: ['index.html', ''] },
    { href: 'firmalar.html',            icon: '🏭', label: 'Firmalar',    pages: ['firmalar.html'] },
    { href: 'firma-ekle.html',          icon: '➕', label: 'Yeni Firma',  pages: ['firma-ekle.html'] },
    { href: 'coklu-karsilastirma.html', icon: '🔀', label: 'Karşılaştır', pages: ['coklu-karsilastirma.html'] },
    { href: 'ayarlar.html',             icon: '⚙️', label: 'Ayarlar',    pages: ['ayarlar.html'] }
  ];

  /* ═══════════════════════
     HTML İNŞA
  ═══════════════════════ */

  function buildSidebarHTML() {
    return `
      <aside class="app-sidebar" id="app-sidebar" aria-label="Ana navigasyon">

        <a href="index.html" class="sidebar-brand" aria-label="Analiz Paneli">
          <div class="sidebar-logo">🏭</div>
          <div>
            <div class="sidebar-brand-name">DDX</div>
            <div class="sidebar-brand-sub">D3A Panel</div>
          </div>
        </a>

        <div class="sidebar-scroll">

          <nav class="sidebar-nav" aria-label="Ana menü">
            <div class="sidebar-section-title">MENÜ</div>
            ${buildMainNavHTML()}
          </nav>

          ${currentFirm ? buildFirmContextHTML(currentFirm) : buildFirmCountHTML()}

        </div>
      </aside>

      <div class="sidebar-overlay" id="sidebar-overlay"></div>
      <button class="sidebar-toggle-btn" id="sidebar-toggle"
              aria-label="Menüyü aç/kapat" title="Menü">☰</button>`;
  }

  /* ─── ANA MENÜ ─── */
  function buildMainNavHTML() {
    return MAIN_NAV.map(item => {
      const active = item.pages.includes(CURRENT_PAGE);
      return `
        <a href="${item.href}"
           class="sidebar-nav-item${active ? ' active' : ''}"
           aria-current="${active ? 'page' : 'false'}">
          <span class="sidebar-nav-icon">${item.icon}</span>
          <span class="sidebar-nav-label">${item.label}</span>
        </a>`;
    }).join('');
  }

  /* ─── Firma yok ise: sadece firma sayacı ─── */
  function buildFirmCountHTML() {
    if (companies.length === 0) return '';
    const completed  = companies.filter(c => c.status === 'completed').length;
    const inProgress = companies.filter(c => c.status === 'in_progress').length;
    return `
      <div class="sidebar-divider"></div>
      <div class="sidebar-firm-summary">
        <div class="sfs-item">
          <span class="sfs-dot" style="background:#22c55e"></span>
          <span class="sfs-label">Tamamlandı</span>
          <span class="sfs-count">${completed}</span>
        </div>
        <div class="sfs-item">
          <span class="sfs-dot" style="background:#eab308"></span>
          <span class="sfs-label">Devam Eden</span>
          <span class="sfs-count">${inProgress}</span>
        </div>
        <div class="sfs-item">
          <span class="sfs-dot" style="background:#94a3b8"></span>
          <span class="sfs-label">Toplam Firma</span>
          <span class="sfs-count">${companies.length}</span>
        </div>
        <a href="firmalar.html" class="sfs-link">Tüm firmaları gör →</a>
      </div>`;
  }

  /* ─── Firma bağlamı: o firmaya ait 5 adımlı süreç ─── */
  function buildFirmContextHTML(company) {
    const steps     = getProcessSteps(company);
    const doneCount = steps.filter(s => s.status === 'done').length;
    const pct       = Math.round((doneCount / steps.length) * 100);
    const short     = company.name.length > 21
      ? company.name.slice(0, 19) + '…'
      : company.name;

    return `
      <div class="sidebar-divider"></div>
      <div class="sidebar-firm-context">

        <a href="firmalar.html" class="sidebar-back-link" aria-label="Firmalar listesine dön">
          ‹ Firmalar
        </a>

        <div class="sidebar-section-title" style="padding-top:4px;">AKTİF FİRMA</div>

        <div class="sidebar-ctx-name" title="${_esc(company.name)}">${_esc(short)}</div>

        <div class="sidebar-ctx-progress">
          <div class="scp-bar">
            <div class="scp-fill" style="width:${pct}%"></div>
          </div>
          <span class="scp-pct">${pct}%</span>
        </div>

        ${buildProcessStepsHTML(company, steps)}

      </div>`;
  }

  /* ═══════════════════════
     ANALİZ SÜRECİ ADIMLARI
  ═══════════════════════ */

  function getProcessSteps(company) {
    const id          = company.id;
    const isCompleted = company.status === 'completed';
    const isInProgress= company.status === 'in_progress';
    const hasRoadmap  = !!localStorage.getItem(`ddx_roadmap_${id}`);
    const histCount   = (typeof getAssessmentHistory === 'function')
      ? getAssessmentHistory(id).length : 0;

    return [
      {
        n: 1, label: 'Firma Profili',       desc: 'Temel bilgiler ve yetkili',
        href: `firma-duzenle.html?firma=${id}`, page: 'firma-duzenle.html',
        status: 'done'
      },
      {
        n: 2, label: 'D3A Değerlendirmesi', desc: '65 soru, 5 boyut',
        href: `degerlendirme.html?firma=${id}&boyut=0`, page: 'degerlendirme.html',
        status: isCompleted ? 'done' : isInProgress ? 'in-progress' : 'pending'
      },
      {
        n: 3, label: 'Rapor & Puanlama',    desc: 'Radar grafiği ve skor',
        href: `rapor.html?firma=${id}`, page: 'rapor.html',
        status: isCompleted ? 'done' : 'locked'
      },
      {
        n: 4, label: 'Yol Haritası',        desc: 'AI destekli aksiyon planı',
        href: `yolharitasi.html?firma=${id}`, page: 'yolharitasi.html',
        status: isCompleted ? (hasRoadmap ? 'done' : 'pending') : 'locked'
      },
      {
        n: 5, label: 'İlerleme Takibi',     desc: 'Değerlendirmeler arası delta',
        href: `karsilastirma.html?firma=${id}`, page: 'karsilastirma.html',
        status: histCount >= 2 ? 'done' : isCompleted ? 'pending' : 'locked'
      }
    ];
  }

  function buildProcessStepsHTML(company, steps) {
    const html = steps.map((step, i) => {
      const isActivePage = CURRENT_PAGE === step.page && company.id === firmaId;
      const isLocked     = step.status === 'locked';
      const Tag          = isLocked ? 'span' : 'a';
      const hrefAttr     = isLocked ? '' : `href="${step.href}"`;

      const circleContent = step.status === 'done'        ? '✓'
                          : step.status === 'in-progress' ? '●'
                          : step.n;

      const isLast = i === steps.length - 1;

      return `
        <div class="sp-row">
          <div class="sp-connector-col">
            <span class="sp-circle ${step.status}${isActivePage ? ' sp-active-page' : ''}">
              ${circleContent}
            </span>
            ${!isLast ? '<div class="sp-connector"></div>' : ''}
          </div>
          <${Tag} ${hrefAttr}
             class="sp-content${isLocked ? ' sp-locked' : ''}${isActivePage ? ' sp-active-page' : ''}"
             ${!isLocked ? `aria-current="${isActivePage ? 'page' : 'false'}"` : 'aria-disabled="true"'}
          >
            <span class="sp-label">${_esc(step.label)}</span>
            <span class="sp-desc">${_esc(step.desc)}</span>
          </${Tag}>
        </div>`;
    }).join('');

    return `<div class="sidebar-process-steps">${html}</div>`;
  }

  /* ═══════════════════════
     ENJEKTE & BAŞLAT
  ═══════════════════════ */

  document.body.insertAdjacentHTML('afterbegin', buildSidebarHTML());
  document.body.classList.add('has-sidebar');

  document.getElementById('sidebar-overlay').addEventListener('click', _closeSidebar);
  document.getElementById('sidebar-toggle').addEventListener('click', _toggleSidebar);

  /* ─── MOBİL ─── */
  function _toggleSidebar() {
    const sb  = document.getElementById('app-sidebar');
    const ov  = document.getElementById('sidebar-overlay');
    const btn = document.getElementById('sidebar-toggle');
    const open = sb.classList.contains('open');
    sb.classList.toggle('open', !open);
    ov.classList.toggle('visible', !open);
    btn.textContent = open ? '☰' : '✕';
    btn.setAttribute('aria-expanded', String(!open));
  }

  function _closeSidebar() {
    document.getElementById('app-sidebar')?.classList.remove('open');
    document.getElementById('sidebar-overlay')?.classList.remove('visible');
    const btn = document.getElementById('sidebar-toggle');
    if (btn) { btn.textContent = '☰'; btn.setAttribute('aria-expanded', 'false'); }
  }

  /* ─── YARDIMCI ─── */
  function _esc(str) {
    if (typeof str !== 'string') return String(str ?? '');
    return str
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

})();
