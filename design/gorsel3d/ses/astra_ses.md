# Hilal ve Haç — 1190 | Ses tasarımı raporu

`sfx_kopya.js` dosyasını inceledim. Mevcut motor, yeni ses dosyaları eklemeden oldukça karakteristik bir ses dünyası oluşturabilecek altyapıya sahip. Özellikle `noise()`, `env()`, `swish()`, `latch()` ve `bell()` iyi bir başlangıç.

**Ana tasarım önerim, oyuncuya minyatür bir savaş haritasının başında, ahşap taşları hareket ettiriyor, parşömenleri açıyor ve uzaktaki orduların seslerini duyuyormuş hissi vermek.**

Aşağıdaki değerlendirme kaynak kod incelemesine dayanıyor. Komut çalıştırmadım, dosya değiştirmedim ve sesleri dinleyerek ölçüm yapmadım. Verdiğim dB değerleri ve filtre ayarları uygulama için başlangıç hedefleridir.

---

# 1. Mevcut ses setinin en büyük 5 sorunu

## 1.1. Her etkileşimin aynı ve fazla keskin olması

**Önem derecesi — Kritik**

Mevcut `SOUNDS.click()`:

- Bandpass merkezi 2600 Hz
- Q değeri 3
- Peak değeri 0.9
- Attack 1 ms
- Decay 35 ms
- Tekrar sınırı 50 ms

2600 Hz, uzun süreli mobil kullanımda kolayca yorucu olabilecek bir bölge. Üstelik aynı sesin bütün menülerde kullanılması işitsel monotonluk yaratıyor.

`peak = 0.9` doğrudan çıkış seviyesini göstermese de sık kullanılan bir UI sesi için gereksiz derecede yüksek bir başlangıç kazancı.

**Çözüm**

- `click` oyunun en sessiz sesi olsun.
- Frekansı 900–1300 Hz aralığına çek.
- Küçük bir ahşap gövde rezonansı ekle.
- Her etkileşim türüne farklı ses ver.
- Özel sesi olan düğmelerde genel `click` çalma.

| Etkileşim | Çalınacak ses |
|---|---|
| Standart düğme | `click` |
| Pencere açma | `panelOpen` |
| Pencere kapama | `panelClose` |
| Sekme değiştirme | `tab` |
| Harita altıgeni seçme | `select` |
| Satın alma | `coins` |
| Hız değiştirme | `speed` |
| Geçersiz işlem | `error` |

## 1.2. Tekrar hissi ve aynı sesin farklı anlamlara gelmesi

**Önem derecesi — Kritik**

- `drums` hem eğitim hem iyileştirme için kullanılıyor.
- `horn` ordu gönderme, takviye ve hareket hakkı gibi farklı olaylarda çalıyor.
- `coins` hem para harcamayı hem kazanmayı temsil ediyor.
- `build` her seferinde aynı ritimde üç çekiç vuruyor.
- `levelup` bütün gelişim türlerinde aynı büyüklükte kutlama yapıyor.

Oyuncu bir süre sonra seslerden bilgi edinmeyi bırakır.

**Çözüm**

- Aynı ses ailesinde anlamı koruyan varyantlar üret.
- Her vuruşta küçük perde, zamanlama ve şiddet değişiklikleri uygula.
- Eğitim için `drums`, iyileştirme için `heal` kullan.
- Para kazanmak için yükselen, harcamak için alçalan sikke dizisi kullan.
- Hareket hakkı yenilenmesinde tam boru kaydı yerine kısa bir nakkare kullan.

## 1.3. Mobil hoparlörde kaybolan baslar ve fazla parlak metaller

**Önem derecesi — Yüksek**

Kodda özellikle şu değerler dikkat çekiyor:

| Fonksiyon | Mevcut frekans | Risk |
|---|---:|---|
| `drum()` | 110 → 48 Hz | Gövdenin telefonda kaybolması |
| `chestBoom()` | 78 → 34 Hz | Büyük açılışın zayıf duyulması |
| `threat()` | 85 → 38 Hz | Tehdidin ağırlığını kaybetmesi |
| `coin()` | 2600–9702 Hz | Sivri ve yorucu şıngırtı |
| `clang()` | 820–7323 Hz, pitch öncesi | Metal yığılması |
| `latch()` | 6870 Hz'e kadar, pitch öncesi | Sert mekanik tizler |

**Çözüm**

- 40–70 Hz arasındaki temel frekansları tamamen kaldırma.
- Bunlara 120–240 Hz arasında duyulabilir gövde harmonikleri ekle.
- Metal seslerini çoğunlukla 4500–5500 Hz altında tut.
- Özellikle sikke ve kilit seslerinde 2–4 kHz bölgesindeki yoğunluğu azalt.
- Telefon hoparlöründe ağırlığı kısa transient ve harmoniklerle oluştur.

## 1.4. Karışım ve eşzamanlı çalma kontrolü yetersiz

**Önem derecesi — Yüksek**

Mevcut `MIN_GAP` yalnızca aynı isimli sesin tekrarını sınırlıyor.

Dolayısıyla şu seslerin birbirine çok yakın çalması mümkün:

- `clash`
- `win`
- `flag`
- `coins`
- `levelup`
- `celebrate`

Bu durumda kompresör seslerin toplamına tepki verir ve önemli sesler arka planda kalabilir.

Ayrıca mevcut yankı sisteminde önemli bir ayrıntı var.

```js
wet.gain.value = 0.28;
```

Bunun yanında `out()` içerisinde ikinci bir gönderim kazancı bulunuyor.

```js
s.gain.value = rev;
```

Dolayısıyla `out(g, 0.3)` için yankı giriş kazancı:

```js
0.3 * 0.28 = 0.084
```

Yani gerçek gönderim kazancı %8,4. Bu değer algılanan yankı oranıyla birebir aynı değildir.

**Çözüm**

- UI, dünya, savaş, ödül ve uyarı kanallarını ayır.
- Öncelik sistemi kur.
- Önemli olaylarda diğer kanalları geçici olarak kıs.
- Aynı olayın bütün seslerini tek bir zaman çizelgesinden yönet.

## 1.5. Döneme özgü işitsel kimlik yeterince güçlü değil

**Önem derecesi — Yüksek**

Mevcut `brass()`, `bell()` ve `levelup()` yapısı genel bir Orta Çağ strateji oyunu hissine yakın.

Özellikle:

```js
[72, 76, 79, 84]
```

Bu Do–Mi–Sol–Do majör arpeji, klasik bir oyun ödülü karakteri taşıyor.

1190 Anadolu atmosferi için daha özgün bir ritim ve tını sözlüğü kurulabilir.

**Çözüm**

- Ud teli, deri vurmalılar ve hava dokulu nefeslileri öne çıkar.
- Çanı daha özel olaylara sakla.
- Beşli, dörtlü ve oktav ilişkilerini kullan.
- Küçük aralıklarla süslenen kısa melodiler oluştur.
- Ahşap, deri, kumaş, parşömen ve bronzu ortak malzeme dili yap.

---

# 2. Ses kimliği

## 2.1. Ana ses paleti

Aşağıdaki paleti tarihsel enstrümanların birebir rekonstrüksiyonu olarak değil, 1190 Anadolu ve Haçlı Seferleri dünyasını çağrıştıran bir sanat yönetimi tercihi olarak öneriyorum.

