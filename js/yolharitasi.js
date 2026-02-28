/**
 * yolharitasi.js — Dijital Dönüşüm Yol Haritası Modülü
 * =======================================================
 * İki modlu çalışır:
 *   DEMO MODE  : API key yoksa hazır DEMO_DATA gösterir (3 sn fake loading)
 *   API  MODE  : Anthropic Claude API'ya gerçek çağrı yapar, sonucu cache'ler
 *
 * localStorage anahtarları:
 *   ddx_anthropic_api_key   → API anahtarı
 *   ddx_roadmap_[firmaId]   → Üretilen yol haritası cache'i
 *
 * Bağımlılıklar: data.js, utils.js, app.js, Chart.js
 */

'use strict';

/* ─── DURUM ─── */
let rhFirmaId     = null;
let rhCompany     = null;
let rhAnswers     = {};
let rhScores      = {};
let rhDonut       = null;
let rhCurrentData = null;  // Son render edilen yol haritası verisi

/* ═══════════════════════════════════════
   DEMO VERİSİ (API key yokken gösterilir)
═══════════════════════════════════════ */
const DEMO_DATA = {
  genelDegerlendirme: "Instababy, 20 çalışanlı bir tekstil KOBİ'si olarak dijital dönüşüm yolculuğunun başlangıç aşamasındadır (0.70/4.0). Müşteri yönetimi (1.33) en güçlü boyut olup dijital pazarlama ve sipariş süreçlerinde temel adımlar atılmıştır. Ancak ürün geliştirme (0.30) ve üretim yönetimi (0.40) kritik düzeyde düşük olup acil müdahale gerektirmektedir. Organizasyonel yapıda (0.92) temel süreçler başlatılmış ancak stratejik planlama ve dijitalleşme vizyonu eksiktir.",
  gucluYonler: [
    "Müşteri yönetiminde dijital pazarlama ve online sipariş altyapısı mevcut",
    "Muhasebe ve finansal kayıtlar dijital ortamda (Seviye 2)",
    "Şirket dışından verilere uzaktan erişim sağlanabiliyor",
    "Müşteri projeleri ve sipariş süreçleri kısmen dijitalleştirilmiş"
  ],
  kritikAlanlar: [
    "Yazılı stratejik plan ve dijitalleşme stratejisi yok (Seviye 0)",
    "Ar-Ge/Ür-Ge birimi yok, patent başvurusu yok",
    "Üretim çizelgeleme, OEE ölçümü, makine duruş takibi yapılmıyor",
    "Tedarik zincirinde izlenebilirlik ve risk yönetimi yok",
    "Kalite verileri kayıt altında değil, bakım reaktif"
  ],
  boyutlar: [
    {
      boyutId: "org", boyutAdi: "Organizasyonel Yapı", mevcutPuan: 0.92, hedefPuan: 2.0,
      aksiyonlar: [
        { soruId: "ORG-01", soruMetni: "Yönetim kararları nasıl alınır?", mevcutSeviye: 0,
          kisaVade: { hedefSeviye: 1, aksiyon: "Haftalık yönetim toplantısı başlatın. Üretim, satış ve muhasebe sorumluları belirleyin. Toplantı kararlarını yazılı kayıt altına alın.", sure: "1-3 ay", maliyet: "Düşük", maliyetTL: "0 TL" },
          ortaVade: { hedefSeviye: 2, aksiyon: "Temel KPI'lar belirleyin (üretim adetleri, fire oranı, teslimat süresi). Aylık performans değerlendirmesi yapın.", sure: "6-12 ay", maliyet: "Düşük", maliyetTL: "5.000-15.000 TL", destek: "KOSGEB Genel Destek" }},
        { soruId: "ORG-02", soruMetni: "Yazılı Stratejik Plan var mı?", mevcutSeviye: 0,
          kisaVade: { hedefSeviye: 1, aksiyon: "3 yıllık basit vizyon belgesi hazırlayın. Büyüme hedefleri, ürün hedefleri ve yatırım planını yazılı hale getirin.", sure: "1-2 ay", maliyet: "Düşük", maliyetTL: "0 TL" },
          ortaVade: { hedefSeviye: 2, aksiyon: "SWOT analizi yapın. Stratejik planı departman hedeflerine bölün. 6 aylık gözden geçirme takvimi oluşturun.", sure: "3-6 ay", maliyet: "Düşük", maliyetTL: "10.000-20.000 TL", destek: "KOSGEB Danışmanlık Desteği" }},
        { soruId: "ORG-03", soruMetni: "Dijitalleşme stratejisi var mı?", mevcutSeviye: 0,
          kisaVade: { hedefSeviye: 1, aksiyon: "D3A değerlendirme raporunu temel alarak dijitalleşme önceliklerini listeleyin. En acil 5 dijital ihtiyacı belirleyin.", sure: "1-2 ay", maliyet: "Düşük", maliyetTL: "0 TL" },
          ortaVade: { hedefSeviye: 2, aksiyon: "DDX danışmanı eşliğinde resmi dijital dönüşüm yol haritası hazırlayın. KOSGEB DDX desteğine başvurun.", sure: "3-6 ay", maliyet: "Orta", maliyetTL: "30.000-50.000 TL", destek: "KOSGEB DDX Desteği" }}
      ]
    },
    {
      boyutId: "customer", boyutAdi: "Müşteri Yönetimi", mevcutPuan: 1.33, hedefPuan: 2.5,
      aksiyonlar: [
        { soruId: "MUS-06", soruMetni: "Müşteri bilgilerini nasıl kaydedersiniz?", mevcutSeviye: 0,
          kisaVade: { hedefSeviye: 1, aksiyon: "Müşteri listesini Excel'de düzenli formata geçirin. İletişim bilgileri, sipariş geçmişi, notları tek tabloda toplayın.", sure: "1-2 ay", maliyet: "Düşük", maliyetTL: "0 TL" },
          ortaVade: { hedefSeviye: 2, aksiyon: "Ücretsiz CRM aracı kurun (HubSpot Free veya Bitrix24). Tüm müşteri etkileşimlerini kayıt altına alın.", sure: "3-6 ay", maliyet: "Düşük", maliyetTL: "0-5.000 TL" }},
        { soruId: "MUS-10", soruMetni: "Satış ekibi performansı nasıl takip edilir?", mevcutSeviye: 0,
          kisaVade: { hedefSeviye: 1, aksiyon: "Aylık satış hedefleri belirleyin. Satış personeli bazında basit performans tablosu oluşturun.", sure: "1-3 ay", maliyet: "Düşük", maliyetTL: "0 TL" },
          ortaVade: { hedefSeviye: 2, aksiyon: "CRM üzerinden satış pipeline takibi kurun. Teklif-sipariş dönüşüm oranlarını ölçün.", sure: "6-12 ay", maliyet: "Düşük", maliyetTL: "5.000-10.000 TL" }}
      ]
    },
    {
      boyutId: "product", boyutAdi: "Ürün Geliştirme", mevcutPuan: 0.30, hedefPuan: 1.5,
      aksiyonlar: [
        { soruId: "URN-01", soruMetni: "Ar-Ge / Ür-Ge bölümünüz var mı?", mevcutSeviye: 0,
          kisaVade: { hedefSeviye: 1, aksiyon: "Mevcut ekipten bir kişiyi ürün geliştirme sorumlusu atayın. Haftalık ürün iyileştirme toplantısı başlatın.", sure: "1-3 ay", maliyet: "Düşük", maliyetTL: "0 TL" },
          ortaVade: { hedefSeviye: 2, aksiyon: "Resmi Ür-Ge birimi oluşturun. TÜBİTAK TEYDEB veya KOSGEB Ar-Ge desteğine başvurun.", sure: "6-12 ay", maliyet: "Orta", maliyetTL: "50.000-100.000 TL", destek: "TÜBİTAK 1507 / KOSGEB Ar-Ge" }},
        { soruId: "URN-05", soruMetni: "Ürün tasarım/geliştirme süreci nasıl?", mevcutSeviye: 1,
          kisaVade: { hedefSeviye: 2, aksiyon: "Tekstil tasarım yazılımı lisansı alın (Adobe Illustrator veya CLO 3D). Tasarımcıyı eğitin.", sure: "3-6 ay", maliyet: "Orta", maliyetTL: "20.000-40.000 TL" },
          ortaVade: { hedefSeviye: 3, aksiyon: "Dijital desen kütüphanesi oluşturun. Müşteriye 3D ürün görseli sunabilecek seviyeye gelin.", sure: "12-18 ay", maliyet: "Orta", maliyetTL: "50.000-100.000 TL", destek: "KOSGEB Teknoloji Desteği" }}
      ]
    },
    {
      boyutId: "supply", boyutAdi: "Tedarik Zinciri Yönetimi", mevcutPuan: 0.56, hedefPuan: 1.8,
      aksiyonlar: [
        { soruId: "TED-05", soruMetni: "Satın alma süreci nasıl işler?", mevcutSeviye: 0,
          kisaVade: { hedefSeviye: 1, aksiyon: "Satın alma taleplerini e-posta ile resmileştirin. Tedarikçi listesi ve fiyat karşılaştırma tablosu oluşturun.", sure: "1-3 ay", maliyet: "Düşük", maliyetTL: "0 TL" },
          ortaVade: { hedefSeviye: 2, aksiyon: "Basit satın alma modülü kurun. Onay akışı ve sipariş takibi dijitalleştirin.", sure: "6-12 ay", maliyet: "Orta", maliyetTL: "30.000-80.000 TL", destek: "KOSGEB DDX Desteği" }},
        { soruId: "TED-06", soruMetni: "Stok yönetimi nasıl?", mevcutSeviye: 1,
          kisaVade: { hedefSeviye: 2, aksiyon: "Barkod sistemi kurun. Tüm hammadde ve mamullere barkod etiketleyin. El terminali ile giriş-çıkış kaydı başlatın.", sure: "3-6 ay", maliyet: "Orta", maliyetTL: "15.000-30.000 TL" },
          ortaVade: { hedefSeviye: 3, aksiyon: "ERP stok modülüne geçin. Minimum stok seviyeleri ve otomatik sipariş uyarıları tanımlayın.", sure: "12-18 ay", maliyet: "Yüksek", maliyetTL: "100.000-200.000 TL", destek: "KOSGEB DDX + Kalkınma Ajansı" }}
      ]
    },
    {
      boyutId: "production", boyutAdi: "Üretim Yönetimi", mevcutPuan: 0.40, hedefPuan: 1.8,
      aksiyonlar: [
        { soruId: "URT-02", soruMetni: "Üretim çizelgeleme nasıl yapılır?", mevcutSeviye: 0,
          kisaVade: { hedefSeviye: 1, aksiyon: "Haftalık üretim planını Excel'e yazın. Sipariş önceliklendirme kuralları belirleyin.", sure: "1-3 ay", maliyet: "Düşük", maliyetTL: "0 TL" },
          ortaVade: { hedefSeviye: 2, aksiyon: "Excel bazlı üretim çizelgeleme şablonu oluşturun. Makine kapasiteleri ve teslim tarihlerine göre planlama yapın.", sure: "3-6 ay", maliyet: "Düşük", maliyetTL: "5.000-10.000 TL" }},
        { soruId: "URT-07", soruMetni: "Kalite verileri nasıl kayıt altına alınır?", mevcutSeviye: 2,
          kisaVade: { hedefSeviye: 3, aksiyon: "Kalite kontrol formlarını dijitalleştirin. Tablet'ten veri girişine geçin. Hata kategorilerini standartlaştırın.", sure: "3-6 ay", maliyet: "Düşük", maliyetTL: "10.000-20.000 TL" },
          ortaVade: { hedefSeviye: 3, aksiyon: "Kalite yönetim yazılımı kurun. Fire oranları, hata trendleri otomatik raporlansın.", sure: "12-18 ay", maliyet: "Orta", maliyetTL: "40.000-80.000 TL", destek: "KOSGEB Teknoloji Desteği" }}
      ]
    }
  ],
  butceOzeti: {
    kisaVade: "0 — 50.000 TL",
    ortaVade: "150.000 — 400.000 TL",
    uzunVade: "300.000 — 800.000 TL",
    destekProgramlari: [
      "KOSGEB DDX Dijital Dönüşüm Desteği (300.000 TL hibe)",
      "KOSGEB Genel Destek Programı",
      "KOSGEB Ar-Ge ve İnovasyon Desteği",
      "TÜBİTAK 1507 KOBİ Ar-Ge Başlangıç Desteği",
      "BEBKA Kalkınma Ajansı Mali Destek",
      "Sanayi Bakanlığı Teknoyatırım Desteği"
    ]
  },
  oncelikSirasi: [
    { sira: 1, aksiyon: "Stratejik plan ve dijitalleşme stratejisi oluşturma", neden: "Tüm aksiyonların temeli", kategori: "oncelik1", sure: "1-3 ay" },
    { sira: 2, aksiyon: "KOSGEB DDX desteğine başvuru", neden: "300.000 TL hibe ile yatırım finansmanı", kategori: "oncelik1", sure: "1-2 ay" },
    { sira: 3, aksiyon: "CRM sistemi kurulumu", neden: "Müşteri verileri kaybediliyor, hızlı ROI", kategori: "oncelik1", sure: "3-6 ay" },
    { sira: 4, aksiyon: "Üretim planlama ve çizelgeleme", neden: "Verimlilik artışı potansiyeli yüksek", kategori: "oncelik2", sure: "3-6 ay" },
    { sira: 5, aksiyon: "Barkod sistemi ve stok yönetimi", neden: "Stok kayıplarını önler", kategori: "oncelik2", sure: "3-6 ay" },
    { sira: 6, aksiyon: "Kalite kontrol dijitalleştirme", neden: "Fire oranlarını düşürür", kategori: "hizliKazanim", sure: "3-6 ay" },
    { sira: 7, aksiyon: "Ür-Ge birimi oluşturma", neden: "Uzun vadeli rekabet için kritik", kategori: "planla", sure: "6-12 ay" },
    { sira: 8, aksiyon: "ERP sistemi seçimi ve kurulumu", neden: "Tüm süreçlerin entegrasyonu", kategori: "planla", sure: "12-18 ay" }
  ]
};

