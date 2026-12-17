### 1. Temel Prensip: Kapağı Kesmek Yerine "Sıkışma → Donma → Perdeli Takas"
3D perspektifli görseli ikiye kesip döndürmek derinlik algısını yıkar. İki görselle (`KAPALI` / `AÇIK`) güçlü açılış hissi şu 3 karelik göz yanılmasıyla verilir:
* **812×375 Sahne Yerleşimi:** Yükseklik dar olduğu için sandık tabanını ekranın alt **%20** çizgisine oturtun (üstte ışık, sikke ve çıkacak komutan kartları için ~220px baş mesafesi kalsın). İki görseli üst üste koyun (`AÇIK` olan `opacity: 0` hazır beklesin).
* **0 ms Perdeli Takas:** Sandık maksimum sıkışıp **40–100 ms tamamen donduktan (hit-stop)** sonra tek karede `KAPALI` gizlenir, `AÇIK` görünür. Aynı karede `AÇIK` sandık dikey uzayarak (`scale(0.88, 1.16)`) yukarı sıçrar; önündeki **80 ms'lik sıcak ışık halkası + toz/sikke patlaması** keskin geçişi gözden gizler. Beyin kapağın şiddetle açıldığını varsayar.
* **4 Sandık Türü × 3 Kademe Ayrımı:**
  * **Sandık Türü (Ağırlık & Ses):** *Tahta* (hafif sekme, bol toz, ahşap gıcırtısı) → *Gümüş/Altın* (tok düşüş, metal kilit şakırtısı) → *Efsanevi* (sekmesiz ağır iniş, derin bas).
  * **Açılış Kademesi (Süre & Işık Evrimi):** Kademe yükseldikçe gerilim uzar ve sızan ışık renk değiştirir (Tahta sandıktan *Efsanevi* kızıl-altın ışık sızması oyuncuda sürpriz/dopamin etkisi yaratır).

---

### 2. Kademe Kademe Zaman Çizelgesi (ms)

#### KADEME 1: SIRADAN (Toplam: ~1.350 ms) — *Hızlı, tok, günlük akışı yormayan*
* **0–220 ms | Giriş:** Arka plan `%55` kararır. `KAPALI` sandık `-110px` yukarıdan hafif uzamış (`scale(0.94, 1.08)`) düşer; **220 ms**'de yere vurup ezilir (`scale(1.12, 0.86)`).
* **220–650 ms | Gerilim:** `±1.5px` / `±1°` hafif titreme. Kilit çizgisi üzerinde yatay kehribar ışık (`#FFB84D`) belirir. **550–650 ms**'de patlama öncesi aşağı sıkışır (`scale(1.10, 0.88)`).
* **650–690 ms | Hit-Stop:** 40 ms tam hareketsizlik; ışık çizgisi maksimum parlaklığa çıkar.
* **690–820 ms | Patlama (Kapalı→Açık):** **690 ms**'de anlık görsel takası. `AÇIK` sandık `scale(0.92, 1.12)` yukarı esner, önünde kısa sıcak parlama (`opacity: 0.7 → 0`, 80 ms) çakar ve **820 ms**'de yaylanarak (`1.03 → 1.0`) oturur.
* **Parçacıklar:** **220 ms** tabandan iki yana 4 toz pufu; **690 ms** ağızdan dışarı parabolik seken **5 altın sikke** + yukarı süzülen 6 altın tozu.
* **Kamera:** **220 ms** 2px dikey sarsıntı (60 ms); **690 ms** 3px sarsıntı + `%102` çok hafif odak.
* **Ses Vuruşları:** `0 ms` kısa rüzgar → `220 ms` tok zemin darbesi → `320 ms` kısa kilit gıcırtısı → `690 ms` mandal şakırtısı + küçük sikke şıngırtısı.
* **820–1.350 ms | Kartlara Geçiş:** **1.100 ms**'de sandık `scale(0.90)` ile hafif geriye/aşağı çekilir, ilk komutan eşyası kartı sandığın içinden çıkar.

---

