/**
 * hibeler.js — Hibe & Destek Programları İş Mantığı
 * ===================================================
 * URL: hibeler.html (genel) veya hibeler.html?firma=N (kişiselleştirilmiş)
 *
 * ?firma=N verilirse firma D3A skorlarına göre uygunluk hesaplanır.
 * Bağımlılıklar: data.js, utils.js, app.js, hibeler-data.js
 */

'use strict';

/* ─── DURUM ─── */
let hibFirmaId  = null;
let hibCompany  = null;
let hibScores   = null;
let hibFilter   = { kategori: 'all', tur: 'all' };
let hibArama    = '';

/* ═══════════════════════════════════════
   BAŞLATMA
═══════════════════════════════════════ */

function initHibeler() {
  hibFirmaId = getParamInt('firma', null);

  if (hibFirmaId) {
    hibCompany = getCompanyById(hibFirmaId);
    if (hibCompany && hibCompany.status === 'completed') {
      const answers = getAnswers(hibFirmaId);
      hibScores     = calculateAllScores(answers);
    }
  }

  // Header güncelle
  const hdrName = document.getElementById('hdr-firm-name');
  if (hibCompany && hdrName) {
    hdrName.textContent = hibCompany.name;
    document.title = `Hibeler — ${hibCompany.name}`;
  }

  // Geri butonu
  const btnBack = document.getElementById('btn-back');
  if (btnBack && hibFirmaId) {
    btnBack.href       = `firma-detay.html?firma=${hibFirmaId}`;
    btnBack.textContent = '← Firmaya Dön';
  }

  // Header meta (rapor linki)
  const hdrMeta = document.getElementById('hdr-meta');
  if (hdrMeta && hibFirmaId && hibCompany?.status === 'completed') {
    hdrMeta.innerHTML = `
      <a href="rapor.html?firma=${hibFirmaId}" class="btn btn-secondary btn-sm">📊 Rapor</a>
      <a href="yolharitasi.html?firma=${hibFirmaId}" class="btn btn-secondary btn-sm">🗺️ Yol Haritası</a>
    `;
  }

  renderFirmaCard();
  renderStats();
  renderHibeler();
}

/* ─── FİRMA BANNER ─── */

function renderFirmaCard() {
  const el = document.getElementById('hib-firma-card');
  if (!el || !hibCompany) return;

  const icon = hibCompany.sector?.includes('Tekstil') ? '🧵'
             : hibCompany.sector?.includes('Gıda')    ? '🍎'
             : hibCompany.sector?.includes('Metal')   ? '⚙️'
             : hibCompany.sector?.includes('Makine')  ? '🔩'
             : hibCompany.sector?.includes('Kimya')   ? '🧪'
             : '🏭';

  let scoreHtml = '';
  if (hibScores) {
    const color = getLevelColor(hibScores.overall);
    const label = getLevelLabel(hibScores.overall);
    scoreHtml = `
      <div class="hib-firma-score-wrap">
        <div class="hib-firma-score">
          <span class="hib-firma-score-val" style="color:${color}">${fmtScore(hibScores.overall)}</span>
          <span class="hib-firma-score-lbl">D3A Skoru</span>
        </div>
        <span class="badge" style="background:${color}22;color:${color};border:1px solid ${color}55;font-size:.75rem;padding:4px 12px;border-radius:20px;font-weight:700;">${label}</span>
      </div>`;
  } else {
    scoreHtml = `
      <div class="hib-firma-score-wrap">
        <span class="badge badge-muted">Değerlendirme yok</span>
      </div>`;
  }

  // Hibe profil satırı
  const olcekLabels    = { mikro: 'Mikro KOBİ', kucuk: 'Küçük KOBİ', orta: 'Orta KOBİ', buyuk: 'Büyük İşletme' };
  const mukellefLabels = { limited: 'Ltd. Şti.', anonim: 'A.Ş.', sahis: 'Şahıs', kooperatif: 'Kooperatif', diger: 'Diğer' };
  const c = hibCompany;

  const hibeChips = [
    c.kobiolcegi  ? `<span class="hib-profile-chip hib-profile-chip--blue">📊 ${_hEsc(olcekLabels[c.kobiolcegi] || c.kobiolcegi)}</span>` : '',
    c.kurulisYili ? `<span class="hib-profile-chip">🗓️ ${c.kurulisYili} · ${new Date().getFullYear() - Number(c.kurulisYili)} yıl</span>` : '',
    c.mukellefTuru? `<span class="hib-profile-chip">📋 ${_hEsc(mukellefLabels[c.mukellefTuru] || c.mukellefTuru)}</span>` : '',
    c.ihracat     ? `<span class="hib-profile-chip hib-profile-chip--green">🌍 İhracatçı</span>` : '',
    c.argeDept    ? `<span class="hib-profile-chip hib-profile-chip--purple">🔬 Ar-Ge</span>` : '',
    c.osb         ? `<span class="hib-profile-chip hib-profile-chip--amber">🏭 OSB</span>` : ''
  ].filter(Boolean);

  const hibeRowHtml = hibeChips.length ? `
    <div class="hib-profile-row">
      <span class="hib-profile-label">🏛️ Hibe Profili</span>
      ${hibeChips.join('')}
    </div>` : '';

  el.innerHTML = `
    <div class="hib-firma-icon">${icon}</div>
    <div class="hib-firma-info">
      <div class="hib-firma-name">${_hEsc(c.name)}</div>
      <div class="hib-firma-meta">
        ${_hEsc(c.sector || '—')} &nbsp;·&nbsp; ${_hEsc(c.city || '—')} &nbsp;·&nbsp; ${c.employees || '—'} çalışan
      </div>
      ${hibeRowHtml}
    </div>
    ${scoreHtml}
  `;
  el.classList.remove('hidden');
}

