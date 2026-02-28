/**
 * data.js — DDX D3A Dijital Dönüşüm Değerlendirme Paneli
 * =========================================================
 * Bu dosya D3A metodolojisine ait tüm soru bankasını (65 soru, 5 boyut)
 * ve örnek firma verilerini (mock data) içermektedir.
 *
 * Kaynak: Boğaziçi Üniversitesi Endüstri 4.0 Platformu — D3A Aracı
 * Boyutlar: Organizasyonel Yapı, Müşteri Yönetimi, Ürün Geliştirme,
 *            Tedarik Zinciri Yönetimi, Üretim Yönetimi
 *
 * Olgunluk Seviyeleri (0–4):
 *   0 — Başlangıç : Hiç veri toplanmıyor ve kullanılmıyor
 *   1 — Temel     : Veri toplanmaya başlanmış ama bütünleşik değil
 *   2 — Gelişen   : Kısmi olarak bütünleşik sistemlere giriliyor
 *   3 — İleri     : Bütünleşik veri analizine dayalı karar destek sistemleri
 *   4 — Lider     : Gerçek zamanlı sensörlerle sürekli bütünleşik veri akışı
 */

'use strict';

/* ─── TÜRKİYE KOBİ ORTALAMASI (D3A 2019-2020, 100 KOBİ) ─── */
const TR_AVERAGES = {
  org:        1.50,
  customer:   1.40,
  product:    1.10,
  supply:     1.55,
  production: 1.35,
  overall:    1.38
};

/* ─── BOYUT TANIMI ─── */
const DIMENSIONS = [
  {
    id: 'org',
    key: 'org',
    label: 'Organizasyonel Yapı',
    shortLabel: 'Org. Yapı',
    icon: '🏢',
    color: '#2563eb',
    questionCount: 12
  },
  {
    id: 'customer',
    key: 'customer',
    label: 'Müşteri Yönetimi',
    shortLabel: 'Müşteri',
    icon: '🤝',
    color: '#059669',
    questionCount: 12
  },
  {
    id: 'product',
    key: 'product',
    label: 'Ürün Geliştirme',
    shortLabel: 'Ürün Gel.',
    icon: '🔧',
    color: '#7c3aed',
    questionCount: 10
  },
  {
    id: 'supply',
    key: 'supply',
    label: 'Tedarik Zinciri Yönetimi',
    shortLabel: 'Tedarik',
    icon: '🚚',
    color: '#dc2626',
    questionCount: 16
  },
  {
    id: 'production',
    key: 'production',
    label: 'Üretim Yönetimi',
    shortLabel: 'Üretim',
    icon: '🏭',
    color: '#ea580c',
    questionCount: 15
  }
];

