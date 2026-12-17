// Komutan teçhizatı: 4 yuva (silah, zırh, başlık, değerli emanet) × 3 kademe.
// Kademe I: silah/zırh/başlık için 5'er · Kademe II: her yuva için 15'er · Kademe III: her yuva için 10'ar (toplam 115).
// Her eşya: core (temel özellik puanı: atk/def/lead/spd) + eff (komutan etkileriyle aynı biçim: atk/def/hp {all|birlik},
// march, siege, first, enemyAtk, enemyDef, wallMult, wounded, loot, xp, banditLoot, proc {type, p, m|unit|at}).

export const GEAR_SLOTS = {
  silah: { name: 'Silah', icon: '⚔️' },
  zirh: { name: 'Zırh', icon: '🥋' },
  baslik: { name: 'Başlık', icon: '⛑️' },
  emanet: { name: 'Değerli Emanet', icon: '📿' },
};
export const GEAR_SLOT_ORDER = ['silah', 'zirh', 'baslik', 'emanet'];
export const GEAR_TIERS = {
  1: { name: 'Sıradan', roman: 'I', color: '#b08d5f' },
  2: { name: 'Nadir', roman: 'II', color: '#6fa8dc' },
  3: { name: 'Efsanevi', roman: 'III', color: '#f2c94c' },
};
// Satış (eritme) karşılığı altın
export const GEAR_SELL = { 1: 120, 2: 500, 3: 2000 };

// g(yuva, kademe, ad, simge, core, eff, açıklama)
const L = [];
const g = (slot, tier, name, icon, core, eff = {}, desc = '') => L.push({ slot, tier, name, icon, core, eff, desc });

// =================== SİLAH ===================
g('silah', 1, 'Demir Kılıç', '🗡️', { atk: 8 }, { atk: { all: 1.03 } }, 'Sıradan ama güvenilir bir piyade kılıcı.');
g('silah', 1, 'Kargı', '🔱', { atk: 5, def: 3 }, { atk: { piyade: 1.06 } }, 'Uzun saplı piyade mızrağı.');
g('silah', 1, 'Avcı Yayı', '🏹', { atk: 6 }, { atk: { okcu: 1.06 } }, 'Av için yapılmış, savaşta da işe yarar.');
g('silah', 1, 'Süvari Kılıcı', '⚔️', { atk: 6, spd: 2 }, { atk: { suvari: 1.06 } }, 'At üstünde savurmak için hafif, uzun kılıç.');
g('silah', 1, 'Savaş Baltası', '🪓', { atk: 9 }, { first: 1.05 }, 'İlk darbede kalkanları parçalar.');

