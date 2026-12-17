# Hilal ve Haç — 1190 | Mobil UI/UX değerlendirmesi

## 1. Genel değerlendirme

Mevcut arayüzün tarihî kimliği güçlü. Kahverengi yüzeyler, altın süslemeler ve başlık tipografisi oyunun dönemini hissettiriyor. Ancak 10 numaralı yeni harita taslağıyla birlikte arayüzün görsel kalite seviyesi geride kalıyor.

**Önerdiğim tasarım yönü, Selçuklu saray estetiğini sadeleştirilmiş bronz, koyu ceviz ve petrol yeşili yüzeylerle birleştirmek.** Harita detaylı ve canlı kalırken arayüz daha sakin, okunabilir ve zarif olmalı.

- **Mevcut arayüz genel puanı — 5,5/10**
- **Yeni harita görsel yönü — 9/10**
- **Yeni harita taslağındaki arayüz — 7,5/10**

En büyük kalite artışı ikonlardan, bilgi hiyerarşisinden ve panel mimarisinden gelecek.

---

## 2. Ekran bazında değerlendirme

Puanlar görsel kalite, kullanılabilirlik, okunabilirlik ve 812×375 ekran uyumu birlikte değerlendirilerek verilmiştir. Dokunma alanları ekran görüntülerindeki görünür boyutlardan tahmin edilmiştir.

| Ekran | Puan | En büyük 3 sorun |
|---|---:|---|
| **01 — Harita HUD** | **5/10** | ① Üst çubuk aşırı yoğun. ② Minimap haritanın önemli bölümünü kapatıyor. ③ Emoji ve küçük ikonlar görsel bütünlüğü bozuyor. |
| **02 — Şehir** | **5,5/10** | ① Panel gereğinden geniş. ② Üretim, depo ve inşaat alanları benzer ağırlıkta. ③ Asıl bina işlemleri ilk görünümün altında kalıyor. |
| **03 — Komutanlar** | **4,5/10** | ① Uzun açıklama paragrafı ekranı tüketiyor. ② Komutan portresi çok küçük. ③ Seviye, kademe, saygı ve hareket bilgileri birbirine karışıyor. |
| **04 — Görevler** | **6,5/10** | ① Ödül alma düğmeleri çok küçük. ② Ödül ikonları zor okunuyor. ③ Tamamlanmış görevler yeterince ayrışmıyor. |
| **05 — Zafer Yolları** | **6/10** | ① Dört sekme fazla süslü. ② Zafer koşulları uzun metinlerde kayboluyor. ③ İlerleme ve eksik koşulların görsel ayrımı zayıf. |
| **06 — Cephanelik** | **4/10** | ① Boş durum tasarımı yok. ② Büyük panel yalnızca iki paragraf gösteriyor. ③ Eşya türleri ve nadirlikler görsel olarak anlatılmıyor. |
| **07 — Hazine** | **5,5/10** | ① Ürünler ekranın solunda sıkışmış. ② Sandıkların değer farkı hissedilmiyor. ③ Fiyat, ürün ve kaynak miktarı aynı görsel ağırlıkta. |
| **08 — Altıgen paneli** | **7/10** | ① Küçük ve yoğun istatistikler. ② Savunma ikonları birbirinden zor ayırt ediliyor. ③ Eylemin neden kullanılamadığı yeterince belirgin değil. |
| **09 — Savaş raporu** | **5/10** | ① Sayılar karşılaştırmaya uygun hizalanmamış. ② Önce/sonra değerlerini takip etmek zor. ③ Sonuç ve toplam kayıplar yeterince öne çıkmıyor. |
| **10 — Yeni harita taslağı** | **7,5/10** | ① Mevcut HUD bilgilerinin önemli kısmı eksik. ② Sağ menü ikonlarının anlamı ve mevcut işlevlerle eşleşmesi belirsiz. ③ Telefon ölçeğinde bazı düğmeler küçük kalıyor. |

**En iyi başlangıç noktası 08 numaralı ekran.** Harita ile paneli aynı anda göstermesi, yeni tasarım sisteminin temelini oluşturabilir.

---

# 3. Genel tasarım sistemi

## 3.1. Renk paleti

Yeni haritadaki sıcak toprak, taş, çimen ve turkuaz kubbe renklerini arayüze taşırdım.

