/**
 * firma-detay.js — Firma Hub Sayfası
 * =====================================
 * URL: firma-detay.html?firma=N
 * Firma bilgilerini ve 5 adımlı analiz sürecini gösterir.
 *
 * Bağımlılıklar: data.js, utils.js, app.js
 */

'use strict';

/* ─── DURUM ─── */
let fdFirmaId = null;
let fdCompany = null;

/* ═══════════════════════════════════════
   BAŞLATMA
═══════════════════════════════════════ */

function initFirmaDetay() {
  fdFirmaId = getParamInt('firma', null);
  if (!fdFirmaId) { window.location.href = 'firmalar.html'; return; }

  fdCompany = getCompanyById(fdFirmaId);
  if (!fdCompany) { window.location.href = 'firmalar.html'; return; }

  document.title = `${fdCompany.name} — DDX D3A`;

  renderHeader();
  renderInfoCard();

  // Status class → top accent stripe
  const infoCard = document.getElementById('firm-info-card');
  if (infoCard) infoCard.classList.add(`fd-info-card--${fdCompany.status}`);

  if (fdCompany.status === 'completed') renderScores();
  renderPipeline();
  renderDigitalTool();
  renderHibelerTool();
}

/* ─── HEADER ─── */
function renderHeader() {
  const nameEl = document.getElementById('hdr-firm-name');
  const metaEl = document.getElementById('hdr-firm-meta');
  const actEl  = document.getElementById('hdr-actions');

  if (nameEl) nameEl.textContent = fdCompany.name;
  if (metaEl) {
    const statusInfo = STATUS_LABELS[fdCompany.status] || STATUS_LABELS.new;
    metaEl.textContent = `${fdCompany.sector}  ·  ${statusInfo.icon} ${statusInfo.text}`;
  }
  if (actEl) {
    const newAssessBtn = fdCompany.status === 'completed'
      ? `<button class="btn btn-secondary" onclick="confirmNewAssessment()" title="Yeni değerlendirme başlat">
           🔄 Yeni Değerlendirme
         </button>`
      : '';

    actEl.innerHTML = `
      ${newAssessBtn}
      <a href="firma-duzenle.html?firma=${fdFirmaId}"
         class="btn btn-secondary"
         title="Firma bilgilerini düzenle">
        ✏️ Firma Bilgileri
      </a>`;
  }
}

