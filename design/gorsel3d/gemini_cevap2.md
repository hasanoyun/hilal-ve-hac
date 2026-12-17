## 1. Ayrılık Noktalarında Kararlar

### 1. Kamera Açısı ve Zemin Uyumu
* **Karar:** Hex zemin dokusu ve tıklama geometrisi tam tepeden (`1:1`) kalacak; üzerindeki tüm nesneler (yerleşimler, dağ/orman kümeleri, birimler, kuşatma araçları) **sabit ortografik, ufuktan 60° (tepeden 30° eğimli)** kamerayla çizilecek.
* **Gerekçe:** Düz hex zemini üzerinde eğik "diorama" nesne çizmek *Wesnoth* gibi strateji oyunlarında kanıtlanmış tutarlı bir yöntemdir; ancak zemin dikey sıkıştırılmayacağı için açı ufuktan 60°'nin altına inmemelidir (`cos 30° = 0,87`). Daha yatık açılar (48° ve altı) düz altıgende devrilmiş hissi ve üst karo tıklama taşması yaratırken, 60° açıda zemin kabartma gölgesi (hillshade) ile elips temas gölgesi (AO) nesneyi zemine kilitler.

### 2. Üretim Hattı (Blender ve 3D Modelci Olmadan)
* **Karar:** Durağan varlıklarda **"Ana Stil Sayfası Referans Kilidi + Sabit İstem Şablonu"**, birim yürüyüşünde **"Tek Görselde 4×2 Kare Izgarası (`cellslice` + taban hizalama)"**, kuşatma ve savaş efektlerinde ise **"2 Katmanlı Parçalı (Cut-Out) Görsel + Phaser Tween/Parçacık"** kullanılacak.
* **Gerekçe:** Nano Banana 3 ve ChatGPT'de tekil kare üretimi veya salt tohum (seed) karakteri bozar; tek görselde 4×2 ızgara üretmek modelin dikkatini (self-attention) 8 karede paylaştırarak zırh, ışık ve orantıyı sabitler. Mancınık kolu, saplanan sancak, mermi ve toz gibi mekanik hareketleri ise iki durağan parça + Phaser `Tween`/`ParticleEmitter` ile çözmek sıfır titremeyle 60 FPS akıcılık verir.

### 3. Birim Atlası ve Devlet Rengi
* **Karar:** Evet, katılıyorum: **Hilal ve Haç cepheleri için 2 ana kültürel birim atlası** kullanılmalı; 24 devletin rengi ise tüm askeri boyamak yerine yalnızca beyaz/gri üretilen **"sancak, kalkan ve kuşak" üst maske katmanına Phaser `setTint()`** uygulanarak verilmeli.
* **Gerekçe:** 24 devlete ayrı yürüyüş atlası üretmek hem YZ tutarlılığını imkânsızlaştırır hem de iOS Safari VRAM sınırını aşar. Gövde, at ve metal zırhı nötr alt katmanda tutup yalnız kumaş/kalkan maskesini kodla renklendirmek belleği %85 korurken malzeme doğallığını bozmaz.

---

## 2. Onay Paketi (Kesinleşmiş 5 Örnek)

| # | Örnek | İçerik | Boyut (Üretim → Oyun İçi) | Kare Sayısı |
|---|---|---|---|---|
| 1 | **Selçuklu Arazi Seti** | Bozkır, ova, küçük ağaçlı orman kümesi, karlı dağ ve kaya etekli kıyı hex'leri (kabartma + sol-üst gölgeli) | `256×256 px` → `128×128 px` | `1 kare` × 5 biyom (durağan, chunk'a gömülü) |
| 2 | **Yerleşim Üçlüsü** | Konya başkenti (`1,4 hex`), taş kale (`1,0 hex`, sağlam + hasarlı) ve demir kaynak yerleşimi (`0,8 hex`) + ortak sancak | Başkent `512×512` → `180×180 px`; Kale/Kaynak `384×384` → `128×128 px` | Yapılar durağan (`1–2 durum`) + sancak `6 kare` |
| 3 | **Atlı Selçuklu Komutanı** | Sağ-alt 3/4 açıdan süvari komutan (`flipX` ile çift yön) + ayrı beyaz sancak/kalkan `tint` maskesi | `1024×512 px` sayfa (`256×256` → `96×96 px`/kare) | `8 kare` döngüsel yürüyüş (`10 FPS`) |
| 4 | **Piyade ve Çarpışma** | Selçuklu mızraklı piyadesi yürüyüşü ve vuruş döngüsü (toz/kıvılcım Phaser parçacığıyla) | `1024×512 px` sayfa (`256×256` → `88×88 px`/kare) | `8 kare` yürüyüş + `4 kare` vuruş |
| 5 | **Kuşatma Mancınığı** | Parçalı ahşap mancınık (sabit şasi + dönen kol + kaya mermisi; atış yayı Phaser `Tween` ile) | `256×256 px` → `112×112 px` (mermi `32×32 px`) | `2 durağan katman` (kodla 60 FPS) + `4 kare` sur tozu |

---

## 3. Stil Sayfası İstemi (Style Sheet)

