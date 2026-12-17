Aşağıda **Hilal ve Haç — 1190** ekranlarının tek tek görsel incelemesine ve `812×375 px` yatay mobil HTML/CSS + iOS Safari kısıtlarına dayanan kapsamlı UI/UX analizi yer almaktadır.

---

## 1. Ekran Bazlı Değerlendirme (Puan ve En Büyük 3 Sorun)

* **[01_harita_hud.jpg](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/arayuz/ekran/01_harita_hud.jpg) — Puan: 3.5 / 10**
  * **Yoğunluk ve Üst Çubuk Çakışması (Kritik Hata):** 812 px genişliğindeki tek şeride 13+ öğe sıkıştırıldığı için orta bölümde kırılma var; **Demir** kutusu yarıdan kesilmiş, **Altın** kaynağı ise sağdaki sayaç grubunun (`15.4k`, `5`, `46/81`) altında tamamen kaybolmuş.
  * **Harita Görünürlüğü ve Dokunma Alanı:** Sol üstteki minimap (`~175×165 px`) dikey ekran yüksekliğinin neredeyse %45'ini kapatıyor; minimap küçültme (`-`) düğmesi ile üst sağdaki harita, ses ve hız (`1x`) düğmeleri `22–28 px` boyutlarıyla **44 px dokunma sınırının çok altında**.
  * **Stil Uyumu:** Sistem emojileri (`🔥`, `🗺️`, `🏰`, `🔇`), doygun düz renkli minimap ve tam boy simsiyah sağ menü şeridi, [10_yeni_harita_taslak.png](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/arayuz/ekran/10_yeni_harita_taslak.png) içindeki sıcak ışıklı 3D minyatür dünyayla uyumsuz.

* **[02_sehir.jpg](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/arayuz/ekran/02_sehir.jpg) — Puan: 4.5 / 10**
  * **Hiyerarşi ve Dikey Alan İsrafı:** `BİNALAR` sekmesi açık olmasına rağmen `375 px` ekranda **tek bir bina bile görünmüyor**; ekran başlık, dev sekmeler, 5 büyük üretim kutusu, depo çubukları ve boş inşaat yuvası satırlarıyla dolmuş, alttaki `💎 200` butonu ortadan kesilmiş.
  * **Stil Uyumu (Scrollbar ve Emojiler):** Sağ kenardaki kalın, parlak beyaz kaydırma çubuğu altın köşe süslerinin (filigree) üstüne biniyor; `📦`, `🔨`, `🏙️` emojileri Cinzel serif başlıkla çatışıyor.
  * **Dokunma ve Bağlam Kaybı:** Ekranın ~%88'ini kaplayan modal haritayı tamamen kapatıyor; sağ üstteki `X` düğmesi ve `HASTANE` yanındaki küçük kare buton 44×44 px dokunma standardının altında.

* **[03_komutanlar.jpg](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/arayuz/ekran/03_komutanlar.jpg) — Puan: 4.5 / 10**
  * **Yoğunluk ve Ana İçeriğin İtilmesi:** Sekmelerin altındaki 4 satırlık sabit rehber paragrafı ve `KOMUTANLARIN` ayırıcısı dikey alanı tükettiği için asıl içerik olan `Kutbeddin Melikşah` kartı ekran altına sıkışmış ve alt aksiyonları kesilmiş.
  * **Tipografi ve Stil Tutarsızlığı:** Şehir ve Zafer ekranlarında sekmeler büyük harf Cinzel iken burada kalın sans-serif font kullanılmış; özenli komutan portresinin yanında `☪️`, `✝️`, `🎒`, `🏃` sistem emojileri yapay duruyor.
  * **Okunabilirlik:** Açıklama paragrafı panel boyunca çok geniş bir satır uzunluğuna (`75+ karakter`) yayıldığı için küçük ekranda göz takibini zorlaştırıyor.

