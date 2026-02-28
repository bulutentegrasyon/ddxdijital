/**
 * dijital-gereksinim.js — Dijital Gereksinim & Teknoloji Analizi Modülü
 * =======================================================================
 * İki modlu çalışır:
 *   DEMO MODE : API key yoksa hazır DEMO_DATA gösterir
 *   API  MODE : Anthropic Claude API'ya gerçek çağrı yapar, sonucu cache'ler
 *
 * localStorage anahtarları:
 *   ddx_anthropic_api_key           → API anahtarı (yolharitasi ile ortak)
 *   ddx_digital_analysis_{firmaId}  → Üretilen analiz cache'i
 *   ddx_digital_form_{firmaId}      → Form girdi cache'i
 *
 * Bağımlılıklar: data.js, utils.js, app.js
 */

'use strict';

/* ─── DURUM ─── */
let dgFirmaId = null;
let dgCompany = null;
let dgAnswers = {};
let dgScores  = {};

/* ═══════════════════════════════════════
   DEMO VERİSİ
═══════════════════════════════════════ */
const DG_DEMO = {
  olgunlukAnalizi: "Firma, D3A değerlendirmesine göre dijital dönüşüm yolculuğunun başlangıç-gelişen aşamasındadır. Üretim ve organizasyonel süreçlerde temel dijitalleşme adımları atılmış olup müşteri yönetimi en güçlü boyut olarak öne çıkmaktadır. Tedarik zinciri ve ürün geliştirme boyutları ise sektör ortalamasının altında kalmakta ve acil teknoloji yatırımı gerektirmektedir. Belirlenen bütçe ve öncelikler doğrultusunda 24 aylık kademeli bir dönüşüm planı önerilmektedir.",
  dijitalKonum: {
    guclular: [
      "E-fatura ve muhasebe süreçleri kısmen dijitalleştirilmiş",
      "Online satış ve müşteri iletişim kanalları mevcut",
      "Temel stok kayıt sistemi aktif"
    ],
    eksikler: [
      "Entegre ERP sistemi yok — süreçler birbirinden kopuk",
      "Üretim takibi ve OEE ölçümü yapılmıyor",
      "Tedarik zincirinde izlenebilirlik ve dijital satın alma yok",
      "Veri analitiği ve raporlama altyapısı yetersiz"
    ],
    firsatlar: [
      "KOSGEB DDX desteğiyle 300.000 TL hibe imkânı",
      "Sektörde erken dijitalleşenler rekabet avantajı kazanıyor",
      "Bulut tabanlı çözümlerle düşük başlangıç maliyeti mümkün",
      "Yapay zeka araçları KOBİ'lere uygun hale geldi"
    ]
  },
  teknolojiler: [
    {
      kategori: "ERP",
      onerilenUrun: "Logo Tiger 3 / Netsis 3 / Mikro ERP",
      aciklama: "Üretim, muhasebe, stok ve satın alma süreçlerini tek platformda birleştiren temel dijital omurga. Firmanın büyüklüğü ve sektörüne uygun yerli ERP çözümleri tercih edilmeli.",
      oncelik: "acil",
      oncelikLabel: "Acil",
      sira: 1,
      maliyetAraligi: "150.000 — 450.000 TL",
      uygulama: "6-12 ay",
      roi: "18-24 ay içinde maliyet geri dönüşü",
      destekProgrami: "KOSGEB DDX Dijital Dönüşüm Desteği"
    },
    {
      kategori: "CRM",
      onerilenUrun: "HubSpot CRM / Bitrix24 / Salesforce Essentials",
      aciklama: "Müşteri bilgileri, sipariş geçmişi ve satış süreçlerini tek noktadan yönetmeyi sağlar. Ücretsiz başlangıç seçenekleriyle düşük riskli geçiş imkânı sunar.",
      oncelik: "acil",
      oncelikLabel: "Acil",
      sira: 2,
      maliyetAraligi: "0 — 60.000 TL/yıl",
      uygulama: "1-3 ay",
      roi: "6-12 ay içinde artan satış dönüşüm oranı",
      destekProgrami: "KOSGEB Genel Destek"
    },
    {
      kategori: "Üretim / MES",
      onerilenUrun: "QDMS / Canias ERP Üretim / OEE Yazılımları",
      aciklama: "Üretim çizelgeleme, OEE ölçümü, fire takibi ve makine duruş analizi. Üretim verimliliğini doğrudan artıran en yüksek ROI'ye sahip yatırım.",
      oncelik: "onemli",
      oncelikLabel: "Önemli",
      sira: 3,
      maliyetAraligi: "80.000 — 250.000 TL",
      uygulama: "3-9 ay",
      roi: "12-18 ay içinde %15-25 verimlilik artışı",
      destekProgrami: "KOSGEB Teknoloji Desteği"
    },
    {
      kategori: "BI / Analitik",
      onerilenUrun: "Power BI / Tableau / Google Looker Studio",
      aciklama: "ERP ve üretim verilerinden otomatik dashboard ve raporlar üretir. Yönetimin anlık karar vermesini sağlar. Ücretsiz başlangıç seçenekleri mevcut.",
      oncelik: "onemli",
      oncelikLabel: "Önemli",
      sira: 4,
      maliyetAraligi: "0 — 30.000 TL/yıl",
      uygulama: "ERP sonrası 2-3 ay",
      roi: "Anlık karar kalitesi iyileşmesi",
      destekProgrami: null
    },
    {
      kategori: "Barkod / WMS",
      onerilenUrun: "Zebra / Honeywell Terminal + ERP WMS Modülü",
      aciklama: "Depo yönetimi, hammadde ve mamul takibi için barkod altyapısı. Stok kayıplarını önler, sayım süresini %70 azaltır.",
      oncelik: "onemli",
      oncelikLabel: "Önemli",
      sira: 5,
      maliyetAraligi: "20.000 — 80.000 TL",
      uygulama: "2-6 ay",
      roi: "12 ay içinde stok kayıpları azalır",
      destekProgrami: "KOSGEB DDX Desteği"
    },
    {
      kategori: "E-Ticaret / B2B Portal",
      onerilenUrun: "Ticimax / Faprika / İkas / Opencart",
      aciklama: "Mevcut müşteriler için self-servis sipariş portalı ve yeni müşteri kanalı. KOBİ'lere uygun yerli platformlar tercih edilmeli.",
      oncelik: "planla",
      oncelikLabel: "Planla",
      sira: 6,
      maliyetAraligi: "15.000 — 80.000 TL",
      uygulama: "6-12 ay",
      roi: "Yeni satış kanalı açılır",
      destekProgrami: "KOSGEB E-Ticaret Desteği"
    }
  ],
  uygulamaTakvimi: {
    faz1: {
      sure: "0 — 3 ay",
      baslik: "Hızlı Kazanımlar",
      adimlar: [
        "KOSGEB DDX hibe başvurusu yapılır",
        "CRM sistemi seçilip kurulur (ücretsiz ile başlanabilir)",
        "E-fatura entegrasyonu tamamlanır",
        "Dijital dönüşüm proje ekibi ve yöneticisi atanır"
      ]
    },
    faz2: {
      sure: "3 — 6 ay",
      baslik: "Temel Altyapı",
      adimlar: [
        "ERP yazılımı seçimi ve lisans anlaşması",
        "Barkod sistemi kurulumu ve stok sayımı",
        "ERP temel modülleri (muhasebe, stok) devreye alınır",
        "Personel eğitimleri başlar"
      ]
    },
    faz3: {
      sure: "6 — 12 ay",
      baslik: "Entegrasyon",
      adimlar: [
        "ERP üretim ve satın alma modülleri devreye alınır",
        "CRM–ERP entegrasyonu kurulur",
        "Power BI dashboard'ları hazırlanır",
        "MES pilot uygulama başlatılır"
      ]
    },
    faz4: {
      sure: "12 — 24 ay",
      baslik: "İleri Dönüşüm",
      adimlar: [
        "MES tam entegrasyon ve OEE ölçümü",
        "E-ticaret / B2B portal lansman",
        "Yapay zeka destekli talep tahmini",
        "Dijital dönüşüm olgunluk yeniden değerlendirmesi"
      ]
    }
  },
  butce: {
    toplamTahmin: "300.000 — 900.000 TL",
    roiSuresi: "18-30 ay",
    kalemler: [
      { kalem: "ERP Yazılımı & Uygulama", tutar: "150.000 — 450.000 TL", acil: true },
      { kalem: "MES / Üretim Takibi", tutar: "80.000 — 250.000 TL", acil: false },
      { kalem: "Barkod & WMS Altyapısı", tutar: "20.000 — 80.000 TL", acil: false },
      { kalem: "CRM Sistemi", tutar: "0 — 60.000 TL/yıl", acil: true },
      { kalem: "BI / Analitik Araçlar", tutar: "0 — 30.000 TL/yıl", acil: false },
      { kalem: "E-Ticaret Platformu", tutar: "15.000 — 80.000 TL", acil: false },
      { kalem: "Eğitim & Danışmanlık", tutar: "30.000 — 80.000 TL", acil: false }
    ],
    destekProgramlari: [
      "KOSGEB DDX Dijital Dönüşüm Desteği — 300.000 TL hibe (başvuru: kosgeb.gov.tr)",
      "KOSGEB Genel Destek Programı — ERP & yazılım alımı için",
      "Sanayi Bakanlığı Teknoyatırım — Yazılım yatırımları için",
      "TÜBİTAK 1507 KOBİ Ar-Ge — Yeni ürün geliştirme sistemleri",
      "Kalkınma Ajansları Mali Destek — Bölgesel teknoloji yatırımları"
    ]
  }
};

