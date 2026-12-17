# Hilal ve Haç — 1190 | Sanat yönetimi önerisi

**Ana önerim, mevcut tarihî minyatür estetiğini koruyarak oyunu önceden render edilmiş 3D görünümlü, 2.5D bir strateji oyununa dönüştürmek.** Gerçek zamanlı 3D motor kullanmadan ciddi bir kalite artışı elde edilebilir.

## 1. Mevcut görsellerin eleştirisi

Puanlar mobil strateji oyunlarındaki hedef görsel kaliteye göredir.

| Alan | Puan | En büyük iki sorun |
|---|---|---|
| Harita ve arazi | 5/10 | Dokular çok gürültülü. Komşu hex'ler arasında doğal geçiş ve yükseklik hissi zayıf. |
| Şehir ve yerleşimler | 6/10 | Binalar zemine oturmuyor. Perspektif ve boyutlar tutarsız. |
| Birimler ve yürüyüş | 4/10 | Kareler arasındaki hareket çok az. Ordu, harita üzerinde küçük ve silik kalıyor. |
| Arayüz panelleri | 5/10 | Kahverengi tonlar birbirine karışıyor. Yazılar küçük ve görsel hiyerarşi zayıf. |
| İkonlar ve portreler | 7/10 | Çizgi kalınlıkları değişiyor. Küçültüldüğünde işlemeler okunurluğunu kaybediyor. |

**En güçlü varlıklar:** Altın sandık, başkent ve komutan portresi. Bunların Selçuklu süsleme dili yeni sanat yönünün temelini oluşturmalı.

**En büyük problem:** Tek tek güzel görünen varlıklar, haritada birleştiğinde aynı dünyanın parçaları gibi görünmüyor.

## 2. Hangi 3D tekniği kullanılmalı?

| Teknik | Karar | Gerekçe |
|---|---|---|
| Önceden render edilmiş 3D sprite | ⭐ Ana yöntem | Yüksek kalite, düşük çalışma maliyeti |
| Normal map / Light2D | Sınırlı kullanım | Sandık, portre ve özel efektlerde denenebilir |
| Hex kabartması ve gölge | ⭐ Kesinlikle | Haritaya derinlik kazandırır |
| three.js katmanı | Önermiyorum | Mobil performans ve entegrasyon riski |
| Katmanlı 2.5D çizim | ⭐ Kesinlikle | Mevcut chunk sistemine uygun |

### Kamera

- Ortografik, **ufuktan 60° yukarıda**, yani tam tepeden 30° eğimli kamera.
- Binalarda ve birliklerde 3/4 görünüm.
- Mevcut hex koordinatları ve tıklama geometrisi korunmalı.
- Gerçek izometrik açı kullanılmamalı. Dikey sıkışma, yoğun haritada okunabilirliği azaltır.

### Harita katmanları

1. Kesintisiz temel arazi dokusu.
2. Yumuşak yükselti ve arazi gölgeleri.
3. Ağaç, kaya, dağ ve yerleşim sprite'ları.
4. Devlet sınırları ve seçim efektleri.
5. Hareketli ordular, bayraklar ve atmosfer.
6. Yazılar ve seviye göstergeleri.

İlk üç katmanın durağan bölümleri chunk dokularına işlenebilir. Yüksek nesnelerin örtüşmesi için gerektiğinde ayrı derinlik sıralaması yapılmalı.

Her hex'i yükseltilmiş masa oyunu taşı gibi çizmekten kaçınılmalı. Kabartma doğal araziye uygulanmalı.

## 3. Görsel ve animasyon için tek üretim hattı

### Stil rehberi

| Özellik | Standart |
|---|---|
| Sanat tarzı | Stilize 3D, boyanmış minyatür diorama |
| Işık | Sol üstten, 45° yükseklik |
| Gölge | Sağ alta, yumuşak, %25–35 opaklık |
| Malzeme | Mat taş, eskitilmiş ahşap, saten metal, dokulu kumaş |
| Kontur | İnce koyu kahverengi, sert siyah çizgisiz |
| Renk | Toprak tonları, zümrüt, lacivert, sıcak altın |
| Kamera | Sabit ortografik 60° |
| Ölçek | Başkent 1,4 hex, kale 1 hex, ordu 0,8 hex genişliğinde |

Arazi renkleri biraz soluk, etkileşimli nesneler daha doygun olmalı.

### Yapay zekâ ile üretim

- Önce onaylanmış bir **ana stil referans sayfası** oluşturulmalı.
- Tüm üretimlerde aynı referanslar, kamera, ışık, malzeme ve renk tanımları kullanılmalı.
- Her devlet için renk, arma, mimari ve kıyafet referansları sabitlenmeli.
- Seviye değişimleri mevcut görsel üzerinden türetilmeli.
- Her animasyon karesi bağımsız üretilmemeli. Karakterin yüzü, kıyafeti ve oranları değişebilir.

