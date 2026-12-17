# Hilal ve Haç — 1190: Görsel ve Animasyon Sanat Yönetimi Raporu (Tur 1)

## 1. Mevcut Görsellerin Eleştirisi

* **Harita ve Arazi — 4/10** ([01_harita.png](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/ref/01_harita.png), [02_harita_yakin.png](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/ref/02_harita_yakin.png))
  * **Ölçek ve dikiş kopukluğu:** Karlı dağlar (Sv.25/50) ve Attaleia–Antiochia kıyı hattı sert altıgen testere kenarlarıyla kesiliyor; Konya ve Malatya yanındaki tekil dev "brokoli" ağaçlar dağlardan ve şehirlerden büyük.
  * **Görsel gürültü ve düzlük:** Her altıgendeki siyah seviye rozetleri (`1–50`), yüksek kontrastlı bozkır fırça izleri ve dağ zirvelerini düz kesen parlak camgöbeği sınır çizgisi derinliği öldürüyor.
* **Şehir ve Yerleşimler — 4/10** ([02_harita_yakin.png](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/ref/02_harita_yakin.png), [05_yuruyen_ordu.png](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/ref/05_yuruyen_ordu.png))
  * **Çıkartma (sticker) etkisi:** Konya, Tarsus ve özellikle yeşil ovaya keskin bej yamayla oturan Sis tam karşıdan (`0–15°`) çizilmiş; zeminde temas gölgesi (AO) olmadığı için haritaya yapıştırılmış duruyor.
  * **Rozet altında kaybolma:** Kaynak yataklarındaki kamp/üretim yapıları, üstlerine binen büyük yuvarlak örs/buğday ikonlarının altında eziliyor.
* **Birimler ve Yürüyüş — 3/10** ([05_yuruyen_ordu.png](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/ref/05_yuruyen_ordu.png), [yuruyus_sprite_selcuklu.png](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/ref/varliklar/yuruyus_sprite_selcuklu.png))
  * **Stil ve açı çatışması:** Harita kontursuz ve tepeden boyalıyken birimler kalın koyu çizgi roman konturlu, cel-shade ve tam **90° yan profil**; haritada üst üste binince (`I · 1654`) bozkır dokusunda okunmuyor ve çapraz yürüyüşte kayma hissi veriyor.
  * **Zayıf kare döngüsü:** 8 karede ağırlık aktarımı yok; atlı komutanda (kare 0–3) gövde ve sancak donuk, yalnız ön bacak iki poz arasında oynuyor ve YZ kaynaklı kuyruk/kontur titremesi var.
* **Arayüz Paneli — 5/10** ([03_sehir.png](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/ref/03_sehir.png), [06_savas_raporu.png](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/ref/06_savas_raporu.png))
  * **Web formu hissi:** Sağ kenardaki **kalın beyaz masaüstü tarayıcı kaydırma çubuğu** ve düz `1px` çerçeveli kutular mobil strateji atmosferini kırıyor.
  * **Kuru sunum:** Başkent paneli görsel bina kartları yerine metin listesinden, savaş raporu ise dramatik görsel geri bildirim yerine `Önce/Sonra` sayı tablosundan ibaret.
* **İkonlar ve Portreler — 4.5/10** ([04_komutan.png](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/ref/04_komutan.png), [06_savas_raporu.png](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/ref/06_savas_raporu.png))
  * **Üslup karmaşası:** Alt bardaki modern clipart ikonlar (`Hazine` mavi elması), çizgisel soluk `Şehzade Kemeri` ve düz ders kitabı illüstrasyonu tarzındaki `Kutbeddin Melikşah` portresi aynı oyuna ait durmuyor.
  * **Mobil okunabilirlik:** Savaş raporundaki tek renkli küçük altın birlik silüetleri `812×375` ekranda birbirine karışıyor.

---

## 2. "3D Görünüm" Tekniği ve Kamera Açısı