/* ═══════════════════════════════════════
   CLAUDE API ÇAĞRISI
═══════════════════════════════════════ */

async function dgCallAPI(formData) {
  const apiKey = localStorage.getItem('ddx_anthropic_api_key');
  if (!apiKey) return null;

  const systemPrompt = `Sen DDX dijital dönüşüm uzman danışmanısın. Türkiye KOBİ'leri için teknoloji yatırım analizi yapıyorsun. Tüm çıktı Türkçe. Sadece JSON döndür, backtick kullanma, doğrudan { ile başla.

JSON yapısı:
{
  "olgunlukAnalizi": "string",
  "dijitalKonum": {
    "guclular": ["string"],
    "eksikler": ["string"],
    "firsatlar": ["string"]
  },
  "teknolojiler": [{
    "kategori": "string",
    "onerilenUrun": "string (somut ürün isimleri)",
    "aciklama": "string",
    "oncelik": "acil|onemli|planla",
    "oncelikLabel": "Acil|Önemli|Planla",
    "sira": number,
    "maliyetAraligi": "string (TL cinsinden)",
    "uygulama": "string (süre)",
    "roi": "string",
    "destekProgrami": "string|null"
  }],
  "uygulamaTakvimi": {
    "faz1": { "sure": "0-3 ay", "baslik": "string", "adimlar": ["string"] },
    "faz2": { "sure": "3-6 ay", "baslik": "string", "adimlar": ["string"] },
    "faz3": { "sure": "6-12 ay", "baslik": "string", "adimlar": ["string"] },
    "faz4": { "sure": "12+ ay", "baslik": "string", "adimlar": ["string"] }
  },
  "butce": {
    "toplamTahmin": "string (TL aralığı)",
    "roiSuresi": "string",
    "kalemler": [{ "kalem": "string", "tutar": "string", "acil": boolean }],
    "destekProgramlari": ["string (program adı + tutar + başvuru notu)"]
  }
}`;

  const dimScores = DIMENSIONS.map(d => `${d.label}: ${dgScores[d.key]?.toFixed(2) || '0.00'}`).join('\n');

  const userPrompt = `FİRMA: ${dgCompany.name}
SEKTÖR: ${dgCompany.sector}
ŞEHİR: ${dgCompany.city} / ${dgCompany.district || ''}
ÇALIŞAN SAYISI: ${dgCompany.employees}
CİRO: ${dgCompany.revenue || 'Belirtilmemiş'}

D3A PUANLARI:
${dimScores}
GENEL PUAN: ${dgScores.overall?.toFixed(2) || '0.00'} / 4.0

MEVCUT SİSTEMLER: ${formData.systems.length ? formData.systems.join(', ') : 'Hiçbiri'}
YATIRIM BÜTÇESİ (12 ay): ${formData.budget || 'Belirtilmemiş'}
ÖNCELİKLİ SÜREÇLER: ${formData.priorities.length ? formData.priorities.join(', ') : 'Belirtilmemiş'}
DÖNÜŞÜM TAKVİMİ: ${formData.timeline} ay
EK NOTLAR: ${formData.notes || 'Yok'}

Bu firmanın D3A puanları, mevcut altyapısı ve bütçesi dikkate alınarak somut teknoloji önerileri ve uygulama takvimi oluştur. Teknolojilerde mutlaka Türkiye pazarında kullanılan ürünlerin isimlerini ver. Maliyetler gerçekçi TL değerleri olsun.`;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }]
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(`API Hatası ${response.status}: ${err.error?.message || 'Bilinmeyen hata'}`);
  }

  const data = await response.json();
  const raw  = data.content[0].text;
  const clean = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  return JSON.parse(clean);
}

