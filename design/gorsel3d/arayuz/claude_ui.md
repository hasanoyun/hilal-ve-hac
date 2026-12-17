# Claude — arayüz değerlendirmesi

## Ekran puanları ve en büyük sorunlar

| Ekran | Puan | En büyük sorunlar |
|---|---:|---|
| Harita + HUD | 5 | Minimap ekran yüksekliğinin ~%45'ini kaplıyor. Üst çubukta 9 öğe var; 5 kaynağın hepsi kırmızı "dolu" yazınca uyarı anlamını yitiriyor. Sağ menü ~75 px genişliğinde, etiketleri 9 px büyük harf. |
| Şehir paneli | 5 | Panel haritayı tamamen kapatıyor. Üretim kartları ve depo çubukları ilk ekranı dolduruyor, asıl iş (bina yükseltme) aşağıda kalıyor. Sekmeler ~60 px yer tutuyor. |
| Komutanlar | 4 | Başta 4 satırlık açıklama paragrafı var. Komutan kartları küçük ve portreler 40 px. Görsel hiyerarşi zayıf. |
| Görevler | 6 | Okunaklı ve ödül düğmesi net. Ödüller tek satıra sıkışmış. |
| Zafer | 6 | İlerleme çubukları iyi. Kutsal şehirler metin olarak listelenmiş, harita veya ikon yok. |
| Cephanelik (boş) | 3 | Boş durumda yalnız düz metin var; görsel ya da "sandık aç" yönlendirmesi yok. |
| Hazine | 6 | Sandık ızgarası iyi. Kaynak paketleri birbirine çok benziyor ve fiyat hiyerarşisi zayıf. |
| Altıgen kartı | 7 | Bilgi yoğun ama düzenli. Pasif durum ("komşu değil") buton gibi görünüyor. |
| Savaş raporu | 3 | Sadece sayı tablosu; kazanma ya da kaybetme duygusu yok. |

## Önerilen sistem
- **Panel tipi:**
  - Haritayla ilgili her şey (altıgen, ordu, şehir) **sağdan açılan çekmece** olsun. Ekranın %55–60'ını kaplasın, harita solda görünür kalsın.
  - Yoğun ekranlar (hazine, komutan profili) tam modal kalsın, ama üst başlık 40 px'e insin.
- **Renk:**
  - Koyu ceviz zemin `#241A12`, kart `#33261A`, metin `#F2E8D2`, ikincil metin `#C4B596`.
  - Altın vurgu `#D9A441`.
  - Selçuklu turkuazı `#1F9A9A` ve zümrüdü `#1E7A5A` olumlu eylem için, kızıl `#B53A2C` tehlike için.
  - Gri metin kahve zeminde düşük kontrastlı; ikincil metin bir ton açılmalı.
- **Yazı:** Başlıklar Cinzel 18–20, gövde Inter 14, etiketler en az 12 ve büyük harf kullanılmamalı.
- **Kaynak çubuğu:** "dolu" yazısı yerine kaynak ikonunun etrafında doluluk halkası olsun. Yalnız dolu olan hafif nabız atsın.
- **Sağ menü:** 56 px'e insin, ikonlar 34 px, etiket 10 px küçük harf. Minimap varsayılan kapalı olsun, 110 px açılsın.
- **Açıklama metinleri:** paragraflar başlıktaki "ⓘ" düğmesine taşınsın.
- **Savaş raporu:**
  - İki taraf yan yana gösterilsin, komutan portreleriyle.
  - Kayıplar çubuk olarak gösterilsin.
  - Büyük "Zafer / Bozgun" bandı olsun.
  - Ganimet ikonlarla gösterilsin.

## Öncelik
1. Çekmece paneller (orta zorluk).
2. Üst çubuk ve kaynak halkası (düşük).
3. Sağ menü ve minimap sadeleşmesi (düşük).
4. Savaş raporu yeniden tasarımı (orta).
5. Boş durumlar ve "ⓘ" yardım (düşük).