/* ─── FİRMA BİLGİ KARTI ─── */
function renderInfoCard() {
  const card = document.getElementById('firm-info-card');
  if (!card) return;

  const c    = fdCompany;
  const icon = c.sector?.includes('Tekstil') ? '🧵'
             : c.sector?.includes('Gıda')    ? '🍎'
             : c.sector?.includes('Metal')   ? '⚙️'
             : c.sector?.includes('Makine')  ? '🔩'
             : c.sector?.includes('Kimya')   ? '🧪'
             : '🏭';

  const chips = [
    c.sector   ? `<span class="fd-meta-chip"><span class="fd-meta-chip-icon">🏷️</span>${_esc(c.sector)}</span>` : '',
    c.city     ? `<span class="fd-meta-chip"><span class="fd-meta-chip-icon">📍</span>${_esc(c.city)}${c.district ? ' / ' + _esc(c.district) : ''}</span>` : '',
    c.employees? `<span class="fd-meta-chip"><span class="fd-meta-chip-icon">👥</span>${c.employees} çalışan</span>` : '',
    c.revenue  ? `<span class="fd-meta-chip"><span class="fd-meta-chip-icon">💰</span>${_esc(c.revenue)}</span>` : '',
    c.contactPerson ? `<span class="fd-meta-chip"><span class="fd-meta-chip-icon">👤</span>${_esc(c.contactPerson)}${c.contactTitle ? ' · ' + _esc(c.contactTitle) : ''}</span>` : '',
    c.consultant    ? `<span class="fd-meta-chip"><span class="fd-meta-chip-icon">🎓</span>${_esc(c.consultant)}</span>` : '',
    c.assessmentDate? `<span class="fd-meta-chip"><span class="fd-meta-chip-icon">📅</span>${formatDateTR(c.assessmentDate)}</span>` : ''
  ].filter(Boolean).join('');

  // Hibe & Destek profil satırı
  const olcekLabels    = { mikro: 'Mikro KOBİ', kucuk: 'Küçük KOBİ', orta: 'Orta KOBİ', buyuk: 'Büyük İşletme' };
  const mukellefLabels = { limited: 'Ltd. Şti.', anonim: 'A.Ş.', sahis: 'Şahıs', kooperatif: 'Kooperatif', diger: 'Diğer' };

  const hibeChips = [
    c.kobiolcegi  ? `<span class="fd-meta-chip fd-meta-chip--blue"><span class="fd-meta-chip-icon">📊</span>${_esc(olcekLabels[c.kobiolcegi] || c.kobiolcegi)}</span>` : '',
    c.kurulisYili ? `<span class="fd-meta-chip"><span class="fd-meta-chip-icon">🗓️</span>${c.kurulisYili} · ${new Date().getFullYear() - Number(c.kurulisYili)} yıl</span>` : '',
    c.mukellefTuru? `<span class="fd-meta-chip"><span class="fd-meta-chip-icon">📋</span>${_esc(mukellefLabels[c.mukellefTuru] || c.mukellefTuru)}</span>` : '',
    c.ihracat     ? `<span class="fd-meta-chip fd-meta-chip--green"><span class="fd-meta-chip-icon">🌍</span>İhracatçı</span>` : '',
    c.argeDept    ? `<span class="fd-meta-chip fd-meta-chip--purple"><span class="fd-meta-chip-icon">🔬</span>Ar-Ge</span>` : '',
    c.osb         ? `<span class="fd-meta-chip fd-meta-chip--amber"><span class="fd-meta-chip-icon">🏭</span>OSB</span>` : ''
  ].filter(Boolean);

  const hibeRowHtml = hibeChips.length ? `
    <div class="fd-hibe-row">
      <span class="fd-hibe-row-label">🏛️ Hibe Profili</span>
      ${hibeChips.join('')}
    </div>` : '';

  const statusInfo = STATUS_LABELS[c.status] || STATUS_LABELS.new;

  let scoreWidget = '';
  if (c.status === 'completed') {
    const answers  = getAnswers(fdFirmaId);
    const scores   = calculateAllScores(answers);
    const ovColor  = getLevelColor(scores.overall);
    const ovLabel  = getLevelLabel(scores.overall);
    scoreWidget = `
      <div class="fd-info-score">
        <div class="fd-info-score-label">D3A SKORU</div>
        <div class="fd-info-score-val" style="color:${ovColor}">${fmtScore(scores.overall)}</div>
        <span class="fd-info-score-level" style="background:${ovColor}22;color:${ovColor}">${ovLabel}</span>
      </div>`;
  }

  card.innerHTML = `
    <div class="fd-info-logo">${icon}</div>
    <div class="fd-info-main">
      <div class="fd-info-name">${_esc(c.name)}</div>
      <div class="fd-info-meta">
        <span class="badge ${statusInfo.cssClass}">${statusInfo.icon} ${statusInfo.text}</span>
        ${chips}
      </div>
      ${hibeRowHtml}
    </div>
    ${scoreWidget}`;
}

/* ─── PIPELINE ─── */
function renderPipeline() {
  const pipeline  = document.getElementById('fd-pipeline');
  const progLabel = document.getElementById('fd-progress-label');
  if (!pipeline) return;

  const steps     = getProcessSteps();
  const doneCount = steps.filter(s => s.status === 'done').length;
  const pct       = Math.round((doneCount / steps.length) * 100);

  if (progLabel) progLabel.textContent = `${doneCount} / ${steps.length} adım tamamlandı`;

  const progBar = document.getElementById('fd-progress-bar');
  if (progBar) progBar.style.width = `${pct}%`;

  pipeline.innerHTML = steps.map(step => buildStepHTML(step)).join('');
}