/* ═══════════════════════════════════════
   ANA AKIŞ
═══════════════════════════════════════ */

async function dgGenerate() {
  const formData = dgReadForm();
  if (!formData) return;

  const apiKey   = localStorage.getItem('ddx_anthropic_api_key');
  const isDemo   = !apiKey;
  const cacheKey = `ddx_digital_analysis_${dgFirmaId}`;

  // Cache kontrolü (sadece API modunda)
  if (!isDemo) {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      try {
        dgRender(JSON.parse(cached), false);
        return;
      } catch { /* boşver */ }
    }
  }

  // Form verilerini kaydet
  localStorage.setItem(`ddx_digital_form_${dgFirmaId}`, JSON.stringify(formData));

  // Loading başlat
  dgid('form-section').classList.add('hidden');
  dgid('loading-section').classList.remove('hidden');

  if (isDemo) {
    dgid('loading-msg').textContent = '🤖 Demo veriler yükleniyor...';
  }

  try {
    let data;
    if (isDemo) {
      await new Promise(r => setTimeout(r, 3000));
      data = DG_DEMO;
    } else {
      data = await dgCallAPI(formData);
      if (!data) throw new Error('API yanıtı alınamadı.');
      localStorage.setItem(cacheKey, JSON.stringify(data));
    }
    dgRender(data, isDemo);
  } catch (err) {
    dgid('loading-section').classList.add('hidden');
    dgid('form-section').classList.remove('hidden');
    const errEl = dgid('form-error');
    if (errEl) {
      errEl.textContent = `⚠️ ${err.message}`;
      errEl.classList.remove('hidden');
      setTimeout(() => errEl.classList.add('hidden'), 8000);
    }
  }
}