### Animasyon üretimi

**En kaliteli hat:** AI konsept → Blender 3D model → iskelet animasyonu → sabit kameradan render → şeffaf sprite atlası → Phaser.

Blender yalnızca üretim aşamasında kullanılır. Oyuna 3D motor eklenmez.

**Daha ekonomik hat:** AI ana görsel → katmanlara ayırma → 2D iskelet animasyonu → sprite sheet.

AI video → kare çıkarma yöntemi duman, su ve büyülü efektlerde kullanılabilir. Ana karakterlerde tutarlılık riski yüksektir.

Tüm karelerde sabit ayak noktası, ölçek ve kamera korunmalı.

## 4. Animasyon öncelikleri

| Öncelik | Animasyon | Süre | Kare | Teknik |
|---|---|---:|---:|---|
| P0 | Atlı yürüyüş | 0,8 sn | 12 | Döngüsel sprite |
| P0 | Piyade yürüyüş | 1 sn | 12 | Döngüsel sprite |
| P0 | Savaş çarpışması | 1,5 sn | 18 | Sprite + toz + kıvılcım |
| P0 | Kuşatma ve sur efekti | 2,4 sn | 24 | Katmanlı sprite + parçacık |
| P0 | Fetih | 1,2 sn | 12 | Bayrak + sınır renk geçişi |
| P1 | Bina yükseltme | 1,5 sn | 16 | Toz + model değişimi |
| P1 | Sandık açma | 1,8 sn | 24 | Ön render + ışık |
| P1 | Seviye atlama | 0,9 sn | 12 | Altın parçacık + tween |
| P2 | Bayrak | 1,2 sn | 8 | Döngüsel sprite |
| P2 | Su | 3 sn | 12 | Doku animasyonu |
| P2 | Baca dumanı | 2,5 sn | 10 | Parçacık sistemi |

Kare sayıları kaynak animasyon içindir. Oyun ekranı daha yüksek FPS ile çalışabilir.

### Savaşın ekranda gösterimi

- **0–0,3 sn** — Orduların karşılaşması.
- **0,3–1,1 sn** — Çarpışma, toz, birlik hareketleri ve hafif ekran sarsıntısı.
- **1,1–1,5 sn** — Kaybeden ordunun geri çekilmesi.
- **1,5–2,7 sn** — Fetih gerçekleşmişse bayrak ve sınır değişimi.
- Ardından savaş raporu.

Animasyonlar atlanabilir olmalı ve mevcut savaş hesaplamasını değiştirmemeli.

## 5. İlk onay paketi

Tüm varlıkları yenilemeden önce şu altı örneği hazırlatırdım.

| Örnek | Üretim boyutu | Sunum |
|---|---|---|
| Ova, orman, dağ, bozkır | 256×256 / parça | Birleşik 7×7 hex harita |
| Selçuklu başkenti | 512×512 | Mevcut ve yeni yan yana |
| Kaynak yerleşimi | 256×256 | 15, 25, 50 seviye gelişimi |
| Atlı komutan ve piyade | 192×192 / kare | 12 karelik yürüyüş döngüleri |
| Savaş ve fetih | 384×384 / efekt | 3 saniyelik video |
| Altın sandık | 512×512 / kare | Açılış animasyonu |

**En önemli onay görseli**, bütün yeni varlıkların mevcut arayüzle birlikte gösterildiği 812×375 gerçek telefon ölçeğindeki harita olmalı. Normal ve yakın zoom ayrı sunulmalı.

## 6. Riskler ve çözümler

- **Performans:** 25.000 hex'e ayrı animasyon veya ışık uygulanmamalı. Yalnızca görünür nesneler canlandırılmalı.
- **Bellek:** 2048×2048 RGBA atlas yaklaşık 16 MiB tüketir. Atlasları ihtiyaç oldukça yükleyip boşaltın.
- **Okunabilirlik:** Uzak zoom'da seviye etiketlerini azaltın, küçük detayları gizleyin ve turkuaz sınırları inceltin.
- **Arayüz:** Panel metinlerini büyütün, arka plan dokusunu sadeleştirin, altın süslemeyi başlıklarda yoğunlaştırın.
- **Tarihî doğruluk:** 1190 için her devletin mimari, kıyafet ve arma referanslarını dönem kaynaklarıyla doğrulayın.
- **Tutarlılık:** 24 devletin üretimine geçmeden önce tek bir devletin bütün görsel dilini tamamlayın.

**Son kararım:** Önce Selçuklu bölgesini yeni sanat diliyle hazırlayın. Arazi, başkent, yürüyüş ve savaş aynı ekranda ikna edici görünüyorsa üretim standardını sabitleyip diğer 23 devlete genişletin.