#### KADEME 2: DEĞERLİ (Toplam: ~2.100 ms) — *Çift zorlanma, kilit kırılma hissi*
* **0–240 ms | Giriş:** Arka plan `%68` kararır. `-130px`'ten sert düşüş; **240 ms**'de ezilme (`scale(1.15, 0.83)`).
* **240–1.150 ms | Gerilim (2 Dalga):**
  * *350–700 ms (1. Zorlanma):* Sandık hafif şişer (`scale(1.05)`), kilit aralığından kehribar ışık fışkırır.
  * *700–1.150 ms (2. Zorlanma):* Işık rengi **parlak beyaz-altın / turkuaz** tonuna kırılır, sandık arkasından 2 çapraz ışık huzmesi sızar; titreme `±3px` / `±2.5°` hızlanır, sandık iyice basılır (`scale(1.16, 0.82)`).
* **1.150–1.210 ms | Hit-Stop:** 60 ms tam donma ve **anlık ses kesilmesi** (patlama kontrastını büyütür).
* **1.210–1.420 ms | Patlama (Kapalı→Açık):** **1.210 ms**'de takas + tam ekran `%35` sıcak altın flaş (90 ms) + genişleyen şok halkası. `AÇIK` sandık yerden **14px havaya sıçrar** (`scale(0.88, 1.16)`), **1.380 ms**'de tokça yere geri oturur.
* **Parçacıklar:** **240 ms** 6 toz pufu + 2 metal kıvılcımı; **1.210 ms** iki yana fıskiye gibi saçılan **10–12 sikke** + hızlı yükselen **10 kor kıvılcımı**.
* **Kamera:** Gerilimde sahne yavaşça yaklaşır (`scale: 1.0 → 1.07`); **1.210 ms**'de aniden `1.0`'a geri teper (zoom-punch) + 5px sarsıntı (140 ms).
* **Ses Vuruşları:** `240 ms` zırhlı darbe → `420 ms` zincir/metal gerilmesi → `720 ms` yükselen bakır nefesli uğultusu → `1.150 ms` sessizlik → `1.210 ms` kilit patlaması + kısa boru vuruşu + zengin sikke şakırtısı.
* **1.420–2.100 ms | Kartlara Geçiş:** Sandık arkasında yumuşak nefes alan ışık halesi; **1.850 ms**'de ilk kart fırlar.

---

#### KADEME 3: EFSANEVİ (Toplam: ~3.000 ms) — *1190 İhtişamı ve "Sahte Duraksama (Fake-out)"*
* **0–280 ms | Giriş:** Arka plan `%80` kararır, ekran kenarlarına sıcak kızıl-altın vinyet çöker. Ağır düşüş; **280 ms**'de sert çarpma (`scale(1.18, 0.80)`).
* **280–1.450 ms | Gerilim:** Titreme `±2px → ±4px` tırmanır. **900 ms**'de sızan ışık aniden **yakut kızılı ve saf altına** (`#FF3B1F` → `#FFE57F`) döner; sandık gövdesinden 3 ayrı ışık huzmesi dışarı vurur.
* **1.450–1.720 ms | Sahte Duraksama & Vakum:** **1.450 ms**'de titreme bıçak gibi durur! Dışarı sızan tüm ışıklar hızla sandığın içine çekilir, sandık kendi içine büzülür (`scale(1.14, 0.82)`). **1.620–1.720 ms** arası 100 ms ölüm sessizliği.
* **1.720–2.020 ms | Büyük Patlama (Kapalı→Açık):** **1.720 ms**'de takas + `%65` sıcak beyaz-altın flaş (110 ms) + çift şok halkası. `AÇIK` sandık **24px havaya fırlar** (`scale(0.84, 1.20)`), **1.940 ms**'de yere ikinci bir darbe (`3px` sarsıntı) vurarak oturur. Ağzından yukarı dikey bir ışık sütunu yükselir.
* **Parçacıklar:** **280 ms** geniş toz dalgası + taş sıçraması; **1.720 ms** **16–18 sikke** (3 tanesi `scale(1.6)` büyüyüp ekranın alt köşelerine uçarak 3D derinlik verir) + meşale közü gibi kıvrılarak yükselen **14 kıvılcım**.
* **Kamera:** Gerilimde `scale: 1.0 → 1.14` dramatik yaklaşma; **1.450 ms** vakumda `1.16` kilitlenme; **1.720 ms**'de `0.98 → 1.02` sert geri tepme + 7px sönümlenen ekran sarsıntısı (220 ms).
* **Ses Vuruşları:** `280 ms` savaş davulu + taş darbesi → `450 ms` derin koro/yaylı gerilimi + metal çatırdaması → `1.450 ms` ters vakum çekilişi (`reverse whoosh`) → `1.620 ms` tam sessizlik → `1.720 ms` 1190 savaş borusu/bakır akoru + derin bas (`sub-boom`) + hazine patlaması.
* **2.020–3.000 ms | Kartlara Geçiş:** Dikey ışık sütunu ve közler süzülürken **2.650 ms**'de ilk komutan eşyası kartı ışık sütununun içinden doğar.