g('silah', 2, 'Şam Çeliği Kılıç', '🗡️', { atk: 14 }, { atk: { all: 1.06 }, proc: { type: 'crit', p: 0.05, m: 1.5 } }, 'Dalgalı desenli, efsanevi keskinlikte çelik.');
g('silah', 2, 'Kompozit Yay', '🏹', { atk: 12, spd: 4 }, { atk: { okcu: 1.12 } }, 'Boynuz, ağaç ve sinirden yapılmış güçlü yay.');
g('silah', 2, 'Frank Kılıcı', '⚔️', { atk: 12, def: 4 }, { atk: { all: 1.05 }, enemyDef: 0.96 }, 'Haçlı şövalyelerinin düz, ağır kılıcı.');
g('silah', 2, 'Memlük Palası', '🗡️', { atk: 14 }, { atk: { suvari: 1.12 } }, 'Kavisli, at üstünde ölümcül pala.');
g('silah', 2, 'Kontarion', '🔱', { atk: 10, def: 6 }, { atk: { piyade: 1.1 }, def: { piyade: 1.05 } }, 'Bizans piyadesinin uzun mızrağı.');
g('silah', 2, 'Ağır Arbalet', '🎯', { atk: 12 }, { atk: { okcu: 1.08 }, proc: { type: 'pierce', p: 0.05, m: 0.4 } }, 'Zırhı delen kalın oklar fırlatır.');
g('silah', 2, 'Teber', '🪓', { atk: 12 }, { first: 1.1 }, 'Uzun saplı, ay biçimli savaş baltası.');
g('silah', 2, 'Gürz', '🔨', { atk: 12 }, { enemyDef: 0.92 }, 'Zırhı ezen başlıklı topuz.');
g('silah', 2, 'Has Kargı', '🔱', { atk: 10, spd: 4 }, { atk: { suvari: 1.08 }, first: 1.08 }, 'Hassa süvarisinin hücum mızrağı.');
g('silah', 2, 'Viking Baltası', '🪓', { atk: 16 }, { atk: { piyade: 1.08 } }, 'Kuzeyli savaşçıların iki elli baltası.');
g('silah', 2, 'Atlı Okçu Yayı', '🏹', { atk: 10, spd: 6 }, { atk: { okcu: 1.08, suvari: 1.05 }, march: 1.04 }, 'Bozkır atlılarının kısa, güçlü yayı.');
g('silah', 2, 'Çift Ağızlı Balta', '🪓', { atk: 12 }, { proc: { type: 'crit', p: 0.06, m: 1.6 } }, 'Her iki yanı keskin ağır balta.');
g('silah', 2, 'Gazi Kılıcı', '⚔️', { atk: 12, lead: 4 }, { atk: { all: 1.07 }, xp: 0.08 }, 'Uç gazilerinin nesilden nesile geçen kılıcı.');
g('silah', 2, 'Uzun Mızrak', '🔱', { def: 8, atk: 6 }, { def: { piyade: 1.08 }, atk: { piyade: 1.05 } }, 'Süvari hücumunu karşılayan mızrak duvarı için.');
g('silah', 2, 'Neft Kabı', '🔥', { atk: 10 }, { siege: 1.25, wallMult: 0.92 }, 'Surları ateşe veren neft dolu toprak kap.');

g('silah', 3, 'Zülfikâr Suretli Kılıç', '⚔️', { atk: 26, lead: 8 }, { atk: { all: 1.12 }, proc: { type: 'crit', p: 0.07, m: 1.7 } }, 'Çatal uçlu efsanevi kılıcın sureti; gazilerin gözbebeği.');
g('silah', 3, 'Joyeuse', '🗡️', { atk: 24, def: 8 }, { atk: { all: 1.12 }, enemyDef: 0.9 }, 'Frank krallarının taç giyme kılıcı.');
g('silah', 3, 'Miryokefalon Palası', '🗡️', { atk: 24, spd: 8 }, { atk: { suvari: 1.2 }, first: 1.15 }, 'Bizans ordusunu dağıtan sultanın palası.');
g('silah', 3, 'Arsuf Kılıcı', '⚔️', { atk: 28 }, { atk: { all: 1.1 }, proc: { type: 'pierce', p: 0.06, m: 0.5 } }, 'Arsuf\'ta en önde savaşan kralın kılıcı.');
g('silah', 3, 'Hassa Yayı', '🏹', { atk: 22, spd: 8 }, { atk: { okcu: 1.22 }, proc: { type: 'pierce', p: 0.07, m: 0.5 } }, 'Sultan muhafızlarının altın işlemeli yayı.');
g('silah', 3, 'Kutsal Mızrak Sureti', '🔱', { atk: 18, lead: 14 }, { atk: { all: 1.1 }, hp: { all: 1.06 } }, 'Haçlıların kutsal saydığı mızrağın sureti.');
g('silah', 3, 'Şimşek Gürzü', '🔨', { atk: 24, def: 6 }, { enemyDef: 0.85 }, 'İndiği yerde zırh bırakmaz.');
g('silah', 3, 'Kale Fatihi Baltası', '🪓', { atk: 20 }, { siege: 1.5, wallMult: 0.8 }, 'Kale kapılarını yarmak için dövülmüş balta.');
g('silah', 3, 'Pusu Hançeri', '🗡️', { atk: 18, spd: 10 }, { first: 1.3, proc: { type: 'stun', p: 0.1, unit: 'okcu' } }, 'Gece baskınlarının sessiz hançeri.');
g('silah', 3, 'Altın Kakmalı Arbalet', '🎯', { atk: 22 }, { atk: { okcu: 1.15 }, proc: { type: 'crit', p: 0.06, m: 1.8 } }, 'Kral muhafızlarına özel yapılmış arbalet.');

