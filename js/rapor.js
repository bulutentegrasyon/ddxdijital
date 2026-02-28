/**
 * rapor.js — D3A Değerlendirme Raporu İş Mantığı
 * =================================================
 * Puan hesaplama, radar ve donut grafik oluşturma,
 * boyut detay kartları, gelişim önerileri ve PDF export.
 *
 * Bağımlılıklar: data.js, utils.js, app.js, Chart.js, html2pdf.js
 */

'use strict';

/* ─── DURUM ─── */
let reportFirmaId  = null;
let reportCompany  = null;
let reportAnswers  = {};
let reportScores   = {};
let radarChart     = null;
let donutChart     = null;

/* ─── Chart.js global: arka plan beyaz (PDF için) ─── */
Chart.defaults.backgroundColor   = 'rgba(255,255,255,0)';
Chart.defaults.borderColor        = '#1e293b';
Chart.defaults.color              = '#94a3b8';

/* ═══════════════════════════════════════
   RAPOR BAŞLIĞI
═══════════════════════════════════════ */

/**
 * Firma bilgilerini rapor başlığına yazar.
 */
function renderReportHero() {
  const c = reportCompany;
  const s = reportScores;

  // Firma adı
  const nameEl = document.getElementById('rpt-firm-name');
  if (nameEl) nameEl.textContent = c.name;

  // Meta bilgileri
  const metaEl = document.getElementById('rpt-firm-meta');
  if (metaEl) {
    metaEl.innerHTML = `
      <div class="report-meta-item">📋 <strong>${c.sector}</strong></div>
      <div class="report-meta-item">📍 <strong>${c.city} / ${c.district}</strong></div>
      <div class="report-meta-item">👥 <strong>${c.employees} çalışan</strong></div>
      <div class="report-meta-item">💰 <strong>${c.revenue}</strong></div>
      <div class="report-meta-item">📅 <strong>${formatDateTR(c.assessmentDate)}</strong></div>
      <div class="report-meta-item">👤 <strong>${c.consultant || '—'}</strong></div>
    `;
  }

  // Header firma adı
  const hdrName = document.getElementById('hdr-firm-name');
  if (hdrName) hdrName.textContent = c.name;
  document.title = `D3A Rapor — ${c.name}`;

  // Firma bilgi düzenleme butonu linki
  const editInfoBtn = document.getElementById('btn-edit-info');
  if (editInfoBtn) editInfoBtn.href = `firma-duzenle.html?firma=${reportFirmaId}`;

  // Değerlendirme düzenleme butonu linki
  const editBtn = document.getElementById('btn-edit');
  if (editBtn) editBtn.href = `degerlendirme.html?firma=${reportFirmaId}&boyut=0`;

  // Genel puan
  const overall = s.overall;
  const overallEl = document.getElementById('overall-value');
  if (overallEl) overallEl.textContent = fmtScore(overall);

  // Seviye badge
  const badgeEl = document.getElementById('overall-badge');
  if (badgeEl) {
    const color = getLevelColor(overall);
    const label = getLevelLabel(overall);
    const emoji = getLevelEmoji(overall);
    badgeEl.textContent  = `${emoji} ${label}`;
    badgeEl.style.color  = color;
    badgeEl.style.borderColor = color;
    badgeEl.style.background  = color + '22';
  }
}

/* ═══════════════════════════════════════
   DONUT GRAFİĞİ (Genel Puan)
═══════════════════════════════════════ */

/**
 * Genel olgunluk puanını gösteren halka grafik oluşturur.
 */
function renderDonutChart() {
  const canvas = document.getElementById('donut-chart');
  if (!canvas) return;

  const score = reportScores.overall;
  const color = getLevelColor(score);
  const pct   = (score / 4) * 100;

  if (donutChart) donutChart.destroy();

  donutChart = new Chart(canvas, {
    type: 'doughnut',
    data: {
      datasets: [{
        data: [pct, 100 - pct],
        backgroundColor: [color, '#1e293b'],
        borderWidth: 0,
        hoverBorderWidth: 0
      }]
    },
    options: {
      cutout: '72%',
      responsive: true,
      maintainAspectRatio: true,
      animation: { duration: 900, easing: 'easeOutQuart' },
      plugins: {
        legend:  { display: false },
        tooltip: { enabled: false }
      }
    }
  });
}

