// Standart altıgen seviyeleri: her altıgen bu 8 kademeden birindedir.
// Kaynak verimi doğrudan seviye sayısıyla orantılıdır (Sv. 300 altıgen, Sv. 1'in 300 katı verir).
// Garnizon ise kademeyle büyür ama aynı oranda değil; yoksa yüksek seviyeler hiç alınamazdı.
export const LEVELS = [1, 3, 5, 15, 25, 50, 200, 300];
export const MAX_TIER = LEVELS.length;
export const levelOf = (tier) => LEVELS[Math.max(1, Math.min(MAX_TIER, tier)) - 1];

// Kademe başına yerel garnizon (asker); yapay zekâ sarayı ve oyuncunun surları ayrıca çarpar
export const GARRISON = [28, 90, 180, 360, 560, 900, 1800, 2600];
export const garrisonOf = (tier) => GARRISON[Math.max(1, Math.min(MAX_TIER, tier)) - 1];

// Seviye başına dakikalık verim çarpanı: arazinin temel verimi × seviye × YIELD_K
export const YIELD_K = 0.6;
// Kaynak yatağı (seviye başına, yatağın kaynağında ek verim) ve şehir (seviye başına) katkıları
export const DEP_K = 0.3;
export const CITY_YIELD = { food: 1, gold: 0.8, stone: 0.4 };

// Kademe atamaları
// Şehir seviyesi (sur gücü için 4–8 kalır) → altıgen kademesi
export const CITY_TIER = { 4: 5, 5: 6, 6: 6, 7: 7, 8: 7 };
export const CAPITAL_TIER = 8;
// Kaynak yatağı seviyesi (1–5) → altıgen kademesi
export const DEP_TIER = [4, 4, 5, 5, 6];