* **[04_gorevler.jpg](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/arayuz/ekran/04_gorevler.jpg) — Puan: 6.0 / 10** *(Mevcut ekranlar içinde işlevsel akışı en net olanı)*
  * **Dokunma Hedefi:** Birincil aksiyon olan altın `Ödülü al` butonlarının yüksekliği `~26 px`; yatay tutuşta başparmakla hata yapmadan basmak için çok dar.
  * **Hiyerarşi ve Okunabilirlik:** Görev koşulu ile ödüller aynı soluk gri satırda (`20 bölgeye hükmet · Ödül: ...`) çok küçük ikonlarla birleşmiş; ödüller görsel olarak ayrışmıyor.
  * **Yoğunluk ve Kesilme:** `Bölüm 1 İLK ADIMLAR` üst kartı fazla dikey alan kapladığından 3. görev kartı (`İlk Zaferler`) alt çerçevede kesiliyor; aktif sekme görünümüyle `Ödülü al` buton rengi birbirinin aynısı.

* **[05_zafer.jpg](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/arayuz/ekran/05_zafer.jpg) — Puan: 5.0 / 10**
  * **Hiyerarşi ve Hizalama Hatası:** `Fetih Zaferi` ve `Kutsal Zafer` kartlarında ikon en sola, başlık ortaya, sayaç (`6 / 20`) en sağa dağılmış; ikon ile kendi başlığı arasındaki kopuk boşluk okuma akışını bozuyor.
  * **Stil Uyumu:** `Kutsal Zafer` içindeki `🌅 Batı`, `🧭 Orta`, `🌆 Doğu` ve `✨` işletim sistemi emojileri 1190 dönemi tarihsel atmosferini kırıyor.
  * **Yoğunluk:** Sabit açıklama metni ve iri sekmeler yüzünden alt kartın son satırı modalın alt altın kenarlığına sıfır noktasında sıkışmış.

* **[06_cephanelik.jpg](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/arayuz/ekran/06_cephanelik.jpg) — Puan: 3.0 / 10**
  * **Navigasyon Kopukluğu:** [03_komutanlar.jpg](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/arayuz/ekran/03_komutanlar.jpg) ekranında bir sekme olan `Cephanelik`, açıldığında sekme barını kaybedip bağımsız bir ekran gibi açılıyor ve **Geri (`←`) düğmesi sunmuyor** (yalnızca `X` var).
  * **Zayıf Boş Durum (Empty State) Sunumu:** Panelin ~%65'i boş kahverengi zemin; 4 teçhizat yuvasını (silah, zırh, başlık, emanet) tanıtan görsel slotlar veya metinde adı geçen sandıklara (`Hazine`) geçiş bağlantısı yok.
  * **Stil Uyumu:** Başlıktaki kırmızı sırt çantası emojisi (`🎒`) ve düz metin yığını ortaçağ strateji kimliğiyle bağdaşmıyor.

* **[07_hazine.jpg](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/arayuz/ekran/07_hazine.jpg) — Puan: 4.5 / 10**
  * **Hiyerarşi ve Tıklanabilirlik İpucu (Affordance):** Sandık ve kaynak kartları mağaza ürününden çok pasif bilgi kutusu gibi duruyor; belirgin fiyat butonları yok, nadirlik farkları `1 px` soluk çizgiyle belirsiz kalmış ve oyuncunun `70 elmas` bakiyesinin yetmediği ürünlerde (`120`, `350`, `900`, `200`) görsel ayrım bulunmuyor.
  * **Okunabilirlik ve Bilgi Eksikliği:** Alt sıradaki 5 kaynak paketinde kaynağın adı yazmıyor; sandık içerik oranları ise burada değil `Cephanelik` ekranındaki düz metinde gizli.
  * **Izgara Dengesizliği ve Kesilme:** Üstte 4'lü, altta 5'li kart dizilimi sağ kenarda dengesiz boşluk yaratıyor; en alttaki `Usta Kalfa` satırı ve `💎 200` butonu yarıdan kesilmiş.

* **[08_altigen_panel.jpg](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/arayuz/ekran/08_altigen_panel.jpg) — Puan: 5.0 / 10**
  * **Harita Kapatma Çakışması:** Solda dev minimap, sağda menü şeridi açıkken `~410 px` genişliğindeki bu kart ekranın yarısından fazlasını örtüyor ve **seçilen altıgenin kendisini (`Trape...`) panelin altında bırakıyor**.
  * **Okunabilirlik ve Kontrast:** `Savunma` altındaki koyu kahve/altın birim silüetleri koyu zemin üzerinde seçilemiyor; `0` adetlik birimler (biri sarı çerçeveli) gürültü yaratıyor ve `Verim` öğeleri 3+1 şeklinde dengesiz alt satıra düşüyor.
  * **Belirsiz Aksiyon Alanı:** Alttaki `Topraklarına komşu değil` kutusu sola hizalı ve ikonsuz olduğu için devre dışı bir buton mu yoksa bilgi bandı mı anlaşılmıyor; sur bilgisi hem üst rozette hem alt paragrafta tekrarlanıyor.