// =================== ZIRH ===================
g('zirh', 1, 'Kapitone Yelek', '🥋', { def: 8 }, { def: { all: 1.03 } }, 'Kat kat keçe ve keten.');
g('zirh', 1, 'Deri Zırh', '🥋', { def: 5, spd: 3 }, { march: 1.03 }, 'Hafif ve hızlı yürüyüşe uygun.');
g('zirh', 1, 'Zincir Gömlek', '🥋', { def: 7, lead: 2 }, { hp: { all: 1.02 } }, 'Kısa kollu zincir örgü.');
g('zirh', 1, 'Ahşap Kalkan', '🛡️', { def: 6 }, { def: { piyade: 1.06 } }, 'Deri kaplı yuvarlak kalkan.');
g('zirh', 1, 'Keçe Kaftan', '🧥', { def: 4, lead: 4 }, { wounded: 0.02 }, 'Bozkır işi kalın keçe kaftan.');

g('zirh', 2, 'Pullu Zırh', '🥋', { def: 12, lead: 6 }, { def: { all: 1.06 } }, 'Balık pulu gibi dizilmiş demir levhalar.');
g('zirh', 2, 'Lamelli Zırh', '🥋', { def: 14 }, { def: { all: 1.05 }, hp: { all: 1.04 } }, 'Kayışlarla bağlanmış dar levhalar.');
g('zirh', 2, 'Zincir Zırh ve Kukuleta', '🥋', { def: 14 }, { hp: { piyade: 1.08 } }, 'Baştan dize uzun zincir zırh.');
g('zirh', 2, 'Klibanion', '🥋', { def: 12, lead: 4 }, { def: { all: 1.07 } }, 'Bizans ağır süvarisinin levha zırhı.');
g('zirh', 2, 'Memlük Cevşeni', '🥋', { def: 10, atk: 4 }, { hp: { suvari: 1.1 }, def: { suvari: 1.05 } }, 'Memlük atlılarının yaldızlı cevşeni.');
g('zirh', 2, 'Kalkan Duvarı Kalkanı', '🛡️', { def: 12 }, { proc: { type: 'dodge', p: 0.06, m: 0.6 } }, 'Saf hâlinde kenetlenen büyük kalkan.');
g('zirh', 2, 'Tapınak Pelerini', '🧥', { def: 8, lead: 8 }, { hp: { all: 1.05 }, wounded: 0.04 }, 'Beyaz pelerin; taşıyana cesaret verir.');
g('zirh', 2, 'Gambeson ve Zincir', '🥋', { def: 10, lead: 8 }, { hp: { all: 1.04 } }, 'Kalın kapitone üstüne zincir.');
g('zirh', 2, 'Atlı Okçu Zırhı', '🥋', { def: 8, spd: 6 }, { def: { okcu: 1.08 }, march: 1.04 }, 'Hafif, hareketi kısıtlamayan levhalar.');
g('zirh', 2, 'Şövalye Zırhı', '🥋', { def: 12, atk: 4 }, { def: { suvari: 1.1 }, first: 1.05 }, 'Zincir, kukuleta ve kalkan takımı.');
g('zirh', 2, 'Levha Göğüslük', '🥋', { def: 16 }, {}, 'Göğsü saran tek parça demir levha.');
g('zirh', 2, 'Hospitalier Cübbesi', '🧥', { def: 6, lead: 8 }, { wounded: 0.08 }, 'Hastane şövalyelerinin siyah cübbesi.');
g('zirh', 2, 'Keçe Zırh', '🧥', { def: 8, spd: 6 }, { march: 1.06 }, 'Ok tutan kalın bozkır keçesi.');
g('zirh', 2, 'Varang Zırhı', '🥋', { def: 10, atk: 4 }, { hp: { piyade: 1.1 }, atk: { piyade: 1.04 } }, 'İmparator muhafızlarının ağır zırhı.');
g('zirh', 2, 'Gümüş İşlemeli Kaftan', '🧥', { lead: 14 }, { loot: 0.2 }, 'Emirlerin hil\'at kaftanı.');