| Enstrüman / doku | Kullanım alanı | Karakter |
|---|---|---|
| Ud teli | Seçim, eşya, gelişim, ödül | Sıcak, zarif |
| Ney benzeri nefes | Kutsal şehir, iyileştirme | Huzurlu, manevi |
| Kudüm | Eğitim, menü geçişleri | Tok, ölçülü |
| Nakkare | Ordu hareketi, hız, komut | Çevik, askerî |
| Davul | Eğitim, savaş, toprak kazanımı | Kararlı |
| Kös | Kuşatma, tehdit, büyük zafer | Ağır, görkemli |
| Def | Kutlama, eşya açılması | Organik, hareketli |
| Küçük bronz zil | Bildirim, nadir eşya | İnce, değerli |
| Büyük çan | Kutsal şehir, önemli tamamlanma | Anıtsal |
| Savaş borusu | Hücum, zafer, yenilgi | Uzak, ciddi |
| Ahşap | Düğmeler, harita taşları | Dokunsal |
| Parşömen | Panel, sekme, görev | Hafif, tarihsel |
| Deri | Sandık, ekipman, seçim | Yumuşak, fiziksel |
| Dövme metal | İnşaat, savaş, kilit | Ham, ağır |
| Kumaş | Bayrak, kutlama şeridi | Akıcı |

## 2.2. Oyunun ortak müzikal imzası

Bir merkez nota belirlenmesini öneriyorum.

**Merkez nota — Re**

| Nota | Frekans |
|---|---:|
| Re3 | 146.83 Hz |
| Mi♭3 | 155.56 Hz |
| Fa3 | 174.61 Hz |
| Sol3 | 196.00 Hz |
| La3 | 220.00 Hz |
| Si♭3 | 233.08 Hz |
| Do4 | 261.63 Hz |
| Re4 | 293.66 Hz |
| Mi♭4 | 311.13 Hz |
| Fa4 | 349.23 Hz |
| Sol4 | 392.00 Hz |
| La4 | 440.00 Hz |
| Re5 | 587.33 Hz |
| La5 | 880.00 Hz |

Bu diziyi oyunun kısa efektlerinde ortak bir renk olarak kullan. Tarihsel makam doğruluğu iddiası taşımaz.

### Önerilen motifler

- **Seçim:** Re
- **Onay:** Re–La
- **Gelişim:** Re–Fa–La–Re
- **Zafer:** Re–Sol–La–Re
- **Yenilgi:** La–Fa–Re
- **Tehdit:** Re–Mi♭–Re
- **Kutsal şehir:** Re–La–Re, ardından nefesli süsleme
- **Nadir eşya:** Re–Fa–La, kısa oktav parlaması

Boru kayıtları farklı tonal merkezlerdeyse önce kayıtların perdesini analiz etmek ve eşlikleri buna göre uyarlamak gerekir.

## 2.3. Taraflara göre renk farklılığı

Tarafların ortak UI dilini koruyup özel olaylarda farklılaşmasını öneriyorum.

| Selçuklu / Anadolu | Haçlı |
|---|---|
| Ud teli | Lir benzeri tel |
| Ney benzeri nefes | Yumuşak düdük / flüt |
| Kudüm, nakkare | Deri davul |
| Bronz zil | Döküm çan |
| Kısa süslemeler | Açık beşliler |
| Daha kuru vurmalılar | Biraz daha geniş taş mekân |

Her iki tarafın da aynı ses kalitesine, dramatik ağırlığa ve uyarı okunabilirliğine sahip olması önemli.

## 2.4. Kaçınılacak sesler

- Modern elektronik UI bipleri
- Parlak casino ödül sesleri
- EDM tarzı bas düşüşleri
- Uzun sinematik yükselişler
- Her başarıda büyük orkestra fanfarı
- Fazla parlak glockenspiel arpejleri
- Her tıklamada metal veya sikke
- Sürekli büyük salon yankısı
- Karikatürize yay ve oyuncak sesleri
- Aşırı akortsuz elektronik brass
- Her olayda sinematik sub-bass
- Modern mehter düzenlemelerini doğrudan taklit eden ritimler
- Rastgele ve bağlam dışı dinî vokaller

---

# 3. Web Audio sentez tarifleri

## 3.1. Ortak teknik standart

Aşağıdaki tablolarda:

- **SIN** — `sine`
- **TRI** — `triangle`
- **SAW** — `sawtooth`
- **N** — mevcut `noise()` ile beyaz gürültü
- **BP** — `bandpass`
- **LP** — `lowpass`
- **HP** — `highpass`
- **A/D** — attack ve decay, milisaniye
- **A/D/S/R** — attack, decay, sustain oranı ve release
- **Süre** — yankı hariç yaklaşık toplam efekt süresi
- **dB** — bütün katmanları toplanmış efektin, master öncesi hedef tepe seviyesi, dBFS
- **±%** — aksi belirtilmedikçe frekans değişimi

Herhangi bir sesin seviyesi tek osilatörün `peak` değerinden belirlenmemeli. Önce katmanlar toplanmalı, sonra efektin toplam kazancı ayarlanmalı.

### dB yardımcı fonksiyonu

```js
const db = value => Math.pow(10, value / 20);
```

| dB | Lineer kazanç |
|---:|---:|
| -36 | 0.016 |
| -32 | 0.025 |
| -30 | 0.032 |
| -28 | 0.040 |
| -24 | 0.063 |
| -20 | 0.100 |
| -18 | 0.126 |
| -16 | 0.158 |
| -14 | 0.200 |
| -12 | 0.251 |
| -10 | 0.316 |
| -8 | 0.398 |

Bu dönüşüm birim tepe seviyesine sahip kaynak için geçerlidir. Çok katmanlı efektlerde ölçümle kalibrasyon gerekir.

---

## 3.2. Motora eklenecek yeni yapı taşları

Mevcut yapı taşlarını koruyarak aşağıdaki fonksiyonları eklerdim.

### A. `oud()` — Ud teli

Özellikle bu oyunun ayırt edici sesi olabilir.

- Ana kaynak SIN
- İkinci harmonik SIN, `2.003 × f`
- Üçüncü harmonik SIN, `3.01 × f`
- Dördüncü harmonik SIN, `4.02 × f`
- Genlik oranları `1 / 0.38 / 0.16 / 0.06`
- İlk 12 ms içinde perde `1.018 × f → f`
- Attack 2 ms
- Decay 180–650 ms
- Üst harmonikler daha hızlı sönmeli
- Mızrap katmanı BP gürültü, 1800 Hz, Q 1.5, 12 ms
- LP 3200 Hz
- Rastgelelik ±7 cent

```js
function oud(t, freq, peak = 0.12, len = 0.4) {
  const f = freq * Math.pow(2, rnd(-7, 7) / 1200);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 3200;

  const sum = ctx.createGain();
  lp.connect(sum);
  out(sum, 0.08);

  for (const [r, lv, decay] of [
    [1,     1,    1],
    [2.003, 0.38, 0.65],
    [3.01,  0.16, 0.42],
    [4.02,  0.06, 0.25]
  ]) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();

    o.type = 'sine';

    o.frequency.setValueAtTime(f * r * 1.018, t);
    o.frequency.exponentialRampToValueAtTime(
      f * r, t + 0.012
    );

    env(g, t, 0.002, peak * lv, len * decay);

    o.connect(g).connect(lp);
    o.start(t);
    o.stop(t + len * decay + 0.025);
  }

  const n = ctx.createBufferSource();
  n.buffer = noise();

  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = rnd(1600, 2000);
  bp.Q.value = 1.5;

  const ng = ctx.createGain();
  env(ng, t, 0.001, peak * 0.18, 0.012);

  n.connect(bp).connect(ng).connect(lp);
  n.start(t, rnd(0, 1));
  n.stop(t + 0.025);
}
```

Bu yöntem düşük maliyetli bir mızraplı tel yaklaşımıdır. Daha gerçekçi sonuç gerekirse ileride kısa Karplus–Strong sentezine geçilebilir.

