### 1. Stil Sayfalarının Puanlaması (10 Üzerinden)

#### [stil_astra.png](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/ornek/astra/stil_astra.png) (ChatGPT Astra 6.3)
* **3D Hacim — 9/10:** Küre referansından zırh plakalarına, taş derzlerinden firuze çini parlamasına (*specular*) kadar malzeme ayrımı, ortam kapatması (*ambient occlusion*) ve kütle hissi güçlü; gerçek bir 3B/PBR ön-render kalitesinde.
* **İsteme Uyum (Kamera, Işık, Gölge, Yasaklar) — 7/10:** Sol üst ışık, sağ alt gölge, kontursuzluk, birimlerde taban olmaması ve komutanın sağ alta bakması tam uyumlu. En büyük kopukluk kamerada: üst sıradaki hex karolar ~55°–60° dikeyliğe yakınken binalar ~30°–35° izometrik (sol şehirde hafif perspektif kaçışı da var), askerler ise ~15°–20° göz hizasına yakın açıda üretilmiş.
* **Tarihî Doğruluk (1190 Selçuklu) — 6/10:** Yivli firuze *kümbet* külahı, sivri kemerli *taçkapı*, kesme taş surlar, Türkmen *otağı*, burunluklu konik *tolga*, *zincir peçe* ve *cevşen/lamellar* zırh dönem ruhunu yakalıyor. Ancak üretim kampındaki **raylı maden vagonu**, şehir içi **kırma kiremit çatılar**, Haçlı/Norman tipi orta kale ve komutandaki **Batılı şövalye pelerini** (yay/sadak ve eğri kılıç eksikliğiyle birlikte) dönem dışıdır.
* **Mobilde Küçük Boyutta Okunabilirlik — 6/10:** Güçlü ışık-gölge kontrastı ve firuze/yeşil vurgu alanları ana kütleleri öne çıkarıyor; ancak taş dokusu, çakıllar, çim tutamları ve zırh işlemelerindeki yüksek frekanslı mikro-detaylar küçük ekranda gürültü yaratmaya yatkın.
* **Oyun İçine Aktarılabilirlik — 7/10:** Kontursuz PBR malzeme dili Unity/Unreal 3B veya 2.5B üretim hattına doğrudan uygun. Ancak satırlar arası kamera açısı uyumsuzluğu, bina altlarındaki yuvarlak çim/toprak "adacık" etekleri ve mancınığın çalışamaz mekaniği doğrudan aktarımı engelliyor.

#### [stil_gemini.jpg](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/ornek/gemini/stil_gemini.jpg) (Nano Banana 3)
* **3D Hacim — 5/10:** 3B kütle yerine koyu dış çizgilerin içini dolduran düz 2B suluboya/illüstrasyon dokusuna sahip; taş, metal, kumaş ve sırlı çini aynı mat yüzey tepkisini veriyor.
* **İsteme Uyum (Kamera, Işık, Gölge, Yasaklar) — 3/10:** İstemdeki temel yasak ve yön kurallarının çoğunu ihlal ediyor: ışık küresi dahil her nesnede **belirgin koyu kontur** var, tüm hex karolar **kalın masa oyunu tablası** şeklinde, zemin ~30° basık izometrik açıda, **komutan sağ alta değil sol alta bakıyor** ve mancınık/bina gölgeleri sağ alta değil sağa-sağ üste kaçıyor.
* **Tarihî Doğruluk (1190 Selçuklu) — 6/10:** Şehir içi yapıların düz damlı olması ve atlı komutandaki sadak/yay kılıfı detayı olumlu; firuze kümbet, konik miğfer ve otağ doğru. Buna karşılık üretim alanında yine sanayi tipi maden vagonu var, orta kale tamamen Batı Avrupa *donjon* tipinde, komutanda şövalye pelerini bulunuyor ve sancaklar armasız.
* **Mobilde Küçük Boyutta Okunabilirlik — 7/10:** Yüzey dokularının sade ve düşük frekanslı olması pikselleşmeyi azaltıyor; ancak ince kontur çizgileri çok küçük boyutta çamurlaşma, düşük ışık-gölge kontrastı ise harita genelinde soluklaşma riski taşıyor.
* **Oyun İçine Aktarılabilirlik — 5/10:** Paralel ortografik tutarlılığı kendi içinde daha dengeli olsa da kalın kutu oyunu tabanları kesintisiz harita dizilimini bozar, 2B kontur dili ise 3B animasyonlu birimler ve yakınlaştırma (*zoom*) kademeleriyle zor ölçeklenir.

---

### 2. Ana Referans Kararı

* **Net Karar:** Ana referans **[stil_astra.png](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/ornek/astra/stil_astra.png)** olmalıdır.
* **Gerekçe:** Kontursuz PBR 3B hacim dili, doğru ışık-gölge yönü, masa oyunu tablasından kaçınması ve komutan yönüyle hedef sanat vizyonunun temelini doğru kuruyor; üzerindeki kamera ve tarihî/mekanik hatalar üretimde düzeltilebilir kusurlarken, [stil_gemini.jpg](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/ornek/gemini/stil_gemini.jpg) temel sanat yasaklarını (kontur, kalın taban, 2B boyama, ters yön) baştan ihlal etmektedir.

---

### 3. Seçilen Sayfada ([stil_astra.png](file:///Users/hasanguler/Desktop/Mobile%20Game/design/gorsel3d/ornek/astra/stil_astra.png)) Düzeltilmesi Gereken Somut Kusurlar

