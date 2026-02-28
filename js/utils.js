/**
 * utils.js — DDX D3A Yardımcı Fonksiyonlar
 * ==========================================
 * Puan hesaplama algoritmaları, seviye etiketleri/renkleri,
 * tarih formatlama ve genel yardımcı araçlar.
 *
 * Tüm sayfalar bu dosyayı kullanır — bağımlılık: data.js
 */

'use strict';

/* ═══════════════════════════════════════
   PUAN HESAPLAMA
═══════════════════════════════════════ */

/**
 * Tek bir boyutun ortalama puanını hesaplar.
 * @param {Object} answers  - Cevaplar sözlüğü { soru_id: seviye }
 * @param {Array}  questions - O boyuta ait soru listesi
 * @returns {number} 0–4 arası ondalıklı puan
 */
function calculateDimensionScore(answers, questions) {
  const answered = questions.filter(q => answers[q.id] !== undefined);
  if (answered.length === 0) return 0;
  const sum = answered.reduce((total, q) => total + answers[q.id], 0);
  return parseFloat((sum / answered.length).toFixed(2));
}

/**
 * 5 boyutun ortalamasından genel puan hesaplar.
 * @param {Object} dimensionScores - { org: 1.5, customer: 1.2, ... }
 * @returns {number} 0–4 arası genel puan
 */
function calculateOverallScore(dimensionScores) {
  const scores = Object.values(dimensionScores).filter(s => !isNaN(s));
  if (scores.length === 0) return 0;
  const sum = scores.reduce((a, b) => a + b, 0);
  return parseFloat((sum / scores.length).toFixed(2));
}

/**
 * Tüm boyut puanlarını hesaplar ve döndürür.
 * @param {Object} answers - Cevaplar sözlüğü
 * @returns {Object} { org, customer, product, supply, production, overall }
 */
function calculateAllScores(answers) {
  const scores = {};
  for (const dim of DIMENSIONS) {
    scores[dim.key] = calculateDimensionScore(answers, D3A_QUESTIONS[dim.key]);
  }
  scores.overall = calculateOverallScore(scores);
  return scores;
}

/* ═══════════════════════════════════════
   SEVİYE YARDIMCILARI
═══════════════════════════════════════ */

/**
 * Sayısal puandan seviye adı döndürür (0–4 → Başlangıç–Lider).
 * @param {number} score
 * @returns {string}
 */
function getLevelLabel(score) {
  const idx = Math.round(Math.max(0, Math.min(4, score)));
  return LEVEL_LABELS[idx] || LEVEL_LABELS[0];
}

/**
 * Sayısal puandan hex renk döndürür.
 * @param {number} score
 * @returns {string} Hex renk kodu
 */
function getLevelColor(score) {
  const idx = Math.round(Math.max(0, Math.min(4, score)));
  return LEVEL_COLORS[idx] || LEVEL_COLORS[0];
}

/**
 * Sayısal puandan emoji döndürür.
 * @param {number} score
 * @returns {string}
 */
function getLevelEmoji(score) {
  const idx = Math.round(Math.max(0, Math.min(4, score)));
  return LEVEL_EMOJIS[idx] || LEVEL_EMOJIS[0];
}

/**
 * Puan için CSS badge sınıfı döndürür.
 * @param {number} score
 * @returns {string}
 */
function getLevelBadgeClass(score) {
  const idx = Math.round(Math.max(0, Math.min(4, score)));
  const classes = ['badge-danger', 'badge-warning', 'badge-warning', 'badge-success', 'badge-primary'];
  return classes[idx] || classes[0];
}

/* ═══════════════════════════════════════
   TARİH FORMATLAMA
═══════════════════════════════════════ */

/**
 * ISO tarihini Türkçe kısa formata çevirir.
 * @param {string|null} isoDate - "2026-02-15" formatı
 * @returns {string} "15 Şubat 2026" veya "—"
 */
function formatDateTR(isoDate) {
  if (!isoDate) return '—';
  const months = [
    'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
  ];
  const [year, month, day] = isoDate.split('-').map(Number);
  return `${day} ${months[month - 1]} ${year}`;
}

/**
 * Bugünün tarihini ISO formatında döndürür.
 * @returns {string} "YYYY-MM-DD"
 */
function todayISO() {
  return new Date().toISOString().split('T')[0];
}

/**
 * PDF dosya adı için tarihi formatlar.
 * @returns {string} "20260215"
 */
function todayCompact() {
  return todayISO().replace(/-/g, '');
}

/* ═══════════════════════════════════════
   CEVAPLANMA SAYACI
═══════════════════════════════════════ */

