# Hilal ve Haç — 1190: görsel ve animasyon danışma özeti (Tur 1)

Sen deneyimli bir mobil strateji oyunu sanat yönetmeni ve teknik sanatçısın. Aşağıdaki oyunu inceleyip görselleri ve animasyonları **3D görünümlü, daha kaliteli** hâle getirmek için somut öneriler ver. Cevabı Türkçe, maddeler hâlinde ve somut yaz. Dosya yazma, komut çalıştırma; sadece cevabı yaz.

## Oyun
- 1190 yılında geçen, Avrupa + Kuzey Afrika + Orta Doğu haritasında 24 devletin toprak için yarıştığı **hex (altıgen) fetih stratejisi**. Hilal ve Haç cepheleri.
- **Mobil, yatay ekran** (önce 812×375 telefonda test), tarayıcıda çalışır: **Phaser 3 (WebGL), derleme adımı yok, ES modülleri**. Ağır 3D motor yok.
- Harita ~25.000 altıgen; arazi parçalar (chunk) hâlinde tek dokuya çiziliyor. Altıgen seviyeleri 1-3-5-15-25-50-200-300.
- Oyun döngüsü: kaynak üretimi, bina yükseltme, asker eğitimi, komutanlı ordular haritada yürür, bölge/şehir fetheder, kuşatma, sandık açma, komutan teçhizatı, Hükümdarlık Mührü, Kutsal Zafer.

## Şu anki görseller (ekli dosyalar)
`ref/` klasöründe ekran görüntüleri:
- `01_harita.png`: harita, normal yakınlık.
- `02_harita_yakin.png`: harita, yakın.
- `03_sehir.png`: başkent/binalar paneli.
- `04_komutan.png`: komutan profili.
- `05_yuruyen_ordu.png`: yürüyen ordu.
- `06_savas_raporu.png`: savaş raporu.

`ref/varliklar/` klasöründe tek tek varlıklar:
- Arazi altıgen dokuları: `*_n*.jpg` boş arazi, seviye arttıkça doğa yoğunluğu artar; `yatak_*` kaynak yatağı, seviyeye göre yerleşim.
- Birlik ikonları, komutan portresi, sandık, eşya ikonu, harita işaretleri (başkent, kale).
- Yürüyüş sprite şeridi `yuruyus_sprite_selcuklu.png`: 1024×128, 8 kare. Kare 0-3 komutanlı yürüyüş, 4-7 asker.

Bugünkü görseller ChatGPT görüntü üretimiyle yapıldı. Tarz yarı-boyalı, tepeden bakış, düz; ışık yönü ve ölçek tutarsız.

Animasyonlar bugün Phaser tween'leri:
- Seçili altıgen nabzı.
- Savaş patlaması halkası.
- Fetih bayrağı dikilmesi.
- Bayrak dalgalanması.
- 8 karelik yürüyüş sprite'ı.

Savaş ve kuşatma ekranda görünmüyor; yalnız rapor açılıyor.

## İstek (oyun sahibinden)
"3D görünümü olan daha iyi görseller ve animasyonlar lazım. Görsel ve animasyonları aynı mantıkla hazırlat."

## Sorular
1. **Eleştiri:** Mevcut görselleri alan alan puanla (harita/arazi, şehir ve yerleşimler, birimler ve yürüyüş, arayüz paneli, ikonlar ve portreler). Her alan için en büyük 2 sorunu yaz.
2. **"3D görünüm" tekniği:** Phaser 3 + mobil tarayıcı performansında hangisi doğru?
   - Önceden render edilmiş 3D/izometrik sprite'lar (sahte 3D).
   - Normal map ile 2D ışıklandırma (Phaser Light2D).
   - Altıgenlere yükseklik/kabartma ve gölge.
   - Harita üstünde three.js katmanı.
   - Başka bir yol.

   Kamera açısı da öner: tepeden mi, 3/4 izometrik mi, kaç derece? Hex ızgarayla uyumu ve okunabilirliği tartış.
3. **Tek üretim mantığı:** Durağan görseller ve animasyonlar aynı görünsün diye nasıl bir hat kurulmalı? Şunları somutlaştır:
   - Stil rehberi: ışık yönü, renk paleti, malzeme, kontur, ölçek.
   - Yapay zekâ görüntü/video modelleriyle tutarlılık nasıl korunur?
   - Animasyon kareleri nasıl üretilir (sprite sheet, video → kare, iskelet animasyonu)?
4. **Animasyon listesi:** Hangi anlar canlandırılmalı? Önceliklendir. Her biri için süre, kare sayısı ve teknik ver:
   - Yürüyüş, savaş çarpışması, kuşatma (mancınık ve sur), fetih, bina yükseltme.
   - Sandık açma, seviye atlama, ortam (su, bayrak, duman).
5. **İlk örnek paketi:** Oyun sahibine onaylatmak için uygulamadan önce hazırlanacak 4-6 örnek seç. Hangi varlıklar, hangi boyutta, nasıl sunulmalı?
6. **Riskler:** Performans, okunabilirlik, mobil bellek, tarihî doğruluk ve tutarlılık riskleri nedir?

Kısa ve uygulanabilir ol. Toplam en fazla ~900 kelime.