/* ─── D3A SORU BANKASI ─── */
const D3A_QUESTIONS = {

  /* ══════════════════════════════════════
     BOYUT 1: ORGANİZASYONEL YAPI (12 Soru)
  ══════════════════════════════════════ */
  org: [
    {
      id: 'org_1',
      dimension: 'org',
      number: 1,
      text: 'İşletmenizde yönetim kararları nasıl alınır?',
      levels: [
        'Patron tek başına karar verir',
        'Bölüm yöneticileri ile istişare edilir',
        'Performans verilerine dayalı karar alınır',
        'Entegre sistemlerden gelen verilerle karar alınır',
        'Gerçek zamanlı veri analitiği ve YZ destekli karar alma'
      ]
    },
    {
      id: 'org_2',
      dimension: 'org',
      number: 2,
      text: 'Yazılı bir Stratejik Planınız var mı?',
      levels: [
        'Yok',
        'Genel hedefler belirlenmiş',
        'Yazılı plan var ama paylaşılmamış',
        'Yaygın paylaşılan stratejik yol haritası',
        'Dinamik, veri destekli güncellenen strateji'
      ]
    },
    {
      id: 'org_3',
      dimension: 'org',
      number: 3,
      text: 'Dijitalleşme ile ilgili bir stratejiniz var mı?',
      levels: [
        'Yok',
        'Genel farkındalık var',
        'Bazı dijitalleşme hedefleri belirlenmiş',
        'Kapsamlı dijital dönüşüm yol haritası',
        'Sürekli güncellenen dijital strateji'
      ]
    },
    {
      id: 'org_4',
      dimension: 'org',
      number: 4,
      text: 'İş süreçleriniz tanımlı mı?',
      levels: [
        'Tanımlı değil',
        'Bazı süreçler tanımlı',
        'Çoğu süreç dokümante',
        'Tümü tanımlı ve sisteme entegre',
        'Süreçler otomatik izlenir ve optimize edilir'
      ]
    },
    {
      id: 'org_5',
      dimension: 'org',
      number: 5,
      text: 'Birimler arası işbirliği hangi seviyede?',
      levels: [
        'İşbirliği yok, birimler bağımsız',
        'İhtiyaç halinde informal iletişim',
        'Düzenli toplantılar ve raporlama',
        'Entegre sistem üzerinden veri paylaşımı',
        'Gerçek zamanlı çapraz fonksiyonel işbirliği'
      ]
    },
    {
      id: 'org_6',
      dimension: 'org',
      number: 6,
      text: 'Muhasebe ve finansal kayıtlarınız nasıl tutuluyor?',
      levels: [
        'Manuel / kağıt bazlı',
        'Excel ile takip',
        'Muhasebe yazılımı kullanılıyor',
        'ERP entegre muhasebe',
        'Tam entegre, gerçek zamanlı finansal analitik'
      ]
    },
    {
      id: 'org_7',
      dimension: 'org',
      number: 7,
      text: 'BT / Bilgi Sistemlerinden kim sorumlu?',
      levels: [
        'Kimse sorumlu değil',
        'Dışarıdan destek alınıyor',
        'Yarı zamanlı BT personeli',
        'Tam zamanlı BT departmanı',
        'Stratejik BT yönetimi ve dijital dönüşüm ekibi'
      ]
    },
    {
      id: 'org_8',
      dimension: 'org',
      number: 8,
      text: 'Siber güvenlik sistemleriniz var mı?',
      levels: [
        'Yok',
        'Temel antivirüs',
        'Firewall ve güvenlik yazılımları',
        'Kapsamlı güvenlik politikası ve sistemleri',
        'Proaktif siber güvenlik yönetimi ve izleme'
      ]
    },
    {
      id: 'org_9',
      dimension: 'org',
      number: 9,
      text: 'Şirket dışından anlık veriye ulaşabilir misiniz?',
      levels: [
        'Hayır',
        'Sadece e-posta',
        'Bazı verilere uzaktan erişim',
        'Çoğu veriye mobil/uzaktan erişim',
        'Tüm verilere gerçek zamanlı erişim'
      ]
    },
    {
      id: 'org_10',
      dimension: 'org',
      number: 10,
      text: 'Çalışanların eğitim ve gelişimini nasıl yönetiyorsunuz?',
      levels: [
        'Yönetilmiyor',
        'İhtiyaç halinde eğitim',
        'Yıllık eğitim planı',
        'İhtiyaç analizine dayalı sistematik eğitim',
        'Kişiselleştirilmiş gelişim programları ve takip'
      ]
    },
    {
      id: 'org_11',
      dimension: 'org',
      number: 11,
      text: 'Çalışanların dijital beceri seviyesini geliştirmek için ne yapıyorsunuz?',
      levels: [
        'Hiçbir şey',
        'Zaman zaman bilgilendirme',
        'Temel bilgisayar eğitimleri',
        'Dijital yetkinlik geliştirme programları',
        'Sürekli dijital öğrenme kültürü'
      ]
    },
    {
      id: 'org_12',
      dimension: 'org',
      number: 12,
      text: 'Veri kullanım ve yönetim seviyeniz nedir?',
      levels: [
        'Veri toplanmıyor',
        'Manuel veri toplama',
        'Kısmi dijital veri toplama',
        'Entegre veri yönetimi',
        'İleri analitik ve YZ destekli veri yönetimi'
      ]
    }
  ],

  /* ══════════════════════════════════════
     BOYUT 2: MÜŞTERİ YÖNETİMİ (12 Soru)
  ══════════════════════════════════════ */
  customer: [
    {
      id: 'customer_1',
      dimension: 'customer',
      number: 1,
      text: 'Satış ve pazarlama faaliyetlerinizi nasıl yürütüyorsunuz?',
      levels: [
        'Kişisel ilişkiler ile',
        'Temel web sitesi ve fuarlar',
        'Dijital pazarlama başlangıcı',
        'Çok kanallı dijital pazarlama',
        'Veri odaklı, kişiselleştirilmiş pazarlama'
      ]
    },
    {
      id: 'customer_2',
      dimension: 'customer',
      number: 2,
      text: 'Satış tahminlerinizi nasıl yaparsınız?',
      levels: [
        'Tahmin yapılmıyor',
        'Sezgisel tahmin',
        'Geçmiş verilere dayalı tahmin',
        'İstatistiksel modeller ile tahmin',
        'YZ destekli tahminleme'
      ]
    },
    {
      id: 'customer_3',
      dimension: 'customer',
      number: 3,
      text: 'Satış verileri işletmenin diğer birimleri ile nasıl paylaşılıyor?',
      levels: [
        'Paylaşılmıyor',
        'Sözlü/informal paylaşım',
        'Excel raporları ile',
        'ERP üzerinden otomatik paylaşım',
        'Gerçek zamanlı dashboard ve entegrasyon'
      ]
    },
    {
      id: 'customer_4',
      dimension: 'customer',
      number: 4,
      text: 'Fiyat tekliflerinizi nasıl oluşturursunuz?',
      levels: [
        'Manuel hesaplama',
        'Excel ile hesaplama',
        'Teklif yazılımı',
        'ERP entegre otomatik teklif',
        'Dinamik fiyatlandırma ve otomatik teklif'
      ]
    },
    {
      id: 'customer_5',
      dimension: 'customer',
      number: 5,
      text: 'Müşterileriniz dijital ortamlar üzerinden ne yapabilir?',
      levels: [
        'Hiçbir şey',
        'Web sitesinden bilgi alabilir',
        'Online sipariş verebilir',
        'Sipariş takibi ve self-servis',
        'Tam dijital müşteri deneyimi'
      ]
    },
    {
      id: 'customer_6',
      dimension: 'customer',
      number: 6,
      text: 'Müşteri görüşmeleri ve bilgilerini nasıl kaydedersiniz?',
      levels: [
        'Kayıt tutulmuyor',
        'Not defteri / Excel',
        'Basit CRM kullanımı',
        'Kapsamlı CRM sistemi',
        'Entegre CRM ve müşteri analitiği'
      ]
    },
    {
      id: 'customer_7',
      dimension: 'customer',
      number: 7,
      text: 'Nasıl sipariş alırsınız?',
      levels: [
        'Telefon / yüz yüze',
        'E-posta ile',
        'Online form / portal',
        'Entegre sipariş sistemi',
        'Otomatik sipariş ve EDI entegrasyonu'
      ]
    },
    {
      id: 'customer_8',
      dimension: 'customer',
      number: 8,
      text: 'Bayi ağınızı nasıl takip ediyorsunuz?',
      levels: [
        'Bayi yok / takip yok',
        'Telefon ile iletişim',
        'Excel ile takip',
        'Portal üzerinden takip',
        'Entegre bayi yönetim sistemi'
      ]
    },
    {
      id: 'customer_9',
      dimension: 'customer',
      number: 9,
      text: 'Müşteri projelerini nasıl takip ediyorsunuz?',
      levels: [
        'Takip yok',
        'Manuel takip',
        'Excel / basit araçlar',
        'Proje yönetim yazılımı',
        'Entegre proje ve müşteri yönetimi'
      ]
    },
    {
      id: 'customer_10',
      dimension: 'customer',
      number: 10,
      text: 'Satış ekibinizin performansını nasıl takip ediyorsunuz?',
      levels: [
        'Takip yok',
        'Genel gözlem',
        'Excel raporları',
        'CRM üzerinden takip',
        'Gerçek zamanlı performans analitiği'
      ]
    },
    {
      id: 'customer_11',
      dimension: 'customer',
      number: 11,
      text: 'Distribütör performansını nasıl takip ediyorsunuz?',
      levels: [
        'Distribütör yok / takip yok',
        'Genel değerlendirme',
        'Satış raporları ile',
        'Portal üzerinden takip',
        'Entegre performans yönetimi'
      ]
    },
    {
      id: 'customer_12',
      dimension: 'customer',
      number: 12,
      text: 'Müşteri geri bildirimleri, iade, teknik servis ve şikayetleri nasıl takip edersiniz?',
      levels: [
        'Takip yok',
        'Manuel kayıt',
        'Excel ile takip',
        'Servis/destek yazılımı',
        'Entegre müşteri deneyimi yönetimi'
      ]
    }
  ],

  /* ══════════════════════════════════════
     BOYUT 3: ÜRÜN GELİŞTİRME (10 Soru)
  ══════════════════════════════════════ */
  product: [
    {
      id: 'product_1',
      dimension: 'product',
      number: 1,
      text: 'Ür-Ge veya Ar-Ge bölümünüz var mı?',
      levels: [
        'Yok',
        'Gayri resmi Ür-Ge çalışmaları',
        'Ür-Ge birimi var',
        'Resmi Ar-Ge merkezi',
        'Ar-Ge merkezi + dış işbirlikleri'
      ]
    },
    {
      id: 'product_2',
      dimension: 'product',
      number: 2,
      text: 'Patentiniz ve/veya patent başvurunuz var mı?',
      levels: [
        'Yok',
        'Farkındalık var ama başvuru yok',
        '1-2 patent/başvuru',
        'Aktif patent portföyü',
        'Stratejik fikri mülkiyet yönetimi'
      ]
    },
    {
      id: 'product_3',
      dimension: 'product',
      number: 3,
      text: 'Ürün geliştirmede akademik kuruluşlarla işbirliği yapıyor musunuz?',
      levels: [
        'Hayır',
        'Zaman zaman danışmanlık',
        'Proje bazlı işbirliği',
        'Sürekli işbirliği protokolleri',
        'Ortak Ar-Ge ve teknoloji transferi'
      ]
    },
    {
      id: 'product_4',
      dimension: 'product',
      number: 4,
      text: 'Dış destekli Ar-Ge projeniz var mı?',
      levels: [
        'Yok',
        'Başvuru düşünülüyor',
        '1-2 destekli proje',
        'Düzenli destek kullanımı',
        'Çoklu kaynaklardan stratejik Ar-Ge finansmanı'
      ]
    },
    {
      id: 'product_5',
      dimension: 'product',
      number: 5,
      text: 'Ürün tasarım/geliştirme süreciniz nasıl?',
      levels: [
        'Müşteri talebi ile reaktif',
        'Temel tasarım araçları',
        'CAD/CAM kullanımı',
        'Dijital tasarım ve simülasyon',
        'Dijital ikiz ve sanal prototipleme'
      ]
    },
    {
      id: 'product_6',
      dimension: 'product',
      number: 6,
      text: 'Ürün geliştirmeye kimler dahil edilir?',
      levels: [
        'Sadece patron',
        'Üretim ekibi',
        'Çapraz fonksiyonel ekip',
        'Müşteri dahil co-creation',
        'Ekosistem genelinde açık inovasyon'
      ]
    },
    {
      id: 'product_7',
      dimension: 'product',
      number: 7,
      text: 'Ürünlerdeki teknolojileri üretiyor musunuz, hazır mı alıyorsunuz?',
      levels: [
        'Tamamen hazır alım',
        'Çoğunlukla hazır alım',
        'Kısmi kendi üretimi',
        'Çoğunlukla kendi üretimi',
        'Kendi teknolojisini geliştiren ve satan'
      ]
    },
    {
      id: 'product_8',
      dimension: 'product',
      number: 8,
      text: 'Ürünlerinizde sensör, chip gibi veri toplama donanımı var mı?',
      levels: [
        'Yok',
        'Düşünülüyor',
        'Bazı ürünlerde var',
        'Çoğu üründe var',
        'Tüm ürünler bağlantılı (IoT)'
      ]
    },
    {
      id: 'product_9',
      dimension: 'product',
      number: 9,
      text: 'Yeni ürün/hizmet/süreç geliştirme ihtiyacı nasıl belirlenir?',
      levels: [
        'Reaktif / talep üzerine',
        'Genel pazar gözlemi',
        'Sistematik pazar araştırması',
        'Veri analizi ile ihtiyaç tespiti',
        'Proaktif, veri ve trend odaklı inovasyon'
      ]
    },
    {
      id: 'product_10',
      dimension: 'product',
      number: 10,
      text: 'Üründen toplanan veriyle yeni ürün/hizmet yaratıyor musunuz?',
      levels: [
        'Hayır',
        'Düşünülüyor',
        'Basit veri kullanımı',
        'Veriden yeni hizmet modelleri',
        'Veri odaklı iş modeli dönüşümü'
      ]
    }
  ],

  /* ══════════════════════════════════════
     BOYUT 4: TEDARİK ZİNCİRİ YÖNETİMİ (16 Soru)
  ══════════════════════════════════════ */
  supply: [
    {
      id: 'supply_1',
      dimension: 'supply',
      number: 1,
      text: 'Üretim planlama nasıl yapılır?',
      levels: [
        'Planlama yok, siparişe göre',
        'Manuel planlama',
        'Excel ile planlama',
        'MRP/ERP ile planlama',
        'YZ destekli dinamik planlama'
      ]
    },
    {
      id: 'supply_2',
      dimension: 'supply',
      number: 2,
      text: 'Malzeme ihtiyaç planlaması nasıl yapılır?',
      levels: [
        'Manuel / sezgisel',
        'Excel listeler',
        'MRP sistemi',
        'ERP entegre MRP',
        'Otomatik talep tahminli planlama'
      ]
    },
    {
      id: 'supply_3',
      dimension: 'supply',
      number: 3,
      text: 'Tedarikçi seçimi ve değerlendirmesi nasıl yapılır?',
      levels: [
        'Alışkanlığa dayalı',
        'Fiyat karşılaştırması',
        'Çoklu kriter değerlendirme',
        'Sistematik tedarikçi yönetimi',
        'Stratejik tedarikçi iş ortaklığı'
      ]
    },
    {
      id: 'supply_4',
      dimension: 'supply',
      number: 4,
      text: 'Tedarikçilerinizle veri paylaşımı yapıyor musunuz?',
      levels: [
        'Hayır',
        'Telefon/e-posta ile',
        'Portal üzerinden',
        'EDI/API entegrasyonu',
        'Gerçek zamanlı tedarik zinciri görünürlüğü'
      ]
    },
    {
      id: 'supply_5',
      dimension: 'supply',
      number: 5,
      text: 'Satın alma süreciniz nasıl işler?',
      levels: [
        'Telefon ile sipariş',
        'E-posta ile sipariş',
        'Satın alma yazılımı',
        'ERP entegre satın alma',
        'Otomatik satın alma ve onay akışları'
      ]
    },
    {
      id: 'supply_6',
      dimension: 'supply',
      number: 6,
      text: 'Stok yönetiminiz nasıl?',
      levels: [
        'Manuel sayım',
        'Excel ile takip',
        'Barkod sistemi',
        'ERP entegre stok yönetimi',
        'Gerçek zamanlı stok optimizasyonu'
      ]
    },
    {
      id: 'supply_7',
      dimension: 'supply',
      number: 7,
      text: 'Depo yönetiminiz nasıl?',
      levels: [
        'Düzensiz depolama',
        'Temel raf sistemi',
        'Lokasyon takipli depo',
        'WMS (Depo Yönetim Sistemi)',
        'Otomatik depo yönetimi'
      ]
    },
    {
      id: 'supply_8',
      dimension: 'supply',
      number: 8,
      text: 'Gelen malzeme kabul süreci nasıl?',
      levels: [
        'Kontrolsüz kabul',
        'Görsel kontrol',
        'Kalite kontrol prosedürü',
        'Dijital kabul ve kayıt',
        'Otomatik kalite kontrol ve kayıt'
      ]
    },
    {
      id: 'supply_9',
      dimension: 'supply',
      number: 9,
      text: 'Sevkiyat süreciniz nasıl yönetilir?',
      levels: [
        'Manuel organizasyon',
        'Temel planlama',
        'Sevkiyat yazılımı',
        'ERP entegre sevkiyat',
        'Optimize ve takipli lojistik'
      ]
    },
    {
      id: 'supply_10',
      dimension: 'supply',
      number: 10,
      text: 'Lojistik maliyetlerinizi nasıl takip ediyorsunuz?',
      levels: [
        'Takip yok',
        'Genel maliyet takibi',
        'Detaylı maliyet analizi',
        'Sistem bazlı maliyet yönetimi',
        'Gerçek zamanlı lojistik optimizasyonu'
      ]
    },
    {
      id: 'supply_11',
      dimension: 'supply',
      number: 11,
      text: 'Tedarik zincirinde izlenebilirlik seviyeniz nedir?',
      levels: [
        'İzlenebilirlik yok',
        'Kısmi lot takibi',
        'Lot bazlı izlenebilirlik',
        'Uçtan uca izlenebilirlik',
        'Blockchain destekli tam izlenebilirlik'
      ]
    },
    {
      id: 'supply_12',
      dimension: 'supply',
      number: 12,
      text: 'Talep tahmini nasıl yapılır?',
      levels: [
        'Yapılmıyor',
        'Sezgisel tahmin',
        'Geçmiş veriye dayalı',
        'İstatistiksel modeller',
        'YZ destekli tahmin'
      ]
    },
    {
      id: 'supply_13',
      dimension: 'supply',
      number: 13,
      text: 'Dış lojistik hizmet alımı nasıl yönetilir?',
      levels: [
        'Yönetilmiyor',
        'Tek tedarikçi ilişkisi',
        'Çoklu tedarikçi karşılaştırması',
        'Performans bazlı yönetim',
        'Stratejik lojistik ortaklığı'
      ]
    },
    {
      id: 'supply_14',
      dimension: 'supply',
      number: 14,
      text: 'Gümrük ve dış ticaret süreçleriniz nasıl yönetilir?',
      levels: [
        'Dış ticaret yok / manuel',
        'Gümrükçü aracılığıyla',
        'Kısmi dijital takip',
        'Entegre dış ticaret yönetimi',
        'Otomatik uyum ve dijital gümrük'
      ]
    },
    {
      id: 'supply_15',
      dimension: 'supply',
      number: 15,
      text: 'Tedarik zinciri riskleri nasıl yönetilir?',
      levels: [
        'Risk yönetimi yok',
        'Reaktif yaklaşım',
        'Temel risk değerlendirmesi',
        'Sistematik risk yönetimi',
        'Proaktif ve prediktif risk yönetimi'
      ]
    },
    {
      id: 'supply_16',
      dimension: 'supply',
      number: 16,
      text: 'Tersine lojistik (iade, geri dönüşüm) nasıl yönetilir?',
      levels: [
        'Yönetilmiyor',
        'Ad hoc iade yönetimi',
        'Tanımlı iade süreci',
        'Dijital iade yönetimi',
        'Döngüsel ekonomi entegrasyonu'
      ]
    }
  ],

  /* ══════════════════════════════════════
     BOYUT 5: ÜRETİM YÖNETİMİ (15 Soru)
  ══════════════════════════════════════ */
  production: [
    {
      id: 'production_1',
      dimension: 'production',
      number: 1,
      text: 'İş emirleri nasıl oluşturulur ve takip edilir?',
      levels: [
        'Sözlü talimat',
        'Kağıt bazlı iş emri',
        'Excel ile iş emri',
        'ERP üzerinden iş emri',
        'Otomatik iş emri ve gerçek zamanlı takip'
      ]
    },
    {
      id: 'production_2',
      dimension: 'production',
      number: 2,
      text: 'Üretim çizelgeleme nasıl yapılır?',
      levels: [
        'Çizelgeleme yok',
        'Manuel çizelge',
        'Excel çizelgeleme',
        'APS/MES sistemi',
        'YZ destekli dinamik çizelgeleme'
      ]
    },
    {
      id: 'production_3',
      dimension: 'production',
      number: 3,
      text: 'Makine duruşları nasıl takip edilir?',
      levels: [
        'Takip yok',
        'Manuel kayıt',
        'Operatör girişli dijital kayıt',
        'Otomatik duruş kaydı',
        'Kestirimci bakım ile önceden tespit'
      ]
    },
    {
      id: 'production_4',
      dimension: 'production',
      number: 4,
      text: 'OEE (Genel Ekipman Etkinliği) ölçüyor musunuz?',
      levels: [
        'Hayır',
        'Manuel hesaplama',
        'Periyodik ölçüm',
        'Sürekli dijital ölçüm',
        'Gerçek zamanlı OEE ve otomatik optimizasyon'
      ]
    },
    {
      id: 'production_5',
      dimension: 'production',
      number: 5,
      text: 'Üretim sahasında malzeme hareketleri nasıl takip edilir?',
      levels: [
        'Takip yok',
        'Manuel sayım',
        'Barkod/RFID ile takip',
        'MES entegre takip',
        'Gerçek zamanlı lokasyon takibi'
      ]
    },
    {
      id: 'production_6',
      dimension: 'production',
      number: 6,
      text: 'Kalite kontrol nasıl yapılır?',
      levels: [
        'Kontrolsüz',
        'Son kontrol',
        'Proses içi kontrol',
        'İstatistiksel kalite kontrol (SPC)',
        'Otomatik görüntü/sensör bazlı kalite kontrol'
      ]
    },
    {
      id: 'production_7',
      dimension: 'production',
      number: 7,
      text: 'Kalite verileri nasıl kayıt altına alınır?',
      levels: [
        'Kayıt yok',
        'Kağıt bazlı kayıt',
        'Excel ile kayıt',
        'Kalite yönetim sistemi',
        'Entegre kalite analitiği'
      ]
    },
    {
      id: 'production_8',
      dimension: 'production',
      number: 8,
      text: 'Bakım yönetimi nasıl yapılır?',
      levels: [
        'Arıza olunca müdahale',
        'Periyodik bakım planı (kağıt)',
        'Dijital bakım planı',
        'CMMS/EAM sistemi',
        'Kestirimci (prediktif) bakım'
      ]
    },
    {
      id: 'production_9',
      dimension: 'production',
      number: 9,
      text: 'Enerji tüketimi nasıl takip edilir?',
      levels: [
        'Takip yok',
        'Fatura bazlı genel takip',
        'Sayaç bazlı takip',
        'Makine bazlı enerji izleme',
        'Gerçek zamanlı enerji optimizasyonu'
      ]
    },
    {
      id: 'production_10',
      dimension: 'production',
      number: 10,
      text: 'Üretim sahası veri toplama seviyesi nedir?',
      levels: [
        'Veri toplanmıyor',
        'Manuel veri toplama',
        'Kısmi sensör/PLC verisi',
        'Yaygın sensör ağı',
        'Tam dijital ikiz ve IoT'
      ]
    },
    {
      id: 'production_11',
      dimension: 'production',
      number: 11,
      text: 'Üretim makinelerinin birbirleriyle iletişimi var mı?',
      levels: [
        'Yok',
        'Manuel veri aktarımı',
        'Kısmi otomasyon',
        'SCADA/MES entegrasyonu',
        'Tam bağlantılı akıllı fabrika'
      ]
    },
    {
      id: 'production_12',
      dimension: 'production',
      number: 12,
      text: 'Üretimde robot veya otomasyon kullanıyor musunuz?',
      levels: [
        'Hayır',
        'Basit otomasyon',
        'CNC/PLC bazlı otomasyon',
        'Endüstriyel robot kullanımı',
        'Cobot ve esnek otomasyon'
      ]
    },
    {
      id: 'production_13',
      dimension: 'production',
      number: 13,
      text: 'Üretim performans raporlaması nasıl yapılır?',
      levels: [
        'Yapılmıyor',
        'Aylık genel rapor',
        'Haftalık detaylı rapor',
        'Günlük dijital rapor',
        'Gerçek zamanlı dashboard'
      ]
    },
    {
      id: 'production_14',
      dimension: 'production',
      number: 14,
      text: 'İş güvenliği ve çevre yönetimi dijitalleşme seviyesi?',
      levels: [
        'Manuel/kağıt bazlı',
        'Temel dijital kayıt',
        'İSG yazılımı',
        'Entegre İSG yönetim sistemi',
        'IoT destekli proaktif güvenlik'
      ]
    },
    {
      id: 'production_15',
      dimension: 'production',
      number: 15,
      text: 'Üretim süreçlerinde standartlaşma seviyesi?',
      levels: [
        'Standart yok',
        'Temel iş talimatları',
        'Dokümante prosedürler',
        'Dijital standart iş talimatları',
        'Dinamik, veri destekli süreç standartları'
      ]
    }
  ]
};