| Kullanım | Renk | HEX |
|---|---|---|
| Ana panel | Koyu ceviz | `#251D17` |
| Kart yüzeyi | Sıcak kahve | `#342B24` |
| Yükseltilmiş yüzey | Açık ceviz | `#46382B` |
| İnce çerçeve | Eskitilmiş bronz | `#82613A` |
| Ana vurgu | Antik altın | `#E8BB65` |
| Işık yansıması | Şampanya altını | `#FFE3A1` |
| Ana metin | Sıcak fildişi | `#FFF3D9` |
| İkincil metin | Açık parşömen | `#D4C5AD` |
| Seçili durum | Selçuklu petrol yeşili | `#165650` |
| Olumlu durum | Açık yeşim | `#83D6AF` |
| Bildirim | Koyu mercan | `#A8312C` |
| Uyarı | Açık mercan | `#FF9680` |
| Elmas | Buz mavisi | `#86D9FF` |

### Kullanım prensibi

- **%70** koyu ve sakin yüzeyler.
- **%20** metinler, ikonlar ve ikincil yüzeyler.
- **%10** altın, turkuaz ve durum renkleri.
- Altın özellikle ana eylemlerde ve önemli değerlerde kullanılmalı.
- Kırmızı yalnızca bildirim, kayıp ve kritik durumlarda kullanılmalı.
- Petrol yeşili oyunun ayırt edici arayüz rengi olmalı.

Mevcut ekrandaki sürekli altın çerçeve kullanımını yaklaşık yarı yarıya azaltırdım.

Önerilen ana metin ve kart yüzeyi yaklaşık **12,6:1**, ikincil metin ve kart yüzeyi ise **8,2:1** kontrast sağlıyor.

## 3.2. Tipografi

Cinzel'in tarihî karakterini korurdum. Kullanım alanını başlıklarla sınırlandırırdım.

| Alan | Yazı tipi | Boyut | Ağırlık |
|---|---|---:|---:|
| Panel başlığı | Cinzel | 19–20 px | 700 |
| Bölüm başlığı | Cinzel | 15–16 px | 600 |
| Kart başlığı | Source Sans 3 | 16 px | 700 |
| Ana metin | Source Sans 3 | 14 px | 400 |
| İkincil açıklama | Source Sans 3 | 13 px | 400 |
| Kaynak miktarı | Source Sans 3 | 15–16 px | 700 |
| Buton | Source Sans 3 | 14–15 px | 600 |
| Menü etiketi | Source Sans 3 | 11–12 px | 600 |
| Küçük durum bilgisi | Source Sans 3 | 11 px | 600 |

**Türkçe metinler için kurallar**

- Gövde metninde tamamı büyük harf kullanılmamalı.
- `İ, ı, Ş, Ğ, Ç, Ö, Ü` karakterlerini içeren font dosyaları kullanılmalı.
- Sayısal değerlerde `font-variant-numeric: tabular-nums` uygulanmalı.
- Satır yüksekliği gövde metninde 1,3–1,4 olmalı.
- Uzun görev ve şehir adlarına iki satır hakkı verilmeli.
- Kritik kaynak miktarları ve fiyatlar kesilmemeli.

## 3.3. Panel mimarisi

**Bütün ekranları aynı büyüklükte modal olarak açma yaklaşımını değiştirirdim.**

| Panel | Önerilen tip | Genişlik | Ekran oranı |
|---|---|---:|---:|
| Altıgen bilgisi | Sağ çekmece | 344 px | %42 |
| Şehir | Geniş sağ panel | 560 px | %69 |
| Komutanlar | Geniş sağ panel | 560 px | %69 |
| Görevler | Sağ çekmece | 432 px | %53 |
| Zafer Yolları | Geniş sağ panel | 520 px | %64 |
| Cephanelik | Sağ çekmece | 432 px | %53 |
| Hazine | Geniş sağ panel | 560 px | %69 |
| Savaş raporu | Ortalanmış modal | 536 px | %66 |
| Krallık | İçeriğe göre | 520–560 px | %64–69 |

Krallık ekranı paylaşılmadığı için burada yalnızca genel panel ölçüsü öneriyorum.

