/**
 * degerlendirme.js — D3A Değerlendirme Formu İş Mantığı
 * =======================================================
 * URL parametrelerinden firma ve boyut bilgisini okur,
 * soru kartlarını oluşturur, cevapları localStorage'a kaydeder,
 * ilerleme çubuğunu günceller ve boyutlar arası geçişi yönetir.
 *
 * Bağımlılıklar: data.js, utils.js, app.js
 */

'use strict';

/* ─── UYGULAMA DURUMU ─── */
let currentFirmaId   = null;
let currentDimIndex  = 0;
let currentAnswers   = {};
let currentCompany   = null;

/* ═══════════════════════════════════════
   SIDEBAR RENDER
═══════════════════════════════════════ */

/**
 * Sol sidebar'daki boyut listesini oluşturur.
 */
function renderSidebar() {
  const container = $id('sidebar-dims');
  if (!container) return;

  container.innerHTML = DIMENSIONS.map((dim, idx) => {
    const answered = countAnswered(currentAnswers, dim.key);
    const total    = dim.questionCount;
    const isActive = idx === currentDimIndex;
    const isDone   = answered === total;

    return `
      <div
        class="sidebar-dim-item ${isActive ? 'active' : ''} ${isDone ? 'completed' : ''}"
        style="--dim-color: ${dim.color}"
        onclick="jumpToDimension(${idx})"
        role="button"
        tabindex="0"
        aria-label="${dim.label} — ${answered}/${total} cevaplandı${isDone ? ', tamamlandı' : ''}"
        aria-current="${isActive ? 'true' : 'false'}"
        onkeydown="if(event.key==='Enter'||event.key===' ')jumpToDimension(${idx})"
      >
        <span class="sidebar-dim-icon" aria-hidden="true">${dim.icon}</span>
        <div class="sidebar-dim-info">
          <div class="sidebar-dim-name">${dim.label}</div>
          <div class="sidebar-dim-progress">${answered} / ${total} cevaplandı</div>
        </div>
        <span class="sidebar-dim-check" aria-hidden="true">✓</span>
      </div>
    `;
  }).join('');
}

/* ═══════════════════════════════════════
   BOYUT BAŞLIĞI
═══════════════════════════════════════ */

/**
 * Aktif boyutun başlık bilgilerini günceller.
 */
function updateDimHeader() {
  const dim      = DIMENSIONS[currentDimIndex];
  const answered = countAnswered(currentAnswers, dim.key);
  const total    = dim.questionCount;

  const titleEl    = $id('dim-title');
  const subtitleEl = $id('dim-subtitle');
  const badgeEl    = $id('dim-badge');

  if (titleEl)    titleEl.textContent    = `${dim.icon} ${dim.label}`;
  if (subtitleEl) subtitleEl.textContent = `${answered} / ${total} soru cevaplandı`;
  if (badgeEl) {
    badgeEl.textContent  = `Boyut ${currentDimIndex + 1} / 5`;
    badgeEl.style.background = dim.color + '22';
    badgeEl.style.color      = dim.color;
    badgeEl.style.borderColor = dim.color + '55';
  }

  // Nav bilgisi
  const dimNum = $id('dim-current-num');
  if (dimNum) dimNum.textContent = currentDimIndex + 1;

  // Butonlar
  const btnPrev = $id('btn-prev');
  const btnNext = $id('btn-next');
  if (btnPrev) btnPrev.disabled = currentDimIndex === 0;
  if (btnNext) {
    if (currentDimIndex === DIMENSIONS.length - 1) {
      btnNext.textContent = '📊 Raporu Göster';
      btnNext.onclick = () => goToReport(currentFirmaId);
      btnNext.setAttribute('aria-label', 'Değerlendirme raporunu görüntüle');
    } else {
      btnNext.textContent = 'Sonraki Boyut →';
      btnNext.onclick = () => changeDimension(1);
      btnNext.setAttribute('aria-label', 'Sonraki boyuta git');
    }
  }
}

/* ═══════════════════════════════════════
   SORU KARTLARI RENDER
═══════════════════════════════════════ */

/**
 * Aktif boyutun soru kartlarını oluşturur.
 */