* **Doğru Teknik:** **Önceden render edilmiş 3D sprite'lar (2.5D) + altıgenlere gömülü kabartma/kıyı kalınlığı ve yönlü gölge.**
  * *Neden diğerleri değil?* `Phaser Light2D` (normal map) atlas belleğini ikiye katlar ve mobil WebGL fill-rate'ini yorar; açık haritada güneş sabittir, ışığı doğrudan render'a gömmek (baked lighting) sıfır GPU maliyetiyle daha kaliteli hacim verir. `Three.js` katmanı ise derlemesiz yapıda çift WebGL bağlamı, iOS Safari bellek şişmesi ve altıgen seçim (picking) kayması yaratır.
  * *Uygulama:* Arazi chunk'larında deniz kıyısına **kaya/toprak etek (cliff bevel)** ve biyom geçişlerine yumuşak alfa maskesi ekleyin. Dağ, orman kümesi, kale ve kaynak yataklarını altıgenin üst kenarından **%25 dışarı taşan (overhang)**, altında `%35` opak elips **temas gölgeli** 2.5D sprite'lar olarak `depth = y` sıralamasıyla çizin.
* **Kamera Açısı:** **45°–50° eğimli 3/4 ortografik taktik bakış** (altıgen yatay:dikey oranı **~1 : 0.78**). Tam tepeden (90°) hacmi yok eder; alçak izometrik (30°) ise 25.000 altıgende arka karoları dağ/kale arkasına saklar. `48°` açı hem bina/asker cephesini 3D gösterir hem de dokunmatik altıgen seçimini ve sınır okunabilirliğini korur.

---

## 3. Tek Üretim Mantığı (Durağan + Animasyon Hattı)

* **Stil Rehberi:**
  * **Işık:** Sabit **Sol-Üst (315° yön, 55° yükseklik)** sıcak güneş (`#FFF1D0`) + sağ-altta soğuk lacivert-mor gölge (`#3B4C66`, saf siyah yasak).
  * **Palet:** Arazi **%35 düşük doygunlukta** (arka plan); kaleler, sınırlar ve ordular yüksek kontrastta (Hilal: turkuaz/zümrüt/altın; Haç: bordo/lacivert/çelik).
  * **Malzeme ve Kontur:** Siyah çizgi roman konturu kaldırılmalı; mat taş/toprak ile parlak metal miğfer/zırh (rim-light) ayrılmalı, ayırma için yalnız zemin AO gölgesi kullanılmalı.
  * **Ölçek:** Taktik diorama hiyerarşisi: `Başkent > Kale > Ordu > Kaynak Yatağı > Ağaç kümesi`.
* **Tutarlı Üretim Hattı (Blender Şablonu + YZ):**
  * Serbest ChatGPT üretimi bırakılmalı. Blender'da `48°` ortografik kamera, `315°/55°` güneş ve `Shadow Catcher` zeminli **tek bir ana sahne** kurun.
  * 3D modelleri (hazır ortaçağ low-poly + Meshy/Tripo ile üretilen özel yapılar) aynı stilize PBR malzemeyle bu sahnede render edin. 2D YZ (ComfyUI) kullanılacaksa bile bu Blender sahnesinden alınan **Depth/Canny haritası (ControlNet) + tek stil LoRA/IP-Adapter + sabit renk LUT'u** zorunlu tutulmalı.