/* ─── ADIM TANIMI ─── */
function getProcessSteps() {
  const id           = fdFirmaId;
  const isCompleted  = fdCompany.status === 'completed';
  const isInProgress = fdCompany.status === 'in_progress';
  const hasRoadmap   = !!localStorage.getItem(`ddx_roadmap_${id}`);
  const histCount    = getAssessmentHistory(id).length;

  return [
    {
      n: 1, icon: '🏢',
      label: 'Firma Profili',
      desc:  'Sektör, il, çalışan sayısı, yetkili bilgileri ve hibe uygunluk profili buradan güncellenir.',
      href:  `firma-duzenle.html?firma=${id}`,
      status: 'done',
      btnLabel: '✏️ Düzenle',
      btnStyle: 'blue'
    },
    {
      n: 2, icon: '📋',
      label: 'D3A Değerlendirmesi',
      desc:  isCompleted
        ? '65 sorudan oluşan anket tamamlandı. Sonuçları görmek için Rapor adımına geçebilirsiniz.'
        : isInProgress
          ? 'Değerlendirme devam ediyor. Kaldığınız yerden devam etmek için butona tıklayın.'
          : '5 boyut (Organizasyon, Müşteri, Ürün, Tedarik, Üretim) üzerinden 65 soru sorulur. Yaklaşık 20–30 dk sürer.',
      href:  `degerlendirme.html?firma=${id}&boyut=0`,
      status: isCompleted ? 'done' : isInProgress ? 'in-progress' : 'pending',
      btnLabel: isCompleted   ? '✏️ Yeniden Değerlendir'
               : isInProgress ? '▶ Kaldığım Yerden Devam'
               :                '▶ Değerlendirmeyi Başlat',
      btnStyle: isCompleted ? 'blue' : isInProgress ? 'amber' : 'green'
    },
    {
      n: 3, icon: '📊',
      label: 'D3A Raporu & Puanlama',
      desc:  isCompleted
        ? 'Radar grafiği, 5 boyut puanları, Türkiye KOBİ ortalamasıyla karşılaştırma ve gelişim önerileri hazır.'
        : 'Değerlendirme tamamlandıktan sonra otomatik oluşur. Radar grafiği, boyut puanları ve öneriler içerir.',
      href:  isCompleted ? `rapor.html?firma=${id}` : null,
      status: isCompleted ? 'done' : 'locked',
      btnLabel: isCompleted ? '📊 Raporu Görüntüle' : '🔒 Değerlendirme Bekleniyor',
      btnStyle: isCompleted ? 'blue' : 'muted'
    },
    {
      n: 4, icon: '🗺️',
      label: 'Dijital Dönüşüm Yol Haritası',
      desc:  !isCompleted
        ? 'Rapor tamamlandıktan sonra AI destekli kişiselleştirilmiş aksiyon planı oluşturulabilir.'
        : hasRoadmap
          ? 'Yol haritanız oluşturuldu. Aksiyon adımlarını, öncelikleri ve zaman çizelgesini görüntüleyin.'
          : 'D3A sonuçlarınıza göre yapay zeka destekli, önceliklendirilmiş aksiyon planı oluşturun.',
      href:  isCompleted ? `yolharitasi.html?firma=${id}` : null,
      status: isCompleted ? (hasRoadmap ? 'done' : 'pending') : 'locked',
      btnLabel: !isCompleted ? '🔒 Rapor Bekleniyor'
               : hasRoadmap  ? '🗺️ Yol Haritasını Görüntüle'
               :                '✨ Yol Haritası Oluştur',
      btnStyle: !isCompleted ? 'muted' : hasRoadmap ? 'blue' : 'green'
    },
    {
      n: 5, icon: '📈',
      label: 'İlerleme Takibi',
      desc:  histCount >= 2
        ? `${histCount} değerlendirme mevcut. Dönemler arası gelişimi, boyut bazında değişimi ve trend grafiklerini görüntüleyin.`
        : isCompleted
          ? 'İkinci bir değerlendirme yaptıktan sonra dönemler arası gelişim karşılaştırması aktif olur.'
          : 'En az iki değerlendirme tamamlandıktan sonra ilerleme karşılaştırması yapılabilir.',
      href:  histCount >= 2 ? `karsilastirma.html?firma=${id}` : null,
      status: histCount >= 2 ? 'done' : isCompleted ? 'pending' : 'locked',
      btnLabel: histCount >= 2 ? '📈 İlerlemeyi Görüntüle'
               : isCompleted   ? '⏳ 2. Değerlendirme Bekleniyor'
               :                  '🔒 Kilitli',
      btnStyle: histCount >= 2 ? 'blue' : 'muted'
    }
  ];
}