function renderQuestions() {
  const dim       = DIMENSIONS[currentDimIndex];
  const questions = D3A_QUESTIONS[dim.key];
  const container = $id('questions-container');

  if (!container) return;

  container.innerHTML = questions.map((q, qi) => {
    const currentLevel = currentAnswers[q.id];
    const hasAnswer    = currentLevel !== undefined;

    return `
      <article
        class="question-card ${hasAnswer ? 'answered' : ''} animate-fadeIn"
        style="animation-delay: ${qi * 0.04}s"
        id="card-${q.id}"
        role="listitem"
        aria-label="Soru ${qi + 1}: ${q.text}"
      >
        <!-- Soru Başlığı -->
        <div class="question-header">
          <div
            class="question-number"
            style="background: ${dim.color}22; color: ${dim.color}"
            aria-hidden="true"
          >${qi + 1}</div>
          <div class="question-text">${q.text}</div>
          ${hasAnswer ? `
            <span class="question-current-badge">
              <span
                class="badge"
                style="
                  background: ${LEVEL_COLORS[currentLevel]}22;
                  color: ${LEVEL_COLORS[currentLevel]};
                  border-color: ${LEVEL_COLORS[currentLevel]}55;
                "
                aria-label="Seçili seviye: ${LEVEL_LABELS[currentLevel]}"
              >
                ${LEVEL_EMOJIS[currentLevel]} ${LEVEL_LABELS[currentLevel]}
              </span>
            </span>
          ` : ''}
        </div>

        <!-- Seviye Seçim Butonları (0-4) -->
        <div class="question-levels" role="radiogroup" aria-label="Olgunluk seviyesi seçin">
          ${q.levels.map((desc, lvl) => `
            <button
              class="level-btn ${currentLevel === lvl ? 'selected' : ''}"
              style="--dim-color: ${dim.color}"
              onclick="selectAnswer('${q.id}', ${lvl}, this)"
              role="radio"
              aria-checked="${currentLevel === lvl ? 'true' : 'false'}"
              aria-label="Seviye ${lvl}: ${desc}"
              title="Seviye ${lvl} — ${desc}"
            >
              <div
                class="level-btn-num"
                style="${currentLevel === lvl ? `background: ${dim.color}; border-color: ${dim.color};` : ''}"
              >${lvl}</div>
              <div class="level-btn-desc">${desc}</div>
            </button>
          `).join('')}
        </div>
      </article>
    `;
  }).join('');
}

/* ═══════════════════════════════════════
   CEVAP KAYDETME
═══════════════════════════════════════ */

/**
 * Seçilen cevabı kaydeder ve UI'yi günceller.
 * @param {string} questionId
 * @param {number} level
 * @param {HTMLElement} clickedBtn
 */
function selectAnswer(questionId, level, clickedBtn) {
  // Cevabı state'e ve localStorage'a kaydet
  currentAnswers[questionId] = level;
  saveAnswer(currentFirmaId, questionId, level);

  // Firma durumunu güncelle
  markAssessmentInProgress(currentFirmaId);

  // Kart içindeki tüm butonları güncelle
  const card = clickedBtn.closest('.question-card');
  if (!card) return;

  // Seçim animasyonu
  clickedBtn.style.transform = 'scale(0.97)';
  setTimeout(() => { clickedBtn.style.transform = ''; }, 120);

  // Butonu seçili yap
  const dim = DIMENSIONS[currentDimIndex];
  card.querySelectorAll('.level-btn').forEach((btn, idx) => {
    const isSelected = idx === level;
    btn.classList.toggle('selected', isSelected);
    btn.setAttribute('aria-checked', isSelected ? 'true' : 'false');

    const numEl = btn.querySelector('.level-btn-num');
    if (numEl) {
      numEl.style.background   = isSelected ? dim.color : '';
      numEl.style.borderColor  = isSelected ? dim.color : '';
      numEl.style.color        = isSelected ? '#fff' : '';
      numEl.style.boxShadow    = isSelected ? `0 0 10px ${dim.color}66` : '';
    }
  });

  // Kart badge'ini güncelle
  card.classList.add('answered');
  let badge = card.querySelector('.question-current-badge');
  if (!badge) {
    badge = document.createElement('span');
    badge.className = 'question-current-badge';
    card.querySelector('.question-header').appendChild(badge);
  }
  badge.innerHTML = `
    <span
      class="badge"
      style="
        background: ${LEVEL_COLORS[level]}22;
        color: ${LEVEL_COLORS[level]};
        border-color: ${LEVEL_COLORS[level]}55;
      "
      aria-label="Seçili seviye: ${LEVEL_LABELS[level]}"
    >
      ${LEVEL_EMOJIS[level]} ${LEVEL_LABELS[level]}
    </span>
  `;

  // İlerleme ve sidebar güncelle
  updateProgressBar();
  renderSidebar();
  updateDimHeader();
  updateReportButton();

  // Tüm boyut cevaplandıysa otomatik kontrol
  checkDimensionComplete();
}