/* ═══════════════════════════════════════
   RADAR GRAFİĞİ
═══════════════════════════════════════ */

/**
 * 5 boyut radar grafiğini oluşturur.
 */
function renderRadarChart() {
  const canvas = document.getElementById('radar-chart');
  if (!canvas) return;

  const s = reportScores;

  // Firma adı etiket
  const labelEl = document.getElementById('radar-firm-label');
  if (labelEl) labelEl.textContent = reportCompany.name;

  if (radarChart) radarChart.destroy();

  radarChart = new Chart(canvas, {
    type: 'radar',
    data: {
      labels: [
        'Org. Yapı',
        'Müşteri Yön.',
        'Ürün Gel.',
        'Tedarik Zinciri',
        'Üretim Yön.'
      ],
      datasets: [
        {
          label: reportCompany.name,
          data: [s.org, s.customer, s.product, s.supply, s.production],
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59,130,246,0.12)',
          borderWidth: 2.5,
          pointBackgroundColor: DIMENSIONS.map(d => d.color),
          pointBorderColor: '#0a0f1c',
          pointBorderWidth: 2,
          pointRadius: 6,
          pointHoverRadius: 8
        },
        {
          label: 'Türkiye KOBİ Ortalaması',
          data: [
            TR_AVERAGES.org,
            TR_AVERAGES.customer,
            TR_AVERAGES.product,
            TR_AVERAGES.supply,
            TR_AVERAGES.production
          ],
          borderColor: '#ef4444',
          backgroundColor: 'rgba(239,68,68,0.06)',
          borderWidth: 1.5,
          borderDash: [6, 4],
          pointBackgroundColor: '#ef4444',
          pointRadius: 3,
          pointHoverRadius: 5
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 800 },
      scales: {
        r: {
          min: 0,
          max: 4,
          ticks: {
            stepSize: 1,
            display: true,
            color: '#475569',
            font: { size: 10, family: 'JetBrains Mono' },
            backdropColor: 'transparent'
          },
          grid:        { color: '#1e293b' },
          angleLines:  { color: '#1e293b' },
          pointLabels: {
            color: '#94a3b8',
            font: { size: 11, family: 'Inter', weight: '600' }
          }
        }
      },
      plugins: {
        legend:  { display: false },
        tooltip: {
          backgroundColor: '#1a2234',
          borderColor: '#1e293b',
          borderWidth: 1,
          titleColor: '#e2e8f0',
          bodyColor: '#94a3b8',
          padding: 10,
          callbacks: {
            label: ctx => ` ${ctx.dataset.label}: ${fmtScore(ctx.raw)}`
          }
        }
      }
    }
  });
}

/* ═══════════════════════════════════════
   BOYUT BAR LİSTESİ
═══════════════════════════════════════ */

/**
 * Yatay bar grafiklerini oluşturur.
 */
function renderDimBars() {
  const container = document.getElementById('dim-bar-list');
  if (!container) return;

  container.innerHTML = DIMENSIONS.map(dim => {
    const score    = reportScores[dim.key] || 0;
    const avg      = TR_AVERAGES[dim.key]  || 0;
    const scorePct = (score / 4) * 100;
    const avgPct   = (avg   / 4) * 100;
    const color    = getLevelColor(score);

    return `
      <div class="dim-bar-item" role="listitem" aria-label="${dim.label}: ${fmtScore(score)} / 4.0">
        <div class="dim-bar-header">
          <div class="dim-bar-label">
            <span class="dim-bar-label-icon" aria-hidden="true">${dim.icon}</span>
            ${dim.label}
          </div>
          <div class="dim-bar-scores">
            <span class="dim-bar-score" style="color: ${color}">${fmtScore(score)}</span>
            <span class="dim-bar-avg" title="Türkiye KOBİ ortalaması">(ort: ${fmtScore(avg)})</span>
          </div>
        </div>
        <div class="dim-bar-track" aria-hidden="true">
          <div
            class="dim-bar-fill"
            style="width: ${scorePct.toFixed(1)}%; background: ${dim.color};"
          ></div>
          <div
            class="dim-bar-avg-marker"
            style="left: ${avgPct.toFixed(1)}%;"
            title="TR KOBİ Ort: ${fmtScore(avg)}"
          ></div>
        </div>
      </div>
    `;
  }).join('');
}