/* ─── ADIM HTML ─── */
function buildStepHTML(step) {
  const isLocked = step.status === 'locked';
  const hasLink  = !!step.href && !isLocked;

  const circleIcon = step.status === 'done'        ? '✓'
                   : step.status === 'in-progress' ? '●'
                   : step.n;

  const statusLabels = {
    'done':        { text: 'Tamamlandı',   cls: 'done' },
    'in-progress': { text: 'Devam Ediyor', cls: 'in-progress' },
    'pending':     { text: 'Bekliyor',     cls: 'pending' },
    'locked':      { text: 'Kilitli',      cls: 'locked' }
  };
  const sl = statusLabels[step.status] || statusLabels.locked;

  const classes = [
    'fd-step',
    `fd-step--${step.status}`,
    hasLink ? 'fd-step--clickable' : ''
  ].filter(Boolean).join(' ');

  const btnHtml = hasLink
    ? `<a href="${step.href}" class="fd-step-btn fd-step-btn--${step.btnStyle}">${step.btnLabel}</a>`
    : `<span class="fd-step-btn fd-step-btn--muted">${step.btnLabel}</span>`;

  return `
    <div class="${classes}" role="listitem">
      <div class="fd-step-connector">
        <div class="fd-step-dot fd-step-dot--${step.status}">${circleIcon}</div>
        <div class="fd-step-line"></div>
      </div>
      <div class="fd-step-card" aria-label="${_esc(step.label)}">
        <div class="fd-step-card-top">
          <span class="fd-step-num">Adım ${step.n}</span>
          <span class="fd-step-status-badge fd-step-status-badge--${sl.cls}">${sl.text}</span>
        </div>
        <div class="fd-step-label">${step.icon} ${_esc(step.label)}</div>
        <div class="fd-step-desc">${_esc(step.desc)}</div>
        <div class="fd-step-actions">${btnHtml}</div>
      </div>
    </div>`;
}

