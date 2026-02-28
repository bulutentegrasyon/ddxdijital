/**
 * hibeler-data.js — Hibe & Destek Programları Veritabanı
 * ========================================================
 * Türkiye'deki dijital dönüşüm odaklı hibe, kredi ve destek
 * programlarının statik veri kaynağı.
 *
 * Alan Açıklamaları:
 *   boyutlar  → İlgili D3A boyutları (org, customer, product, supply, production)
 *   minSkor   → Bu boyutlarda firma ortalamasının olması gereken minimum D3A skoru
 *   maxSkor   → Bu skorun üzerindeki firmalar zaten bu desteğe ihtiyaç duymayabilir
 *   tur       → 'hibe' | 'kredi' | 'vergi' | 'danismanlik'
 *   kategori  → 'dijital' | 'arge' | 'ihracat' | 'uretim' | 'insan'
 */

const HIBELER = [

  /* ── KOSGEB ─────────────────────────────────────────────── */
  {
    id: 'kosgeb-dijital',
    ad: 'KOBİ Dijital Dönüşüm Destek Programı',
    kurum: 'KOSGEB',
    kurumRenk: '#0ea5e9',
    tur: 'hibe',
    kategori: 'dijital',
    maxTutar: 2000000,
    sure: '24 ay',
    aciklama: 'KOBİ\'lerin dijital dönüşüm süreçlerini hızlandırmak amacıyla yazılım, donanım, entegrasyon ve danışmanlık giderlerini karşılar. ERP, CRM, MES gibi kurumsal yazılım yatırımları kapsama girmektedir.',
    hedefKitle: 'Tüm sektörlerdeki mikro, küçük ve orta ölçekli işletmeler',
    boyutlar: ['org', 'product', 'supply'],
    minSkor: 0.5,
    maxSkor: 2.8,
    url: 'https://www.kosgeb.gov.tr',
    son_basvuru: null,
    aktif: true,
    etiketler: ['ERP', 'Yazılım', 'Donanım', 'Danışmanlık'],
    kriterler: { maxOlcek: 'orta', ihracatSarti: false, argeSarti: false, minYas: null, maxYas: null }
  },

  {
    id: 'kosgeb-teknoloji-hamle',
    ad: 'Teknoloji Odaklı Sanayi Hamlesi Programı',
    kurum: 'KOSGEB',
    kurumRenk: '#0ea5e9',
    tur: 'hibe',
    kategori: 'uretim',
    maxTutar: 10000000,
    sure: '36 ay',
    aciklama: 'İmalat sanayiinde teknoloji yatırımı yapan KOBİ\'lere makine, yazılım ve altyapı giderlerinde hibe desteği. Endüstri 4.0 dönüşümü, otomasyon sistemleri ve IoT altyapısı öncelikli desteklenmektedir.',
    hedefKitle: 'İmalat sanayi KOBİ\'leri',
    boyutlar: ['production', 'product', 'supply'],
    minSkor: 1.0,
    maxSkor: 3.2,
    url: 'https://www.kosgeb.gov.tr',
    son_basvuru: '2025-09-30',
    aktif: true,
    etiketler: ['Makine', 'Otomasyon', 'IoT', 'Endüstri 4.0'],
    kriterler: { maxOlcek: 'orta', ihracatSarti: false, argeSarti: false, minYas: null, maxYas: null }
  },

  {
    id: 'kosgeb-ihracat-dijital',
    ad: 'Dijital Ekosistem & İhracat Destek Programı',
    kurum: 'KOSGEB / TİM',
    kurumRenk: '#0ea5e9',
    tur: 'hibe',
    kategori: 'ihracat',
    maxTutar: 800000,
    sure: '12 ay',
    aciklama: 'İhracat yapan KOBİ\'lerin dijital ticaret altyapısını güçlendirmeleri için yurt içi ve yurt dışı e-ticaret platformu, dijital pazarlama ve siber güvenlik giderlerini destekler.',
    hedefKitle: 'İhracatçı KOBİ\'ler',
    boyutlar: ['customer', 'supply', 'org'],
    minSkor: 1.0,
    maxSkor: 3.2,
    url: 'https://www.kosgeb.gov.tr',
    son_basvuru: '2025-11-30',
    aktif: true,
    etiketler: ['İhracat', 'E-ticaret', 'Dijital Pazarlama'],
    kriterler: { maxOlcek: 'orta', ihracatSarti: true, argeSarti: false, minYas: null, maxYas: null }
  },

  /* ── TÜBİTAK ─────────────────────────────────────────────── */
  {
    id: 'tubitak-1507',
    ad: '1507 KOBİ Ar-Ge Başlangıç Destek Programı',
    kurum: 'TÜBİTAK',
    kurumRenk: '#7c3aed',
    tur: 'hibe',
    kategori: 'arge',
    maxTutar: 1500000,
    sure: '18 ay',
    aciklama: 'KOBİ\'lerin teknolojik ürün ve süreç geliştirme projelerini destekler. Personel, malzeme ve alet-teçhizat giderleri karşılanır. Yazılım tabanlı ürün geliştirme projeleri de kapsama girmektedir.',
    hedefKitle: 'KOBİ statüsündeki tüm firmalar',
    boyutlar: ['product', 'production'],
    minSkor: 1.0,
    maxSkor: 3.5,
    url: 'https://www.tubitak.gov.tr/tr/destekler/sanayi/ulusal-destek-programlari/1507',
    son_basvuru: null,
    aktif: true,
    etiketler: ['Ar-Ge', 'Ürün Geliştirme', 'Prototip'],
    kriterler: { maxOlcek: 'orta', ihracatSarti: false, argeSarti: false, minYas: null, maxYas: null }
  },

  {
    id: 'tubitak-1511',
    ad: '1511 Öncelikli Alanlar Araştırma Programı',
    kurum: 'TÜBİTAK',
    kurumRenk: '#7c3aed',
    tur: 'hibe',
    kategori: 'arge',
    maxTutar: 3000000,
    sure: '24 ay',
    aciklama: 'Yapay zeka, büyük veri, IoT ve otomasyon alanlarında araştırma-geliştirme projeleri için kapsamlı hibe. TÜBİTAK\'ın öncelikli teknoloji alanlarından birini kapsayan projeler kabul edilmektedir.',
    hedefKitle: 'Tüm ölçeklerden sanayi firmaları ve araştırma kurumları',
    boyutlar: ['product', 'production', 'org'],
    minSkor: 2.0,
    maxSkor: 4.0,
    url: 'https://www.tubitak.gov.tr/tr/destekler/sanayi/ulusal-destek-programlari/1511',
    son_basvuru: null,
    aktif: true,
    etiketler: ['Yapay Zeka', 'IoT', 'Büyük Veri', 'Ar-Ge'],
    kriterler: { maxOlcek: null, ihracatSarti: false, argeSarti: true, minYas: null, maxYas: null }
  },

  {
    id: 'tubitak-bigg',
    ad: 'Bireysel Girişimci Destek Programı (BİGG)',
    kurum: 'TÜBİTAK',
    kurumRenk: '#7c3aed',
    tur: 'hibe',
    kategori: 'arge',
    maxTutar: 750000,
    sure: '18 ay',
    aciklama: 'Teknoloji tabanlı iş fikri olan bireysel girişimcilerin şirket kurarak hayata geçirmelerini destekler. Yazılım, donanım ve kuruluş giderleri destek kapsamındadır.',
    hedefKitle: 'Erken aşama teknoloji girişimleri ve bireysel girişimciler',
    boyutlar: ['product', 'org'],
    minSkor: 0.0,
    maxSkor: 2.0,
    url: 'https://bigg.tubitak.gov.tr',
    son_basvuru: '2025-06-30',
    aktif: true,
    etiketler: ['Girişimcilik', 'Teknoloji', 'Startup'],
    kriterler: { maxOlcek: 'kucuk', ihracatSarti: false, argeSarti: false, minYas: null, maxYas: 5 }
  },

  {
    id: 'tubitak-eureka',
    ad: 'EUREKA Uluslararası Ar-Ge İşbirliği',
    kurum: 'TÜBİTAK / EUREKA',
    kurumRenk: '#2563eb',
    tur: 'hibe',
    kategori: 'arge',
    maxTutar: 4000000,
    sure: '36 ay',
    aciklama: 'Türk firmaların Avrupa ülkeleri ile ortak Ar-Ge projeleri yürütmesini destekler. En az bir yabancı ortak zorunludur. Dijital ürün geliştirme ve yazılım projeleri önceliklidir.',
    hedefKitle: 'Teknoloji firmaları ve araştırma kurumları',
    boyutlar: ['product', 'customer', 'org'],
    minSkor: 2.5,
    maxSkor: 4.0,
    url: 'https://www.tubitak.gov.tr/eureka',
    son_basvuru: '2025-10-15',
    aktif: true,
    etiketler: ['Uluslararası', 'Ar-Ge', 'Ortak Proje', 'Avrupa'],
    kriterler: { maxOlcek: null, ihracatSarti: true, argeSarti: true, minYas: null, maxYas: null }
  },

  /* ── BAKANLIKLAR ─────────────────────────────────────────── */
  {
    id: 'sanayi-verimlilik',
    ad: 'Verimlilik Artışı Destek Programı',
    kurum: 'Sanayi ve Teknoloji Bakanlığı',
    kurumRenk: '#dc2626',
    tur: 'hibe',
    kategori: 'uretim',
    maxTutar: 1000000,
    sure: '18 ay',
    aciklama: 'Üretim süreçlerinde verimliliği artıracak dijital sistemler ve otomasyon altyapısı için hibe desteği. MES, SCADA, kalite yönetim sistemleri ve enerji izleme yazılımları kapsama girmektedir.',
    hedefKitle: 'İmalat sanayi firmaları',
    boyutlar: ['production', 'supply'],
    minSkor: 0.5,
    maxSkor: 3.0,
    url: 'https://www.sanayi.gov.tr',
    son_basvuru: null,
    aktif: true,
    etiketler: ['Verimlilik', 'Otomasyon', 'MES', 'SCADA'],
    kriterler: { maxOlcek: null, ihracatSarti: false, argeSarti: false, minYas: null, maxYas: null }
  },

  {
    id: 'ticaret-eticaret',
    ad: 'e-Ticaret ve Dijital Pazarlama Destek Programı',
    kurum: 'Ticaret Bakanlığı',
    kurumRenk: '#059669',
    tur: 'hibe',
    kategori: 'ihracat',
    maxTutar: 500000,
    sure: '12 ay',
    aciklama: 'Firmaların e-ticaret altyapısı kurmaları ve dijital pazarlama kanallarına geçişlerini destekler. Platform geliştirme, SEO, sosyal medya yönetim araçları ve dijital reklam giderleri desteklenmektedir.',
    hedefKitle: 'KOBİ\'ler ve ihracatçı firmalar',
    boyutlar: ['customer', 'product'],
    minSkor: 0.5,
    maxSkor: 2.5,
    url: 'https://www.ticaret.gov.tr',
    son_basvuru: '2025-12-31',
    aktif: true,
    etiketler: ['E-ticaret', 'Dijital Pazarlama', 'CRM', 'SEO'],
    kriterler: { maxOlcek: 'orta', ihracatSarti: false, argeSarti: false, minYas: null, maxYas: null }
  },

  /* ── DİĞER KURUMLAR ──────────────────────────────────────── */
  {
    id: 'ttgv-sanayide-donum',
    ad: 'Sanayide Dönüşüm Destek Programı',
    kurum: 'TTGV',
    kurumRenk: '#d97706',
    tur: 'kredi',
    kategori: 'dijital',
    maxTutar: 5000000,
    sure: '48 ay',
    aciklama: 'Sanayi firmalarının üretim süreçlerini ve teknolojik altyapılarını dönüştürmeleri için uygun faizli kredi imkânı. Yazılım, donanım ve entegrasyon giderleri için 5 yıla kadar geri ödeme süresi.',
    hedefKitle: 'İmalat ve sanayi sektörü firmaları',
    boyutlar: ['production', 'supply', 'org'],
    minSkor: 1.5,
    maxSkor: 3.5,
    url: 'https://www.ttgv.org.tr',
    son_basvuru: null,
    aktif: true,
    etiketler: ['Kredi', 'Üretim', 'Otomasyon', 'Uzun Vadeli'],
    kriterler: { maxOlcek: null, ihracatSarti: false, argeSarti: false, minYas: null, maxYas: null }
  },

  {
    id: 'kalkinma-ajansi-dijital',
    ad: 'Rekabetçi Dijital Dönüşüm Mali Destek',
    kurum: 'Kalkınma Ajansları',
    kurumRenk: '#6366f1',
    tur: 'hibe',
    kategori: 'dijital',
    maxTutar: 1500000,
    sure: '18 ay',
    aciklama: 'Bölgesel kalkınma ajansları aracılığıyla KOBİ\'lerin dijital dönüşüm altyapısı kurmasını ve bölgesel rekabet gücünü artırmasını destekler. Her ajansın farklı odak sektörleri bulunmaktadır.',
    hedefKitle: 'İlgili ajans bölgesindeki KOBİ\'ler',
    boyutlar: ['org', 'customer', 'supply'],
    minSkor: 0.5,
    maxSkor: 2.8,
    url: 'https://www.sanayi.gov.tr/kalkinma-ajanslari',
    son_basvuru: '2025-08-31',
    aktif: true,
    etiketler: ['ERP', 'CRM', 'Bölgesel Destek', 'Altyapı'],
    kriterler: { maxOlcek: 'orta', ihracatSarti: false, argeSarti: false, minYas: null, maxYas: null }
  },

  {
    id: 'iskur-dijital-yetkinlik',
    ad: 'Dijital Yetkinlik ve İstihdam Destek Programı',
    kurum: 'İŞKUR',
    kurumRenk: '#0891b2',
    tur: 'danismanlik',
    kategori: 'insan',
    maxTutar: 250000,
    sure: '12 ay',
    aciklama: 'Çalışanların dijital yetkinliklerini artırmaya yönelik eğitim ve sertifikasyon programlarında destek sağlar. ERP kullanıcı eğitimi, veri analizi, siber güvenlik farkındalığı kursları desteklenmektedir.',
    hedefKitle: 'Tüm ölçeklerden işletmeler',
    boyutlar: ['org', 'customer'],
    minSkor: 0.0,
    maxSkor: 3.5,
    url: 'https://www.iskur.gov.tr',
    son_basvuru: null,
    aktif: true,
    etiketler: ['Eğitim', 'Sertifikasyon', 'Dijital Yetkinlik', 'İK'],
    kriterler: { maxOlcek: null, ihracatSarti: false, argeSarti: false, minYas: null, maxYas: null }
  }

];

/* ─── KATEGORİ ETİKETLERİ ─── */
const HIB_KATEGORILER = {
  all:      { label: 'Tümü',       renk: null },
  dijital:  { label: 'Dijital',    renk: '#2563eb' },
  arge:     { label: 'Ar-Ge',      renk: '#7c3aed' },
  uretim:   { label: 'Üretim',     renk: '#dc2626' },
  ihracat:  { label: 'İhracat',    renk: '#059669' },
  insan:    { label: 'İnsan Kay.', renk: '#0891b2' }
};

/* ─── TÜR ETİKETLERİ ─── */
const HIB_TURLER = {
  all:          { label: 'Tüm Türler' },
  hibe:         { label: 'Hibe',         renk: '#22c55e' },
  kredi:        { label: 'Kredi',         renk: '#f59e0b' },
  vergi:        { label: 'Vergi Avantajı',renk: '#6366f1' },
  danismanlik:  { label: 'Danışmanlık',  renk: '#0ea5e9' }
};