- Üst HUD mümkün olduğunca görünür kalmalı.
- Açılan sağ panel, mevcut sağ menünün yerini almalı.
- Altıgen panelinde harita karartılmamalı.
- Yönetim panellerinde hafif karartma kullanılabilir.
- Savaş raporunda daha güçlü arka plan karartması uygulanabilir.
- Başlık ve kapatma düğmesi sabit kalmalı.
- Yalnızca içerik alanı kaydırılmalı.

**Alt sayfa kullanımını önermiyorum.** 375 px yükseklikte 180 px'lik bir alt sayfa bile haritanın dikey alanının yaklaşık yarısını tüketiyor.

## 3.4. Panel yüzeyleri ve teknik yaklaşım

Mevcut kâğıt dokusu yazıların arkasında fazla hareketli görünüyor. Daha düşük kontrastlı bir yüzey kullanırdım.

- CSS ile koyu ceviz renk geçişi.
- 1 px bronz dış çerçeve.
- Üst ve sol kenarda hafif sıcak ışık.
- Alt ve sağ kenarda yumuşak gölge.
- 8–12 px köşe yarıçapı.
- Yalnızca başlık çevresinde küçük Selçuklu geometrik süslemeleri.
- İstenirse tekrar eden 32×32 veya 64×64 px düşük opaklıklı doku.

Örnek temel CSS:

```css
.game-panel {
  background:
    linear-gradient(
      145deg,
      #3b3025 0%,
      #2b221b 45%,
      #251d17 100%
    );
  border: 1px solid #82613a;
  border-radius: 10px;
  box-shadow:
    inset 0 1px 0 #ffe3a133,
    0 6px 18px #120b0866;
  color: #fff3d9;
}

.game-card {
  background: #342b24;
  border: 1px solid #82613a66;
  border-radius: 8px;
  padding: 12px;
}

.game-button {
  min-width: 44px;
  min-height: 44px;
  touch-action: manipulation;
}
```

iOS Safari için büyük panel PNG'lerinden, geniş alanlara uygulanan `backdrop-filter: blur()` efektinden ve çok katmanlı hareketli gölgelerden kaçınırdım.

## 3.5. Buton hiyerarşisi

| Seviye | Görünüm | Kullanım |
|---|---|---|
| **Birincil** | Altın dolgu, koyu metin | Ödülü al, Yükselt, Satın al |
| **İkincil** | Petrol yeşili dolgu, açık metin | Seçili sekme ve ikincil önemli işlemler |
| **Üçüncül** | Koyu yüzey, ince bronz sınır | Diğer sekmeler, yardımcı işlemler |
| **Pasif** | Soluk yüzey, okunabilir gri metin | Koşulları sağlanmayan işlemler |
| **Kapatma** | Koyu yuvarlak yüzey, altın çarpı | Panel kapatma |

- Bir kartta tek bir baskın eylem bulunmalı.
- Görsel düğme küçük olsa bile dokunma alanı en az **44×44 px** olmalı.
- Butonlar basıldığında 1–2 px içeri oturmalı.
- Sürekli parlayan veya yanıp sönen düğmelerden kaçınılmalı.

## 3.6. İkon stili

**Emoji kullanımını tamamen kaldırırdım.** Yeni haritayla görsel bütünlüğü en fazla artıracak değişikliklerden biri bu olacaktır.

- Kaynaklar için küçük, renkli, önceden render edilmiş 3D nesneler.
- Menüde koyu bronz madalyon üzerine kabartma altın simgeler.
- Haritayla aynı yönde, sol üstten sıcak ışık.
- Kalın siyah kontur kullanılmamalı.
- İkonların silüeti 20 px boyutta bile anlaşılmalı.
- Kaynak ikonları 20–24 px, menü ikonları 26–30 px olmalı.
- Basit durum simgeleri SVG, detaylı nesneler küçük şeffaf PNG olarak hazırlanmalı.

---

# 4. Yatay telefon yerleşimi

## 4.1. Ana harita — 812×375 px

