**"Hilal ve Haç — 1190"** için mobil (iOS Safari) akustiğine, Web Audio sentez sınırlarına ve 12. yüzyıl Anadolu/Doğu Akdeniz estetiğine göre hazırlanmış ses tasarım raporu aşağıdadır.

---

## 1) Mevcut Ses Setinin En Büyük 5 Sorunu

* **1. Tekdüze UI Tıkı ve Mikro-Varyasyon Eksikliği (Yorgunluk & Tekrar):**
  * Her düğme, sekme ve menüde hiçbir perde, filtre veya seviye çeşitlemesi olmadan birebir aynı bandpass gürültü tıkının (`click`) çalması "makineli tüfek" etkisi yaratıyor.
  * Sekme geçişi, pencere açma/kapama ve altıgen seçimi gibi farklı fiziksel ağırlıktaki eylemlerin ya aynı sese binmesi ya da tamamen sessiz kalması uzun mobil oturumlarda ciddi işitsel yorgunluğa yol açıyor.
* **2. Küresel "Taş Salon" Yankısı (%28 Islak, 2.2 sn) ve Kompresör Pompalaması (Karışım):**
  * Tüm seslerin (UI dahil) 2.2 saniyelik taş salon yankısına %28 ıslaklıkla girmesi, telefon hoparlörlerinin dar orta bandını (`1–4 kHz`) çamurlaştırıyor.
  * Uzayan yankı kuyrukları ardışık tıklama ve altın/çekiç seslerinde üst üste binerek ana kompresörü tetikliyor (pumping); kritik uyarılar (`threat`) maskeleniyor ve "3D minyatür masaüstü" yakınlığı kaybolup boş bir mağara hissine dönüşüyor.
* **3. Boru (`horn`), Çan (`bell`) ve Davul (`drums`) Seslerinin Anlamsal Aşınması (Tekrar & Hiyerarşi):**
  * Gerçekçi `horn` kaydının hem "ordu gönderme" hem de sıradan "hareket hakkı" için çalınması, borunun stratejik ağırlığını yok ediyor ve tek kaydın ezberlenmesine (*sample fatigue*) neden oluyor.
  * `drums` sesinin "iyileştirme" gibi dingin bir eylemde, `bell` (çan) sesinin ise hem `built` hem her türlü `levelup` olayında tekrarlanması eylemlerin anlamını birbirine karıştırıyor.
* **4. 1190 "Hilal ve Haç" İkililiği ile 3D Minyatür Dokusunun Eksikliği (Kimlik):**
  * Mevcut yapı taşları (`bell`, `brass`, `hammer`, `coin`) ağırlıklı olarak jenerik Batı ortaçağ / Avrupa kilise çanı tınısına yaslanıyor; Selçuklu/Doğu Akdeniz kanadının sıcak kamış, deri, mızraplı tel ve dövme bakır dokusu eksik.
  * Görsel dünya **3D minyatür (maket/savaş masası)** iken sesler aşırı ağır metalik ölçekte; ahşap piyon, parşömen ferman ve taş/seramik altıgen dokunsallığı bulunmuyor.
* **5. Kayıt–Sentez Doku Kopukluğu ve Kritik Geri Bildirim Boşlukları (Karışım & Kimlik):**
  * 4 adet CC0 boru kaydı ile saf Web Audio sentezleri ortak bir filtre/doygunluk katmanından geçmediği için kayıtlar oyuna "sonradan yapıştırılmış" duruyor.
  * Oyuncunun dakikada onlarca kez yaptığı **altıgen seçme (`select`)** ile duygusal zirve anları olan **eşya kartı kademeleri (`reveal1/2/3`)**, **kuşatma (`siege`)** ve **kutsal şehir (`holy`)** olaylarının sessiz kalması oynanış tatminini düşürüyor.

---

## 2) Ses Kimliği: 1190 Anadolu / Haçlı Dönemi ve 3D Minyatür Paleti

* **Çekirdek Konsept — "Savaş Odası Minyatür Masası + İki Kültürün Nefesi":**
  * **Yakın Plan (UI & Harita):** Kuru, yakın ve dokunsal minyatür masa sesleri (ceviz/sedir ahşap piyon, parşömen ferman, cilalı taş/seramik altıgen, pirinç kumpas mandalı).
  * **Orta ve Uzak Plan (Strateji, Ordu, Zirve Olaylar):** **Hilal** (Anadolu Selçuklu) ve **Haç** (3. Haçlı Seferi) tınılarının ne tek tarafa kayan ne de anakronik duran modal dengesi (üçlüsüz **Açık Beşli `1 : 1.5 : 2`** ve **Hüseyni/Dorian** ortak aralıkları).

* **Önerilen Enstrüman ve Doku Paleti (Web Audio Karşılıklarıyla):**
  * **Kudüm ve Nakkare:** Tam dörtlü/beşli aralıklı çift bakır-deri kase vuruşları ("düm-tek"; hızlı frekans düşüşlü sinüs + bandpass deri darbesi) — eğitim, bildirim ve kutlamalar için.
  * **Kös ve Askerî Davul:** Derin gövdeli ama telefon hoparlöründe duyulması için `120–220 Hz` üst harmonikleri yumuşak doygunlukla (`WaveShaper`) güçlendirilmiş ağır vuruşlar — `threat`, `siege`, `chestBoom` için.
  * **Ney / Kamış Nefesi:** Dar bantlı (`yüksek Q`) pembe gürültü rezonansı + hafif sinüs gövdesi — iyileştirme, `holy` ve `reveal3` halesi için.
  * **Ud / Kopuz / Kanun Teli (Mızraplı Tel):** Hızlı alçak-geçiren filtre zarfına sahip `triangle + sawtooth` (veya kısa Karplus-Strong gecikme hattı) — jenerik çan arpeji yerine `levelup`, `built` ve `reveal1/2/3` için birincil melodik kimlik.
  * **Halile / Parmak Zili / Dövme Bakır Kase:** Uyumsuz (*inharmonic*, `1 : 1.41` veya `1 : 1.47`) FM metalik tınılar — katedral çanı yerine dönem zili ve bildirimler için.
  * **Doğal Savaş Borusu (Oliphant / Buisine) & Modal Organum:** Yalnızca 1. ve 5. doğuşkanları vurgulayan kemik/pirinç borular ve `holy` için açık beşli vokal/formant pad'leri.
  * **Ahşap, Parşömen, Keten ve Zincir Zırh:** Filtresi hareket eden pembe/kahverengi gürültü ve kısa üçgen dalga darbeleri.