* **[09_savas_raporu.png](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/arayuz/ekran/09_savas_raporu.png) — Puan: 4.0 / 10**
  * **Okunabilirlik ve Zihinsel Yük:** Birimlerin `Önce` ve `Sonra` olarak iki ayrı blokta alt alta tekrarlanması (`900` → `889`, `400` → `389`) oyuncuyu zihinden çıkarma yapmaya zorluyor; birim bazlı kayıp (`-11`) doğrudan okunmuyor ve birim ikonları zeminde kayboluyor.
  * **Dokunma Alanı:** Sağ üstteki `X` kapatma düğmesi (`~26 px`) ve alt çerçeveye sıkışmış `▼ ETKİN BUFFLAR VE NERFLER` satırı 44 px sınırının altında.
  * **Stil Uyumu:** Kalın beyaz kaydırma çubuğu sağ altın kenarlığı ve köşe süsünü boydan boya kesiyor.

* **[10_yeni_harita_taslak.png](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/arayuz/ekran/10_yeni_harita_taslak.png) *(Yeni 3D Harita ve Taslak HUD Referansı)* — Puan: 8.0 / 10**
  * **Üst Çubukta Eksik Oyun Verileri (Yoğunluk Riski):** Taslak yalnızca 5 kaynağı (`37.1k` vb.) gösterdiği için çok ferah; ancak mevcut oyundaki `elmas`, `depo sınırı`, `toprak/şehir sayacı`, `aktif savaş`, `hız (1x)` ve `ses` kontrolleri plansız eklenirse [01_harita_hud.jpg](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/arayuz/ekran/01_harita_hud.jpg) taşması tekrarlanır.
  * **Sağ Madalyonlarda İkon Karşılığı ve Bildirim Payı:** Yüzen yuvarlak bronz butonlar haritayı açık tutmak için çok doğru; ancak mevcut 6 menü başlığına birebir ikon karşılığı atanmalı ve kırmızı bildirim rozetleri (`7`, `3`, `2`) için güvenli boşluk bırakılmalı.
  * **Harita Üstü Etiket Kontrastı:** Parlak yeşil sınır çizgisi oldukça doygun; harita üzerindeki yürüyüş süreleri (`15 · 19:03`) ve ordu etiketleri için `Konya` plakasındaki gibi yüksek kontrastlı koyu zemin standardı korunmalı.

---

## 2. Genel Sistem Önerisi

### Renk Paleti ("Anadolu Cevizi, Eskitme Pirinç ve Selçuklu Çini/Zümrüt")
> iOS Safari bellek sınırı nedeniyle panellerde büyük PNG doku **kullanılmamalıdır**. [10_yeni_harita_taslak.png](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/arayuz/ekran/10_yeni_harita_taslak.png) içindeki **sol üstten vuran sıcak ışık**, saf CSS `linear-gradient` yüzeyler ve sol-üst `inset` ışık pahlarıyla (`box-shadow`) elde edilmelidir.

* **Zeminler (CSS Gradyan, Görselsiz):**
  * `Ana Panel Zemini`: `#221B14` → `#14100C` (`linear-gradient(145deg, #221B14 0%, #14100C 100%)`, `%95` opaklık — ağır `backdrop-filter: blur` yerine yüksek opaklıklı koyu ceviz zemin GPU/RAM dostudur).
  * `Kart / İç Kutu Zemini`: `#2B2219` (üst iç ışık: `inset 0 1px 0 rgba(242, 210, 139, 0.14)`).
  * `Seçili / Vurgulu Kart`: `#362A1E`.
* **Metalik Çerçeve ve Süsler:**
  * `Eskitme Altın / Pirinç (Ana Vurgu)`: `#D8AE5E`
  * `Sıcak Işık Pahı (Sol-Üst Kenar)`: `#F2D28B`
  * `Koyu Bronz (İç Çizgiler / Pasif Çerçeve)`: `#5C472C`
* **Metinler (Yüksek Kontrast):**
  * `Birincil Metin (Fildişi Parşömen)`: `#F4EAD5`
  * `İkincil Metin (Sıcak Kum)`: `#B9AA92`
  * `Pasif / Yardımcı Metin`: `#82735E`