---

### 3. Dokununca Hızlandırma (Tap-to-Skip UX)
Animasyon hızını (`2x/4x`) çarpmak yerine **anlamlı duraklara zıplayan (state-jump)** yapı kurun:
* **0–180 ms Dokunma Kilidi:** Sandık açılırken yapılan kazara çift dokunuşları yoksayın.
* **Gerilim Sırasında 1. Dokunuş:** Gerilimi iptal edip doğrudan **Patlama karesine** zıplayın (`KAPALI→AÇIK` takası, flaş, patlama sesi ve sikke saçılması yine çalışsın). Böylece oyuncu kademe rengini ve sandığın açıldığını kaçırmaz ama beklemeyi ~350 ms'ye indirir. Gerilim sesini 50 ms fade-out ile kesin.
* **Sandık Açıldıktan Sonra Dokunuş:** Beklemeyi atlayıp anında **1. Komutan Eşyası Kartını** ekrana getirin.
* **Kart Akışı & Özet:** Kart animasyonu sürerken dokunuş kartı anında yerine oturtur; açık kartta dokunuş sıradaki karta geçirir. Sağ üstte küçük **"Atla »"** butonu kalan kartları geçip doğrudan **Kaynak Özetini** açar.

---

### 4. Kaçınılması Gerekenler (Tasarım & iOS Safari Sınırları)
* **Kapak kesip döndürmek ve dönen "çarkıfelek" ışın (`sunburst`) kullanmak:** Perspektifi bozar ve 1190 Orta Çağ strateji ağırlığını ucuz slot oyununa çevirir; dönen ışın yerine *sabit dikey ışık sütunu, sıcak hale ve yükselen köz* kullanın.
* **CSS `filter: blur()`, `drop-shadow()` veya `box-shadow` anime etmek:** iOS Safari'de her karede GPU tamponu (offscreen buffer) yeniden çizdirir, bellek şişirir ve FPS düşürür. Yalnızca **`transform: translate3d() scale() rotate()` ve `opacity`** anime edin; parlamaları önceden yumuşatılmış küçük PNG veya `radial-gradient` katmanlarının `opacity` değeriyle yapın.
* **`AÇIK` görseli son anda yüklemek:** Takas anında DOM'a yeni `<img>` eklemek Safari'de 1–2 kare beyaz flaş/boşluk yaratır. Açılış başlamadan iki görsele de `await img.decode()` uygulayın ve üst üste hazır tutun.
* **Her parçacık için DOM elemanı yaratıp silmek:** Patlama anında 30 `<div>` üretmek takılma (GC stutter) yapar. Başta sabit **22–24 elemanlık bir DOM havuzu** oluşturup CSS sınıflarıyla tekrar kullanın ve `will-change: transform, opacity` özelliğini yalnızca aktifken verip animasyon bitince kaldırın (iOS VRAM koruması).
* **Tüm ekranı (`body`) sarsmak:** UI çerçevesini veya tam ekran arka planı değil, yalnızca `#sandik-sahnesi` kapsayıcısını `translate3d` ile sarsın.
* **Sıradan sandığı uzatmak:** Uzun gerilim her sandıkta olursa oyuncu körleşir; 1.5 saniye üstü gerilimi yalnızca *Değerli* ve *Efsanevi* kademeye saklayın.