/* ═══════════════════════════════════════
   BOYUT DETAY KARTLARI
═══════════════════════════════════════ */

/**
 * Her boyut için detaylı soru listesi kartı oluşturur.
 */
function renderDimensionDetails() {
  const container = document.getElementById('dimension-details');
  if (!container) return;

  container.innerHTML = DIMENSIONS.map(dim => {
    const score     = reportScores[dim.key] || 0;
    const color     = getLevelColor(score);
    const questions = D3A_QUESTIONS[dim.key];

    const answered = questions.filter(q => reportAnswers[q.id] !== undefined);
    if (answered.length === 0) return ''; // Cevaplanmamış boyutu atla

    const questionsHtml = questions.map(q => {
      const level = reportAnswers[q.id];
      if (level === undefined) return '';
      const lvlColor = LEVEL_COLORS[level];

      return `
        <div class="q-row">
          <span class="q-num">#${q.number}</span>
          <span class="q-text" title="${q.text}">${q.text}</span>
          <span
            class="q-level"
            style="background: ${lvlColor};"
            aria-label="Seviye ${level}: ${LEVEL_LABELS[level]}"
            title="${LEVEL_LABELS[level]}: ${q.levels[level]}"
          >${level}</span>
        </div>
      `;
    }).join('');

    return `
      <div class="dim-detail-card animate-fadeIn" style="--dim-color: ${dim.color}">
        <div class="dim-detail-header">
          <div class="dim-detail-title">
            <span aria-hidden="true">${dim.icon}</span>
            ${dim.label}
          </div>
          <span
            class="level-badge"
            style="color: ${color}; border-color: ${color}55; background: ${color}15;"
            aria-label="Boyut puanı: ${fmtScore(score)}"
          >
            ${getLevelEmoji(score)} ${fmtScore(score)} — ${getLevelLabel(score)}
          </span>
        </div>
        <div class="dim-detail-body">
          <div class="questions-grid" role="list" aria-label="${dim.label} soruları">
            ${questionsHtml}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/* ═══════════════════════════════════════
   GELİŞİM ÖNERİLERİ
═══════════════════════════════════════ */

/**
 * Gelişim önerileri listesini oluşturur.
 */
function renderRecommendations() {
  const container = document.getElementById('recommendations-grid');
  if (!container) return;

  const recs = buildRecommendations(reportAnswers);

  if (recs.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column: 1/-1;">
        <div class="empty-state-icon">🎉</div>
        <div class="empty-state-title">Tüm alanlar maksimum seviyede!</div>
      </div>
    `;
    return;
  }

  container.innerHTML = recs.map(rec => {
    const { dim, question, currentLevel, currentDesc, targetLevel, targetDesc } = rec;

    return `
      <div
        class="rec-card animate-fadeIn"
        style="--dim-color: ${dim.color}"
        role="listitem"
        aria-label="${dim.label} — ${question.text}"
      >
        <div class="flex align-center flex-gap-sm mb-sm">
          <span aria-hidden="true">${dim.icon}</span>
          <span class="text-xs font-bold" style="color: ${dim.color}">${dim.label}</span>
          <span class="text-xs text-muted">#${question.number}</span>
        </div>
        <div class="rec-question">${question.text}</div>
        <div class="rec-levels">
          <div class="rec-level-box">
            <div class="rec-level-num">Mevcut (${currentLevel})</div>
            <div class="rec-level-desc" style="border-color: ${LEVEL_COLORS[currentLevel]}55; color: ${LEVEL_COLORS[currentLevel]}">
              ${LEVEL_EMOJIS[currentLevel]} ${currentDesc}
            </div>
          </div>
          <div class="rec-arrow" aria-hidden="true">→</div>
          <div class="rec-level-box rec-target">
            <div class="rec-level-num">Hedef (${targetLevel})</div>
            <div class="rec-level-desc" style="border-color: ${dim.color}66; color: ${LEVEL_COLORS[targetLevel]};">
              ${LEVEL_EMOJIS[targetLevel]} ${targetDesc}
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/* ═══════════════════════════════════════
   PDF İNDİR
═══════════════════════════════════════ */

/**
 * Raporu PDF olarak indirir.
 *
 * Süreç:
 * 1) body'e `pdf-mode` class'ı ekler → dark tema → light tema geçişi
 * 2) Sayfayı en üste kaydırır (header yakalanmasın diye)
 * 3) 400ms bekler (CSS uygulanması + Chart.js yeniden render)
 * 4) html2pdf ile sadece #pdf-content elementini yakalar
 * 5) PDF indirilince `pdf-mode` kaldırılır
 */
function goToProgress() {
  window.location.href = `karsilastirma.html?firma=${reportFirmaId}`;
}

function confirmNewAssessment() {
  if (!confirm(
    'Yeni bir değerlendirme başlatmak istediğinize emin misiniz?\n\n' +
    'Mevcut sonuçlar geçmişe kaydedilmiştir — tamamlandıktan sonra İlerleme Takibi ile karşılaştırabilirsiniz.'
  )) return;
  startNewAssessment(reportFirmaId);
}

function goToRoadmap() {
  window.location.href = `yolharitasi.html?firma=${reportFirmaId}`;
}

function downloadPDF() {
  const element  = document.getElementById('pdf-content');
  const firmName = reportCompany ? reportCompany.name.replace(/[\s\/\\:*?"<>|]/g, '_') : 'Firma';
  const tarih    = todayCompact();
  const filename = `D3A_Rapor_${firmName}_${tarih}.pdf`;

  // Buton durumunu güncelle
  const btn = document.querySelector('[onclick="downloadPDF()"]');
  const origText = btn ? btn.textContent : '';
  if (btn) {
    btn.disabled    = true;
    btn.textContent = '⏳ Hazırlanıyor...';
  }

  // 1) Light tema uygula
  document.body.classList.add('pdf-mode');

  // 2) Sayfayı en üste kaydır (sticky header pdf'e girmesin)
  window.scrollTo(0, 0);

  // 3) CSS + render için bekle
  setTimeout(() => {
    const opt = {
      margin:    [8, 8, 8, 8],
      filename,
      image:     { type: 'jpeg', quality: 0.97 },
      html2canvas: {
        scale:           2,
        useCORS:         true,
        backgroundColor: '#ffffff',
        scrollX:         0,
        scrollY:         0,
        logging:         false
      },
      jsPDF:     { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: 'css', before: '.page-break', avoid: '.dim-detail-card, .rec-card, .chart-card' }
    };

    html2pdf()
      .set(opt)
      .from(element)
      .save()
      .then(() => {
        // 4) Dark temayı geri yükle
        document.body.classList.remove('pdf-mode');
        if (btn) {
          btn.disabled    = false;
          btn.textContent = origText || '📥 PDF İndir';
        }
      })
      .catch(err => {
        console.error('[DDX] PDF hatası:', err);
        document.body.classList.remove('pdf-mode');
        if (btn) {
          btn.disabled    = false;
          btn.textContent = origText || '📥 PDF İndir';
        }
      });
  }, 400);
}

/* ═══════════════════════════════════════
   BAŞLATMA
═══════════════════════════════════════ */

/**
 * Rapor sayfasını başlatır.
 */
function initReport() {
  reportFirmaId = getParamInt('firma', null);

  if (!reportFirmaId) {
    alert('Firma bilgisi bulunamadı. Dashboard\'a yönlendiriliyor.');
    goToDashboard();
    return;
  }

  reportCompany = getCompanyById(reportFirmaId);
  if (!reportCompany) {
    alert('Firma bulunamadı. Dashboard\'a yönlendiriliyor.');
    goToDashboard();
    return;
  }

  reportAnswers = getAnswers(reportFirmaId);
  reportScores  = calculateAllScores(reportAnswers);

  // İlerleme butonu: ≥2 geçmiş değerlendirme varsa göster
  if (getAssessmentHistory(reportFirmaId).length >= 2) {
    $id('btn-progress')?.classList.remove('hidden');
  }

  // Raporu render et
  renderReportHero();
  renderDonutChart();
  renderRadarChart();
  renderDimBars();
  renderDimensionDetails();
  renderRecommendations();
}

/* DOMContentLoaded'da çalıştır */
document.addEventListener('DOMContentLoaded', initReport);