g('zirh', 3, 'Sultan Cevşeni', '🥋', { def: 24, lead: 8 }, { def: { all: 1.12 }, hp: { all: 1.08 } }, 'Hattin\'de giyilen altın yaldızlı cevşen.');
g('zirh', 3, 'Kayser Zırhı', '🥋', { def: 26, lead: 10 }, { proc: { type: 'dodge', p: 0.08, m: 0.5 } }, 'İmparatorun kartal işlemeli zırhı.');
g('zirh', 3, 'Şahin Kanatlı Zırh', '🥋', { def: 18, spd: 12 }, { def: { all: 1.08 }, march: 1.1 }, 'Hafif ama sağlam; ordu kanat çırpar gibi yürür.');
g('zirh', 3, 'Şifa Kuşağı Zırhı', '🥋', { def: 16, lead: 12 }, { hp: { all: 1.06 }, wounded: 0.12 }, 'İçine dualar işlenmiş zırh.');
g('zirh', 3, 'Altın Lamelli Zırh', '🥋', { def: 24 }, { hp: { all: 1.1 } }, 'Altın kaplama levhalardan hükümdar zırhı.');
g('zirh', 3, 'Ejder Pullu Zırh', '🥋', { def: 20, atk: 6 }, { def: { all: 1.06 }, enemyAtk: 0.9 }, 'Düşmanın yüreğine korku salar.');
g('zirh', 3, 'Başkomutan Zırhı', '🥋', { def: 12, lead: 24 }, { hp: { all: 1.08 } }, 'Ordunun her yerinden görülen parlak zırh.');
g('zirh', 3, 'Kafkas Kraliyet Zırhı', '🥋', { def: 20, lead: 8 }, { hp: { all: 1.06 }, def: { all: 1.06 } }, 'Dağ krallarının gümüş işlemeli zırhı.');
g('zirh', 3, 'Kudüs Muhafız Zırhı', '🥋', { def: 22 }, { def: { piyade: 1.2 }, hp: { piyade: 1.1 } }, 'Kutsal şehrin surlarını tutanların zırhı.');
g('zirh', 3, 'Bozkır Hanı Zırhı', '🥋', { def: 16, spd: 12 }, { hp: { suvari: 1.15 }, march: 1.08 }, 'Kuman hanlarının altın levhalı zırhı.');

// =================== BAŞLIK (kask ve börk) ===================
g('baslik', 1, 'Konik Miğfer', '⛑️', { def: 4, lead: 4 }, {}, 'Basit sivri demir miğfer.');
g('baslik', 1, 'Keçe Börk', '🎩', { lead: 6, spd: 2 }, { march: 1.02 }, 'Uç beylerinin keçe börkü.');
g('baslik', 1, 'Burun Korumalı Miğfer', '⛑️', { def: 6 }, { hp: { all: 1.02 } }, 'Yüzü koruyan burun parçalı miğfer.');
g('baslik', 1, 'Sarıklı Miğfer', '⛑️', { lead: 5, atk: 3 }, { first: 1.04 }, 'Sarıkla sarılmış demir miğfer.');
g('baslik', 1, 'Kürk Külah', '🎩', { lead: 8 }, {}, 'Soğuktan koruyan kürklü külah.');