* **Kesinlikle Kaçınılacaklar:**
  * **8-bit / Retro Arcade Tınıları:** Filtresiz saf `square`/`sawtooth` dalgalar ve lazer benzeri doğrusal frekans kaymaları.
  * **Modern Pop/Casino Majör Arpejleri ve Ağır Kilise Çanları:** `C–E–G–C` majör üçlü fanfarlar (dönem atmosferini ucuz mobil bulmaca oyununa çevirir).
  * **Barutlu Top / Tüfek Patlamaları:** 1190 yılında ateşli silah yoktur; `siege` ve `chestBoom` barut patlaması değil, mancınık (*trebuchet*) gerilimi, kaya/kereste darbesi ve kös rezonansı olmalıdır.
  * **Valfli Modern Senfonik Bakırlar:** Kromatik fanfarlar yerine doğal boru aralıkları kullanılmalı.
  * **<95 Hz Saf Alt-Bas ve 3–4.5 kHz Sivri Rezonanslar:** Telefon hoparlöründe `<95 Hz` duyulmaz, yalnızca distorsiyon ve kompresör pompalaması üretir; `3–4.5 kHz` sivri tepeler ise 10 dakikada kulak yorar.

---

## 3) Web Audio Sentez Tarifleri (Mevcut ve Eksik Tüm Sesler)

> **Teknik Notlar:**
> * Tüm seviyeler `0 dBFS` tepe referanslıdır; **`click` (`-24 dB`) setteki en sessiz sestir.**
> * Web Audio'da üstel zarf (`exponentialRampToValueAtTime`) sıfıra inemeyeceği için sönüm hedefi `0.0001` alınmalıdır.
> * `FM (Taşıyıcı : Modülatör, İndeks Hz)` ifadelerinde modülatör osilatörü bir `GainNode` (indeks) üzerinden taşıyıcının `frequency` parametresine bağlanır.

### A. Mevcut Sesler (İyileştirilmiş Sentez Tarifleri)

* **`click` (Genel Düğme Tıkı — Minyatür Ahşap Dokunuşu)**
  * **Dalga / Kaynak:** `triangle` osilatör (ahşap gövde) + `pembe gürültü` (parmak teması).
  * **Frekanslar:** `triangle` `620 Hz → 240 Hz` (`12 ms` üstel düşüş).
  * **Zarf (ms):** Gövde `A: 1, D: 18, S: 0, R: 8`; Gürültü `A: 0.5, D: 9, S: 0, R: 4`.
  * **Filtre:** Gürültüde `BPF 1350 Hz (Q: 2.8)`; çıkışta `HPF 160 Hz`, `LPF 4200 Hz`.
  * **Süre:** `28 ms`
  * **Ses Seviyesi:** **`-24 dB`** *(en sessiz taban referans)*
  * **Rastgele Çeşitleme:** Perde `±45 cent`, BPF kesim `±140 Hz`, seviye `±1.0 dB`.

* **`error` (Geçersiz İşlem — Tok Kilitli Ahşap Çift Darbe)**
  * **Dalga / Kaynak:** `triangle` (%85) + `square` (%15) çift nota (`0 ms` ve `65 ms`).
  * **Frekanslar:** 1. darbe `230 Hz → 175 Hz`; 2. darbe `185 Hz → 135 Hz` (aşağı tam dörtlü ret hissi).
  * **Zarf (ms):** Her darbe için `A: 2, D: 48, S: 0, R: 25`.
  * **Filtre:** `LPF 950 Hz (Q: 1.4)`, `HPF 120 Hz`.
  * **Süre:** `150 ms`
  * **Ses Seviyesi:** `-17 dB`
  * **Rastgele Çeşitleme:** Perde `±25 cent`, iki darbe arası süre `±6 ms`.