/* ─── İSTATİSTİK BAR ─── */

function renderStats() {
  const el = document.getElementById('hib-stats');
  if (!el) return;

  const aktif  = HIBELER.filter(h => h.aktif);
  const toplam = aktif.length;

  let html = `
    <div class="hib-stat hib-stat--toplam">
      <span class="hib-stat-val">${toplam}</span>
      <span class="hib-stat-lbl">Toplam Program</span>
    </div>`;

  if (hibScores) {
    const uygunlar    = aktif.filter(h => getUygunluk(h) === 'uygun');
    const incelenebilirler = aktif.filter(h => getUygunluk(h) === 'incele');

    html += `
      <div class="hib-stat hib-stat--uygun">
        <span class="hib-stat-val">${uygunlar.length}</span>
        <span class="hib-stat-lbl">Uygun Program</span>
      </div>
      <div class="hib-stat hib-stat--incele">
        <span class="hib-stat-val">${incelenebilirler.length}</span>
        <span class="hib-stat-lbl">İncelenebilir</span>
      </div>`;
  }

  // Kategori dağılımı
  const hibeSayisi = aktif.filter(h => h.tur === 'hibe').length;
  const krediSayisi = aktif.filter(h => h.tur === 'kredi').length;

  html += `
    <div class="hib-stat">
      <span class="hib-stat-val" style="color:#22c55e">${hibeSayisi}</span>
      <span class="hib-stat-lbl">Hibe Programı</span>
    </div>
    <div class="hib-stat">
      <span class="hib-stat-val" style="color:#f59e0b">${krediSayisi}</span>
      <span class="hib-stat-lbl">Kredi Programı</span>
    </div>`;

  el.innerHTML = html;
}

/* ─── UYGUNLUK HESAPLA ─── */

/**
 * Firma D3A skorlarına göre hibe uygunluğunu döndürür.
 * @param {object} hibe - HIBELER dizisinden bir eleman
 * @returns {'uygun'|'incele'|'dusuk'|'genel'}
 */
