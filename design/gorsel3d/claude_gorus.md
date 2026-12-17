# Claude'un görüşü (Tur 1)

## Eleştiri
- **Harita:**
  - Her altıgende seviye rozeti var. Arazi resminin üstüne çok fazla sayı biniyor ve göz neye bakacağını bilemiyor.
  - Boş arazi dokuları birbirine çok benziyor; ova, bozkır ve çöl uzaktan aynı sarı-yeşil yamaya dönüşüyor.
- **Yerleşimler:**
  - Yerleşim resimleri altıgene "yapıştırılmış" duruyor. Gölgeleri ve zemine oturuşları yok, ölçekleri birbirini tutmuyor (köy ile kale aynı boyda).
  - Dağ dokusundaki karlı tepeler sahnedeki en parlak öğe olmuş; şehirlerden daha çok dikkat çekiyor.
- **Birimler:**
  - Yürüyen ordu çok küçük. Ordunun kimin olduğunu bayrak değil, etiket anlatıyor.
  - Savaş haritada hiç görünmüyor. Oyunun en heyecanlı anı yalnızca bir raporda yaşanıyor.
- **Arayüz:** Ahşap/parşömen paneller tutarlı. Ama küçük metinler ve ikonlar 812×375'te sıkışık; birim ikonları düz ve renksiz.

## Teknik öneri
- **Kamera açısı:** Harita zemini tepeden kalsın, hex ızgara böylece okunur. Üstündeki her nesne ise **3/4 açıdan (~35° eğim) önceden render edilmiş "diorama" sprite** olsun. Bu nesneler şehir, kale, köy, ağaç kümeleri, ordu, mancınık ve bayrak. Hepsi aynı ışık yönünü (sol üstten, 45°) ve zemine yumuşak gölgeyi taşısın.
- **Zemin:** Arazi dokusuna hafif kabartma gölgesi (hillshade) eklensin. Altıgen kenarlarına da 2–3 px'lik iç gölge verilsin. Altıgenler böylece "taş karo" gibi hafif yükselmiş görünür.
- **Motor:** three.js katmanı **kullanmayalım**. 25 bin altıgen ve mobil bellek için riskli, üstelik çizim döngüsünü ikiye böler. Sahte 3D, Phaser'da bedavaya yakın.
- **Normal map ile ışık (Light2D):** Yalnızca küçük sahnelerde değerli: şehir ekranı ve sandık açma. Haritada gereksiz.

## Tek üretim mantığı
Önce bir **stil bilgisi sayfası (style sheet)** üretilecek. Bu tek görselde aynı ışık, kamera ve palette 6–8 örnek nesne olacak. Sonraki tüm üretimler bu sayfayı referans alacak.

Animasyonlar da **aynı görüntü modeliyle, tek görselde ızgara hâlinde** üretilecek. Örneğin 8 karelik yürüyüş tek bir 4×2 ızgarada çizilecek. Böylece kareler aynı stilde kalır. Ardından kareler hücre hücre kesilecek; bunu daha önce `cellslice` ile yaptık.

Video modeli (Veo) yalnızca sinematik anlar için düşünülmeli: açılış, zafer ekranı. Videodan kare çıkarmak arka planı temizleyemediği için sprite işinde güvenilmez.

Toz, ateş, duman ve kıvılcım parçacık efekti olarak Phaser'da yapılsın. Böylece hem hafif olur hem her çözünürlükte keskin kalır.

## Öncelikli animasyonlar
1. Haritada savaş çarpışması: 1–1,5 sn, iki ordu sprite'ı, toz ve kıvılcım.
2. Kuşatma: mancınık atışı ve sur hasarı.
3. Yürüyüş: 8 kare.
4. Fetih ve bayrak dikme.
5. Sandık açma.
6. Bina yükseltme.
7. Ortam animasyonları: su parıltısı, duman.

## Örnek paketi
1. Stil sayfası.
2. Üç arazi altıgeni: ova, orman, dağ.
3. Bir şehir, üç seviyede.
4. Bir ordu sprite'ının yürüyüş kareleri.
5. Bir savaş anı mockup'ı.
6. Bunların hepsinin harita üstünde birleşik bir mockup ekranı.