* **`build` (İnşaat / Yükseltme — 3'lü Ritmik Ahşap Tokmak ve Taş Yontma)**
  * **Dalga / Kaynak:** `0, 135, 270 ms`'de 3 vuruş: `triangle` (tokmak) + `beyaz gürültü` (taş yongası).
  * **Frekanslar:** Vuruşlar sırasıyla `240→115 Hz`, `255→120 Hz`, `280→130 Hz`.
  * **Zarf (ms):** Her vuruşta gövde `A: 2, D: 65, S: 0, R: 30`; taş gürültüsü `A: 1, D: 18, S: 0, R: 10`.
  * **Filtre:** Gürültüde `BPF 2100 Hz (Q: 3.0)`; genel çıkışta `LPF 3800 Hz`, `HPF 130 Hz`.
  * **Süre:** `410 ms`
  * **Ses Seviyesi:** `-15 dB`
  * **Rastgele Çeşitleme:** Her vuruşta perde `±50 cent`, vuruş zamanlaması `±10 ms` (insansı usta ritmi).

* **`built` (İnşaat Bitti — Mızraplı Tel + Dövme Pirinç Onay Çifti)**
  * **Dalga / Kaynak:** `0 ms` ve `140 ms`'de iki nota: `triangle + sawtooth` (mızraplı tel) + düşük indeksli `sine FM` (pirinç kase).
  * **Frekanslar:** 1. nota `D4 (294 Hz)`, 2. nota `A4 (440 Hz)` (tam beşli); FM oranı `1 : 1.47` (indeks `150 → 10 Hz`).
  * **Zarf (ms):** Nota başına `A: 3, D: 240, S: %15 (80 ms), R: 220`.
  * **Filtre:** Tel katmanında zarflı `LPF 2900 Hz → 750 Hz (Q: 1.2)`; çıkışta `HPF 180 Hz`.
  * **Süre:** `680 ms`
  * **Ses Seviyesi:** `-13 dB`
  * **Rastgele Çeşitleme:** Perde `±15 cent`, 2. nota gecikmesi `±8 ms`, LPF tepe `±200 Hz`.

* **`drums` (Asker Eğitimi — Çiftli Kudüm "Düm-Tek" Vuruşu)**
  * **Dalga / Kaynak:** `0 ms` ("Düm") ve `165 ms` ("Tek") iki vuruş: `sine` (hafif `tanh` doygunluklu kase gövdesi) + `pembe gürültü` (deri darbesi). *(Not: İyileştirme eylemi bu sesten ayrılıp yumuşak ney nefesine bağlanmalıdır.)*
  * **Frekanslar:** "Düm" `210 Hz → 108 Hz` (`45 ms` düşüş); "Tek" `310 Hz → 162 Hz` (`35 ms` düşüş).
  * **Zarf (ms):** Gövde `A: 2, D: 140, S: 0, R: 80`; deri gürültüsü `A: 1, D: 22, S: 0, R: 12`.
  * **Filtre:** Gürültüde `BPF 900 Hz` ("Düm") ve `BPF 1450 Hz` ("Tek") `(Q: 2.0)`; çıkışta `HPF 100 Hz`, `LPF 3500 Hz`.
  * **Süre:** `420 ms`
  * **Ses Seviyesi:** `-14 dB`
  * **Rastgele Çeşitleme:** Perde `±35 cent`, vuruş aralığı `±12 ms`, seviye `±1.0 dB`.

* **`horn` (Ordu Gönder / Takviye — CC0 Kayıt İşleme + Sentez Gövde)**
  * **Dalga / Kaynak:** `AudioBufferSourceNode` (`horn` CC0 kaydı) + altta destekleyici `sawtooth` sentez dem (drone). *(Not: "Hareket hakkı" olayından kaldırılmalıdır.)*
  * **Frekanslar:** Kayıt `playbackRate: 1.0`; sentez destek borunun kök notasında (ör. `147 Hz` D3) `-18 dB` altta.
  * **Zarf (ms):** Kayıt üzerinde yumuşatma zarfı `A: 15, D: 150, S: %85, R: 220`; sentez destek `A: 80, D: 300, S: %40, R: 300`.
  * **Filtre:** Ortak zincirde `HPF 150 Hz`, `Peaking +2.5 dB @ 420 Hz (Q: 1.1)` (kemik/pirinç sıcaklığı), `LPF 3400 Hz` (çiğ kayıt yırtılmasını yumuşatır).
  * **Süre:** `950–1200 ms`
  * **Ses Seviyesi:** `-11 dB`
  * **Rastgele Çeşitleme:** `playbackRate` `0.97 – 1.03` (`±50 cent`), LPF `±250 Hz`.

* **`clash` (Savaş Çarpışması — Kılıç Çeliği + Zırh + Meşe Kalkan)**
  * **Dalga / Kaynak:** `0` ve `140 ms`'de 2 adet `sine FM` kılıç `clang` + `beyaz gürültü` `swish` + `80 ms`'de `triangle` kalkan darbesi.
  * **Frekanslar:** FM taşıyıcılar `920 Hz` ve `1340 Hz`, oran `1 : 1.73` (indeks `900 → 50 Hz`); kalkan `180 Hz → 92 Hz`.
  * **Zarf (ms):** Kılıç `A: 1, D: 180, S: 0, R: 120`; `swish` `A: 8, D: 110, S: 0, R: 60`; kalkan `A: 2, D: 95, S: 0, R: 50`.
  * **Filtre:** Kılıçta `HPF 550 Hz`, `LPF 6200 Hz`; `swish`'te `BPF 2400 → 900 Hz (Q: 2.0)`; kalkanda `LPF 600 Hz`.
  * **Süre:** `620 ms`
  * **Ses Seviyesi:** `-9 dB`
  * **Rastgele Çeşitleme:** Kılıç perdesi `±80 cent`, darbe sırası/zamanı `±20 ms`.

* **`win` (Zafer — CC0 Kayıt + Sentez Kudüm ve Açık Beşli Parıltı)**
  * **Dalga / Kaynak:** `win` CC0 boru kaydı + `0` ve `220 ms`'de sentez kös/kudüm (`sine+triangle`) + `120 ms`'de `D4–A4–D5` mızraplı tel/zil akoru.
  * **Frekanslar:** Kös `175 → 95 Hz`; akor `294 Hz, 440 Hz, 587 Hz`.
  * **Zarf (ms):** Kayıt `A: 10, S: %90, R: 300`; kös `A: 3, D: 220, S: 0, R: 150`; akor `A: 8, D: 650, S: %20, R: 450`.
  * **Filtre:** Kayıtta `HPF 140 Hz`, `LPF 4400 Hz`; akorda `LPF 4800 → 1400 Hz`.
  * **Süre:** `1600 ms`
  * **Ses Seviyesi:** `-7 dB`
  * **Rastgele Çeşitleme:** `playbackRate` `±20 cent`, tel arpej yayılımı `18–28 ms`.

* **`lose` (Yenilgi — Karartılmış CC0 Kayıt + Ağır Kös ve Kül Rüzgârı)**
  * **Dalga / Kaynak:** `lose` CC0 boru kaydı + tek ağır kös (`sine + WaveShaper`) + `pembe gürültü` rüzgâr.
  * **Frekanslar:** Kayıt `playbackRate: 1.0 → 0.985` (hafif düşen yorgun perde); kös `145 Hz → 68 Hz`.
  * **Zarf (ms):** Kayıt `A: 20, S: %85, R: 400`; kös `A: 4, D: 380, S: 0, R: 250`; rüzgâr `A: 150, D: 800, S: 0, R: 500`.
  * **Filtre:** Kayıtta `LPF 1900 Hz`, `HPF 130 Hz`; rüzgârda `BPF 480 → 260 Hz (Q: 1.5)`.
  * **Süre:** `1700 ms`
  * **Ses Seviyesi:** `-8 dB`
  * **Rastgele Çeşitleme:** `playbackRate` `±15 cent`, rüzgâr BPF `±60 Hz`.

* **`flag` (Toprak Ele Geçirme — Keten Sancak Dalgalanması + Gönder Saplama)**
  * **Dalga / Kaynak:** `pembe gürültü` (kumaş `swish`) + `110 ms`'de `sine` ve `kahverengi gürültü` (gönderin toprağa oturması).
  * **Frekanslar:** Gönder darbesi `195 Hz → 88 Hz` (`55 ms` düşüş).
  * **Zarf (ms):** Kumaş `A: 25, D: 190, S: 0, R: 110`; gönder `A: 2, D: 110, S: 0, R: 70`.
  * **Filtre:** Kumaşta `BPF 380 → 1250 → 520 Hz (Q: 1.6)`; gönderde `LPF 450 Hz`, `HPF 95 Hz`.
  * **Süre:** `380 ms`
  * **Ses Seviyesi:** `-12 dB`
  * **Rastgele Çeşitleme:** Gönder perdesi `±40 cent`, kumaş filtre tepesi `±180 Hz`.

* **`threat` (Saldırı Geliyor — CC0 Tehdit Borusu + Çift Kalp Atışı Kös)**
  * **Dalga / Kaynak:** `threat` CC0 kaydı + `0` ve `340 ms`'de iki ağır sentez kös (`sine + triangle`) + `sine FM` bakır gerilim zili.
  * **Frekanslar:** Kös `165 → 75 Hz` (`triangle` `150 Hz` üst harmonik); FM zil taşıyıcı `880 Hz`, modülatör `1240 Hz` (indeks `400 → 30 Hz`).
  * **Zarf (ms):** Kös `A: 3, D: 240, S: 0, R: 140`; FM zil `A: 5, D: 550, S: 0, R: 350`.
  * **Filtre:** Boruda `HPF 140 Hz`, `LPF 2900 Hz`; zilde `BPF 1600 Hz (Q: 1.2)`.
  * **Süre:** `1400 ms`
  * **Ses Seviyesi:** `-7 dB`
  * **Rastgele Çeşitleme:** `playbackRate` `±20 cent`, 2. kös zamanı `±15 ms`.

* **`coins` (Ödül Topla / Satın Al — Gümüş Dirhem Serisi + Deri Kese)**
  * **Dalga / Kaynak:** `0, 55, 115, 185 ms`'de 4 kısa `sine FM` metal tınlaması + `pembe gürültü` (deri kese sürtünmesi).
  * **Frekanslar:** Taşıyıcılar `2650, 2920, 3180, 3420 Hz`; FM oranı `1 : 2.38` (indeks `600 → 15 Hz`).
  * **Zarf (ms):** Her sikke `A: 0.8, D: 45, S: 0, R: 35`; kese `A: 10, D: 90, S: 0, R: 40`.
  * **Filtre:** Sikkelerde `HPF 900 Hz`, `LPF 7200 Hz` (kulak acıtan üst tizleri tutar); kesede `BPF 1100 Hz (Q: 1.8)`.
  * **Süre:** `310 ms`
  * **Ses Seviyesi:** `-15 dB`
  * **Rastgele Çeşitleme:** Sikke sayısı `3 veya 4`, perde `±60 cent`, aralık `±10 ms`.

* **`levelup` (Seviye Atlama — Modal Ud/Kanun Dörtlü Yükselişi + Halile)**
  * **Dalga / Kaynak:** `0, 85, 170, 260 ms`'de 4 mızraplı tel notası (`sawtooth %40 + triangle %60`) + son notada `sine FM` halile zili.
  * **Frekanslar:** `D4 (294 Hz) → G4 (392 Hz) → A4 (440 Hz) → D5 (587 Hz)` (hem Selçuklu makamına hem Haçlı modalitesine uyan açık dörtlü/beşli yürüyüş); FM halile `1175 Hz`, oran `1 : 1.41`.
  * **Zarf (ms):** İlk 3 nota `A: 3, D: 220, S: %15, R: 180`; son nota + halile `A: 3, D: 420, S: %20, R: 320`.
  * **Filtre:** Her notada zarflı `LPF 3800 Hz → 850 Hz (Q: 1.3)`; halilede `HPF 1000 Hz`, `LPF 6500 Hz`.
  * **Süre:** `950 ms`
  * **Ses Seviyesi:** `-10 dB`
  * **Rastgele Çeşitleme:** Detune `±8 cent`, arpej adımları `±5 ms` *(komutan için temel perde `1.0x`, teçhizat için `1.12x` transpoze edilerek ayrıştırılmalıdır)*.

* **`chest` (Sandığa Dokunma / Seçme — Ahşap Gövde + Demir Halka)**
  * **Dalga / Kaynak:** `triangle` (ahşap kasa) + `20 ms` gecikmeli `sine FM` (demir halka şıngırtısı).
  * **Frekanslar:** Ahşap `280 Hz → 130 Hz`; FM halka taşıyıcı `1650 Hz`, oran `1 : 1.42` (indeks `280 → 10 Hz`).
  * **Zarf (ms):** Ahşap `A: 1.5, D: 45, S: 0, R: 20`; halka `A: 1, D: 35, S: 0, R: 20`.
  * **Filtre:** `HPF 130 Hz`, `LPF 4800 Hz`.
  * **Süre:** `90 ms`
  * **Ses Seviyesi:** `-14 dB`
  * **Rastgele Çeşitleme:** Perde `±40 cent`, halka gecikmesi `±5 ms`.

* **`chestLand` (Sandığın Masaya İnişi — Kütle Darbesi + Köşebent Sarsıntısı)**
  * **Dalga / Kaynak:** `sine + triangle` (kütle) + `kahverengi gürültü` (masa rezonansı) + `35 ms` sonra `beyaz gürültü` metal sarsıntısı.
  * **Frekanslar:** Kütle `175 Hz → 78 Hz` (`60 ms` düşüş).
  * **Zarf (ms):** Kütle `A: 2, D: 140, S: 0, R: 80`; metal sarsıntı `A: 1, D: 40, S: 0, R: 25`.
  * **Filtre:** Kütlede `LPF 480 Hz`, `HPF 95 Hz`; sarsıntıda `BPF 1950 Hz (Q: 3.2)`.
  * **Süre:** `240 ms`
  * **Ses Seviyesi:** `-11 dB`
  * **Rastgele Çeşitleme:** Kütle perdesi `±30 cent`, sarsıntı BPF `±150 Hz`.

* **`chestRise` (Sandık Açılış Öncesi Gerilim — Ahşap Gerilme + Modal Beşli Yükseliş)**
  * **Dalga / Kaynak:** Düşük frekanslı darbeli `sawtooth` (`creak`) + çift `triangle` osilatör + `pembe gürültü` parıltı.
  * **Frekanslar:** `creak` `55 Hz → 95 Hz`; `triangle` çifti `294 → 440 Hz` ve `440 → 659 Hz` (yumuşak üstel tırmanış).
  * **Zarf (ms):** `A: 120, D: 550, S: %80, R: 180` (`chestOpen` tetiklenince hızlı kesilir).
  * **Filtre:** `creak` üzerinde `BPF 680 Hz (Q: 4.5)`; parıltıda `BPF 600 Hz → 2400 Hz (Q: 2.0)`.
  * **Süre:** `850 ms`
  * **Ses Seviyesi:** `-11 dB`
  * **Rastgele Çeşitleme:** `creak` bitiş frekansı `±10 Hz`, filtre eğrisi `±150 Hz`.

* **`chestOpen` (Kilit ve Kapak Açılışı — Demir Mandal + Ahşap Menteşe)**
  * **Dalga / Kaynak:** `beyaz gürültü` (`keyScrape`) + `35 ms`'de `sine FM` (`latch`) + `70 ms`'de `sawtooth` (ahşap kapak gıcırtısı).
  * **Frekanslar:** FM mandal `1150 Hz` (oran `1 : 1.58`, indeks `450 → 20 Hz`); menteşe `110 Hz → 165 Hz`.
  * **Zarf (ms):** Sürtünme `A: 2, D: 30, S: 0, R: 10`; mandal `A: 1, D: 55, S: 0, R: 25`; menteşe `A: 20, D: 190, S: 0, R: 80`.
  * **Filtre:** Sürtünmede `BPF 2400 Hz (Q: 3.5)`; menteşede `BPF 850 Hz (Q: 3.5)`, `LPF 3200 Hz`.
  * **Süre:** `360 ms`
  * **Ses Seviyesi:** `-10 dB`
  * **Rastgele Çeşitleme:** Mandal perdesi `±45 cent`, menteşe süresi `±30 ms`.

* **`chestBoom` (Sandık Ödül Patlaması — Barutsuz Kös Darbesi + Pirinç/Zil Beşlisi)**
  * **Dalga / Kaynak:** `sine + WaveShaper` (derin kös) + `pembe gürültü` (sıcak hava dalgası) + 4 sesli `sine FM` dövme pirinç/zil akoru.
  * **Frekanslar:** Kös `160 Hz → 72 Hz`; FM akor `D4 (294), A4 (440), D5 (587), A5 (880 Hz)`, oran `1 : 1.5` ve `1 : 2.02` (indeks `380 → 15 Hz`).
  * **Zarf (ms):** Kös `A: 3, D: 320, S: 0, R: 200`; hava `A: 8, D: 260, S: 0, R: 180`; akor `A: 6, D: 550, S: %20, R: 520`.
  * **Filtre:** Hava dalgasında `LPF 1800 → 380 Hz`; akorda `HPF 220 Hz`, `LPF 6000 Hz`.
  * **Süre:** `1100 ms`
  * **Ses Seviyesi:** `-8 dB`
  * **Rastgele Çeşitleme:** Akor detune `±10 cent`, hava LPF `±150 Hz`.

---

### B. Eksik Sesler (Yeni Sentez Tarifleri)

* **`panelOpen` (Pencere Açma — Parşömen Ferman Açılışı + Ahşap Çerçeve)**
  * **Dalga / Kaynak:** `pembe gürültü` (ferman sürtünmesi) + başlangıçta yumuşak `triangle` (ahşap çerçeve).
  * **Frekanslar:** `triangle` `145 Hz → 195 Hz` (`35 ms` hafif yukarı açılma hareketi).
  * **Zarf (ms):** Ahşap `A: 4, D: 45, S: 0, R: 20`; parşömen `A: 12, D: 95, S: 0, R: 45`.
  * **Filtre:** Parşömende yukarı taranan `BPF 480 Hz → 1650 Hz (Q: 1.8)`; çıkışta `LPF 3800 Hz`.
  * **Süre:** `155 ms`
  * **Ses Seviyesi:** `-19 dB`
  * **Rastgele Çeşitleme:** BPF bitişi `±180 Hz`, süre `±12 ms`.

* **`panelClose` (Pencere Kapama — Ferman Katlanması + Yumuşak Kapanış)**
  * **Dalga / Kaynak:** `pembe gürültü` + `85 ms`'de yumuşak `triangle` (kapak oturması).
  * **Frekanslar:** `triangle` `170 Hz → 105 Hz`.
  * **Zarf (ms):** Parşömen `A: 6, D: 85, S: 0, R: 35`; ahşap `A: 2, D: 40, S: 0, R: 18`.
  * **Filtre:** Parşömende aşağı taranan `BPF 1550 Hz → 440 Hz (Q: 1.8)`; çıkışta `LPF 3200 Hz`.
  * **Süre:** `140 ms`
  * **Ses Seviyesi:** `-20 dB`
  * **Rastgele Çeşitleme:** Perde `±35 cent`, BPF başlangıcı `±150 Hz`.

* **`tab` (Sekme Değiştirme — İnce Parşömen Yaprağı / Kemik Ayraç)**
  * **Dalga / Kaynak:** `pembe gürültü` (yaprak hışırtısı) + çok kısa `sine` (kemik ayraç dokunuşu).
  * **Frekanslar:** `sine` `760 Hz → 490 Hz` (`9 ms`).
  * **Zarf (ms):** `sine` `A: 0.8, D: 11, S: 0, R: 5`; gürültü `A: 2, D: 26, S: 0, R: 12`.
  * **Filtre:** Gürültüde `BPF 1800 Hz → 2500 Hz (Q: 2.2)`, `LPF 4500 Hz`.
  * **Süre:** `42 ms`
  * **Ses Seviyesi:** `-22 dB`
  * **Rastgele Çeşitleme:** Perde `±50 cent`, BPF `±200 Hz`.

* **`select` (Haritada Altıgen Seçme — Seramik/Taş Altıgene Ahşap Piyon Oturması)**
  * **Dalga / Kaynak:** `sine` (ahşap piyon gövdesi) + düşük indeksli `sine FM` (cilalı taş/seramik yüzey tıkı).
  * **Frekanslar:** Gövde `340 Hz → 165 Hz` (`18 ms`); FM taş yüzeyi taşıyıcı `1480 Hz`, modülatör `2220 Hz` (indeks `160 → 5 Hz`).
  * **Zarf (ms):** Gövde `A: 1.5, D: 32, S: 0, R: 18`; FM yüzey `A: 0.5, D: 12, S: 0, R: 6`.
  * **Filtre:** `HPF 140 Hz`, `LPF 3400 Hz` (yumuşak, asla yormayan dokunsal tık).
  * **Süre:** `52 ms`
  * **Ses Seviyesi:** `-21 dB`
  * **Rastgele Çeşitleme:** Perde `±35 cent`, seviye `±0.8 dB` *(arazi tipine göre ±100 Hz LPF farkı eklenebilir)*.

* **`reveal1` (Eşya Kartı Kademe I / Yaygın — Tek Mızraplı Ud Teli + Kart Dokunuşu)**
  * **Dalga / Kaynak:** `triangle` (%70) + `sawtooth` (%30) mızraplı tel + `pembe gürültü` (kart çevirme).
  * **Frekanslar:** `D4 (294 Hz)` tek sıcak nota.
  * **Zarf (ms):** Tel `A: 3, D: 190, S: %10, R: 140`; kart gürültüsü `A: 4, D: 38, S: 0, R: 15`.
  * **Filtre:** Telde `LPF 2200 Hz → 650 Hz (Q: 1.1)`; gürültüde `BPF 1500 Hz (Q: 2.0)`.
  * **Süre:** `340 ms`
  * **Ses Seviyesi:** `-15 dB`
  * **Rastgele Çeşitleme:** Perde `±20 cent`, LPF tepe `±150 Hz`.

* **`reveal2` (Eşya Kartı Kademe II / Nadir — Tam Beşli Çift Tel + Pirinç Rezonans)**
  * **Dalga / Kaynak:** `0` ve `75 ms`'de çift mızraplı tel (`triangle + sawtooth`) + hafif `sine FM` dövme pirinç tınısı.
  * **Frekanslar:** `D4 (294 Hz) → A4 (440 Hz)`; FM pirinç `880 Hz` (oran `1 : 1.47`, indeks `180 → 10 Hz`).
  * **Zarf (ms):** Teller `A: 3, D: 260, S: %15, R: 220`; FM pirinç `A: 8, D: 300, S: 0, R: 200`.
  * **Filtre:** Tellerde `LPF 3200 Hz → 850 Hz (Q: 1.3)`; çıkışta `HPF 160 Hz`.
  * **Süre:** `580 ms`
  * **Ses Seviyesi:** `-13 dB`
  * **Rastgele Çeşitleme:** Perde `±15 cent`, iki nota aralığı `±6 ms`.

* **`reveal3` (Eşya Kartı Kademe III / Destansı — Üçlü Makam Teli + Ney Nefesi + Halile)**
  * **Dalga / Kaynak:** `0, 80, 165 ms`'de detune (`±7 cent`) çift mızraplı tel + **ney** katmanı (`pembe gürültü` yüksek Q + `sine`) + **halile** (`sine FM`).
  * **Frekanslar:** Teller `D4 (294) → A4 (440) → D5 (587 Hz)`; ney `587 Hz`; FM halile `1760 Hz` (oran `1 : 1.41`, indeks `340 → 12 Hz`).
  * **Zarf (ms):** Teller `A: 3, D: 450, S: %20, R: 420`; ney `A: 90, D: 450, S: %30, R: 400`; halile (`165 ms`'de girer) `A: 2, D: 500, S: 0, R: 420`.
  * **Filtre:** Ney gürültüsünde `BPF 587 Hz (Q: 11.0)`; tellerde `LPF 4400 → 1100 Hz`; genel `LPF 6800 Hz`.
  * **Süre:** `1150 ms`
  * **Ses Seviyesi:** `-10 dB`
  * **Rastgele Çeşitleme:** Detune `±4 cent`, ney nefes BPF `±12 Hz`.

* **`celebrate` (Kutlama Şeridi — İpek Sancak + Kıvrak Nakkare + Parlak Akor)**
  * **Dalga / Kaynak:** `pembe gürültü` (şerit açılışı) + `0` ve `95 ms`'de **nakkare** çift vuruşu (`sine`) + `110 ms`'de `D4–A4–D5` tel/def zili akoru.
  * **Frekanslar:** Nakkare `240 → 145 Hz` ve `360 → 215 Hz`; akor `294, 440, 587 Hz` + kısa FM zil `2350 Hz`.
  * **Zarf (ms):** Şerit `A: 15, D: 150, S: 0, R: 60`; nakkare `A: 1.5, D: 95, S: 0, R: 50`; akor `A: 5, D: 380, S: %15, R: 280`.
  * **Filtre:** Şeritte `BPF 700 → 1900 Hz (Q: 1.6)`; çıkışta `HPF 130 Hz`, `LPF 5800 Hz`.
  * **Süre:** `780 ms`
  * **Ses Seviyesi:** `-12 dB`
  * **Rastgele Çeşitleme:** Nakkare perdesi `±30 cent`, şerit BPF `±150 Hz`.

* **`notify` (Bildirim Gelmesi — Tek Parmak Zili / Pirinç Kase Dokunuşu)**
  * **Dalga / Kaynak:** `sine FM` (dövme pirinç kase) + `-12 dB` altta sıcak `sine` alt oktav gövdesi.
  * **Frekanslar:** Taşıyıcı `1175 Hz (D6)`, modülatör `1657 Hz` (oran `1 : 1.41`, indeks `260 → 12 Hz`); alt gövde `587 Hz (D5)`.
  * **Zarf (ms):** `A: 2, D: 180, S: %10 (30 ms), R: 120`.
  * **Filtre:** `HPF 350 Hz`, `LPF 5200 Hz` (yumuşak, irkiltmeyen dikkat çekici).
  * **Süre:** `330 ms`
  * **Ses Seviyesi:** `-16 dB`
  * **Rastgele Çeşitleme:** Perde `±20 cent`, FM indeks `±30 Hz`.

* **`siege` (Kuşatma Başlaması — Mancınık Gerilimi + Ağır Kaya/Kös + Koyu Boru)**
  * **Dalga / Kaynak:** `0–320 ms` mancınık halat/kereste gerilmesi (`sawtooth`) + `320 ms`'de kaya/kös darbesi (`sine + WaveShaper + kahverengi gürültü`) + koyu sentez boru beşlisi (`2x sawtooth`).
  * **Frekanslar:** Gerilme `42 Hz → 78 Hz`; darbe `155 Hz → 65 Hz`; boru beşlisi `D3 (147 Hz) + A3 (220 Hz)`.
  * **Zarf (ms):** Gerilme `A: 40, D: 260, S: 0, R: 30`; darbe `A: 3, D: 360, S: 0, R: 240`; boru `A: 180, D: 550, S: %45, R: 380`.
  * **Filtre:** Gerilmede `BPF 540 Hz (Q: 5.0)`; darbede `LPF 520 Hz`, `HPF 95 Hz`; boruda `LPF 880 Hz (Q: 1.5)`.
  * **Süre:** `1350 ms`
  * **Ses Seviyesi:** `-9 dB`
  * **Rastgele Çeşitleme:** Gerilme süresi `±25 ms`, darbe perdesi `±30 cent`.

* **`holy` (Kutsal Şehir Alma — Ney & Organum Açık Beşli Koro + Vakur Kös + Kubbe Halesi)**
  * **Dalga / Kaynak:** Girişte tek vakur kös (`sine`) + 4 sesli `triangle + detuned sawtooth` modal koro/kamış pad + yüksekte yumuşak `sine FM` kubbe halesi.
  * **Frekanslar:** Kös `150 → 70 Hz`; açık beşli pad `D3 (147), A3 (220), D4 (294), A4 (440 Hz)` (`±6 cent` detune); FM hale `1175 Hz` (oran `1 : 1.5`, indeks `120 Hz`).
  * **Zarf (ms):** Kös `A: 5, D: 420, S: 0, R: 280`; pad `A: 240, D: 750, S: %60 (450 ms), R: 660`; FM hale `A: 60, D: 900, S: %20, R: 700`.
  * **Filtre:** Pad üzerinde vokal/ney formant etkisi için iki seri `Peaking +5 dB @ 750 Hz (Q: 2.5)` ve `+4 dB @ 1450 Hz (Q: 2.5)` + `LPF 2400 Hz`.
  * **Süre:** `2100 ms`
  * **Ses Seviyesi:** `-8 dB`
  * **Rastgele Çeşitleme:** Pad detune `±3 cent`, formant merkezleri `±40 Hz`.

* **`speed` *(Brief'teki "hız değiştirme" eksiği için ek)* (Oyun Hızı 1x / 2x / 3x — Pirinç Kumpas Mandalı)**
  * **Dalga / Kaynak:** Kısa `sine FM` (pirinç dişli tıkı) + `triangle` gövde.
  * **Frekanslar:** Temel `triangle` `420 Hz`, FM `980 : 1470 Hz` (indeks `220 → 10 Hz`); **1x hızda `1.0x`**, **2x hızda `1.12x`** (büyük ikili), **3x hızda `1.25x`** çarpanı.
  * **Zarf (ms):** `A: 1, D: 28, S: 0, R: 14`.
  * **Filtre:** `HPF 220 Hz`, `LPF 4600 Hz`.
  * **Süre:** `45 ms`
  * **Ses Seviyesi:** `-20 dB`
  * **Rastgele Çeşitleme:** Yalnızca `±15 cent` (hız kademesi perdeden net anlaşılabilsin diye dar tutulur).

---

## 4) Karışım (Mix) Mimarisi ve Kuralları

### Seviye Hiyerarşisi (5 Veri Yolu / Bus)
* **Katman 1 — Kritik Uyarı ve Zirveler (`-7 dB` .. `-9 dB`):** `threat` (-7), `win` (-7), `lose` (-8), `holy` (-8), `chestBoom` (-8), `clash` (-9), `siege` (-9).
* **Katman 2 — İlerleme ve Önemli Olaylar (`-10 dB` .. `-13 dB`):** `levelup` (-10), `reveal3` (-10), `chestOpen` (-10), `horn` (-11), `chestLand` (-11), `chestRise` (-11), `flag` (-12), `celebrate` (-12), `built` (-13), `reveal2` (-13).
* **Katman 3 — Eylem ve Ekonomi (`-14 dB` .. `-17 dB`):** `drums` (-14), `chest` (-14), `coins` (-15), `build` (-15), `reveal1` (-15), `notify` (-16), `error` (-17).
* **Katman 4 — Harita ve Pencere Navigasyonu (`-19 dB` .. `-22 dB`):** `panelOpen` (-19), `panelClose` (-20), `speed` (-20), `select` (-21), `tab` (-22).
* **Katman 5 — Mikro-UI (`-24 dB`):** `click` (-24, en sessiz taban).
* **Ana Çıkış (Master Bus) Zinciri:** Küresel `HPF 95 Hz` (hoparlör/kompresör koruma) → `Peaking -2 dB @ 3500 Hz (Q: 1.0)` (yorgunluk kırıcı) → Şeffaf tavan sınırlayıcı (`DynamicsCompressorNode`: `Threshold: -6 dB, Knee: 6 dB, Ratio: 8:1, Attack: 3 ms, Release: 90 ms`).

### Yankı (Reverb) Oranları ("Küresel %28" Yerine "Aux Send" Modeli)
* **IR Revizyonu:** Mevcut `2.2 sn` IR süresi **`1.1 sn`'ye** düşürülmeli (`ctx.sampleRate`'e göre dinamik üretilmeli); yankı dönüşüne `18 ms` ön-gecikme (*pre-delay*), `HPF 240 Hz` ve `LPF 3200 Hz` eklenerek çamur temizlenmelidir.
* **%0 – %3 Islak (Tam Kuru / Masaüstü Yakın Plan):** `click` (%0), `tab` (%0), `speed` (%0), `select` (%2), `panelOpen` (%3), `panelClose` (%3), `error` (%3).
* **%8 – %14 Islak (Yakın Oda):** `coins` (%8), `build` (%10), `reveal1` (%10), `notify` (%12), `chest` / `chestLand` / `chestOpen` (%12), `reveal2` (%14).
* **%16 – %22 Islak (Avlu / Savaş Meydanı):** `built` (%16), `drums` (%16), `flag` (%18), `celebrate` (%18), `clash` (%18), `levelup` (%20), `reveal3` (%22), `chestRise` / `chestBoom` (%22).
* **%25 – %35 Islak (Taş Kubbe ve Vadi):** `horn` (%25), `siege` (%26), `threat` (%28), `win` / `lose` (%28), `holy` (%35).

### Aynı Anda Çalma (Polifoni, Mutex ve Ducking) Kuralları
* **Polifoni Sınırı:** iOS Safari CPU/pil sağlığı ve temiz karışım için aynı anda en fazla **8 aktif ses olayı** çalabilir; 9. ses geldiğinde en düşük öncelikli (Katman 5 → 4) en eski ses `15 ms` zarfla düşürülür (*voice stealing*).
* **UI Çakışma Engeli (Mutex / Choke Group):** Aynı olay karesinde (`±20 ms`) `select`, `tab`, `panelOpen`, `panelClose` veya `speed` tetiklenirse genel **`click` sesi bastırılır** (üst üste iki tık binmesi engellenir). `panelClose`, devam eden `panelOpen` kuyruğunu `20 ms`'de keser; `chestOpen` ise `chestRise`'ı anında sönümler.
* **Savaş Önceliği ve Ducking:** Katman 1 sesleri (`threat`, `holy`, `siege`, `win`, `lose`) tetiklendiğinde Katman 3–5 seslerinin toplam kazancı `25 ms` hücumla **`-5 dB` kısılır (ducking)** ve olay bitiminden `350 ms` sonra normale döner. `win`/`lose` başladığında süren `clash` ve `drums` `80 ms`'de sönümlenir.

### Sıklık Sınırları (Cooldown & Seri Tetikleme)
* `click`, `tab`, `speed`: **`45 ms`** minimum aralık, aynı anda maks `1`.
* `select` (altıgen): **`65 ms`** minimum aralık; parmak haritada hızlı sürüklenirse ardışık tetiklemelerde seviye geçici olarak `-3 dB` kısılır.
* `coins`: **`55 ms`** minimum aralık; toplu ödül toplamada en fazla **5 ardışık tınlama** (her adımda `+35 cent` perde artışıyla, fazlası tek parıltıda birleşir).
* `build`, `drums`: **`250 ms`** minimum aralık, aynı anda maks `1` (yenisi eskisini keser).
* `notify`: **`1200 ms`** minimum aralık (peş peşe gelen bildirim kümesi tek ses çalar).
* `horn`: **`1500 ms`** minimum aralık.
* `threat`, `siege`: **`4000 ms`** küresel bekleme süresi (aynı turda birden çok cepheden saldırı gelse bile arka arkaya boru patlaması yapılmaz).

---

## 5) Uygulama Öncelik Sırası

1. **Faz 1 — Acil Yorgunluk ve Karışım Kurtarma (En Yüksek Etki / En Düşük Efor):**
   * Ses motorunu küresel yankıdan çıkarıp `Kuru (Dry) + Filtreli Yankı Gönderimi (1.1 sn IR)` yapısına ayırmak, UI seslerini `%0–3` ıslaklığa çekmek ve Master `HPF 95 Hz` eklemek.
   * `click` sesini `-24 dB` yeni ahşap tarifine çekip rastgele perde/filtre çeşitlemesi eklemek; `horn` sesini "hareket hakkı"ndan kaldırmak.
2. **Faz 2 — Sık Kullanılan Eksik Oynanış Döngüsü:**
   * Oyuncunun sürekli etkileştiği `select` (altıgen seçme), `tab`, `panelOpen`, `panelClose` ve `speed` sentezlerini + UI `click` çakışma engelleyicisini (mutex) ve cooldown yöneticisini devreye almak.
3. **Faz 3 — Ödül Tatmini ve Stratejik Zirve Eksikleri:**
   * `reveal1`, `reveal2`, `reveal3` eşya kartı kademelerini, ardından `notify`, `siege`, `holy` ve `celebrate` sentezlerini eklemek.
4. **Faz 4 — 1190 Dönem Kimliği Revizyonu ve iOS Safari Cilası:**
   * Mevcut `built` ve `levelup` içindeki Batı çanlarını mızraplı tel + dövme pirinç/halile yapısına, `drums` sesini çiftli kudüme dönüştürmek (iyileştirmeyi ney dokusuna ayırmak).
   * 4 adet CC0 boru kaydını ortak Web Audio filtre/zarf katmanından geçirerek sentez seslerle kaynaştırmak ve iOS Safari sekme değişimi (`AudioContext` `interrupted`/`suspended`) kurtarma testlerini tamamlamak.
