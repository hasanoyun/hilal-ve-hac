# Tur 2: ortak karar

Aynı klasörde üç danışmanın Tur 1 cevapları var. Hepsini oku:
- `astra_cevap.md` (ChatGPT Astra 6.3)
- `gemini_cevap.md` (Gemini 4 Carbon)
- `claude_gorus.md` (Claude)

Ekran görüntüleri `ref/` klasöründe.

## Üçünün hemfikir olduğu noktalar
- Önceden render edilmiş 3D görünümlü (2.5D) sprite'lar kullanılacak.
- three.js kullanılmayacak. Light2D yalnız küçük sahnelerde olacak.
- Arazi chunk dokusuna kabartma ve gölge işlenecek.
- Işık sol üstten, gölge sağ alta.
- Kontur yok, zemine temas gölgesi var.
- Arazi daha soluk, etkileşimli nesneler daha doygun.
- Seviye rozetleri uzak zoom'da gizlenecek (LOD).
- Animasyonlar: yürüyüş, savaş, kuşatma ve fetih P0/P1; sandık ve bina P1/P2; ortam P2/P3.
- Önce yalnız Selçuklu bölgesi yapılacak, onaylanınca diğer devletlere geçilecek.

## Ayrılık noktaları
1. **Kamera:**
   - Astra: ortografik, ufuktan 60°.
   - Gemini: 48°.
   - Claude: zemin tepeden kalsın, yalnız nesneler ~35° eğimden render edilsin.

   Oyunun hex ızgarası düz zemin dokusu olarak kalacak (tıklama geometrisi değişmeyecek). Zemin tepeden görünürken nesneleri eğik çizmek tutarlı mı?
2. **Üretim hattı gerçeği:**
   - Bilgisayarda Blender, ComfyUI, Meshy ve Tripo yok. 3D modelci de yok.
   - Elimizde olanlar: Gemini görüntü üretimi (Nano Banana 3), ChatGPT görüntü üretimi, Google Flow/Veo video (kredi 13 Ocak'a kadar bitti) ve Phaser parçacık/tween.
   - Blender'ı sonra kurmak mümkün ama bugün örnekler yalnız YZ görüntü üretimiyle hazırlanacak.

   Bu kısıtla tutarlı 3D görünüm ve animasyon kareleri nasıl elde edilir? Örnek yöntemler:
   - Referans görsel kilidi.
   - Tek görselde kare ızgarası.
   - Aynı tohum ve istem şablonu.
   - Parçalı (cut-out) animasyon.
3. **Birim atlası:** Gemini cephe başına 2 atlas ve devlet rengini tint/maske ile vermeyi öneriyor. Katılıyor musun?

## İstenen
- Her ayrılık noktasında **tek, net kararını** yaz, gerekçesini 1–2 cümleyle ver.
- **Onay paketi:** Kesinleşmiş 5 örneği listele: içerik, boyut, kare sayısı.
- **Stil sayfası istemi:** Stil sayfası (style sheet) için **görüntü üretim istemini İngilizce yaz.** İstem tek görselde şunları içersin:
  - Arazi hex'leri.
  - Konya başkenti.
  - Bir kale.
  - Bir kaynak yerleşimi.
  - Atlı Selçuklu komutanı ve piyade.
  - Mancınık.
  - Işık ve palet örnekleri.

  Arka plan, kamera açısı, ışık, malzeme, 1190 dönem detayları ve "yapılmayacaklar" listesini de ekle. Bu istem birebir kullanılacak.
- **Yürüyüş kareleri istemi:** Atlı komutanın 8 karelik yürüyüş döngüsü için ayrıca bir istem yaz. Tek görselde 4×2 ızgara, şeffaf ya da düz arka plan olsun. Kareler arası tutarlılık için ne yazılmalı?

Türkçe yaz; istemler İngilizce olsun. En fazla ~800 kelime. Dosya yazma.