1. **Kamera Eğiminin (Pitch) Tekilleştirilmesi:** Hex karolar (~60°), binalar (~30°–35°) ve birimler (~15°–20°) arasındaki açı kopukluğu giderilmeli; tüm 3B nesneler kaçışsız tam ortografik kamerada **ufuktan 60°** açıya (çatı, avlu, miğfer ve omuz üst yüzeyleri daha görünür olacak şekilde), zemin ise sıfır kalınlıklı **tam tepeden düz hex** ızgarasına çekilmelidir.
2. **Raylı Maden Vagonunun Kaldırılması:** Sağ ortadaki üretim kampında fırının önünde duran **demir raylı ve traversli maden vagonu** ağır anakronizmdir; yerine küfe/deri çuval yığınları, ahşap el arabası veya katır/öküz arabası konulmalıdır.
3. **Avrupa Çatıları ve Haçlı Kalesi Tipolojisinin Selçuklulaştırılması:** Sol şehir içindeki **kırmızı kiremitli kırma çatılar** düz taş/toprak dam ve tonozlarla değiştirilmeli; ortadaki ahşap çatılı Norman/Haçlı kalesi Selçuklu kesme taş burçları, sivri kemerli/mukarnaslı kapı ve taş rozetlerle yeniden tasarlanmalı; sol taçkapıdaki aşırı yoğun tam cephe çini kaplama azaltılarak 1190 Anadolu Selçuklu taş oyma işçiliği öne çıkarılmalıdır.
4. **Komutan Donanımının 1190 Selçuklu Süvarisine Uyarlanması:** Atlı komutandaki Batılı şövalye **pelerini** kaldırılmalı; yerine *tiraz* bantlı kaftan, belde **yay ve sadak (tirkeş)**, hafif eğri **Türk kılıcı** ve komutanı sıradan süvariden ayıran **tuğ** veya Selçuklu sancağı eklenmelidir.
5. **Mancınığın Hatalı Mekaniğinin Düzeltilmesi:** Alt ortadaki mancınıkta fırlatma kolunu taşıyan yatay ana mil (aks) yok, karşı ağırlık sandığı çerçevenin dışından boşlukta sarkıyor ve alt vinç kolla bağlantısız. Animasyona uygun olması için iki A-ayak arasına oturan ana mil, kol kuyruğuna mafsallı sandık ve çalışan sapan-vinç düzeneği kurulmalıdır.
6. **Bina Altı "Adacık" Eteklerinin ve Mikro-Doku Gürültüsünün Temizlenmesi:** Binaların çevresindeki dairesel çim/kaya taban etekleri farklı arazi karolarına (çöl, kıyı, kar) oturabilmesi için kaldırılmalı (hex örneklerindeki ince kesit gölgesi de sıfırlanmalı); küçük ekranda titreşim yaratacak ince taş derzi, çakıl ve zırh oyması detayları daha iri ve temiz yüzey gruplarına sadeleştirilmelidir.

---

### 4. Hex Haritada (812×375 Telefon) Görünüm Riskleri

* **Dikey Alan Darlığı ve Üst Karo Kapanması (Oklüzyon):** Yatay `812×375` ekranda üst/alt HUD barları düşüldüğünde haritaya yalnızca **~240–265 pt** dikey alan kalır (karo başına ~40–55 pt). Düz tepeden hex üzerine 60° eğimli yüksek yapılar (yivli kümbet, kale burçları, dağ zirvesi, mızraklar) oturduğunda kuzeydeki komşu karonun alt %25–40'ını kapatarak dokunma alanlarını (*hit-box*) ve birim okumayı zorlaştırır.
* **Bej Üzerine Bej / Yeşil Üzerine Yeşil Kamuflaj Riski:** Kesme taş binaların sıcak kumtaşı rengi bozkır/çöl karolarıyla yakın parlaklıkta olduğu için firuze kubbesi olmayan yapılar (orta kale, üretim kampı) ~50 pt boyutta zeminde erir; benzer şekilde koyu yeşil sancak ve pelerinler çayır ile orman karoları üzerinde kaybolur.
* **Harita Kaydırmada Piksel Titremesi (*Aliasing / Shimmering*):** Astra stilindeki ince taş derzleri, çim dokuları, kaya çatlakları ve altın zırh işlemeleri 812×375 çözünürlükte alt-piksel boyutuna düşeceğinden kamera kaydırılırken (*pan/zoom*) göz yoran parlama ve kumlanma üretir.
* **Minyatür Birim Ölçeğinde Sınıf ve Takım Rengi Okunaksızlığı:** Bu ekran yüksekliğinde askerler yalnızca **~24–38 pt** boyunda görünecektir; bu ölçekte süvari ve piyade zırh detaylarıyla değil yalnızca silüet ve sancak/kalkan rengiyle ayrışır. Mevcut tasarımda takım rengi (*team color*) taşıyacak geniş, sade yüzey alanı yetersizdir ve firuze bina kubbeleriyle rakip oyuncu renklerinin (mavi/yeşil) karışma riski vardır.
* **Sert Altıgen Kenar Kesikleri (Karo Dikişi / *Tiling Seam*):** Kıyı karosundaki uçurumun ve dağ/orman tabanlarının altıgen sınırında bıçak gibi kesilmesi, çoklu harita diziliminde yapay bir "yapıştırma karo" ızgarası oluşturur; kenar geçiş maskeleri (*biome blending*) olmadan harita bütünlüğü bozulur.
* **Sağ Alt Gölgelerin Komşu Karoyu Karartması:** Belirgin sağ-alt düşen gölgeler sıkışık hex ızgarasında güneydoğudaki komşu karonun üzerine binerek o karodaki arazi türünü, kaynak ikonunu veya birimin can/seviye barını gölgeleyip görsel kalabalık yaratır.