/* ─── PUAN KARTLARI (tamamlanmış firmalar) ─── */
function renderScores() {
  const section = document.getElementById('fd-scores-section');
  if (!section) return;

  const answers = getAnswers(fdFirmaId);
  const scores  = calculateAllScores(answers);

  const dimCards = DIMENSIONS.map(dim => {
    const score   = scores[dim.key];
    const pct     = Math.round((score / 4) * 100);
    const lvlColor = getLevelColor(score);
    const lvlLabel = getLevelLabel(score);
    return `
      <div class="fd-score-card" style="--dim-color:${dim.color}">
        <div class="fd-score-card-icon">${dim.icon}</div>
        <div class="fd-score-card-name">${_esc(dim.shortLabel)}</div>
        <div class="fd-score-card-val" style="color:${lvlColor}">${fmtScore(score)}</div>
        <span class="fd-score-card-level" style="background:${lvlColor}22;color:${lvlColor}">${lvlLabel}</span>
        <div class="fd-score-bar"><div class="fd-score-bar-fill" style="width:${pct}%;background:${lvlColor}"></div></div>
      </div>`;
  });

  const ov      = scores.overall;
  const ovPct   = Math.round((ov / 4) * 100);
  const ovColor = getLevelColor(ov);
  const ovLabel = getLevelLabel(ov);
  dimCards.push(`
    <div class="fd-score-card fd-score-card--overall" style="--dim-color:${ovColor}">
      <div class="fd-score-card-icon">⭐</div>
      <div class="fd-score-card-name">Genel Puan</div>
      <div class="fd-score-card-val" style="color:${ovColor}">${fmtScore(ov)}</div>
      <span class="fd-score-card-level" style="background:${ovColor}22;color:${ovColor}">${ovLabel}</span>
      <div class="fd-score-bar"><div class="fd-score-bar-fill" style="width:${ovPct}%;background:${ovColor}"></div></div>
    </div>`);

  section.innerHTML = `
    <div class="fd-scores-title">D3A Değerlendirme Sonuçları</div>
    <div class="fd-scores-grid">${dimCards.join('')}</div>`;
  section.classList.remove('hidden');
}

/* ─── YARDIMCI ─── */
function _esc(str) {
  if (typeof str !== 'string') return String(str ?? '');
  return str
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/* ─── DİJİTAL GEREKSİNİM ARAÇ KARTI ─── */
function renderDigitalTool() {
  const el = document.getElementById('fd-digital-tool');
  if (!el || fdCompany.status !== 'completed') return;

  const hasAnalysis = !!localStorage.getItem(`ddx_digital_analysis_${fdFirmaId}`);

  el.innerHTML = `
    <a href="dijital-gereksinim.html?firma=${fdFirmaId}" class="fd-dt-card">
      <div class="fd-dt-icon">🔬</div>
      <div class="fd-dt-body">
        <div class="fd-dt-title">Dijital Gereksinim & Teknoloji Analizi</div>
        <div class="fd-dt-desc">
          D3A sonuçlarına, mevcut altyapınıza ve bütçenize göre yapay zeka destekli
          teknoloji stack önerisi, uygulama takvimi ve bütçe tahmini.
        </div>
      </div>
      <div class="fd-dt-action">
        ${hasAnalysis ? '🔬 Görüntüle' : '✨ Oluştur'}
      </div>
    </a>`;
  el.classList.remove('hidden');
}

/* ─── HİBELER ARAÇ KARTI ─── */
function renderHibelerTool() {
  const el = document.getElementById('fd-hibeler-tool');
  if (!el || fdCompany.status !== 'completed') return;

  el.innerHTML = `
    <a href="hibeler.html?firma=${fdFirmaId}" class="fd-dt-card" style="--dt-color-a:#22c55e;--dt-color-b:#0ea5e9;">
      <div class="fd-dt-icon">🏛️</div>
      <div class="fd-dt-body">
        <div class="fd-dt-title">Hibe & Destek Programları</div>
        <div class="fd-dt-desc">
          D3A sonuçlarınıza göre uygun KOSGEB, TÜBİTAK ve diğer
          devlet desteklerini keşfedin. Kişiselleştirilmiş uygunluk analizi.
        </div>
      </div>
      <div class="fd-dt-action">
        🏛️ Keşfet
      </div>
    </a>`;
  el.classList.remove('hidden');
}

/* ─── YENİ DEĞERLENDİRME ─── */
function confirmNewAssessment() {
  if (!confirm(
    'Yeni bir değerlendirme başlatmak istediğinize emin misiniz?\n\n' +
    'Mevcut sonuçlar geçmişe kaydedilmiştir — tamamlandıktan sonra İlerleme Takibi ile karşılaştırabilirsiniz.'
  )) return;
  startNewAssessment(fdFirmaId);
}

/* ─── BAŞLAT ─── */
document.addEventListener('DOMContentLoaded', initFirmaDetay);
