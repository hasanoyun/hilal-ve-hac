# Arayüz (UI) çalışması — brief

Oyun: "Hilal ve Haç — 1190". Phaser 3 + HTML/CSS arayüzle yapılmış bir hex fetih stratejisi. Telefonda **yatay (812×375)** oynanıyor. Harita yeni stile geçiyor: önceden render edilmiş 3D minyatür görünüm, 1190 Selçuklu ve Haçlı dönemi, sol üstten sıcak ışık, kontursuz. Ekran görüntüleri `ekran/` klasöründe.

## Mevcut arayüz
- **Üst çubuk:**
  - Devlet adı.
  - 5 kaynak (erzak, kereste, taş, demir, altın), her birinde "dolu" uyarısı.
  - Askerî güç, savaş sayısı, toprak sayısı (46/81), şehir sayısı (6/20), elmas, harita ve ses düğmeleri, hız düğmesi.
- **Sağ dikey menü:** Başkent, Komutan, Görevler, Zafer Yolu, Krallık, Hazine. Kırmızı rozet bildirim sayısını gösteriyor.
- **Sol üst:** minimap.
- **Paneller:**
  - Ekranın neredeyse tamamını kaplayan koyu kahve kâğıt dokulu modal.
  - Altın köşe süsleri, Cinzel başlıklar.
  - Sekmeler (Binalar / Ordular / Hastane), içerik kartları, ince kaydırma çubuğu.
- **Altıgen paneli:** sağda açılan bilgi kartı (verim, savunma, kuşatma notu, eylem).
- **Savaş raporu:** sayı tablosu.

## Kısıtlar
- Yalnızca HTML/CSS (+ küçük PNG/SVG süsler). Ekran 812×375 CSS piksel; dokunma hedefi en az 44 px.
- iOS Safari'de bellek sınırı var. Panel arka planlarında büyük görsel kullanılmamalı.
- Metinler Türkçe ve uzun olabilir.
- Mevcut renk ve doku dili korunabilir de, değiştirilebilir de. Hedef, 3D haritayla uyumlu "premium mobil strateji" hissi. Başka bir oyunun birebir kopyası olmamalı.

## Sorular
1. Her ekran için 10 üzerinden puan ve en büyük 3 sorun (okunabilirlik, hiyerarşi, dokunma, yoğunluk, stil uyumu).
2. **Genel sistem önerisi:**
   - Renk paleti (hex kodlarıyla).
   - Yazı tipleri ve ölçek.
   - Panel tipi: tam modal mı, yan çekmece mi, alt sayfa mı?
   - Buton hiyerarşisi, ikon stili, kaynak çubuğu.
3. **Yatay telefonda yerleşim:**
   - Harita en fazla nasıl görünür kalır?
   - Sağ menü mü, alt menü mü?
   - Panel ekranın ne kadarını kaplamalı?
4. **Somut ekran önerileri:** üst çubuk, sağ menü, şehir paneli, altıgen kartı, savaş raporu, hazine.
5. **Öncelik sırası:** en çok etki eden 5 değişiklik ve her birinin zorluğu (düşük/orta/yüksek).
6. Görsel taslak için tek bir İngilizce istem (812×375 oyun ekranı, harita + açık yan panel), 3D haritayla uyumlu.

Türkçe ve maddeli yaz. Uydurma özellik ekleme; mevcut özelliklerin daha iyi sunumuna odaklan.
