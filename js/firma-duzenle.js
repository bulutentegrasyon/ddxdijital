/**
 * firma-duzenle.js — Firma Düzenleme Formu İş Mantığı
 * =====================================================
 * URL: firma-duzenle.html?firma=3
 * Mevcut firma bilgilerini forma yükler, günceller.
 * Firma silme işlemi de bu sayfadan yapılabilir.
 *
 * Bağımlılıklar: data.js, utils.js, app.js
 */

'use strict';

/* ─── DURUM ─── */
let fdFirmaId  = null;
let fdCompany  = null;
let fdBackUrl  = 'firmalar.html'; // Geri butonunun gideceği URL

/* ═══════════════════════════════════════
   BAŞLATMA
═══════════════════════════════════════ */

function initFirmaDuzenle() {
  fdFirmaId = getParamInt('firma', null);
  if (!fdFirmaId) { goToDashboard(); return; }

  fdCompany = getCompanyById(fdFirmaId);
  if (!fdCompany) { goToDashboard(); return; }

  // Geri URL'i belirle: rapor sayfasından mı geldik?
  const ref = document.referrer;
  if (ref && ref.includes('rapor.html')) {
    fdBackUrl = `rapor.html?firma=${fdFirmaId}`;
  }

  // Header
  document.title = `Düzenle — ${fdCompany.name}`;
  $id('hdr-firm-name').textContent = fdCompany.name;
  $id('btn-back').href = fdBackUrl;
  $id('btn-cancel').onclick = () => { window.location.href = fdBackUrl; };

  // Sektörleri doldur, sonra formu doldur
  populateSectors(() => fillForm(fdCompany));

  // Form submit
  $id('firm-form').addEventListener('submit', handleFormUpdate);

  // Çalışan sayısı değişince KOBİ ölçeği önerisi güncelle
  $id('inp-employees')?.addEventListener('input', () => {
    _updateKobiHint(Number($id('inp-employees').value));
  });

  // KOBİ ölçeği seçilince hint'i gizle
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

/* ═══════════════════════════════════════
   SEKTÖR DROPDOWN
═══════════════════════════════════════ */

/**
 * Sektör select'ini doldurur.
 * @param {Function} [onReady] — Dolduktan sonra çalışacak callback
 */
function populateSectors(onReady) {
  const select = $id('inp-sector');
  if (!select) return;

  SECTORS.forEach(s => {
    const opt = document.createElement('option');
    opt.value        = s.label;
    opt.textContent  = `${s.label} (${s.nace})`;
    opt.dataset.nace = s.nace;
    select.appendChild(opt);
  });

  // Sektör değişince NACE otomatik dolar
  select.addEventListener('change', () => {
    const chosen = select.selectedOptions[0];
    const naceInput = $id('inp-nace');
    if (naceInput) naceInput.value = chosen?.dataset.nace || '';
  });

  if (onReady) onReady();
}

/* ═══════════════════════════════════════
   FORMU DOLDURMA
═══════════════════════════════════════ */

/**
 * Firma verilerini form alanlarına yükler.
 * @param {Object} company
 */
function fillForm(company) {
  setVal('inp-name',           company.name          || '');
  setVal('inp-city',           company.city          || '');
  setVal('inp-district',       company.district      || '');
  setVal('inp-employees',      company.employees     || '');
  setVal('inp-revenue',        company.revenue !== '—' ? (company.revenue || '') : '');
  setVal('inp-contact-person', company.contactPerson || '');
  setVal('inp-contact-title',  company.contactTitle  || '');
  setVal('inp-contact-phone',  company.contactPhone  || '');
  setVal('inp-contact-email',  company.contactEmail  || '');
  setVal('inp-consultant',     company.consultant    || '');

  // Sektör seç
  const select = $id('inp-sector');
  if (select && company.sector) {
    select.value = company.sector;
    // NACE otomatik doldur
    const chosen = select.selectedOptions[0];
    const naceInput = $id('inp-nace');
    if (naceInput) {
      naceInput.value = chosen?.dataset.nace || company.nace || '';
    }
  }

  // Hibe & Destek uygunluk alanları
  setVal('inp-kobi-olcegi',  company.kobiolcegi   || '');
  setVal('inp-kurulus-yili', company.kurulisYili  || '');
  setVal('inp-mukellef-turu', company.mukellefTuru || '');

  const setChk = (id, val) => { const el = $id(id); if (el) el.checked = !!val; };
  setChk('inp-ihracat',  company.ihracat);
  setChk('inp-arge-dept', company.argeDept);
  setChk('inp-osb',       company.osb);

  // KOBİ ölçeği önerisi (çalışan sayısı girilmişse)
  _updateKobiHint(company.employees);

  // Önizleme şeridini güncelle
  _renderHibePreview();
}

/**
 * Input değerini atar.
 * @param {string} id
 * @param {string|number} value
 */
function setVal(id, value) {
  const el = $id(id);
  if (el) el.value = value;
}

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

/**
 * Çalışan sayısına göre KOBİ ölçeği önerisi gösterir/gizler.
 * @param {number} emp - çalışan sayısı
 */
function _updateKobiHint(emp) {
  const hint   = $id('kobi-auto-hint');
  const select = $id('inp-kobi-olcegi');
  if (!hint) return;

  const e = Number(emp);
  if (!e || isNaN(e) || e < 1) { hint.classList.add('hidden'); return; }

  const suggested = e < 10 ? 'mikro' : e < 50 ? 'kucuk' : e < 250 ? 'orta' : 'buyuk';
  const labels    = { mikro: 'Mikro (<10)', kucuk: 'Küçük (10–49)', orta: 'Orta (50–249)', buyuk: 'Büyük (≥250)' };

  // Zaten seçiliyse öneri gereksiz
  if (select?.value === suggested) { hint.classList.add('hidden'); return; }

  hint.textContent        = `💡 ${labels[suggested]} olarak ayarla`;
  hint.dataset.suggestion = suggested;
  hint.classList.remove('hidden');
}

/**
 * KOBİ ölçeği önerisini uygular (HTML onclick hedefi).
 */
function applyKobiHint() {
  const hint   = $id('kobi-auto-hint');
  const select = $id('inp-kobi-olcegi');
  if (!hint || !select) return;

  const suggestion = hint.dataset.suggestion;
  if (suggestion) select.value = suggestion;
  hint.classList.add('hidden');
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
    alert.style.background = 'rgba(239,68,68,0.12)';
    alert.style.color      = '#ef4444';
    alert.style.border     = '1px solid rgba(239,68,68,0.3)';
  } else {
    alert.style.background = 'rgba(34,197,94,0.12)';
    alert.style.color      = '#22c55e';
    alert.style.border     = '1px solid rgba(34,197,94,0.3)';
  }

  setTimeout(() => alert.classList.add('hidden'), 4000);
}

