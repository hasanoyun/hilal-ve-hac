// Kutsal şehirler zaferi: haritanın üç bölgesine yayılmış dokuz kutsal şehir.
// Zafer için HOLY_NEED şehri aynı anda tut — her bölgeden (Batı, Orta, Doğu) en az birini içermeli —
// ve HOLY_HOLD süresince elinde kalsın. Böylece hiçbir devlet yalnızca kendi çevresiyle kazanamaz.
export const HOLY_REGIONS = {
  bati: { name: 'Batı', icon: '🌅' },
  orta: { name: 'Orta', icon: '🧭' },
  dogu: { name: 'Doğu', icon: '🌄' },
};
export const HOLY_REGION_ORDER = ['bati', 'orta', 'dogu'];
export const HOLY = [
  { name: 'Roma', region: 'bati', icon: '⛪', why: 'Papalığın merkezi' },
  { name: 'Köln', region: 'bati', icon: '⛪', why: 'Üç Kral\'ın kutsal emanetleri, Kuzey\'in büyük hac yeri' },
  { name: 'Kurtuba', region: 'bati', icon: '🕌', why: 'Endülüs\'ün Ulu Camii, Batı İslam\'ının kalbi' },
  { name: 'Konstantinopolis', region: 'orta', icon: '⛪', why: 'Ortodoksluğun merkezi, Bizans\'ın başkenti' },
  { name: 'Kiev', region: 'orta', icon: '⛪', why: 'Rus Ortodoksluğunun beşiği' },
  { name: 'Kayrevan', region: 'orta', icon: '🕌', why: 'Mağrib\'in ilk camisi, Kuzey Afrika\'nın kutsal şehri' },
  { name: 'Kudüs', region: 'dogu', icon: '✨', why: 'Üç dinin kutsal şehri; Haçlı Seferleri\'nin asıl hedefi' },
  { name: 'Dımaşk', region: 'dogu', icon: '🕌', why: 'Emevî Camii\'nin şehri, cihadın merkezi' },
  { name: 'Bağdat', region: 'dogu', icon: '🕌', why: 'Abbasi halifeliğinin merkezi' },
];
export const HOLY_NEED = 5;
export const HOLY_HOLD = 1800; // oyun saniyesi (hız ×1'de 30 dakika)
