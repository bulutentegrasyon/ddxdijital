/**
 * firma.js — Firma Ekleme Formu İş Mantığı
 * ==========================================
 * Sektör dropdown'ını doldurur, form doğrulama yapar,
 * yeni firmayı localStorage'a kaydeder ve dashboard'a yönlendirir.
 *
 * Bağımlılıklar: data.js, utils.js, app.js
 */

'use strict';

/* ═══════════════════════════════════════
   SEKTÖR DROPDOWN DOLDURMA
═══════════════════════════════════════ */

/**
 * Sektör select'ini doldurur.
 */
function populateSectors() {
  const select = $id('inp-sector');
  if (!select) return;

  SECTORS.forEach(s => {
    const opt = document.createElement('option');
    opt.value       = s.label;
    opt.textContent = `${s.label} (${s.nace})`;
    opt.dataset.nace = s.nace;
    select.appendChild(opt);
  });

  // Sektör seçilince NACE otomatik dolar
  select.addEventListener('change', () => {
    const chosen = select.selectedOptions[0];
    const naceInput = $id('inp-nace');
    if (naceInput) {
      naceInput.value = chosen?.dataset.nace || '';
    }
  });
}

/* ═══════════════════════════════════════
   FORM DOĞRULAMA
═══════════════════════════════════════ */

/**
 * Zorunlu alanları kontrol eder.
 * @returns {{ valid: boolean, message: string }}
 */
function validateForm() {
  const name    = $id('inp-name')?.value.trim();
  const sector  = $id('inp-sector')?.value;
  const city    = $id('inp-city')?.value.trim();
  const emp     = $id('inp-employees')?.value;
  const contact = $id('inp-contact-person')?.value.trim();

  if (!name)    return { valid: false, message: 'Firma adı zorunludur.' };
  if (!sector)  return { valid: false, message: 'Lütfen bir sektör seçin.' };
  if (!city)    return { valid: false, message: 'İl adı zorunludur.' };
  if (!emp || isNaN(emp) || Number(emp) < 1)
    return { valid: false, message: 'Geçerli bir çalışan sayısı girin.' };
  if (!contact) return { valid: false, message: 'Yetkili adı zorunludur.' };

  return { valid: true, message: '' };
}

/* ═══════════════════════════════════════
   UYARI MESAJI
═══════════════════════════════════════ */

/**
 * Form üstünde uyarı/başarı mesajı gösterir.
 * @param {string} message
 * @param {'error'|'success'} type
 */
function showAlert(message, type = 'error') {
  const alert = $id('form-alert');
  if (!alert) return;

  alert.textContent = message;
  alert.classList.remove('hidden');

  if (type === 'error') {
    alert.style.background   = 'rgba(239,68,68,0.12)';
    alert.style.color        = '#ef4444';
    alert.style.border       = '1px solid rgba(239,68,68,0.3)';
  } else {
    alert.style.background   = 'rgba(34,197,94,0.12)';
    alert.style.color        = '#22c55e';
    alert.style.border       = '1px solid rgba(34,197,94,0.3)';
  }

  // 4 saniye sonra gizle
  setTimeout(() => alert.classList.add('hidden'), 4000);
}

/* ═══════════════════════════════════════
   FORM GÖNDERME
═══════════════════════════════════════ */

/**
 * Formu işler ve yeni firmayı kaydeder.
 * @param {Event} e
 */
function handleFormSubmit(e) {
  e.preventDefault();

  // Doğrulama
  const { valid, message } = validateForm();
  if (!valid) {
    showAlert(message, 'error');
    return;
  }

  // Veri topla
  const yilVal = $id('inp-kurulus-yili')?.value;

  const firmData = {
    name:          $id('inp-name').value.trim(),
    sector:        $id('inp-sector').value,
    nace:          $id('inp-nace').value.trim() || '—',
    city:          $id('inp-city').value.trim(),
    district:      $id('inp-district')?.value.trim() || '',
    employees:     Number($id('inp-employees').value),
    revenue:       $id('inp-revenue')?.value.trim() || '—',
    contactPerson: $id('inp-contact-person').value.trim(),
    contactTitle:  $id('inp-contact-title')?.value.trim() || '',
    contactPhone:  $id('inp-contact-phone')?.value.trim() || '',
    contactEmail:  $id('inp-contact-email')?.value.trim() || '',
    consultant:    $id('inp-consultant')?.value.trim() || '',
    // Hibe & Destek uygunluk alanları
    kobiolcegi:   $id('inp-kobi-olcegi')?.value  || '',
    kurulisYili:  yilVal ? Number(yilVal) : null,
    mukellefTuru: $id('inp-mukellef-turu')?.value || '',
    ihracat:      $id('inp-ihracat')?.checked     || false,
    argeDept:     $id('inp-arge-dept')?.checked   || false,
    osb:          $id('inp-osb')?.checked         || false
  };

  // Kaydet
  const newFirm = addCompany(firmData);

  // Başarı mesajı
  showAlert(`✅ "${firmData.name}" başarıyla eklendi! Yönlendiriliyor...`, 'success');

  // Kaydet butonu devre dışı
  const saveBtn = $id('btn-save');
  if (saveBtn) {
    saveBtn.disabled    = true;
    saveBtn.textContent = '⏳ Kaydediliyor...';
  }

  // 1.2 saniye sonra firma detay sayfasına git
  setTimeout(() => { window.location.href = `firma-detay.html?firma=${newFirm.id}`; }, 1200);
}