g('baslik', 2, 'Sivri Türk Miğferi', '⛑️', { lead: 10, atk: 6 }, { first: 1.06 }, 'Uzun sivri tepeli, kulaklıklı miğfer.');
g('baslik', 2, 'Norman Miğferi', '⛑️', { def: 10, lead: 4 }, { hp: { all: 1.04 } }, 'Burun korumalı konik Norman miğferi.');
g('baslik', 2, 'Altın Kakmalı Börk', '🎩', { lead: 14 }, { xp: 0.1 }, 'Beylerin altın sırmalı börkü.');
g('baslik', 2, 'Kurt Kürkü Börk', '🎩', { spd: 8, lead: 4 }, { march: 1.06 }, 'Bozkır kurtlarının kürkünden.');
g('baslik', 2, 'Yüz Maskeli Miğfer', '⛑️', { def: 8, lead: 4 }, { enemyAtk: 0.95 }, 'Yüzü gizleyen demir maske; korkutucu.');
g('baslik', 2, 'Silindir Miğfer', '⛑️', { def: 12 }, { first: 1.05 }, 'Haçlı şövalyelerinin kapalı miğferi.');
g('baslik', 2, 'Tüylü Börk', '🎩', { lead: 12 }, { proc: { type: 'panic', p: 0.05, at: 0.15 } }, 'Akıncı beylerinin kartal tüylü börkü.');
g('baslik', 2, 'Sarık ve Tolga', '⛑️', { lead: 10, def: 4 }, { hp: { all: 1.04 } }, 'Tolga üstüne sarılmış ince sarık.');
g('baslik', 2, 'Gözcü Başlığı', '🎩', { spd: 10 }, { march: 1.05, proc: { type: 'stun', p: 0.05, unit: 'okcu' } }, 'Keşif erlerinin hafif başlığı.');
g('baslik', 2, 'Haç İşlemeli Miğfer', '⛑️', { lead: 8, def: 6 }, { hp: { all: 1.05 } }, 'Alnına haç işlenmiş şövalye miğferi.');
g('baslik', 2, 'Kıpçak Miğferi', '⛑️', { spd: 6, atk: 6 }, { atk: { suvari: 1.06 } }, 'Yüz maskeli Kıpçak savaş miğferi.');
g('baslik', 2, 'Şişak Miğferi', '⛑️', { def: 8, lead: 8 }, { def: { all: 1.04 } }, 'Rus drujinasının uzun sivri miğferi.');
g('baslik', 2, 'Tolga', '⛑️', { lead: 8, atk: 8 }, {}, 'Selçuklu askerinin yuvarlak miğferi.');
g('baslik', 2, 'Davulcu Börkü', '🎩', { lead: 10 }, { enemyAtk: 0.94 }, 'Savaş davulcularının başında; düşmanın moralini bozar.');
g('baslik', 2, 'Akıncı Külahı', '🎩', { spd: 8, lead: 4 }, { march: 1.08 }, 'Hızlı akınların sivri külahı.');

g('baslik', 3, 'Sultan Tolgası', '⛑️', { lead: 24, atk: 6 }, { first: 1.15 }, 'Miryokefalon galibinin altın tolgası.');
g('baslik', 3, 'Taçlı Savaş Miğferi', '👑', { lead: 20, def: 10 }, { hp: { all: 1.08 }, xp: 0.1 }, 'Hükümdarın savaşta giydiği taçlı miğfer.');
g('baslik', 3, 'Selçuklu Hükümdar Börkü', '🎩', { lead: 22, spd: 6 }, { march: 1.1 }, 'Samur kürklü, mücevherli hükümdar börkü.');
g('baslik', 3, 'Korku Maskesi', '🎭', { lead: 12, def: 8 }, { enemyAtk: 0.86, proc: { type: 'panic', p: 0.07, at: 0.25 } }, 'Gören askerin dizlerinin bağı çözülür.');
g('baslik', 3, 'İmparator Miğferi', '⛑️', { def: 20, lead: 8 }, { hp: { all: 1.08 }, enemyAtk: 0.94 }, 'Kartallı imparatorluk miğferi.');
g('baslik', 3, 'Altın Kanatlı Miğfer', '⛑️', { spd: 18, lead: 6 }, { march: 1.12 }, 'Kanatları rüzgârı keser.');
g('baslik', 3, 'Halife Sarığı', '👳', { lead: 18 }, { xp: 0.2, loot: 0.3 }, 'Halifenin hil\'at olarak verdiği sarık.');
g('baslik', 3, 'Taçlı Kral Miğferi', '👑', { atk: 12, lead: 14 }, { atk: { all: 1.08 } }, 'Haçlı kralının taçlı miğferi.');
g('baslik', 3, 'Kraliçe Tacı', '👑', { lead: 20 }, { hp: { all: 1.08 }, wounded: 0.06 }, 'Altın çağın kraliçesinin tacı.');
g('baslik', 3, 'Kuman Han Miğferi', '⛑️', { atk: 10, spd: 10 }, { atk: { suvari: 1.12 }, first: 1.1 }, 'Bozkır hanının gümüş maskeli miğferi.');