```text
                         812 px
┌────────────────────────────────────────────────────────────┐
│ SELÇUKLU │ 5 KAYNAK │ 5 GÖSTERGE │ HARİTA │ SES │ HIZ    │ 44
├──────────────────────────────────────────────────────┬─────┤
│ ┌──────────┐                                         │Baş. │
│ │          │                                         ├─────┤
│ │ MINIMAP  │                                         │Kom. │
│ │          │           3D HARİTA                     ├─────┤
│ └──────────┘                                         │Gör. │
│                                                      ├─────┤
│                      KONYA                           │Zaf. │
│                                                      ├─────┤
│                                                      │Kra. │
│                                                      ├─────┤
│                                                      │Haz. │
└──────────────────────────────────────────────────────┴─────┘
```

| Bileşen | Önerilen ölçü |
|---|---:|
| Üst çubuk | 812×44 px |
| Sağ menü alanı | 64×300 px |
| Her menü hedefi | 64×50 px |
| Minimap | 112×86 px |
| Minimap küçültme hedefi | 44×44 px |
| Panel iç boşluğu | 12–16 px |
| Kartlar arası boşluk | 8 px |
| Panel başlığı | 44 px |
| Sekme satırı | 44 px |

Bu ölçülerde, güvenli alanlar ve gölgeler hariç, ekranın yaklaşık **%79'u doğrudan haritaya açık** kalır.

### Sağ menü mü, alt menü mü?

**Sağ menü.**

- Telefon yatay konumdayken sağ başparmakla erişim kolay.
- Alt menü haritanın zaten sınırlı olan yüksekliğini azaltıyor.
- Sağ panel açılması daha doğal bir geçiş sağlıyor.
- Alt kenar, harita ve hareket alanı için serbest kalıyor.

Altı düğmeyi yatay alt menüye taşımak, 52 px yüksekliğinde bile ekranın yaklaşık %14'ünü sürekli tüketir. Önerilen sağ menü ise yaklaşık %6,3'ünü kullanır.

### Panel açıkken

```text
┌────────────────────────────────────────────────────────────┐
│                        ÜST HUD                             │
├──────────────────────────────────┬─────────────────────────┤
│ ┌──────────┐                     │ TRAPEZUS             ×  │
│ │ MINIMAP  │                     │ Trabzon · Şehir · Sv.50│
│ └──────────┘                     ├─────────────────────────┤
│                                  │ Verim                   │
│             HARİTA               │ Kaynak değerleri        │
│                                  ├─────────────────────────┤
│         ◇ Seçili şehir           │ Savunma                 │
│                                  │ Birlik değerleri        │
│                                  ├─────────────────────────┤
│                                  │ Kuşatma bilgisi         │
│                                  │ [Topraklarına komşu değil]│
└──────────────────────────────────┴─────────────────────────┘
              468 px                         344 px
```

- Altıgen paneli açıkken harita genişliğinin **%58'i** korunuyor.
- Seçili altıgen, panelin altında kalmayacak şekilde görünür harita alanına merkezlenmeli.
- Panel kapatıldığında önceki kamera konumu korunmalı.

iPhone çentik ve ana ekran göstergesi bulunan cihazlarda `env(safe-area-inset-*)` değerleri hesaba katılmalı. Bu değerler uygulandığında içerik genişlikleri esnemeli, dokunma hedefleri küçülmemeli.

---

# 5. Somut ekran önerileri

## 5.1. Üst kaynak çubuğu

10 numaralı taslaktaki ahşap ve bronz çubuk iyi bir temel. Mevcut oyunun bütün bilgilerini taşıyabilecek şekilde sıkıştırılması gerekiyor.

### Yerleşim

| Bölüm | Genişlik |
|---|---:|
| Devlet simgesi ve adı | 96 px |
| Beş kaynak | 5 × 60 = 300 px |
| Beş gösterge | 5 × 52 = 260 px |
| Harita, ses ve hız | 3 × 44 = 132 px |
| Ayırıcı ve boşluklar | 24 px |
| **Toplam** | **812 px** |

Beş gösterge askerî güç, savaş sayısı, toprak, şehir ve elmas olacak.

### Kaynak gösterimi

```text
  🌾       🪵       🪨       ▰        ●
 8.000    8.000    8.000    2.500    20K
 ━━━━━    ━━━━━    ━━━━━
```

*Şemadaki semboller özel hazırlanacak ikonların yer tutucularıdır.*