### B. `wood()` — Ahşap temas

- SIN gövde `f → 0.78f`
- TRI rezonans `1.62f`, ana katmanın %18'i
- N + BP `2.4f`, Q 1.4
- Attack 1–3 ms
- Decay 20–80 ms
- LP 2400 Hz
- Rastgelelik ±%5

Kullanım alanları `click`, `select`, `tab`, `build`, `speed`.

### C. `kudum()` — Küçük deri vurmalı

- SIN `220 → 135 Hz`, 45 ms
- SIN `275 Hz`, %22 genlik
- N + BP 1050 Hz, Q 1.1
- Gövde A/D 3/180 ms
- Deri A/D 1/35 ms
- LP 2200 Hz
- Rastgelelik ±%4

İkinci küçük kudüm için frekansları 1.28 ile çarp.

### D. `kos()` — Ağır savaş davulu

- SIN `105 → 58 Hz`, 160 ms
- SIN `210 → 116 Hz`, %38 genlik
- SIN `315 → 174 Hz`, %18 genlik
- N + BP 650 Hz, Q 0.8
- Gövde A/D 5/650 ms
- Deri A/D 2/85 ms
- LP 1800 Hz
- Rastgelelik ±%3

İkinci ve üçüncü harmonikler telefon hoparlörü için önemli.

### E. `ney()` — Hava dokulu nefesli

- SIN ana frekans
- TRI aynı frekansta, %12 genlik
- SIN ikinci harmonik, %9 genlik
- N + BP `3.2f`, Q 1.7, %15 genlik
- İlk 65 ms perde `0.985f → f`
- A/D/S/R `75/120/0.72/180 ms`
- 250 ms sonrasında 4.7 Hz vibrato
- Vibrato derinliği ±6 cent
- LP 2800 Hz
- Nefes miktarı ±%12

Kullanım alanları `holy`, `heal`, `reveal3`.

### F. `bronze()` — Küçük bronz zil

- SIN kısmi oranları `1 / 1.48 / 2.17 / 2.84`
- Genlikler `1 / 0.30 / 0.15 / 0.07`
- Attack 2 ms
- Decay 180–850 ms
- Üst kısmiler daha hızlı sönmeli
- LP 4600 Hz
- Kısmi frekanslar ±%0.7 değişmeli

### G. `def()` — Def

- SIN `175 → 115 Hz`
- N + BP 1250 Hz, Q 0.8
- İkinci N + BP 3400 Hz, Q 1.8, düşük seviyede
- A/D 2/140 ms
- Zil katmanı 8–20 ms gecikmeli
- LP 4800 Hz
- Rastgelelik ±%6

---

# 3.3. UI ve harita sesleri

Bunlar oyuncunun en çok duyacağı sesler olduğu için en fazla özeni burada gösterirdim.

| Ses | Sentez ve frekans | Zarf A/D | Filtre | Süre | Hedef | Çeşitleme |
|---|---|---|---|---:|---:|---|
| `click` | SIN 490→390 Hz + N | 2/32 ms | BP 1150, Q 1.2, LP 2200 | 40 ms | **-34 dB** | ±%7, ±1.5 dB |
| `panelOpen` | N 420→1700 Hz + `wood` 320 Hz | 28/105 ms | BP Q 0.8, LP 2600 | 150 ms | -27 dB | Süre ±12 ms, ±%5 |
| `panelClose` | N 1450→380 Hz + SIN 260→190 Hz | 12/85 ms | BP Q 0.9, LP 2100 | 115 ms | -29 dB | ±%5, ±1 dB |
| `tab` | `wood` 560 Hz + TRI 840 Hz | 1/48 ms | LP 2300 | 58 ms | -31 dB | ±%6, ±5 ms |
| `select` | `wood` 285 Hz + SIN 440 Hz | 2/75 ms | BP 950, LP 2200 | 90 ms | -28 dB | ±%4, ±1 dB |
| `error` | SIN 220→155 Hz + N | 3/105 ms | BP 680, LP 1400 | 130 ms | -23 dB | ±%3, ±8 ms |
| `speed` | `kudum` 180/220/270 Hz, hıza göre | 2/75 ms | LP 1900 | 90–180 ms | -26 dB | ±%3, ±5 ms |
| `notify` | `bronze` 660 Hz + SIN 880 Hz | 4/260 ms | LP 3400 | 310 ms | -22 dB | ±5 cent, ±1 dB |

### `click` — Özel öneri

Mevcut `click()` fonksiyonunun karakterini tamamen değiştirirdim.

Hedef, küçük bir ahşap parçanın deri kaplı yüzeye dokunması.

```js
click(t) {
  const p = rnd(0.94, 1.06);

  const o = ctx.createOscillator();
  const g = ctx.createGain();

  o.type = 'sine';
  o.frequency.setValueAtTime(490 * p, t);
  o.frequency.exponentialRampToValueAtTime(
    390 * p, t + 0.018
  );

  env(g, t, 0.002, 0.015, 0.032);
  o.connect(g);
  out(g, 0);

  o.start(t);
  o.stop(t + 0.045);

  const n = ctx.createBufferSource();
  n.buffer = noise();

  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 1150 * p;
  bp.Q.value = 1.2;

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 2200;

  const ng = ctx.createGain();
  env(ng, t, 0.0015, 0.018, 0.022);

  n.connect(bp).connect(lp).connect(ng);
  out(ng, 0);

  n.start(t, rnd(0, 1));
  n.stop(t + 0.035);
}
```

Son kazanç `renderTest()` ile kalibre edilmeli.

### `panelOpen` ve `panelClose`

Yeni bir mekanik kapı sesi üretmek gerekmiyor.

Mevcut `swish()` parşömen için uygun. `rev` parametresi eklenerek UI kullanımında yankısı azaltılmalı.

```js
panelOpen(t) {
  swish(t, 0.075, 0.135, 420, 1700);
  wood(t + 0.085, 320, 0.035, 0.055);
},

panelClose(t) {
  swish(t, 0.06, 0.095, 1450, 380);
  wood(t + 0.065, 260, 0.028, 0.045);
}
```

Açılış yukarı, kapanış aşağı doğru hareket etmeli.

### `select` — Altıgen seçimi

Haritanın minyatür hissini en çok güçlendirecek efektlerden biri.

- Küçük bir ahşap oyun taşının zemine oturması.
- İlk 15 ms tok temas.
- Ardından 440 Hz civarında çok hafif rezonans.
- Metalik parıltı kullanılmamalı.
- Kamera sürüklenirken çalmamalı.
- Aynı altıgene tekrar dokunulduğunda gereksiz yere üretilmemeli.

### `speed` — Oyun hızı

| Hız | Ses |
|---|---|
| Duraklat | 270→150 Hz, tek boğuk vuruş |
| 1× | 180 Hz, tek nakkare |
| 2× | 220 Hz, iki vuruş, 75 ms aralık |
| 3× | 270 Hz, üç vuruş, 55 ms aralık |

Ses efektlerinin tamamını oyun hızıyla birlikte hızlandırma. Yalnızca hız değiştirme geri bildirimi değişsin.

---

# 3.4. İnşaat, ekonomi ve ordu

