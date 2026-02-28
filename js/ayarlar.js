/**
 * ayarlar.js — Ayarlar & Yedekleme Sayfası
 * ==========================================
 * - API anahtarı yönetimi (Anthropic)
 * - Tüm DDX verilerini JSON olarak export
 * - JSON yedekten import / geri yükleme
 * - Depolama kullanım istatistikleri
 * - Tüm verileri silme
 *
 * Bağımlılıklar: data.js, utils.js, app.js
 */

'use strict';

/* ─── DDX localStorage KEY PREFİXLERİ ─── */
const DDX_DATA_KEYS   = ['ddx_companies'];
const DDX_PREFIX_KEYS = ['ddx_answers_', 'ddx_history_', 'ddx_actions_', 'ddx_roadmap_', 'ddx_digital_analysis_'];
const DDX_API_KEY     = 'ddx_anthropic_api_key';

/* ═══════════════════════════════════════
   BAŞLATMA
═══════════════════════════════════════ */

function initAyarlar() {
  renderApiStatus();
  renderApiKeyInput();
  renderStorageInfo();
  renderBackupMeta();
}

/* ═══════════════════════════════════════
   API ANAHTARI
═══════════════════════════════════════ */

function renderApiStatus() {
  const el  = document.getElementById('api-status');
  const key = localStorage.getItem(DDX_API_KEY);
  if (!el) return;

  if (key) {
    const masked = key.slice(0, 14) + '••••••••' + key.slice(-4);
    el.className = 'ay-api-status has-key';
    el.innerHTML = `✅ Aktif — <span style="font-family:'JetBrains Mono',monospace;font-weight:400">${masked}</span>`;
  } else {
    el.className = 'ay-api-status no-key';
    el.textContent = '⚠️ API anahtarı tanımlanmamış — Demo mod aktif';
  }
}

function renderApiKeyInput() {
  const input = document.getElementById('api-key-input');
  const key   = localStorage.getItem(DDX_API_KEY);
  if (input && key) input.value = key;
}

function toggleApiKeyVisibility() {
  const input = document.getElementById('api-key-input');
  if (!input) return;
  input.type = input.type === 'password' ? 'text' : 'password';
}

function saveApiKey() {
  const key = document.getElementById('api-key-input')?.value.trim();
  if (!key) { _showToast('API anahtarı boş olamaz.', 'error'); return; }
  if (!key.startsWith('sk-ant-')) {
    _showToast('Geçersiz anahtar. Anthropic anahtarları "sk-ant-" ile başlar.', 'error');
    return;
  }
  localStorage.setItem(DDX_API_KEY, key);
  renderApiStatus();
  _showToast('✅ API anahtarı kaydedildi.', 'success');
}

function clearApiKey() {
  if (!confirm('API anahtarını silmek istediğinize emin misiniz?')) return;
  localStorage.removeItem(DDX_API_KEY);
  const input = document.getElementById('api-key-input');
  if (input) input.value = '';
  renderApiStatus();
  _showToast('API anahtarı silindi. Demo mod aktif.', 'success');
}

/* ═══════════════════════════════════════
   DEPOLAMA BİLGİSİ
═══════════════════════════════════════ */

function renderStorageInfo() {
  const statsEl = document.getElementById('storage-stats');
  const barEl   = document.getElementById('storage-bar');
  if (!statsEl) return;

  const stats = _calcStorageStats();

  // localStorage toplam limiti genellikle ~5–10 MB; 5 MB referans alıyoruz
  const limitBytes = 5 * 1024 * 1024;
  const pct        = Math.min((stats.totalBytes / limitBytes) * 100, 100);

  if (barEl) barEl.style.width = `${pct.toFixed(1)}%`;

  const rows = [
    { label: 'Firma Sayısı',        val: `${stats.firmCount} firma` },
    { label: 'Cevap Setleri',       val: `${stats.answerCount} set` },
    { label: 'Değerlendirme Geçmişi', val: `${stats.historyCount} kayıt` },
    { label: 'Yol Haritaları',      val: `${stats.roadmapCount} harita` },
    { label: 'Dijital Analizler',   val: `${stats.digitalCount} analiz` },
    { label: 'Toplam DDX Verisi',   val: _formatBytes(stats.totalBytes) }
  ];

  statsEl.innerHTML = rows.map(r => `
    <div class="ay-storage-row">
      <span class="ay-storage-label">${r.label}</span>
      <span class="ay-storage-val">${r.val}</span>
    </div>`).join('');
}