* **Anlamsal Renkler:**
  * `Selçuklu Zümrüt / Çini (İlerleme, Zafer, Olumlu)`: `#1F7A63` (açık vurgu/metin: `#43C59E` — Konya kubbe ve sancak tonuyla tam uyum).
  * `Haçlı Kızılı (Savaş, Kayıp, Dolu Depo, Bildirim)`: `#A63429` (açık metin: `#E56B5F`).
  * `Hazine / Elmas Mavisi`: `#266FA6` (açık vurgu: `#6EC1FF`).
  * `Kuşatma / Uyarı Kehribarı`: `#CF862A`.

### Yazı Tipleri ve Ölçek
* **Başlık Fontu (Yalnızca Panel ve Şehir Başlıkları):** **Cinzel** veya Türkçe karakter (`Ğ, Ş, İ`) dengesi daha temiz olan **Marcellus** (`SemiBold 600`, `letter-spacing: 0.03em`). *Sekme ve butonlarda serif font kullanılmamalıdır.*
* **Arayüz, Metin ve Rakam Fontu:** **Plus Jakarta Sans** veya **Inter** (`font-variant-numeric: tabular-nums` zorunlu; değişen kaynak ve sayaçlarda hiza kaymasını engeller, uzun Türkçe kelimelerde yüksek okunabilirlik verir).
* **812×375 px Ölçeği:**
  * `Panel Başlığı`: **16 px** (`line-height: 1.2`)
  * `Kart / Bölüm Başlığı`: **13–14 px** (Bold)
  * `Gövde Metni ve Butonlar`: **12–13 px** (Medium/Bold, `line-height: 1.35`)
  * `Sayaç Alt Etiketleri / Üretim (+/dk) / Rozetler`: **10–11 px** (SemiBold — **10 px altına inilmemeli**).
* **Uzun Türkçe Metin Yönetimi:** `Komutanlar`, `Zafer` ve `Cephanelik` ekranlarındaki 3–4 satırlık rehber paragrafları içerik üstünden kaldırılıp panel başlığındaki **`?` (44×44 px bilgi balonu)** içine alınmalıdır.

### Panel Tipi: Tam Modal YERİNE "Sağ Yan Çekmece" Odaklı Hibrit Sistem
* **Alt Sayfa (Bottom Sheet) Kullanılmamalı:** `375 px` dikey ekranda alttan açılan panel haritayı ince bir şeride boğar.
* **1. Sağ Yan Çekmece (`390–440 px` genişlik, üst çubuk altı tam boy `339 px`):** `Başkent`, `Komutanlar`, `Görevler` (`Cephanelik` dahil), `Zafer Yolu` ve daha dar haliyle (`320 px`) `Altıgen Kartı`. Haritanın sol yarısı canlı kalır.
* **2. Geniş Odaklı Panel (`540–580 px` genişlik):** Yalnızca çoklu ürün/sütun gerektiren `Hazine`.
* **3. Ortalanmış Kompakt Rapor Modalı (`460 px` genişlik):** Anlık sonuç gösteren `Savaş Raporu` (arka plan `rgba(12, 9, 6, 0.55)` karartmalı).
* **Scrollbar Kuralı:** Beyaz varsayılan kaydırma çubuğu gizlenmeli veya `3 px` yarı saydam altın (`rgba(216,174,94,0.3)`) çubuğa çevrilmelidir.

### Buton Hiyerarşisi, İkon Stili ve Kaynak Çubuğu
* **Buton Hiyerarşisi (Görsel yükseklik `36–40 px` olsa bile tıklama alanı `min-height: 44px; min-width: 44px`):**
  * *Birincil CTA (`Ödülü Al`, `Yükselt`):* Altın gradyan (`#E5BC6A` → `#B38032`), koyu metin (`#1A130B`), üstte `1 px` `#FFF0C2` iç ışık.
  * *Premium CTA (`💎 200`):* Safir mavi gradyan (`#2E7BB8` → `#1B4F7A`), `#F4EAD5` metin; elmas yetersizse `%45` opaklık ve kızıl fiyat metni.
  * *Sekmeler (Tabs):* Birincil butonlarla karışmaması için tam altın dolgu yerine koyu zemin (`#2B2219`) + aktif sekmede altta **`3 px` altın çizgi** ve `#F4EAD5` kalın metin.
  * *Pasif Durum Bandı (`Topraklarına komşu değil`):* İnce çerçeveli (`1px solid #4A3B2C`), ortalanmış, başında kilit/uyarı SVG ikonu bulunan net durum çubuğu.