/* ═══════════════════════════════════════
   TAMAMLANMA KONTROLÜ
═══════════════════════════════════════ */

/**
 * Aktif boyut tamamen cevaplanmışsa firma durumunu günceller.
 */
function checkDimensionComplete() {
  // Tüm sorular cevaplandıysa değerlendirmeyi tamamla
  const allAnswered = ALL_QUESTIONS.every(q => currentAnswers[q.id] !== undefined);
  if (allAnswered) {
    markAssessmentComplete(currentFirmaId);
  }
}

/* ═══════════════════════════════════════
   İLERLEME ÇUBUĞU
═══════════════════════════════════════ */

/**
 * İlerleme çubuğunu ve sayaçları günceller.
 */
function updateProgressBar() {
  const answered = countTotalAnswered(currentAnswers);
  const total    = ALL_QUESTIONS.length;
  const pct      = Math.round((answered / total) * 100);

  const bar     = $id('progress-bar');
  const counter = $id('topbar-counter');
  const hdrCnt  = $id('hdr-counter');
  const wrap    = $id('progress-bar-wrap');

  if (bar)     bar.style.width = `${pct}%`;
  if (counter) counter.textContent = `${answered} / ${total} soru cevaplandı`;
  if (hdrCnt)  hdrCnt.textContent  = `${answered} / ${total}`;
  if (wrap)    wrap.setAttribute('aria-valuenow', answered);
}

/**
 * Rapor butonunu aktif/pasif yapar.
 */
function updateReportButton() {
  const btn = $id('btn-view-report');
  if (btn) {
    btn.disabled = !isReportReady(currentAnswers);
  }
}

/* ═══════════════════════════════════════
   BOYUT GEÇİŞİ
═══════════════════════════════════════ */

/**
 * Boyut değiştirir (±1).
 * @param {number} direction - +1 ileri, -1 geri
 */
function changeDimension(direction) {
  const next = currentDimIndex + direction;
  if (next < 0 || next >= DIMENSIONS.length) return;
  jumpToDimension(next);
}

/**
 * Belirtilen boyuta atlar.
 * @param {number} idx
 */
function jumpToDimension(idx) {
  if (idx < 0 || idx >= DIMENSIONS.length) return;
  currentDimIndex = idx;

  // URL parametresini güncelle (history'ye eklemeden)
  const url = new URL(window.location.href);
  url.searchParams.set('boyut', idx);
  window.history.replaceState({}, '', url.toString());

  renderSidebar();
  updateDimHeader();
  renderQuestions();
  updateProgressBar();
  updateReportButton();

  // Yukarı kaydır
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ═══════════════════════════════════════
   BAŞLATMA
═══════════════════════════════════════ */

/**
 * Sayfayı başlatır — URL parametrelerini okur, verileri yükler.
 */
function initAssessment() {
  currentFirmaId  = getParamInt('firma', null);
  currentDimIndex = getParamInt('boyut', 0);

  // Firma kontrolü
  if (!currentFirmaId) {
    alert('Firma bilgisi bulunamadı. Dashboard\'a yönlendiriliyor.');
    goToDashboard();
    return;
  }

  currentCompany = getCompanyById(currentFirmaId);
  if (!currentCompany) {
    alert('Firma bulunamadı. Dashboard\'a yönlendiriliyor.');
    goToDashboard();
    return;
  }

  // Mevcut cevapları yükle
  currentAnswers = getAnswers(currentFirmaId);

  // Boyut sınırı
  currentDimIndex = Math.max(0, Math.min(4, currentDimIndex));

  // Header güncelle
  const hdrName = $id('hdr-firm-name');
  if (hdrName) hdrName.textContent = currentCompany.name;
  document.title = `D3A — ${currentCompany.name}`;

  // İlk render
  renderSidebar();
  updateDimHeader();
  renderQuestions();
  updateProgressBar();
  updateReportButton();
}

/* DOMContentLoaded'da çalıştır */
document.addEventListener('DOMContentLoaded', initAssessment);