function dgReanalyze() {
  localStorage.removeItem(`ddx_digital_analysis_${dgFirmaId}`);
  dgid('analysis-results').classList.remove('visible');
  dgid('form-section').classList.remove('hidden');
  dgid('btn-reanalyze').classList.add('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ─── FORM OKUMA ─── */
function dgReadForm() {
  const budgetBtn = document.querySelector('#sel-budget .dg-budget-opt--active');
  const budget = budgetBtn?.dataset.value || '';
  if (!budget) {
    const errEl = dgid('form-error');
    if (errEl) { errEl.textContent = '⚠️ Lütfen yatırım bütçesini seçin.'; errEl.classList.remove('hidden'); }
    return null;
  }

  const tlBtn  = document.querySelector('#sel-timeline .dg-tl-opt--active');
  return {
    systems:    [...document.querySelectorAll('#chk-systems input:checked')].map(c => c.value),
    budget,
    timeline:   tlBtn?.dataset.value || '24',
    priorities: [...document.querySelectorAll('#chk-priorities input:checked')].map(c => c.value),
    notes:      dgid('txt-notes')?.value.trim() || ''
  };
}

/* ─── FORM RESTORE (cache'den) ─── */
function dgRestoreForm() {
  const saved = localStorage.getItem(`ddx_digital_form_${dgFirmaId}`);
  if (!saved) return;
  try {
    const fd = JSON.parse(saved);

    if (fd.budget) {
      document.querySelectorAll('#sel-budget .dg-budget-opt').forEach(b => b.classList.remove('dg-budget-opt--active'));
      const btn = document.querySelector(`#sel-budget [data-value="${fd.budget}"]`);
      if (btn) btn.classList.add('dg-budget-opt--active');
    }

    if (fd.timeline) {
      document.querySelectorAll('#sel-timeline .dg-tl-opt').forEach(b => b.classList.remove('dg-tl-opt--active'));
      const btn = document.querySelector(`#sel-timeline [data-value="${fd.timeline}"]`);
      if (btn) btn.classList.add('dg-tl-opt--active');
    }

    if (fd.notes) {
      const ta = dgid('txt-notes');
      if (ta) ta.value = fd.notes;
    }

    (fd.systems || []).forEach(v => {
      const inp = document.querySelector(`#chk-systems input[value="${v}"]`);
      if (inp) inp.checked = true;
    });

    (fd.priorities || []).forEach(v => {
      const inp = document.querySelector(`#chk-priorities input[value="${v}"]`);
      if (inp) inp.checked = true;
    });
  } catch { /* ignore */ }
}

/* ─── BUTON CLICK HANDLER'LARI ─── */
function dgInitFormButtons() {
  // Bütçe kartları
  document.querySelectorAll('#sel-budget .dg-budget-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#sel-budget .dg-budget-opt').forEach(b => b.classList.remove('dg-budget-opt--active'));
      btn.classList.add('dg-budget-opt--active');
      dgid('form-error')?.classList.add('hidden');
    });
  });

  // Takvim pilleri
  document.querySelectorAll('#sel-timeline .dg-tl-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#sel-timeline .dg-tl-opt').forEach(b => b.classList.remove('dg-tl-opt--active'));
      btn.classList.add('dg-tl-opt--active');
    });
  });
}