function getUygunluk(hibe) {
  if (!hibScores) return 'genel';

  // 1. D3A skor aralığı kontrolü
  const relevantScores = hibe.boyutlar.map(key => hibScores[key] || 0);
  const avg = relevantScores.reduce((a, b) => a + b, 0) / relevantScores.length;

  const skorOk    = avg >= hibe.minSkor && avg <= hibe.maxSkor;
  const skorYakin = !skorOk && (
    (avg < hibe.minSkor && hibe.minSkor - avg <= 0.5) ||
    (avg > hibe.maxSkor && avg - hibe.maxSkor <= 0.5)
  );

  if (!skorOk && !skorYakin) return 'dusuk';

  // 2. Firma kriterleri kontrolü (sadece firma verisi varsa)
  if (hibe.kriterler && hibCompany) {
    const k = hibe.kriterler;
    const olcekSira = { mikro: 0, kucuk: 1, orta: 2, buyuk: 3 };

    // KOBİ ölçeği aşılmış → kesinlikle uygun değil
    if (k.maxOlcek && hibCompany.kobiolcegi) {
      const compIdx = olcekSira[hibCompany.kobiolcegi] ?? 0;
      const maxIdx  = olcekSira[k.maxOlcek] ?? 3;
      if (compIdx > maxIdx) return 'dusuk';
    }

    // Şirket yaşı sınırı aşılmış → kesinlikle uygun değil
    if (hibCompany.kurulisYili) {
      const yas = new Date().getFullYear() - Number(hibCompany.kurulisYili);
      if (k.maxYas != null && yas > k.maxYas) return 'dusuk';
      if (k.minYas != null && yas < k.minYas) return 'dusuk';
    }

    // İhracat zorunlu ama firma ihracat yapmıyor → incelenebilir
    if (k.ihracatSarti && !hibCompany.ihracat) return 'incele';

    // Ar-Ge zorunlu ama departman yok → incelenebilir
    if (k.argeSarti && !hibCompany.argeDept) return 'incele';
  }

  return skorOk ? 'uygun' : 'incele';
}

/* ─── FİLTRELE & RENDER ─── */

function setFilter(tip, deger, btn) {
  hibFilter[tip] = deger;

  // Aynı grubun butonlarını sıfırla
  const selector = tip === 'kategori' ? '.hib-filter-btn--kategori' : '.hib-filter-btn--tur';
  document.querySelectorAll(selector).forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  renderHibeler();
}

function onSearchChange() {
  hibArama = (document.getElementById('hib-search')?.value || '').toLowerCase().trim();
  renderHibeler();
}

function renderHibeler() {
  const grid    = document.getElementById('hib-grid');
  const hdrEl   = document.getElementById('hib-results-header');
  if (!grid) return;

  let list = HIBELER.filter(h => h.aktif);

  // Filtrele
  if (hibFilter.kategori !== 'all') list = list.filter(h => h.kategori === hibFilter.kategori);
  if (hibFilter.tur       !== 'all') list = list.filter(h => h.tur      === hibFilter.tur);
  if (hibArama) {
    list = list.filter(h =>
      h.ad.toLowerCase().includes(hibArama) ||
      h.kurum.toLowerCase().includes(hibArama) ||
      h.aciklama.toLowerCase().includes(hibArama) ||
      h.etiketler.some(e => e.toLowerCase().includes(hibArama))
    );
  }

  // Firma modunda: uygun olanları öne al
  if (hibScores) {
    list.sort((a, b) => {
      const order = { uygun: 0, incele: 1, genel: 2, dusuk: 3 };
      return (order[getUygunluk(a)] || 2) - (order[getUygunluk(b)] || 2);
    });
  }

  // Sonuç başlığı
  if (hdrEl) {
    hdrEl.innerHTML = `
      <span class="hib-results-count">${list.length} program gösteriliyor</span>
    `;
  }

  // Boş durum
  if (list.length === 0) {
    grid.innerHTML = `
      <div class="hib-empty">
        <div class="hib-empty-icon">🔍</div>
        <div class="hib-empty-title">Filtre kriterlerine uygun program bulunamadı</div>
        <p class="text-sm text-muted" style="margin-top:6px">Filtreleri değiştirmeyi veya aramayı temizlemeyi deneyin.</p>
      </div>`;
    return;
  }

  grid.innerHTML = list.map(h => renderHibeCard(h)).join('');
}

/* ─── TEKİL KART ─── */