/* ═══════════════════════════════════════
   BAŞLATMA
═══════════════════════════════════════ */

/* ═══════════════════════════════════════
   HİBE PROFİL ÖNİZLEME
═══════════════════════════════════════ */

function _renderHibePreview() {
  const el = $id('hibe-preview');
  if (!el) return;

  const olcekLabels    = { mikro: 'Mikro KOBİ', kucuk: 'Küçük KOBİ', orta: 'Orta KOBİ', buyuk: 'Büyük İşletme' };
  const mukellefLabels = { limited: 'Ltd. Şti.', anonim: 'A.Ş.', sahis: 'Şahıs', kooperatif: 'Kooperatif', diger: 'Diğer' };

  const olcek    = $id('inp-kobi-olcegi')?.value;
  const yil      = $id('inp-kurulus-yili')?.value;
  const mukellef = $id('inp-mukellef-turu')?.value;
  const ihracat  = $id('inp-ihracat')?.checked;
  const arge     = $id('inp-arge-dept')?.checked;
  const osb      = $id('inp-osb')?.checked;

  const chips = [
    olcek    ? `<span class="hibe-chip hibe-chip--blue">📊 ${olcekLabels[olcek] || olcek}</span>` : '',
    yil      ? `<span class="hibe-chip">🗓️ ${yil} · ${new Date().getFullYear() - Number(yil)} yıl</span>` : '',
    mukellef ? `<span class="hibe-chip">📋 ${mukellefLabels[mukellef] || mukellef}</span>` : '',
    ihracat  ? `<span class="hibe-chip hibe-chip--green">🌍 İhracatçı</span>` : '',
    arge     ? `<span class="hibe-chip hibe-chip--purple">🔬 Ar-Ge</span>` : '',
    osb      ? `<span class="hibe-chip hibe-chip--amber">🏭 OSB</span>` : ''
  ].filter(Boolean);

  if (!chips.length) { el.classList.add('hidden'); return; }

  el.innerHTML = `<span class="hibe-preview-label">🏛️ Hibe Profili</span>${chips.join('')}`;
  el.classList.remove('hidden');
}

/* ═══════════════════════════════════════
   KOBİ ÖLÇEĞİ OTO-ÖNERİ
═══════════════════════════════════════ */

function _updateKobiHint(emp) {
  const hint   = $id('kobi-auto-hint');
  const select = $id('inp-kobi-olcegi');
  if (!hint) return;

  const e = Number(emp);
  if (!e || isNaN(e) || e < 1) { hint.classList.add('hidden'); return; }

  const suggested = e < 10 ? 'mikro' : e < 50 ? 'kucuk' : e < 250 ? 'orta' : 'buyuk';
  const labels    = { mikro: 'Mikro (<10)', kucuk: 'Küçük (10–49)', orta: 'Orta (50–249)', buyuk: 'Büyük (≥250)' };

  if (select?.value === suggested) { hint.classList.add('hidden'); return; }

  hint.textContent        = `💡 ${labels[suggested]} olarak ayarla`;
  hint.dataset.suggestion = suggested;
  hint.classList.remove('hidden');
}

function applyKobiHint() {
  const hint   = $id('kobi-auto-hint');
  const select = $id('inp-kobi-olcegi');
  if (!hint || !select) return;

  const suggestion = hint.dataset.suggestion;
  if (suggestion) select.value = suggestion;
  hint.classList.add('hidden');
}

/* ═══════════════════════════════════════
   BAŞLATMA
═══════════════════════════════════════ */

/**
 * Forma ekleme sayfasını başlatır.
 */
function initFirmaEkle() {
  populateSectors();

  const form = $id('firm-form');
  if (form) {
    form.addEventListener('submit', handleFormSubmit);
  }

  $id('inp-employees')?.addEventListener('input', () => {
    _updateKobiHint(Number($id('inp-employees').value));
  });

  $id('inp-kobi-olcegi')?.addEventListener('change', () => {
    $id('kobi-auto-hint')?.classList.add('hidden');
  });

  // Hibe alanları değişince önizlemeyi güncelle
  ['inp-kobi-olcegi', 'inp-kurulus-yili', 'inp-mukellef-turu'].forEach(id => {
    $id(id)?.addEventListener('change', _renderHibePreview);
    $id(id)?.addEventListener('input',  _renderHibePreview);
  });
  ['inp-ihracat', 'inp-arge-dept', 'inp-osb'].forEach(id => {
    $id(id)?.addEventListener('change', _renderHibePreview);
  });
}

/* DOMContentLoaded'da çalıştır */
document.addEventListener('DOMContentLoaded', initFirmaEkle);