function _calcStorageStats() {
  let totalBytes = 0, firmCount = 0, answerCount = 0;
  let historyCount = 0, roadmapCount = 0, digitalCount = 0;

  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k || !k.startsWith('ddx_')) continue;
    const v = localStorage.getItem(k) || '';
    totalBytes += k.length + v.length;

    if (k === 'ddx_companies') {
      try { firmCount = JSON.parse(v).length; } catch {}
    } else if (k.startsWith('ddx_answers_'))          answerCount++;
    else if (k.startsWith('ddx_history_'))             historyCount++;
    else if (k.startsWith('ddx_roadmap_'))             roadmapCount++;
    else if (k.startsWith('ddx_digital_analysis_'))    digitalCount++;
  }

  return { totalBytes, firmCount, answerCount, historyCount, roadmapCount, digitalCount };
}

function _formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/* ═══════════════════════════════════════
   YEDEKLEME META
═══════════════════════════════════════ */

function renderBackupMeta() {
  const el    = document.getElementById('backup-meta');
  if (!el) return;

  const stats   = _calcStorageStats();
  const lastKey = 'ddx_last_backup';
  const lastBackup = localStorage.getItem(lastKey);

  const rows = [
    { label: 'Firma',           val: `${stats.firmCount}` },
    { label: 'Cevap Seti',     val: `${stats.answerCount}` },
    { label: 'Yol Haritası',   val: `${stats.roadmapCount}` },
    { label: 'Dijital Analiz', val: `${stats.digitalCount}` },
    { label: 'Son Yedek',      val: lastBackup ? _formatDateStr(lastBackup) : '—' }
  ];

  el.innerHTML = rows.map(r => `
    <div class="ay-backup-row">
      <span class="ay-backup-label">${r.label}</span>
      <span class="ay-backup-val">${r.val}</span>
    </div>`).join('');
}

/* ═══════════════════════════════════════
   EXPORT (JSON İNDİR)
═══════════════════════════════════════ */

function exportData() {
  const snapshot = { version: 1, exportedAt: new Date().toISOString(), data: {} };

  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    // API anahtarını güvenlik nedeniyle dahil etme
    if (!k || !k.startsWith('ddx_') || k === DDX_API_KEY) continue;
    snapshot.data[k] = localStorage.getItem(k);
  }

  const json     = JSON.stringify(snapshot, null, 2);
  const blob     = new Blob([json], { type: 'application/json' });
  const url      = URL.createObjectURL(blob);
  const a        = document.createElement('a');
  const tarih    = new Date().toISOString().slice(0, 10);
  a.href         = url;
  a.download     = `DDX_Yedek_${tarih}.json`;
  a.click();
  URL.revokeObjectURL(url);

  localStorage.setItem('ddx_last_backup', new Date().toISOString());
  renderBackupMeta();
  _showToast('✅ Veriler başarıyla indirildi.', 'success');
}

/* ═══════════════════════════════════════
   IMPORT (GERİ YÜKLE)
═══════════════════════════════════════ */

let _importPayload = null;

function onImportFileChange(input) {
  const file  = input.files[0];
  const label = document.getElementById('import-file-label');
  const btn   = document.getElementById('import-btn');
  const alert = document.getElementById('import-alert');

  _importPayload = null;
  if (btn) btn.disabled = true;
  _hideAlert(alert);

  if (!file) {
    if (label) { label.textContent = '📁 Dosya seç (.json)'; label.classList.remove('has-file'); }
    return;
  }

  if (label) {
    label.textContent = `📄 ${file.name}`;
    label.classList.add('has-file');
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (!parsed.version || !parsed.data || typeof parsed.data !== 'object') {
        throw new Error('Geçersiz yedek formatı.');
      }
      _importPayload = parsed;
      if (btn) btn.disabled = false;
      _showAlert(alert, `✅ ${Object.keys(parsed.data).length} kayıt okundu. Geri yüklemek için butona tıklayın.`, 'success');
    } catch (err) {
      _showAlert(alert, `❌ ${err.message}`, 'error');
    }
  };
  reader.readAsText(file);
}