/**
 * Bir boyuttaki cevaplanmış soru sayısını döndürür.
 * @param {Object} answers
 * @param {string} dimKey - 'org', 'customer', ...
 * @returns {number}
 */
function countAnswered(answers, dimKey) {
  const questions = D3A_QUESTIONS[dimKey];
  return questions.filter(q => answers[q.id] !== undefined).length;
}

/**
 * Toplam cevaplanmış soru sayısını döndürür.
 * @param {Object} answers
 * @returns {number}
 */
function countTotalAnswered(answers) {
  return ALL_QUESTIONS.filter(q => answers[q.id] !== undefined).length;
}

/**
 * Bir boyutun tamamen cevaplanıp cevaplanmadığını kontrol eder.
 * @param {Object} answers
 * @param {string} dimKey
 * @returns {boolean}
 */
function isDimensionComplete(answers, dimKey) {
  const questions = D3A_QUESTIONS[dimKey];
  return questions.every(q => answers[q.id] !== undefined);
}

/**
 * Raporun görüntülenebilir olup olmadığını kontrol eder (%50 eşiği).
 * @param {Object} answers
 * @returns {boolean}
 */
function isReportReady(answers) {
  return countTotalAnswered(answers) >= Math.ceil(ALL_QUESTIONS.length / 2);
}

/* ═══════════════════════════════════════
   GELİŞİM ÖNERİLERİ
═══════════════════════════════════════ */

/**
 * Her boyuttan en düşük puanlı 2 soruyu bulup öneri listesi döndürür.
 * @param {Object} answers
 * @returns {Array} [ { dim, question, currentLevel, targetLevel, targetDesc } ]
 */
function buildRecommendations(answers) {
  const recommendations = [];

  for (const dim of DIMENSIONS) {
    const questions = D3A_QUESTIONS[dim.key];
    const answered = questions.filter(q => answers[q.id] !== undefined);

    // Cevaplanmış soruları puana göre sırala (artan)
    const sorted = answered.sort((a, b) => answers[a.id] - answers[b.id]);

    // En düşük 2 soruyu al
    const lowest = sorted.slice(0, 2);

    for (const q of lowest) {
      const current = answers[q.id];
      const target = Math.min(4, current + 2);

      if (current < 4) {
        recommendations.push({
          dim,
          question: q,
          currentLevel: current,
          currentDesc: q.levels[current],
          targetLevel: target,
          targetDesc: q.levels[target]
        });
      }
    }
  }

  return recommendations;
}

/* ═══════════════════════════════════════
   DOM YARDIMCILARI
═══════════════════════════════════════ */

/**
 * ID'ye göre element getirir.
 * @param {string} id
 * @returns {HTMLElement|null}
 */
function $id(id) {
  return document.getElementById(id);
}

/**
 * CSS seçiciye göre element getirir.
 * @param {string} selector
 * @param {HTMLElement} [parent=document]
 * @returns {HTMLElement|null}
 */
function $(selector, parent = document) {
  return parent.querySelector(selector);
}

/**
 * CSS seçiciye göre tüm elementleri döndürür.
 * @param {string} selector
 * @param {HTMLElement} [parent=document]
 * @returns {NodeList}
 */
function $$(selector, parent = document) {
  return parent.querySelectorAll(selector);
}

/**
 * HTML string'den DOM element oluşturur.
 * @param {string} html
 * @returns {HTMLElement}
 */
function createEl(html) {
  const div = document.createElement('div');
  div.innerHTML = html.trim();
  return div.firstChild;
}

/* ═══════════════════════════════════════
   URL PARAMETRE YARDIMCILARI
═══════════════════════════════════════ */

/**
 * URL'den belirtilen parametreyi döndürür.
 * @param {string} key
 * @returns {string|null}
 */
function getParam(key) {
  return new URLSearchParams(window.location.search).get(key);
}

/**
 * Sayısal URL parametresi döndürür.
 * @param {string} key
 * @param {number} [defaultVal=0]
 * @returns {number}
 */
function getParamInt(key, defaultVal = 0) {
  const v = getParam(key);
  const n = parseInt(v, 10);
  return isNaN(n) ? defaultVal : n;
}

/* ═══════════════════════════════════════
   SAYISAL FORMAT
═══════════════════════════════════════ */

/**
 * Puanı virgüllü gösterime çevirir.
 * @param {number} score
 * @returns {string} "1,75"
 */
function fmtScore(score) {
  return typeof score === 'number' ? score.toFixed(2).replace('.', ',') : '0,00';
}

/**
 * Yüzde hesaplar (0–4 skalası → 0–100).
 * @param {number} score
 * @returns {number}
 */
function scoreToPercent(score) {
  return Math.round((score / 4) * 100);
}