| Ses | Sentez ve frekans | Zarf A/D | Filtre | Süre | Hedef | Çeşitleme |
|---|---|---|---|---:|---:|---|
| `build` | `hammer` SIN 240→120 Hz + N + 1450/2300 Hz metal | 2/140 ms | BP 1150, LP 3800 | 600 ms | -19 dB | Pitch ±%7, zaman ±20 ms |
| `built` | `wood` 220 Hz + `bronze` 440/660 Hz | 2/550 ms | LP 3800 | 850 ms | -17 dB | ±6 cent, ±15 ms |
| `drums` | `kudum` 220→135 ve 280→170 Hz | 3/180 ms | LP 2200 | 640 ms | -19 dB | ±%4, zaman ±15 ms |
| `heal` | `oud` 294/392 Hz + nefes N | 8/350 ms | BP 1100, LP 2600 | 550 ms | -23 dB | ±6 cent, ±20 ms |
| `horn` | CC0 kayıt veya SAW+TRI 147/220/294 Hz | 30/120/0.75/100 | HP 90, LP 3600 | 1000–1500 ms | -15 dB | Kayıt hızı ±%1 |
| `reinforce` | `kudum` 170/220 Hz + kısa `brass` 220 Hz | 20/250 ms | LP 2500 | 480 ms | -19 dB | ±%3, ±12 ms |
| `moveReady` | `wood` 320 Hz + `kudum` 210 Hz | 2/110 ms | LP 1900 | 180 ms | -25 dB | ±%4 |
| `coins` | SIN 1450/2050/2950 Hz, üç sikke | 1/140 ms | LP 4200 | 310 ms | -20 dB | ±%8, zaman ±12 ms |
| `spend` | SIN 2050→1550 Hz, iki sikke + deri | 2/110 ms | LP 3600 | 210 ms | -24 dB | ±%5, ±10 ms |
| `levelup` | `oud` 294/349/440/587 Hz + `bronze` 880 Hz | 2/480 ms | LP 4200 | 950 ms | -16 dB | ±5 cent, ±10 ms |

### `build` — İnşaat

Mevcut üç çekiç fikrini korurdum. Her çekiçte aynı metal karakterinden kaçınırdım.

| Zaman | Katman |
|---:|---|
| 0 ms | Ahşap üzerine tok çekiç |
| 185 ms | Daha hafif ikinci vuruş |
| 405 ms | Taş ve metal karakterli son vuruş |
| 455 ms | Çok hafif sürtünme |

`hammer()` fonksiyonuna malzeme seçeneği ekle.

```js
hammer(t, peak, pitch, material = 'wood')
```

- `wood` metal katmanı %10
- `stone` metal katmanı %30
- `iron` metal katmanı %65

### `built` — İnşaat tamamlandı

Mevcut iki uzun çan fazla baskın olabilir.

- 0 ms ahşap kapanış
- 60 ms 440 Hz bronz
- 230 ms 660 Hz bronz
- Toplam yaklaşık 850 ms

Küçük bina yükseltmelerinde yalnızca ilk bronz vuruş kullanılabilir.

### `coins` — Sikke

Mevcut `coin()` rastgele 2600–4200 Hz temel frekans seçiyor. Üçüncü kısmi yaklaşık 9700 Hz'e çıkabiliyor.

Önerim:

```js
const f = rnd(1450, 1950);

const partials = [
  [1,    1,    0.14],
  [1.42, 0.35, 0.10],
  [2.03, 0.12, 0.07]
];
```

- Normal ödül 2–3 sikke
- Büyük ödül 4 sikke
- Satın alma 2 alçalan sikke
- Toplu kaynak toplama tek efekt

### `levelup` — Seviye atlama

Mevcut dört çan ve beş sikke kombinasyonu yerine ud ağırlıklı kısa bir motif öneriyorum.

```js
levelup(t) {
  [62, 65, 69, 74].forEach((m, i) => {
    oud(t + i * 0.115, N(m), 0.09, 0.42);
  });

  bronze(t + 0.37, 880, 0.035, 0.55);
  def(t + 0.35, 0.07);
}
```

Komutan seviye atladığında tam motif, sıradan teçhizat gelişiminde ilk iki veya üç nota kullanılabilir.

---

# 3.5. Savaş ve stratejik olaylar

| Ses | Sentez ve frekans | Zarf | Filtre | Süre | Hedef | Çeşitleme |
|---|---|---|---|---:|---:|---|
| `clash` | SIN 690/1020/1840/3290 Hz + N | 1/280 ms | HP 900, LP 5000 | 480 ms | -15 dB | Pitch ±%8, zaman ±20 ms |
| `win` | CC0 kayıt veya SAW+TRI 147/196/220/294 Hz | 25/100/0.8/140 | HP 85, LP 4000 | 1300–1800 ms | -12 dB | Kayıt hızı ±%1 |
| `lose` | CC0 kayıt veya TRI+SAW 220/175/147 Hz | 45/130/0.65/220 | HP 80, LP 2300 | 1300–1700 ms | -15 dB | Kayıt hızı ±%1 |
| `flag` | SIN 150→85 Hz + kumaş N 450→2100 Hz | 4/240 ms | BP Q 0.8, LP 2700 | 550 ms | -18 dB | Süre ±%10, pitch ±%4 |
| `threat` | CC0 kayıt + `kos` 105→58 Hz, yedek brass 147/156/147 Hz | 5/650 ms, boru 40/120/0.7/160 | HP 45, LP 3400 | 1800–2300 ms | -10 dB | Davul ±%3, kayıt ±%0.7 |
| `siege` | `kos` 110→60 Hz + SAW 48→75 Hz + `brass` 147 Hz | 5/600 ms, gıcırtı 60/450 | BP 720, LP 2800 | 1700–2100 ms | -12 dB | Pitch ±%3, ritim ±20 ms |
| `holy` | SIN 294/440/587 Hz + `ney` + `bell` 294 Hz | 75/120/0.72/220, çan 3/1800 | LP 3400, HP 100 | 2400–3000 ms | -13 dB | ±4 cent, nefes ±%10 |

### `clash` — Savaş sonucu başlangıcı

Mevcut `clang()` oldukça yüksek frekanslı ve üç kez tetikleniyor.

Önerim:

- Normal savaşta iki metal teması.
- Büyük savaşta üç temas.
- İlk temas güçlü ve tok.
- İkinci temas daha kısa ve ince.
- Metal kuyrukları 300 ms civarında sönmeli.
- Savaş sonucu borusu son temastan sonra başlamalı.

```js
clash(t) {
  clang(t, 0.22, rnd(0.86, 0.94));
  clang(t + rnd(0.14, 0.18), 0.14, rnd(1, 1.08));
  swish(t, 0.045, 0.16, 1650, 550);
}
```

`clang()` içerisindeki `8.93` oranlı yüksek kısmi kaldırmayı veya genliğini ciddi biçimde azaltmayı öneriyorum.

### `threat` — Saldırı geliyor

Oyunun en yüksek öncelikli sesi.

- Diğer seslerden hemen ayırt edilmeli.
- Üç eşit davul yerine hafif asimetrik ritim kullanılmalı.
- Her saldıran birlik için ayrı boru çalmamalı.
- Oyuncunun doğrudan etkilendiği saldırılara ayrılmalı.

| Zaman | Katman |
|---:|---|
| 0 ms | Ağır kös |
| 350 ms | Daha hafif kös |
| 760 ms | Güçlü kös |
| 400–800 ms | Boru kaydının uygun giriş noktası |

Kayıt içerisindeki gerçek boru başlangıcı dinlenerek zamanlama ayarlanmalı.

### `siege` — Kuşatma başladı

**Karakteri ağır, yaklaşan ve kaçınılmaz bir olay olmalı.**

| Zaman | Katman |
|---:|---|
| 0 ms | Kös, 110→60 Hz |
| 150 ms | Ahşap gerilme ve gıcırtı |
| 480 ms | İkinci ağır deri vuruşu |
| 720 ms | Kısa mekanik sürtünme |
| 950 ms | Alçak, uzun boru |
| 1300 ms | Son gövde vuruşu |