- Kaynakların tamamı aynı genişlikte olmalı.
- Dolu kaynakların alt kenarında ince kehribar çizgi kullanılmalı.
- Mevcut “dolu” bilgisi kısa ikinci satırda korunmalı.
- Kaynak kutuları tamamen kırmızıya dönmemeli.
- `15.4k` yerine Türkçe biçimlendirmeyle `15,4K` kullanılmalı.
- Sayaçlar sabit genişlikte tutulmalı.
- Askerî güç ve kaynak grubu ince bir bronz çizgiyle ayrılmalı.

Güvenli alanlardan sonra kullanılabilir genişlik 724 px'e düşerse devlet bölümü 84 px, kaynaklar 56 px, göstergeler 44 px olacak şekilde kompakt düzene geçilebilir.

## 5.2. Sağ menü

10 numaralı taslaktaki yuvarlak bronz düğmeleri korurdum. Ancak ikonları mevcut işlevlerle eşleştirirdim.

| Menü | İkon önerisi |
|---|---|
| Başkent | Selçuklu kale kapısı |
| Komutan | Miğferli komutan büstü |
| Görevler | Mühürlü parşömen |
| Zafer Yolu | Defne çelenkli madalya |
| Krallık | Sultan tacı |
| Hazine | Mücevherli sandık |

- Görsel madalyon çapı 34–36 px.
- Dokunma alanı 64×50 px.
- Altında 11 px kısa etiket.
- Bildirim rozeti 16–18 px.
- Rozet sağ üst köşede, beyaz kalın rakamlı.
- Menü arkasındaki kesintisiz siyah şerit kaldırılmalı.
- Harita üzerinde hafif bir sağ kenar gölgesi kullanılmalı.

Özellikle görev ve komutan bildirimleri harita üzerinde kaybolmamalı.

## 5.3. Şehir paneli

**560×331 px geniş sağ panel** öneriyorum.

```text
┌─────────────────────────────────────────────────┐
│ KONYA — BAŞKENT                              ×  │
├─────────────────────────────────────────────────┤
│  Binalar       Ordular       Hastane      [ikon]│
├─────────────────────────────────────────────────┤
│   Erzak    Kereste     Taş      Demir    Altın  │
│   4.095      949      1.295     1.492     395   │
│                     / dakika                    │
├─────────────────────────────────────────────────┤
│ Depo sınırı  8.000                  Sv.2  12,8K │
│ ━━━━━━━  ━━━━━━━  ━━━━━━━  ━━━━━━━  ━━━━━━━   │
├─────────────────────────────────────────────────┤
│ İnşaat  0/2                                     │
│ [ Boş yuva ]              [ Boş yuva ]          │
├─────────────────────────────────────────────────┤
│ Bina listesi                                    │
│ [Bina görseli]  Saray · Sv.1       [Yükselt]    │
└─────────────────────────────────────────────────┘
```

### Değişiklikler

- Beş üretim kartı ortak bir satırda gösterilmeli.
- Her değer için ayrı `/dk` yazısı yerine ortak birim kullanılmalı.
- Depo göstergeleri üretim değerleriyle aynı sütunlara hizalanmalı.
- İki boş inşaat yuvası yan yana yerleştirilmeli.
- Tekrarlanan boş yuva açıklamaları sadeleştirilmeli.
- İlk bina satırı mümkün olduğunca ilk görünümde başlamalı.
- Sekme ve başlık sabit, alt içerik kaydırılabilir olmalı.
- Mevcut küçük ek sekmenin işlevi korunmalı ve ikonu anlaşılırlaştırılmalı.

Şehir ekranında oyuncunun ilk bakışta üretimini, kapasitesini ve inşaat durumunu görmesi gerekiyor.

## 5.4. Altıgen bilgi kartı

Mevcut 08 numaralı ekranı aşağıdaki düzene dönüştürürdüm.

```text
┌────────────────────────────────┐
│ TRAPEZUS                    ×  │
│ Trabzon · Şehir · Tepelik      │
│ Gabras Ailesi          Sv. 50  │
├────────────────────────────────┤
│ ÜRETİM                         │
│ Taş       +380   Demir    +150 │
│ Erzak      +50   Altın     +40 │
│                     / dakika   │
├────────────────────────────────┤
│ SAVUNMA                        │
│  [İ]    [İ]    [İ]   [İ]   [İ] │
│  585    315    135    0     0  │
│ Sur ×1,8       Arazi ×1,20     │
├────────────────────────────────┤
│ Kuşatma · Sur 10.000           │
│ Savunucuları yenince kuşatma   │
│ başlar. Mancınık gerekli.      │
├────────────────────────────────┤
│  Topraklarına komşu değil      │
└────────────────────────────────┘
```