// =================== DEĞERLİ EMANET ===================
g('emanet', 2, 'Gümüş Mühür Yüzüğü', '💍', { lead: 10 }, { loot: 0.3 }, 'Beylik mührü işlenmiş yüzük.');
g('emanet', 2, 'Muska', '🧿', { lead: 6, def: 4 }, { wounded: 0.06 }, 'Nazara ve kılıca karşı okunmuş muska.');
g('emanet', 2, 'Kutsal Su Şişesi', '⚱️', { lead: 6 }, { hp: { all: 1.04 }, proc: { type: 'heal', p: 0.04, m: 0.2 } }, 'Kutsanmış suyla dolu küçük şişe.');
g('emanet', 2, 'Tespih', '📿', { lead: 6 }, { xp: 0.12 }, 'Kehribar taneli tespih.');
g('emanet', 2, 'Sefer Haritası', '🗺️', { spd: 8 }, { march: 1.06 }, 'Yolları ve geçitleri gösteren deri harita.');
g('emanet', 2, 'Altın Haç Kolye', '✝️', { lead: 6, def: 4 }, { hp: { all: 1.05 } }, 'Mücevherli altın haç.');
g('emanet', 2, 'Fetih Fermanı', '📜', { atk: 6 }, { siege: 1.2, wallMult: 0.92 }, 'Kuşatmaya yetki veren mühürlü ferman.');
g('emanet', 2, 'Casus Mektubu', '✉️', { spd: 4, atk: 4 }, { enemyDef: 0.94 }, 'Düşmanın zayıf noktalarını anlatan mektup.');
g('emanet', 2, 'Kartal Rozeti', '🦅', { atk: 6, lead: 4 }, { first: 1.08 }, 'Hücum öncüsünün rozeti.');
g('emanet', 2, 'Şehir Anahtarı', '🗝️', { def: 4 }, { wallMult: 0.88 }, 'Teslim olmuş bir şehrin anahtarı.');
g('emanet', 2, 'Kıymetli Akik', '💎', { atk: 6, def: 6 }, { proc: { type: 'crit', p: 0.04, m: 1.5 } }, 'Uğur getirdiğine inanılan kırmızı akik.');
g('emanet', 2, 'Sancak Parçası', '🚩', { atk: 4, lead: 4 }, { atk: { all: 1.04 }, hp: { all: 1.03 } }, 'Kutsal bir sancaktan kesilmiş parça.');
g('emanet', 2, 'Usturlap', '🧭', { spd: 10 }, { march: 1.05 }, 'Yıldızlardan yön bulan pirinç alet.');
g('emanet', 2, 'Hanedan Mührü', '🔏', { lead: 14 }, { loot: 0.2 }, 'Hanedanın taş mührü.');
g('emanet', 2, 'Şifacı Çantası', '👜', { lead: 6 }, { wounded: 0.08 }, 'Merhem, sargı ve otlarla dolu çanta.');

