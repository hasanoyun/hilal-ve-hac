# Tur 2 — Nihai sanat yönetimi kararı

Üç danışmanın görüşlerini, mevcut haritayı ve Selçuklu yürüyüş sprite’ını inceledim. **Ortak hedef, tarihî minyatür estetiğinde, önceden render edilmiş 3D hissi veren bir 2.5D dünya olmalı.**

## 1. Ayrılık noktalarında kararlarım

### Kamera — Tepeden zemin, 55° nesneler

**Zemin 90° tepeden, bütün yükselen nesneler ufuktan 55° (tepeden 35°) ortografik açıyla çizilsin.**

Bu kombinasyon görsel olarak tutarlıdır. Binaların cephelerini, atların gövdelerini ve dağların hacmini gösterirken mevcut hex geometrisini korur. Ağaçlar, dağlar ve yerleşimler de aynı nesne açısına uymalı.

### Üretim hattı — Referans kilitli YZ üretimi

**Tek görüntü modeli + onaylanmış stil sayfası + tek görselde animasyon ızgarası** kullanılsın.

Üretim sırası şöyle olmalı.

1. Ana stil sayfasını üret ve onayla.
2. Her yeni üretime stil sayfasını referans olarak ekle.
3. Karakterin onaylanmış durağan görselini ayrıca referans ver.
4. Animasyonu tek görselde 4×2 ızgarada üret.
5. Kareleri kes, ölçeklerini ve zemin bağlantı noktalarını hizala.
6. Toz, duman, kıvılcım ve ışığı Phaser ile ekle.

Aynı tohum destekleniyorsa kullanılsın ancak tutarlılık garantisi sayılmasın. Parçalı animasyon bayrak, sandık kapağı ve benzeri bağımsız hareketlerde tercih edilsin.

### Birim atlası — Toplam iki ana atlas

**Gemini’ye katılıyorum.** Toplamda bir Hilal, bir Haç ana birim atlası kullanılmalı.

Devlet renkleri ayrı sancak, kalkan ve kumaş maskelerine uygulanmalı. Böylece ten, at, metal ve deri renkleri korunur. Özgün komutanlar ve kültüre özel birlikler gerektiğinde ek atlaslara ayrılabilir.

## 2. Kesinleşmiş onay paketi

| # | Örnek | Üretim boyutu | Kare |
|---|---|---|---|
| 1 | Selçuklu ana stil sayfası | 2048×2048 | 1 |
| 2 | Ova, bozkır, orman, dağ ve kıyıdan oluşan 10 hex arazi | 256×256/hex | 10 statik |
| 3 | Konya, kale ve 15/25/50 seviyeli kaynak yerleşimi | 512×512/nesne | 5 statik |
| 4 | Atlı komutan ve piyade yürüyüşü, ilk etapta tek yön | 256×256/kare | 8+8 |
| 5 | Mancınık, kale hasarı ve fetih sahnesi | 256×256/nesne | 8+2+6 |

**Nihai değerlendirme:** Beş örnek mevcut arayüz korunarak 812×375 ekran üzerinde, normal ve yakın zoom’da birlikte gösterilmeli. Özellikle ordunun etiketsiz hâlde ayırt edilebilirliği kontrol edilmeli.

## 3. Stil sayfası istemi