- Şehir adı ana odak olmalı.
- Bugünkü adı ve şehir türü ikincil metinle gösterilmeli.
- Üretim değerleri 2×2 düzende hizalanmalı.
- Birlik ikonları ve sayıları eşit sütunlara yerleştirilmeli.
- Kuşatma bilgisi ayrı, hafif sıcak renkli bir alanda gösterilmeli.
- Eylem veya engel bilgisi panelin altında sabitlenmeli.
- İçerik sığmadığında orta bölüm kaydırılmalı.

Bu ekranın amacı birkaç saniye içinde bölgenin **değerini, savunmasını ve mevcut eylem durumunu** okutabilmek.

## 5.5. Savaş raporu

Mevcut ekranda tüm bilgiler bulunuyor. Ancak oyuncu sonucu anlamak için fazla sayıda küçük rakamı karşılaştırmak zorunda.

**536 px genişliğinde ortalanmış bir rapor** öneriyorum.

```text
┌────────────────────────────────────────────────────┐
│ SAVAŞ RAPORU                                    ×  │
├────────────────────────────────────────────────────┤
│                ✦ ZAFER ✦                          │
│              Bölge ele geçirildi                   │
│          I. Ordu → Bozkır (Sv. 5)                 │
│          Kutbeddin Melikşah · +26 tecrübe         │
├─────────────────────────┬──────────────────────────┤
│       SELÇUKLU          │      YEREL GARNİZON     │
│       26 kayıp          │         180 kayıp       │
├─────────────────────────┴──────────────────────────┤
│          Önce  Sonra  Kayıp   Önce  Sonra  Kayıp  │
│ Birlik 1  900   889    −11      36     0    −36   │
│ Birlik 2  400   389    −11      54     0    −54   │
│ Birlik 3  300   297     −3      90     0    −90   │
│ Birlik 4   20    19     −1       0     0      0   │
│ Birlik 5   60    60      0       0     0      0   │
├────────────────────────────────────────────────────┤
│ ▾ Etkin bufflar ve nerfler                         │
└────────────────────────────────────────────────────┘
```

Şemadaki birlik numaralarının yerinde mevcut birlik ikonları kullanılmalı.

- Zafer ve yenilgi başlığı en büyük görsel unsur olmalı.
- Toplam kayıplar tablodan önce gösterilmeli.
- Birlik türleri ortak satırlarda karşılaştırılmalı.
- Kayıplar mercan, kalan değerler fildişi renginde gösterilmeli.
- Tüm sayılar sağa hizalanmalı.
- Mevcut yıldızlar sonuç başlığında korunmalı.
- Buff ve nerf detayları mevcut açılır bölümde kalmalı.

Oyuncunun ilk bakışta sonucu, ikinci bakışta maliyeti anlaması hedeflenmeli.

## 5.6. Hazine

Hazine, premium görsel kalitenin en çok hissedilmesi gereken ekranlardan biri.

```text
┌────────────────────────────────────────────────────┐
│ HAZİNE                         ◆ 70    ◉ 0      ×  │
├────────────────────────────────────────────────────┤
│                  ELMASLA AL                        │
│                                                    │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────────┐  │
│  │ Sandık │ │ Sandık │ │ Sandık │ │   Sandık   │  │
│  │ Tahta  │ │ Gümüş  │ │ Altın  │ │ Efsanevi  │  │
│  │ ◆ 40   │ │ ◆ 120  │ │ ◆ 350  │ │   ◆ 900   │  │
│  └────────┘ └────────┘ └────────┘ └────────────┘  │
├────────────────────────────────────────────────────┤
│                KAYNAK PAKETLERİ                   │
│  Erzak    Kereste    Taş       Demir     Altın    │
│  +2000     +2000    +2000      +2000     +2000    │
│   ◆10       ◆10      ◆10        ◆10       ◆10     │
└────────────────────────────────────────────────────┘
```

