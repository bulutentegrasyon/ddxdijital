/**
 * app.js — DDX D3A Genel Uygulama Mantığı
 * ==========================================
 * localStorage yönetimi (firma ve cevap CRUD),
 * mock veri başlatma ve genel başlangıç rutinleri.
 *
 * Bağımlılıklar: data.js, utils.js
 */

'use strict';

/* ─── localStorage ANAHTARLARI ─── */
const LS_COMPANIES       = 'ddx_companies';
const LS_ANSWERS_PREFIX  = 'ddx_answers_';
const LS_HISTORY_PREFIX  = 'ddx_history_';
const LS_ACTIONS_PREFIX  = 'ddx_actions_';

/* ═══════════════════════════════════════
   FİRMA CRUD (localStorage)
═══════════════════════════════════════ */

/**
 * Tüm firmaları localStorage'dan döndürür.
 * @returns {Array}
 */
function getCompanies() {
  try {
    const raw = localStorage.getItem(LS_COMPANIES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Firma listesini localStorage'a yazar.
 * @param {Array} companies
 */
function saveCompanies(companies) {
  localStorage.setItem(LS_COMPANIES, JSON.stringify(companies));
}

/**
 * ID ile tek firma döndürür.
 * @param {number} id
 * @returns {Object|null}
 */
function getCompanyById(id) {
  return getCompanies().find(c => c.id === Number(id)) || null;
}

/**
 * Yeni firma ekler ve döndürür.
 * @param {Object} firmData
 * @returns {Object} Eklenen firma (ID atanmış)
 */
function addCompany(firmData) {
  const companies = getCompanies();
  const newId = companies.length > 0
    ? Math.max(...companies.map(c => c.id)) + 1
    : 1;

  const newCompany = {
    id: newId,
    status: 'new',
    assessmentDate: null,
    consultant: '',
    ...firmData
  };

  companies.push(newCompany);
  saveCompanies(companies);
  return newCompany;
}

/**
 * Firma bilgilerini günceller.
 * @param {number} id
 * @param {Object} updates
 * @returns {Object|null}
 */
function updateCompany(id, updates) {
  const companies = getCompanies();
  const idx = companies.findIndex(c => c.id === Number(id));
  if (idx === -1) return null;

  companies[idx] = { ...companies[idx], ...updates };
  saveCompanies(companies);
  return companies[idx];
}

/**
 * Firmayı siler.
 * @param {number} id
 */
function deleteCompany(id) {
  const companies = getCompanies().filter(c => c.id !== Number(id));
  saveCompanies(companies);
  localStorage.removeItem(`${LS_ANSWERS_PREFIX}${id}`);
  localStorage.removeItem(`${LS_HISTORY_PREFIX}${id}`);
  localStorage.removeItem(`${LS_ACTIONS_PREFIX}${id}`);
  localStorage.removeItem(`ddx_roadmap_${id}`);
}

/* ═══════════════════════════════════════
   CEVAP CRUD (localStorage)
═══════════════════════════════════════ */

/**
 * Bir firmanın cevaplarını döndürür.
 * @param {number} firmaId
 * @returns {Object} { soru_id: seviye, ... }
 */
function getAnswers(firmaId) {
  try {
    const raw = localStorage.getItem(`${LS_ANSWERS_PREFIX}${firmaId}`);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/**
 * Bir firmanın cevaplarını kaydeder.
 * @param {number} firmaId
 * @param {Object} answers
 */
function saveAnswers(firmaId, answers) {
  localStorage.setItem(`${LS_ANSWERS_PREFIX}${firmaId}`, JSON.stringify(answers));
}

/**
 * Tek bir cevabı günceller.
 * @param {number} firmaId
 * @param {string} questionId
 * @param {number} level
 */
function saveAnswer(firmaId, questionId, level) {
  const answers = getAnswers(firmaId);
  answers[questionId] = level;
  saveAnswers(firmaId, answers);
}

/**
 * Değerlendirme tamamlandığında firma durumunu günceller.
 * Otomatik olarak geçmişe anlık görüntü (snapshot) kaydeder.
 * @param {number} firmaId
 */
function markAssessmentComplete(firmaId) {
  // Zaten tamamlandıysa tekrar snapshot alma — soru düzenlemelerinde duplicate oluşmasın
  const company = getCompanyById(firmaId);
  if (company?.status === 'completed') return;

  const today = todayISO();
  _snapshotAssessment(firmaId, today);
  updateCompany(firmaId, {
    status: 'completed',
    assessmentDate: today
  });
}

/**
 * Değerlendirme başlatıldığında firma durumunu günceller.
 * @param {number} firmaId
 */
function markAssessmentInProgress(firmaId) {
  const company = getCompanyById(firmaId);
  if (company && company.status === 'new') {
    updateCompany(firmaId, { status: 'in_progress' });
  }
}

/* ═══════════════════════════════════════
   DEĞERLENDİRME GEÇMİŞİ (localStorage)
═══════════════════════════════════════ */

/**
 * Bir firmanın değerlendirme geçmişini döndürür.
 * @param {number} firmaId
 * @returns {Array} Snapshot dizisi
 */
function getAssessmentHistory(firmaId) {
  try {
    const raw = localStorage.getItem(`${LS_HISTORY_PREFIX}${firmaId}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Değerlendirme geçmişini kaydeder.
 * @param {number} firmaId
 * @param {Array} history
 */
function saveAssessmentHistory(firmaId, history) {
  localStorage.setItem(`${LS_HISTORY_PREFIX}${firmaId}`, JSON.stringify(history));
}

/**
 * Mevcut cevapları geçmişe snapshot olarak kaydeder (dahili kullanım).
 * @param {number} firmaId
 * @param {string} date - ISO tarih
 */
function _snapshotAssessment(firmaId, date) {
  const answers = getAnswers(firmaId);
  if (Object.keys(answers).length === 0) return;

  const scores  = calculateAllScores(answers);
  const history = getAssessmentHistory(firmaId);
  const num     = history.length + 1;

  history.push({
    id:      num,
    label:   `${num}. Değerlendirme`,
    date:    date || todayISO(),
    answers: { ...answers },
    scores
  });

  saveAssessmentHistory(firmaId, history);
}

/**
 * Yeni değerlendirme başlatır: cevapları sıfırlar, durumu günceller.
 * (Mevcut cevaplar markAssessmentComplete ile zaten geçmişe alınmıştır.)
 * @param {number} firmaId
 */
function startNewAssessment(firmaId) {
  localStorage.removeItem(`${LS_ANSWERS_PREFIX}${firmaId}`);
  updateCompany(firmaId, { status: 'in_progress', assessmentDate: null });
  goToAssessment(firmaId, 0);
}

/* ═══════════════════════════════════════
   AKSİYON TAKİBİ (localStorage)
═══════════════════════════════════════ */

/**
 * Bir firmanın aksiyon durumlarını döndürür.
 * @param {number} firmaId
 * @returns {Object} { 'ORG-01_kisa': 'done', 'MUS-06_orta': 'active', ... }
 */
function getActionStatuses(firmaId) {
  try {
    const raw = localStorage.getItem(`${LS_ACTIONS_PREFIX}${firmaId}`);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

/**
 * Tek bir aksiyonun durumunu günceller.
 * @param {number} firmaId
 * @param {string} actionKey  - Örn: 'ORG-01_kisa'
 * @param {string} status     - 'pending' | 'active' | 'done'
 */
function setActionStatus(firmaId, actionKey, status) {
  const statuses = getActionStatuses(firmaId);
  if (status === 'pending') {
    delete statuses[actionKey]; // pending = varsayılan, saklamaya gerek yok
  } else {
    statuses[actionKey] = status;
  }
  localStorage.setItem(`${LS_ACTIONS_PREFIX}${firmaId}`, JSON.stringify(statuses));
}

/**
 * Firma için aksiyon ilerleme özetini döndürür (dashboard için).
 * @param {number} firmaId
 * @returns {{ total: number, done: number, active: number }|null}
 */
function getActionProgress(firmaId) {
  const roadmapRaw = localStorage.getItem(`ddx_roadmap_${firmaId}`);
  if (!roadmapRaw) return null;

  const statuses = getActionStatuses(firmaId);
  if (Object.keys(statuses).length === 0) return null;

  try {
    const roadmap = JSON.parse(roadmapRaw);
    let total = 0;
    (roadmap.boyutlar || []).forEach(dim => {
      (dim.aksiyonlar || []).forEach(a => {
        if (a.kisaVade?.aksiyon) total++;
        if (a.ortaVade?.aksiyon) total++;
      });
    });
    const done   = Object.values(statuses).filter(s => s === 'done').length;
    const active = Object.values(statuses).filter(s => s === 'active').length;
    return { total, done, active };
  } catch { return null; }
}

/**
 * İlerleme karşılaştırma sayfasına gider.
 * @param {number} firmaId
 */
function goToProgress(firmaId) {
  window.location.href = `karsilastirma.html?firma=${firmaId}`;
}

/* ═══════════════════════════════════════
   MOCK VERİ BAŞLATMA
═══════════════════════════════════════ */

/**
 * localStorage boşsa mock verileri yükler.
 * Sayfa ilk açıldığında çalışır.
 */
function initMockData() {
  const existing = getCompanies();

  if (existing.length === 0) {
    // İlk açılış: tüm mock verileri yükle
    saveCompanies(MOCK_COMPANIES);
    for (const [firmaId, answers] of Object.entries(MOCK_ANSWERS)) {
      if (Object.keys(answers).length > 0) {
        saveAnswers(Number(firmaId), answers);
      }
    }
    console.info('[DDX] Mock veriler yüklendi:', MOCK_COMPANIES.length, 'firma');
  }

  // Şirket 1 için demo geçmişi: henüz oluşturulmamışsa ekle
  // (FAZ 3A öncesi yüklenenler için de çalışır)
  if (getAssessmentHistory(1).length === 0) {
    const currentAnswers1 = MOCK_ANSWERS[1] || {};
    if (Object.keys(currentAnswers1).length > 0) {
      const firstAnswers = {};
      Object.keys(currentAnswers1).forEach(qId => {
        firstAnswers[qId] = Math.max(0, (currentAnswers1[qId] || 0) - 1);
      });
      saveAssessmentHistory(1, [
        {
          id: 1, label: '1. Değerlendirme', date: '2025-09-01',
          answers: firstAnswers,
          scores:  calculateAllScores(firstAnswers)
        },
        {
          id: 2, label: '2. Değerlendirme', date: '2026-02-28',
          answers: { ...currentAnswers1 },
          scores:  calculateAllScores(currentAnswers1)
        }
      ]);
    }
  }
}

/* ═══════════════════════════════════════
   SAYFA GEÇİŞLERİ
═══════════════════════════════════════ */

/**
 * Dashboard sayfasına gider.
 */
function goToDashboard() {
  window.location.href = 'firmalar.html';
}

/**
 * Değerlendirme sayfasına gider.
 * @param {number} firmaId
 * @param {number} [dimIndex=0]
 */
function goToAssessment(firmaId, dimIndex = 0) {
  window.location.href = `degerlendirme.html?firma=${firmaId}&boyut=${dimIndex}`;
}

/**
 * Rapor sayfasına gider.
 * @param {number} firmaId
 */
function goToReport(firmaId) {
  window.location.href = `rapor.html?firma=${firmaId}`;
}

/**
 * Firma ekleme sayfasına gider.
 */
function goToAddFirm() {
  window.location.href = 'firma-ekle.html';
}

/* ═══════════════════════════════════════
   BAŞLANGIÇ (DOMContentLoaded)
═══════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Mock verileri başlat (sadece ilk açılışta)
  initMockData();
});