```text
Master 2.5D game art style sheet for an historical medieval strategy game set in 1190 Anatolia during the Third Crusade. Clean, organized 16:9 reference board on a flat neutral warm mid-gray studio background (#D8D2C5) with clear spacing.

CAMERA & SCALE: Strict orthographic projection at 60° elevation from horizon (high 3/4 miniature diorama view, 30° tilt from top-down), zero lens distortion. Scale hierarchy: Capital (1.4x hex) > Castle (1.0x hex) > Units & Catapult (0.8x hex) > Resource Camp (0.75x hex).

LIGHTING & MATERIALS: Fixed top-left North-West warm sunlight (315° azimuth, 50° altitude, #FFF1D0) casting soft 30%-opacity cool slate-brown elliptical ground contact shadows (#3B4C66) to the bottom-right. Pre-rendered stylized 3D painted miniature look: matte carved Anatolian sandstone, weathered oak timber, satin hammered steel and bronze with subtle rim-light, textured wool/felt fabric, glazed turquoise ceramic accents.

ASSETS ON THIS SINGLE SHEET:
1. Terrain Hexes (35% desaturated earth tones with subtle NW hillshade): Anatolian dry steppe, fertile plain, cluster of small pine/oak trees, snow-peaked rocky mountain, coastal cliff-bevel hex.
2. Konya Capital: 1190 Anatolian Seljuk palace-citadel with ribbed conical turquoise-glazed kümbet roof, carved stone iwan portal with geometric girih relief, sandstone walls, emerald-turquoise banners.
3. Seljuk Castle: Compact stone border fortress with cylindrical watchtowers, crenellations, timber hoardings, Seljuk banner.
4. Resource Settlement: Medieval iron-mining camp with stone smelting furnace, ore cart, timber stack, small felt tent.
5. Seljuk Units (1190 Accuracy): Mounted Sipahi commander on a bay horse beside a Seljuk foot spearman; wearing conical steel tolga helmets with nasal guards and mail aventails, lamellar cevşen over mail hauberk, turquoise kaftan trim, small round convex kalkan shields.
6. Catapult: Medieval counterweight trebuchet built from weathered oak beams, iron bindings, rope sling.
7. Lighting & Palette Guide (corner): 3D shading sphere (key light, bounce shadow, ground AO) plus color swatches (muted ochre/sage terrain vs saturated Seljuk turquoise, emerald, lapis blue, warm gold, aged steel).

DO NOT INCLUDE: No black comic/cel outlines, no pure #000000 shadows, no 16th-century Ottoman pencil minarets or bulbous imperial domes, no fantasy glowing weapons or spikes, no flat side-profile or front sticker views, no thick plastic board-game hex bases under buildings, no text, numbers, or watermarks.
```

---

## 4. Atlı Komutan 8 Kare Yürüyüş İstemi

```text
2.5D pre-rendered 3D miniature sprite sheet of the 1190 Anatolian Seljuk mounted commander (matching the attached style sheet reference), arranged in a strict 4 columns by 2 rows grid (8 equal frames, 2:1 aspect ratio) on a solid flat uniform #7F7F7F neutral gray background.

CAMERA & LIGHT: Fixed orthographic 60° elevation high 3/4 view, horse and rider facing bottom-right (South-East). Fixed top-left NW warm sunlight (#FFF1D0) with a soft dark elliptical contact shadow beneath the horse in every cell.

8-FRAME LOOPING WALK CYCLE (left-to-right, top-to-bottom):
Row 1 — F1: left foreleg extended forward (contact), right hindleg back; F2: left foreleg planted bearing weight, subtle torso/banner dip; F3: left foreleg passing vertical, right knee lifting; F4: push-off, right foreleg reaching forward.
Row 2 — F5: right foreleg extended forward (contact), left hindleg back; F6: right foreleg planted, banner cloth follow-through; F7: right foreleg passing vertical, left knee lifting; F8: smooth transition returning to F1.

CONSISTENCY & DO NOTS: Identical horse proportions, conical tolga helmet, lamellar armor, turquoise kaftan, and upright lance banner in all 8 cells; hooves anchored to the exact same horizontal baseline occupying 75% cell height. No black outlines, no camera rotation, no fake PNG checkerboard, no frame numbers or grid lines touching the sprite.
```

### Kareler Arası Tutarlılık İçin Kritik Kurallar
* **Görsel referans kilidi:** Stil sayfasından kesilen atlı komutan görseli modele referans eklenmeli ve *"matching the attached style sheet reference"* ifadesi korunmalı.
* **Sabit taban ve ölçek:** Her hücrede toynakların aynı yatay çizgiye (*horizontal baseline*) basması ve `%75` hücre boyu şart koşulmalı; `cellslice` kesimi sonrası temas gölgesi merkezi hizalanmalı.
* **Açık ayak fazları:** Yalnızca *"walk cycle"* yazıldığında model aynı pozu kopyalar; `F1–F8` ön/arka bacak sıralaması açıkça yazılmalı.
* **Sahte şeffaflık yasağı:** *"Transparent background"* sahte dama tahtası ürettiği için renk sıçraması yapmayan düz `#7F7F7F` gri fon istenip sonradan silinmeli.