function importData() {
  const alert = document.getElementById('import-alert');
  if (!_importPayload) { _showAlert(alert, '❌ Geçerli bir dosya seçin.', 'error'); return; }

  const count = Object.keys(_importPayload.data).length;
  if (!confirm(`${count} kayıt mevcut verilerle birleştirilecek. Devam edilsin mi?`)) return;

  let restored = 0;
  for (const [k, v] of Object.entries(_importPayload.data)) {
    if (k.startsWith('ddx_') && k !== DDX_API_KEY) {
      localStorage.setItem(k, v);
      restored++;
    }
  }

  renderStorageInfo();
  renderBackupMeta();
  _importPayload = null;

  const btn   = document.getElementById('import-btn');
  const label = document.getElementById('import-file-label');
  const input = document.getElementById('import-file');
  if (btn)   btn.disabled = true;
  if (label) { label.textContent = '📁 Dosya seç (.json)'; label.classList.remove('has-file'); }
  if (input) input.value = '';

  _showAlert(alert, `✅ ${restored} kayıt başarıyla geri yüklendi.`, 'success');
  _showToast('✅ Geri yükleme tamamlandı.', 'success');
}

/* ═══════════════════════════════════════
   VERİLERİ SİL
═══════════════════════════════════════ */

function clearAllData() {
  const stats = _calcStorageStats();
  if (stats.firmCount === 0 && stats.answerCount === 0) {
    _showToast('Silinecek veri bulunamadı.', 'error');
    return;
  }

  const confirm1 = confirm(
    `Bu işlem ${stats.firmCount} firmanın tüm verilerini (cevaplar, yol haritaları, analizler) kalıcı olarak siler.\n\nDevam etmek istiyor musunuz?`
  );
  if (!confirm1) return;

  const confirm2 = confirm('Son onay: Bu işlem GERİ ALINAMAZ. Emin misiniz?');
  if (!confirm2) return;

  const toRemove = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith('ddx_') && k !== DDX_API_KEY) toRemove.push(k);
  }
  toRemove.forEach(k => localStorage.removeItem(k));

  renderStorageInfo();
  renderBackupMeta();
  _showToast('🗑 Tüm firma verileri silindi.', 'success');
}

/* ═══════════════════════════════════════
   YARDIMCILAR
═══════════════════════════════════════ */

function _showToast(msg, type) {
  const existing = document.getElementById('ay-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'ay-toast';
  toast.textContent = msg;
  Object.assign(toast.style, {
    position: 'fixed',
    bottom: '28px',
    right: '28px',
    zIndex: '9999',
    padding: '12px 20px',
    borderRadius: '12px',
    fontSize: '0.84rem',
    fontWeight: '600',
    fontFamily: 'inherit',
    border: '1px solid',
    boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
    animation: 'ay-toast-in 0.2s ease',
    background: type === 'success' ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.12)',
    color:      type === 'success' ? '#22c55e'               : '#ef4444',
    borderColor:type === 'success' ? 'rgba(34,197,94,0.3)'  : 'rgba(239,68,68,0.3)'
  });

  document.body.appendChild(toast);
  setTimeout(() => { if (toast.parentNode) toast.remove(); }, 3500);
}

function _showAlert(el, msg, type) {
  if (!el) return;
  el.textContent = msg;
  el.className   = `ay-alert ay-alert--${type}`;
}

function _hideAlert(el) {
  if (!el) return;
  el.className = 'ay-alert hidden';
  el.textContent = '';
}

function _formatDateStr(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('tr-TR', { day:'2-digit', month:'2-digit', year:'numeric' })
         + ' ' + d.toLocaleTimeString('tr-TR', { hour:'2-digit', minute:'2-digit' });
  } catch { return iso; }
}

/* ─── TOAST ANİMASYON ─── */
const _toastStyle = document.createElement('style');
_toastStyle.textContent = '@keyframes ay-toast-in { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }';
document.head.appendChild(_toastStyle);

/* ─── BAŞLAT ─── */
document.addEventListener('DOMContentLoaded', initAyarlar);