```js
siege(t) {
  kos(t, 0.28);
  creak(t + 0.15, 0.62, 0.09);
  kos(t + 0.48, 0.22);
  swish(t + 0.72, 0.07, 0.24, 900, 350);
  brass(t + 0.95, N(50), 0.82, 0.11, 0.55);
  kos(t + 1.30, 0.19);
}
```

`threat` ile karışmaması için kuşatmada ahşap gıcırtı ve uzun aralıklar baskın olmalı.

### `holy` — Kutsal şehir ele geçirildi

Oyunun en özel seslerinden biri olmalı. Sıradan şehir kazanımından belirgin biçimde ayrılmalı.

| Zaman | Katman |
|---:|---|
| 0 ms | Derin ve yumuşak Re çanı |
| 140 ms | Ud Re4 |
| 390 ms | Ud La4 |
| 650 ms | Ney Re5 |
| 1250 ms | Ney La4 |
| 1650 ms | Ney Re5 |
| 1800 ms | İnce bronz rezonans |

```js
holy(t) {
  bell(t, N(62), 0.075, 1.8);

  oud(t + 0.14, N(62), 0.07, 0.55);
  oud(t + 0.39, N(69), 0.06, 0.65);

  ney(t + 0.65, N(74), 0.48, 0.08);
  ney(t + 1.25, N(69), 0.30, 0.06);
  ney(t + 1.65, N(74), 0.85, 0.075);

  bronze(t + 1.8, 880, 0.025, 0.9);
}
```

- Altında `win`, `flag` ve `celebrate` ayrıca çalmamalı.
- Başlangıçta kısa bir işitsel boşluk bırakılmalı.
- Son nota taş salon yankısında kaybolmalı.
- Kutsal şehir kazanımı için benzersiz kalmalı.

---

# 3.6. Sandık sesleri

Mevcut sandık sistemi fonksiyonlara ayrılmış olması açısından başarılı. Burada temel ihtiyaç dinamik kontrol.

| Ses | Sentez ve frekans | Zarf A/D | Filtre | Süre | Hedef | Çeşitleme |
|---|---|---|---|---:|---:|---|
| `chest` | `keyScrape` N 1700→2800 Hz + üç mandal | 8/25 ms × 5 | BP Q 3.5, LP 4200 | 620 ms | -22 dB | Pitch ±%4, zaman ±10 ms |
| `chestOpen` | `latch` 190→95 Hz + 1650/2630 Hz metal + `creak` | 1/140 ms | LP 4300, BP 800 | 460 ms | -16 dB | Pitch ±%4, gıcırtı ±30 ms |
| `chestLand` | SIN 145→75 Hz + SIN 290→150 Hz + N | 3/260 ms | BP 650, LP 1700 | 300 ms | -18 dB | ±%5, ±1 dB |
| `chestRise` | N 280→1850 Hz + SIN 147→294 Hz | 140/90 ms | BP Q 0.9, LP 2500 | 240 ms | -21 dB | Süre ±15 ms |
| `chestBoom` | SIN 105→52 Hz + 210→104 Hz + deri N | 4/480 ms | LP 1800 | 560 ms | -14 dB | ±%3, ±1 dB |

### Mevcut koddaki önemli değişiklikler

#### `chestOpen()`

Mevcut:

```js
latch(t, 0.85, 0.82, 1.3);
```

İlk deneme için:

```js
latch(t, 0.34, 0.82, 0.95);
```

#### `chestRise()`

Mevcut:

```js
swish(t, 0.9, 0.16, 260, 2200);
```

Önerim:

```js
swish(t, 0.18, 0.23, 280, 1850);
```

Altına hafif sinüs yükselişi ekle.

#### `chestBoom()`

Mevcut:

```js
drum(t, 0.9, 78, 34);
drum(t + 0.08, 0.4, 140, 60);
```

Önerim:

```js
kos(t, 0.28);
wood(t + 0.025, 185, 0.09, 0.16);
```

Burada büyük açılış hissini yalnızca yüksek seviyeden almaya çalışma. `chestRise` sonrasındaki 40–70 ms boşluk, açılışı daha etkili kılar.

---

# 3.7. Eşya kartı açılışları

Bu alan oyunun en fazla tatmin yaratabilecek ses tasarımı fırsatlarından biri.

**Kademe yükseldikçe melodik zenginlik, malzeme kalitesi ve mekân hissi artmalı.**

| Özellik | `reveal1` | `reveal2` | `reveal3` |
|---|---|---|---|
| Malzeme | Deri, ahşap | Bronz, ud | Nefes, bronz, deri, tel |
| Nota sayısı | 1 | 2–3 | 4–5 |
| Süre | 320 ms | 650 ms | 1200 ms |
| Hedef | -23 dB | -19 dB | -15 dB |
| Yankı gönderimi | %3 | %8 | %14 |
| His | Buluntu | Değerli | Olağanüstü |

### `reveal1` — Kademe I

- N + BP 550→1450 Hz
- `wood()` 340 Hz
- `oud()` 293.66 Hz
- A/D 2/240 ms
- LP 2500 Hz
- Süre 320 ms
- Hedef -23 dB
- Pitch ±6 cent
- Zamanlama ±8 ms

```js
reveal1(t) {
  swish(t, 0.055, 0.10, 550, 1450);
  wood(t + 0.045, 340, 0.035, 0.055);
  oud(t + 0.07, N(62), 0.065, 0.24);
}
```

### `reveal2` — Kademe II

- N + BP 500→2000 Hz
- Ud Re4–La4
- Bronz 880 Hz
- A/D 2/380 ms
- LP 3800 Hz
- Süre 650 ms
- Hedef -19 dB
- Pitch ±5 cent
- Vuruş gecikmeleri ±10 ms

```js
reveal2(t) {
  swish(t, 0.075, 0.14, 500, 2000);

  oud(t + 0.06, N(62), 0.075, 0.32);
  oud(t + 0.18, N(69), 0.07, 0.38);

  bronze(t + 0.23, 880, 0.03, 0.40);
}
```

### `reveal3` — Kademe III

- SIN + TRI Re4–Fa4–La4–Re5
- `def()` 175→115 Hz
- N + BP 350→2400 Hz
- `ney()` 587 Hz
- `bronze()` 880 Hz
- Tel A/D 2/480 ms
- Nefes A/D/S/R 60/100/0.65/160 ms
- LP 4200 Hz
- Süre 1200–1350 ms
- Hedef -15 dB
- Pitch ±4 cent
- Nefes miktarı ±%10

```js
reveal3(t) {
  swish(t, 0.09, 0.20, 350, 2400);

  def(t + 0.12, 0.08);

  [62, 65, 69, 74].forEach((m, i) => {
    oud(t + 0.12 + i * 0.095, N(m), 0.075, 0.48);
  });

  bronze(t + 0.42, 880, 0.035, 0.72);
  ney(t + 0.48, N(74), 0.58, 0.045);
}
```

Kartın görsel parlaması yaklaşık 400–450 ms civarındaysa son ud notası ve bronz sesi o ana denk gelmeli.

Üç kart aynı anda açılıyorsa tam üç ayrı motif çalmak yerine en yüksek kademe baskın olmalı.

---

# 3.8. `celebrate` — Kutlama şeridi

Kutlama şeridinin kendi fiziksel sesi olmalı. Her çıktığında zafer fanfarı çalmamalı.

- Kumaş N + BP 400→1900 Hz
- Def 175→115 Hz
- Ud La4–Re5
- Küçük bronz 880 Hz
- Kumaş A/D 35/165 ms
- Ud A/D 2/280 ms
- LP 3800 Hz
- Süre 650–750 ms
- Hedef -19 dB
- Pitch ±6 cent
- Kumaş süresi ±20 ms

