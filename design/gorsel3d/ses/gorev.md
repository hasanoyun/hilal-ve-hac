GÖREV: "Hilal ve Haç — 1190" (yatay telefon, Haçlı/Selçuklu dönemi hex strateji, 3D minyatür görünüm) için TAM bir ses seti yaz.
Oyuncu mevcut ses setini (eski ve yeni) beğenmiyor. Senin en iyi ses tasarımını istiyoruz: dönemsel, zengin, tatmin edici, uzun oyunda yormayan.

TESLİM: Tek bir ES modül JavaScript dosyası (yalnızca kod). Web Audio ile TAMAMEN SENTEZ — hiçbir ses dosyası/kayıt kullanma (eski boru kayıtları dahil: horn, win, lose, threat de sentez olacak).
Zorunlu dışa aktarımlar (oyun bunları çağırıyor, imzalar aynı kalmalı):
  export function unlockAudio()          // ilk pointerdown/keydown'da AudioContext oluştur + resume
  export const isMuted = () => bool;  export function setMuted(m);  export function setVolume(v)   // localStorage 'hh-sfx-mute', 'hh-sfx-vol' (varsayılan 0.8)
  export async function audioReady()     // context'i oluştur/resume et, state döndür
  export function sfx(name, delay = 0, arg)   // state 'running' değilse sessiz kal; aynı ses için sıklık sınırı uygula
  export const SOUND_NAMES = () => [...]      // tüm ses adları
  export async function renderTest(name, secs = 3.5, lvl = null)  // OfflineAudioContext(2, 44100*secs, 44100) ile kompresörsüz işle; { peak: dB, rms: dB } döndür
  window.__sfx = sfx;
Zorunlu ses adları (hepsi olmalı):
  Arayüz: click (her düğme, EN SESSİZ), tab (sekme), panelOpen, panelClose, select (haritada altıgen seçme, çok sık), notify (bildirim), error, speed (arg = 0..3 hız kademesi)
  Şehir/ordu: build (bina yükselt), built (inşaat bitti), drums (asker eğit), heal (yaralı iyileştir), horn (ordu yola çıkar — hücum borusu), moveReady (hareket hakkı doldur), reinforce (takviye)
  Savaş: clash (çarpışma), win (zafer), lose (yenilgi), flag (toprak alındı), threat (saldırı geliyor — en yüksek öncelik), siege (kuşatma başladı), holy (kutsal şehir — en özel an)
  Ödül: coins (ödül topla), spend (satın al), levelup, celebrate (kutlama şeridi), reveal1 / reveal2 / reveal3 (komutan eşyası kartı: sıradan / nadir / efsanevi)
  Sandık animasyonu (sırayla çalar): chest (kilit, 0 ms), chestLand (sandık yere düşer), chestRise (gerilim, açılıştan ~1 sn önce), chestOpen (kapak açılır) + coins + chestBoom (büyük açılış, değerli ve efsanevi) + horn (yalnız efsanevi)
Teknik kurallar:
  - iOS Safari ve Chrome Android'de çalışmalı. Döngüsel (feedback) DelayNode KULLANMA (128 örnekten kısa gecikmelerde kararsız). NaN/sonsuz üretme.
  - Telefon hoparlörü 100 Hz altını vermez: gövde hissini 120–300 Hz harmoniklerle ver. 3–5 kHz sivri tepelerden kaçın.
  - Yankı: üretilmiş IR ile tek ConvolverNode; arayüz sesleri neredeyse kuru, büyük anlar daha geniş. Kompresör + limiter ile kırpılma olmasın.
  - Gruplar (ui/world/battle/reward/alert) ve önemli seslerde diğer grupları kısa süre kısma (ducking) öner ve uygula.
  - Her çalışta küçük rastgele çeşitleme (perde/zaman/seviye) — tekrar hissi olmasın.
  - Seviye hiyerarşisi: threat en yüksek, click en sessiz. renderTest tepe değerleri yaklaşık: threat -6 dB, holy/siege/win -8, büyük ödüller -10..-12, dünya sesleri -13..-16, arayüz -17..-22 dB.
  - Dosya 1500 satırı geçmesin; okunur, Türkçe kısa yorumlu olsun.
Aşağıda mevcut motorun kodu var (referans; yapısını kullanabilir ya da tamamen yeniden yazabilirsin).