/* ═══════════════════════════════════════
   CLAUDE API ÇAĞRISI
═══════════════════════════════════════ */

/**
 * Anthropic Claude API'ya yol haritası için çağrı yapar.
 * @returns {Object|null} Yol haritası verisi veya null (hata durumunda)
 */
async function callClaudeAPI() {
  const apiKey = localStorage.getItem('ddx_anthropic_api_key');
  if (!apiKey) return null;

  const systemPrompt = `Sen DDX dijital dönüşüm uzman danışmanısın. Türkiye KOBİ'leri için D3A metodolojisine dayalı yol haritası hazırlıyorsun. Tüm çıktı Türkçe. Aksiyonlar somut ve uygulanabilir. Maliyetler TL cinsinden. KOSGEB/TÜBİTAK desteklerini öner. Sadece JSON döndür, backtick kullanma, doğrudan { ile başla.

JSON yapısı: { genelDegerlendirme, gucluYonler[], kritikAlanlar[], boyutlar[{boyutId,boyutAdi,mevcutPuan,hedefPuan,aksiyonlar[{soruId,soruMetni,mevcutSeviye,kisaVade:{hedefSeviye,aksiyon,sure,maliyet,maliyetTL,destek},ortaVade:{hedefSeviye,aksiyon,sure,maliyet,maliyetTL,destek}}]}], butceOzeti:{kisaVade,ortaVade,uzunVade,destekProgramlari[]}, oncelikSirasi[{sira,aksiyon,neden,kategori,sure}] }

Kategori değerleri: oncelik1 (acil), oncelik2 (önemli), hizliKazanim (hızlı kazanım), planla (planla).`;

  // Soru detaylarını hazırla
  let soruDetaylari = '';
  for (const dim of DIMENSIONS) {
    soruDetaylari += `\n### ${dim.label}\n`;
    for (const q of D3A_QUESTIONS[dim.key]) {
      const level = rhAnswers[q.id];
      if (level !== undefined) {
        soruDetaylari += `- ${q.id}: ${q.text} → Seviye ${level} (${q.levels[level]})\n`;
      }
    }
  }

  const userPrompt = `FİRMA: ${rhCompany.name}
SEKTÖR: ${rhCompany.sector}
ŞEHİR: ${rhCompany.city} / ${rhCompany.district}
ÇALIŞAN: ${rhCompany.employees}
CİRO: ${rhCompany.revenue}

GENEL PUAN: ${rhScores.overall.toFixed(2)}/4.0
Org. Yapı: ${rhScores.org.toFixed(2)}
Müşteri Yönetimi: ${rhScores.customer.toFixed(2)}
Ürün Geliştirme: ${rhScores.product.toFixed(2)}
Tedarik Zinciri: ${rhScores.supply.toFixed(2)}
Üretim Yönetimi: ${rhScores.production.toFixed(2)}

SORU PUANLARI:${soruDetaylari}

Bu firma için kapsamlı dijital dönüşüm yol haritası oluştur. Her boyuttan en kritik 2-3 soruyu seç ve somut aksiyonlar ver.`;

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
      max_tokens: 4000,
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

/**
 * Yol haritası üretimini başlatır (demo veya API modu).
 */
async function generateRoadmap() {
  const apiKey  = localStorage.getItem('ddx_anthropic_api_key');
  const isDemo  = !apiKey;
  const cacheKey = `ddx_roadmap_${rhFirmaId}`;

  // Cache kontrolü
  const cached = localStorage.getItem(cacheKey);
  if (cached) {
    try {
      renderRoadmap(JSON.parse(cached), isDemo);
      return;
    } catch { /* cache bozuksa yeniden üret */ }
  }

  // UI: loading başlat
  showLoading(isDemo);

  try {
    let data;

    if (isDemo) {
      // Demo: 3 saniyelik sahte gecikme
      await new Promise(r => setTimeout(r, 3000));
      data = DEMO_DATA;
      // Demo veriyi de cache'le — firma-detay'da hasRoadmap doğru görünsün
      localStorage.setItem(cacheKey, JSON.stringify(data));
    } else {
      // API: gerçek çağrı
      data = await callClaudeAPI();
      if (!data) throw new Error('API yanıtı alınamadı.');
      // Cache'le
      localStorage.setItem(cacheKey, JSON.stringify(data));
    }

    renderRoadmap(data, isDemo);

  } catch (err) {
    hideLoading();
    showError(err.message);
  }
}

/** Loading ekranını gösterir. */
function showLoading(isDemo) {
  $id('generate-section').classList.add('hidden');
  $id('loading-section').classList.remove('hidden');

  const msgEl = $id('loading-msg');
  const subEl = $id('loading-sub');

  if (isDemo) {
    msgEl.textContent = '🤖 Demo verileri yükleniyor...';
    subEl.textContent = 'Örnek yol haritası hazırlanıyor.';
  } else {
    msgEl.textContent = '🤖 Yapay zeka firmanızı analiz ediyor...';
    subEl.textContent = '15-30 saniye sürebilir. Lütfen bekleyin.';
  }
}

/** Loading ekranını gizler. */
function hideLoading() {
  $id('loading-section').classList.add('hidden');
  $id('generate-section').classList.remove('hidden');
}

/** Hata mesajı gösterir. */
function showError(msg) {
  const errEl = $id('error-msg');
  if (errEl) {
    errEl.textContent = `⚠️ ${msg}`;
    errEl.classList.remove('hidden');
    setTimeout(() => errEl.classList.add('hidden'), 8000);
  }
}

/* ═══════════════════════════════════════
   RENDER FONKSİYONLARI
═══════════════════════════════════════ */

/**
 * Tüm yol haritasını render eder.
 * @param {Object} data - Yol haritası verisi
 * @param {boolean} isDemo - Demo modunda mı
 */
function renderRoadmap(data, isDemo) {
  rhCurrentData = data;

  $id('loading-section').classList.add('hidden');
  $id('generate-section').classList.add('hidden');

  // Demo banner
  if (isDemo) {
    $id('demo-banner').classList.remove('hidden');
  }

  // Yeniden üret butonu göster
  $id('btn-regenerate').classList.remove('hidden');

  // Bölümleri render et
  renderGenelDegerlendirme(data);
  renderZamanCizelgesi(data);
  renderBoyutAksiyonlar(data);
  renderButceOzeti(data);
  renderOncelikSirasi(data);

  // Aksiyon ilerleme banner'ını güncelle
  updateActionProgress();

  // Sonuç bölümünü göster
  $id('roadmap-results').classList.add('visible');

  // Sayfayı sonuca kaydır
  setTimeout(() => {
    $id('roadmap-results').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
}

/**
 * Genel değerlendirme bölümü.
 */
function renderGenelDegerlendirme(data) {
  $id('eval-summary-text').textContent = data.genelDegerlendirme;

  $id('guclu-list').innerHTML = (data.gucluYonler || []).map(g =>
    `<div class="eval-list-item">${escHtml(g)}</div>`
  ).join('');

  $id('kritik-list').innerHTML = (data.kritikAlanlar || []).map(k =>
    `<div class="eval-list-item">${escHtml(k)}</div>`
  ).join('');
}

/**
 * Zaman çizelgesi — aksiyonları kısa/orta/uzun vadeye dağıtır.
 */
function renderZamanCizelgesi(data) {
  const kisa = [], orta = [], uzun = [];

  (data.boyutlar || []).forEach(dim => {
    const dimInfo = DIMENSIONS.find(d => d.key === dim.boyutId);
    const dimAdı  = dimInfo ? dimInfo.label : dim.boyutAdi;

    (dim.aksiyonlar || []).forEach(a => {
      if (a.kisaVade?.aksiyon) {
        kisa.push(`<strong>${dimAdı}:</strong> ${a.kisaVade.aksiyon.split('.')[0]}.`);
      }
      if (a.ortaVade?.aksiyon) {
        const sureNum = a.ortaVade.sure || '';
        if (sureNum.includes('12') || sureNum.includes('18') || sureNum.includes('24')) {
          uzun.push(`<strong>${dimAdı}:</strong> ${a.ortaVade.aksiyon.split('.')[0]}.`);
        } else {
          orta.push(`<strong>${dimAdı}:</strong> ${a.ortaVade.aksiyon.split('.')[0]}.`);
        }
      }
    });
  });

  const renderItems = arr => arr.map(t =>
    `<div class="timeline-item">${t}</div>`
  ).join('') || '<div class="timeline-item text-muted">—</div>';

  $id('tl-kisa').innerHTML = renderItems(kisa);
  $id('tl-orta').innerHTML = renderItems(orta);
  $id('tl-uzun').innerHTML = renderItems(uzun);
}

/**
 * Boyut bazlı detaylı aksiyon kartları.
 */
function renderBoyutAksiyonlar(data) {
  const container = $id('dim-actions-container');
  if (!container) return;

  container.innerHTML = (data.boyutlar || []).map(dim => {
    const dimInfo  = DIMENSIONS.find(d => d.key === dim.boyutId);
    const color    = dimInfo?.color || '#3b82f6';
    const icon     = dimInfo?.icon  || '📋';
    const mevcutC  = getLevelColor(dim.mevcutPuan);
    const hedefC   = getLevelColor(dim.hedefPuan);

    const aksiyonlarHtml = (dim.aksiyonlar || []).map(a => `
      <div class="action-row">
        <div class="action-row-header">
          <span class="action-q-text">${escHtml(a.soruMetni)}</span>
          <span class="badge" style="background:${LEVEL_COLORS[a.mevcutSeviye] || '#94a3b8'}22;color:${LEVEL_COLORS[a.mevcutSeviye] || '#94a3b8'};border:1px solid ${LEVEL_COLORS[a.mevcutSeviye] || '#94a3b8'}44;font-size:.7rem;padding:2px 8px;border-radius:20px;font-weight:700;">
            Mevcut: Seviye ${a.mevcutSeviye}
          </span>
        </div>

        ${renderActionBox(a.kisaVade, 'Kısa Vade', '🟢', a.soruId, 'kisa')}
        ${renderActionBox(a.ortaVade, 'Orta Vade', '🔵', a.soruId, 'orta')}
      </div>
    `).join('');

    return `
      <div class="dim-action-card" style="border-left:3px solid ${color}">
        <div class="dim-action-header">
          <div class="dim-action-title">
            <span>${icon}</span>${escHtml(dimInfo?.label || dim.boyutAdi)}
          </div>
          <div class="dim-score-arrow">
            <span style="color:${mevcutC};font-weight:700">${fmtScore(dim.mevcutPuan)}</span>
            <span style="color:var(--text-muted)">→</span>
            <span style="color:${hedefC};font-weight:700">${fmtScore(dim.hedefPuan)}</span>
          </div>
        </div>
        <div class="dim-action-body">${aksiyonlarHtml}</div>
      </div>
    `;
  }).join('');
}

/** Tek bir aksiyon kutusu HTML'i. */
function renderActionBox(vade, label, emoji, soruId, vadeKey) {
  if (!vade?.aksiyon) return '<div></div>';

  const maliyetClass = {
    'Düşük':     'badge-dusuk',
    'Orta':      'badge-orta',
    'Yüksek':    'badge-yuksek',
    'Çok Yüksek':'badge-cokyuksek'
  }[vade.maliyet] || 'badge-muted';

  const destekHtml = vade.destek
    ? `<div class="action-support">🏛️ ${escHtml(vade.destek)}</div>`
    : '';

  // Aksiyon takibi
  const actionKey = soruId && vadeKey ? `${soruId}_${vadeKey}` : null;
  const status    = actionKey ? (getActionStatuses(rhFirmaId)[actionKey] || 'pending') : null;
  const STATUS_UI = {
    pending: { label: '⏳ Beklemede',    cls: 'as-pending' },
    active:  { label: '🔄 Devam Ediyor', cls: 'as-active'  },
    done:    { label: '✅ Tamamlandı',   cls: 'as-done'    }
  };
  const ui = STATUS_UI[status] || STATUS_UI.pending;
  const statusHtml = actionKey
    ? `<button class="action-status-btn ${ui.cls}" onclick="toggleActionStatus('${actionKey}')">${ui.label}</button>`
    : '';

  const boxCls = status === 'done' ? 'action-box action-done' : 'action-box';

  return `
    <div class="${boxCls}">
      <div class="action-box-header">
        <span class="action-box-label">${emoji} ${label}</span>
        <div class="action-box-badges">
          <span class="badge-sure">${escHtml(vade.sure || '')}</span>
          <span class="${maliyetClass}">${escHtml(vade.maliyet || '')}</span>
        </div>
      </div>
      <div class="action-text">${escHtml(vade.aksiyon)}</div>
      ${vade.maliyetTL ? `<div class="text-xs text-muted" style="font-family:monospace">💰 ${escHtml(vade.maliyetTL)}</div>` : ''}
      ${destekHtml}
      ${statusHtml}
    </div>
  `;
}

/* ─── AKSİYON DURUM DEĞİŞTİRME ─── */

const _ACTION_CYCLE = { pending: 'active', active: 'done', done: 'pending' };
const _ACTION_UI    = {
  pending: { label: '⏳ Beklemede',    cls: 'as-pending' },
  active:  { label: '🔄 Devam Ediyor', cls: 'as-active'  },
  done:    { label: '✅ Tamamlandı',   cls: 'as-done'    }
};

function toggleActionStatus(actionKey) {
  const statuses = getActionStatuses(rhFirmaId);
  const current  = statuses[actionKey] || 'pending';
  const next     = _ACTION_CYCLE[current];

  setActionStatus(rhFirmaId, actionKey, next);

  // Butonu yerinde güncelle (full re-render yok)
  const btn = document.querySelector(`.action-status-btn[onclick="toggleActionStatus('${actionKey}')"]`);
  if (btn) {
    const ui = _ACTION_UI[next];
    btn.className   = `action-status-btn ${ui.cls}`;
    btn.textContent = ui.label;
    const box = btn.closest('.action-box');
    if (box) box.classList.toggle('action-done', next === 'done');
  }

  updateActionProgress();
}

/* ─── AKSİYON İLERLEME BANNER ─── */

function updateActionProgress() {
  const banner = $id('action-progress-banner');
  if (!banner || !rhCurrentData) return;

  const statuses = getActionStatuses(rhFirmaId);
  let total = 0, done = 0, active = 0;

  (rhCurrentData.boyutlar || []).forEach(dim => {
    (dim.aksiyonlar || []).forEach(a => {
      if (a.kisaVade?.aksiyon) {
        total++;
        const s = statuses[`${a.soruId}_kisa`] || 'pending';
        if (s === 'done') done++; else if (s === 'active') active++;
      }
      if (a.ortaVade?.aksiyon) {
        total++;
        const s = statuses[`${a.soruId}_orta`] || 'pending';
        if (s === 'done') done++; else if (s === 'active') active++;
      }
    });
  });

  const pending = total - done - active;
  const pct     = total > 0 ? Math.round((done / total) * 100) : 0;

  banner.innerHTML = `
    <div class="ap-stats">
      <span class="ap-chip as-done">✅ ${done} Tamamlandı</span>
      <span class="ap-chip as-active">🔄 ${active} Devam Ediyor</span>
      <span class="ap-chip as-pending">⏳ ${pending} Beklemede</span>
    </div>
    <div class="ap-bar-wrap" title="${pct}% tamamlandı">
      <div class="ap-bar-fill" style="width:${pct}%"></div>
    </div>
    <span class="ap-pct">${pct}%</span>
  `;
  banner.classList.remove('hidden');
}

/**
 * Bütçe özeti.
 */
function renderButceOzeti(data) {
  const b = data.butceOzeti || {};

  $id('budget-kisa').textContent = b.kisaVade  || '—';
  $id('budget-orta').textContent = b.ortaVade  || '—';
  $id('budget-uzun').textContent = b.uzunVade  || '—';

  $id('support-list').innerHTML = (b.destekProgramlari || []).map(s =>
    `<div class="support-item">${escHtml(s)}</div>`
  ).join('');
}

/**
 * Öncelik sırası.
 */
function renderOncelikSirasi(data) {
  const kategoriLabel = {
    oncelik1:    'Acil',
    oncelik2:    'Önemli',
    hizliKazanim:'Hızlı Kazanım',
    planla:      'Planla'
  };

  $id('priority-grid').innerHTML = (data.oncelikSirasi || []).map(p => `
    <div class="priority-card">
      <div class="priority-num ${p.kategori}" aria-label="Sıra ${p.sira}">${p.sira}</div>
      <div class="priority-body">
        <div class="priority-kategori ${p.kategori}">${kategoriLabel[p.kategori] || p.kategori}</div>
        <div class="priority-name">${escHtml(p.aksiyon)}</div>
        <div class="priority-neden">${escHtml(p.neden)}</div>
        <span class="priority-sure">⏱ ${escHtml(p.sure)}</span>
      </div>
    </div>
  `).join('');
}

/* ═══════════════════════════════════════
   FİRMA ÖZET KARTI
═══════════════════════════════════════ */

/**
 * Firma özet bilgilerini doldurur.
 */
function renderFirmSummary() {
  $id('sum-firm-name').textContent  = rhCompany.name;
  $id('sum-sector').textContent     = rhCompany.sector;
  $id('sum-city').textContent       = `${rhCompany.city} / ${rhCompany.district}`;
  $id('sum-employees').textContent  = `${rhCompany.employees} çalışan`;
  $id('sum-revenue').textContent    = rhCompany.revenue;

  // Boyut puan chip'leri
  const chipsHtml = DIMENSIONS.map(dim => {
    const score = rhScores[dim.key] || 0;
    const color = getLevelColor(score);
    return `
      <span class="dim-score-chip"
        style="color:${color};border-color:${color}44;background:${color}15;"
        title="${dim.label}: ${fmtScore(score)}">
        ${dim.icon} ${fmtScore(score)}
      </span>
    `;
  }).join('');
  $id('sum-dim-chips').innerHTML = chipsHtml;

  // Genel puan donut
  const canvas = $id('summary-donut');
  if (canvas) {
    const score = rhScores.overall || 0;
    const color = getLevelColor(score);
    $id('sum-overall-num').textContent = fmtScore(score);
    $id('sum-overall-badge').textContent = `${getLevelEmoji(score)} ${getLevelLabel(score)}`;
    $id('sum-overall-badge').style.color = color;

    if (rhDonut) rhDonut.destroy();
    rhDonut = new Chart(canvas, {
      type: 'doughnut',
      data: {
        datasets: [{
          data: [(score / 4) * 100, 100 - (score / 4) * 100],
          backgroundColor: [color, '#1e293b'],
          borderWidth: 0
        }]
      },
      options: {
        cutout: '70%',
        responsive: true,
        maintainAspectRatio: true,
        animation: { duration: 700 },
        plugins: { legend: { display: false }, tooltip: { enabled: false } }
      }
    });
  }
}

/* ═══════════════════════════════════════
   API KEY MODAL
═══════════════════════════════════════ */

function openApiModal() {
  const modal = $id('api-modal');
  if (!modal) return;
  modal.classList.remove('hidden');
  const existing = localStorage.getItem('ddx_anthropic_api_key') || '';
  $id('api-key-input').value = existing;
  $id('api-key-input').focus();
}

function closeApiModal() {
  $id('api-modal')?.classList.add('hidden');
}

function saveApiKey() {
  const key = $id('api-key-input')?.value.trim();
  if (!key) {
    alert('API anahtarı boş olamaz.');
    return;
  }
  if (!key.startsWith('sk-ant-')) {
    alert('Geçersiz API anahtarı. Anthropic anahtarları "sk-ant-" ile başlar.');
    return;
  }
  localStorage.setItem('ddx_anthropic_api_key', key);
  closeApiModal();
  $id('demo-banner').classList.add('hidden');
  // Cache temizle (yeniden API ile üretilsin)
  localStorage.removeItem(`ddx_roadmap_${rhFirmaId}`);
  alert('API anahtarı kaydedildi. Yol haritasını yeniden üretebilirsiniz.');
}

function clearApiKey() {
  localStorage.removeItem('ddx_anthropic_api_key');
  closeApiModal();
  $id('demo-banner').classList.remove('hidden');
}

/* ═══════════════════════════════════════
   PDF İNDİR
═══════════════════════════════════════ */

function downloadRoadmapPDF() {
  const element  = $id('pdf-roadmap-content');
  const firmName = rhCompany ? rhCompany.name.replace(/[\s\/\\:*?"<>|]/g, '_') : 'Firma';
  const tarih    = todayCompact();
  const filename = `D3A_YolHaritasi_${firmName}_${tarih}.pdf`;

  const btn = document.querySelector('[onclick="downloadRoadmapPDF()"]');
  const orig = btn?.textContent || '';
  if (btn) { btn.disabled = true; btn.textContent = '⏳ Hazırlanıyor...'; }

  document.body.classList.add('pdf-mode');
  window.scrollTo(0, 0);

  setTimeout(() => {
    html2pdf().set({
      margin:    [8, 8, 8, 8],
      filename,
      image:     { type: 'jpeg', quality: 0.95 },
      html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0, logging: false },
      jsPDF:     { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: 'css', avoid: '.dim-action-card, .priority-card, .budget-card' }
    }).from(element).save().then(() => {
      document.body.classList.remove('pdf-mode');
      if (btn) { btn.disabled = false; btn.textContent = orig; }
    });
  }, 400);
}

/* ═══════════════════════════════════════
   YARDIMCILAR
═══════════════════════════════════════ */

/** XSS önleme */
function escHtml(str) {
  if (typeof str !== 'string') return String(str ?? '');
  return str
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/* ═══════════════════════════════════════
   BAŞLATMA
═══════════════════════════════════════ */

function initYolHaritasi() {
  rhFirmaId = getParamInt('firma', null);

  if (!rhFirmaId) { alert('Firma bulunamadı.'); goToDashboard(); return; }

  rhCompany = getCompanyById(rhFirmaId);
  if (!rhCompany) { alert('Firma bulunamadı.'); goToDashboard(); return; }

  rhAnswers = getAnswers(rhFirmaId);
  rhScores  = calculateAllScores(rhAnswers);

  // Başlık
  document.title = `Yol Haritası — ${rhCompany.name}`;
  $id('hdr-firm-name').textContent = rhCompany.name;

  // Header linkleri
  const rapBtn = $id('btn-back-report');
  if (rapBtn) rapBtn.href = `rapor.html?firma=${rhFirmaId}`;

  // Firma özet kartını doldur
  renderFirmSummary();

  // Demo banner durumu
  const apiKey = localStorage.getItem('ddx_anthropic_api_key');
  if (!apiKey) {
    $id('demo-banner').classList.remove('hidden');
  }

  // Cache'lenmiş yol haritası varsa göster
  const cacheKey = `ddx_roadmap_${rhFirmaId}`;
  const cached   = localStorage.getItem(cacheKey);
  if (cached) {
    try {
      renderRoadmap(JSON.parse(cached), !apiKey);
      return;
    } catch { /* boşver, sıfırdan başlat */ }
  }
}

document.addEventListener('DOMContentLoaded', initYolHaritasi);