```js
celebrate(t) {
  swish(t, 0.10, 0.20, 400, 1900);

  def(t + 0.14, 0.075);

  oud(t + 0.16, N(69), 0.065, 0.26);
  oud(t + 0.29, N(74), 0.07, 0.32);

  bronze(t + 0.32, 880, 0.025, 0.34);
}
```

Şerit eşya açılışının ardından geliyorsa yalnızca kumaş ve def katmanını çal.

---

# 4. Karışım ve ses motoru

## 4.1. Seviye hiyerarşisi

Bütün efektleri aynı algısal önem seviyesine getirmemek önemli.

| Öncelik | Ses | Hedef tepe |
|---|---|---:|
| 1 | `threat` | -10 dBFS |
| 2 | `win`, `siege` | -12 dBFS |
| 3 | `holy` | -13 dBFS |
| 4 | `chestBoom` | -14 dBFS |
| 5 | `horn`, `lose`, `clash`, `reveal3` | -15 dBFS |
| 6 | `levelup`, `chestOpen` | -16 dBFS |
| 7 | `built` | -17 dBFS |
| 8 | `flag`, `chestLand` | -18 dBFS |
| 9 | `build`, `drums`, `celebrate`, `reveal2` | -19 dBFS |
| 10 | `coins` | -20 dBFS |
| 11 | `chestRise` | -21 dBFS |
| 12 | `notify`, `chest` | -22 dBFS |
| 13 | `error`, `heal`, `reveal1` | -23 dBFS |
| 14 | `spend` | -24 dBFS |
| 15 | `moveReady` | -25 dBFS |
| 16 | `speed` | -26 dBFS |
| 17 | `panelOpen` | -27 dBFS |
| 18 | `select` | -28 dBFS |
| 19 | `panelClose` | -29 dBFS |
| 20 | `tab` | -31 dBFS |
| 21 | `click` | **-34 dBFS** |

Tepe seviyeleri eşit olsa bile uzun bir boru ile kısa bir ahşap vuruş aynı yükseklikte algılanmayacaktır. Son dengeyi telefon üzerinden dinleyerek yapmak gerekir.

## 4.2. Yankı oranları

Mevcut 2.2 saniyelik taş salon IR'ını korurdum. İkinci bir convolver eklemeden önce tek yankı sistemini doğru dağıtırdım.

| Ses grubu | Yankı giriş kazancı | Mevcut `wet = 0.28` ile `rev` |
|---|---:|---:|
| `click` | %0 | 0 |
| `tab` | %0 | 0 |
| `select` | %1 | 0.036 |
| Panel | %0–2 | 0–0.071 |
| `error` | %1 | 0.036 |
| `speed` | %1 | 0.036 |
| `coins` | %3 | 0.107 |
| `build` | %4 | 0.143 |
| `drums` | %5 | 0.179 |
| `built` | %8 | 0.286 |
| `clash` | %5 | 0.179 |
| `horn` | %6 | 0.214 |
| `threat` | %5 | 0.179 |
| `win` | %10 | 0.357 |
| `lose` | %9 | 0.321 |
| `siege` | %9 | 0.321 |
| `reveal1` | %3 | 0.107 |
| `reveal2` | %8 | 0.286 |
| `reveal3` | %14 | 0.500 |
| `holy` | %20 | 0.714 |

Bunlar kuru sinyale göre nominal gönderim kazançlarıdır.

### `init()` için öneri

Yankı dönüşüne highpass ekle.

```js
const revHP = ctx.createBiquadFilter();
revHP.type = 'highpass';
revHP.frequency.value = 180;

const revLP = ctx.createBiquadFilter();
revLP.type = 'lowpass';
revLP.frequency.value = 3600;

wet.connect(conv)
   .connect(revHP)
   .connect(revLP)
   .connect(master);
```

Böylece kös ve davulların alçak frekansları uzun süre salon içerisinde birikmez.

Yeni `out()` tasarımında yüzde hesabını kolaylaştırmak için `wet.gain.value = 1` yapıp efektif gönderimi doğrudan efekt başına tanımlamak da mümkün. Bu değişiklik bütün mevcut `rev` değerleri birlikte dönüştürülerek yapılmalı.

---

## 4.3. Ses kanalları

Mevcut yapı:

```text
Ses → dry / wet → master → compressor
```

Önerilen yapı:

```text
UI ───────────┐
World ────────┤
Battle ───────┤
Reward ───────┼── Master Mix ── Compressor ── Volume ── Çıkış
Alert ────────┤
Reverb ───────┘
```

Her efekt için bir toplama `GainNode` oluşturulmalı. Katmanlar bu düğüme bağlanmalı. Grup seviyesi ve yankı gönderimi bu noktadan yönetilmeli.

```js
const buses = {};

function createBuses() {
  for (const name of [
    'ui', 'world', 'battle', 'reward', 'alert'
  ]) {
    const g = ctx.createGain();
    g.gain.value = 1;
    g.connect(dry);
    buses[name] = g;
  }
}
```

Mevcut `out()` fonksiyonunun bütün yapı taşlarında doğrudan `dry` kanalına gitmesi grup kontrolünü engelliyor.

Önerilen hedef kullanım:

```js
function createVoice(bus, gainDB, send = 0) {
  const v = ctx.createGain();
  v.gain.value = db(gainDB);
  v.connect(buses[bus]);

  if (send > 0) {
    const s = ctx.createGain();
    s.gain.value = send;
    v.connect(s).connect(wet);
  }

  return v;
}
```

Burada `gainDB` kalibrasyon sonucunda belirlenen düzeltme kazancıdır. `wet` birim kazançta kabul edilmiştir. Grup kısmasının yankı gönderimine de uygulanması için gönderim kazancı ayrıca takip edilmeli.

Yapı taşlarına bir hedef bağlantı parametresi eklenmeli.

```js
oud(t, freq, peak, len, destination)
drum(t, peak, f0, f1, destination)
bell(t, freq, peak, dec, destination)
```

Böylece bir `levelup()` içerisindeki tüm notaları tek noktadan kontrol edebilirsin.

## 4.4. Ducking — Önemli ses geldiğinde diğerlerini kısma

| Tetikleyen ses | Kısılacak grup | Azaltma | Geri dönüş |
|---|---|---:|---:|
| `threat` | World, Reward | -9 dB | 600 ms |
| `threat` | Battle | -5 dB | 500 ms |
| `threat` | UI | -3 dB | 250 ms |
| `win` / `lose` | World | -6 dB | 500 ms |
| `siege` | World, Reward | -6 dB | 550 ms |
| `holy` | World, Battle, Reward | -9 dB | 900 ms |
| `reveal3` | World | -5 dB | 400 ms |
| `chestBoom` | World | -4 dB | 300 ms |

Geçişler 15–35 ms içinde başlamalı.

```js
function duck(bus, amountDB, hold, release) {
  const g = buses[bus].gain;
  const t = ctx.currentTime;

  if (g.cancelAndHoldAtTime) {
    g.cancelAndHoldAtTime(t);
  } else {
    const current = g.value;
    g.cancelScheduledValues(t);
    g.setValueAtTime(current, t);
  }

  g.linearRampToValueAtTime(db(amountDB), t + 0.025);
  g.setValueAtTime(db(amountDB), t + 0.025 + hold);
  g.linearRampToValueAtTime(1, t + 0.025 + hold + release);
}
```

Üretim sürümünde eşzamanlı ducking talepleri için en güçlü azaltmayı koruyan bir durum yöneticisi eklenmeli. `holy` kendi kısılan grubunun dışında yönlendirilmeli.