### Sandıkların görsel dili

| Sandık | Yüzey | Vurgu |
|---|---|---|
| Tahta | Ceviz ahşap | Bronz |
| Gümüş | Açık metal | Soğuk gri |
| Altın | Oyma altın | Sıcak sarı |
| Efsanevi Hazine | Koyu değerli metal | Mor ve altın |

- Dört sandık panel genişliğini eşit paylaşmalı.
- Sandık görselleri yaklaşık 56–64 px olmalı.
- Kaynak paketleri daha küçük ve sade tutulmalı.
- Elmas ve Şan Madalyası bakiyesi başlıkta sabit kalmalı.
- Fiyatlar bütün kartlarda aynı hizada olmalı.
- Yetersiz bakiye durumu açıkça anlaşılmalı.
- Usta Kalfa ve diğer mevcut içerikler aşağı kaydırılarak erişilebilir kalmalı.

### Diğer ekranlarda kısa iyileştirmeler

- **Komutanlar:** Portreyi 56–64 px'e çıkar. Açıklama paragrafını kısa bölümlere ayır. Hareket, saygı ve kademe bilgilerini ayrı satırlarda düzenle.
- **Görevler:** Tamamlanan görevlerde altın vurgu kullan. Ödül düğmesini 44 px yüksekliğe çıkar. İlerlemeyi rakam ve çubukla birlikte göster.
- **Zafer Yolları:** Kutsal Zafer koşullarında Batı, Orta ve Doğu gereksinimlerini üç eşit sütunda göster.
- **Cephanelik:** Boş durumda mevcut dört ekipman türünü soluk silüetlerle göster. Sandıklardan elde etme açıklamasını kısa ve okunabilir biçimde düzenle.

---

# 6. Öncelik sırası

| Sıra | Değişiklik | Etki | Zorluk |
|---:|---|---|---|
| **1** | Üst HUD, sağ menü ve minimap ölçülerinin yeniden düzenlenmesi | Çok yüksek | Orta |
| **2** | Renk, tipografi, kart ve buton bileşenlerinin ortak CSS sistemine geçirilmesi | Çok yüksek | Düşük |
| **3** | Tam ekran panellerin içeriklerine uygun genişlikte çekmecelere dönüştürülmesi | Çok yüksek | Orta |
| **4** | Emojilerin ve tutarsız ikonların özel 3D ikon setiyle değiştirilmesi | Çok yüksek | Yüksek |
| **5** | Şehir, komutan, hazine ve savaş raporu bilgi hiyerarşisinin yenilenmesi | Yüksek | Orta |

### Uygulama sıram

1. Ortak CSS değişkenleri ve temel bileşenler.
2. Harita HUD'u ve sağ menü.
3. Altıgen paneli.
4. Şehir paneli ve savaş raporu.
5. Diğer yönetim ekranları.
6. Nihai ikonlar ve görsel cilalama.

İlk prototipi **10 numaralı harita + 08 numaralı altıgen paneli** üzerinden hazırlardım. Bu birleşim, bütün oyunun yeni görsel dilini test etmek için en uygun ekran.

---

# 7. Görsel taslak için İngilizce istem

Aşağıdaki istemi 10 numaralı görseli harita referansı, 08 numaralı görseli içerik referansı olarak kullanarak hazırladım.