```text
Create a single 2048×2048 square professional game art
style reference sheet for a historical mobile grand
strategy game set in Anatolia, 1190 AD, featuring the
Seljuk Sultanate of Rum.

ART DIRECTION
Premium stylized 3D pre-rendered miniature dioramas,
hand-painted textures, convincing sculpted volume,
soft ambient occlusion, elegant historical craftsmanship,
strong readable silhouettes at small mobile sizes.
Cohesive art direction across every asset.

CAMERA
Orthographic projection. Terrain hexagons viewed directly
from above, regular pointy-top hexagonal footprints.
All elevated objects viewed from 55 degrees above the
horizon, 35 degrees away from vertical, three-quarter
view. Consistent camera orientation and proportions.

LAYOUT
Arrange isolated assets in a clean, evenly spaced grid
on a uniform warm neutral gray background (#D8D3C8).
Include every following asset exactly once:

1. Muted green Anatolian grassland hex.
2. Dry golden steppe hex.
3. Forest hex with clustered small trees.
4. Rocky mountain hex with restrained snow.
5. Konya capital, magnificent fortified Seljuk city,
   pale stone walls, monumental geometric portals,
   turquoise tile accents, conical tomb roofs,
   modest domes and a prominent emerald banner.
6. Compact Anatolian stone fortress with square towers.
7. Resource settlement with timber buildings, felt tents,
   wooden enclosure, storage sacks and grazing horses.
8. Mounted Seljuk commander on a chestnut horse, conical
   helmet, mail and lamellar armor, emerald cloak,
   gold-trimmed saddlecloth, small emerald standard.
9. Seljuk infantryman with matching clothing and armor.
10. Historical wooden medieval siege catapult miniature.

LIGHTING AND MATERIALS
Warm sunlight from screen upper-left at 45 degrees
elevation. Soft cool shadows toward lower-right.
Subtle ground contact shadows. Matte limestone,
weathered timber, woven fabric, aged leather, satin
steel and restrained gold highlights.

Include a small lighting demonstration sphere and
a row of unlabeled palette swatches:
#B6AE78 #78905C #C3A365 #D8C7A2
#176B57 #218C91 #C99A42 #3B4C66

Terrain approximately 30% less saturated than
interactive objects. Capital has the strongest
architectural visual hierarchy.

AVOID
Black outlines, cartoon cel shading, flat front views,
perspective distortion, raised board-game tiles,
plastic surfaces, excessive microdetails, fantasy armor,
Ottoman imperial architecture, modern objects,
oversized domes, neon colors, dramatic cinematic
lighting, text, labels, numbers, UI, logos and watermarks.
```

## 4. Atlı komutan yürüyüş istemi

Bu istemle birlikte **onaylanan stil sayfasını ve komutanın kırpılmış durağan görselini** yükleyin. Hareket, atın doğal [dört zamanlı yürüyüşüne](https://fieldreport.caes.uga.edu/publications/B1401/evaluating-common-equine-performance-classes/) dayanmalı.

```text
Using the attached approved Seljuk commander reference,
create ONE production-ready sprite sheet containing
exactly EIGHT distinct consecutive animation frames
of the SAME mounted commander walking in place.

OUTPUT
1024×512 pixels. Exactly 4 columns and 2 rows.
Eight equal 256×256 square cells.
Read left to right, top row first.
Uniform pure magenta background #FF00FF for removal.
No visible grid lines, borders, text or frame numbers.

IDENTITY LOCK
Preserve the exact same horse, chestnut coat, anatomy,
rider, face, helmet, armor, emerald cloak, saddle,
banner, colors, proportions and material textures
from the supplied reference in every frame.

CAMERA LOCK
Fixed orthographic camera, 55 degrees above horizon.
Horse facing diagonally toward screen lower-right.
Identical orientation throughout all eight frames.
Warm upper-left sunlight and soft self-shadowing.

ANIMATION
Generate eight evenly spaced phases of one complete
natural four-beat horse walking cycle.

Frame 1: left hind hoof contacts ground.
Frame 2: intermediate weight transfer.
Frame 3: left front hoof contacts ground.
Frame 4: intermediate passing pose.
Frame 5: right hind hoof contacts ground.
Frame 6: intermediate weight transfer.
Frame 7: right front hoof contacts ground.
Frame 8: passing pose smoothly returning to frame 1.

Show believable alternating leg movement, subtle head
nodding, natural rider weight shifts, gentle tail sway
and restrained cloth movement. Maintain continuous
ground contact. No airborne galloping poses.

REGISTRATION
Keep the horse's ground-center anchor fixed at the same
position in every cell. Maintain identical scale,
consistent ground plane and generous padding.
Keep the entire horse, rider and banner inside each cell.

NEGATIVE CONSTRAINTS
No camera movement, rotation, horizontal translation,
zoom, character redesign, morphing, extra limbs,
missing hooves, duplicated poses, changing equipment,
motion blur, dust, scenery or baked ground shadows.
Frame 8 must transition seamlessly into frame 1
without duplicating it.
```

**Oynatma standardı:** 10 FPS, 0,8 saniyelik döngü. Temas gölgesi Phaser’da ayrı katman olsun. YZ üretiminde anatomik tutarlılık ve kusursuz kare hizalaması garanti edilemeyeceğinden ilk döngü onaylanmadan diğer yönlerin üretimine geçilmemeli.