---

## 4.5. Sıklık sınırları

Mevcut `MIN_GAP` tablosunu şu şekilde genişletirdim. Değerler saniye.

```js
const MIN_GAP = {
  // UI
  click:       0.10,
  panelOpen:   0.22,
  panelClose:  0.18,
  tab:         0.13,
  select:      0.11,
  error:       0.45,
  speed:       0.20,
  notify:      2.50,

  // Dünya
  build:       0.55,
  built:       1.20,
  drums:       0.90,
  heal:        0.80,
  horn:        2.50,
  reinforce:   1.20,
  moveReady:   1.00,

  // Ekonomi
  coins:       0.45,
  spend:       0.32,
  levelup:     1.30,

  // Savaş
  clash:       1.00,
  win:         2.00,
  lose:        2.00,
  flag:        1.00,
  threat:      5.00,
  siege:       6.00,
  holy:       12.00,

  // Sandık
  chest:       0.70,
  chestOpen:   0.60,
  chestLand:   0.45,
  chestRise:   0.40,
  chestBoom:   0.80,

  // Kartlar
  reveal1:     0.22,
  reveal2:     0.35,
  reveal3:     0.80,
  celebrate:   1.40
};
```

### İlave grup sınırları

- UI toplamı saniyede en fazla 7–8 efekt.
- Harita üzerinde sürüklemede seçim sesi üretme.
- Aynı anda en fazla bir boru kaydı.
- Aynı anda en fazla iki büyük vurmalı.
- Aynı anda en fazla bir uzun ödül melodisi.
- Aynı anda en fazla iki metal şıngırtısı.
- Bir saniye içinde gelen çoklu bildirimleri birleştir.
- Ekran dışındaki yapay zekâ savaşlarında `win` ve `lose` çalma.
- Toplu kaynak toplamada her kaynak için ayrı `coins` çalma.
- Birden fazla kritik olayda uyarı bilgisini görsel olarak koru, sesleri öncelik sırasına göre birleştir.

Mobil için başlangıç bütçesi olarak aynı anda 6–8 efekt ve yaklaşık 32 aktif osilatör hedeflenebilir. Gerçek üst sınır düşük güçlü cihazlarda profil çıkarılarak belirlenmeli.

---

## 4.6. Olayların birlikte çalma kuralları

### Savaş kazanıldı

```text
0 ms      clash
350 ms    win
950 ms    flag (hafif kumaş katmanı)
1500 ms   coins (ödül varsa)
```

`celebrate` tam melodisi ayrıca çalmamalı.

### Savaş kaybedildi

```text
0 ms      clash
380 ms    lose
```

Sonrasında kısa bir sessizlik bırakılmalı.

### Kutsal şehir kazanıldı

```text
0 ms      clash
450 ms    holy
2800 ms   hafif kumaş
```

`win`, `flag` ve `celebrate` tam sürümleri bastırılmalı.

### Sandık açıldı

```text
0 ms      chestLand
300 ms    chest
950 ms    chestOpen
1250 ms   chestRise
1540 ms   chestBoom
1800 ms   reveal1 / reveal2 / reveal3
```

Animasyondaki gerçek temas, kilit ve kart görünme anlarına göre zamanlar uyarlanmalı.

### Pencere açan düğme

```js
sfx('panelOpen');
```

Aşağıdaki çift tetikleme kaldırılmalı.

```js
sfx('click');
sfx('panelOpen');
```

Bu küçük değişiklik uzun oyun seanslarında önemli bir rahatlama sağlar.

---

# 5. Mevcut motor kodunda doğrudan yapılması gereken iyileştirmeler

## 5.1. `loadFile()` içindeki yükleme durumunu düzelt

Mevcut kod:

```js
buffers[name] = null;
```

Yükleme devam ederken ikinci bir çağrı geldiğinde `null` dönebiliyor. Böylece kayıt yüklenirken aynı borunun sentez sürümü devreye girebiliyor.

Ayrıca başarısız yükleme `null` olarak bellekte kalıyor ve yeniden denenmiyor.

Promise önbelleği kullanılması daha doğru.

```js
const loading = {};

async function loadFile(name) {
  if (buffers[name]) return buffers[name];
  if (loading[name]) return loading[name];

  const path = window.__art?.[`sfx/${name}`];
  if (!path) return null;

  loading[name] = (async () => {
    try {
      const r = await fetch(`assets/${path}`);
      if (!r.ok) return null;

      const data = await r.arrayBuffer();
      const b = await ctx.decodeAudioData(data);

      buffers[name] = b;
      return b;
    } catch {
      return null;
    } finally {
      delete loading[name];
    }
  })();

  return loading[name];
}
```

Olayı çalarken kayıt hazır değilse gecikmeden sentez sürümünü kullanmak ve arka planda kaydı hazırlamak daha tutarlı bir deneyim sağlar. Aynı olay için sonradan kayıt tekrar çalınmamalı.

## 5.2. `sfx()` içinde zamanlama kontrolünü düzelt

Şu anda tekrar kontrolü çağrı zamanına göre yapılıyor.

```js
const now = c.currentTime;
```

Fakat ses gecikmeli planlanabiliyor.

```js
const t = now + 0.01 + delay;
```

Bu nedenle peş peşe planlanan aynı isimli sesler, farklı zamanlarda çalacak olsalar bile engellenebilir.

Kronolojik planlama için:

```js
const t = c.currentTime + 0.01 + Math.max(0, delay);
const gap = MIN_GAP[name] ?? 0.15;

if (
  lastAt[name] !== undefined &&
  t - lastAt[name] < gap
) return;

lastAt[name] = t;
```

Farklı sırada planlanan olaylar varsa tek `lastAt` yerine planlanmış başlangıç zamanlarını tutan küçük bir kuyruk kullan.

## 5.3. `unlockAudio()` ve iOS Safari

Mevcut `unlockAudio()` ilk etkileşim sonrasında dinleyicileri kaldırıyor.

Telefon uygulamalarında arka plana geçme, ekran kilidi veya ses kesintisi sonrasında yeniden etkinleştirme ihtiyacı oluşabilir.

Öneriler:

- Tek `AudioContext` kullan.
- `resume()` sonucunu ve hatalarını yönet.
- Context çalışır hale gelmeden kayıt veya zamanlama varsayımı yapma.
- Sonraki kullanıcı dokunuşlarında gerekirse tekrar `resume()` çağır.
- `visibilitychange` ile arka planda kalan olayların birikmesini engelle.
- Uygulamaya dönünce bekleyen bütün eski bildirimleri çalma.
- İlk dokunuşta yalnızca dört boru kaydını önceden çöz.
- Sentez için ortak `noiseBuf` kullanmaya devam et.

## 5.4. `renderTest()` gerçek motoru temsil etmiyor

Bu dosyada tespit ettiğim en önemli teknik sorunlardan biri bu.

Mevcut `renderTest()`:

- Gerçek kompresör parametrelerini kullanmıyor.
- Gerçek convolver bağlantısını kullanmıyor.
- `wet` kanalını doğrudan master'a bağlıyor.
- Boru kayıtlarını çalmıyor.
- Yalnızca sol kanalı ölçüyor.
- Varsayılan 2.5 saniyelik süre uzun seslerin kuyruğunu kesebiliyor.
- Global `ctx`, `master`, `dry`, `wet` değişkenlerini geçici olarak değiştiriyor.

Bu nedenle mevcut test sonucu gerçek oyun seviyelerini güvenilir biçimde temsil etmiyor.

Önerdiğim mimari:

```js
createAudioGraph(context)
createSoundEngine(context, graph)
renderTest(name, options)
renderSequence(events, options)
```