* **İkon Stili:**
  * Tüm sistem emojileri kaldırılmalı.
  * **Kaynaklar ve Elmas:** [10_yeni_harita_taslak.png](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/arayuz/ekran/10_yeni_harita_taslak.png) stilinde tek bir küçük sprite atlas (`~25 KB PNG`) üzerinden sıcak ışıklı boyalı ikonlar.
  * **Birimler ve Arayüz İkonları:** Sıfır bellek tüketen, koyu zeminde yüksek kontrast veren açık fildişi/altın (`#F4EAD5` / `#D8AE5E`) **inline SVG** silüetler.
* **Kaynak Çubuğu:** İki satırlı `8000 / dolu` kutuları kaldırılıp tek satırlı `[İkon] 8.0k` formatına geçilmeli; her kaynağın altına `2 px` inceliğinde **depo doluluk çizgisi** eklenmeli (depo dolduğunda çizgi ve rakam `#E56B5F` kızıla döner).

---

## 3. Yatay Telefonda (`812×375`) Yerleşim

* **Harita En Fazla Nasıl Görünür Kalır?**
  * Üst çubuk `36 px` görsel yüksekliğe sabitlenir (dokunma alanı şeffaf alt payla `44 px`).
  * Sol üstteki `175×165 px` dev minimap, [10_yeni_harita_taslak.png](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/arayuz/ekran/10_yeni_harita_taslak.png) oranına yakın **`96×72 px`** kompakt boyuta indirilir; üzerine dokununca büyür, haritaya dokununca otomatik küçülür.
  * Sağ menünün arkasındaki siyah şerit kaldırılır; aralarından harita görünen yüzen madalyonlar kullanılır ve iPhone çentik alanları için `env(safe-area-inset-left/right)` boşluğu bırakılır.
* **Sağ Menü mü, Alt Menü mü?**
  * **Kesinlikle Sağ Dikey Menü.** `375 px` yükseklikte alt menü kullanmak dikey görüşün dörtte birini kapatır ve iOS alt kaydırma çubuğuyla (Home Indicator) çakışır. Sağ kenar ise sağ başparmağın en doğal erişim yayındadır.
  * **Sığdırma Çözümü:** `Hazine`, üst çubuktaki `💎 70 [+]` düğmesine bağlandığında sağda **5 ana madalyon** (`Başkent`, `Komutan`, `Görevler`, `Zafer Yolu`, `Krallık`) kalır; metin etiketleri kaldırılıp `46×46 px` ikon madalyonları `8 px` aralıkla dizildiğinde `339 px` yüksekliğe ferahça oturur.
* **Panel Ekranın Ne Kadarını Kaplamalı?**
  * **Standart Yan Çekmece:** Genişliğin **`%48–%53`'ü (`390–430 px`)** — solda `~380 px` canlı harita alanı açık kalır ve sağdaki madalyon menüsü kapanmadığı için paneller arası tek dokunuşla geçiş yapılır.
  * **Altıgen Bilgi Kartı:** Genişliğin **`%39`'u (`320 px`)** — harita kamerası seçilen altıgeni sol boşluğun tam ortasına kaydırır.
  * **Hazine / Geniş Tablolar:** Maksimum **`%68–%72` (`550–585 px`)**.

---

## 4. Somut Ekran Önerileri