/* ═══════════════════════════════════════
   FORM GÜNCELLEME
═══════════════════════════════════════ */

/**
 * Formu işler ve firma bilgilerini günceller.
 * @param {Event} e
 */
function handleFormUpdate(e) {
  e.preventDefault();

  const { valid, message } = validateForm();
  if (!valid) { showAlert(message, 'error'); return; }

  const empVal   = Number($id('inp-employees').value);
  const yilVal   = $id('inp-kurulus-yili')?.value;

  const updates = {
    name:          $id('inp-name').value.trim(),
    sector:        $id('inp-sector').value,
    nace:          $id('inp-nace').value.trim() || '—',
    city:          $id('inp-city').value.trim(),
    district:      $id('inp-district')?.value.trim() || '',
    employees:     empVal,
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

  updateCompany(fdFirmaId, updates);

  // Header güncelle
  $id('hdr-firm-name').textContent = updates.name;
  document.title = `Düzenle — ${updates.name}`;

  showAlert(`✅ "${updates.name}" güncellendi! Yönlendiriliyor...`, 'success');

  const saveBtn = $id('btn-save');
  if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = '⏳ Kaydediliyor...'; }

  setTimeout(() => { window.location.href = fdBackUrl; }, 1200);
}

/* ═══════════════════════════════════════
   FİRMA SİLME
═══════════════════════════════════════ */

/**
 * Firma silme işlemi için onay alır.
 */
function confirmDeleteFirm() {
  const name = fdCompany?.name || 'bu firma';
  const ok = confirm(
    `"${name}" firması silinecek.\n\n` +
    `Tüm değerlendirme verileri, geçmiş, yol haritası ve aksiyon takibi kalıcı olarak silinir.\n\n` +
    `Bu işlem geri alınamaz. Devam etmek istiyor musunuz?`
  );
  if (!ok) return;

  deleteCompany(fdFirmaId);
  window.location.href = 'firmalar.html';
}

/* ═══════════════════════════════════════
   BAŞLANGIÇ
═══════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', initFirmaDuzenle);