```text
Design a production-ready premium mobile grand strategy game UI
screenshot for an original historical conquest game called
"Hilal ve Haç — 1190", set in medieval Anatolia during the
Seljuk and Crusader period.

Exact landscape composition: 812 × 375 CSS pixels, rendered at
1624 × 750 pixels for high-resolution presentation. Edge-to-edge
game screenshot, no phone mockup, no device frame, no external
background.

Use the provided new 3D map concept as the primary visual
reference. Preserve its beautiful pre-rendered miniature world,
warm sunlight from the upper left, realistic golden grasslands,
detailed mountain ranges, winding blue rivers, medieval stone
cities, turquoise Seljuk domes, tiny trees, subtle hexagonal
terrain grid, thin glowing turquoise territorial borders and
natural soft shadows. No thick outlines.

Create a sophisticated, restrained medieval interface inspired
by Seljuk architectural geometry, carved walnut, aged bronze,
antique gold and deep petroleum green.

The interface must feel expensive, tactile, functional and
readable on a real landscape smartphone.

TOP RESOURCE BAR:
A compact 44 CSS pixel tall dark walnut strip across the full
width, with a subtle bronze lower edge and delicate geometric
corner details.

On the left, a small turquoise and gold Seljuk eight-pointed
star emblem followed by the Turkish faction name "SELÇUKLU".

Show five beautiful miniature 3D resource icons with readable
numeric values: wheat, timber, stone, iron ingots and gold coins.
Include compact military power, battle count, territory count,
city count and diamond indicators, followed by map, sound and
speed controls. Use subtle amber capacity indicators.

MAP AREA:
Keep the left 58 percent of the screen available for the
detailed 3D map. Include a small 112 × 86 CSS pixel minimap
in the upper left beneath the resource bar, with a thin bronze
frame and a small collapse control.

Show a selected medieval city on a highlighted hex tile in
the visible map area. Keep the selected city fully visible.

OPEN RIGHT-SIDE INFORMATION PANEL:
A 344 CSS pixel wide contextual side drawer occupying the right
42 percent of the screen, directly below the top resource bar.
The drawer replaces the normal right-side navigation while open.

Use a rich dark walnut background #251D17, slightly lighter
content surfaces #342B24, subtle brushed bronze borders #82613A,
antique gold accents #E8BB65, warm ivory typography #FFF3D9
and deep Seljuk teal #165650.

Use a subtle top-left edge highlight, soft dimensional shadows,
small restrained Seljuk geometric ornaments, 8–10 pixel corner
radii, and generous consistent spacing.

All visible interface text must be in accurate Turkish.

Panel content, from top to bottom:

"TRAPEZUS" in elegant gold classical serif typography with
a clear close button in the upper right.

"Trabzon · Şehir · Tepelik · Sv. 50"
"Gabras Ailesi"

A compact production section titled "ÜRETİM" with four
miniature resource icons arranged in two aligned columns,
showing +380, +150, +50 and +40 per minute.

A section titled "SAVUNMA" containing five distinct medieval
unit icons in a single evenly spaced row, with clearly readable
values 585, 315, 135, 0, 0.

A compact secondary information row:
"Sur ×1,8     Arazi ×1,20"

A small siege information area:
"Kuşatma · Sur 10.000"
"Savunucuları yenince kuşatma başlar."

A clearly visible disabled action area at the bottom reading:
"Topraklarına komşu değil"

TYPOGRAPHY AND USABILITY:
Use Cinzel-inspired classical serif typography for major
headings and a clean humanist sans-serif similar to Source
Sans 3 for all body text and numbers.

Design for actual 812 × 375 mobile readability, with minimum
44 × 44 CSS pixel interactive hit areas, clear visual hierarchy,
aligned numbers and compact but comfortable spacing.

The map should remain bright and visually dominant. The panel
should provide calm, high-contrast information.

Avoid excessive gold decoration, excessive parchment texture,
emoji icons, cartoon outlines, neon colors, modern sci-fi
elements, oversized fantasy ornaments, tiny unreadable text,
unnecessary buttons, invented game features, bottom navigation
bars, desktop-sized UI elements and full-screen modal overlays.

The final image should look like an authentic shipped mobile
strategy game screenshot, with cohesive art direction between
the 3D miniature map and the polished HTML/CSS-feasible UI.
```

---

## Son kararım

Oyunun yeni kimliğini şu dört unsur üzerine kurardım:

- **Harita:** Sıcak, detaylı, minyatür 3D dünya.
- **Arayüz:** Koyu ceviz ve eskitilmiş bronz.
- **Marka rengi:** Selçuklu petrol yeşili ve antik altın.
- **Etkileşim:** Haritayı görünür tutan sağ çekmeceler.

En önemli tasarım kararı, **haritayı oyunun görsel kahramanı yapmak.** Arayüz, haritadaki ayrıntılarla yarışmadan dönemin zenginliğini hissettirmeli.

Önerilen ölçüler 812×375 referans alanı üzerinden hesaplandı. Nihai metin sığması, gerçek dokunma alanları ve iOS Safari bellek performansı çalışan prototip üzerinde doğrulanmalı.