g('emanet', 3, 'Kutsal Haç Parçası', '✝️', { lead: 14, def: 6 }, { hp: { all: 1.1 }, proc: { type: 'heal', p: 0.06, m: 0.25 } }, 'Hattin\'de el değiştiren kutsal emanet.');
g('emanet', 3, 'Halifenin Hil\'atı', '🧣', { lead: 20 }, { xp: 0.2, hp: { all: 1.04 } }, 'Halifenin onur kaftanı; taşıyana itibar kazandırır.');
g('emanet', 3, 'Sultan Mührü', '🔏', { atk: 8, def: 8, lead: 8, spd: 8 }, {}, 'Bütün emirlerin önünde eğildiği mühür.');
g('emanet', 3, 'Kudüs Anahtarı', '🗝️', { def: 8 }, { siege: 1.3, wallMult: 0.8 }, 'Kutsal şehrin kapılarını açan anahtar.');
g('emanet', 3, 'Yedi İklim Haritası', '🗺️', { spd: 16 }, { march: 1.15 }, 'Bilinen dünyanın tamamını gösteren harita.');
g('emanet', 3, 'Zafer Sancağı', '🚩', { atk: 10, lead: 6 }, { atk: { all: 1.1 }, enemyAtk: 0.92 }, 'Altında hiç yenilmemiş sancak.');
g('emanet', 3, 'Ejderha Gözü Yakut', '💎', { atk: 10 }, { proc: { type: 'crit', p: 0.08, m: 1.8 } }, 'İçinde alev dönen kan kırmızısı yakut.');
g('emanet', 3, 'Hekimlik Kitabı', '📕', { lead: 10 }, { wounded: 0.15 }, 'Büyük hekimlerin bilgisini toplayan kitap.');
g('emanet', 3, 'Savaş Davulu', '🥁', { lead: 12 }, { enemyAtk: 0.92, proc: { type: 'panic', p: 0.08, at: 0.25 } }, 'Sesi düşman saflarını dağıtan büyük davul.');
g('emanet', 3, 'Kraliyet Hazine Sandığı', '🧰', { lead: 8 }, { loot: 1, banditLoot: 0.5, proc: { type: 'plunder', p: 0.15, m: 2 } }, 'Seferin ganimetini katlayan hazine.');

// Kimlikler: yuva + kademe + sıra (ör. silah2_5)
const cnt = {};
export const GEAR = L.map((x) => { const k = `${x.slot}${x.tier}`; cnt[k] = (cnt[k] || 0) + 1; return { id: `${k}_${cnt[k]}`, ...x }; });
export const GEAR_BY_ID = Object.fromEntries(GEAR.map((x) => [x.id, x]));

// Güçlendirme: her eşya en fazla +5. Her seviye eşyanın tüm değerlerini temel hâlinin %15'i kadar artırır (+5 → ×1,75).
export const GEAR_MAX_LV = 5;
export const GEAR_UP_K = 0.15;
const UP_BASE = { 1: { gold: 300, iron: 120 }, 2: { gold: 900, iron: 360 }, 3: { gold: 2600, iron: 1000 } };
// lv → lv+1 maliyeti
export function gearUpCost(tier, lv) {
  const m = Math.pow(lv + 1, 1.4), B = UP_BASE[tier];
  return { gold: Math.round((B.gold * m) / 10) * 10, iron: Math.round((B.iron * m) / 10) * 10 };
}
const ADDITIVE = new Set(['wounded', 'loot', 'xp', 'banditLoot']);
// Güçlendirilmiş eşya tanımı (lv 0 → aynısı)
export function scaleGear(def, lv = 0) {
  if (!lv) return { ...def, lv: 0 };
  const k = 1 + GEAR_UP_K * lv, core = {}, eff = {};
  for (const [c, v] of Object.entries(def.core || {})) core[c] = Math.round(v * k);
  for (const [key, v] of Object.entries(def.eff || {})) {
    if (key === 'proc') eff.proc = { ...v, p: Math.min(0.6, Math.round(v.p * k * 1000) / 1000) };
    else if (typeof v === 'object') eff[key] = Object.fromEntries(Object.entries(v).map(([u, m]) => [u, 1 + (m - 1) * k]));
    else if (ADDITIVE.has(key)) eff[key] = v * k;
    else eff[key] = 1 + (v - 1) * k;
  }
  return { ...def, core, eff, lv };
}