/* ═══════════════════════════════════════
   RENDER
═══════════════════════════════════════ */

function dgRender(data, isDemo) {
  dgid('loading-section').classList.add('hidden');
  dgid('form-section').classList.add('hidden');

  if (isDemo) dgid('demo-banner').classList.remove('hidden');
  dgid('btn-reanalyze').classList.remove('hidden');

  dgRenderKonum(data);
  dgRenderTeknolojiler(data);
  dgRenderTakvim(data);
  dgRenderButce(data);

  dgid('analysis-results').classList.add('visible');

  setTimeout(() => {
    dgid('analysis-results').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
}

function dgRenderKonum(data) {
  const k = data.dijitalKonum || {};
  dgid('konum-summary').textContent = data.olgunlukAnalizi || '';

  dgid('konum-guclu').innerHTML = (k.guclular || []).map(t =>
    `<div class="dg-konum-item">${_escDg(t)}</div>`
  ).join('') || '<div class="dg-konum-item">—</div>';

  dgid('konum-eksik').innerHTML = (k.eksikler || []).map(t =>
    `<div class="dg-konum-item">${_escDg(t)}</div>`
  ).join('') || '<div class="dg-konum-item">—</div>';

  dgid('konum-firsat').innerHTML = (k.firsatlar || []).map(t =>
    `<div class="dg-konum-item">${_escDg(t)}</div>`
  ).join('') || '<div class="dg-konum-item">—</div>';
}

function dgRenderTeknolojiler(data) {
  const container = dgid('tech-table');
  if (!container) return;

  const sorted = [...(data.teknolojiler || [])].sort((a, b) => (a.sira || 99) - (b.sira || 99));

  container.innerHTML = sorted.map(t => {
    const cls = t.oncelik === 'acil' ? 'dg-tech-card--acil'
              : t.oncelik === 'onemli' ? 'dg-tech-card--onemli'
              : 'dg-tech-card--planla';

    const badgeCls = t.oncelik === 'acil' ? 'dg-badge--acil'
                   : t.oncelik === 'onemli' ? 'dg-badge--onemli'
                   : 'dg-badge--planla';

    const destekHtml = t.destekProgrami
      ? `<span class="dg-tech-meta-tag dg-tag-destek">🏛️ ${_escDg(t.destekProgrami)}</span>`
      : '';

    return `
      <div class="dg-tech-card ${cls}">
        <div class="dg-tech-priority-num">${t.sira || '?'}</div>
        <div class="dg-tech-body">
          <div class="dg-tech-header">
            <span class="dg-tech-kategori">${_escDg(t.kategori)}</span>
            <span class="dg-badge ${badgeCls}">${_escDg(t.oncelikLabel || t.oncelik)}</span>
          </div>
          <div class="dg-tech-urun">${_escDg(t.onerilenUrun)}</div>
          <div class="dg-tech-aciklama">${_escDg(t.aciklama)}</div>
          <div class="dg-tech-meta">
            ${t.maliyetAraligi ? `<span class="dg-tech-meta-tag dg-tag-maliyet">💰 ${_escDg(t.maliyetAraligi)}</span>` : ''}
            ${t.uygulama       ? `<span class="dg-tech-meta-tag dg-tag-sure">⏱ ${_escDg(t.uygulama)}</span>` : ''}
            ${t.roi            ? `<span class="dg-tech-meta-tag dg-tag-roi">📈 ${_escDg(t.roi)}</span>` : ''}
            ${destekHtml}
          </div>
        </div>
      </div>`;
  }).join('');
}

function dgRenderTakvim(data) {
  const tv = data.uygulamaTakvimi || {};
  ['faz1', 'faz2', 'faz3', 'faz4'].forEach(faz => {
    const el = dgid(`tl-${faz}`);
    if (!el) return;
    el.innerHTML = ((tv[faz]?.adimlar) || []).map(s =>
      `<div class="dg-tl-item">${_escDg(s)}</div>`
    ).join('') || '<div class="dg-tl-item text-muted">—</div>';
  });
}

function dgRenderButce(data) {
  const b = data.butce || {};

  const summaryEl = dgid('budget-summary');
  if (summaryEl) {
    summaryEl.innerHTML = `
      <div class="dg-budget-total">${_escDg(b.toplamTahmin || '—')}</div>
      <div class="dg-budget-total-label">Tahmini Toplam Yatırım${b.roiSuresi ? ` &bull; ROI: ${_escDg(b.roiSuresi)}` : ''}</div>`;
  }

  const kalemlEl = dgid('budget-kalemler');
  if (kalemlEl) {
    kalemlEl.innerHTML = (b.kalemler || []).map(k => `
      <div class="dg-budget-row ${k.acil ? 'dg-budget-row--acil' : ''}">
        <div class="dg-budget-kalem">${k.acil ? '🔴 ' : ''}${_escDg(k.kalem)}</div>
        <div class="dg-budget-tutar">${_escDg(k.tutar)}</div>
      </div>`).join('');
  }

  const supportEl = dgid('support-list');
  if (supportEl) {
    supportEl.innerHTML = (b.destekProgramlari || []).map(s =>
      `<div class="dg-support-item">${_escDg(s)}</div>`
    ).join('') || '<div class="dg-support-item">—</div>';
  }
}

/* ═══════════════════════════════════════
   FİRMA ÖZET KARTI
═══════════════════════════════════════ */

function dgRenderFirmCard() {
  const card = dgid('dg-firm-card');
  if (!card) return;

  const c    = dgCompany;
  const icon = c.sector?.includes('Tekstil') ? '🧵'
             : c.sector?.includes('Gıda')    ? '🍎'
             : c.sector?.includes('Metal')   ? '⚙️'
             : c.sector?.includes('Makine')  ? '🔩'
             : c.sector?.includes('Kimya')   ? '🧪'
             : '🏭';

  const chips = [
    c.sector    ? `<span class="dg-firm-chip">🏷️ ${_escDg(c.sector)}</span>` : '',
    c.city      ? `<span class="dg-firm-chip">📍 ${_escDg(c.city)}</span>` : '',
    c.employees ? `<span class="dg-firm-chip">👥 ${c.employees} çalışan</span>` : '',
    c.revenue   ? `<span class="dg-firm-chip">💰 ${_escDg(c.revenue)}</span>` : ''
  ].filter(Boolean).join('');

  const scoreChips = DIMENSIONS.map(dim => {
    const score = dgScores[dim.key] || 0;
    const color = getLevelColor(score);
    return `<span class="dg-dim-chip" style="color:${color};border-color:${color}44;background:${color}15;" title="${dim.label}">${dim.icon} ${fmtScore(score)}</span>`;
  }).join('');

  card.innerHTML = `
    <div class="dg-firm-icon">${icon}</div>
    <div class="dg-firm-info">
      <div class="dg-firm-name">${_escDg(c.name)}</div>
      <div class="dg-firm-meta">${chips}</div>
    </div>
    <div class="dg-firm-scores">${scoreChips}</div>`;
}

/* ═══════════════════════════════════════
   API KEY MODAL
═══════════════════════════════════════ */

function dgOpenApiModal() {
  const modal = dgid('api-modal');
  if (!modal) return;
  modal.classList.remove('hidden');
  const existing = localStorage.getItem('ddx_anthropic_api_key') || '';
  dgid('api-key-input').value = existing;
  dgid('api-key-input').focus();
}

function dgCloseApiModal() {
  dgid('api-modal')?.classList.add('hidden');
}

function dgSaveApiKey() {
  const key = dgid('api-key-input')?.value.trim();
  if (!key) { alert('API anahtarı boş olamaz.'); return; }
  if (!key.startsWith('sk-ant-')) {
    alert('Geçersiz API anahtarı. Anthropic anahtarları "sk-ant-" ile başlar.');
    return;
  }
  localStorage.setItem('ddx_anthropic_api_key', key);
  dgCloseApiModal();
  dgid('demo-banner').classList.add('hidden');
  localStorage.removeItem(`ddx_digital_analysis_${dgFirmaId}`);
  alert('API anahtarı kaydedildi. Analizi yeniden oluşturabilirsiniz.');
}

function dgClearApiKey() {
  localStorage.removeItem('ddx_anthropic_api_key');
  dgCloseApiModal();
  dgid('demo-banner').classList.remove('hidden');
}

/* ═══════════════════════════════════════
   PDF İNDİR
═══════════════════════════════════════ */

function dgDownloadPDF() {
  const el   = dgid('pdf-content');
  const name = dgCompany ? dgCompany.name.replace(/[\s\/\\:*?"<>|]/g, '_') : 'Firma';
  const tarih = todayCompact();
  const filename = `D3A_DijitalAnaliz_${name}_${tarih}.pdf`;

  const btn = document.querySelector('[onclick="dgDownloadPDF()"]');
  const orig = btn?.textContent || '';
  if (btn) { btn.disabled = true; btn.textContent = '⏳ Hazırlanıyor...'; }

  document.body.classList.add('pdf-mode');
  window.scrollTo(0, 0);

  setTimeout(() => {
    html2pdf().set({
      margin: [8, 8, 8, 8],
      filename,
      image: { type: 'jpeg', quality: 0.95 },
      html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: 'css', avoid: '.dg-tech-card, .dg-budget-row' }
    }).from(el).save().then(() => {
      document.body.classList.remove('pdf-mode');
      if (btn) { btn.disabled = false; btn.textContent = orig; }
    });
  }, 400);
}

/* ═══════════════════════════════════════
   YARDIMCILAR
═══════════════════════════════════════ */

function dgid(id) { return document.getElementById(id); }

function _escDg(str) {
  if (typeof str !== 'string') return String(str ?? '');
  return str
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/* ═══════════════════════════════════════
   BAŞLATMA
═══════════════════════════════════════ */

function initDijitalGereksinim() {
  dgFirmaId = getParamInt('firma', null);
  if (!dgFirmaId) { alert('Firma bulunamadı.'); goToDashboard(); return; }

  dgCompany = getCompanyById(dgFirmaId);
  if (!dgCompany) { alert('Firma bulunamadı.'); goToDashboard(); return; }
  if (dgCompany.status !== 'completed') {
    alert('Dijital gereksinim analizi için önce D3A değerlendirmesini tamamlayın.');
    window.location.href = `firma-detay.html?firma=${dgFirmaId}`;
    return;
  }

  dgAnswers = getAnswers(dgFirmaId);
  dgScores  = calculateAllScores(dgAnswers);

  document.title = `Dijital Gereksinim — ${dgCompany.name}`;
  dgid('hdr-firm-name').textContent = dgCompany.name;
  dgid('btn-back').href = `firma-detay.html?firma=${dgFirmaId}`;

  dgRenderFirmCard();
  dgInitFormButtons();
  dgRestoreForm();

  // Demo banner
  const apiKey = localStorage.getItem('ddx_anthropic_api_key');
  if (!apiKey) dgid('demo-banner').classList.remove('hidden');

  // Cache'lenmiş analiz varsa doğrudan göster (sadece API modunda)
  if (apiKey) {
    const cached = localStorage.getItem(`ddx_digital_analysis_${dgFirmaId}`);
    if (cached) {
      try { dgRender(JSON.parse(cached), false); return; } catch { /* ignore */ }
    }
  }
}

document.addEventListener('DOMContentLoaded', initDijitalGereksinim);
