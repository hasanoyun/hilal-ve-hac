# Hilal ve Haç — 3D görünüm ve animasyon: ortak karar (16 Aralık 2026)

Danışılanlar: ChatGPT **Astra 6.3** (`astra_cevap*.md`), **Gemini 4 Carbon** (`gemini_cevap*.md`), **Claude** (`claude_gorus.md`). Sorular `BRIEF.md` ve `BRIEF2.md` dosyalarında.

## Mevcut görsellerin puanı (Tur 1)

| Alan | Astra | Gemini | Ortak en büyük sorun |
|---|---:|---:|---|
| Harita ve arazi | 5 | 4 | Seviye rozetleri gürültü yapıyor. Doku düz, kıyı ve dağ kenarları testere gibi. |
| Şehir ve yerleşimler | 6 | 4 | "Çıkartma" etkisi: gölge yok, açı ve ölçek tutarsız. |
| Birimler ve yürüyüş | 4 | 3 | Birimler küçük, konturlu ve yan profilden çizilmiş; haritayla çatışıyor. Kare hareketi zayıf. |
| Arayüz | 5 | 5 | Web formu hissi veriyor, metin küçük. Savaş yalnızca bir sayı tablosu. |
| İkon ve portre | 7 | 4,5 | Üslup karışık. |

## Kararlar (üçü de aynı yönde)

1. **Teknik: önceden render edilmiş 3D görünümlü 2.5D sprite'lar.**
   - three.js yok.
   - Light2D (normal map) yalnızca sandık ve portre gibi küçük sahnelerde kullanılacak.
   - Arazi chunk dokusuna kabartma gölgesi ve kıyı kayası işlenecek.
2. **Kamera.**
   - Hex zemin ve tıklama geometrisi tam tepeden kalacak.
   - Zeminden yükselen her nesne (şehir, kale, dağ, orman kümesi, ordu, mancınık) **ufuktan 60° ortografik** açıyla çizilecek.
   - Astra 55° önerdi. Gemini'nin zemin uyumu gerekçesiyle 60° seçildi.
3. **Stil.**
   - Işık sol üstten (315°, yaklaşık 50°), sıcak renkte. Gölge sağ alta, soğuk renkte, %30 opak, elips biçiminde temas gölgesi.
   - Siyah kontur ve cel-shade yok.
   - Arazi yaklaşık %30–35 soluk, etkileşimli nesneler doygun.
   - Ölçek: başkent 1,4 hex › kale 1 hex › ordu 0,8 hex › kaynak 0,75 hex.
4. **Üretim hattı (Blender olmadan).**
   - Önce bir **ana stil sayfası** üretilip onaylanacak. Sonraki her üretime referans olarak eklenecek.
   - Yürüyüş ve vuruş animasyonları **tek görselde 4×2 ızgara** olarak üretilecek. Kareler `cellslice` ile kesilip taban hizasına oturtulacak.
   - Mancınık, sancak ve sandık kapağı gibi mekanik hareketler **parçalı (cut-out) katman + Phaser tween** ile yapılacak.
   - Toz, kıvılcım ve duman Phaser parçacığı olacak.
   - Video → kare yalnız tam ekran anlarda kullanılacak.
5. **Birim atlası.**
   - Hilal ve Haç için **2 ana atlas** olacak.
   - Devlet rengi beyaz üretilen sancak, kalkan ve kuşak maskesine `setTint()` ile verilecek.
6. **Okunabilirlik.** Seviye rozetleri uzak zoom'da gizlenecek (LOD). Sınır çizgisi incelecek.
7. **Kapsam.** Önce yalnız **Selçuklu bölgesi** yapılacak. Onaylanınca diğer 23 devlete geçilecek.
8. **Savaş haritada görünecek.**

   | Zaman | Olay |
   |---|---|
   | 0–0,3 sn | Karşılaşma |
   | 0,3–1,1 sn | Çarpışma, toz ve sarsıntı |
   | 1,1–1,5 sn | Geri çekilme |
   | 1,5–2,7 sn | Fetih |

   Ardından rapor açılır. Animasyon atlanabilir.

## Onay paketi (oyun sahibine uygulamadan önce sunulacak)

| # | Örnek | Kare |
|---|---|---|
| 1 | Ana stil sayfası, Gemini (Nano Banana 3) ve Astra yan yana | 1 |
| 2 | Arazi seti: bozkır, ova, orman, karlı dağ, kıyı | 5 durağan |
| 3 | Yerleşimler: Konya başkenti, kale (sağlam ve hasarlı), kaynak yerleşimi | durağan, sancak 6 kare |
| 4 | Atlı Selçuklu komutanı yürüyüşü | 8 kare, 10 FPS |
| 5 | Mancınık (parçalı) ve savaş/fetih anı | tween + parçacık |

Hepsi 812×375 telefon ölçeğinde, **eski/yeni** karşılaştırmalı tek bir sunum sayfasında gösterilecek.

## Sonuç (16 Aralık 2026)
- Stil sayfası iki modelle üretildi. Gemini hakem olarak puanladı. Ortalamalar: Astra 7,0, Nano Banana 3 5,2.
- **Ana referans Astra'nın stil sayfası.** v2 sürümü: `ornek/v2/stil_v2.png`. Gemini'nin işaret ettiği 6 kusur v2'de düzeltildi.
- Animasyon örnekleri aynı referansla 4×2 ızgara olarak üretildi:
  - Atlı komutan: 8 kare.
  - Piyade: 4 kare yürüyüş ve 4 kare saldırı.
  - Mancınık: parçalı. Kol eksen etrafında kodla dönüyor.
  - Sur: 3 hasar durumu.
- Sunum sayfası: `sunum.html`. Yerel adres: http://127.0.0.1:5173/design/gorsel3d/sunum.html
- Bilinen zayıflıklar:
  - Komutan karelerinde bacak fazları belirgin ama kamera 60°'den biraz yatık.
  - Piyade yürüyüşünde sol ve sağ adım farkı az.
  - Kuşatma sayfasının fonu tam #FF00FF değil; kodla temizleniyor.