/* ─── TÜM SORULAR DÜZ LİSTE (toplam 65) ─── */
const ALL_QUESTIONS = [
  ...D3A_QUESTIONS.org,
  ...D3A_QUESTIONS.customer,
  ...D3A_QUESTIONS.product,
  ...D3A_QUESTIONS.supply,
  ...D3A_QUESTIONS.production
];

/* ─── MOCK FİRMA VERİLERİ ─── */
const MOCK_COMPANIES = [
  {
    id: 1,
    name: 'Özdemir Tekstil A.Ş.',
    sector: 'Tekstil Ürünleri İmalatı',
    nace: '13.20',
    city: 'Bursa',
    district: 'Nilüfer',
    employees: 85,
    revenue: '25M TL',
    contactPerson: 'Ahmet Özdemir',
    contactTitle: 'Genel Müdür',
    contactPhone: '0224 xxx xx xx',
    contactEmail: 'ahmet@ozdemirtekstil.com',
    status: 'completed',
    assessmentDate: '2026-02-15',
    consultant: 'Murat Bulus'
  },
  {
    id: 2,
    name: 'Kale Metal San. Tic. Ltd. Şti.',
    sector: 'Fabrikasyon Metal Ürünleri İmalatı',
    nace: '25.11',
    city: 'Bursa',
    district: 'Kestel',
    employees: 120,
    revenue: '45M TL',
    contactPerson: 'Mehmet Kale',
    contactTitle: 'Fabrika Müdürü',
    contactPhone: '0224 xxx xx xx',
    contactEmail: 'mehmet@kalemetal.com',
    status: 'in_progress',
    assessmentDate: null,
    consultant: 'Murat Bulus'
  },
  {
    id: 3,
    name: 'Nilüfer Gıda Ltd. Şti.',
    sector: 'Gıda Ürünleri İmalatı',
    nace: '10.73',
    city: 'Bursa',
    district: 'Nilüfer',
    employees: 45,
    revenue: '12M TL',
    contactPerson: 'Ayşe Yılmaz',
    contactTitle: 'İşletme Sahibi',
    contactPhone: '0224 xxx xx xx',
    contactEmail: 'ayse@nilufergida.com',
    status: 'new',
    assessmentDate: null,
    consultant: 'Murat Bulus'
  }
];