* **Üst Çubuk:**
  * **Sol:** `[Arma + SELÇUKLU]` (`44 px` dokunulabilir devlet özeti butonu: `⚔️15.4k · 46/81 Toprak · 6/20 Şehir` bilgisini tek kompakt rozette veya dokununca açılan mini kartta toplar; böylece üst çubuktaki 3 ayrı kalabalık öğe elenir).
  * **Orta:** 5 kaynak tek satırda `k` kısaltmasıyla (`8.0k`, `20.0k`) ve altlarında `2 px` doluluk barıyla dizilir (dokununca `+4095/dk` üretim hızlarını gösteren küçük açılır özet çıkar).
  * **Sağ:** `[💎 70 +]` (Hazine'yi açar), `[1x]` hız düğmesi ve `[🔊]` ses düğmesi (her biri `44×44 px` dokunma hedefli). Harita görünüm düğmesi minimap'in sağ alt köşesine, aktif savaş (`⚔️ 5`) ise sadece savaş varken minimap'in altına kızıl uyarı rozeti olarak taşınır.
* **Sağ Menü:**
  * Tam boy siyah kolon kaldırılır; [10_yeni_harita_taslak.png](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/arayuz/ekran/10_yeni_harita_taslak.png) dilinde sol üstten aydınlatmalı yuvarlak bronz/ceviz madalyonlara (`46×46 px`) geçilir.
  * Küçük metinler kaldırılıp net dönem ikonları (kümbet/saray, miğfer, ferman, çelenk/kupa, taç) kullanılır; kırmızı bildirim rozetleri (`7`, `3`, `2`) madalyon sağ üst köşesine `#A63429` zemin ve `1 px` altın çerçeveyle yerleştirilir. Açık panelin madalyonu `#D8AE5E` altın halkayla vurgulanır.
* **Şehir Paneli (`Konya — Başkent`):**
  * `430 px` sağ çekmeceye alınır.
  * 5 dev üretim kutusu ve ayrı depo kutusu **tek bir `32 px` ince şeride** indirgenir (`🌾4.1k · 🪵949 · 🪨1.3k · ⚒️1.5k · 🪙395 /dk  |  Depo: 8k`).
  * `İnşaat yuvaları 0/2` alanı 3 satırlık boş metin yerine tek satırlık yatay çip dizisine (`[🔨 Yuva 1: Boş] [🔨 Yuva 2: Boş] [🔒 +Yuva 💎200]`) dönüştürülür.
  * Kazanılan `~180 px` dikey alan sayesinde oyuncu `BİNALAR` sekmesini açtığı anda **kaydırma yapmadan ilk 3–4 binayı ve yükseltme butonlarını** görür.
* **Altıgen Kartı (`Trapezus`):**
  * `320 px` sağ kart olarak açılır; kamera `Trapezus` altıgenini sol açık harita alanına ortalar.
  * Üstte `TRAPEZUS` başlığı altında arazi ve sur çarpanları tek satır rozet olur: `[Şehir · Sv.50] [Tepelik ×1.20] [Sur 10k · ×1.8]`.
  * `Verim` tek satırda 4'lü dizilir; `Savunma` altında **yalnızca adedi 0'dan büyük birimler** (`585`, `315`, `135`) yüksek kontrastlı açık renk SVG silüetleriyle gösterilir (`0` olanlar gizlenir).
  * Uzun kuşatma paragrafı tek satırlık kehribar uyarıya (`⚠️ Kuşatma için Mancınık gerekir`), alt kutu ise ortalanmış `44 px` net durum/aksiyon bandına (`🔒 Topraklarına Komşu Değil`) dönüştürülür.
* **Savaş Raporu:**
  * `Önce` ve `Sonra` ayrı blokları birleştirilip her birim için **tek satırlı karşılaştırma** kurulur: `[Birim SVG] 900 → 889 (-11)` (kayıp sayısı kızıl rozetle anında okunur, `0` olan birimler gizlenir).
  * Üstteki `ZAFER — BÖLGE ELE GEÇİRİLDİ ★★★` bandı Selçuklu zümrüt yeşili (`#1F7A63`) ile belirginleştirilir; kapatma (`X`) ve alttaki `▼ Etkin Bufflar ve Nerfler` çubuğu `44 px` yüksekliğe çıkarılır.
* **Hazine:**
  * Üstte `💎 70 Elmas · 🎖️ 0 Şan Madalyası` sabit bar olur; altında içerik kesilmesini önleyen `Sandıklar | Kaynaklar | Özel` hızlı geçiş sekmeleri (veya temiz 2'şerli ızgara) kullanılır.
  * Her sandık kartına nadirlik çerçeve/ışık rengi, sağ üstüne eşya düşme oranlarını (`Tahta %30` vb.) gösteren `i` butonu ve en altına tam genişlikte **tıklanabilir fiyat butonu (`💎 40`)** eklenir; bakiyenin yetmediği fiyatlar soluk/kızıl gösterilir.
  * Kaynak paketlerine isimleri (`+2.000 Erzak`) eklenir; ilgili kaynak deposu doluysa buton `"Depo Dolu"` olarak kilitlenir.

---

## 5. Öncelik Sırası (En Çok Etki Eden 5 Değişiklik)

1. **Üst Çubuk Taşmasını Düzeltme (`k` formatı + tek satır kaynak + devlet sayaçlarını gruplama) ve Minimap'i `96×72 px` Boyuta Küçültme** — **Zorluk: Düşük**
   * *Etki:* Ana ekrandaki kırık görünümü (kesilen Demir, kaybolan Altın) hemen çözer ve 3D harita görüş alanını ~%30 büyütür.
2. **Sistem Emojilerini ve Beyaz Scrollbar'ı Kaldırma + CSS "Sıcak Ceviz & Eskitme Pirinç" Tema Değişkenleri** — **Zorluk: Düşük–Orta**
   * *Etki:* Sıfır büyük görsel kullanarak (iOS Safari RAM dostu CSS gradyan + inline SVG ikon seti) tüm panelleri [10_yeni_harita_taslak.png](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/arayuz/ekran/10_yeni_harita_taslak.png) estetiğine taşır.
3. **%88 Tam Ekran Modallardan Sağ Yan Çekmeceye (`390–430 px`) Geçiş + Altıgen Seçiminde Kamera Ortalaması** — **Zorluk: Orta**
   * *Etki:* Yönetim sırasında haritayı görünür tutar, seçilen şehrin (`Trapezus`) panel altında kalmasını engeller ve yüzen sağ madalyonlarla kesintisiz menü geçişi sağlar.
4. **Şehir ve Komutan Panellerinde Dikey Sıkıştırma + Tüm Tıklama Alanlarını `44×44 px` Standardına Çıkarma** — **Zorluk: Orta**
   * *Etki:* `Binalar` sekmesinde binaların görünmemesi, `Komutan` ve `Hazine` kartlarının alttan kesilmesi ve küçük `Ödülü al` / `X` butonlarına basamama sorunlarını bitirir.
5. **Savaş Raporu Tek Satırlı Kayıp Tablosu ve Hazine Kart/Bakiye Hiyerarşisi** — **Zorluk: Orta**
   * *Etki:* Savaş sonucunu zihinden işlem yapmadan 1 saniyede okutur; Hazine ekranında ürün anlaşılırlığını ve hatalı harcama korumasını güçlendirir.

---

## 6. Görsel Taslak İçin İngilizce İstem (Prompt)

```text
Mobile strategy game UI screenshot in 812x375 landscape aspect ratio, "Hilal ve Haç — 1190", seamless fusion of a pre-rendered 3D miniature diorama map on the left and a clean HTML/CSS-achievable medieval UI layout on the right. Left half shows a sunlit 1190 Anatolian hex map with warm top-left golden lighting, lineless 3D miniature Seljuk citadel with turquoise fluted domes labeled "Konya" on a dark emerald-and-gold plaque, olive trees, rocky snow-dusted mountains, winding river, subtle hex grid, and a soft emerald territory border. Top bar is a slim 36px dark walnut and burnished bronze strip (#1E1812) with subtle top-left warm specular bevel (#F2D28B), showing the Seljuk star crest "SELÇUKLU", five compact single-line resource counters with crisp illustrated icons and tabular numbers (37.1k wheat, 28.0k wood, 24.4k stone, 20.0k iron, 16.2k gold) each underlined by a thin 2px capacity bar, plus a sapphire diamond counter (70+) and 44px speed (1x) button on the right. Top-left corner has a compact 96x72px gold-framed minimap. Far right edge features 5 floating circular antique-bronze medallion buttons (46x46px) with crisp duotone gold icons and small crimson notification badges. Attached to the right menu is an open 380px right side-drawer panel (#221B14 gradient, no heavy background texture, ultra-thin gold border with delicate Seljuk geometric corner flourishes, no visible white scrollbar) titled "KONYA — BAŞKENT" in Cinzel gold serif, compact underline tabs ("Binalar", "Ordular", "Hastane"), a slim single-row production summary strip, compact construction slot chips, and clean dark-walnut building cards with crisp duotone gold SVG icons and tactile 44px amber-gold "Yükselt" buttons. Crisp UI typography, high contrast ivory text (#F4EAD5), premium mobile historical strategy aesthetic, sharp 2D UI overlay on warm 3D miniature world.
```