Canlı motorla test motoru aynı ses grafiğini üretmeli.

### Ölçülmesi gerekenler

- Sol ve sağ kanal tepe seviyesi
- dBFS peak
- Aktif bölüm RMS
- 100 ms pencereli maksimum RMS
- Efektin gerçek süresi
- Savaş ve ödül kombinasyonlarının toplam seviyesi
- Sentez ve kayıt varyantları arasındaki fark

```js
const toDB = value =>
  20 * Math.log10(Math.max(value, 1e-8));
```

Her efekt için en az 10–20 rastgele üretimin ölçülmesi iyi bir başlangıç olur.

## 5.5. Kompresör

Mevcut değerler:

```js
threshold = -14
knee = 10
ratio = 4
attack = 0.004
release = 0.2
```

İlk deneme için daha yumuşak bir ayar öneriyorum.

```js
comp.threshold.value = -12;
comp.knee.value = 8;
comp.ratio.value = 3;
comp.attack.value = 0.008;
comp.release.value = 0.16;
```

- Normal kullanımda kompresör çok az çalışmalı.
- Büyük savaş ve ödül birleşimlerinde yaklaşık 2–4 dB azaltma hedeflenebilir.
- Master çıkışında en az 2 dB tepe payı bırakılmalı.
- `DynamicsCompressorNode` kesin tepe sınırlayıcısı olarak kabul edilmemeli.

Mevcut `master` kullanıcı ses seviyesi kompresörden önce bulunuyor. Kullanıcı ses seviyesini değiştirdiğinde kompresyon davranışı da değişiyor. Ses seviyesi düğümünü kompresörden sonraya taşımayı öneriyorum.

---

# 6. Rastgele çeşitleme sistemi

Bütün efektlerde aynı rastgelelik miktarını kullanma.

| Ses türü | Perde | Seviye | Süre |
|---|---:|---:|---:|
| UI | ±%5–7 | ±1.5 dB | ±%8 |
| Ahşap | ±%7 | ±2 dB | ±%10 |
| Deri vurmalı | ±%4 | ±1.5 dB | ±%6 |
| Metal | ±%6 | ±1.5 dB | ±%12 |
| Ud | ±7 cent | ±1 dB | ±%8 |
| Ney | ±5 cent | ±1 dB | ±%6 |
| Boru kaydı | ±%1 | ±0.7 dB | Playback rate ile |
| Ödül melodisi | ±5 cent | ±0.8 dB | ±%3 |

Yardımcı fonksiyonlar:

```js
const cents = c => Math.pow(2, c / 1200);

const humanPitch = (freq, amount = 7) =>
  freq * cents(rnd(-amount, amount));

const humanGain = (gain, amount = 1.5) =>
  gain * db(rnd(-amount, amount));

const humanTime = (t, ms = 10) =>
  t + rnd(-ms, ms) / 1000;
```

Ek olarak son kullanılan varyantı hatırlayan bir sistem kurulabilir.

Örneğin `click` için üç temel ahşap karakteri:

- A — 460 Hz, kısa ve kuru
- B — 490 Hz, biraz daha gövdeli
- C — 525 Hz, hafif daha ince

Aynı varyant üst üste iki kez seçilmesin.

---

# 7. Yeni ses dosyası gerekli mi?

**İlk aşamada hayır.**

Mevcut dört CC0 boru kaydını korurdum. Diğer bütün tarifler Web Audio ile üretilebilir.

Dinleme testlerinden sonra sentez yetersiz kalırsa yalnızca şu kayıtları değerlendirirdim:

| Kayıt | Süre | Hedef boyut |
|---|---:|---:|
| Gerçek ud mızrabı | 0.5 sn | 8–15 KB |
| Gerçek ney nefesi | 1.2 sn | 12–22 KB |
| Ağır deri davul | 0.8 sn | 10–20 KB |
| Kumaş dalgalanması | 0.5 sn | 6–15 KB |

- Mono AAC-LC / M4A
- 64–96 kbps başlangıç denemesi
- Dosya başına 40 KB altında
- Yalnızca doğrulanmış CC0
- Dosyada hazır yankı bulunmamalı
- Her kayıt için kaynak ve lisans bilgisi saklanmalı

Önceliğim gerçek ud teli olurdu. Çok sayıda farklı oyun olayında perdelenerek kullanılabilir.

---

# 8. Uygulama öncelik sırası

## P0 — Önce ses yorgunluğunu gider

En yüksek faydayı sağlayacak değişiklikler.

- [ ] `click()` tamamen yeniden tasarlansın.
- [ ] `click` -34 dBFS hedeflensin.
- [ ] `panelOpen`, `panelClose`, `tab`, `select` eklensin.
- [ ] Özel sesli düğmelerden genel `click` kaldırılsın.
- [ ] `MIN_GAP` genişletilsin.
- [ ] `coin()`, `clang()`, `latch()` tizleri azaltılsın.
- [ ] `renderTest()` gerçek ses grafiğiyle eşitlensin.
- [ ] `loadFile()` yükleme durumu düzeltılsin.

## P1 — Oyunun ses kimliğini oluştur

- [ ] `wood()`
- [ ] `oud()`
- [ ] `kudum()`
- [ ] `kos()`
- [ ] `bronze()`
- [ ] `def()`
- [ ] `ney()`
- [ ] `levelup()` yeni motif
- [ ] `built()` yeni motif
- [ ] `drums()` eğitim varyantı
- [ ] `heal()` ayrı iyileştirme sesi
- [ ] `coins()` ve `spend()` ayrımı

## P2 — Ödül ve eşya tatminini yükselt

- [ ] `reveal1`
- [ ] `reveal2`
- [ ] `reveal3`
- [ ] `celebrate`
- [ ] `chestRise` dinamik kontrolü
- [ ] `chestBoom` mobil harmonikleri
- [ ] Sandık animasyonu ile ses senkronizasyonu
- [ ] Toplu kart açılışlarında ses birleştirme

## P3 — Stratejik okunabilirlik

- [ ] `notify`
- [ ] `speed`
- [ ] `reinforce`
- [ ] `moveReady`
- [ ] `siege`
- [ ] `holy`
- [ ] `threat` öncelik sistemi
- [ ] Yapay zekâ savaşlarının ses filtrelemesi

## P4 — Profesyonel karışım ve optimizasyon

- [ ] UI, World, Battle, Reward, Alert kanalları
- [ ] Grup bazlı ducking
- [ ] Olay bazlı ses öncelikleri
- [ ] Aktif ses sayısı sınırı
- [ ] Yankı dönüşü highpass filtresi
- [ ] iOS Safari yeniden etkinleştirme kontrolü
- [ ] Telefon hoparlörü, kulaklık ve mono dinleme testleri
- [ ] En az 30 dakikalık kesintisiz oynanış testi

---

# 9. Son tasarım kararı

Bu oyun için üç sesin özellikle hatırlanabilir olmasını isterdim.

1. **`select` — Harita üzerinde hareket eden küçük ahşap minyatür.**
2. **`reveal3` — Ud, bronz ve nefesle açılan değerli eşya.**
3. **`holy` — Taş mekânda yavaşça kaybolan kutsal şehir motifi.**

Bunlar oyunun işitsel imzasını oluşturabilir.

Geri kalan sesler bu kimliği desteklemeli. Oyuncu arayüzü kullanırken ahşap ve parşömeni, ordusunu yönetirken deri ve boruyu, değerli bir şey kazandığında ud ve bronzu duymalı.

**Başarı ölçütüm, oyuncunun 45 dakika oynadıktan sonra hâlâ sesi açık tutmak istemesi olurdu.**