/* ─── MOCK CEVAP VERİLERİ ─── */

/**
 * Firma 1 — Özdemir Tekstil A.Ş. (TAMAMLANDI)
 * 65 sorunun tamamı cevaplanmış. Gerçekçi seviyeler: genellikle 0–2, birkaç 3.
 * Tekstil firması → muhasebe yazılımı, barkod stok takibi, fuar katılımı gibi
 * orta düzey dijitalleşme profili.
 */
const MOCK_ANSWERS_1 = {
  // Boyut 1: Organizasyonel Yapı (12 soru)
  org_1:  2,  // Performans verilerine dayalı karar
  org_2:  1,  // Genel hedefler belirlenmiş
  org_3:  1,  // Genel farkındalık var
  org_4:  2,  // Çoğu süreç dokümante
  org_5:  1,  // İhtiyaç halinde informal iletişim
  org_6:  3,  // ERP entegre muhasebe ✓ (3)
  org_7:  1,  // Dışarıdan destek alınıyor
  org_8:  2,  // Firewall ve güvenlik yazılımları
  org_9:  2,  // Bazı verilere uzaktan erişim
  org_10: 2,  // Yıllık eğitim planı
  org_11: 1,  // Zaman zaman bilgilendirme
  org_12: 1,  // Manuel veri toplama

  // Boyut 2: Müşteri Yönetimi (12 soru)
  customer_1:  2,  // Dijital pazarlama başlangıcı
  customer_2:  1,  // Sezgisel tahmin
  customer_3:  2,  // Excel raporları ile
  customer_4:  2,  // Teklif yazılımı
  customer_5:  1,  // Web sitesinden bilgi alabilir
  customer_6:  1,  // Not defteri / Excel
  customer_7:  1,  // E-posta ile
  customer_8:  0,  // Bayi yok / takip yok
  customer_9:  2,  // Excel / basit araçlar
  customer_10: 1,  // Genel gözlem
  customer_11: 0,  // Distribütör yok / takip yok
  customer_12: 1,  // Manuel kayıt

  // Boyut 3: Ürün Geliştirme (10 soru)
  product_1:  1,  // Gayri resmi Ür-Ge çalışmaları
  product_2:  0,  // Patent yok
  product_3:  0,  // Akademik işbirliği yok
  product_4:  1,  // Başvuru düşünülüyor
  product_5:  2,  // CAD/CAM kullanımı
  product_6:  2,  // Çapraz fonksiyonel ekip
  product_7:  1,  // Çoğunlukla hazır alım
  product_8:  0,  // Sensör/chip yok
  product_9:  1,  // Genel pazar gözlemi
  product_10: 0,  // Ürün verisi kullanılmıyor

  // Boyut 4: Tedarik Zinciri (16 soru)
  supply_1:  2,  // Excel ile planlama
  supply_2:  2,  // MRP sistemi
  supply_3:  2,  // Çoklu kriter değerlendirme
  supply_4:  1,  // Telefon/e-posta ile
  supply_5:  1,  // E-posta ile sipariş
  supply_6:  3,  // ERP entegre stok yönetimi ✓ (3)
  supply_7:  2,  // Lokasyon takipli depo
  supply_8:  2,  // Kalite kontrol prosedürü
  supply_9:  1,  // Temel planlama
  supply_10: 1,  // Genel maliyet takibi
  supply_11: 2,  // Lot bazlı izlenebilirlik
  supply_12: 1,  // Sezgisel tahmin
  supply_13: 2,  // Çoklu tedarikçi karşılaştırması
  supply_14: 1,  // Gümrükçü aracılığıyla
  supply_15: 1,  // Reaktif yaklaşım
  supply_16: 1,  // Ad hoc iade yönetimi

  // Boyut 5: Üretim Yönetimi (15 soru)
  production_1:  2,  // Excel ile iş emri
  production_2:  2,  // Excel çizelgeleme
  production_3:  1,  // Manuel kayıt
  production_4:  1,  // Manuel hesaplama
  production_5:  2,  // Barkod/RFID ile takip
  production_6:  2,  // Proses içi kontrol
  production_7:  2,  // Excel ile kayıt
  production_8:  2,  // Dijital bakım planı
  production_9:  1,  // Fatura bazlı genel takip
  production_10: 1,  // Manuel veri toplama
  production_11: 0,  // Makine iletişimi yok
  production_12: 3,  // CNC/PLC bazlı otomasyon (tekstil makineleri) — aslında 2 (CNC) ama 3 de olabilir
  production_13: 2,  // Haftalık detaylı rapor
  production_14: 2,  // İSG yazılımı
  production_15: 2   // Dokümante prosedürler
};