function renderHibeCard(hibe) {
  const uygunluk = getUygunluk(hibe);

  // Kart CSS sınıfı
  const cardCls = uygunluk === 'uygun'  ? 'hib-card hib-card--uygun'
                : uygunluk === 'incele' ? 'hib-card hib-card--incele'
                : 'hib-card';

  // Uygunluk rozeti (sadece firma modunda)
  let uygunlukBadge = '';
  if (hibScores) {
    const badgeCfg = {
      uygun:  { cls: 'hib-uygunluk-badge--uygun',  icon: '✓', text: 'Uygun'          },
      incele: { cls: 'hib-uygunluk-badge--incele', icon: '~', text: 'İncelenebilir'  },
      dusuk:  { cls: 'hib-uygunluk-badge--dusuk',  icon: '–', text: 'Uygun Değil'    },
      genel:  { cls: 'hib-uygunluk-badge--dusuk',  icon: '?', text: 'Belirsiz'       },
    };
    const cfg = badgeCfg[uygunluk] || badgeCfg.genel;
    uygunlukBadge = `<span class="hib-uygunluk-badge ${cfg.cls}">${cfg.icon} ${cfg.text}</span>`;
  }

  // Tür badge
  const turCfg = {
    hibe:        { icon: '🟢', label: 'Hibe' },
    kredi:       { icon: '🟡', label: 'Kredi' },
    vergi:       { icon: '🟣', label: 'Vergi Avantajı' },
    danismanlik: { icon: '🔵', label: 'Danışmanlık' },
  };
  const tur = turCfg[hibe.tur] || { icon: '⚪', label: hibe.tur };

  // Tutar formatla
  const tutarStr = hibe.maxTutar >= 1000000
    ? `₺${(hibe.maxTutar / 1000000).toFixed(1).replace(/\.0$/, '')}M`
    : `₺${(hibe.maxTutar / 1000).toFixed(0)}K`;

  // Son başvuru
  let basvuruHtml = '';
  if (hibe.son_basvuru) {
    const d    = new Date(hibe.son_basvuru);
    const now  = new Date();
    const diff = Math.ceil((d - now) / (1000 * 60 * 60 * 24));
    const cls  = diff <= 30 ? 'hib-meta-val--deadline' : '';
    const text = diff <= 0 ? 'Süre Doldu'
               : diff <= 30 ? `${diff} gün kaldı`
               : formatDateTR(hibe.son_basvuru);
    basvuruHtml = `
      <div class="hib-meta-item">
        <span class="hib-meta-label">Son Başvuru</span>
        <span class="hib-meta-val ${cls}">${text}</span>
      </div>`;
  } else {
    basvuruHtml = `
      <div class="hib-meta-item">
        <span class="hib-meta-label">Başvuru</span>
        <span class="hib-meta-val hib-meta-val--open">Sürekli Açık</span>
      </div>`;
  }

  // Etiketler
  const etiketlerHtml = hibe.etiketler.map(e => `<span class="hib-tag">${_hEsc(e)}</span>`).join('');

  return `
    <div class="${cardCls}" style="--hib-kurum-renk: ${hibe.kurumRenk}" role="listitem" aria-label="${_hEsc(hibe.ad)}">

      <div class="hib-card-top"></div>

      <div class="hib-card-header">
        <div class="hib-card-badges">
          <span class="hib-kurum-badge" style="color:${hibe.kurumRenk};border-color:${hibe.kurumRenk}44;background:${hibe.kurumRenk}12">
            🏛️ ${_hEsc(hibe.kurum)}
          </span>
          <span class="hib-tur-badge hib-tur-badge--${hibe.tur}">
            ${tur.icon} ${tur.label}
          </span>
          ${uygunlukBadge}
        </div>
        <div class="hib-card-title">${_hEsc(hibe.ad)}</div>
      </div>

      <div class="hib-card-body">
        <p class="hib-card-desc">${_hEsc(hibe.aciklama)}</p>
      </div>

      <div class="hib-card-meta">
        <div class="hib-meta-item">
          <span class="hib-meta-label">Azami Destek</span>
          <span class="hib-meta-val">${tutarStr}</span>
        </div>
        <div class="hib-meta-item">
          <span class="hib-meta-label">Süre</span>
          <span class="hib-meta-val">${_hEsc(hibe.sure)}</span>
        </div>
        ${basvuruHtml}
      </div>

      <div class="hib-card-tags">${etiketlerHtml}</div>

      <div class="hib-card-footer">
        <span class="hib-hedef-kitle">👥 ${_hEsc(hibe.hedefKitle)}</span>
        <a
          href="${hibe.url}"
          target="_blank"
          rel="noopener noreferrer"
          class="hib-btn hib-btn--primary"
          aria-label="${_hEsc(hibe.ad)} — Resmi site"
        >
          Başvur →
        </a>
      </div>

    </div>
  `;
}

/* ─── YARDIMCI ─── */

function _hEsc(str) {
  if (typeof str !== 'string') return String(str ?? '');
  return str
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/* ─── BAŞLAT ─── */
document.addEventListener('DOMContentLoaded', initHibeler);