// Sandıktan teçhizat çıkma: [ihtimal, [kademe ağırlıkları I, II, III], adet]
export const GEAR_DROP = {
  tahta: { p: 0.3, w: [1, 0, 0], n: 1 },
  gumus: { p: 0.55, w: [0.7, 0.3, 0], n: 1 },
  altin: { p: 1, w: [0.1, 0.75, 0.15], n: 1 },
  efsanevi: { p: 1, w: [0, 0.5, 0.5], n: 2 },
};

// Okunabilir etki metni
const P = (x) => `%${String(Math.round(x * 1000) / 10).replace('.', ',')}`;
const UNIT_TR = { all: 'tüm birlikler', piyade: 'piyade', okcu: 'okçu', suvari: 'süvari', kusatma: 'mancınık' };
const CORE_TR = { atk: 'Saldırı', def: 'Savunma', lead: 'Liderlik', spd: 'Sevk' };
export function gearLines(it) {
  const out = [];
  for (const [k, v] of Object.entries(it.core || {})) out.push(`${CORE_TR[k]} +${v}`);
  const e = it.eff || {};
  for (const [stat, nm] of [['atk', 'saldırı'], ['def', 'savunma'], ['hp', 'can']]) {
    for (const [u, m] of Object.entries(e[stat] || {})) out.push(`${UNIT_TR[u]} ${nm} +${P(m - 1)}`);
  }
  if (e.march) out.push(`yürüyüş hızı +${P(e.march - 1)}`);
  if (e.first) out.push(`ilk tur hasarı +${P(e.first - 1)}`);
  if (e.siege) out.push(`mancınık sur yıkma +${P(e.siege - 1)}`);
  if (e.wallMult) out.push(`düşman surları −${P(1 - e.wallMult)}`);
  if (e.enemyAtk) out.push(`düşman saldırısı −${P(1 - e.enemyAtk)}`);
  if (e.enemyDef) out.push(`düşman savunması −${P(1 - e.enemyDef)}`);
  if (e.wounded) out.push(`kayıpların +${P(e.wounded)}'i yaralı döner`);
  if (e.loot) out.push(`öldürülen düşman başına +${String(e.loot).replace('.', ',')} altın`);
  if (e.banditLoot) out.push(`eşkıya ganimeti +${P(e.banditLoot)}`);
  if (e.xp) out.push(`tecrübe +${P(e.xp)}`);
  const pr = e.proc;
  if (pr) {
    const t = {
      crit: `🎲 her turda ${P(pr.p)} ihtimalle verilen hasar ×${String(pr.m).replace('.', ',')}`,
      dodge: `🎲 her turda ${P(pr.p)} ihtimalle alınan hasar −${P(1 - pr.m)}`,
      pierce: `🎲 her turda ${P(pr.p)} ihtimalle düşman savunmasının ${P(pr.m)}'i delinir`,
      heal: `🎲 her turda ${P(pr.p)} ihtimalle kayıpların ${P(pr.m)}'i ayağa kalkar`,
      stun: `🎲 ${P(pr.p)} ihtimalle düşman ${UNIT_TR[pr.unit]} ilk 2 tur saldıramaz`,
      panic: `🎲 ${P(pr.p)} ihtimalle düşman, askerlerinin ${P(pr.at)}'ine düşünce kaçar`,
      plunder: `🎲 ${P(pr.p)} ihtimalle ganimet ×${pr.m} ve ek erzak`,
    }[pr.type];
    if (t) out.push(t);
  }
  return out;
}