/**
 * Firma 2 — Kale Metal San. Tic. Ltd. Şti. (DEVAM EDİYOR)
 * Sadece Boyut 1 (Org) ve Boyut 2 (Müşteri) doldurulmuş.
 * Metal sanayi firması → biraz daha teknik, makine yoğun.
 */
const MOCK_ANSWERS_2 = {
  // Boyut 1: Organizasyonel Yapı (12 soru)
  org_1:  2,
  org_2:  2,
  org_3:  1,
  org_4:  2,
  org_5:  2,
  org_6:  3,
  org_7:  2,
  org_8:  2,
  org_9:  2,
  org_10: 1,
  org_11: 1,
  org_12: 2,

  // Boyut 2: Müşteri Yönetimi (12 soru)
  customer_1:  1,
  customer_2:  1,
  customer_3:  1,
  customer_4:  2,
  customer_5:  1,
  customer_6:  2,
  customer_7:  1,
  customer_8:  0,
  customer_9:  1,
  customer_10: 1,
  customer_11: 0,
  customer_12: 2
};

/**
 * Firma 3 — Nilüfer Gıda Ltd. Şti. (YENİ)
 * Henüz değerlendirme başlatılmamış — boş cevaplar.
 */
const MOCK_ANSWERS_3 = {};

/* ─── TÜM MOCK CEVAPLAR (firma ID'ye göre) ─── */
const MOCK_ANSWERS = {
  1: MOCK_ANSWERS_1,
  2: MOCK_ANSWERS_2,
  3: MOCK_ANSWERS_3
};