* **Animasyon Üretimi:** Birimler ve kuşatma araçları aynı Blender sahnesinde iskelet (Mixamo/rig) animasyonuyla **3 yönde** (Sağ, Sağ-Üst, Sağ-Alt; sol yönler Phaser'da `flipX` ile aynalanarak 6 yön elde edilir) şeffaf `TextureAtlas` olarak basılmalı. Küçük sprite'larda titreme yapan "YZ video → kare" yöntemi yalnız tam ekran sandık/portre efektlerinde kullanılmalı.

---

## 4. Öncelikli Animasyon Listesi

1. **P1 — Yürüyüş (6 Yön):** `0.8 sn` döngü, **8 kare (10 FPS)** × 3 yön (`flipX` ile 6 yön), 3D rig → sprite atlas + ayak altı toz parçacığı (komutan + 2 asker ayrı katman).
2. **P1 — Savaş Çarpışması:** `1.2 sn` döngü, **10 kare (10 FPS)** karşılıklı saldırı sprite'ı + kıvılcım `ParticleEmitter` + uçan hasar sayısı + hafif `camera.shake`.
3. **P1 — Kuşatma (Mancınık ve Sur):** `2.0 sn` döngü; mancınık atışı **8 kare**, kaya mermisi parabolik Phaser `Tween` (`0.6 sn`), surda toz/taş patlaması **6 kare** + kalenin hasarlı dokuya geçişi.
4. **P1 — Fetih:** `1.1 sn`; yeni sancağın yukarıdan saplanması (`Back.easeOut` tween) + zeminde genişleyen altıgen ışık/toz halkası + **6 kare** bayrak geçişi.
5. **P2 — Bina Yükseltme:** İnşaatta iskele + toz döngüsü (**6 kare**, `1.2 sn`); bitişte `0.9 sn` additive altın ışık sütunu ve binada `scale` sıçraması (`1.0 → 1.12 → 1.0`).
6. **P2 — Sandık Açma:** `1.6 sn`, **12 kare (10 FPS)** 3D render sandık (sarsılma → kapak açılışı → ışık patlaması) + eşya kartı `Tween` çıkışı.
7. **P2 — Seviye Atlama:** `1.2 sn`, Phaser `Tween` ile dönen altın mühür halkası + yükselen 20 kıvılcım parçacığı.
8. **P3 — Ortam:** Kalelerde **6 kare (`1.0 sn`)** ortak bayrak dalgalanması; kıyıda hafif alfa köpük nabzı (`2.5 sn`); kuşatmada tek `32×32` dokulu yükselen duman `ParticleEmitter`.

---

## 5. Onay İçin İlk Örnek Paketi (5 Varlık)

1. **10 Altıgenlik Arazi Kesiti:** Bozkır, çoklu küçük ağaçlı orman, gölgeli karlı dağ, kıyı kalınlığı ve demir yatağı (`256×256 px` kaynak, `128×128 px` oyun içi).
2. **Selçuklu Başkenti (Konya):** `48°` 3D render saray (`160×160 px`) + **6 kare** dalgalanan sancak + zemin gölgesi.
3. **Selçuklu Ordu Seti:** Süvari komutan ve mızraklı; **3 yön × 8 kare** yürüyüş + **6 kare** vuruş (`96×96 px`/kare).
4. **Kuşatma Seti:** Mancınık **8 kare** atış (`128×128 px`) + hasarlı kale durumu.
5. **UI/Portre Örneği:** Hacimli ışıklı `Kutbeddin Melikşah` portresi (`512×512 px`), 3D dokulu `Şehzade Kemeri` (`128×128 px`) ve tarayıcı çubuksuz taş/pirinç 9-slice panel kartı.
* **Sunum:** Durağan görsel değil; `812×375` telefonda açılan, **"Eski / Yeni"** geçiş düğmeli tek sayfalık canlı Phaser 3 sahnesi.

---

## 6. Riskler ve Önlemler

* **Performans (Draw Call):** 25.000 altıgende dağ ve ağaçları ayrı `Sprite` yapmayın; arazi + statik kabartmaları mevcut **chunk dokusuna** basın, yalnız ekrandaki (culling) ordular, bayraklar ve aktif savaşlar canlı `Sprite` olsun.
* **Mobil Bellek (iOS VRAM):** 24 devlet × 6 yön ayrı atlas olursa Safari çöker. **Hilal ve Haç için 2 ana birim atlası** üretip devlet ayrımını sancak/kalkan renk maskesi (`tint`/katman) ile çözün (%85 VRAM tasarrufu).
* **Okunabilirlik:** Arazi doygunluğunu kısın; seviye rozetlerini (`1–300`) normal zoom'da gizleyip yalnız yakınlaşınca (LOD) gösterin.
* **Tarihî Doğruluk (1190):** YZ'nin 16. yy Osmanlı kubbesi veya fantastik zırh üretmesini önlemek için 1190 referansı kilitleyin (Selçuklu: konik tolga, zincir/lamellar zırh, kümbet mimarisi; Haçlı: *nasal/great helm*, haçlı surcoat).
* **Tutarlılık:** Tek Blender `48°` kamera/ışık şablonundan geçmeyen hiçbir görseli oyuna almayın.