/* ─── SEKTÖR LİSTESİ (Bursa imalat odaklı) ─── */
const SECTORS = [
  { label: 'Gıda Ürünleri İmalatı',                nace: '10' },
  { label: 'Tekstil Ürünleri İmalatı',             nace: '13' },
  { label: 'Giyim Eşyaları İmalatı',               nace: '14' },
  { label: 'Kauçuk ve Plastik Ürünler İmalatı',    nace: '22' },
  { label: 'Ana Metal Sanayi',                      nace: '24' },
  { label: 'Fabrikasyon Metal Ürünleri İmalatı',   nace: '25' },
  { label: 'Makine ve Ekipman İmalatı',             nace: '28' },
  { label: 'Motorlu Kara Taşıtları İmalatı',       nace: '29' },
  { label: 'Mobilya İmalatı',                       nace: '31' },
  { label: 'Kimyasal Ürün İmalatı',                nace: '20' },
  { label: 'Elektrikli Teçhizat İmalatı',          nace: '27' },
  { label: 'Diğer İmalat',                          nace: '32' }
];

/* ─── DURUM ETİKETLERİ ─── */
const STATUS_LABELS = {
  completed:   { text: 'Tamamlandı',    icon: '✅', cssClass: 'status--completed' },
  in_progress: { text: 'Devam Ediyor', icon: '⏳', cssClass: 'status--progress'  },
  new:         { text: 'Yeni',          icon: '🆕', cssClass: 'status--new'       }
};

/* ─── SEVIYE ETİKETLERİ ─── */
const LEVEL_LABELS = ['Başlangıç', 'Temel', 'Gelişen', 'İleri', 'Lider'];
const LEVEL_COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6'];
const LEVEL_EMOJIS = ['🔴', '🟠', '🟡', '🟢', '🔵'];
