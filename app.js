(() => {
"use strict";
/* ===== Utilities ===== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const num = v => { if (v === '' || v == null) return null; const n = Number(String(v).replace(',', '.')); return Number.isFinite(n) ? n : null; };
const int0 = v => { const n = num(v); return n == null ? 0 : n; };
const sum = (a, f = x => x) => a.reduce((s, x) => s + (Number(f(x)) || 0), 0);
const avg = a => a.length ? sum(a) / a.length : null;
const trl = s => String(s ?? '').toLocaleLowerCase('tr');
const norm = s => trl(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
const fmtN = (n, d = 2) => n == null || !Number.isFinite(n) ? '–' : n.toLocaleString('tr-TR', { maximumFractionDigits: d });
const fmtTL = n => (n || 0).toLocaleString('tr-TR', { maximumFractionDigits: 0 }) + ' ₺';
const fmtPct = p => p == null ? '–' : '%' + Math.round(p * 100);
const plural = (n, w) => `${n} ${w}`;
const deep = o => JSON.parse(JSON.stringify(o));
const initials = n => String(n || '?').replace(/^Örnek\s*·\s*/, '').split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toLocaleUpperCase('tr');

/* dates: stored as local 'YYYY-MM-DD' strings */
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseD = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const today = () => iso(new Date());
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return iso(d); };
const weekStart = s => { const d = parseD(s || today()); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return iso(d); };
const dayIdx = s => (parseD(s).getDay() + 6) % 7;
const daysBetween = (a, b) => Math.round((parseD(b) - parseD(a)) / 864e5);
const nowHM = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const DAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
const DAYS_S = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const MONTHS_S = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const fD = s => { if (!s) return '–'; const d = parseD(s); return `${d.getDate()} ${MONTHS_S[d.getMonth()]} ${d.getFullYear()}`; };
const fDs = s => { if (!s) return '–'; const d = parseD(s); return `${d.getDate()} ${MONTHS_S[d.getMonth()]}`; };
const locD = isoStr => iso(new Date(isoStr));
const locT = isoStr => { const d = new Date(isoStr); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const fDL = s => { if (!s) return '–'; const d = parseD(s); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${DAYS[(d.getDay() + 6) % 7]}`; };
const fWeek = ws => { const a = parseD(ws), b = parseD(addDays(ws, 6)); return a.getMonth() === b.getMonth() ? `${a.getDate()}–${b.getDate()} ${MONTHS[b.getMonth()]} ${b.getFullYear()}` : `${a.getDate()} ${MONTHS_S[a.getMonth()]} – ${b.getDate()} ${MONTHS_S[b.getMonth()]} ${b.getFullYear()}`; };
const relDay = s => { const n = daysBetween(today(), s); if (n === 0) return 'bugün'; if (n === 1) return 'yarın'; if (n === -1) return 'dün'; return n > 0 ? `${n} gün sonra` : `${-n} gün önce`; };
const hmToMin = t => { if (!t) return null; const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); };
const fMin = m => { m = Math.round(m || 0); if (!m) return '0 dk'; const h = Math.floor(m / 60), r = m % 60; return h ? (r ? `${h} sa ${r} dk` : `${h} sa`) : `${r} dk`; };

/* seeded random for sample data */
const rng = seed => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

/* icons (simple strokes) */
const IC = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.8c1.7.8 2.7 2.5 3 5.2"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.2c-.5-.9-1.6-1.4-2.8-1.4-1.6 0-2.8.8-2.8 2.1 0 3 5.8 1.5 5.8 4.3 0 1.3-1.3 2.1-3 2.1-1.3 0-2.5-.6-3-1.6M12 6v1.8M12 16.3V18"/>',
  tpl: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9.5h16M9.5 9.5V20"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  left: '<path d="m15 6-6 6 6 6"/>', right: '<path d="m9 6 6 6-6 6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>', copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"/>',
  trash: '<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  screen: '<rect x="3" y="4" width="18" height="12.5" rx="1.5"/><path d="M8.5 20.5h7M12 16.5v4"/>',
  down: '<path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M4.5 20h15"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  chat: '<path d="M4.5 5.5h15v10h-8l-4.5 3.5v-3.5H4.5z"/>', chart: '<path d="M4 20V4M4 20h16M8 15l3.5-4 3 2.5L20 7"/>',
  more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'
};
const ic = (n, cls = '') => `<svg class="${cls}" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;
/* ===== Domain constants ===== */
const TONE = { tr: 'rose', mat: 'blue', fen: 'sage', sos: 'peach', dil: 'lav', gen: 'lav' };
const SUBJ_TONE = { tr: 'rose', edb: 'coral', mat: 'blue', geo: 'sky', fiz: 'lav', kim: 'mint', biy: 'sage', tar: 'yellow', cog: 'peach', fel: 'lilac', din: 'coral', ydt: 'lilac', gen: 'gray' };
const TONES = ['sage', 'blue', 'rose', 'lav', 'peach', 'sky', 'mint', 'yellow', 'coral', 'lilac'];
const SUBJECTS = [
  ['tyt-tr', 'TYT Türkçe', 'tr', 'Türkçe'], ['tyt-mat', 'TYT Matematik', 'mat', 'Mat'], ['tyt-geo', 'TYT Geometri', 'mat', 'Geo'],
  ['tyt-fiz', 'TYT Fizik', 'fen', 'Fizik'], ['tyt-kim', 'TYT Kimya', 'fen', 'Kimya'], ['tyt-biy', 'TYT Biyoloji', 'fen', 'Biyo'],
  ['tyt-tar', 'TYT Tarih', 'sos', 'Tarih'], ['tyt-cog', 'TYT Coğrafya', 'sos', 'Coğ'], ['tyt-fel', 'TYT Felsefe', 'sos', 'Felsefe'], ['tyt-din', 'TYT Din Kültürü', 'sos', 'Din'],
  ['ayt-mat', 'AYT Matematik', 'mat', 'Mat'], ['ayt-geo', 'AYT Geometri', 'mat', 'Geo'], ['ayt-fiz', 'AYT Fizik', 'fen', 'Fizik'], ['ayt-kim', 'AYT Kimya', 'fen', 'Kimya'], ['ayt-biy', 'AYT Biyoloji', 'fen', 'Biyo'],
  ['ayt-edb', 'AYT Edebiyat', 'tr', 'Edebiyat'], ['ayt-tar', 'AYT Tarih', 'sos', 'Tarih'], ['ayt-cog', 'AYT Coğrafya', 'sos', 'Coğ'], ['ayt-fel', 'AYT Felsefe Grubu', 'sos', 'Felsefe'], ['ayt-din', 'AYT Din Kültürü', 'sos', 'Din'],
  ['ydt', 'YDT Yabancı Dil', 'dil', 'YDT'], ['gen', 'Genel / Deneme', 'gen', 'Genel']
].map(([k, n, g, s]) => ({ k, n, g, s, tone: SUBJ_TONE[k.replace(/^(tyt|ayt)-/, '')] || TONE[g], lvl: k.startsWith('ayt') ? 'AYT' : k.startsWith('tyt') ? 'TYT' : '' }));
const SUBJ = Object.fromEntries(SUBJECTS.map(s => [s.k, s]));
const subjName = k => SUBJ[k]?.n || k || 'Ders yok';
const subjTone = k => SUBJ[k]?.tone || 'gray';

const CURR = {
  'tyt-tr': 'Sözcükte Anlam|Cümlede Anlam|Paragraf|Ses Bilgisi|Yazım Kuralları|Noktalama İşaretleri|Sözcük Yapısı|İsim ve Sıfat|Zamir ve Zarf|Edat, Bağlaç, Ünlem|Fiiller ve Ek Fiil|Fiilimsiler|Cümlenin Ögeleri|Cümle Türleri|Anlatım Bozukluğu',
  'tyt-mat': 'Temel Kavramlar|Sayı Basamakları|Bölme ve Bölünebilme|EBOB–EKOK|Rasyonel Sayılar|Basit Eşitsizlikler|Mutlak Değer|Üslü Sayılar|Köklü Sayılar|Çarpanlara Ayırma|Oran–Orantı|Denklem Çözme|Sayı ve Kesir Problemleri|Yaş Problemleri|Yüzde, Kâr–Zarar|Karışım Problemleri|Hareket Problemleri|İşçi ve Havuz Problemleri|Grafik Problemleri|Kümeler|Mantık|Fonksiyonlar|Polinomlar|2. Dereceden Denklemler|Permütasyon|Kombinasyon|Olasılık|Veri ve İstatistik',
  'tyt-geo': 'Doğruda ve Üçgende Açılar|Dik Üçgen|İkizkenar ve Eşkenar Üçgen|Üçgende Alan|Üçgende Benzerlik|Açıortay ve Kenarortay|Çokgenler|Dörtgenler|Çember ve Daire|Analitik Geometri|Katı Cisimler',
  'tyt-fiz': 'Fizik Bilimine Giriş|Madde ve Özellikleri|Hareket ve Kuvvet|İş, Güç ve Enerji|Isı ve Sıcaklık|Elektrostatik|Elektrik Akımı ve Devreler|Manyetizma|Basınç|Kaldırma Kuvveti|Dalgalar|Optik',
  'tyt-kim': 'Kimya Bilimi|Atom ve Periyodik Sistem|Kimyasal Türler Arası Etkileşimler|Maddenin Halleri|Doğa ve Kimya|Kimyanın Temel Kanunları|Mol Kavramı|Kimyasal Tepkimeler|Karışımlar|Asitler, Bazlar ve Tuzlar|Kimya Her Yerde',
  'tyt-biy': 'Canlıların Ortak Özellikleri|Canlıların Temel Bileşenleri|Hücre ve Organeller|Madde Geçişleri|Canlıların Sınıflandırılması|Hücre Bölünmeleri|Kalıtım|Ekosistem Ekolojisi',
  'tyt-tar': 'Tarih ve Zaman|İlk Çağ Uygarlıkları|İlk Türk Devletleri|İslam Tarihi|Türk–İslam Devletleri|Osmanlı Kuruluş ve Yükselme|Osmanlı Duraklama ve Gerileme|20. Yüzyıl Başında Osmanlı|Milli Mücadele|Atatürk İlke ve İnkılapları',
  'tyt-cog': 'Doğa ve İnsan|Dünyanın Şekli ve Hareketleri|Harita Bilgisi|İklim Bilgisi|Yer Şekilleri|Nüfus|Göç|Ekonomik Faaliyetler|Bölgeler|Doğal Afetler',
  'tyt-fel': 'Felsefeye Giriş|Bilgi Felsefesi|Varlık Felsefesi|Ahlak Felsefesi|Sanat Felsefesi|Din Felsefesi|Siyaset Felsefesi|Bilim Felsefesi',
  'tyt-din': 'Bilgi ve İnanç|Din ve İslam|İslam ve İbadet|Ahlak ve Değerler|Hz. Muhammed|Vahiy ve Akıl|İslam Düşüncesinde Yorumlar',
  'ayt-mat': 'Fonksiyonlar|Polinomlar|2. Dereceden Denklemler|Eşitsizlikler|Parabol|Trigonometri|Logaritma|Diziler|Limit ve Süreklilik|Türev|Türev Uygulamaları|İntegral|Karmaşık Sayılar|Permütasyon–Kombinasyon–Binom|Olasılık',
  'ayt-geo': 'Açılar ve Üçgenler|Çokgenler ve Dörtgenler|Çember ve Daire|Analitik Geometri|Dönüşümler|Çemberin Analitiği|Katı Cisimler',
  'ayt-fiz': 'Vektörler|Bağıl Hareket|Newton Yasaları|Bir Boyutta Hareket|Atışlar|İş ve Enerji|İtme ve Momentum|Tork ve Denge|Kütle Merkezi|Basit Makineler|Elektrik Alan ve Potansiyel|Kondansatörler|Manyetizma ve İndüksiyon|Alternatif Akım ve Transformatörler|Çembersel Hareket|Basit Harmonik Hareket|Dalga Mekaniği|Atom Fiziği ve Radyoaktivite|Modern Fizik|Modern Fiziğin Uygulamaları',
  'ayt-kim': 'Modern Atom Teorisi|Gazlar|Sıvı Çözeltiler|Kimyasal Tepkimelerde Enerji|Tepkime Hızı|Kimyasal Denge|Asit–Baz Dengesi|Çözünürlük Dengesi|Elektrokimya|Karbon Kimyasına Giriş|Organik Bileşikler|Enerji Kaynakları',
  'ayt-biy': 'Sinir Sistemi|Endokrin Sistem|Duyu Organları|Destek ve Hareket Sistemi|Sindirim Sistemi|Dolaşım ve Bağışıklık|Solunum Sistemi|Boşaltım Sistemi|Üreme ve Gelişim|Komünite ve Popülasyon Ekolojisi|Genden Proteine|Canlılarda Enerji Dönüşümleri|Bitki Biyolojisi',
  'ayt-edb': 'Anlam Bilgisi|Şiir Bilgisi|Edebi Sanatlar|Metin Türleri|İslamiyet Öncesi Türk Edebiyatı|Geçiş Dönemi|Divan Edebiyatı|Halk Edebiyatı|Tanzimat Edebiyatı|Servet-i Fünun ve Fecr-i Ati|Milli Edebiyat|Cumhuriyet Dönemi|Edebi Akımlar',
  'ayt-tar': 'Tarih Bilimi|İlk ve Orta Çağ|Türk–İslam Tarihi|Osmanlı Kültür ve Medeniyeti|Avrupa Tarihi|18–19. Yüzyıl Osmanlı|20. Yüzyıl Başlarında Osmanlı|Milli Mücadele|Atatürkçülük|İki Savaş Arası Dönem|II. Dünya Savaşı|Soğuk Savaş|Yumuşama ve Sonrası|Küreselleşen Dünya',
  'ayt-cog': 'Ekosistem|Nüfus Politikaları|Türkiye Ekonomisi|Türkiye\'nin İşlevsel Bölgeleri|Küresel Ticaret|Bölgeler ve Ülkeler|Çevre ve Toplum',
  'ayt-fel': 'Mantık|Psikoloji|Sosyoloji|Felsefe Tarihi',
  'ayt-din': 'Dünya ve Ahiret|Kuran\'a Göre Hz. Muhammed|İnançla İlgili Meseleler|Yahudilik ve Hristiyanlık|İslam ve Bilim|Anadolu\'da İslam',
  'ydt': 'Kelime Bilgisi|Dil Bilgisi|Cloze Test|Cümle Tamamlama|Çeviri|Paragraf|Diyalog|Paragrafta Anlam Bütünlüğü',
  'gen': 'TYT Denemesi|AYT Denemesi|Branş Denemesi|Deneme Analizi'
};
for (const k in CURR) CURR[k] = CURR[k].split('|');

const TOPIC_ST = [
  ['none', 'Başlanmadı', 'gray'], ['wip', 'Çalışılıyor', 'blue'], ['done', 'Konu tamam', 'sage'],
  ['q', 'Soru çözümü gerek', 'peach'], ['rev', 'Tekrar gerek', 'rose'], ['ok', 'Öğrenildi', 'lav']
];
const TST = Object.fromEntries(TOPIC_ST.map(([k, n, t]) => [k, { n, t }]));

const KINDS = ['Soru çözümü', 'Konu çalışması', 'Konu tekrarı', 'Konu taraması', 'Deneme', 'Video ders', 'Okuma', 'Diğer'];

const EXAM_SEC = {
  TYT: [['tr', 'Türkçe', 40, ['tyt-tr']], ['sos', 'Sosyal', 20, ['tyt-tar', 'tyt-cog', 'tyt-fel', 'tyt-din']], ['mat', 'Matematik', 40, ['tyt-mat', 'tyt-geo']], ['fen', 'Fen', 20, ['tyt-fiz', 'tyt-kim', 'tyt-biy']]],
  AYT: [['mat', 'Matematik', 40, ['ayt-mat', 'ayt-geo']], ['fiz', 'Fizik', 14, ['ayt-fiz']], ['kim', 'Kimya', 13, ['ayt-kim']], ['biy', 'Biyoloji', 13, ['ayt-biy']],
    ['edb', 'Edebiyat', 24, ['ayt-edb']], ['tar1', 'Tarih-1', 10, ['ayt-tar']], ['cog1', 'Coğrafya-1', 6, ['ayt-cog']],
    ['tar2', 'Tarih-2', 11, ['ayt-tar']], ['cog2', 'Coğrafya-2', 11, ['ayt-cog']], ['fel', 'Felsefe Grubu', 12, ['ayt-fel']], ['din', 'Din Kültürü', 6, ['ayt-din']], ['ydt', 'Yabancı Dil', 80, ['ydt']]]
};
const ALAN = { SAY: ['mat', 'fiz', 'kim', 'biy'], EA: ['mat', 'edb', 'tar1', 'cog1'], 'SÖZ': ['edb', 'tar1', 'cog1', 'tar2', 'cog2', 'fel', 'din'], 'DİL': ['ydt'] };
const ALANS = ['SAY', 'EA', 'SÖZ', 'DİL', 'TYT'];
const secDef = (type, key) => (EXAM_SEC[type] || []).find(s => s[0] === key);
const SEC_COLORS = ['var(--sage)', 'var(--blue)', 'var(--rose)', 'var(--peach)', 'var(--lav)', 'var(--ink3)'];

const ERR_REASONS = [['bilgi', 'Bilgi eksikliği'], ['konu', 'Konu eksiği'], ['dikkat', 'Dikkat hatası'], ['islem', 'İşlem hatası'], ['zaman', 'Zaman yönetimi'], ['anlama', 'Soruyu yanlış anlama'], ['yorum', 'Yorumlama problemi'], ['strateji', 'Strateji hatası']];
const ERR = Object.fromEntries(ERR_REASONS);

const EDU = ['9. sınıf', '10. sınıf', '11. sınıf', '12. sınıf', 'Mezun'];
const MT_VIDEO = 'Görüntülü program görüşmesi', MT_VOICE = 'Sesli görüşme';
const MEET_TYPES = [MT_VIDEO, MT_VOICE, 'Diğer'];
const meetTypeOpts = cur => [...MEET_TYPES, ...(cur && !MEET_TYPES.includes(cur) ? [cur] : [])].map(t => opt(t, t, cur || MT_VIDEO)).join('');
const meetShort = t => t === MT_VIDEO ? 'Görüntülü' : t === MT_VOICE ? 'Sesli' : (t || 'Görüşme');
const MEET_ST = { planned: ['Planlandı', 'blue'], done: ['Yapıldı', 'sage'], missed: ['Gelmedi', 'rose'], cancelled: ['İptal', 'gray'] };
const EVENT_TYPES = { reminder: ['Hatırlatma', 'peach'], exam: ['Sınav', 'rose'], prep: ['Program hazırlama', 'sage'], deneme: ['Deneme', 'lav'], other: ['Diğer', 'blue'] };
const HW_ST = { open: ['Verildi', 'blue'], done: ['Tamamlandı', 'sage'], partial: ['Kısmen', 'peach'], skip: ['Yapılmadı', 'rose'] };
const RES_ST = { plan: ['Başlanacak', 'gray'], wip: ['Devam ediyor', 'blue'], done: ['Bitti', 'sage'], drop: ['Bırakıldı', 'rose'] };
const ST_STU = { active: ['Aktif', 'sage'], passive: ['Pasif', 'peach'], archived: ['Arşiv', 'gray'] };

const DEFAULT_MEET_TEMPLATES = [
  { id: 'std', name: 'Standart haftalık görüşme', f: { general: 'Genel durum: \nUyku / düzen: ', prevEval: 'İyi gidenler: \nAksayanlar: ', newGoals: '1. \n2. \n3. ', nextTopics: '' } },
  { id: 'deneme', name: 'Deneme sonrası analiz', f: { examEval: 'Netler: \nEn çok kayıp yaşanan ders: \nTekrar eden hata türü: \nZaman yönetimi: ', newGoals: 'Eksik kapatma planı: ' } },
  { id: 'mot', name: 'Motivasyon düşüklüğü', f: { general: 'Öğrencinin anlattığı durum: \nTetikleyiciler: ', newGoals: 'Küçük ve ölçülebilir hedef: \nÖdül / mola düzeni: ', nextTopics: 'Motivasyon takibi' } },
  { id: 'ilk', name: 'İlk tanışma görüşmesi', f: { general: 'Hedef ve beklentiler: \nMevcut çalışma düzeni: \nGüçlü / zayıf dersler: \nKaynaklar: ', newGoals: 'İlk hafta hedefleri: ' } }
];
/* ===== Store: cloud (artifact db) with local fallback ===== */
const KINDS_DB = ['student', 'plan', 'exam', 'meeting', 'event', 'resource', 'homework', 'payment', 'template', 'settings', 'prog', 'wrong', 'chrono'];
const S = {}; KINDS_DB.forEach(k => S[k] = {});
const DEFAULT_SETTINGS = { id: 'main', coachName: '', defaultFee: 500, meetFee: 500, theme: 'light', defaultDuration: 45, exams: [], meetTemplates: null, lastBackup: null };
const settings = () => ({ ...DEFAULT_SETTINGS, ...(S.settings.main || {}) });

const Store = {
  mode: 'loading', col: null, pending: 0, error: null, loaded: false,
  queue: {}, running: {}, listeners: [],
  key: (kind, id) => `${kind}:${id}`,
  async init() {
    let db = null, user = null, id = null;
    try {
      if (window.claude && typeof window.claude.use === 'function') {
        db = await claude.use('db');
        user = await claude.use('user');
        id = user ? await user.id() : null;
      }
    } catch (e) { db = null; }
    if (db && id) {
      this.mode = 'cloud';
      this.col = db.collection('data/users/' + id);
      await new Promise(res => {
        let first = true;
        const timer = setTimeout(() => { if (first) { first = false; this.error = 'Veriler henüz ulaşılamadı; bağlantınızı kontrol edin.'; res(); } }, 10000);
        this.unsub = this.col.onSnapshot(snap => {
          this.applyDocs(snap.docs.map(d => d.data()).filter(Boolean), snap.docChanges ? snap.docChanges() : null);
          if (!snap.metadata.fromCache) { clearTimeout(timer); this.error = null; }
          this.loaded = true;
          if (first) { first = false; res(); } else this.emit();
        }, err => { clearTimeout(timer); this.error = 'Veri bağlantısı kesildi (' + (err?.code || 'bilinmiyor') + '). Sayfayı yenilemeniz gerekebilir.'; this.loaded = true; if (first) { first = false; res(); } else this.emit(); });
      });
    } else {
      this.mode = 'local';
      try { const raw = localStorage.getItem('yks-koc-v1'); if (raw) this.applyDocs(Object.values(JSON.parse(raw))); } catch (e) { this.error = 'Tarayıcı depolaması kullanılamıyor; veriler sayfa kapanınca kaybolur.'; }
      this.loaded = true;
    }
  },
  applyDocs(docs, changes) {
    if (changes) {
      let remote = false;
      for (const ch of changes) {
        const d = ch.doc.data(); if (!d || !d.kind || !S[d.kind]) continue;
        if (ch.type === 'removed') { if (S[d.kind][d.id]) { delete S[d.kind][d.id]; remote = true; } continue; }
        const cur = S[d.kind][d.id];
        if (this.queue[this.key(d.kind, d.id)] !== undefined || this.running[this.key(d.kind, d.id)]) continue; // our own write in flight wins
        if (!cur || cur.updatedAt !== d.updatedAt) { S[d.kind][d.id] = deep(d); remote = true; }
      }
      this.remoteChanged = remote;
      return;
    }
    KINDS_DB.forEach(k => S[k] = {});
    for (const d of docs) if (d && d.kind && S[d.kind]) S[d.kind][d.id] = deep(d);
  },
  on(fn) { this.listeners.push(fn); },
  emit() { if (this.remoteChanged === false) return; this.remoteChanged = false; this.listeners.forEach(f => f()); },
  status() {
    if (this.mode === 'local') return ['local', 'Yerel mod (bu tarayıcı)'];
    if (this.error) return ['err', 'Bağlantı sorunu'];
    if (this.pending > 0) return ['busy', 'Kaydediliyor…'];
    return ['ok', 'Bulutta kayıtlı'];
  },
  persistLocal() {
    if (this.mode !== 'local') return;
    const all = {};
    KINDS_DB.forEach(k => Object.values(S[k]).forEach(d => all[this.key(k, d.id)] = d));
    try { localStorage.setItem('yks-koc-v1', JSON.stringify(all)); } catch (e) { toast('Tarayıcı depolaması dolu veya kapalı. Hemen yedek alın.', { err: true }); }
  },
  async flush(k) {
    if (this.running[k]) return;
    this.running[k] = true;
    while (this.queue[k] !== undefined) {
      const body = this.queue[k]; delete this.queue[k];
      try {
        const ref = this.col.doc(k);
        if (body === null) await ref.delete(); else await ref.set(body);
      } catch (e) {
        if (e?.code === 'unavailable') { await new Promise(r => setTimeout(r, 600 + Math.random() * 900)); try { const ref = this.col.doc(k); if (body === null) await ref.delete(); else await ref.set(body); } catch (e2) { this.fail(e2); } }
        else this.fail(e);
      }
      this.pending = Math.max(0, this.pending - 1);
    }
    this.running[k] = false;
    refreshSync();
  },
  fail(e) {
    const code = e?.code;
    if (code === 'quota_exceeded') toast('Depolama sınırına ulaşıldı. Çöp kutusunu boşaltın veya eski kayıtları temizleyin.', { err: true, ms: 9000 });
    else if (code === 'revoked') { this.error = 'Bu sayfanın veri erişimi kapandı.'; toast(this.error, { err: true }); }
    else toast('Kaydedilemedi (' + (code || 'hata') + '). Değişiklik bu oturumda duruyor; tekrar deneyin.', { err: true, ms: 7000 });
  },
  write(kind, obj) {
    S[kind][obj.id] = obj;
    if (this.mode === 'cloud') {
      const k = this.key(kind, obj.id);
      if (this.queue[k] === undefined) this.pending++;
      this.queue[k] = JSON.parse(JSON.stringify(obj));
      this.flush(k); refreshSync();
    } else this.persistLocal();
  },
  hardDelete(kind, id) {
    delete S[kind][id];
    if (this.mode === 'cloud') { const k = this.key(kind, id); if (this.queue[k] === undefined) this.pending++; this.queue[k] = null; this.flush(k); refreshSync(); }
    else this.persistLocal();
  }
};

/* entity helpers */
function save(kind, obj, silent) {
  const now = new Date().toISOString();
  const o = { ...obj, kind, id: obj.id || uid(), updatedAt: now };
  if (!o.createdAt) o.createdAt = now;
  Store.write(kind, o);
  return o;
}
function softDelete(kind, id) { const o = S[kind][id]; if (!o) return; save(kind, { ...o, deletedAt: new Date().toISOString() }); }
function restore(kind, id) { const o = S[kind][id]; if (!o) return; const c = { ...o }; delete c.deletedAt; save(kind, c); }
const all = kind => Object.values(S[kind]).filter(o => !o.deletedAt);
const get = (kind, id) => { const o = S[kind][id]; return o && !o.deletedAt ? o : null; };
const byStudent = (kind, sid) => all(kind).filter(o => o.studentId === sid);
const activeStudents = () => all('student').filter(s => (s.status || 'active') === 'active').sort((a, b) => a.name.localeCompare(b.name, 'tr'));
const planId = (sid, ws) => `${sid}-${ws.replace(/-/g, '')}`;
const getPlan = (sid, ws) => get('plan', planId(sid, ws));
const plansOf = sid => byStudent('plan', sid).sort((a, b) => a.weekStart < b.weekStart ? 1 : -1);
const examsOf = sid => byStudent('exam', sid).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : (a.createdAt < b.createdAt ? 1 : -1));
const meetingsOf = sid => byStudent('meeting', sid).sort((a, b) => (a.date + (a.time || '')) < (b.date + (b.time || '')) ? 1 : -1);
/* ===== Calculations (pure, from stored data only) ===== */
function taskProg(t) {
  if (t.status === 'done') return 1;
  if (t.status === 'partial') {
    if (t.questions > 0 && t.doneQuestions != null) return clamp(t.doneQuestions / t.questions, 0, 1);
    if (t.minutes > 0 && t.doneMinutes != null) return clamp(t.doneMinutes / t.minutes, 0, 1);
    return 0.5;
  }
  return 0;
}
const taskDoneQ = t => t.status === 'done' ? (t.questions || 0) : t.status === 'partial' ? (t.doneQuestions ?? Math.round((t.questions || 0) * taskProg(t))) : 0;
const taskDoneM = t => t.status === 'done' ? (t.doneMinutes ?? t.minutes ?? 0) : t.status === 'partial' ? (t.doneMinutes ?? Math.round((t.minutes || 0) * taskProg(t))) : 0;

function taskStats(tasks) {
  const n = tasks.length;
  return {
    n, done: tasks.filter(t => t.status === 'done').length, partial: tasks.filter(t => t.status === 'partial').length,
    pct: n ? sum(tasks, taskProg) / n : null,
    q: sum(tasks, t => t.questions), qd: sum(tasks, taskDoneQ),
    m: sum(tasks, t => t.minutes), md: sum(tasks, taskDoneM)
  };
}
function planStats(plan, uptoDay) {
  const tasks = (plan?.tasks || []).filter(t => uptoDay == null || t.day <= uptoDay);
  return taskStats(tasks);
}
/* current-week stats: count only days up to today when the week is in progress */
function weekProgress(sid, ws = weekStart()) {
  const p = getPlan(sid, ws); if (!p || !p.tasks?.length) return null;
  const isCur = ws === weekStart();
  return { ...planStats(p, isCur ? dayIdx(today()) : null), all: planStats(p), plan: p, toDate: isCur };
}

/* exams */
const blank = v => v === '' || v == null;
function secNet(s) { if (!s || (blank(s.d) && blank(s.y))) return null; return int0(s.d) - int0(s.y) / 4; }
function examSecs(e) {
  if (e.type === 'BRANS') return [[e.branchKey || 'br', subjName(e.branchSubject), e.branchCount || 0]];
  return (EXAM_SEC[e.type] || []).filter(s => secNet(e.sections?.[s[0]]) != null);
}
function examNet(e) {
  if (!e) return null;
  if (e.type === 'BRANS') return secNet(e.branch);
  const vals = Object.values(e.sections || {}).map(secNet).filter(v => v != null);
  return vals.length ? sum(vals) : null;
}
const examLabel = e => e.type === 'BRANS' ? 'Branş · ' + subjName(e.branchSubject) : e.type;

/* risk & attention */
function riskOf(st) {
  const flags = [];
  const ws = weekStart(), wd = dayIdx(today());
  if (!getPlan(st.id, ws)?.tasks?.length && wd >= 1) flags.push({ lvl: 2, t: 'Bu haftanın programı yok' });
  const past = plansOf(st.id).filter(p => p.weekStart < ws && p.tasks?.length).slice(0, 2);
  if (past.length === 2) {
    const ps = past.map(p => planStats(p).pct);
    if (ps.every(p => p < 0.5)) flags.push({ lvl: 2, t: `Son iki haftada tamamlama düşük (${ps.map(fmtPct).reverse().join(' → ')})` });
    else if (ps[0] < 0.6) flags.push({ lvl: 1, t: `Geçen hafta tamamlama ${fmtPct(ps[0])}` });
  }
  const ex = examsOf(st.id).filter(e => e.type === 'TYT').slice(0, 3).map(examNet);
  if (ex.length === 3 && ex.every(v => v != null) && ex[0] < ex[1] && ex[1] < ex[2]) flags.push({ lvl: 2, t: `Son 3 TYT denemesinde düşüş (${ex.slice().reverse().map(v => fmtN(v, 1)).join(' → ')})` });
  const lastDone = meetingsOf(st.id).find(m => m.status === 'done');
  const gap = lastDone ? daysBetween(lastDone.date, today()) : null;
  if (gap != null && gap > 10) flags.push({ lvl: gap > 17 ? 2 : 1, t: `${gap} gündür görüşme yapılmadı` });
  if (!lastDone && daysBetween(st.createdAt ? locD(st.createdAt) : today(), today()) > 7) flags.push({ lvl: 1, t: 'Henüz görüşme kaydı yok' });
  if (lastDone && lastDone.motivation && lastDone.motivation <= 2) flags.push({ lvl: 1, t: `Son görüşmede motivasyon düşük (${lastDone.motivation}/5)` });
  const missed = meetingsOf(st.id).filter(m => m.status === 'missed' && daysBetween(m.date, today()) <= 30).length;
  if (missed >= 2) flags.push({ lvl: 1, t: `Son 30 günde ${missed} görüşmeye katılmadı` });
  const hw = byStudent('homework', st.id).filter(h => h.status === 'open' && h.due && h.due < today()).length;
  if (hw) flags.push({ lvl: 1, t: `${hw} ödevin teslim tarihi geçti` });
  const score = sum(flags, f => f.lvl);
  return { flags, level: score >= 3 ? 'risk' : score >= 1 ? 'watch' : 'ok' };
}
const RISK_L = { risk: ['Risk', 'bad'], watch: ['Takip', 'warn'], ok: ['Yolunda', 'sage'] };

/* balances */
function financeOf(st) {
  const fee = num(st.fee) ?? settings().defaultFee ?? 0;
  const meets = meetingsOf(st.id).filter(m => m.status === 'done' && m.billable !== false);
  const charges = byStudent('payment', st.id).filter(p => p.type === 'charge');
  const pays = byStudent('payment', st.id).filter(p => p.type !== 'charge');
  const earned = (st.billing === 'manual' ? 0 : sum(meets, m => num(m.fee) ?? fee)) + sum(charges, c => c.amount);
  const paid = sum(pays, p => p.amount);
  return { fee, meets, charges, pays, earned, paid, due: earned - paid };
}

/* subject-level breakdown of tasks over plans */
function subjectBreakdown(plans) {
  const m = {};
  for (const p of plans) for (const t of p.tasks || []) {
    const k = t.subject || 'gen'; const r = m[k] || (m[k] = { k, tasks: [], weeks: {} });
    r.tasks.push(t); (r.weeks[p.weekStart] = r.weeks[p.weekStart] || []).push(t);
  }
  return Object.values(m).map(r => ({ ...r, ...taskStats(r.tasks) })).sort((a, b) => b.n - a.n);
}
function postponed(plans) {
  const m = {};
  for (const p of plans) if (p.weekStart < weekStart()) for (const t of p.tasks || []) if (t.status !== 'done' && t.topic) {
    const k = (t.subject || '') + '|' + trl(t.topic.trim());
    const r = m[k] || (m[k] = { subject: t.subject, topic: t.topic.trim(), count: 0, weeks: new Set() });
    r.count++; r.weeks.add(p.weekStart);
  }
  return Object.values(m).filter(r => r.weeks.size >= 2).sort((a, b) => b.weeks.size - a.weeks.size || b.count - a.count);
}
function errorAgg(exams) {
  const byReason = {}, byTopic = {};
  for (const e of exams) for (const r of e.errors || []) {
    const c = int0(r.count) || 1;
    byReason[r.reason] = (byReason[r.reason] || 0) + c;
    const k = (r.subject || '') + '|' + trl((r.topic || '').trim()) + '|' + r.reason;
    const x = byTopic[k] || (byTopic[k] = { subject: r.subject, topic: (r.topic || '').trim(), reason: r.reason, count: 0, exams: new Set() });
    x.count += c; x.exams.add(e.id);
  }
  return { byReason, recurring: Object.values(byTopic).filter(x => x.exams.size >= 2).sort((a, b) => b.exams.size - a.exams.size || b.count - a.count), all: Object.values(byTopic) };
}
function pearson(xs, ys) {
  const n = xs.length; if (n < 4) return null;
  const mx = avg(xs), my = avg(ys); let a = 0, b = 0, c = 0;
  for (let i = 0; i < n; i++) { a += (xs[i] - mx) * (ys[i] - my); b += (xs[i] - mx) ** 2; c += (ys[i] - my) ** 2; }
  return b && c ? a / Math.sqrt(b * c) : null;
}

/* rule-based insights, every sentence backed by stored numbers */
function insights(st, plans, exams) {
  const out = [];
  const past = plans.filter(p => p.weekStart < weekStart() && p.tasks?.length).sort((a, b) => a.weekStart < b.weekStart ? -1 : 1);
  const last3 = past.slice(-3);
  if (last3.length === 3) {
    for (const sb of subjectBreakdown(last3)) {
      const seq = last3.map(p => { const ts = (p.tasks || []).filter(t => (t.subject || 'gen') === sb.k); return ts.length ? taskStats(ts).pct : null; });
      if (seq.every(v => v != null) && seq[0] > seq[1] && seq[1] > seq[2] && seq[2] < 0.7) {
        out.push({ lvl: 'bad', t: `Son üç haftadır ${subjName(sb.k)} tamamlama oranı düşüyor (${seq.map(fmtPct).join(' → ')}). Bu derse ayrılan yük ve süre gözden geçirilebilir.` });
      }
    }
  }
  if (past.length >= 2) {
    const recent = past.slice(-4); const pc = avg(recent.map(p => planStats(p).pct));
    if (pc >= 0.9) out.push({ lvl: 'ok', t: `Son ${recent.length} haftanın ortalama tamamlama oranı ${fmtPct(pc)}. Program yükü kademeli olarak artırılabilir.` });
    else if (pc < 0.6) out.push({ lvl: 'bad', t: `Son ${recent.length} haftanın ortalama tamamlama oranı ${fmtPct(pc)}. Programlar öğrencinin mevcut temposu için fazla yüklü olabilir.` });
    else out.push({ lvl: 'info', t: `Son ${recent.length} haftanın ortalama tamamlama oranı ${fmtPct(pc)}.` });
  }
  const pp = postponed(plans).slice(0, 3);
  for (const p of pp) out.push({ lvl: 'warn', t: `“${p.topic}” (${subjName(p.subject)}) ${p.weeks.size} farklı haftada tamamlanmadan kaldı.` });
  for (const type of ['TYT', 'AYT']) {
    const ex = exams.filter(e => e.type === type).sort((a, b) => a.date < b.date ? -1 : 1);
    if (ex.length >= 4) {
      const a = ex.slice(-4, -2), b = ex.slice(-2);
      for (const [key, name] of EXAM_SEC[type]) {
        const va = a.map(e => secNet(e.sections?.[key])).filter(v => v != null), vb = b.map(e => secNet(e.sections?.[key])).filter(v => v != null);
        if (va.length === 2 && vb.length === 2) {
          const d = avg(vb) - avg(va);
          if (Math.abs(d) >= 2) out.push({ lvl: d > 0 ? 'ok' : 'bad', t: `${type} ${name}: son iki denemenin ortalaması önceki ikiye göre ${d > 0 ? '+' : ''}${fmtN(d, 1)} net ${d > 0 ? 'arttı' : 'azaldı'} (${fmtN(avg(va), 1)} → ${fmtN(avg(vb), 1)}).` });
        }
      }
    }
  }
  const ea = errorAgg(exams); const tot = sum(Object.values(ea.byReason));
  if (tot >= 8) { const [r, c] = Object.entries(ea.byReason).sort((a, b) => b[1] - a[1])[0]; out.push({ lvl: 'warn', t: `Kaydedilen ${tot} yanlışın ${c} tanesi (${fmtPct(c / tot)}) “${ERR[r]}” kaynaklı.` }); }
  for (const r of ea.recurring.slice(0, 2)) out.push({ lvl: 'warn', t: `${subjName(r.subject)}${r.topic ? ' · ' + r.topic : ''}: “${ERR[r.reason]}” ${r.exams.size} denemede tekrar etti.` });
  const pairs = corrPairs(plans, exams);
  if (pairs.length >= 4) { const r = pearson(pairs.map(p => p[0]), pairs.map(p => p[1])); if (r != null) out.push({ lvl: 'info', t: `Haftalık tamamlama oranı ile o hafta ya da takip eden haftadaki TYT neti arasında ${Math.abs(r) < 0.3 ? 'belirgin bir ilişki görülmüyor' : r > 0 ? 'pozitif yönde bir ilişki var' : 'negatif yönde bir ilişki var'} (r = ${fmtN(r, 2)}, ${pairs.length} eşleşme).` }); }
  return out;
}
function corrPairs(plans, exams) {
  const pairs = [];
  for (const p of plans) {
    if (!p.tasks?.length || p.weekStart >= weekStart()) continue;
    const e = exams.filter(e => e.type === 'TYT' && e.date >= p.weekStart && e.date <= addDays(p.weekStart, 13)).sort((a, b) => a.date < b.date ? -1 : 1)[0];
    const n = e && examNet(e); if (n != null) pairs.push([planStats(p).pct, n]);
  }
  return pairs;
}

/* topic statuses */
const topicKey = (subj, topic) => subj + '|' + topic;
function topicsOf(st, subj) { return [...(CURR[subj] || []), ...((st.customTopics || {})[subj] || [])]; }
function matchTopic(subj, text) {
  if (!subj || !text) return null; const n = norm(text);
  return (CURR[subj] || []).find(t => norm(t) === n) || (CURR[subj] || []).find(t => n.length > 3 && (norm(t).includes(n) || n.includes(norm(t)))) || null;
}
/* ===== UI primitives ===== */
const A = {};            // click actions: data-a="name"
const CH = {};           // chart configs by id
let chartSeq = 0;

function toast(msg, o = {}) {
  const box = $('#toasts'); const el = document.createElement('div');
  el.className = 'toast' + (o.err ? ' err' : '');
  el.innerHTML = `<span>${esc(msg)}</span>${o.action ? `<button type="button">${esc(o.action)}</button>` : ''}`;
  if (o.action) el.querySelector('button').onclick = () => { o.onAction?.(); el.remove(); };
  box.appendChild(el); setTimeout(() => el.remove(), o.ms || (o.action ? 6500 : 2800));
}

/* modal stack */
const modals = [];
function openModal({ title, body, foot = '', size = '', onMount, onClose, cls = '' }) {
  const scrim = document.createElement('div'); scrim.className = 'scrim';
  scrim.innerHTML = `<div class="modal ${size} ${cls}" role="dialog" aria-modal="true" aria-label="${esc(title || '')}">
    ${title ? `<header><h2>${esc(title)}</h2><button class="ib" data-close aria-label="Kapat">${ic('x')}</button></header>` : ''}
    <div class="mb">${body}</div>${foot ? `<footer>${foot}</footer>` : ''}</div>`;
  $('#layer').appendChild(scrim);
  const m = { el: scrim, box: scrim.firstElementChild, onClose, prevFocus: document.activeElement };
  modals.push(m);
  scrim.addEventListener('mousedown', e => { if (e.target === scrim) m.downOnScrim = true; });
  scrim.addEventListener('click', e => { if (e.target === scrim && m.downOnScrim) closeModal(m); m.downOnScrim = false; if (e.target.closest('[data-close]')) closeModal(m); });
  onMount?.(m.box, m);
  setTimeout(() => { const f = m.box.querySelector('[autofocus]') || m.box.querySelector('input:not([type=hidden]):not([type=checkbox]),select,textarea'); f?.focus(); }, 30);
  return m;
}
function closeModal(m = modals[modals.length - 1]) {
  if (!m) return; const i = modals.indexOf(m); if (i < 0) return;
  modals.splice(i, 1); m.el.remove(); m.onClose?.(); try { m.prevFocus?.focus?.(); } catch (e) { }
}
function confirmBox({ title = 'Emin misiniz?', text = '', ok = 'Onayla', danger = false, type = '' }) {
  return new Promise(res => {
    let done = false;
    const m = openModal({
      title, body: `<p style="margin:0 0 ${type ? 14 : 0}px" class="ink2">${text}</p>${type ? `<label class="f"><span>Onaylamak için <b>${esc(type)}</b> yazın</span><input class="in" id="cf-type" autocomplete="off"></label>` : ''}`,
      foot: `<button class="btn g" data-close>Vazgeç</button><button class="btn p ${danger ? 'd' : ''}" id="cf-ok" ${type ? 'disabled' : ''}>${esc(ok)}</button>`,
      onMount: box => {
        const okb = box.querySelector('#cf-ok');
        okb.onclick = () => { done = true; closeModal(m); res(true); };
        const ti = box.querySelector('#cf-type'); if (ti) ti.oninput = () => okb.disabled = ti.value.trim() !== type;
        if (!type) setTimeout(() => okb.focus(), 40);
      },
      onClose: () => { if (!done) res(false); }
    });
  });
}
function choose({ title, items, empty = 'Seçenek yok' }) {
  return new Promise(res => {
    let done = false;
    const m = openModal({
      title, body: `<input class="in" id="ch-q" placeholder="Ara…" autocomplete="off" style="margin-bottom:10px"><div class="pres" id="ch-l" style="padding:0;max-height:50vh"></div>`,
      onMount: box => {
        const q = box.querySelector('#ch-q'), l = box.querySelector('#ch-l'); let sel = 0, list = [];
        const draw = () => {
          const n = norm(q.value); list = items.filter(i => !n || norm(i.label + ' ' + (i.sub || '')).includes(n)); sel = clamp(sel, 0, Math.max(0, list.length - 1));
          l.innerHTML = list.length ? list.map((i, k) => `<a data-k="${k}" class="${k === sel ? 'on' : ''}"><span>${esc(i.label)}</span><small>${esc(i.sub || '')}</small></a>`).join('') : `<div class="empty">${esc(empty)}</div>`;
        };
        const pick = k => { const it = list[k]; if (!it) return; done = true; closeModal(m); res(it.value); };
        q.oninput = () => { sel = 0; draw(); };
        q.onkeydown = e => { if (e.key === 'ArrowDown') { sel++; draw(); e.preventDefault(); } else if (e.key === 'ArrowUp') { sel--; draw(); e.preventDefault(); } else if (e.key === 'Enter') { pick(sel); e.preventDefault(); } };
        l.onclick = e => { const a = e.target.closest('a'); if (a) pick(+a.dataset.k); };
        draw();
      }, onClose: () => { if (!done) res(null); }
    });
  });
}
const pickStudent = (title = 'Öğrenci seçin') => choose({ title, items: activeStudents().map(s => ({ label: s.name, sub: [s.edu, s.alan].filter(Boolean).join(' · '), value: s.id })), empty: 'Aktif öğrenci yok. Önce öğrenci ekleyin.' });

/* form helpers */
function formData(form) {
  const o = {};
  for (const el of form.elements) {
    if (!el.name) continue;
    if (el.type === 'checkbox') { if (el.dataset.multi) { (o[el.name] = o[el.name] || []); if (el.checked) o[el.name].push(el.value); } else o[el.name] = el.checked; }
    else if (el.type === 'radio') { if (el.checked) o[el.name] = el.value; }
    else o[el.name] = el.value.trim();
  }
  return o;
}
const opt = (v, label, cur) => `<option value="${esc(v)}" ${String(cur ?? '') === String(v) ? 'selected' : ''}>${esc(label)}</option>`;
const subjOptions = (cur, blank = true) => (blank ? opt('', 'Ders seçin', cur) : '') +
  ['TYT', 'AYT', ''].map(l => `<optgroup label="${l || 'Diğer'}">${SUBJECTS.filter(s => s.lvl === l).map(s => opt(s.k, s.n, cur)).join('')}</optgroup>`).join('');
const fld = (label, inner, cls = '') => `<label class="f ${cls}"><span>${label}</span>${inner}</label>`;
const inp = (name, val, attrs = '') => `<input class="in" name="${name}" value="${esc(val ?? '')}" ${attrs}>`;
const chip = (t, tone = 'gray', attrs = '') => `<span class="chip c-${tone}" ${attrs}>${esc(t)}</span>`;
const barH = (p, cls = '') => { const v = p == null ? 0 : clamp(p, 0, 1); return `<div class="bar ${cls} ${p == null ? '' : v < 0.5 ? 'lo' : v < 0.75 ? 'mid' : ''}"><i style="width:${Math.round(v * 100)}%"></i></div>`; };
const avatar = st => { const t = TONES[[...(st.id || 'x')].reduce((a, c) => a + c.charCodeAt(0), 0) % TONES.length]; return `<span class="av c-${t}">${esc(initials(st.name))}</span>`; };

/* drawer */
function openDrawer(title, body, foot, onMount) {
  closeDrawer(true);
  const d = document.createElement('aside'); d.className = 'drawer'; d.id = 'drawer';
  d.innerHTML = `<header><h2>${esc(title)}</h2><button class="ib" data-a="closeDrawer" aria-label="Kapat">${ic('x')}</button></header><div class="db">${body}</div><footer>${foot}</footer>`;
  document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('open'));
  onMount?.(d);
  return d;
}
function closeDrawer(instant) { const d = $('#drawer'); if (!d) return; if (instant) return d.remove(); d.classList.remove('open'); setTimeout(() => d.remove(), 200); }
A.closeDrawer = () => closeDrawer();

/* ===== Charts (SVG at real pixel size) ===== */
function chart(cfg, cls = '') { const id = 'c' + (++chartSeq); CH[id] = cfg; return `<div class="fig ${cls}" data-ch="${id}"><svg></svg></div>${cfg.legend !== false && cfg.series?.length > 1 ? `<div class="legend">${cfg.series.map(s => `<span><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join('')}</div>` : ''}`; }
const roMap = new WeakMap();
function mountCharts(root = document) {
  for (const box of $$('.fig[data-ch]', root)) {
    const cfg = CH[box.dataset.ch]; if (!cfg || roMap.has(box)) continue;
    const svg = box.querySelector('svg');
    const draw = () => { try { svg.innerHTML = (cfg.type === 'bar' ? drawBars : drawLine)(svg.clientWidth, svg.clientHeight, cfg); } catch (e) { svg.innerHTML = ''; } };
    const ro = new ResizeObserver(draw); ro.observe(box); roMap.set(box, ro);
  }
}
function niceMax(v) { if (v <= 0) return 1; const p = 10 ** Math.floor(Math.log10(v)); const f = v / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }
function axes(W, H, cfg, max, min, pad) {
  const fmt = cfg.fmt || (v => fmtN(v, 0)); let g = '';
  for (let i = 0; i <= 4; i++) {
    const v = min + (max - min) * i / 4, y = pad.t + (H - pad.t - pad.b) * (1 - i / 4);
    g += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y}" y2="${y}" stroke="var(--line2)"/>`;
    if (W > 300 || i % 2 === 0) g += `<text x="${pad.l - 6}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--ink3)">${esc(fmt(v))}</text>`;
  }
  return g;
}
function xLabels(W, H, labels, pad, xAt) {
  const n = labels.length, room = (W - pad.l - pad.r) / Math.max(1, n), step = Math.max(1, Math.ceil(46 / room));
  return labels.map((l, i) => i % step === 0 ? `<text x="${xAt(i)}" y="${H - 6}" text-anchor="middle" font-size="11" fill="var(--ink3)">${esc(l)}</text>` : '').join('');
}
function drawLine(W, H, cfg) {
  if (!W || !H) return '';
  const pad = { l: 38, r: 14, t: 12, b: 24 };
  const vals = cfg.series.flatMap(s => s.vals).filter(v => v != null);
  if (!vals.length) return `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="var(--ink3)" font-size="13">Henüz veri yok</text>`;
  const max = cfg.max ?? niceMax(Math.max(...vals) * 1.08), min = cfg.min ?? Math.min(0, ...vals);
  const n = cfg.labels.length, iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
  const xAt = i => pad.l + (n <= 1 ? iw / 2 : iw * i / (n - 1)), yAt = v => pad.t + ih * (1 - (v - min) / ((max - min) || 1));
  let g = axes(W, H, cfg, max, min, pad) + xLabels(W, H, cfg.labels, pad, xAt);
  if (cfg.target != null) g += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${yAt(cfg.target)}" y2="${yAt(cfg.target)}" stroke="var(--peach)" stroke-dasharray="4 4"/><text x="${W - pad.r}" y="${yAt(cfg.target) - 5}" text-anchor="end" font-size="11" fill="var(--peach)">Hedef ${esc((cfg.fmt || fmtN)(cfg.target))}</text>`;
  const fmt = cfg.fmt || (v => fmtN(v, 1));
  for (const s of cfg.series) {
    let d = '', pen = false;
    s.vals.forEach((v, i) => { if (v == null) { pen = false; return; } d += (pen ? 'L' : 'M') + xAt(i).toFixed(1) + ',' + yAt(v).toFixed(1); pen = true; });
    g += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    s.vals.forEach((v, i) => { if (v != null) g += `<circle cx="${xAt(i)}" cy="${yAt(v)}" r="${n > 40 ? 2 : 3.2}" fill="var(--paper)" stroke="${s.color}" stroke-width="1.8"><title>${esc(cfg.labels[i])} · ${esc(s.name)}: ${esc(fmt(v))}</title></circle>`; });
    const li = s.vals.map((v, i) => v != null ? i : -1).filter(i => i >= 0).pop();
    if (li != null && cfg.series.length <= 3 && W > 360) g += `<text x="${Math.min(xAt(li) + 6, W - 2)}" y="${yAt(s.vals[li]) - 7}" font-size="11.5" font-weight="600" fill="${s.color}" text-anchor="${xAt(li) > W - 40 ? 'end' : 'start'}">${esc(fmt(s.vals[li]))}</text>`;
  }
  return g;
}
function drawBars(W, H, cfg) {
  if (!W || !H) return '';
  const pad = { l: 38, r: 10, t: 12, b: 24 };
  const vals = cfg.series.flatMap(s => s.vals).filter(v => v != null);
  if (!vals.length || Math.max(...vals) === 0 && !cfg.showZero) return `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="var(--ink3)" font-size="13">Henüz veri yok</text>`;
  const max = cfg.max ?? niceMax(Math.max(...vals) * 1.05), n = cfg.labels.length, k = cfg.series.length;
  const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b, gw = iw / n, bw = Math.max(2, Math.min(26, (gw * 0.7) / k));
  const xAt = i => pad.l + gw * i + gw / 2;
  let g = axes(W, H, cfg, max, 0, pad) + xLabels(W, H, cfg.labels, pad, xAt);
  const fmt = cfg.fmt || (v => fmtN(v, 0));
  cfg.series.forEach((s, si) => s.vals.forEach((v, i) => {
    if (v == null) return; const h = ih * v / max, x = xAt(i) - (bw * k) / 2 + si * bw;
    g += `<rect x="${x.toFixed(1)}" y="${(pad.t + ih - h).toFixed(1)}" width="${(bw - 1.5).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" rx="2" fill="${s.color}"><title>${esc(cfg.labels[i])} · ${esc(s.name)}: ${esc(fmt(v))}</title></rect>`;
  }));
  return g;
}
const hbars = (rows, fmt = v => fmtN(v, 0)) => { const max = Math.max(1, ...rows.map(r => r.v)); return `<div class="hb">${rows.map(r => `<span class="ink2" title="${esc(r.l)}" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(r.l)}</span><div class="bar"><i style="width:${Math.round(r.v / max * 100)}%;background:${r.c || 'var(--sage)'}"></i></div><span class="num" style="text-align:right">${esc(fmt(r.v))}</span>`).join('')}</div>`; };

/* ===== Files: download, PDF, PNG ===== */
async function saveFile(filename, data) {
  let dl = null;
  try { dl = window.claude?.use ? await claude.use('downloads') : null; } catch (e) { dl = null; }
  if (dl) {
    try { await dl.save({ filename, data }); toast('Dosya hazır: ' + filename); return true; }
    catch (e) { if (e?.code === 'declined') return false; if (!['unavailable', 'not_granted', 'capability_disabled', 'capability_removed'].includes(e?.code)) { toast('Dosya kaydedilemedi: ' + (e?.message || e?.code), { err: true }); return false; } }
  }
  try {
    const blob = data instanceof Blob ? data : new Blob([data]);
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); return true;
  } catch (e) { toast('Bu görünümde dosya indirilemiyor.', { err: true }); return false; }
}
const scripts = {};
function loadScript(src) { return scripts[src] || (scripts[src] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { delete scripts[src]; rej(new Error('yüklenemedi')); }; document.head.appendChild(s); })); }
async function renderToCanvas(html, width = 1400) {
  await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
  const box = document.createElement('div'); box.className = 'render-box'; box.style.width = width + 'px'; box.style.padding = '36px 40px'; box.innerHTML = html;
  document.body.appendChild(box);
  try { await document.fonts?.ready; return await html2canvas(box, { scale: 2, backgroundColor: '#ffffff', logging: false }); }
  finally { box.remove(); }
}
async function exportPDF(html, filename, landscape = true) {
  toast('PDF hazırlanıyor…');
  try {
    const canvas = await renderToCanvas(html, landscape ? 1400 : 1000);
    await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
    const { jsPDF } = window.jspdf; const pdf = new jsPDF({ orientation: landscape ? 'l' : 'p', unit: 'mm', format: 'a4' });
    const pw = pdf.internal.pageSize.getWidth(), ph = pdf.internal.pageSize.getHeight(), m = 8;
    const iw = pw - m * 2, pxPerMm = canvas.width / iw, pageHpx = Math.floor((ph - m * 2) * pxPerMm);
    for (let y = 0, page = 0; y < canvas.height; y += pageHpx, page++) {
      const h = Math.min(pageHpx, canvas.height - y); const c = document.createElement('canvas'); c.width = canvas.width; c.height = h;
      c.getContext('2d').drawImage(canvas, 0, y, canvas.width, h, 0, 0, canvas.width, h);
      if (page) pdf.addPage(); pdf.addImage(c.toDataURL('image/jpeg', 0.92), 'JPEG', m, m, iw, h / pxPerMm);
    }
    await saveFile(filename, pdf.output('blob'));
  } catch (e) { toast('PDF oluşturulamadı (' + e.message + '). Sunum görünümünü kullanabilirsiniz.', { err: true, ms: 6000 }); }
}
async function exportPNG(html, filename) {
  try { const c = await renderToCanvas(html, 1400); const blob = await new Promise(r => c.toBlob(r, 'image/png')); await saveFile(filename, blob); }
  catch (e) { toast('Görsel oluşturulamadı (' + e.message + ').', { err: true }); }
}
const csvCell = v => { const s = String(v ?? ''); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const toCSV = rows => '﻿' + rows.map(r => r.map(csvCell).join(';')).join('\r\n');
/* ===== Router & shell ===== */
let R = { view: 'dashboard' };
const VIEWS = {}; // name -> fn(R) returning {title, crumb, acts, html, after}
function parseHash() {
  const h = decodeURIComponent(location.hash.slice(1));
  const p = h.split('-');
  switch (p[0]) {
    case '': case 'panel': return { view: 'dashboard' };
    case 'ogrenciler': return { view: 'students', filter: p[1] || 'active' };
    case 'ogrenci': return { view: 'student', id: p[1], tab: p[2] || 'genel' };
    case 'program': return { view: 'planner', id: p[1], ws: p[2] ? `${p[2].slice(0, 4)}-${p[2].slice(4, 6)}-${p[2].slice(6, 8)}` : weekStart() };
    case 'gorusme': return { view: 'session', id: p[1], mid: p[2] || null };
    case 'takvim': return { view: 'calendar', mode: p[1] || 'ay', d: p[2] ? `${p[2].slice(0, 4)}-${p[2].slice(4, 6)}-${p[2].slice(6, 8)}` : today() };
    case 'gorusmeler': return { view: 'meetings' };
    case 'ekran': return { view: 'screen', id: p[1] || null, start: p[2] ? `${p[2].slice(0, 4)}-${p[2].slice(4, 6)}-${p[2].slice(6, 8)}` : null };
    case 'finans': return { view: 'finance' };
    case 'sablonlar': return { view: 'templates' };
    case 'ayarlar': return { view: 'settings' };
    default: return { view: 'dashboard' };
  }
}
const H = {
  dash: () => '#panel', students: f => '#ogrenciler' + (f && f !== 'active' ? '-' + f : ''), student: (id, tab) => `#ogrenci-${id}${tab && tab !== 'genel' ? '-' + tab : ''}`,
  plan: (id, ws) => `#program-${id}-${(ws || weekStart()).replace(/-/g, '')}`, session: (id, mid) => `#gorusme-${id}${mid ? '-' + mid : ''}`,
  screen: (id, d) => `#ekran${id ? '-' + id + (d ? '-' + d.replace(/-/g, '') : '') : ''}`,
  cal: (mode, d) => `#takvim-${mode || 'ay'}-${(d || today()).replace(/-/g, '')}`
};
function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
A.go = el => go(el.dataset.h);

const NAV = [['dashboard', '#panel', 'home', 'Panel', '1'], ['students', '#ogrenciler', 'users', 'Öğrenciler', '2'], ['calendar', '#takvim', 'cal', 'Takvim', '3'], ['meetings', '#gorusmeler', 'chat', 'Görüşmeler', '4'], ['finance', '#finans', 'coin', 'Finans', '5'], ['templates', '#sablonlar', 'tpl', 'Şablonlar', '6'], ['settings', '#ayarlar', 'gear', 'Ayarlar', '7']];
function sideHTML() {
  const [sc, st] = Store.status();
  const curStudent = ['student', 'planner', 'session'].includes(R.view) ? R.id : null;
  const navOn = v => R.view === v || (v === 'students' && ['student', 'planner', 'session'].includes(R.view));
  const sts = activeStudents();
  const sample = all('student').some(s => s.sample);
  return `<div class="brand"><span class="mark">${ic('check')}</span><div><b>Koçluk Masası</b><span>${esc(settings().coachName || 'YKS koçluk yönetimi')}</span></div></div>
  <button class="searchbtn" data-a="search">${ic('search')}<span>Ara</span><kbd>Ctrl K</kbd></button>
  <a class="btn p shotbtn" href="#ekran">${ic('screen')}<span>Görüşme ekranı</span></a>
  <nav class="nav">${NAV.map(([v, h, i, n, k]) => `<a href="${h}" class="${navOn(v) ? 'on' : ''}">${ic(i)}<span>${n}${v === 'meetings' && plannedMeetings().some(m => m.date <= addDays(today(), 1)) ? ' <i title="Yaklaşan planlı görüşme" style="display:inline-block;width:7px;height:7px;border-radius:9px;background:var(--peach,#e9a77a);vertical-align:middle;margin-left:4px"></i>' : ''}</span><kbd>Alt ${k}</kbd></a>`).join('')}</nav>
  <h4>Aktif öğrenciler · ${sts.length}</h4>
  <div class="slist">${sts.map(s => { const r = riskOf(s).level; return `<a href="${H.student(s.id)}" class="${curStudent === s.id ? 'on' : ''}"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(s.name)}</span><span class="dot" style="background:var(--${r === 'risk' ? 'bad' : r === 'watch' ? 'peach' : 'line'})" title="${RISK_L[r][0]}"></span></a>`; }).join('') || '<div class="empty small" style="padding:4px 10px">Henüz öğrenci yok</div>'}</div>
  <div class="side-foot">${sample ? `<div>Örnek veriler yüklü. <a data-a="removeSample" href="javascript:void 0">Kaldır</a></div>` : ''}
  <div style="margin-bottom:6px"><a href="javascript:void 0" data-a="setTheme" data-v="${(settings().theme || 'light') === 'dark' ? 'light' : 'dark'}">${(settings().theme || 'light') === 'dark' ? '☀ Açık temaya geç' : '☾ Koyu temaya geç'}</a></div>
  <div class="sync ${sc}" id="sync"><i></i><span>${st}</span></div></div>`;
}
function refreshSync() { const el = $('#sync'); if (!el) return; const [sc, st] = Store.status(); el.className = 'sync ' + sc; el.lastElementChild.textContent = st; }

let lastView = null;
function applyTheme() { const th = settings().theme || 'light'; if (th === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = th; }
A.setTheme = el => { saveSettings({ theme: el.dataset.v }); applyTheme(); render(); };
function render() {
  applyTheme();
  R = parseHash();
  document.body.classList.toggle('shot', R.view === 'screen');
  const app = $('#app');
  if (!app.querySelector('.side')) {
    app.innerHTML = `<aside class="side" id="side"></aside><div class="main"><div class="mtop"><button class="ib" data-a="menu" aria-label="Menü">${ic('menu')}</button><b>Koçluk Masası</b><button class="ib" data-a="search" style="margin-left:auto" aria-label="Ara">${ic('search')}</button></div><header class="top" id="top"></header><main class="content" id="content"></main></div>`;
  }
  $('#side').innerHTML = sideHTML(); $('#side').classList.remove('open');
  for (const k in CH) delete CH[k];
  const fn = VIEWS[R.view] || VIEWS.dashboard;
  let v;
  try { v = fn(R); } catch (e) { console.error(e); v = { title: 'Bir sorun oluştu', html: `<div class="empty big"><h2>Bu sayfa açılamadı</h2><p>${esc(e.message)}</p><a class="btn" href="#panel">Panele dön</a></div>` }; }
  const key = R.view + (R.id || '') + (R.tab || '') + (R.ws || '') + (R.start || '');
  const sc = document.scrollingElement; const keep = key === lastView ? sc.scrollTop : 0;
  $('#top').innerHTML = `<div class="t">${v.crumb ? `<div class="crumb">${v.crumb}</div>` : ''}<h1>${esc(v.title)}</h1>${v.sub ? `<div class="muted small">${v.sub}</div>` : ''}</div><div class="acts">${v.acts || ''}</div>`;
  const content = $('#content');
  content.innerHTML = R.view === 'screen' ? v.html : (Store.error ? `<div class="banner">${esc(Store.error)}</div>` : '') +
    (Store.mode === 'local' && !sessionStorage.getItem('hideLocal') ? `<div class="banner info"><span>Yerel moddasınız: veriler yalnızca bu tarayıcıda duruyor. Düzenli olarak <a href="#ayarlar">yedek alın</a>.</span><button class="btn sm g" data-a="hideLocal">Gizle</button></div>` : '') + v.html;
  document.title = v.title + ' · Koçluk Masası';
  mountCharts(content);
  v.after?.(content);
  sc.scrollTop = keep; lastView = key;
}
A.menu = () => $('#side').classList.toggle('open');
A.hideLocal = () => { try { sessionStorage.setItem('hideLocal', 1); } catch (e) { } render(); };

/* ===== Global search (Ctrl+K) ===== */
A.search = () => {
  const m = openModal({
    title: '', size: '', cls: 'pal', body: `<input class="in" id="sq" placeholder="Öğrenci, konu, deneme, görüşme notu ara…" autocomplete="off"><div class="pres" id="sr"></div>`,
    onMount: box => {
      box.parentElement.style.paddingTop = '12vh'; box.querySelector('.mb').style.padding = '0';
      const q = box.querySelector('#sq'), out = box.querySelector('#sr'); let sel = 0, hits = [];
      const draw = () => {
        const n = norm(q.value.trim()); hits = [];
        const stud = all('student');
        const sn = id => get('student', id)?.name || '';
        if (!n) { hits = activeStudents().slice(0, 8).map(s => ({ g: 'Öğrenciler', l: s.name, s: [s.edu, s.alan].filter(Boolean).join(' · '), h: H.student(s.id) })); }
        else {
          for (const s of stud) if (norm([s.name, s.school, s.targetUni, s.targetDept, s.phone, (s.tags || []).join(' ')].join(' ')).includes(n)) hits.push({ g: 'Öğrenciler', l: s.name, s: ST_STU[s.status || 'active'][0], h: H.student(s.id) });
          for (const e of all('exam')) if (norm(e.name + ' ' + (e.notes || '')).includes(n)) hits.push({ g: 'Denemeler', l: e.name || examLabel(e), s: sn(e.studentId) + ' · ' + fD(e.date), h: H.student(e.studentId, 'deneme') });
          for (const mt of all('meeting')) { const txt = ['general', 'prevEval', 'notDone', 'examEval', 'newGoals', 'nextTopics', 'notes'].map(k => mt[k] || '').join(' '); const i = norm(txt).indexOf(n); if (i >= 0) hits.push({ g: 'Görüşmeler', l: txt.slice(Math.max(0, i - 20), i + 50).replace(/\s+/g, ' ').trim(), s: sn(mt.studentId) + ' · ' + fD(mt.date), h: H.student(mt.studentId, 'gorusme') }); }
          const seen = new Set();
          for (const p of all('plan')) for (const t of p.tasks || []) if (norm([t.topic, t.subtopic, t.source, t.note].join(' ')).includes(n)) { const k = p.id + t.topic; if (seen.has(k)) continue; seen.add(k); hits.push({ g: 'Program görevleri', l: `${subjName(t.subject)} · ${t.topic || t.kind || ''}`, s: sn(p.studentId) + ' · ' + fWeek(p.weekStart), h: H.plan(p.studentId, p.weekStart) }); }
          for (const r of all('resource')) if (norm(r.name + ' ' + (r.publisher || '')).includes(n)) hits.push({ g: 'Kaynaklar', l: r.name, s: sn(r.studentId), h: H.student(r.studentId, 'kaynak') });
          for (const sk in CURR) for (const t of CURR[sk]) if (norm(t).includes(n)) hits.push({ g: 'Konular', l: t, s: subjName(sk), h: null, topic: [sk, t] });
          for (const [v, h, , nm] of NAV) if (norm(nm).includes(n)) hits.push({ g: 'Sayfalar', l: nm, s: '', h });
        }
        hits = hits.slice(0, 60); sel = clamp(sel, 0, Math.max(0, hits.length - 1));
        let g = '', html = '';
        hits.forEach((x, i) => { if (x.g !== g) { g = x.g; html += `<h5>${esc(g)}</h5>`; } html += `<a data-i="${i}" class="${i === sel ? 'on' : ''}"><span>${esc(x.l)}</span><small>${esc(x.s)}</small></a>`; });
        out.innerHTML = html || `<div class="empty">Sonuç bulunamadı.</div>`;
        out.querySelector('a.on')?.scrollIntoView({ block: 'nearest' });
      };
      const pick = i => {
        const x = hits[i]; if (!x) return; closeModal(m);
        if (x.topic) { const sid = R.id && get('student', R.id) ? R.id : null; if (sid) { go(H.student(sid, 'hedef')); setTimeout(() => A.topicFocus?.(x.topic), 50); } else toast(`${x.l}: bir öğrencinin “Hedefler & Konular” sekmesinden durumunu düzenleyebilirsiniz.`); return; }
        go(x.h);
      };
      q.oninput = () => { sel = 0; draw(); };
      q.onkeydown = e => { if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, hits.length - 1); draw(); e.preventDefault(); } else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); draw(); e.preventDefault(); } else if (e.key === 'Enter') { pick(sel); e.preventDefault(); } };
      out.onclick = e => { const a = e.target.closest('a[data-i]'); if (a) pick(+a.dataset.i); };
      draw();
    }
  });
};

/* ===== Global keyboard ===== */
document.addEventListener('keydown', e => {
  const k = e.key, typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
  if (R.view === 'screen' && (e.altKey || ((e.ctrlKey || e.metaKey) && trl(k) === 'k') || (k === '?' && !typing))) { if (e.altKey && /^[1-7]$/.test(k) || trl(k) === 'k' || k === '?') { e.preventDefault(); return; } }
  if ((e.ctrlKey || e.metaKey) && trl(k) === 'k') { e.preventDefault(); if (!modals.length) A.search(); return; }
  if (k === 'Escape') {
    if ($('.pres-ov')) { $('.pres-ov').remove(); $('.pres-tools')?.remove(); return; }
    if (modals.length) { closeModal(); return; }
    if ($('#drawer')) { closeDrawer(); return; }
  }
  if (e.altKey && /^[1-7]$/.test(k)) { e.preventDefault(); go(NAV[+k - 1][1]); return; }
  if ((e.ctrlKey || e.metaKey) && trl(k) === 's') { const f = modals.length ? modals[modals.length - 1].box.querySelector('form') : ($('#drawer form') || $('#content form[data-main]')); if (f) { e.preventDefault(); f.requestSubmit(); } return; }
  if (typing || modals.length) return;
  if (k === '?') { e.preventDefault(); A.shortcuts(); }
  if (k === '/') { const f = $('#content [data-filter]'); if (f) { e.preventDefault(); f.focus(); } }
  if (R.view === 'planner' && e.altKey && (k === 'ArrowLeft' || k === 'ArrowRight')) { e.preventDefault(); go(H.plan(R.id, addDays(R.ws, k === 'ArrowLeft' ? -7 : 7))); }
});
A.shortcuts = () => openModal({
  title: 'Klavye kısayolları', body: `<div class="kgrid">
  <kbd>Ctrl K</kbd><span>Her yerde arama (öğrenci, konu, deneme, görüşme notu)</span>
  <kbd>Alt 1–7</kbd><span>Panel, Öğrenciler, Takvim, Görüşmeler, Finans, Şablonlar, Ayarlar</span>
  <kbd>Ctrl S</kbd><span>Açık formu kaydet</span><kbd>Esc</kbd><span>Pencereyi / sunumu kapat</span>
  <kbd>/</kbd><span>Listede filtre kutusuna git</span>
  <kbd>Enter</kbd><span>Programda: görevi ekle ve yeni göreve geç</span>
  <kbd>Tab</kbd><span>Sonraki alan · görev kartında Enter ile düzenle, Boşluk ile tamamla</span>
  <kbd>Alt ← / →</kbd><span>Programda önceki / sonraki hafta</span>
  <kbd>?</kbd><span>Bu liste</span></div>
  <p class="hint" style="margin-top:16px">Hızlı görev yazımı: <b>tyt mat problemler 40s 60dk</b> → ders, konu, 40 soru, 60 dakika. “/” ile alt konu ekleyin: <b>ayt kim gazlar / ideal gaz 45dk tekrar</b>.</p>`
});

window.addEventListener('hashchange', render);
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const fn = A[el.dataset.a]; if (!fn) return;
  if (el.tagName === 'A' && !el.getAttribute('href')?.startsWith('#')) e.preventDefault();
  if (el.tagName === 'A' && el.getAttribute('href') === 'javascript:void 0') e.preventDefault();
  e.stopPropagation(); fn(el, e);
});
document.addEventListener('submit', e => {
  const f = e.target; const fn = A[f.dataset.submit]; if (!fn) return;
  e.preventDefault(); fn(f, e);
});
window.addEventListener('beforeunload', e => { if (Store.pending > 0) { e.preventDefault(); e.returnValue = ''; } });
/* ===== Dashboard ===== */
function upcomingExams(days = 120) {
  const t = today(), out = [];
  for (const x of settings().exams || []) if (x.date >= t && daysBetween(t, x.date) <= 400) out.push({ name: x.name, date: x.date, global: true });
  for (const e of all('event')) if (e.type === 'exam' && e.date >= t && daysBetween(t, e.date) <= days) out.push({ name: e.title, date: e.date, sid: e.studentId });
  return out.sort((a, b) => a.date < b.date ? -1 : 1);
}
function meetingsOn(d) { return all('meeting').filter(m => m.date === d && get('student', m.studentId)).sort((a, b) => (a.time || '99') < (b.time || '99') ? -1 : 1); }

VIEWS.dashboard = () => {
  const t = today(), ws = weekStart(), sts = activeStudents(), allSt = all('student');
  if (!allSt.length) return {
    title: 'Hoş geldiniz', html: `<div class="empty big"><h2>Koçluk masanız hazır</h2><p class="ink2" style="max-width:560px;margin:0 auto 18px">İlk öğrencinizi ekleyerek başlayın. Programlar, denemeler, görüşmeler ve ödemeler öğrenci profilinde birbirine bağlı tutulur.</p>
    <div class="acts" style="justify-content:center"><button class="btn p" data-a="newStudent">${ic('plus')}Öğrenci ekle</button><button class="btn" data-a="loadSample">Örnek verilerle dene</button></div>
    <p class="hint" style="margin-top:14px">Örnek veriler “Örnek ·” önekiyle eklenir ve tek tıkla kaldırılabilir.</p></div>`
  };
  const todayM = meetingsOn(t);
  const weekM = all('meeting').filter(m => m.date >= ws && m.date <= addDays(ws, 6) && get('student', m.studentId));
  const wkDone = weekM.filter(m => m.status === 'done').length;
  const toComplete = all('meeting').filter(m => m.status === 'planned' && (m.date < t || (m.date === t && m.time && hmToMin(m.time) + (num(m.duration) || 45) < hmToMin(nowHM()))) && get('student', m.studentId));
  const progs = sts.map(s => weekProgress(s.id)).filter(Boolean);
  const avgPct = progs.length ? avg(progs.map(p => p.pct ?? 0)) : null;
  const noPlan = sts.filter(s => !getPlan(s.id, ws)?.tasks?.length);
  const due = sum(allSt, s => Math.max(0, financeOf(s).due));
  const risks = sts.map(s => ({ s, r: riskOf(s) })).filter(x => x.r.level !== 'ok').sort((a, b) => (b.r.level === 'risk') - (a.r.level === 'risk') || sum(b.r.flags, f => f.lvl) - sum(a.r.flags, f => f.lvl));
  const exams = all('exam').filter(e => get('student', e.studentId)).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 6);
  const up = upcomingExams();
  const evs = all('event').filter(e => e.type !== 'exam' && !e.done && e.date >= t && e.date <= addDays(t, 7)).sort((a, b) => (a.date + (a.time || '')) < (b.date + (b.time || '')) ? -1 : 1);
  const overdueEv = all('event').filter(e => !e.done && e.type !== 'exam' && e.date < t && daysBetween(e.date, t) <= 21);
  const newest = allSt.slice().sort((a, b) => a.createdAt < b.createdAt ? 1 : -1)[0];
  const passive = allSt.filter(s => s.status && s.status !== 'active').length;
  const hr = new Date().getHours();
  const hello = hr < 6 ? 'İyi geceler' : hr < 12 ? 'Günaydın' : hr < 18 ? 'İyi günler' : 'İyi akşamlar';
  const name = settings().coachName ? ', ' + settings().coachName.split(' ')[0] : '';

  const meetRow = m => { const s = get('student', m.studentId); const [ml, mt] = MEET_ST[m.status || 'planned']; return `<div class="r click" data-a="go" data-h="${H.session(s.id, m.id)}"><span class="time">${esc(m.time || '–')}</span>${avatar(s)}<div class="grow"><div class="ttl">${esc(s.name)}</div><div class="sub">${esc(meetShort(m.type))}</div></div>${chip(ml, mt)}${m.status === 'planned' ? `<span class="btn sm">Başlat</span>` : ''}</div>`; };

  const html = `
  <div class="figs">
    <div><b>${sts.length}</b><span>Aktif öğrenci</span><small>${passive} pasif / arşiv</small></div>
    <div><b>${todayM.length}</b><span>Bugünkü görüşme</span><small>${todayM.filter(m => m.status === 'done').length} tamamlandı</small></div>
    <div><b>${wkDone}<span style="font-size:16px;color:var(--ink3)"> / ${weekM.length}</span></b><span>Bu hafta görüşme</span><small>${toComplete.length ? `${toComplete.length} kayıt bekliyor` : 'bekleyen kayıt yok'}</small></div>
    <div><b>${fmtPct(avgPct)}</b><span>Program tamamlama</span><small>bu hafta, bugüne kadar · ${progs.length} öğrenci</small></div>
    <div><b>${fmtTL(due)}</b><span>Bekleyen ödeme</span><small><a href="#finans">Finansa git</a></small></div>
  </div>
  <div class="grid2">
    <div>
      <section class="sec"><header><h2>Bugün · ${esc(fDL(t))}</h2><a class="muted" href="${H.cal('hafta')}">Takvim</a></header>
        <div class="rows">${todayM.map(meetRow).join('') || `<div class="empty">Bugün planlı görüşme yok. <a href="javascript:void 0" data-a="newMeetingPlan">Görüşme planla</a></div>`}</div></section>
      ${(() => { const pm = plannedMeetings().filter(m => m.date <= addDays(t, 7)); return pm.length ? `<section class="sec"><header><h2>● Planlanan görüşmeler</h2><a class="muted" href="#gorusmeler">Görüşmeler</a></header><div class="rows">${pm.map(m => { const s = get('student', m.studentId), late = m.date < t, now = m.date === t; return `<div class="r" style="${late || now ? 'background:var(--peach-s);border-radius:8px' : ''}"><span class="time" style="width:auto;min-width:64px">${late ? '⚠ ' : now ? '● ' : ''}${fDs(m.date)}</span>${avatar(s)}<div class="grow click" data-a="editMeetingCal" data-id="${m.id}"><div class="ttl">${esc(s.name)}</div><div class="sub">${esc(meetShort(m.type))}${m.time ? ' · ' + esc(m.time) : ''}${late ? ' · tarihi geçti' : now ? ' · bugün' : ' · ' + relDay(m.date)}</div></div><button class="btn sm" data-a="meetDone" data-id="${m.id}">${ic('check')}Yapıldı</button></div>`; }).join('')}</div></section>` : ''; })()}
      ${toComplete.length ? `<section class="sec"><header><h2>Kaydı tamamlanmamış görüşmeler</h2><span class="muted">${toComplete.length}</span></header><div class="rows">${toComplete.slice(0, 8).map(m => { const s = get('student', m.studentId); return `<div class="r click" data-a="go" data-h="${H.session(s.id, m.id)}"><span class="time" style="width:auto">${fDs(m.date)}</span><div class="grow"><div class="ttl">${esc(s.name)}</div><div class="sub">${esc(m.time || '')} · ${esc(meetShort(m.type))}</div></div><span class="btn sm">Notları gir</span></div>`; }).join('')}</div></section>` : ''}
      <section class="sec"><header><h2>Takip gerektirenler</h2><span class="muted">${risks.length + noPlan.length ? '' : 'Her şey yolunda'}</span></header>
        <div class="rows">
        ${noPlan.length ? `<div class="r"><div class="grow"><div class="ttl">Bu hafta programı olmayan ${noPlan.length} öğrenci</div><div class="chips" style="margin-top:6px">${noPlan.map(s => `<a class="chip c-peach" style="text-decoration:none" href="${H.plan(s.id)}">${esc(s.name)} · program hazırla</a>`).join('')}</div></div></div>` : ''}
        ${risks.map(({ s, r }) => `<div class="r click" data-a="go" data-h="${H.student(s.id)}">${avatar(s)}<div class="grow"><div class="ttl">${esc(s.name)}</div><div class="sub" style="white-space:normal">${r.flags.map(f => esc(f.t)).join(' · ')}</div></div>${chip(RISK_L[r.level][0], RISK_L[r.level][1])}</div>`).join('')}
        ${overdueEv.length ? `<div class="r"><div class="grow"><div class="ttl">Geciken hatırlatmalar</div><div class="sub" style="white-space:normal">${overdueEv.map(e => `${esc(e.title)} (${fDs(e.date)})`).join(' · ')}</div></div><a class="btn sm" href="${H.cal('hafta')}">Takvim</a></div>` : ''}
        ${!risks.length && !noPlan.length && !overdueEv.length ? `<div class="empty">Programı eksik, görüşmesi geciken veya riskli görünen öğrenci yok.</div>` : ''}
        </div></section>
      <section class="sec"><header><h2>Bu haftanın programları</h2><span class="muted">${fWeek(ws)}</span></header>
        <div class="rows">${sts.map(s => { const p = weekProgress(s.id); return `<div class="r click" data-a="go" data-h="${H.plan(s.id)}"><div class="grow"><div class="ttl">${esc(s.name)}</div><div class="sub">${p ? `${p.all.n} görev · ${p.all.q} soru planlı · ${p.qd} çözüldü` : 'Program hazırlanmadı'}</div></div>${p ? `<div style="width:140px">${barH(p.pct)}</div><span class="pct">${fmtPct(p.pct)}</span>` : `<span class="btn sm">Hazırla</span>`}</div>`; }).join('')}</div></section>
    </div>
    <div>
      <section class="sec"><header><h2>Hızlı işlemler</h2></header><div class="acts">
        <button class="btn" data-a="newStudent">${ic('plus')}Öğrenci</button><button class="btn" data-a="quickPlan">${ic('tpl')}Program</button>
        <button class="btn" data-a="quickExam">${ic('chart')}Deneme sonucu</button><button class="btn" data-a="quickMeeting">${ic('chat')}Görüşme notu</button>
        <button class="btn" data-a="quickProfile">${ic('users')}Profil aç</button></div></section>
      <section class="sec"><header><h2>Yaklaşan sınavlar</h2><a class="muted" href="#ayarlar">Düzenle</a></header>
        <div class="rows">${up.slice(0, 6).map(x => { const n = daysBetween(t, x.date); return `<div class="r"><div class="grow"><div class="ttl">${esc(x.name)}</div><div class="sub">${fD(x.date)}${x.sid ? ' · ' + esc(get('student', x.sid)?.name || '') : ''}</div></div><b class="num" style="font-size:18px">${n}</b><span class="muted small">gün</span></div>`; }).join('') || `<div class="empty">Sınav tarihi eklenmemiş. YKS ve diğer önemli tarihleri <a href="#ayarlar">Ayarlar</a>'dan ekleyin; geri sayım burada görünür.</div>`}</div></section>
      <section class="sec"><header><h2>Önümüzdeki 7 gün</h2></header>
        <div class="rows">${evs.slice(0, 8).map(e => `<div class="r click" data-a="editEvent" data-id="${e.id}"><span class="time" style="width:auto">${fDs(e.date)}</span><div class="grow"><div class="ttl">${esc(e.title)}</div><div class="sub">${esc(EVENT_TYPES[e.type]?.[0] || '')}${e.studentId ? ' · ' + esc(get('student', e.studentId)?.name || '') : ''}${e.time ? ' · ' + esc(e.time) : ''}</div></div></div>`).join('') || `<div class="empty">Hatırlatma yok.</div>`}</div></section>
      <section class="sec"><header><h2>Son girilen denemeler</h2></header>
        <div class="rows">${exams.map(e => { const s = get('student', e.studentId); return `<div class="r click" data-a="go" data-h="${H.student(s.id, 'deneme')}"><div class="grow"><div class="ttl">${esc(s.name)}</div><div class="sub">${esc(e.name || '')} · ${examLabel(e)} · ${fDs(e.date)}</div></div><b class="num">${fmtN(examNet(e))}</b><span class="muted small">net</span></div>`; }).join('') || `<div class="empty">Henüz deneme sonucu girilmedi.</div>`}</div></section>
      ${newest ? `<section class="sec"><header><h2>Son eklenen öğrenci</h2></header><div class="rows"><div class="r click" data-a="go" data-h="${H.student(newest.id)}">${avatar(newest)}<div class="grow"><div class="ttl">${esc(newest.name)}</div><div class="sub">${fD(locD(newest.createdAt))} · ${esc([newest.edu, newest.alan, newest.targetDept].filter(Boolean).join(' · '))}</div></div></div></div></section>` : ''}
    </div>
  </div>`;
  return { title: hello + name, sub: `${fDL(t)} · ${fWeek(ws)} haftası`, acts: `<button class="btn" data-a="shortcuts" title="Kısayollar">?</button><button class="btn p" data-a="newStudent">${ic('plus')}Yeni öğrenci</button>`, html };
};
A.quickPlan = async () => { const id = await pickStudent('Program hazırlanacak öğrenci'); if (id) go(H.plan(id)); };
A.quickExam = async () => { const id = await pickStudent('Deneme sonucu girilecek öğrenci'); if (id) examForm(id); };
A.quickMeeting = async () => { const id = await pickStudent('Görüşme notu eklenecek öğrenci'); if (id) go(H.session(id)); };
A.quickProfile = async () => { const id = await pickStudent('Öğrenci profili'); if (id) go(H.student(id)); };
A.newMeetingPlan = async () => { const id = await pickStudent('Görüşme planlanacak öğrenci'); if (id) meetingPlanForm({ studentId: id, date: today() }); };
/* ===== Students list, form, profile shell ===== */
let stuQuery = '';
VIEWS.students = r => {
  const f = r.filter || 'active';
  const list = all('student').filter(s => (s.status || 'active') === f).sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  const cnt = k => all('student').filter(s => (s.status || 'active') === k).length;
  const rows = list.map(s => {
    const p = weekProgress(s.id), le = examsOf(s.id)[0], lm = meetingsOf(s.id).find(m => m.status === 'done'), nm = meetingsOf(s.id).filter(m => m.status === 'planned' && m.date >= today()).pop(), rk = riskOf(s);
    return `<tr class="click" data-a="go" data-h="${H.student(s.id)}" data-q="${esc(norm([s.name, s.school, s.targetDept, s.targetUni, s.alan, s.edu, (s.tags || []).join(' ')].join(' ')))}">
      <td><div style="display:flex;gap:10px;align-items:center">${avatar(s)}<div><div class="ttl">${esc(s.name)}</div><div class="sub">${esc([s.edu, s.alan, s.yksYear && 'YKS ' + s.yksYear].filter(Boolean).join(' · ') || '–')}</div></div></div></td>
      <td>${esc([s.targetUni, s.targetDept].filter(Boolean).join(' · ') || '–')}${s.targetRank ? `<div class="sub">${esc(s.targetRank)} sıralama</div>` : ''}</td>
      <td>${p ? `<div style="display:flex;gap:8px;align-items:center"><div style="width:70px">${barH(p.pct)}</div><span class="num small">${fmtPct(p.pct)}</span></div>` : '<span class="muted">Program yok</span>'}</td>
      <td class="n">${le ? `${fmtN(examNet(le))}<div class="sub">${examLabel(le)} · ${fDs(le.date)}</div>` : '–'}</td>
      <td>${lm ? fDs(lm.date) + `<div class="sub">${relDay(lm.date)}</div>` : '–'}</td>
      <td>${nm ? fDs(nm.date) + `<div class="sub">${esc(nm.time || '')}</div>` : '–'}</td>
      <td>${f === 'active' ? chip(RISK_L[rk.level][0], RISK_L[rk.level][1], `title="${esc(rk.flags.map(x => x.t).join(' · '))}"`) : chip(ST_STU[f][0], ST_STU[f][1])}${(s.tags || []).slice(0, 2).map(t => ' ' + chip(t, 'lav')).join('')}</td></tr>`;
  }).join('');
  return {
    title: 'Öğrenciler', acts: `<button class="btn" data-a="exportStudents">${ic('down')}CSV</button><button class="btn p" data-a="newStudent">${ic('plus')}Yeni öğrenci</button>`,
    html: `<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin-bottom:16px">
      <div class="seg">${Object.entries(ST_STU).map(([k, [n]]) => `<button class="${f === k ? 'on' : ''}" data-a="go" data-h="${H.students(k)}">${n} · ${cnt(k)}</button>`).join('')}</div>
      <input class="in" data-filter style="max-width:320px" placeholder="Filtrele: ad, okul, bölüm, etiket…  ( / )" value="${esc(stuQuery)}" id="stuq"></div>
      ${list.length ? `<div class="panel"><table class="t stack" id="stuT"><thead><tr><th>Öğrenci</th><th>Hedef</th><th>Bu hafta</th><th class="n">Son deneme</th><th>Son görüşme</th><th>Sonraki</th><th>Durum</th></tr></thead><tbody>${rows}</tbody></table></div>`
        : `<div class="empty big"><h2>${f === 'active' ? 'Aktif öğrenci yok' : 'Bu listede öğrenci yok'}</h2>${f === 'active' ? `<p><button class="btn p" data-a="newStudent">${ic('plus')}Öğrenci ekle</button></p>` : ''}</div>`}`,
    after: el => { const q = el.querySelector('#stuq'); const ap = () => { stuQuery = q.value; const n = norm(q.value); $$('#stuT tbody tr').forEach(tr => tr.style.display = !n || tr.dataset.q.includes(n) ? '' : 'none'); }; q.oninput = ap; ap(); }
  };
};
A.exportStudents = () => {
  const rows = [['Ad soyad', 'Durum', 'Telefon', 'E-posta', 'Eğitim', 'Alan', 'YKS yılı', 'Okul', 'Dershane', 'Hedef üniversite', 'Hedef bölüm', 'Hedef sıralama', 'Hedef puan', 'Etiketler', 'Ücret', 'Kalan borç']];
  for (const s of all('student')) rows.push([s.name, ST_STU[s.status || 'active'][0], s.phone, s.email, s.edu, s.alan, s.yksYear, s.school, s.course, s.targetUni, s.targetDept, s.targetRank, s.targetScore, (s.tags || []).join(', '), s.fee, financeOf(s).due]);
  saveFile(`ogrenciler-${today()}.csv`, toCSV(rows));
};

/* student form */
function subjChecks(name, cur = []) { return `<div class="chips">${SUBJECTS.filter(s => s.k !== 'gen').map(s => `<label class="chip" style="cursor:pointer;background:var(--paper);border-color:var(--line)"><input type="checkbox" name="${name}" data-multi="1" value="${s.k}" ${cur.includes(s.k) ? 'checked' : ''} style="margin:0 2px 0 0">${esc(s.n)}</label>`).join('')}</div>`; }
function studentForm(st = {}) {
  const isNew = !st.id; const g = st.goals || {};
  const m = openModal({
    title: isNew ? 'Yeni öğrenci' : 'Öğrenciyi düzenle', size: 'wide',
    body: `<form data-submit="saveStudent" id="stuForm" data-id="${st.id || ''}">
      <fieldset><legend>Kimlik ve iletişim</legend><div class="fg">
        ${fld('Ad soyad <em>(zorunlu)</em>', inp('name', st.name, 'required autofocus maxlength="80"'), 'w2')}
        ${fld('Telefon', inp('phone', st.phone, 'type="tel" placeholder="05xx xxx xx xx"'))}${fld('E-posta', inp('email', st.email, 'type="email"'))}
        ${fld('Veli adı / telefonu', inp('parent', st.parent), 'w2')}
      </div></fieldset>
      <fieldset><legend>Eğitim</legend><div class="fg">
        ${fld('Eğitim durumu', `<select class="in" name="edu">${opt('', 'Seçin', st.edu)}${EDU.map(e => opt(e, e, st.edu)).join('')}</select>`)}
        ${fld('Sınıf / şube', inp('grade', st.grade, 'placeholder="örn. 12-A"'))}
        ${fld('Alan', `<select class="in" name="alan">${opt('', 'Seçin', st.alan)}${ALANS.map(a => opt(a, a === 'TYT' ? 'Yalnız TYT' : a, st.alan)).join('')}</select>`)}
        ${fld('YKS yılı', inp('yksYear', st.yksYear, 'inputmode="numeric" placeholder="2027"'))}
        ${fld('Okul', inp('school', st.school))}${fld('Dershane / kurs', inp('course', st.course))}
      </div></fieldset>
      <fieldset><legend>Hedefler</legend><div class="fg">
        ${fld('Hedef üniversite', inp('targetUni', st.targetUni))}${fld('Hedef bölüm', inp('targetDept', st.targetDept))}
        ${fld('Hedef sıralama', inp('targetRank', st.targetRank, 'inputmode="numeric"'))}${fld('Hedef puan', inp('targetScore', st.targetScore, 'inputmode="decimal"'))}
        ${fld('Hedef TYT neti', inp('g_tyt', g.tyt, 'inputmode="decimal"'))}${fld('Hedef AYT neti', inp('g_ayt', g.ayt, 'inputmode="decimal"'))}
        ${fld('Günlük çalışma hedefi <em>(dk)</em>', inp('g_daily', g.daily, 'inputmode="numeric"'))}${fld('Haftalık soru hedefi', inp('g_weeklyQ', g.weeklyQ, 'inputmode="numeric"'))}
      </div></fieldset>
      <fieldset><legend>Çalışma düzeni</legend><div class="fg">
        ${fld('Günlük ortalama çalışma <em>(dk)</em>', inp('dailyStudy', st.dailyStudy, 'inputmode="numeric"'))}
        ${fld('Haftalık müsaitlik', `<textarea class="in" name="availability" rows="2" placeholder="örn. Hafta içi 17:00 sonrası, Cumartesi tüm gün">${esc(st.availability || '')}</textarea>`, 'w2')}
        <div class="f wf"><span class="small ink2" style="font-weight:500">Güçlü olduğu dersler</span>${subjChecks('strong', st.strong)}</div>
        <div class="f wf"><span class="small ink2" style="font-weight:500">Zorlandığı dersler</span>${subjChecks('weak', st.weak)}</div>
        ${fld('Kullandığı kaynaklar <em>(serbest not; ayrıntılı takip “Kaynak & Ödev” sekmesinde)</em>', `<textarea class="in" name="sourcesNote" rows="2">${esc(st.sourcesNote || '')}</textarea>`, 'wf')}
      </div></fieldset>
      <fieldset><legend>Görüşme ve ücret</legend><div class="fg">
        ${fld('Düzenli görüşme günü', `<select class="in" name="meetDay">${opt('', 'Yok', st.meetDay)}${DAYS.map((d, i) => opt(i, d, st.meetDay)).join('')}</select>`)}
        ${fld('Saati', inp('meetTime', st.meetTime, 'type="time"'))}
        ${fld('Süre <em>(dk)</em>', inp('meetDuration', st.meetDuration ?? settings().defaultDuration, 'inputmode="numeric"'))}
        ${fld('Ücretlendirme', `<select class="in" name="billing">${opt('meeting', 'Görüşme başına', st.billing)}${opt('manual', 'Paket / manuel borç girişi', st.billing)}</select>`)}
        ${fld('Görüşme ücreti <em>(₺)</em>', inp('fee', st.fee ?? (settings().defaultFee || ''), 'inputmode="decimal"'))}
        ${fld('Başlangıç tarihi', inp('startDate', st.startDate || today(), 'type="date"'))}
      </div></fieldset>
      <fieldset><legend>Notlar</legend><div class="fg">
        ${fld('Etiketler <em>(virgülle)</em>', inp('tags', (st.tags || []).join(', '), 'placeholder="örn. mezun, burslu, veli takibi"'), 'w2')}
        ${fld('Özel notlar', `<textarea class="in" name="notes" rows="3">${esc(st.notes || '')}</textarea>`, 'wf')}
      </div></fieldset></form>`,
    foot: `<span class="hint left">Yalnız ad soyad zorunlu; eksikleri sonra tamamlayabilirsiniz.</span><button class="btn g" data-close>Vazgeç</button><button class="btn p" form="stuForm">${isNew ? 'Öğrenciyi ekle' : 'Kaydet'}</button>`
  });
}
A.newStudent = () => studentForm();
A.editStudent = el => studentForm(get('student', el.dataset.id));
A.saveStudent = f => {
  const d = formData(f), id = f.dataset.id, old = id ? get('student', id) : {};
  if (!d.name) { f.name.classList.add('err'); f.name.focus(); return; }
  if (d.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) { f.email.classList.add('err'); f.email.focus(); toast('E-posta adresi geçersiz görünüyor.', { err: true }); return; }
  for (const k of ['fee', 'dailyStudy', 'meetDuration', 'g_tyt', 'g_ayt', 'g_daily', 'g_weeklyQ', 'targetScore']) if (d[k] !== '' && num(d[k]) == null) { f[k].classList.add('err'); f[k].focus(); toast('Bu alana sayı girin.', { err: true }); return; }
  const st = {
    ...old, name: d.name, phone: d.phone, email: d.email, parent: d.parent, edu: d.edu, grade: d.grade, alan: d.alan, yksYear: d.yksYear, school: d.school, course: d.course,
    targetUni: d.targetUni, targetDept: d.targetDept, targetRank: d.targetRank, targetScore: d.targetScore, dailyStudy: d.dailyStudy, availability: d.availability,
    strong: d.strong || [], weak: d.weak || [], sourcesNote: d.sourcesNote, meetDay: d.meetDay, meetTime: d.meetTime, meetDuration: d.meetDuration, billing: d.billing, fee: d.fee,
    startDate: d.startDate, tags: d.tags ? d.tags.split(',').map(x => x.trim()).filter(Boolean) : [], notes: d.notes,
    goals: { ...(old.goals || {}), tyt: d.g_tyt, ayt: d.g_ayt, daily: d.g_daily, weeklyQ: d.g_weeklyQ }, status: old.status || 'active'
  };
  const s = save('student', st); closeModal();
  toast(id ? 'Öğrenci bilgileri güncellendi.' : 'Öğrenci eklendi.');
  if (!id) go(H.student(s.id)); else render();
};
A.setStatus = async el => {
  const s = get('student', el.dataset.id), to = el.dataset.to;
  const txt = { passive: 'Pasife alınan öğrenci aktif listeden çıkar; tüm geçmişi korunur.', archived: 'Arşivlenen öğrencinin bütün kayıtları saklanır ve dilediğinizde geri alınabilir.', active: 'Öğrenci yeniden aktif listeye alınır.' }[to];
  if (!(await confirmBox({ title: `${s.name}: ${ST_STU[to][0]}`, text: txt, ok: ST_STU[to][0] === 'Aktif' ? 'Aktifleştir' : ST_STU[to][0] + ' olarak işaretle' }))) return;
  save('student', { ...s, status: to, statusDate: today() }); toast('Durum güncellendi.'); render();
};
A.deleteStudent = async el => {
  const s = get('student', el.dataset.id);
  if (!(await confirmBox({ title: 'Öğrenciyi sil', text: `<b>${esc(s.name)}</b> ve ona bağlı tüm kayıtlar çöp kutusuna taşınır. Ayarlar › Çöp kutusu'ndan geri yükleyebilirsiniz. Kalıcı silme yalnızca çöp kutusundan yapılır.`, ok: 'Çöp kutusuna taşı', danger: true, type: s.name.split(' ')[0] }))) return;
  softDelete('student', s.id); toast('Öğrenci çöp kutusuna taşındı.', { action: 'Geri al', onAction: () => { restore('student', s.id); render(); } }); go('#ogrenciler');
};

/* profile */
const TABS = [['genel', 'Genel bakış'], ['program', 'Haftalık programlar'], ['deneme', 'Denemeler'], ['gorusme', 'Görüşmeler'], ['gelisim', 'Gelişim'], ['hedef', 'Hedefler & Konular'], ['kaynak', 'Kaynak & Ödev'], ['yanlis', 'Yanlış defteri'], ['gunluk', 'Günlük takip'], ['finans', 'Finans']];
const TAB_FN = {};
VIEWS.student = r => {
  const s = get('student', r.id);
  if (!s) return { title: 'Öğrenci bulunamadı', html: `<div class="empty big"><h2>Bu öğrenci bulunamadı</h2><p>Silinmiş olabilir; Ayarlar › Çöp kutusu'na bakın.</p><a class="btn" href="#ogrenciler">Öğrencilere dön</a></div>` };
  const tab = TAB_FN[r.tab] ? r.tab : 'genel';
  const yks = upcomingExams().find(x => x.global && /yks|tyt/i.test(x.name));
  const meta = [s.edu, s.grade, s.alan && (s.alan === 'TYT' ? 'Yalnız TYT' : s.alan), s.yksYear && 'YKS ' + s.yksYear, s.targetDept && 'Hedef: ' + [s.targetUni, s.targetDept].filter(Boolean).join(' ')].filter(Boolean).map(esc).join(' · ');
  const stt = s.status || 'active';
  const body = TAB_FN[tab](s);
  return {
    crumb: `<a href="${H.students(stt)}">Öğrenciler</a> / ${ST_STU[stt][0]}`, title: s.name,
    sub: meta + (yks ? ` · <b>${daysBetween(today(), yks.date)}</b> gün kaldı (${esc(yks.name)})` : ''),
    acts: `<button class="btn p" data-a="go" data-h="${H.session(s.id)}">${ic('chat')}Görüşmeye başla</button><button class="btn" data-a="go" data-h="${H.plan(s.id)}">${ic('tpl')}Bu haftanın programı</button>
      <button class="btn" data-a="editStudent" data-id="${s.id}">${ic('edit')}Düzenle</button><button class="btn g" data-a="stuMenu" data-id="${s.id}" aria-label="Diğer">${ic('more')}</button>`,
    html: `<nav class="tabs">${TABS.map(([k, n]) => `<a href="${H.student(s.id, k)}" class="${k === tab ? 'on' : ''}">${n}</a>`).join('')}</nav>` + (stt !== 'active' ? `<div class="banner">${esc(s.name)} şu an <b>${ST_STU[stt][0].toLocaleLowerCase('tr')}</b> durumda. <button class="btn sm" data-a="setStatus" data-id="${s.id}" data-to="active">Aktifleştir</button></div>` : '') + body.html,
    after: body.after
  };
};
A.stuMenu = el => {
  const s = get('student', el.dataset.id), st = s.status || 'active';
  openModal({
    title: s.name, body: `<div class="rows">
    <div class="r click" data-a="studentReport" data-id="${s.id}">${ic('down')}<div class="grow"><div class="ttl">Haftalık değerlendirme raporu</div><div class="sub">PDF / PNG olarak indir; veliye veya öğrenciye gönderin</div></div></div>
    <div class="r click" data-a="addReminder" data-id="${s.id}">${ic('clock')}<div class="grow"><div class="ttl">Öğrenciye özel hatırlatma</div><div class="sub">Takvime ve panele düşer</div></div></div>
    ${st !== 'active' ? `<div class="r click" data-a="setStatus" data-id="${s.id}" data-to="active"><div class="grow"><div class="ttl">Aktifleştir</div></div></div>` : ''}
    ${st !== 'passive' ? `<div class="r click" data-a="setStatus" data-id="${s.id}" data-to="passive"><div class="grow"><div class="ttl">Pasife al</div><div class="sub">Ara verdi; listelerden çıkar, veriler kalır</div></div></div>` : ''}
    ${st !== 'archived' ? `<div class="r click" data-a="setStatus" data-id="${s.id}" data-to="archived"><div class="grow"><div class="ttl">Arşivle</div><div class="sub">Koçluk bitti; kayıtlar saklanır</div></div></div>` : ''}
    <div class="r click" data-a="deleteStudent" data-id="${s.id}" style="color:var(--bad)">${ic('trash')}<div class="grow"><div class="ttl">Sil</div><div class="sub">Çöp kutusuna taşınır</div></div></div></div>`,
    onMount: (box, m) => box.addEventListener('click', e => { if (e.target.closest('[data-a]')) closeModal(m); }, true)
  });
};
/* ===== Profile tabs: overview, plans, meetings, resources, finance ===== */
TAB_FN.genel = s => {
  const ws = weekStart(), p = weekProgress(s.id), prev = getPlan(s.id, addDays(ws, -7)), ps = prev?.tasks?.length ? planStats(prev) : null;
  const ex = examsOf(s.id).slice(0, 4), lm = meetingsOf(s.id).find(m => m.status === 'done'), nm = meetingsOf(s.id).filter(m => m.status === 'planned' && m.date >= today()).pop();
  const rk = riskOf(s), g = s.goals || {};
  const hw = byStudent('homework', s.id).filter(h => h.status === 'open').sort((a, b) => (a.due || '9') < (b.due || '9') ? -1 : 1);
  const notes = (s.quickNotes || []).slice().reverse();
  const dayCells = p ? DAYS_S.map((d, i) => { const st = planStats(p.plan, null); const ts = (p.plan.tasks || []).filter(t => t.day === i); const pc = ts.length ? taskStats(ts).pct : null; return `<div style="flex:1;text-align:center"><div class="small muted">${d}</div><div class="num small" style="font-weight:600">${pc == null ? '·' : fmtPct(pc)}</div></div>`; }).join('') : '';
  const wkPlan = getPlan(s.id, ws), wkTs = sortTasks(wkPlan?.tasks || []);
  const wkGrid = wkTs.length ? `<section class="sec"><header><h2>Bu haftanın programı</h2><a class="muted" href="${H.plan(s.id)}">Düzenle</a></header><div class="week mini">${DAYS.map((d, i) => { const ts = wkTs.filter(t => t.day === i); return `<div class="day ${i === dayIdx(today()) ? 'today' : ''}"><div class="dh"><b>${d}</b><span>${fDs(addDays(ws, i))}</span></div><div class="tasks">${ts.map(t => `<div class="wt ${t.status === 'done' ? 'done' : t.status === 'partial' ? 'part' : ''}">${t.subject ? `<span class="sj c-${subjTone(t.subject)}">${esc(t.subject === 'gen' ? 'Genel' : subjName(t.subject))}</span>` : ''}<span class="tx">${esc(t.topic || t.kind || 'Görev')}${t.subtopic ? ' · ' + esc(t.subtopic) : ''}</span>${t.questions ? ` <span class="muted">· ${t.questions} soru</span>` : ''}</div>`).join('') || '<span class="muted small" style="padding:2px 4px">—</span>'}</div></div>`; }).join('')}</div></section>` : '';
  return {
    html: `${wkGrid}<div class="grid2"><div>
    <section class="sec"><header><h2>Bu hafta · ${fWeek(ws)}</h2><a class="muted" href="${H.plan(s.id)}">Programı aç</a></header>
      ${p ? `<div class="panel pad"><div style="display:flex;gap:16px;align-items:center;margin-bottom:12px"><b style="font-size:26px" class="num">${fmtPct(p.pct)}</b><div class="grow" style="flex:1">${barH(p.pct)}<div class="sub" style="margin-top:6px">Bugüne kadar · ${p.done} tamam, ${p.partial} kısmi / ${p.n} görev · ${p.qd}/${p.q} soru · ${fMin(p.md)} çalışma</div></div></div><div style="display:flex;gap:4px">${dayCells}</div></div>`
        : `<div class="empty">Bu hafta için program yok. <a href="${H.plan(s.id)}">Hazırla</a>${prev?.tasks?.length ? ' veya geçen haftayı kopyala.' : ''}</div>`}
      ${ps ? `<p class="small ink2" style="margin:10px 0 0">Geçen hafta: <b>${fmtPct(ps.pct)}</b> tamamlama · ${ps.qd}/${ps.q} soru · ${fMin(ps.md)}</p>` : ''}</section>
    <section class="sec"><header><h2>Son denemeler</h2><a class="muted" href="${H.student(s.id, 'deneme')}">Tümü</a></header>
      <div class="rows">${ex.map(e => `<div class="r click" data-a="editExam" data-id="${e.id}"><span class="time" style="width:58px">${fDs(e.date)}</span><div class="grow"><div class="ttl">${esc(e.name || examLabel(e))}</div><div class="sub">${examLabel(e)} · ${examSecs(e).map(([k, n]) => `${n} ${fmtN(e.type === 'BRANS' ? secNet(e.branch) : secNet(e.sections[k]), 2)}`).join(' · ')}</div></div><b class="num">${fmtN(examNet(e))}</b></div>`).join('') || `<div class="empty">Deneme girilmedi. <a href="javascript:void 0" data-a="newExam" data-id="${s.id}">Deneme ekle</a></div>`}</div></section>
    <section class="sec"><header><h2>Son görüşme</h2><a class="muted" href="${H.student(s.id, 'gorusme')}">Geçmiş</a></header>
      ${lm ? `<div class="small muted" style="margin-bottom:8px">${fDL(lm.date)} · ${esc(lm.type || '')}${lm.motivation ? ' · motivasyon ' + lm.motivation + '/5' : ''}</div>
      ${lm.newGoals ? `<div class="small ink2" style="font-weight:500;margin-bottom:4px">Belirlenen hedefler</div><div class="note" style="margin-bottom:10px">${esc(lm.newGoals)}</div>` : ''}
      ${lm.nextTopics ? `<div class="small ink2" style="font-weight:500;margin-bottom:4px">Sonraki görüşmede konuşulacak</div><div class="note">${esc(lm.nextTopics)}</div>` : ''}` : `<div class="empty">Henüz görüşme kaydı yok.</div>`}</section>
    <section class="sec"><header><h2>Hızlı notlar</h2><span class="muted">${notes.length}</span></header>
      <form data-submit="addQuickNote" data-id="${s.id}" style="display:flex;gap:8px;margin-bottom:10px"><input class="in" name="t" placeholder="Not yazıp Enter’a basın…" autocomplete="off"><button class="btn">Ekle</button></form>
      <div class="rows">${notes.map(n => `<div class="r"><div class="grow" style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(n.t)}<div class="sub">${fD(n.d)}</div></div><button class="ib" data-a="delQuickNote" data-id="${s.id}" data-n="${n.id}" aria-label="Notu sil">${ic('x')}</button></div>`).join('')}</div></section>
  </div><div>
    <section class="sec"><header><h2>Durum</h2>${chip(RISK_L[rk.level][0], RISK_L[rk.level][1])}</header>
      ${rk.flags.length ? rk.flags.map(f => `<div class="flag ${f.lvl > 1 ? 'bad' : ''}"><i></i><span>${esc(f.t)}</span></div>`).join('') : `<div class="flag ok"><i></i><span>Program, deneme ve görüşme takibinde sorun görünmüyor.</span></div>`}
      ${nm ? `<p class="small ink2" style="margin:10px 0 0">Sonraki görüşme: <b>${fDL(nm.date)} ${esc(nm.time || '')}</b></p>` : `<p class="small" style="margin:10px 0 0"><a href="javascript:void 0" data-a="planMeeting" data-id="${s.id}">Sonraki görüşmeyi planla</a></p>`}</section>
    <section class="sec"><header><h2>Bilgiler</h2><a class="muted" href="javascript:void 0" data-a="editStudent" data-id="${s.id}">Düzenle</a></header>
      <dl class="kv">
        <dt>Telefon</dt><dd>${esc(s.phone || '–')}</dd><dt>E-posta</dt><dd>${esc(s.email || '–')}</dd>${s.parent ? `<dt>Veli</dt><dd>${esc(s.parent)}</dd>` : ''}
        <dt>Okul</dt><dd>${esc(s.school || '–')}</dd><dt>Dershane</dt><dd>${esc(s.course || '–')}</dd>
        <dt>Hedef</dt><dd>${esc([s.targetUni, s.targetDept].filter(Boolean).join(' · ') || '–')}</dd>
        <dt>Hedef sıralama / puan</dt><dd>${esc(s.targetRank || '–')} / ${esc(s.targetScore || '–')}</dd>
        <dt>Net hedefi</dt><dd>TYT ${esc(g.tyt || '–')} · AYT ${esc(g.ayt || '–')}</dd>
        <dt>Günlük çalışma</dt><dd>${s.dailyStudy ? fMin(num(s.dailyStudy)) + ' (beyan)' : '–'}${g.daily ? ` · hedef ${fMin(num(g.daily))}` : ''}</dd>
        <dt>Müsaitlik</dt><dd>${esc(s.availability || '–')}</dd>
        <dt>Güçlü</dt><dd>${(s.strong || []).map(k => chip(subjName(k), 'sage')).join(' ') || '–'}</dd>
        <dt>Zorlandığı</dt><dd>${(s.weak || []).map(k => chip(subjName(k), 'rose')).join(' ') || '–'}</dd>
        <dt>Düzenli görüşme</dt><dd>${s.meetDay !== '' && s.meetDay != null ? DAYS[s.meetDay] + ' ' + esc(s.meetTime || '') : '–'}</dd>
        ${s.tags?.length ? `<dt>Etiketler</dt><dd>${s.tags.map(t => chip(t, 'lav')).join(' ')}</dd>` : ''}
      </dl>${s.sourcesNote ? `<div class="note" style="margin-top:12px">${esc(s.sourcesNote)}</div>` : ''}${s.notes ? `<div class="note" style="margin-top:12px">${esc(s.notes)}</div>` : ''}</section>
    <section class="sec"><header><h2>Açık ödevler</h2><a class="muted" href="${H.student(s.id, 'kaynak')}">Tümü</a></header>
      <div class="rows">${hw.slice(0, 5).map(h => `<div class="r click" data-a="editHomework" data-id="${h.id}"><div class="grow"><div class="ttl">${esc(h.title)}</div><div class="sub">${esc(subjName(h.subject))}${h.due ? ' · teslim ' + fDs(h.due) : ''}</div></div>${h.due && h.due < today() ? chip('Gecikti', 'bad') : ''}</div>`).join('') || `<div class="empty">Açık ödev yok.</div>`}</div></section>
  </div></div>`
  };
};
A.addQuickNote = f => { const t = f.t.value.trim(); if (!t) return; const s = get('student', f.dataset.id); save('student', { ...s, quickNotes: [...(s.quickNotes || []), { id: uid(), t, d: today() }] }); render(); setTimeout(() => $('form[data-submit=addQuickNote] input')?.focus(), 20); };
A.delQuickNote = el => { const s = get('student', el.dataset.id); const n = (s.quickNotes || []).find(x => x.id === el.dataset.n); save('student', { ...s, quickNotes: (s.quickNotes || []).filter(x => x.id !== el.dataset.n) }); render(); toast('Not silindi.', { action: 'Geri al', onAction: () => { const c = get('student', s.id); save('student', { ...c, quickNotes: [...(c.quickNotes || []), n] }); render(); } }); };

TAB_FN.program = s => {
  const plans = plansOf(s.id), ws = weekStart();
  const hasCur = plans.some(p => p.weekStart === ws);
  return {
    html: `<div class="acts" style="margin-bottom:16px"><a class="btn p" href="${H.plan(s.id)}">${ic('tpl')}${hasCur ? 'Bu haftanın programı' : 'Bu haftanın programını hazırla'}</a><a class="btn" href="${H.plan(s.id, addDays(ws, 7))}">Gelecek hafta</a></div>
    ${plans.length ? `<div class="panel"><table class="t stack"><thead><tr><th>Hafta</th><th class="n">Görev</th><th class="n">Soru</th><th class="n">Süre</th><th>Tamamlama</th><th>Not</th></tr></thead><tbody>
    ${plans.map(p => { const st = planStats(p); return `<tr class="click" data-a="go" data-h="${H.plan(s.id, p.weekStart)}"><td><b style="font-weight:500">${fWeek(p.weekStart)}</b>${p.weekStart === ws ? ' ' + chip('Bu hafta', 'sage') : p.weekStart > ws ? ' ' + chip('Gelecek', 'blue') : ''}</td><td class="n">${st.n}</td><td class="n">${st.qd} / ${st.q}</td><td class="n">${fMin(st.md)} / ${fMin(st.m)}</td><td><div style="display:flex;gap:8px;align-items:center"><div style="width:90px">${barH(st.pct)}</div><span class="num small">${fmtPct(st.pct)}</span></div></td><td class="sub" style="max-width:260px">${esc(p.note || '')}</td></tr>`; }).join('')}
    </tbody></table></div>` : `<div class="empty big"><h2>Henüz program yok</h2><p>Haftalık programlar burada geçmişiyle birlikte listelenir.</p></div>`}`
  };
};

TAB_FN.gorusme = s => {
  const ms = meetingsOf(s.id);
  return {
    html: `<div class="acts" style="margin-bottom:16px"><a class="btn p" href="${H.session(s.id)}">${ic('chat')}Yeni görüşme kaydı</a><button class="btn" data-a="planMeeting" data-id="${s.id}">${ic('cal')}Görüşme planla</button></div>
    ${ms.length ? ms.map(m => { const [ml, mt] = MEET_ST[m.status || 'done']; return `<section class="sec panel pad" style="margin-bottom:12px">
      <div style="display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;margin-bottom:${m.status === 'done' ? 10 : 0}px"><b>${fDL(m.date)}</b><span class="muted">${esc(m.time || '')} · ${esc(meetShort(m.type))}</span>${m.status !== 'done' ? chip(ml, mt) : ''}
      <span style="margin-left:auto" class="acts"><a class="btn sm" href="${H.session(s.id, m.id)}">${m.status === 'planned' ? 'Başlat' : 'Düzenle'}</a><button class="btn sm g" data-a="delMeeting" data-id="${m.id}">Sil</button></span></div>
      ${[['general', 'Genel durum'], ['prevEval', 'Önceki hafta'], ['notDone', 'Yapılamayanlar'], ['hardSubjects', 'Zorlanılan dersler'], ['examEval', 'Deneme değerlendirmesi'], ['newGoals', 'Yeni hafta hedefleri'], ['nextTopics', 'Sonraki görüşmede'], ['notes', 'Not']].filter(([k]) => m[k] && String(m[k]).trim()).map(([k, n]) => `<div class="small ink2" style="font-weight:500;margin:8px 0 3px">${n}</div><div class="note">${esc(Array.isArray(m[k]) ? m[k].map(subjName).join(', ') : m[k])}</div>`).join('')}
    </section>`; }).join('') : `<div class="empty big"><h2>Görüşme kaydı yok</h2><p>Görüşmeye başla ekranı, önceki haftanın özetini yanınıza getirir.</p></div>`}`
  };
};
A.delMeeting = async el => { const m = get('meeting', el.dataset.id); if (!(await confirmBox({ title: 'Görüşme kaydını sil', text: `${fDL(m.date)} tarihli kayıt çöp kutusuna taşınacak. Finans hesabından da düşer.`, ok: 'Sil', danger: true }))) return; softDelete('meeting', m.id); render(); toast('Görüşme silindi.', { action: 'Geri al', onAction: () => { restore('meeting', m.id); render(); } }); };

/* resources & homework */
TAB_FN.kaynak = s => {
  const rs = byStudent('resource', s.id).sort((a, b) => (a.status === 'done') - (b.status === 'done') || a.name.localeCompare(b.name, 'tr'));
  const hs = byStudent('homework', s.id).sort((a, b) => (a.status !== 'open') - (b.status !== 'open') || ((a.due || '9') < (b.due || '9') ? -1 : 1));
  return {
    html: `<div class="grid2e"><section class="sec"><header><h2>Kaynaklar</h2><button class="btn sm" data-a="newResource" data-id="${s.id}">${ic('plus')}Kaynak</button></header>
      ${rs.length ? `<table class="t stack"><thead><tr><th>Kaynak</th><th>Ders</th><th>İlerleme</th><th>Durum</th></tr></thead><tbody>${rs.map(r => `<tr class="click" data-a="editResource" data-id="${r.id}"><td><div class="ttl">${esc(r.name)}</div><div class="sub">${esc(r.publisher || '')}${r.startDate ? ' · ' + fDs(r.startDate) : ''}</div></td><td>${esc(subjName(r.subject))}</td><td><div style="display:flex;gap:6px;align-items:center"><div style="width:70px">${barH((num(r.progress) || 0) / 100)}</div><span class="num small">%${num(r.progress) || 0}</span></div>${num(r.total) ? `<div class="sub">${esc(r.solved || 0)} / ${esc(r.total)} test${r.level ? ' · ' + esc(r.level) : ''}</div>` : r.level ? `<div class="sub">${esc(r.level)}</div>` : ''}</td><td>${chip(...RES_ST[r.status || 'wip'])}</td></tr>`).join('')}</tbody></table>` : `<div class="empty">Kaynak eklenmedi. Kitap ve soru bankalarını ilerleme yüzdesiyle takip edin.</div>`}
      ${s.sourcesNote ? `<div class="note" style="margin-top:12px">${esc(s.sourcesNote)}</div>` : ''}</section>
    <section class="sec"><header><h2>Ödevler</h2><button class="btn sm" data-a="newHomework" data-id="${s.id}">${ic('plus')}Ödev</button></header>
      ${hs.length ? `<div class="rows">${hs.map(h => { const late = h.status === 'open' && h.due && h.due < today(); return `<div class="r click" data-a="editHomework" data-id="${h.id}"><div class="grow"><div class="ttl">${esc(h.title)}</div><div class="sub">${esc(subjName(h.subject))}${h.due ? ' · teslim ' + fD(h.due) : ''}</div></div>${late ? chip('Gecikti', 'bad') : chip(...HW_ST[h.status || 'open'])}<button class="btn sm" data-a="hwDone" data-id="${h.id}">${h.status === 'done' ? 'Geri al' : 'Tamamlandı'}</button></div>`; }).join('')}</div>` : `<div class="empty">Öğrenciye özel ödev yok.</div>`}</section></div>`
  };
};
function resourceForm(r) {
  openModal({
    title: r.id ? 'Kaynağı düzenle' : 'Yeni kaynak', body: `<form data-submit="saveResource" id="resF" data-id="${r.id || ''}" data-sid="${r.studentId}"><div class="fg">
    ${fld('Kaynak adı', inp('name', r.name, 'required autofocus'), 'w2')}${fld('Ders', `<select class="in" name="subject">${subjOptions(r.subject)}</select>`)}${fld('Yayın', inp('publisher', r.publisher))}
    ${fld('Başlangıç', inp('startDate', r.startDate || today(), 'type="date"'))}${fld('Durum', `<select class="in" name="status">${Object.entries(RES_ST).map(([k, [n]]) => opt(k, n, r.status || 'wip')).join('')}</select>`)}
    ${fld('Zorluk seviyesi', zvSel('level', TK_ZORLUK, r.level, 'Seçin'))}${fld('Toplam test / sayfa', inp('total', r.total, 'inputmode="numeric"'))}${fld('Çözülen test / sayfa', inp('solved', r.solved, 'inputmode="numeric"'))}
    ${fld('İlerleme <em>(%, toplam girilince kendiliğinden)</em>', `<input class="in" type="number" min="0" max="100" name="progress" value="${esc(r.progress ?? 0)}">`)}
    ${fld('Notlar', `<textarea class="in" name="notes">${esc(r.notes || '')}</textarea>`, 'wf')}</div></form>`,
    foot: `${r.id ? `<button class="btn d g left" data-a="delResource" data-id="${r.id}">Sil</button>` : ''}<button class="btn g" data-close>Vazgeç</button><button class="btn p" form="resF">Kaydet</button>`
  });
}
A.newResource = el => resourceForm({ studentId: el.dataset.id });
A.editResource = el => resourceForm(get('resource', el.dataset.id));
A.saveResource = f => { const d = formData(f); if (!d.name) return; const tot = num(d.total), sv = num(d.solved); const p = tot > 0 && sv != null ? clamp(Math.round(sv / tot * 100), 0, 100) : clamp(int0(d.progress), 0, 100); save('resource', { ...(get('resource', f.dataset.id) || {}), ...d, progress: p, status: p === 100 && d.status === 'wip' ? 'done' : d.status, studentId: f.dataset.sid, id: f.dataset.id || undefined }); closeModal(); render(); toast('Kaynak kaydedildi.'); };
A.delResource = el => { softDelete('resource', el.dataset.id); closeModal(); render(); toast('Kaynak silindi.', { action: 'Geri al', onAction: () => { restore('resource', el.dataset.id); render(); } }); };
function homeworkForm(h) {
  openModal({
    title: h.id ? 'Ödevi düzenle' : 'Yeni ödev', body: `<form data-submit="saveHomework" id="hwF" data-id="${h.id || ''}" data-sid="${h.studentId}"><div class="fg">
    ${fld('Ödev', inp('title', h.title, 'required autofocus placeholder="örn. Paragraf soru bankası 3. test"'), 'wf')}${fld('Ders', `<select class="in" name="subject">${subjOptions(h.subject)}</select>`)}
    ${fld('Teslim tarihi', inp('due', h.due || addDays(today(), 7), 'type="date"'))}${fld('Durum', `<select class="in" name="status">${Object.entries(HW_ST).map(([k, [n]]) => opt(k, n, h.status || 'open')).join('')}</select>`)}
    ${fld('Not', `<textarea class="in" name="notes">${esc(h.notes || '')}</textarea>`, 'wf')}</div></form>`,
    foot: `${h.id ? `<button class="btn d g left" data-a="delHomework" data-id="${h.id}">Sil</button>` : ''}<button class="btn g" data-close>Vazgeç</button><button class="btn p" form="hwF">Kaydet</button>`
  });
}
A.newHomework = el => homeworkForm({ studentId: el.dataset.id });
A.editHomework = el => homeworkForm(get('homework', el.dataset.id));
A.saveHomework = f => { const d = formData(f); if (!d.title) return; save('homework', { ...(get('homework', f.dataset.id) || {}), ...d, studentId: f.dataset.sid, id: f.dataset.id || undefined }); closeModal(); render(); toast('Ödev kaydedildi.'); };
A.delHomework = el => { softDelete('homework', el.dataset.id); closeModal(); render(); toast('Ödev silindi.', { action: 'Geri al', onAction: () => { restore('homework', el.dataset.id); render(); } }); };
A.hwDone = el => { const h = get('homework', el.dataset.id); save('homework', { ...h, status: h.status === 'done' ? 'open' : 'done', doneDate: today() }); render(); };

/* student finance */
TAB_FN.finans = s => {
  const f = financeOf(s);
  const led = [...(s.billing === 'manual' ? [] : f.meets.map(m => ({ d: m.date, t: `${m.type || 'Görüşme'}`, c: num(m.fee) ?? f.fee, kind: 'm', id: m.id }))),
  ...f.charges.map(c => ({ d: c.date, t: c.note || 'Ücret', c: c.amount, kind: 'c', id: c.id })), ...f.pays.map(p => ({ d: p.date, t: (p.method ? p.method + ' · ' : '') + (p.note || 'Ödeme'), p: p.amount, kind: 'p', id: p.id }))].sort((a, b) => a.d < b.d ? 1 : -1);
  return {
    html: `<div class="figs"><div><b>${fmtTL(f.fee)}</b><span>${s.billing === 'manual' ? 'Paket / manuel' : 'Görüşme ücreti'}</span></div><div><b>${f.meets.length}</b><span>Ücretli görüşme</span></div><div><b>${fmtTL(f.earned)}</b><span>Hak edilen</span></div><div><b>${fmtTL(f.paid)}</b><span>Ödenen</span></div><div><b style="color:var(--${f.due > 0 ? 'bad' : 'sage-d'})">${fmtTL(f.due)}</b><span>${f.due >= 0 ? 'Kalan borç' : 'Fazla ödeme'}</span></div></div>
    <div class="acts" style="margin-bottom:16px"><button class="btn p" data-a="newPayment" data-id="${s.id}">${ic('plus')}Ödeme al</button><button class="btn" data-a="newCharge" data-id="${s.id}">Ücret / paket ekle</button><button class="btn g" data-a="editStudent" data-id="${s.id}">Ücret ayarı</button></div>
    ${led.length ? `<div class="panel"><table class="t stack"><thead><tr><th>Tarih</th><th>Açıklama</th><th class="n">Borç</th><th class="n">Ödeme</th><th></th></tr></thead><tbody>${led.map(l => `<tr><td class="nowrap">${fD(l.d)}</td><td>${esc(l.t)}${l.kind === 'm' ? ' <span class="sub">otomatik</span>' : ''}</td><td class="n">${l.c != null ? fmtTL(l.c) : ''}</td><td class="n">${l.p != null ? fmtTL(l.p) : ''}</td><td class="n">${l.kind !== 'm' ? `<button class="btn sm g" data-a="editPayment" data-id="${l.id}">Düzenle</button>` : `<a class="btn sm g" href="${H.session(s.id, l.id)}">Görüşme</a>`}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">Henüz hareket yok. “Yapıldı” olarak kaydedilen görüşmeler ücretle otomatik borçlandırılır.</div>`}
    <p class="hint">Ücret, görüşme kaydında farklı girilebilir; “Ücretsiz” işaretli görüşmeler hesaba katılmaz.</p>`
  };
};
function paymentForm(p) {
  const charge = p.type === 'charge';
  openModal({
    title: (p.id ? 'Düzenle: ' : '') + (charge ? 'Ücret / paket' : 'Ödeme'), body: `<form data-submit="savePayment" id="payF" data-id="${p.id || ''}" data-sid="${p.studentId}" data-type="${p.type || 'pay'}"><div class="fg">
    ${fld('Tutar <em>(₺)</em>', inp('amount', p.amount, 'required autofocus inputmode="decimal"'))}${fld('Tarih', inp('date', p.date || today(), 'type="date"'))}
    ${charge ? '' : fld('Yöntem', `<select class="in" name="method">${['Havale/EFT', 'Nakit', 'Kart', 'Diğer'].map(x => opt(x, x, p.method)).join('')}</select>`)}
    ${fld('Açıklama', inp('note', p.note, charge ? 'placeholder="örn. Aralık paketi (4 görüşme)"' : 'placeholder="örn. Kasım ödemesi"'), 'wf')}</div></form>`,
    foot: `${p.id ? `<button class="btn d g left" data-a="delPayment" data-id="${p.id}">Sil</button>` : ''}<button class="btn g" data-close>Vazgeç</button><button class="btn p" form="payF">Kaydet</button>`
  });
}
A.newPayment = el => paymentForm({ studentId: el.dataset.id, amount: Math.max(0, financeOf(get('student', el.dataset.id)).due) || '' });
A.newCharge = el => paymentForm({ studentId: el.dataset.id, type: 'charge' });
A.editPayment = el => paymentForm(get('payment', el.dataset.id));
A.savePayment = f => { const d = formData(f), a = num(d.amount); if (a == null || a <= 0) { f.amount.classList.add('err'); toast('Geçerli bir tutar girin.', { err: true }); return; } save('payment', { ...(get('payment', f.dataset.id) || {}), ...d, amount: a, type: f.dataset.type, studentId: f.dataset.sid, id: f.dataset.id || undefined }); closeModal(); render(); toast('Kaydedildi.'); };
A.delPayment = async el => { if (!(await confirmBox({ title: 'Kaydı sil', text: 'Bu finans hareketi çöp kutusuna taşınacak.', ok: 'Sil', danger: true }))) return; softDelete('payment', el.dataset.id); closeModal(); render(); toast('Silindi.', { action: 'Geri al', onAction: () => { restore('payment', el.dataset.id); render(); } }); };
/* ===== Weekly planner ===== */
const ALIAS = (() => {
  const m = new Map();
  const add = (a, k) => { a = norm(a); if (!m.has(a)) m.set(a, k); };
  const words = { 'tr': ['türkçe', 'tr', 'turkce'], 'mat': ['matematik', 'mat', 'temel mat'], 'geo': ['geometri', 'geo'], 'fiz': ['fizik', 'fiz'], 'kim': ['kimya', 'kim'], 'biy': ['biyoloji', 'biyo', 'biy'], 'tar': ['tarih', 'tar'], 'cog': ['coğrafya', 'coğ', 'cog'], 'fel': ['felsefe', 'fel'], 'din': ['din', 'din kültürü'], 'edb': ['edebiyat', 'edb', 'ede'] };
  for (const [suf, ws] of Object.entries(words)) for (const w of ws) {
    if (SUBJ['tyt-' + suf]) add('tyt ' + w, 'tyt-' + suf);
    if (SUBJ['ayt-' + suf]) add('ayt ' + w, 'ayt-' + suf);
  }
  for (const [suf, ws] of Object.entries(words)) for (const w of ws) add(w, SUBJ['tyt-' + suf] ? 'tyt-' + suf : 'ayt-' + suf);
  for (const a of ['ydt', 'ingilizce', 'yabancı dil', 'dil']) add(a, 'ydt');
  add('genel', 'gen'); add('deneme', 'gen'); add('tyt deneme', 'gen'); add('ayt deneme', 'gen');
  return m;
})();
function parseQuick(text) {
  const t = { id: uid(), status: 'none' };
  let words = text.trim().split(/\s+/).filter(Boolean);
  for (const n of [3, 2, 1]) { if (words.length >= n) { const k = ALIAS.get(norm(words.slice(0, n).join(' '))); if (k) { t.subject = k; if (/deneme/.test(norm(words.slice(0, n).join(' ')))) { t.kind = 'Deneme'; t.topic = words.slice(0, n).join(' ').replace(/^./, c => c.toLocaleUpperCase('tr')); } words = words.slice(n); break; } } }
  const rest = [];
  const KW = { tekrar: 'Konu tekrarı', tekrari: 'Konu tekrarı', konu: 'Konu çalışması', tarama: 'Konu taraması', deneme: 'Deneme', video: 'Video ders', okuma: 'Okuma', soru: null };
  for (let i = 0; i < words.length; i++) {
    const w = words[i], nw = norm(w); let mm;
    if ((mm = nw.match(/^(\d+)(s|soru)$/))) { t.questions = +mm[1]; continue; }
    if ((mm = nw.match(/^(\d+)(dk|dakika|d)$/))) { t.minutes = +mm[1]; continue; }
    if ((mm = nw.match(/^(\d+(?:[.,]\d+)?)(sa|saat)$/))) { t.minutes = Math.round(parseFloat(mm[1].replace(',', '.')) * 60); continue; }
    if (/^\d+$/.test(nw) && norm(words[i + 1] || '') === 'soru') { t.questions = +nw; i++; continue; }
    if (/^\d+$/.test(nw) && /^(dk|dakika)$/.test(norm(words[i + 1] || ''))) { t.minutes = +nw; i++; continue; }
    if (w.startsWith('@') && w.length > 1) { t.source = w.slice(1).replace(/_/g, ' '); continue; }
    if (nw in KW && KW[nw] && (i === words.length - 1 || i === 0)) { t.kind = KW[nw]; continue; }
    rest.push(w);
  }
  let topic = rest.join(' ').trim();
  if (topic.includes('/')) { const [a, ...b] = topic.split('/'); topic = a.trim(); t.subtopic = b.join('/').trim(); }
  if (topic) t.topic = matchTopic(t.subject, topic) && norm(matchTopic(t.subject, topic)) === norm(topic) ? matchTopic(t.subject, topic) : topic.replace(/^./, c => c.toLocaleUpperCase('tr'));
  if (!t.subject && t.topic) { const n = norm(t.topic); const hit = SUBJECTS.find(x => (CURR[x.k] || []).some(c => norm(c) === n)) || SUBJECTS.find(x => (CURR[x.k] || []).some(c => n.length > 4 && norm(c).startsWith(n))); if (hit) { t.subject = hit.k; t.topic = CURR[hit.k].find(c => norm(c) === n || norm(c).startsWith(n)); } }
  if (!t.kind) t.kind = t.questions ? 'Soru çözümü' : 'Konu çalışması';
  return t;
}

const sortTasks = ts => ts.slice().sort((a, b) => a.day - b.day || (a.order ?? 0) - (b.order ?? 0));
function planOrNew(sid, ws) { return getPlan(sid, ws) || { id: planId(sid, ws), studentId: sid, weekStart: ws, tasks: [], log: [] }; }
function savePlan(p, logMsg) {
  if (logMsg) p.log = [...(p.log || []), { t: new Date().toISOString(), m: logMsg }].slice(-40);
  p.tasks = sortTasks(p.tasks || []);
  const byDay = {}; p.tasks.forEach(t => { byDay[t.day] = (byDay[t.day] || 0); t.order = byDay[t.day]++; });
  return save('plan', p);
}
let planFocus = null;

function taskMeta(t) {
  const bits = [];
  if (t.kind && !['Soru çözümü', 'Konu çalışması'].includes(t.kind)) bits.push(t.kind);
  if (t.rev) bits.push(t.rev);
  if (t.questions) bits.push(t.status === 'partial' && t.doneQuestions != null ? `${t.doneQuestions}/${t.questions} soru` : `${t.questions} soru`);
  if (t.minutes) bits.push(t.status === 'partial' && t.doneMinutes != null && !t.questions ? `${t.doneMinutes}/${t.minutes} dk` : `${t.minutes} dk`);
  if (t.source) bits.push(t.source);
  return bits.join(' · ');
}
const sjPill = k => k ? `<span class="sj c-${subjTone(k)}">${esc(SUBJ[k] ? (SUBJ[k].lvl ? SUBJ[k].lvl + ' ' : '') + SUBJ[k].s : k)}</span>` : '';
function taskCard(t) {
  const cls = t.status === 'done' ? 'done' : t.status === 'partial' ? 'part' : '';
  return `<div class="task ${cls}" draggable="true" tabindex="0" data-t="${t.id}" data-a="editTask" data-id="${t.id}">
    <button class="ck" data-a="toggleTask" data-id="${t.id}" aria-label="Tamamlandı olarak işaretle" title="Tıkla: tamamlandı · Shift+tık: kısmen">${t.status === 'done' ? ic('check') : ''}</button>
    ${sjPill(t.subject)}<span class="tp">${esc(t.topic || t.kind || 'Görev')}${t.subtopic ? ` <span class="muted" style="font-weight:400">· ${esc(t.subtopic)}</span>` : ''}</span>
    ${taskMeta(t) ? `<span class="mt">${esc(taskMeta(t))}</span>` : ''}${t.note ? `<span class="mt" style="font-style:italic">${esc(t.note)}</span>` : ''}
    <span class="ta"><button class="ib" data-a="dupTask" data-id="${t.id}" title="Kopyala" aria-label="Kopyala">${ic('copy')}</button><button class="ib" data-a="delTask" data-id="${t.id}" title="Sil" aria-label="Sil">${ic('trash')}</button></span></div>`;
}

VIEWS.planner = r => {
  const s = get('student', r.id);
  if (!s) return { title: 'Program', html: `<div class="empty big"><h2>Öğrenci bulunamadı</h2><a class="btn" href="#ogrenciler">Öğrenciler</a></div>` };
  const ws = weekStart(r.ws), p = planOrNew(s.id, ws), st = planStats(p), cur = ws === weekStart(), td = dayIdx(today());
  const tasks = sortTasks(p.tasks || []);
  const prevSrc = plansOf(s.id).find(x => x.weekStart < ws && x.tasks?.length);
  const subjAgg = subjectBreakdown([p]).slice(0, 8);
  const cols = DAYS.map((d, i) => {
    const ts = tasks.filter(t => t.day === i), ds = taskStats(ts), date = addDays(ws, i);
    return `<div class="day ${cur && i === td ? 'today' : ''}"><div class="dh"><b>${d}</b><span>${fDs(date)}</span></div>
      ${ts.length ? `<div class="dmeta">${barH(ds.pct)}<span class="num">${fmtPct(ds.pct)}</span></div>` : ''}
      <div class="tasks" data-day="${i}">${ts.map(taskCard).join('')}</div>
      ${ts.length ? `<div class="dmeta" style="padding:0 10px 6px">${[ds.q && ds.q + ' soru', ds.m && fMin(ds.m)].filter(Boolean).join(' · ')}</div>` : ''}<div class="qadd"><input data-day="${i}" placeholder="+ Görev ekle" aria-label="${d} için görev ekle" autocomplete="off"></div></div>`;
  }).join('');
  const sopts = activeStudents().map(x => opt(x.id, x.name, s.id)).join('');
  return {
    crumb: `<a href="${H.student(s.id)}">${esc(s.name)}</a> / Haftalık program`, title: 'Haftalık program',
    acts: `<select class="in" style="width:auto;min-width:170px" id="plStu" aria-label="Öğrenci değiştir">${sopts}</select>
      <button class="btn" data-a="present" data-id="${s.id}" data-ws="${ws}">${ic('screen')}Sunum</button><button class="btn" data-a="planPDF" data-id="${s.id}" data-ws="${ws}">${ic('down')}PDF</button><button class="btn g" data-a="planMore" data-id="${s.id}" data-ws="${ws}" aria-label="Diğer">${ic('more')}</button>`,
    html: `<div class="wkbar"><button class="btn" data-a="go" data-h="${H.plan(s.id, addDays(ws, -7))}" title="Önceki hafta (Alt ←)" aria-label="Önceki hafta">${ic('left')}</button><span class="wk">${fWeek(ws)}</span><button class="btn" data-a="go" data-h="${H.plan(s.id, addDays(ws, 7))}" title="Sonraki hafta (Alt →)" aria-label="Sonraki hafta">${ic('right')}</button>
      ${cur ? chip('Bu hafta', 'sage') : `<button class="btn g" data-a="go" data-h="${H.plan(s.id)}">Bu haftaya dön</button>`}
      <span style="flex:1"></span>
      ${prevSrc ? `<button class="btn ${tasks.length ? '' : 'p'}" data-a="copyPrev" data-id="${s.id}" data-ws="${ws}">${ic('copy')}${prevSrc.weekStart === addDays(ws, -7) ? 'Geçen haftayı kopyala' : 'Son programı kopyala (' + fDs(prevSrc.weekStart) + ')'}</button>` : ''}
      <button class="btn" data-a="applyTpl" data-id="${s.id}" data-ws="${ws}">${ic('tpl')}Şablon uygula</button></div>
    <div class="wkstats"><span>Tamamlama <b>${fmtPct(st.pct)}</b></span><span>Görev <b>${st.done}${st.partial ? '+' + st.partial : ''} / ${st.n}</b></span><span>Soru <b>${st.qd} / ${st.q}</b></span><span>Süre <b>${fMin(st.md)} / ${fMin(st.m)}</b></span>
      ${subjAgg.length ? `<span class="chips">${subjAgg.map(x => `<span class="chip c-${subjTone(x.k)}" title="${esc(subjName(x.k))}">${esc(SUBJ[x.k]?.lvl || '')} ${esc(SUBJ[x.k]?.s || x.k)} · ${x.q ? x.q + ' s' : fMin(x.m)}</span>`).join('')}</span>` : ''}</div>
    ${!tasks.length ? `<div class="banner info">Boş bir hafta. Bir günün altındaki kutuya yazıp Enter’a basın — ör. <b>tyt mat problemler 40s 60dk</b>. ${prevSrc ? 'Ya da önceki haftanın programını tek tıkla kopyalayın.' : ''}</div>` : ''}
    <div class="week" id="week">${cols}</div>
    <div class="grid2e" style="margin-top:20px"><section class="sec"><header><h2>Haftanın notu</h2><span class="muted small">Sunum ve PDF’te görünür</span></header>
      <textarea class="in" id="plNote" rows="3" placeholder="Bu haftanın odağı, öğrenciye not…">${esc(p.note || '')}</textarea></section>
      <section class="sec"><header><h2>Değişiklik kaydı</h2><span class="muted small">${(p.log || []).length}</span></header>
      <div class="rows" style="max-height:150px;overflow:auto">${(p.log || []).slice().reverse().map(l => `<div class="r small"><span class="muted nowrap">${fDs(locD(l.t))} ${locT(l.t)}</span><span class="grow">${esc(l.m)}</span></div>`).join('') || '<div class="empty small">Henüz kayıt yok.</div>'}</div></section></div>
    <p class="hint">Enter: ekle · Tab: sonraki gün · Kart üzerinde Enter: düzenle, Boşluk: tamamla, Delete: sil · Kartları sürükleyerek gün değiştirin.</p>`,
    after: el => plannerBind(el, s, ws)
  };
};
function plannerBind(el, s, ws) {
  el.ownerDocument.getElementById('plStu').onchange = e => go(H.plan(e.target.value, ws));
  for (const i of $$('.qadd input', el)) {
    i.onkeydown = e => {
      if (e.key === 'Enter' && i.value.trim()) {
        e.preventDefault(); const p = planOrNew(s.id, ws), t = parseQuick(i.value); t.day = +i.dataset.day; t.order = 999;
        p.tasks = [...(p.tasks || []), t]; planFocus = t.day; savePlan(p, !getPlan(s.id, ws) ? 'Program oluşturuldu' : null); render();
      } else if (e.key === 'Escape') { i.value = ''; i.blur(); }
    };
  }
  if (planFocus != null) { const f = $(`.qadd input[data-day="${planFocus}"]`, el); f?.focus(); planFocus = null; }
  const note = $('#plNote', el); let nt;
  note.oninput = () => { clearTimeout(nt); nt = setTimeout(() => { const p = planOrNew(s.id, ws); if ((p.note || '') !== note.value) { p.note = note.value; save('plan', p); } }, 700); };
  note.onblur = () => { clearTimeout(nt); const p = planOrNew(s.id, ws); if ((p.note || '') !== note.value) { p.note = note.value; save('plan', p); } };
  /* drag & drop */
  let dragId = null;
  for (const c of $$('.task', el)) {
    c.ondragstart = e => { dragId = c.dataset.t; c.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', dragId); } catch (x) { } };
    c.ondragend = () => { c.classList.remove('drag'); $$('.tasks.over', el).forEach(x => x.classList.remove('over')); };
    c.onkeydown = e => {
      if (e.target !== c) return;
      if (e.key === 'Enter') { e.preventDefault(); A.editTask(c); }
      else if (e.key === ' ') { e.preventDefault(); A.toggleTask(c); }
      else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); A.delTask(c); }
    };
  }
  for (const col of $$('.tasks', el)) {
    col.ondragover = e => { if (!dragId) return; e.preventDefault(); col.classList.add('over'); };
    col.ondragleave = e => { if (!col.contains(e.relatedTarget)) col.classList.remove('over'); };
    col.ondrop = e => {
      e.preventDefault(); col.classList.remove('over'); if (!dragId) return;
      const p = getPlan(s.id, ws); if (!p) return; const t = p.tasks.find(x => x.id === dragId); if (!t) return;
      const day = +col.dataset.day, cards = $$('.task', col).filter(x => x.dataset.t !== dragId);
      let idx = cards.findIndex(x => e.clientY < x.getBoundingClientRect().top + x.offsetHeight / 2); if (idx < 0) idx = cards.length;
      const others = sortTasks(p.tasks.filter(x => x.day === day && x.id !== dragId));
      const moved = t.day !== day; t.day = day; others.splice(idx, 0, t); others.forEach((x, k) => x.order = k);
      savePlan(p, moved ? `“${t.topic || t.kind}” ${DAYS[day]} gününe taşındı` : null); dragId = null; render();
    };
  }
}
function findTask(id) { const p = getPlan(R.id, weekStart(R.ws)); return p ? [p, p.tasks.find(t => t.id === id)] : [null, null]; }
A.toggleTask = (el, e) => {
  const [p, t] = findTask(el.dataset.id); if (!t) return;
  if (e?.shiftKey) { taskEditor(p, t, true); return; }
  const was = t.status; t.status = was === 'done' ? 'none' : 'done';
  if (t.status === 'done') { delete t.doneQuestions; delete t.doneMinutes; }
  savePlan(p); render();
  const el2 = $(`.task[data-t="${t.id}"]`); el2?.focus();
  if (t.status === 'done') topicNudge(p.studentId, t);
};
function topicNudge(sid, t) {
  const tp = matchTopic(t.subject, t.topic); if (!tp) return;
  const s = get('student', sid), k = topicKey(t.subject, tp), cur = (s.topics || {})[k]?.s || 'none';
  const s2 = { ...s, topics: { ...(s.topics || {}), [k]: { ...((s.topics || {})[k] || {}), s: cur, d: today() } } };
  save('student', s2);
  const target = /tekrar/i.test(t.kind || '') ? (cur === 'rev' ? 'ok' : null) : (['none', 'wip'].includes(cur) && /Konu/.test(t.kind || '') ? 'done' : cur === 'done' && t.questions ? 'q' : null);
  if (!target || target === 'q') return;
  toast(`Konu takibi: “${tp}” → ${TST[target].n}?`, { action: 'Güncelle', onAction: () => { const c = get('student', sid); save('student', { ...c, topics: { ...(c.topics || {}), [k]: { s: target, d: today() } } }); toast('Konu durumu güncellendi.'); } });
}
A.dupTask = el => { const [p, t] = findTask(el.dataset.id); if (!t) return; const c = { ...deep(t), id: uid(), status: 'none', order: (t.order ?? 0) + 0.5 }; delete c.doneQuestions; delete c.doneMinutes; p.tasks.push(c); savePlan(p); render(); toast('Görev kopyalandı.'); };
A.delTask = el => {
  const [p, t] = findTask(el.dataset.id); if (!t) return;
  p.tasks = p.tasks.filter(x => x.id !== t.id); savePlan(p, `Görev silindi: ${subjName(t.subject)} ${t.topic || ''}`); render(); closeDrawer();
  toast('Görev silindi.', { action: 'Geri al', onAction: () => { const q = getPlan(p.studentId, p.weekStart); q.tasks.push(t); savePlan(q, 'Silinen görev geri alındı'); render(); } });
};
A.editTask = el => { const [p, t] = findTask(el.dataset.id); if (t) taskEditor(p, t); };
function taskEditor(p, t, focusPartial) {
  const s = get('student', p.studentId);
  const tps = t.subject ? topicsOf(s, t.subject) : [];
  const resNames = byStudent('resource', s.id).map(r => r.name);
  const tm = matchTopic(t.subject, t.topic); const tst = tm ? ((s.topics || {})[topicKey(t.subject, tm)]?.s || 'none') : null;
  openDrawer('Görevi düzenle', `<form data-submit="saveTask" id="tkF" data-id="${t.id}"><div class="fg" style="grid-template-columns:1fr 1fr">
    ${fld('Ders', `<select class="in" name="subject" id="tkSub">${subjOptions(t.subject)}</select>`, 'wf')}
    ${fld('Konu', `<input class="in" name="topic" list="tkTopics" value="${esc(t.topic || '')}" autocomplete="off"><datalist id="tkTopics">${tps.map(x => `<option value="${esc(x)}">`).join('')}</datalist>`, 'wf')}
    ${fld('Alt konu', inp('subtopic', t.subtopic), 'wf')}
    ${fld('Çalışma türü', `<select class="in" name="kind">${KINDS.map(k => opt(k, k, t.kind)).join('')}</select>`)}
    ${fld('Tekrar durumu', `<select class="in" name="rev">${['', '1. tekrar', '2. tekrar', '3. tekrar', 'Genel tekrar'].map(k => opt(k, k || '—', t.rev)).join('')}</select>`)}
    ${fld('Soru sayısı', inp('questions', t.questions, 'type="number" min="0" inputmode="numeric"'))}${fld('Hedef süre <em>(dk)</em>', inp('minutes', t.minutes, 'type="number" min="0" inputmode="numeric"'))}
    ${fld('Kaynak', `<input class="in" name="source" list="tkRes" value="${esc(t.source || '')}"><datalist id="tkRes">${resNames.map(x => `<option value="${esc(x)}">`).join('')}</datalist>`)}
    ${fld('Gün', `<select class="in" name="day">${DAYS.map((d, i) => opt(i, d, t.day)).join('')}</select>`)}
    ${fld('Açıklama / not', `<textarea class="in" name="note" rows="2">${esc(t.note || '')}</textarea>`, 'wf')}
    <div class="f wf"><span class="small ink2" style="font-weight:500">Durum</span><div class="seg" id="tkSt">${[['none', 'Yapılmadı'], ['partial', 'Kısmen'], ['done', 'Tamamlandı']].map(([k, n]) => `<button type="button" data-v="${k}" class="${(t.status || 'none') === k ? 'on' : ''}">${n}</button>`).join('')}</div><input type="hidden" name="status" value="${t.status || 'none'}"></div>
    <div class="fg wf" id="tkPart" style="grid-template-columns:1fr 1fr;${t.status === 'partial' ? '' : 'display:none'}">${fld('Çözülen soru', inp('doneQuestions', t.doneQuestions, 'type="number" min="0"'))}${fld('Yapılan süre <em>(dk)</em>', inp('doneMinutes', t.doneMinutes, 'type="number" min="0"'))}</div>
    ${tm ? `<div class="f wf"><span class="small ink2" style="font-weight:500">Konu takibi · ${esc(tm)}</span><div class="sts" id="tkTop">${TOPIC_ST.map(([k, n, c]) => `<button type="button" data-v="${k}" class="${tst === k ? 'on c-' + c : ''}">${n}</button>`).join('')}</div></div>` : ''}
    </div></form>`,
    `<button class="btn d g" data-a="delTask" data-id="${t.id}" style="margin-right:auto">Sil</button><button class="btn" data-a="dupTask" data-id="${t.id}">Kopyala</button><button class="btn p" form="tkF">Kaydet</button>`,
    d => {
      const f = d.querySelector('form');
      d.querySelector('#tkSt').onclick = e => { const b = e.target.closest('button'); if (!b) return; f.status.value = b.dataset.v; $$('#tkSt button', d).forEach(x => x.classList.toggle('on', x === b)); d.querySelector('#tkPart').style.display = b.dataset.v === 'partial' ? '' : 'none'; if (b.dataset.v === 'partial') f.doneQuestions.focus(); };
      d.querySelector('#tkSub').onchange = e => { const tp = topicsOf(s, e.target.value); d.querySelector('#tkTopics').innerHTML = tp.map(x => `<option value="${esc(x)}">`).join(''); };
      d.querySelector('#tkTop')?.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const c = get('student', s.id); save('student', { ...c, topics: { ...(c.topics || {}), [topicKey(t.subject, tm)]: { s: b.dataset.v, d: today() } } }); $$('#tkTop button', d).forEach(x => x.className = x === b ? 'on c-' + TST[b.dataset.v].t : ''); toast('Konu durumu güncellendi.'); });
      setTimeout(() => (focusPartial ? d.querySelector('#tkSt button[data-v=partial]') : f.topic).focus(), 60);
      if (focusPartial) d.querySelector('#tkSt button[data-v=partial]').click();
    });
}
A.saveTask = f => {
  const [p, t] = findTask(f.dataset.id); if (!t) return closeDrawer();
  const d = formData(f);
  for (const k of ['questions', 'minutes', 'doneQuestions', 'doneMinutes']) if (d[k] !== '' && (num(d[k]) == null || num(d[k]) < 0)) { f[k].classList.add('err'); toast('Negatif olmayan bir sayı girin.', { err: true }); return; }
  const was = t.status, oldDay = t.day;
  Object.assign(t, { subject: d.subject, topic: d.topic, subtopic: d.subtopic, kind: d.kind, rev: d.rev, questions: num(d.questions), minutes: num(d.minutes), source: d.source, day: +d.day, note: d.note, status: d.status });
  if (d.status === 'partial') { t.doneQuestions = num(d.doneQuestions); t.doneMinutes = num(d.doneMinutes); if (t.questions && t.doneQuestions > t.questions) t.doneQuestions = t.questions; } else { delete t.doneQuestions; delete t.doneMinutes; }
  if (oldDay !== t.day) t.order = 999;
  savePlan(p, oldDay !== t.day ? `“${t.topic || t.kind}” ${DAYS[t.day]} gününe taşındı` : null); closeDrawer(); render();
  if (was !== 'done' && t.status === 'done') topicNudge(p.studentId, t);
};

/* copy previous week / templates */
const cloneTasks = (ts, keepDays = true) => ts.map(t => { const c = deep(t); c.id = uid(); c.status = 'none'; delete c.doneQuestions; delete c.doneMinutes; return c; });
function mergeChoice(title, text) {
  return new Promise(res => {
    let v = null; const m = openModal({
      title, body: `<p class="ink2" style="margin:0">${text}</p>`,
      foot: `<button class="btn g" data-close>Vazgeç</button><button class="btn" id="mcA">Mevcut görevlere ekle</button><button class="btn p" id="mcR">Mevcut görevlerin yerine koy</button>`,
      onMount: box => { box.querySelector('#mcA').onclick = () => { v = 'append'; closeModal(m); }; box.querySelector('#mcR').onclick = () => { v = 'replace'; closeModal(m); }; },
      onClose: () => res(v)
    });
  });
}
A.copyPrev = async el => {
  const sid = el.dataset.id, ws = el.dataset.ws, src = plansOf(sid).find(x => x.weekStart < ws && x.tasks?.length); if (!src) return;
  const p = planOrNew(sid, ws); let mode = 'replace';
  if (p.tasks?.length) { mode = await mergeChoice('Önceki programı kopyala', `${fWeek(src.weekStart)} haftasındaki ${src.tasks.length} görev bu haftaya kopyalanacak. Bu haftada zaten ${p.tasks.length} görev var.`); if (!mode) return; }
  const copied = cloneTasks(src.tasks);
  p.tasks = mode === 'append' ? [...p.tasks, ...copied.map(t => ({ ...t, order: 900 + (t.order || 0) }))] : copied;
  if (!p.note && src.note) p.note = src.note;
  savePlan(p, `${fWeek(src.weekStart)} programından ${copied.length} görev kopyalandı (${mode === 'append' ? 'eklendi' : 'yerine konuldu'})`);
  render(); toast(`${copied.length} görev kopyalandı; tamamlanma işaretleri sıfırlandı. Önceki hafta değişmedi.`);
};
A.applyTpl = async el => {
  const tpls = all('template').sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  if (!tpls.length) { toast('Henüz şablon yok. Bir haftayı “Şablon olarak kaydet” ile saklayın.'); return; }
  const id = await choose({ title: 'Şablon uygula', items: tpls.map(t => ({ label: t.name, sub: `${t.tasks.length} görev`, value: t.id })) }); if (!id) return;
  const tp = get('template', id), sid = el.dataset.id, ws = el.dataset.ws, p = planOrNew(sid, ws); let mode = 'replace';
  if (p.tasks?.length) { mode = await mergeChoice('Şablon uygula', `“${tp.name}” şablonundaki ${tp.tasks.length} görev bu haftaya uygulanacak.`); if (!mode) return; }
  const c = cloneTasks(tp.tasks); p.tasks = mode === 'append' ? [...p.tasks, ...c.map(t => ({ ...t, order: 900 + (t.order || 0) }))] : c;
  savePlan(p, `“${tp.name}” şablonu uygulandı`); render(); toast('Şablon uygulandı; dilediğiniz gibi düzenleyebilirsiniz.');
};
A.saveTpl = el => {
  const p = getPlan(el.dataset.id, el.dataset.ws); if (!p?.tasks?.length) { toast('Bu hafta boş; kaydedilecek görev yok.'); return; }
  const s = get('student', p.studentId);
  openModal({
    title: 'Şablon olarak kaydet', body: `<form data-submit="saveTplDo" id="tplF" data-pid="${p.id}"><div class="fg">${fld('Şablon adı', inp('name', `${s.alan || 'Genel'} · ${p.tasks.length} görevlik hafta`, 'required autofocus'), 'wf')}${fld('Açıklama', inp('desc', ''), 'wf')}</div><p class="hint">Görevler durumları sıfırlanmış olarak saklanır; şablon başka öğrencilere de uygulanabilir.</p></form>`,
    foot: `<button class="btn g" data-close>Vazgeç</button><button class="btn p" form="tplF">Kaydet</button>`
  });
};
A.saveTplDo = f => { const d = formData(f), p = get('plan', f.dataset.pid); if (!d.name) return; save('template', { name: d.name, desc: d.desc, tasks: cloneTasks(p.tasks).map(t => { delete t.note; return t; }) }); closeModal(); toast('Şablon kaydedildi.'); };
A.clearWeek = async el => {
  const p = getPlan(el.dataset.id, el.dataset.ws); if (!p?.tasks?.length) return;
  if (!(await confirmBox({ title: 'Haftayı temizle', text: `${fWeek(p.weekStart)} haftasındaki ${p.tasks.length} görev silinecek.`, ok: 'Temizle', danger: true }))) return;
  const old = deep(p.tasks); p.tasks = []; savePlan(p, `Hafta temizlendi (${old.length} görev)`); render();
  toast('Hafta temizlendi.', { action: 'Geri al', onAction: () => { const q = getPlan(p.studentId, p.weekStart); q.tasks = old; savePlan(q, 'Temizleme geri alındı'); render(); } });
};
A.resetStatuses = async el => {
  const p = getPlan(el.dataset.id, el.dataset.ws); if (!p?.tasks?.length) return;
  if (!(await confirmBox({ title: 'Durumları sıfırla', text: 'Bu haftadaki tüm görevler “yapılmadı” durumuna döner.', ok: 'Sıfırla' }))) return;
  p.tasks.forEach(t => { t.status = 'none'; delete t.doneQuestions; delete t.doneMinutes; }); savePlan(p, 'Tamamlanma durumları sıfırlandı'); render();
};
A.planMore = el => {
  const d = `data-id="${el.dataset.id}" data-ws="${el.dataset.ws}"`;
  openModal({
    title: 'Program işlemleri', body: `<div class="rows">
    <div class="r click" data-a="saveTpl" ${d}>${ic('tpl')}<div class="grow"><div class="ttl">Şablon olarak kaydet</div><div class="sub">Bu haftanın düzenini başka öğrencilere de uygulayın</div></div></div>
    <div class="r click" data-a="planPNG" ${d}>${ic('down')}<div class="grow"><div class="ttl">PNG görsel indir</div><div class="sub">WhatsApp ile göndermek için</div></div></div>
    <div class="r click" data-a="copyPlanText" ${d}>${ic('copy')}<div class="grow"><div class="ttl">Metin olarak kopyala</div><div class="sub">Mesaja yapıştırılabilir liste</div></div></div>
    <div class="r click" data-a="resetStatuses" ${d}><div class="grow"><div class="ttl">Tamamlanma durumlarını sıfırla</div></div></div>
    <div class="r click" data-a="clearWeek" ${d} style="color:var(--bad)">${ic('trash')}<div class="grow"><div class="ttl">Haftayı temizle</div></div></div></div>`,
    onMount: (box, m) => box.addEventListener('click', e => { if (e.target.closest('[data-a]')) closeModal(m); }, true)
  });
};
A.copyPlanText = async el => {
  const p = getPlan(el.dataset.id, el.dataset.ws), s = get('student', el.dataset.id); if (!p?.tasks?.length) return toast('Bu hafta boş.');
  const txt = `${s.name} · ${fWeek(p.weekStart)}\n` + DAYS.map((d, i) => { const ts = sortTasks(p.tasks).filter(t => t.day === i); return ts.length ? `\n${d}\n` + ts.map(t => `• ${subjName(t.subject)} – ${t.topic || t.kind}${t.subtopic ? ' (' + t.subtopic + ')' : ''}${t.questions ? ' – ' + t.questions + ' soru' : ''}${t.minutes ? ' – ' + t.minutes + ' dk' : ''}${t.source ? ' – ' + t.source : ''}`).join('\n') : ''; }).join('') + (p.note ? `\n\nNot: ${p.note}` : '');
  try { await navigator.clipboard.writeText(txt); toast('Program panoya kopyalandı.'); } catch (e) { openModal({ title: 'Metni kopyalayın', body: `<textarea class="in" rows="16" readonly>${esc(txt)}</textarea>` }); }
};

/* presentation & print sheet */
function planSheet(s, p, withStatus = true, forExport = false) {
  const ts = sortTasks(p?.tasks || []), st = planStats(p || { tasks: [] });
  return `<div class="sheet" style="${forExport ? 'max-width:none' : ''}"><div class="sh-h"><div><div class="muted" style="font-size:14px">Haftalık çalışma programı</div><h1>${esc(s.name)}</h1></div>
    <div style="text-align:right"><div style="font-size:18px;font-weight:600">${fWeek(p?.weekStart || weekStart())}</div><div class="muted" style="font-size:14px">${st.n} görev · ${st.q} soru · ${fMin(st.m)}${withStatus && st.n ? ` · tamamlama ${fmtPct(st.pct)}` : ''}</div></div></div>
    ${p?.note ? `<div class="note" style="margin-bottom:16px;font-size:15px">${esc(p.note)}</div>` : ''}
    <div class="pgrid" style="${forExport ? 'grid-template-columns:repeat(7,minmax(0,1fr))' : ''}">${DAYS.map((d, i) => { const dt = ts.filter(t => t.day === i), ds = taskStats(dt); return `<div class="pday" style="border-top-color:${i > 4 ? 'var(--lav)' : 'var(--sage)'}"><h3>${d}<span>${fDs(addDays(p?.weekStart || weekStart(), i))}</span></h3>
      ${dt.map(t => `<div class="pt ${withStatus && t.status === 'done' ? 'done' : ''}"><span class="sj" style="color:var(--${subjTone(t.subject) === 'gray' ? 'ink3' : subjTone(t.subject)})">${esc(subjName(t.subject))}</span>${withStatus ? (t.status === 'done' ? ' ✓' : t.status === 'partial' ? ' ◐' : '') : ''}<b>${esc(t.topic || t.kind || '')}${t.subtopic ? ' · ' + esc(t.subtopic) : ''}</b><small>${esc(taskMeta(t))}${t.note ? ' — ' + esc(t.note) : ''}</small></div>`).join('') || '<div class="pt"><small>Serbest / dinlenme</small></div>'}
      ${dt.length ? `<div class="muted" style="font-size:12px;margin-top:6px">${ds.q ? ds.q + ' soru · ' : ''}${fMin(ds.m)}</div>` : ''}</div>`; }).join('')}</div>
    <div class="muted" style="font-size:12px;margin-top:18px;display:flex;justify-content:space-between"><span>${esc(settings().coachName ? 'Koç: ' + settings().coachName : '')}</span><span>Hazırlanma: ${fD(today())}</span></div></div>`;
}
A.present = el => {
  const s = get('student', el.dataset.id), p = getPlan(el.dataset.id, el.dataset.ws) || { weekStart: el.dataset.ws, tasks: [] };
  let withSt = true;
  const ov = document.createElement('div'); ov.className = 'pres-ov'; ov.innerHTML = planSheet(s, p, withSt);
  const tools = document.createElement('div'); tools.className = 'pres-tools';
  tools.innerHTML = `<button class="btn" id="ptS">Durumları gizle</button><button class="btn" data-a="planPDF" data-id="${s.id}" data-ws="${p.weekStart}">${ic('down')}PDF</button><button class="btn p" id="ptX">Kapat <kbd style="background:transparent;color:inherit;border-color:currentColor">Esc</kbd></button>`;
  document.body.append(ov, tools);
  const close = () => { ov.remove(); tools.remove(); try { document.fullscreenElement && document.exitFullscreen(); } catch (e) { } };
  tools.querySelector('#ptX').onclick = close;
  tools.querySelector('#ptS').onclick = e => { withSt = !withSt; ov.innerHTML = planSheet(s, p, withSt); e.target.textContent = withSt ? 'Durumları gizle' : 'Durumları göster'; };
  try { document.documentElement.requestFullscreen?.().catch(() => { }); } catch (e) { }
};
const fileSafe = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
A.planPDF = el => { const s = get('student', el.dataset.id), p = getPlan(el.dataset.id, el.dataset.ws); if (!p?.tasks?.length) return toast('Bu hafta boş.'); exportPDF(planSheet(s, p, true, true), `program-${fileSafe(s.name)}-${p.weekStart}.pdf`); };
A.planPNG = el => { const s = get('student', el.dataset.id), p = getPlan(el.dataset.id, el.dataset.ws); if (!p?.tasks?.length) return toast('Bu hafta boş.'); exportPNG(planSheet(s, p, false, true), `program-${fileSafe(s.name)}-${p.weekStart}.png`); };
/* ===== Exams (deneme) ===== */
function examForm(sid, e = {}) {
  const s = get('student', sid); let type = e.type || (s.alan === 'TYT' || !s.alan ? 'TYT' : 'TYT');
  let alan = e.alan || (ALAN[s.alan] ? s.alan : 'SAY');
  const errs = deep(e.errors || []);
  const m = openModal({
    title: e.id ? 'Denemeyi düzenle' : 'Deneme sonucu', size: 'wide',
    body: `<form data-submit="saveExam" id="exF" data-id="${e.id || ''}" data-sid="${sid}">
      <div class="fg" style="margin-bottom:18px">
        <div class="f"><span class="small ink2" style="font-weight:500">Tür</span><div class="seg" id="exType">${[['TYT', 'TYT'], ['AYT', 'AYT'], ['BRANS', 'Branş']].map(([k, n]) => `<button type="button" data-v="${k}" class="${type === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>
        ${fld('Deneme adı', inp('name', e.name, 'placeholder="örn. 3D Türkiye Geneli 4" autofocus'), 'w2')}
        ${fld('Tarih', inp('date', e.date || today(), 'type="date" required'))}
      </div>
      <div id="exSecs"></div>
      <fieldset style="margin-top:18px"><legend>Ek bilgiler</legend><div class="fg">
        ${fld('Sınav süresi <em>(dk)</em>', inp('duration', e.duration, 'inputmode="numeric"'))}${fld('Hedef süre <em>(dk, branş)</em>', inp('targetDuration', e.targetDuration, 'inputmode="numeric"'))}${fld('Sıralama', inp('rank', e.rank, 'inputmode="numeric"'))}${fld('Yüzdelik dilim', inp('percentile', e.percentile, 'inputmode="decimal" placeholder="örn. 4,2"'))}${fld('Puan', inp('score', e.score, 'inputmode="decimal"'))}
        ${fld('Notlar', `<textarea class="in" name="notes" rows="2">${esc(e.notes || '')}</textarea>`, 'wf')}</div></fieldset>
      <fieldset><legend>Yanlış analizi <span class="muted small" style="font-weight:400">— hataların nedenini ders ve konu bazında kaydedin</span></legend>
        <div id="exErr"></div><button type="button" class="btn sm" id="exAddErr">${ic('plus')}Satır ekle</button></fieldset>
      </form>`,
    foot: `<span class="left hint" id="exTotal"></span>${e.id ? `<button class="btn d g" data-a="delExam" data-id="${e.id}">Sil</button>` : ''}<button class="btn g" data-close>Vazgeç</button><button class="btn p" form="exF">Kaydet</button>`,
    onMount: box => {
      const form = box.querySelector('form'), secBox = box.querySelector('#exSecs'), errBox = box.querySelector('#exErr');
      const vals = {}; for (const [k, v] of Object.entries(e.sections || {})) vals[k] = { ...v };
      const br = { subject: e.branchSubject || '', count: e.branchCount || '', d: e.branch?.d ?? '', y: e.branch?.y ?? '' };
      const secList = () => type === 'AYT' ? EXAM_SEC.AYT.filter(x => alan === 'ALL' || ALAN[alan].includes(x[0])) : EXAM_SEC.TYT;
      const subjChoices = () => type === 'BRANS' ? (br.subject ? [br.subject] : SUBJECTS.map(x => x.k)) : [...new Set(secList().flatMap(x => x[3]))];
      const drawSecs = () => {
        if (type === 'BRANS') {
          secBox.innerHTML = `<div class="fg">${fld('Ders', `<select class="in" id="brS">${subjOptions(br.subject)}</select>`)}${fld('Soru sayısı', `<input class="in" id="brN" type="number" min="1" value="${esc(br.count)}">`)}${fld('Doğru', `<input class="in" id="brD" type="number" min="0" value="${esc(br.d)}">`)}${fld('Yanlış', `<input class="in" id="brY" type="number" min="0" value="${esc(br.y)}">`)}</div><div class="err-msg" id="brE"></div>`;
          const up = () => { br.subject = box.querySelector('#brS').value; br.count = box.querySelector('#brN').value; br.d = box.querySelector('#brD').value; br.y = box.querySelector('#brY').value; total(); };
          secBox.oninput = up; secBox.onchange = () => { up(); drawErr(); };
        } else {
          secBox.innerHTML = `${type === 'AYT' ? `<div style="margin-bottom:10px;display:flex;gap:10px;align-items:center"><span class="small ink2">Alan</span><div class="seg" id="exAlan">${['SAY', 'EA', 'SÖZ', 'DİL', 'ALL'].map(a => `<button type="button" data-v="${a}" class="${alan === a ? 'on' : ''}">${a === 'ALL' ? 'Tümü' : a}</button>`).join('')}</div></div>` : ''}
          <div class="scroll"><table class="t extable"><thead><tr><th>Ders</th><th class="n">Soru</th><th class="n">Doğru</th><th class="n">Yanlış</th><th class="n">Boş</th><th class="n">Net</th></tr></thead><tbody>
          ${secList().map(([k, n, q]) => { const v = vals[k] || {}; return `<tr data-k="${k}" data-q="${q}"><td>${n}</td><td class="n muted">${q}</td><td class="n"><input class="in" data-f="d" type="number" min="0" max="${q}" value="${esc(v.d ?? '')}" aria-label="${n} doğru"></td><td class="n"><input class="in" data-f="y" type="number" min="0" max="${q}" value="${esc(v.y ?? '')}" aria-label="${n} yanlış"></td><td class="n muted" data-b>–</td><td class="n" data-n style="font-weight:600">–</td></tr>`; }).join('')}
          </tbody></table></div>`;
          secBox.querySelector('#exAlan')?.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; alan = b.dataset.v; drawSecs(); drawErr(); });
          secBox.oninput = ev => { const i = ev.target.closest('input[data-f]'); if (!i) return; const k = i.closest('tr').dataset.k; (vals[k] = vals[k] || {})[i.dataset.f] = i.value; total(); };
          secBox.onkeydown = ev => { if (ev.key === 'Enter' && ev.target.matches('input')) { ev.preventDefault(); const ins = $$('input', secBox); const n = ins[ins.indexOf(ev.target) + 1]; n ? n.focus() : box.querySelector('[name=duration]').focus(); } };
        }
        total();
      };
      const total = () => {
        let tot = 0, any = false, bad = false;
        if (type === 'BRANS') {
          const q = int0(br.count), d = int0(br.d), y = int0(br.y), E = box.querySelector('#brE');
          bad = q > 0 && d + y > q; if (E) E.textContent = bad ? 'Doğru + yanlış, soru sayısını geçemez.' : '';
          if (br.d !== '' || br.y !== '') { any = true; tot = d - y / 4; }
        } else for (const tr of $$('tbody tr', secBox)) {
          const k = tr.dataset.k, q = +tr.dataset.q, v = vals[k] || {}, d = int0(v.d), y = int0(v.y);
          const blankRow = blank(v.d) && blank(v.y), over = d + y > q || d < 0 || y < 0;
          tr.querySelectorAll('input').forEach(i => i.classList.toggle('err', over));
          tr.querySelector('[data-b]').textContent = blankRow ? '–' : over ? '!' : q - d - y;
          tr.querySelector('[data-n]').textContent = blankRow ? '–' : fmtN(d - y / 4);
          if (over) bad = true; if (!blankRow) { any = true; tot += d - y / 4; }
        }
        box.querySelector('#exTotal').innerHTML = bad ? '<span class="err-msg">Bazı derslerde doğru + yanlış soru sayısını aşıyor.</span>' : any ? `Toplam net: <b style="color:var(--ink);font-size:16px">${fmtN(tot)}</b>` : 'Netler otomatik hesaplanır (4 yanlış 1 doğruyu götürür).';
        form.dataset.bad = bad ? '1' : '';
      };
      const drawErr = () => {
        const sc = subjChoices();
        errBox.innerHTML = errs.map((r, i) => `<div class="fg" data-i="${i}" style="grid-template-columns:minmax(0,1.2fr) minmax(0,1.6fr) minmax(0,1.3fr) 80px 32px;align-items:end;margin-bottom:8px">
          <select class="in" data-f="subject" aria-label="Ders">${opt('', 'Ders', r.subject)}${sc.map(k => opt(k, subjName(k), r.subject)).join('')}</select>
          <input class="in" data-f="topic" list="exT${i}" value="${esc(r.topic || '')}" placeholder="Konu" aria-label="Konu"><datalist id="exT${i}">${(CURR[r.subject] || []).map(t => `<option value="${esc(t)}">`).join('')}</datalist>
          <select class="in" data-f="reason" aria-label="Neden">${ERR_REASONS.map(([k, n]) => opt(k, n, r.reason)).join('')}</select>
          <input class="in" data-f="count" type="number" min="1" value="${esc(r.count ?? 1)}" aria-label="Adet">
          <button type="button" class="ib" data-del="${i}" aria-label="Satırı sil">${ic('x')}</button></div>`).join('') || `<p class="hint" style="margin:0 0 10px">Ör. TYT Matematik · Problemler · İşlem hatası · 3</p>`;
      };
      errBox.oninput = errBox.onchange = ev => { const row = ev.target.closest('[data-i]'); if (!row) return; const r = errs[+row.dataset.i], f = ev.target.dataset.f; if (!f) return; r[f] = ev.target.value; if (f === 'subject' && ev.type === 'change') { drawErr(); errBox.querySelector(`[data-i="${row.dataset.i}"] [data-f=topic]`)?.focus(); } };
      errBox.onclick = ev => { const b = ev.target.closest('[data-del]'); if (b) { errs.splice(+b.dataset.del, 1); drawErr(); } };
      errBox.onkeydown = ev => { if (ev.key === 'Enter' && ev.target.dataset.f === 'count') { ev.preventDefault(); box.querySelector('#exAddErr').click(); } };
      box.querySelector('#exAddErr').onclick = () => { const last = errs[errs.length - 1]; errs.push({ subject: last?.subject || '', topic: '', reason: last?.reason || 'bilgi', count: 1 }); drawErr(); errBox.querySelector(`[data-i="${errs.length - 1}"] ${last?.subject ? '[data-f=topic]' : 'select'}`)?.focus(); };
      box.querySelector('#exType').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; type = b.dataset.v; $$('#exType button', box).forEach(x => x.classList.toggle('on', x === b)); drawSecs(); drawErr(); };
      form.getState = () => ({ type, alan, vals, br, errs });
      drawSecs(); drawErr();
    }
  });
}
A.newExam = el => examForm(el.dataset.id);
A.editExam = el => { const e = get('exam', el.dataset.id); if (e) examForm(e.studentId, e); };
A.saveExam = f => {
  if (f.dataset.bad) { toast('Doğru + yanlış sayısı soru sayısını aşıyor; lütfen düzeltin.', { err: true }); return; }
  const d = formData(f), { type, alan, vals, br, errs } = f.getState();
  if (!d.date) { f.date.classList.add('err'); return; }
  const o = { ...(get('exam', f.dataset.id) || {}), id: f.dataset.id || undefined, studentId: f.dataset.sid, type, name: d.name, date: d.date, duration: d.duration, targetDuration: d.targetDuration, rank: d.rank, percentile: d.percentile, score: d.score, notes: d.notes };
  if (type === 'BRANS') {
    if (!br.subject) { toast('Branş denemesi için ders seçin.', { err: true }); return; }
    Object.assign(o, { branchSubject: br.subject, branchCount: int0(br.count) || null, branch: { d: br.d === '' ? '' : int0(br.d), y: br.y === '' ? '' : int0(br.y) }, sections: {} });
  } else {
    const keys = (type === 'AYT' ? EXAM_SEC.AYT.filter(x => alan === 'ALL' || ALAN[alan].includes(x[0])) : EXAM_SEC.TYT).map(x => x[0]);
    o.sections = {}; for (const k of keys) { const v = vals[k] || {}; if (!blank(v.d) || !blank(v.y)) o.sections[k] = { d: blank(v.d) ? 0 : int0(v.d), y: blank(v.y) ? 0 : int0(v.y) }; }
    if (!Object.keys(o.sections).length) { toast('En az bir dersin doğru/yanlış sayısını girin.', { err: true }); return; }
    o.alan = type === 'AYT' ? alan : null; delete o.branch; delete o.branchSubject;
  }
  o.errors = errs.filter(r => r.subject || r.topic).map(r => ({ subject: r.subject, topic: (r.topic || '').trim(), reason: r.reason || 'bilgi', count: int0(r.count) || 1 }));
  if (!o.name) o.name = `${examLabel(o)} denemesi`;
  save('exam', o); closeModal(); render(); toast(`Deneme kaydedildi · ${fmtN(examNet(o))} net`);
};
A.delExam = async el => { if (!(await confirmBox({ title: 'Denemeyi sil', text: 'Deneme sonucu çöp kutusuna taşınacak.', ok: 'Sil', danger: true }))) return; softDelete('exam', el.dataset.id); closeModal(); render(); toast('Deneme silindi.', { action: 'Geri al', onAction: () => { restore('exam', el.dataset.id); render(); } }); };

let exTab = { type: 'TYT', secs: null };
function examChart(exams, type, secsOn, target) {
  const ex = exams.filter(e => e.type === type).sort((a, b) => a.date < b.date ? -1 : 1);
  const labels = ex.map(e => fDs(e.date));
  if (type === 'BRANS') return chart({ labels, series: [{ name: 'Net', color: 'var(--sage)', vals: ex.map(examNet) }] });
  const series = [{ name: 'Toplam net', color: 'var(--ink)', vals: ex.map(examNet) }];
  if (secsOn?.length) { series.length = 0; secsOn.forEach((k, i) => series.push({ name: secDef(type, k)[1], color: SEC_COLORS[i % SEC_COLORS.length], vals: ex.map(e => secNet(e.sections?.[k])) })); }
  return chart({ labels, series, target: secsOn?.length ? null : target });
}
TAB_FN.deneme = s => {
  const exams = examsOf(s.id), t = exTab.type, g = s.goals || {};
  const ex = exams.filter(e => e.type === t);
  const secsAvail = t === 'BRANS' ? [] : EXAM_SEC[t].filter(([k]) => ex.some(e => secNet(e.sections?.[k]) != null));
  const on = (exTab.secs || []).filter(k => secsAvail.some(x => x[0] === k));
  const ea = errorAgg(exams);
  const nets = ex.map(examNet).filter(v => v != null);
  const last = ex[0], best = nets.length ? Math.max(...nets) : null, mean = avg(nets.slice(0, 5));
  const cols = t === 'BRANS' ? [] : EXAM_SEC[t].filter(([k]) => ex.some(e => e.sections?.[k]));
  return {
    html: `<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin-bottom:18px"><div class="seg">${[['TYT', 'TYT'], ['AYT', 'AYT'], ['BRANS', 'Branş']].map(([k, n]) => `<button class="${t === k ? 'on' : ''}" data-a="exType" data-v="${k}">${n} · ${exams.filter(e => e.type === k).length}</button>`).join('')}</div><span style="flex:1"></span><button class="btn" data-a="exportExams" data-id="${s.id}">${ic('down')}CSV</button><button class="btn p" data-a="newExam" data-id="${s.id}">${ic('plus')}Deneme ekle</button></div>
    ${ex.length ? `<div class="figs"><div><b>${fmtN(last && examNet(last))}</b><span>Son net</span><small>${esc(last.name || '')} · ${fDs(last.date)}</small></div><div><b>${fmtN(mean)}</b><span>Son ${Math.min(5, nets.length)} ortalaması</span></div><div><b>${fmtN(best)}</b><span>En yüksek</span></div>${t !== 'BRANS' ? `<div><b>${esc(t === 'TYT' ? g.tyt || '–' : g.ayt || '–')}</b><span>Hedef net</span><small>${(t === 'TYT' ? num(g.tyt) : num(g.ayt)) && mean != null ? 'farka ' + fmtN((t === 'TYT' ? num(g.tyt) : num(g.ayt)) - mean, 1) + ' net' : 'Hedeflerden ekleyin'}</small></div>` : ''}<div><b>${ex.length}</b><span>Deneme</span></div></div>
    <section class="sec"><header><h2>Net gelişimi</h2>${secsAvail.length ? `<div class="chips"><button class="chip ${on.length ? '' : 'on'}" data-a="exSec" data-v="">Toplam</button>${secsAvail.map(([k, n]) => `<button class="chip ${on.includes(k) ? 'on' : ''}" data-a="exSec" data-v="${k}">${n}</button>`).join('')}</div>` : ''}</header>
      ${examChart(exams, t, on, t === 'TYT' ? num(g.tyt) : t === 'AYT' ? num(g.ayt) : null)}</section>
    <section class="sec"><header><h2>Deneme geçmişi</h2><span class="muted">${ex.length}</span></header><div class="panel scroll"><table class="t stack"><thead><tr><th>Tarih</th><th>Deneme</th>${t === 'BRANS' ? '<th>Ders</th><th class="n">D / Y / B</th>' : cols.map(([, n]) => `<th class="n">${n}</th>`).join('')}<th class="n">Toplam</th><th class="n">Sıralama</th><th class="n">Hata</th></tr></thead><tbody>
      ${ex.map(e => `<tr class="click" data-a="editExam" data-id="${e.id}"><td class="nowrap">${fD(e.date)}</td><td>${esc(e.name || '')}${e.alan ? ' <span class="sub">' + esc(e.alan) + '</span>' : ''}</td>${t === 'BRANS' ? `<td>${esc(subjName(e.branchSubject))}</td><td class="n">${e.branch?.d ?? '–'} / ${e.branch?.y ?? '–'} / ${e.branchCount ? e.branchCount - int0(e.branch?.d) - int0(e.branch?.y) : '–'}</td>` : cols.map(([k]) => `<td class="n">${e.sections?.[k] ? fmtN(secNet(e.sections[k])) : '–'}</td>`).join('')}<td class="n"><b>${fmtN(examNet(e))}</b></td><td class="n">${esc(e.rank || '–')}${e.percentile ? `<div class="sub">%${esc(e.percentile)}</div>` : ''}</td><td class="n">${sum(e.errors || [], r => r.count) || '–'}</td></tr>`).join('')}
    </tbody></table></div></section>` : `<div class="empty big"><h2>${t === 'BRANS' ? 'Branş denemesi' : t + ' denemesi'} yok</h2><p>Doğru ve yanlış sayılarını girdiğinizde netler ve grafikler otomatik oluşur.</p><button class="btn p" data-a="newExam" data-id="${s.id}">${ic('plus')}Deneme ekle</button></div>`}
    ${Object.keys(ea.byReason).length ? `<div class="grid2e"><section class="sec"><header><h2>Yanlış nedenleri</h2><span class="muted">tüm denemeler · ${sum(Object.values(ea.byReason))} soru</span></header>${hbars(Object.entries(ea.byReason).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ l: ERR[k] || k, v, c: 'var(--rose)' })))}</section>
      <section class="sec"><header><h2>Tekrar eden hatalar</h2><span class="muted">2+ denemede</span></header><div class="rows">${ea.recurring.slice(0, 10).map(r => `<div class="r"><div class="grow"><div class="ttl">${esc(subjName(r.subject))}${r.topic ? ' · ' + esc(r.topic) : ''}</div><div class="sub">${esc(ERR[r.reason])}</div></div><span class="num small">${r.exams.size} deneme · ${r.count} soru</span></div>`).join('') || '<div class="empty">Henüz tekrar eden bir hata kalıbı yok.</div>'}</div></section></div>` : ''}`
  };
};
A.exType = el => { exTab = { type: el.dataset.v, secs: null }; render(); };
A.exSec = el => { const v = el.dataset.v; if (!v) exTab.secs = null; else { const c = new Set(exTab.secs || []); c.has(v) ? c.delete(v) : c.add(v); exTab.secs = [...c]; } render(); };
A.exportExams = el => {
  const s = get('student', el.dataset.id); const keys = [...EXAM_SEC.TYT.map(x => ['TYT', ...x]), ...EXAM_SEC.AYT.map(x => ['AYT', ...x])];
  const rows = [['Tarih', 'Deneme', 'Tür', 'Alan', ...keys.map(k => `${k[0]} ${k[2]} D`).flatMap((h, i) => [h, h.replace(/ D$/, ' Y'), h.replace(/ D$/, ' Net')]), 'Branş ders', 'Branş net', 'Toplam net', 'Sıralama', 'Yüzdelik', 'Notlar']];
  for (const e of examsOf(s.id)) rows.push([e.date, e.name, e.type, e.alan || '', ...keys.flatMap(k => { const v = k[0] === e.type ? e.sections?.[k[1]] : null; return v ? [v.d, v.y, fmtN(secNet(v))] : ['', '', '']; }), e.type === 'BRANS' ? subjName(e.branchSubject) : '', e.type === 'BRANS' ? fmtN(secNet(e.branch)) : '', fmtN(examNet(e)), e.rank, e.percentile, e.notes]);
  saveFile(`denemeler-${fileSafe(s.name)}-${today()}.csv`, toCSV(rows));
};
/* ===== Meetings: session (prep + notes) and scheduling ===== */
function conflictsOf(m) {
  if (!m.date || !m.time) return [];
  const a = hmToMin(m.time), b = a + (num(m.duration) || 45);
  return all('meeting').filter(x => x.id !== m.id && x.date === m.date && x.time && x.status !== 'cancelled' && get('student', x.studentId))
    .filter(x => { const c = hmToMin(x.time), d = c + (num(x.duration) || 45); return a < d && c < b; });
}
function meetings_defaultType(sid) { const ws = weekStart(); return meetingsOf(sid).some(x => x.type === MT_VIDEO && x.status === 'done' && x.date >= ws && x.date <= addDays(ws, 6)) ? MT_VOICE : MT_VIDEO; }
const meetTemplates = () => settings().meetTemplates || DEFAULT_MEET_TEMPLATES;

const REP_F = [['disc', 'Disiplin & sabah rutini', 'Uyanış saati, günlük çalışma, telefon kullanımı'], ['exam', 'Deneme performans yorumu', 'Son denemelerdeki gidişat'], ['gaps', 'Tespit edilen en kritik 2 eksik', '1) …  2) …'], ['plan', 'Gelecek hafta aksiyon planı', 'Bu hafta neye odaklanılacak'], ['parent', 'Veli bilgilendirme & not', 'Veliye iletilenler']];
VIEWS.session = r => {
  const s = get('student', r.id);
  if (!s) return { title: 'Görüşme', html: `<div class="empty big"><h2>Öğrenci bulunamadı</h2></div>` };
  let m = r.mid ? get('meeting', r.mid) : null;
  if (!m) m = meetingsOf(s.id).find(x => x.status === 'planned' && x.date === today());
  const isNew = !m;
  if (!m) m = { studentId: s.id, date: today(), time: nowHM().slice(0, 3) + (nowHM().slice(3) < '30' ? '00' : '30'), duration: s.meetDuration || settings().defaultDuration || 45, type: meetings_defaultType(s.id), status: 'done' };
  const mws = weekStart(m.date), prevP = plansOf(s.id).find(p => p.weekStart < mws && p.tasks?.length), curP = getPlan(s.id, mws);
  const ps = prevP ? planStats(prevP) : null, cs = curP?.tasks?.length ? planStats(curP, mws === weekStart() ? dayIdx(today()) : null) : null;
  const undone = prevP ? sortTasks(prevP.tasks).filter(t => t.status !== 'done') : [];
  const lastM = meetingsOf(s.id).find(x => x.status === 'done' && x.id !== m.id && (x.date < m.date || (x.date === m.date && (x.time || '') < (m.time || ''))));
  const ex = examsOf(s.id).slice(0, 3); const rk = riskOf(s); const ins = insights(s, plansOf(s.id), examsOf(s.id)).filter(x => x.lvl === 'bad' || x.lvl === 'warn').slice(0, 4);
  const hw = byStudent('homework', s.id).filter(h => h.status === 'open');
  const comp = m.completion ?? (isNew && ps ? Math.round(ps.pct * 100) : '');
  const nextD = addDays(m.date, 7);
  const prep = `
    <section class="sec"><header><h2>Önceki hafta${prevP ? ' · ' + fWeek(prevP.weekStart) : ''}</h2>${prevP ? `<a class="muted" href="${H.plan(s.id, prevP.weekStart)}">Aç</a>` : ''}</header>
      ${ps ? `<div style="display:flex;gap:14px;align-items:center;margin-bottom:8px"><b class="num" style="font-size:24px">${fmtPct(ps.pct)}</b><div style="flex:1">${barH(ps.pct)}<div class="sub" style="margin-top:5px">${ps.done} tamam · ${ps.partial} kısmi · ${ps.n - ps.done - ps.partial} yapılmadı · ${ps.qd}/${ps.q} soru · ${fMin(ps.md)}</div></div></div>
      ${undone.length ? `<div class="small ink2" style="font-weight:500;margin:10px 0 4px">Tamamlanmayanlar (${undone.length})</div><div class="rows">${undone.slice(0, 12).map(t => `<div class="r small" style="padding:5px 2px">${sjPill(t.subject)}<span class="grow">${esc(t.topic || t.kind)}${t.subtopic ? ' · ' + esc(t.subtopic) : ''}</span><span class="muted nowrap">${DAYS_S[t.day]}${t.status === 'partial' ? ' · ' + fmtPct(taskProg(t)) : ''}</span></div>`).join('')}</div>` : '<div class="flag ok"><i></i><span>Tüm görevler tamamlanmış.</span></div>'}` : '<div class="empty">Önceki haftaya ait program yok.</div>'}
      ${cs ? `<p class="small ink2" style="margin:10px 0 0">İçinde bulunulan hafta: <b>${fmtPct(cs.pct)}</b> (${cs.done}/${cs.n} görev, bugüne kadar)</p>` : ''}</section>
    <section class="sec"><header><h2>Son denemeler</h2><a class="muted" href="javascript:void 0" data-a="newExam" data-id="${s.id}">+ Deneme</a></header>
      <div class="rows">${ex.map((e, i) => { const prev = examsOf(s.id).filter(x => x.type === e.type && x.date < e.date)[0]; const d = prev ? examNet(e) - examNet(prev) : null; return `<div class="r click" data-a="editExam" data-id="${e.id}"><div class="grow"><div class="ttl">${esc(e.name || examLabel(e))}</div><div class="sub">${examLabel(e)} · ${fDs(e.date)} · ${examSecs(e).map(([k, n]) => `${n} ${fmtN(e.type === 'BRANS' ? secNet(e.branch) : secNet(e.sections[k]), 1)}`).join(' · ')}</div></div><b class="num">${fmtN(examNet(e))}</b>${d != null ? `<span class="small num" style="color:var(--${d >= 0 ? 'sage-d' : 'bad'});width:44px;text-align:right">${d >= 0 ? '+' : ''}${fmtN(d, 1)}</span>` : ''}</div>`; }).join('') || '<div class="empty">Deneme kaydı yok.</div>'}</div></section>
    <section class="sec"><header><h2>Son görüşme</h2>${lastM ? `<span class="muted">${fD(lastM.date)}</span>` : ''}</header>
      ${lastM ? [['newGoals', 'Belirlenen hedefler'], ['nextTopics', 'Bu görüşmede ele alınacaklar'], ['general', 'Genel durum'], ['notes', 'Not']].filter(([k]) => lastM[k]).map(([k, n]) => `<div class="small ink2" style="font-weight:500;margin:8px 0 3px">${n}</div><div class="note">${esc(lastM[k])}</div>`).join('') + (lastM.motivation ? `<p class="small muted">Motivasyon: ${lastM.motivation}/5</p>` : '') : '<div class="empty">Önceki görüşme kaydı yok.</div>'}</section>
    <section class="sec"><header><h2>Bu görüşmede dikkat</h2></header>
      ${[...rk.flags.map(f => ({ lvl: f.lvl > 1 ? 'bad' : 'warn', t: f.t })), ...ins].map(f => `<div class="flag ${f.lvl === 'bad' ? 'bad' : ''}"><i></i><span>${esc(f.t)}</span></div>`).join('') || '<div class="flag ok"><i></i><span>Verilerde öne çıkan bir sorun görünmüyor.</span></div>'}
      ${hw.length ? `<div class="flag"><i></i><span>${hw.length} açık ödev: ${hw.slice(0, 4).map(h => esc(h.title)).join(', ')}</span></div>` : ''}</section>`;
  const motiv = m.motivation || 0;
  const form = `<form data-submit="saveMeeting" data-main="1" id="mtF" data-id="${m.id || ''}" data-sid="${s.id}">
    <div class="fg" style="margin-bottom:16px">${fld('Tür', `<select class="in" name="type">${meetTypeOpts(m.type)}</select>`)}${fld('Tarih', inp('date', m.date, 'type="date" required'))}${fld('Saat', inp('time', m.time, 'type="time"'))}
      ${fld('Durum', `<select class="in" name="status">${Object.entries(MEET_ST).map(([k, [n]]) => opt(k, n, m.status)).join('')}</select>`)}</div>
    <div id="mtConf"></div>
    ${fld('Not <em>(isteğe bağlı)</em>', `<textarea class="in" name="notes" rows="5">${esc(m.notes || '')}</textarea>`)}
    <details class="rep" ${m.rep && Object.values(m.rep).some(Boolean) ? 'open' : ''}><summary>Koçluk & veli raporu <span class="muted small">— isteğe bağlı</span></summary><div class="fg" style="margin-top:10px">
      ${REP_F.map(([k, n, ph]) => fld(n, `<textarea class="in" name="rep_${k}" rows="2" placeholder="${esc(ph)}">${esc(m.rep?.[k] || '')}</textarea>`, 'wf')).join('')}</div></details>
    <div class="acts" style="margin-top:18px"><button class="btn p">${ic('check')}Kaydet</button><button type="button" class="btn" data-a="saveMeetingPlan">Kaydet ve programa geç</button><span class="hint">Ctrl S ile kaydedin</span></div></form>`;
  return {
    crumb: `<a href="${H.student(s.id)}">${esc(s.name)}</a> / Görüşme`, title: isNew ? 'Görüşme' : `Görüşme · ${fD(m.date)}`,
    sub: `${esc(s.name)} · ${esc([s.edu, s.alan].filter(Boolean).join(' · '))}${lastM ? ` · son görüşme ${relDay(lastM.date)}` : ''}`,
    acts: `<a class="btn" href="${H.plan(s.id, weekStart(m.date))}">${ic('tpl')}Program</a>${m.id ? `<button class="btn g d" data-a="delMeeting" data-id="${m.id}">Sil</button>` : ''}`,
    html: `<div class="split"><div class="sticky" style="max-height:calc(100vh - 110px);overflow:auto;padding-right:4px">${prep}</div><div class="panel pad">${form}</div></div>`,
    after: el => {
      const f = el.querySelector('#mtF');
      const cc = () => { const c = conflictsOf({ id: f.dataset.id, date: f.date.value, time: f.time.value, duration: 45 }); el.querySelector('#mtConf').innerHTML = c.length ? `<div class="banner">Bu saatte başka görüşme var: ${c.map(x => `${esc(get('student', x.studentId).name)} ${esc(x.time)}`).join(', ')}</div>` : ''; };
      f.date.onchange = f.time.onchange = cc; cc();
    }
  };
};
function collectMeeting(f) {
  const d = formData(f);
  if (!d.date) { f.date.classList.add('err'); return null; }
  const old = get('meeting', f.dataset.id) || {};
  const rep = Object.fromEntries(REP_F.map(([k]) => [k, (d['rep_' + k] || '').trim()]));
  const m = { ...old, id: f.dataset.id || undefined, studentId: f.dataset.sid, date: d.date, time: d.time, type: d.type, status: d.status, notes: d.notes, rep: Object.values(rep).some(Boolean) ? rep : undefined };
  return { m, next: null };
}
function doSaveMeeting(f) {
  const r = collectMeeting(f); if (!r) return null;
  const c = conflictsOf(r.m);
  const saved = save('meeting', r.m);
  if (r.next && r.m.status === 'done' && !meetingsOf(r.m.studentId).some(x => x.status === 'planned' && x.date === r.next.date)) {
    save('meeting', { studentId: r.m.studentId, date: r.next.date, time: r.next.time, duration: r.m.duration, type: r.m.type, status: 'planned' });
  }
  if (c.length) toast(`Uyarı: aynı saatte ${c.length} görüşme daha var.`, { err: true });
  return saved;
}
A.saveMeeting = f => {
  const m = doSaveMeeting(f); if (!m) return;
  const target = dayIdx(m.date) >= 4 ? addDays(weekStart(m.date), 7) : weekStart(m.date);
  toast('Görüşme kaydedildi.', { action: 'Yeni haftanın programı →', onAction: () => go(H.plan(m.studentId, target)) });
  go(H.student(m.studentId, 'gorusme'));
};
A.saveMeetingPlan = () => {
  const f = $('#mtF'); if (!f.reportValidity()) return; const m = doSaveMeeting(f); if (!m) return;
  const target = dayIdx(m.date) >= 4 ? addDays(weekStart(m.date), 7) : weekStart(m.date);
  toast('Görüşme kaydedildi.'); go(H.plan(m.studentId, target));
};

/* schedule a meeting (calendar / profile) */
function meetingPlanForm(m = {}) {
  const sts = activeStudents(); const st = m.studentId ? get('student', m.studentId) : null;
  const mm = openModal({
    title: m.id ? 'Görüşmeyi düzenle' : 'Görüşme planla', body: `<form data-submit="savePlanned" id="pmF" data-id="${m.id || ''}"><div class="fg">
      ${fld('Öğrenci', `<select class="in" name="studentId" required>${opt('', 'Seçin', m.studentId)}${sts.map(s => opt(s.id, s.name, m.studentId)).join('')}</select>`, 'wf')}
      ${fld('Tarih', inp('date', m.date || today(), 'type="date" required'))}${fld('Saat', inp('time', m.time || st?.meetTime || '', 'type="time"'))}
      ${fld('Tür', `<select class="in" name="type">${meetTypeOpts(m.type)}</select>`)}
      ${m.id ? fld('Durum', `<select class="in" name="status">${Object.entries(MEET_ST).map(([k, [n]]) => opt(k, n, m.status)).join('')}</select>`) : ''}
      ${fld('Not', inp('notes', m.notes), 'wf')}</div><div id="pmConf" style="margin-top:12px"></div></form>`,
    foot: `${m.id ? `<a class="btn left" href="${H.session(m.studentId, m.id)}" data-close>Görüşme notlarını aç</a>` : ''}<button class="btn g" data-close>Vazgeç</button><button class="btn p" form="pmF">Kaydet</button>`,
    onMount: box => {
      const f = box.querySelector('form');
      const cc = () => { const c = conflictsOf({ id: m.id, date: f.date.value, time: f.time.value, duration: 45 }); box.querySelector('#pmConf').innerHTML = c.length ? `<div class="banner" style="margin:0">Çakışma: ${c.map(x => `${esc(get('student', x.studentId).name)} ${esc(x.time)}–${pad(Math.floor((hmToMin(x.time) + (num(x.duration) || 45)) / 60))}:${pad((hmToMin(x.time) + (num(x.duration) || 45)) % 60)}`).join(', ')}</div>` : ''; };
      f.onchange = e => { if (e.target.name === 'studentId') { const s2 = get('student', e.target.value); if (s2?.meetTime && !f.time.value) f.time.value = s2.meetTime; } cc(); }; cc();
    }
  });
}
A.savePlanned = f => {
  const d = formData(f); if (!d.studentId) { f.studentId.classList.add('err'); return; }
  const old = get('meeting', f.dataset.id) || {};
  const m = { ...old, id: f.dataset.id || undefined, studentId: d.studentId, date: d.date, time: d.time, type: d.type, status: d.status || old.status || 'planned', notes: d.notes ?? old.notes };
  const c = conflictsOf(m);
  save('meeting', m); closeModal(); render();
  toast(c.length ? `Kaydedildi — dikkat: aynı saatte ${c.length} görüşme daha var.` : 'Görüşme planlandı.', { err: !!c.length });
};
A.planMeeting = el => meetingPlanForm({ studentId: el.dataset.id, date: today() });
A.editMeetingCal = el => { const m = get('meeting', el.dataset.id); if (m) meetingPlanForm(m); };
/* ===== Görüşmeler: aylık özet, planlananlar, takvim, öğrenci sütunları ===== */
let mlMonth = today().slice(0, 7);
const MEET_FEE = () => num(settings().meetFee) || 500;
const stTone = s => TONES[[...(s.id || 'x')].reduce((a, c) => a + c.charCodeAt(0), 0) % TONES.length];
const plannedMeetings = () => all('meeting').filter(m => m.status === 'planned' && get('student', m.studentId)).sort((a, b) => (a.date + (a.time || '')) < (b.date + (b.time || '')) ? -1 : 1);
VIEWS.meetings = () => {
  const mo = mlMonth, [y, mm] = mo.split('-').map(Number);
  const ofMo = all('meeting').filter(m => (m.date || '').slice(0, 7) === mo && get('student', m.studentId));
  const done = ofMo.filter(m => m.status === 'done');
  const fee = MEET_FEE();
  const sts = activeStudents().length ? activeStudents() : [...new Set(done.map(m => m.studentId))].map(id => get('student', id));
  const plan = plannedMeetings();
  /* takvim */
  const first = `${mo}-01`, last = iso(new Date(y, mm, 0)), gs = weekStart(first), ge = addDays(weekStart(last), 6);
  const inRange = all('meeting').filter(m => m.date >= gs && m.date <= ge && get('student', m.studentId) && m.status !== 'cancelled');
  let cells = ''; for (let x = gs; x <= ge; x = addDays(x, 1)) {
    const its = inRange.filter(m => m.date === x).sort((a, b) => (a.time || '') < (b.time || '') ? -1 : 1), out = x.slice(0, 7) !== mo;
    cells += `<div class="cd ${out ? 'out' : ''} ${x === today() ? 'today' : ''}" style="cursor:default;min-height:92px"><span class="dn">${parseD(x).getDate()}</span>${its.map(m => { const s = get('student', m.studentId); return `<div class="ev c-${stTone(s)}" data-a="go" data-h="${H.session(s.id, m.id)}" title="${esc(s.name + ' · ' + meetShort(m.type) + (m.status === 'planned' ? ' · planlandı' : ''))}" style="cursor:pointer;${m.status === 'planned' ? 'border:1px dashed currentColor' : ''}">${m.status === 'planned' ? '◷ ' : ''}${esc(s.name.split(' ')[0])} · ${meetShort(m.type) === 'Görüntülü' ? 'G' : meetShort(m.type) === 'Sesli' ? 'S' : '•'}</div>`; }).join('')}</div>`;
  }
  const row = m => `<div class="r click" data-a="go" data-h="${H.session(m.studentId, m.id)}" style="padding:7px 4px"><span class="time" style="width:52px">${fDs(m.date)}</span><div class="grow"><div class="ttl" style="font-weight:500">${esc(meetShort(m.type))}${m.time ? ` <span class="muted small">${esc(m.time)}</span>` : ''}</div>${m.notes ? `<div class="sub">${esc(m.notes.replace(/\s+/g, ' ').slice(0, 80))}</div>` : ''}</div></div>`;
  const cols = sts.map(s => { const ms = done.filter(m => m.studentId === s.id).sort((a, b) => (a.date + (a.time || '')) < (b.date + (b.time || '')) ? 1 : -1);
    return `<div class="panel pad" style="padding:12px 14px"><div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">${avatar(s)}<b style="flex:1">${esc(s.name)}</b><span class="chip c-${stTone(s)}">${ms.length}</span></div><div class="rows">${ms.map(row).join('') || '<div class="empty" style="padding:10px">Bu ay görüşme yok.</div>'}</div></div>`; }).join('');
  return {
    title: 'Görüşmeler', sub: `${MONTHS[mm - 1]} ${y}`,
    acts: `<div style="display:flex;gap:8px;margin-right:6px"><div class="panel" style="padding:6px 14px;display:flex;flex-direction:column;line-height:1.2"><b class="num" style="font-size:19px">${done.length}</b><span class="small muted">bu ay görüşme</span></div><div class="panel" style="padding:6px 14px;display:flex;flex-direction:column;line-height:1.2"><b class="num" style="font-size:19px">${fmtTL(done.length * fee)}</b><span class="small muted">kazanç · ${done.length} × ${fmtTL(fee)}</span></div></div>
      <button class="btn" data-a="mlMonth" data-v="-1" aria-label="Önceki ay">${ic('left')}</button><button class="btn" data-a="mlMonth" data-v="0">Bu ay</button><button class="btn" data-a="mlMonth" data-v="1" aria-label="Sonraki ay">${ic('right')}</button><button class="btn p" data-a="quickMeet">${ic('plus')}Görüşme ekle</button>`,
    html: `
    <section class="sec"><header><h2>Planlanan görüşmeler</h2><button class="btn sm" data-a="planMeetingAny">${ic('plus')}Planla</button></header>
      <div class="rows">${plan.map(m => { const s = get('student', m.studentId), late = m.date < today(); return `<div class="r"><span class="time" style="width:auto;min-width:64px">${late ? '⚠ ' : m.date === today() ? '● ' : ''}${fDs(m.date)}</span>${avatar(s)}<div class="grow click" data-a="editMeetingCal" data-id="${m.id}"><div class="ttl">${esc(s.name)}</div><div class="sub">${esc(meetShort(m.type))}${m.time ? ' · ' + esc(m.time) : ''}${late ? ' · tarihi geçti' : ''}</div></div><button class="btn sm" data-a="meetDone" data-id="${m.id}">${ic('check')}Yapıldı</button></div>`; }).join('') || '<div class="empty">Planlanmış görüşme yok.</div>'}</div></section>
    <section class="sec"><header><h2>Takvim</h2><span class="muted small">G: görüntülü · S: sesli · ◷ planlandı</span></header><div class="cal">${DAYS_S.map(x => `<div class="ch">${x}</div>`).join('')}${cells}</div></section>
    <section class="sec"><header><h2>Kayıtlar</h2></header><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;align-items:start">${cols}</div></section>`
  };
};
A.mlMonth = el => { const v = +el.dataset.v; if (!v) mlMonth = today().slice(0, 7); else { const d = parseD(mlMonth + '-01'); d.setMonth(d.getMonth() + v); mlMonth = iso(d).slice(0, 7); } render(); };
A.meetDone = el => { const m = get('meeting', el.dataset.id); if (!m) return; save('meeting', { ...m, status: 'done', date: m.date > today() ? today() : m.date }); render(); toast('Görüşme yapıldı olarak kaydedildi.'); };
A.planMeetingAny = async () => { const id = await pickStudent('Görüşme planlanacak öğrenci'); if (id) meetingPlanForm({ studentId: id, date: today(), type: meetings_defaultType(id) }); };

/* hızlı görüşme kaydı */
A.quickMeet = async el => {
  let id = el?.dataset?.id; if (!id) id = await pickStudent('Görüşme kaydı eklenecek öğrenci'); if (!id) return;
  const s = get('student', id), t = el?.dataset?.t || meetings_defaultType(id);
  openModal({
    title: `Görüşme kaydı · ${s.name}`, body: `<form data-submit="saveQuickMeet" id="qmF" data-sid="${id}"><div class="fg">
      ${fld('Tür', `<select class="in" name="type">${meetTypeOpts(t)}</select>`)}${fld('Tarih', inp('date', today(), 'type="date" required'))}${fld('Saat', inp('time', '', 'type="time"'))}
      ${fld('Not <em>(isteğe bağlı)</em>', `<input class="in" name="notes" autocomplete="off">`, 'wf')}</div></form>`,
    foot: `<button class="btn g" data-close>Vazgeç</button><button class="btn p" form="qmF">Kaydet</button>`
  });
};
A.saveQuickMeet = f => {
  const d = formData(f); if (!d.date) { f.date.classList.add('err'); return; }
  save('meeting', { studentId: f.dataset.sid, date: d.date, time: d.time, type: d.type, status: 'done', notes: d.notes });
  closeModal(); render(); toast('Görüşme kaydedildi.');
};
/* ===== Progress analytics & goals/topics ===== */
let anRange = '3m';
TAB_FN.gelisim = s => {
  const ws = weekStart();
  const from = anRange === '4w' ? addDays(ws, -28) : anRange === '3m' ? addDays(ws, -91) : '0000';
  const plans = plansOf(s.id).filter(p => p.weekStart >= from && p.weekStart <= ws && p.tasks?.length).sort((a, b) => a.weekStart < b.weekStart ? -1 : 1);
  const exams = examsOf(s.id).filter(e => e.date >= from);
  const g = s.goals || {};
  const stats = plans.map(p => ({ p, st: planStats(p) }));
  const labels = stats.map(x => fDs(x.p.weekStart));
  const sb = subjectBreakdown(plans);
  const pp = postponed(plansOf(s.id).filter(p => p.weekStart >= from));
  const ins = insights(s, plansOf(s.id).filter(p => p.weekStart >= from), exams);
  const past = stats.filter(x => x.p.weekStart < ws);
  const avgPct = avg(past.map(x => x.st.pct)), avgQ = avg(past.map(x => x.st.qd)), avgM = avg(past.map(x => x.st.md));
  const lastWeek = past[past.length - 1];
  const topicCounts = Object.values(s.topics || {}).reduce((a, t) => (a[t.s] = (a[t.s] || 0) + 1, a), {});
  const tytNets = examsOf(s.id).filter(e => e.type === 'TYT').slice(0, 3).map(examNet).filter(v => v != null);
  const aytNets = examsOf(s.id).filter(e => e.type === 'AYT').slice(0, 3).map(examNet).filter(v => v != null);
  const goalRow = (l, cur, target, fmt = v => fmtN(v, 1)) => { const t = num(target); return `<div class="r"><div class="grow"><div class="ttl">${l}</div><div class="sub">${cur == null ? 'Veri yok' : 'Şu an ' + fmt(cur)}${t ? ' · hedef ' + fmt(t) : ' · hedef belirlenmedi'}</div></div>${t && cur != null ? `<div style="width:120px">${barH(cur / t)}</div><span class="pct">${fmtPct(Math.min(cur / t, 9.99))}</span>` : ''}</div>`; };
  return {
    html: `<div style="display:flex;gap:12px;align-items:center;margin-bottom:18px;flex-wrap:wrap"><div class="seg">${[['4w', 'Son 4 hafta'], ['3m', 'Son 3 ay'], ['all', 'Tüm geçmiş']].map(([k, n]) => `<button class="${anRange === k ? 'on' : ''}" data-a="anRange" data-v="${k}">${n}</button>`).join('')}</div><span class="muted small">${plans.length} haftalık program · ${exams.length} deneme</span><span style="flex:1"></span><button class="btn" data-a="studentReport" data-id="${s.id}">${ic('down')}Haftalık rapor</button></div>
    <div class="figs"><div><b>${fmtPct(avgPct)}</b><span>Ortalama tamamlama</span><small>tamamlanmış haftalar</small></div><div><b>${fmtN(avgQ, 0)}</b><span>Haftalık çözülen soru</span><small>${num(g.weeklyQ) ? 'hedef ' + g.weeklyQ : 'ortalama'}</small></div><div><b>${avgM != null ? fMin(avgM / 7) : '–'}</b><span>Günlük çalışma</span><small>programdan · ${num(g.daily) ? 'hedef ' + fMin(num(g.daily)) : 'ortalama'}</small></div><div><b>${lastWeek ? fmtPct(lastWeek.st.pct) : '–'}</b><span>Geçen hafta</span><small>${lastWeek ? lastWeek.st.qd + ' soru · ' + fMin(lastWeek.st.md) : ''}</small></div></div>
    <section class="sec"><header><h2>Öne çıkanlar</h2><span class="muted small">Yalnızca kayıtlı verilerden hesaplanır</span></header>
      ${ins.length ? ins.map(x => `<div class="flag ${x.lvl === 'bad' ? 'bad' : x.lvl === 'ok' ? 'ok' : ''}"><i style="${x.lvl === 'info' ? 'background:var(--blue)' : ''}"></i><span>${esc(x.t)}</span></div>`).join('') : '<div class="empty">Yorum üretmek için en az 2–3 haftalık program ve birkaç deneme gerekiyor.</div>'}</section>
    <div class="grid2e">
      <section class="sec"><header><h2>Program tamamlama</h2><span class="muted small">haftalık %</span></header>${chart({ labels, series: [{ name: 'Tamamlama', color: 'var(--sage)', vals: stats.map(x => x.st.pct == null ? null : Math.round(x.st.pct * 100)) }], max: 100, min: 0, fmt: v => '%' + fmtN(v, 0) }, 'sm')}</section>
      <section class="sec"><header><h2>Soru sayısı</h2><span class="muted small">planlanan / çözülen</span></header>${chart({ type: 'bar', labels, series: [{ name: 'Planlanan', color: 'var(--line)', vals: stats.map(x => x.st.q) }, { name: 'Çözülen', color: 'var(--blue)', vals: stats.map(x => x.st.qd) }] }, 'sm')}</section>
      <section class="sec"><header><h2>Çalışma süresi</h2><span class="muted small">haftalık saat</span></header>${chart({ type: 'bar', labels, series: [{ name: 'Planlanan', color: 'var(--line)', vals: stats.map(x => +(x.st.m / 60).toFixed(1)) }, { name: 'Yapılan', color: 'var(--peach)', vals: stats.map(x => +(x.st.md / 60).toFixed(1)) }], fmt: v => fmtN(v, 1) + ' sa' }, 'sm')}</section>
      <section class="sec"><header><h2>TYT toplam net</h2><span class="muted small">${exams.filter(e => e.type === 'TYT').length} deneme</span></header>${examChart(exams, 'TYT', null, num(g.tyt))}</section>
    </div>
    <div class="grid2e">
      <section class="sec"><header><h2>Ders bazında tamamlama</h2><span class="muted small">bu aralıkta</span></header>
        ${sb.length ? `<table class="t"><thead><tr><th>Ders</th><th class="n">Görev</th><th class="n">Soru</th><th>Tamamlama</th></tr></thead><tbody>${sb.map(x => `<tr><td>${chip(subjName(x.k), subjTone(x.k))}</td><td class="n">${x.n}</td><td class="n">${x.qd}/${x.q}</td><td><div style="display:flex;gap:8px;align-items:center"><div style="width:80px">${barH(x.pct)}</div><span class="num small">${fmtPct(x.pct)}</span></div></td></tr>`).join('')}</tbody></table>` : '<div class="empty">Program verisi yok.</div>'}</section>
      <section class="sec"><header><h2>Sürekli ertelenenler</h2><span class="muted small">2+ haftada tamamlanmayan</span></header>
        <div class="rows">${pp.slice(0, 10).map(x => `<div class="r">${sjPill(x.subject)}<div class="grow"><div class="ttl">${esc(x.topic)}</div><div class="sub">${[...x.weeks].sort().map(fDs).join(', ')}</div></div><span class="num small">${x.weeks.size} hafta</span></div>`).join('') || '<div class="empty">Tekrar tekrar ertelenen çalışma yok.</div>'}</div></section>
    </div>
    <div class="grid2e">
      <section class="sec"><header><h2>Hedeflere ulaşma</h2><a class="muted" href="${H.student(s.id, 'hedef')}">Hedefleri düzenle</a></header><div class="rows">
        ${goalRow('TYT net (son 3 ort.)', tytNets.length ? avg(tytNets) : null, g.tyt)}${goalRow('AYT net (son 3 ort.)', aytNets.length ? avg(aytNets) : null, g.ayt)}
        ${goalRow('Haftalık soru (ort.)', avgQ, g.weeklyQ, v => fmtN(v, 0))}${goalRow('Günlük çalışma (ort.)', avgM != null ? avgM / 7 : null, g.daily, v => fMin(v))}</div></section>
      <section class="sec"><header><h2>Konu durumu</h2><a class="muted" href="${H.student(s.id, 'hedef')}">Konu takibi</a></header>
        ${Object.keys(topicCounts).length ? hbars(TOPIC_ST.filter(([k]) => topicCounts[k]).map(([k, n, c]) => ({ l: n, v: topicCounts[k], c: `var(--${c === 'gray' ? 'ink3' : c})` }))) : '<div class="empty">Konu durumları henüz işaretlenmedi.</div>'}
        ${(() => { const ea = errorAgg(exams); const e = Object.entries(ea.byReason).sort((a, b) => b[1] - a[1]); return e.length ? `<h3 style="margin:18px 0 8px;font-size:14px">Yanlış nedenleri (bu aralık)</h3>` + hbars(e.map(([k, v]) => ({ l: ERR[k], v, c: 'var(--rose)' }))) : ''; })()}</section>
    </div>`
  };
};
A.anRange = el => { anRange = el.dataset.v; render(); };

/* weekly evaluation report (PDF/PNG) */
function reportHTML(s, ws) {
  const p = getPlan(s.id, ws), st = p ? planStats(p) : null, sb = p ? subjectBreakdown([p]) : [];
  const ex = examsOf(s.id).filter(e => e.date >= ws && e.date <= addDays(ws, 6));
  const exAll = examsOf(s.id).slice(0, 5);
  const m = meetingsOf(s.id).find(x => x.status === 'done' && x.date >= ws && x.date <= addDays(ws, 7)) || meetingsOf(s.id).find(x => x.status === 'done' && x.date <= addDays(ws, 7));
  const prev = getPlan(s.id, addDays(ws, -7)), pst = prev?.tasks?.length ? planStats(prev) : null;
  const undone = p ? sortTasks(p.tasks).filter(t => t.status !== 'done') : [];
  return `<div style="font:15px/1.5 var(--f);color:#2B2A27">
    <div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #2B2A27;padding-bottom:12px;margin-bottom:20px"><div><div style="color:#8D877E">Haftalık değerlendirme raporu</div><h1 style="font-size:30px;margin:0">${esc(s.name)}</h1></div><div style="text-align:right"><b style="font-size:18px">${fWeek(ws)}</b><div style="color:#8D877E">${esc([s.edu, s.alan, s.targetDept && 'Hedef: ' + s.targetDept].filter(Boolean).join(' · '))}</div></div></div>
    <div style="display:flex;gap:0;border:1px solid #E6E0D7;border-radius:6px;margin-bottom:22px">${[[st ? fmtPct(st.pct) : '–', 'Program tamamlama'], [st ? `${st.qd} / ${st.q}` : '–', 'Çözülen / planlanan soru'], [st ? fMin(st.md) : '–', 'Çalışma süresi'], [pst ? fmtPct(pst.pct) : '–', 'Önceki hafta']].map(([v, l]) => `<div style="flex:1;padding:14px 18px;border-right:1px solid #EFEAE3"><b style="font-size:24px;display:block">${v}</b><span style="color:#8D877E;font-size:13px">${l}</span></div>`).join('')}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:28px">
      <div><h2 style="font-size:16px;margin:0 0 8px">Ders bazında</h2>${sb.length ? `<table class="t"><thead><tr><th>Ders</th><th class="n">Görev</th><th class="n">Soru</th><th class="n">Tamamlama</th></tr></thead><tbody>${sb.map(x => `<tr><td>${esc(subjName(x.k))}</td><td class="n">${x.done}/${x.n}</td><td class="n">${x.qd}/${x.q}</td><td class="n">${fmtPct(x.pct)}</td></tr>`).join('')}</tbody></table>` : '<p style="color:#8D877E">Bu hafta program yok.</p>'}
        ${undone.length ? `<h2 style="font-size:16px;margin:18px 0 8px">Tamamlanmayan çalışmalar</h2><ul style="margin:0;padding-left:18px">${undone.slice(0, 14).map(t => `<li>${esc(subjName(t.subject))} – ${esc(t.topic || t.kind)} <span style="color:#8D877E">(${DAYS_S[t.day]})</span></li>`).join('')}</ul>` : ''}</div>
      <div><h2 style="font-size:16px;margin:0 0 8px">Denemeler</h2>${(ex.length ? ex : exAll).length ? `<table class="t"><thead><tr><th>Tarih</th><th>Deneme</th><th class="n">Net</th></tr></thead><tbody>${(ex.length ? ex : exAll).map(e => `<tr><td>${fD(e.date)}</td><td>${esc(e.name || examLabel(e))} <span style="color:#8D877E">${examLabel(e)}</span></td><td class="n"><b>${fmtN(examNet(e))}</b></td></tr>`).join('')}</tbody></table>${ex.length ? '' : '<p style="color:#8D877E;font-size:13px">Bu hafta deneme yok; son denemeler gösteriliyor.</p>'}` : '<p style="color:#8D877E">Deneme kaydı yok.</p>'}
        ${m ? `<h2 style="font-size:16px;margin:18px 0 8px">Görüşme · ${fD(m.date)}</h2>${[['prevEval', 'Değerlendirme'], ['newGoals', 'Yeni hafta hedefleri']].filter(([k]) => m[k]).map(([k, n]) => `<div style="color:#5E5A53;font-size:13px;font-weight:500">${n}</div><div style="white-space:pre-wrap;background:#F3F0EA;border-radius:6px;padding:10px 12px;margin:3px 0 10px">${esc(m[k])}</div>`).join('')}` : ''}</div></div>
    <div style="color:#8D877E;font-size:12px;margin-top:24px;display:flex;justify-content:space-between"><span>${esc(settings().coachName ? 'Koç: ' + settings().coachName : '')}</span><span>Oluşturulma: ${fD(today())}</span></div></div>`;
}
A.studentReport = el => {
  const s = get('student', el.dataset.id); const weeks = plansOf(s.id).map(p => p.weekStart); const cur = weekStart();
  const opts = [...new Set([cur, addDays(cur, -7), ...weeks])].sort().reverse();
  openModal({
    title: 'Haftalık değerlendirme raporu', body: `<form id="rpF">${fld('Hafta', `<select class="in" name="ws">${opts.map(w => opt(w, fWeek(w) + (weeks.includes(w) ? '' : ' (program yok)'), weeks.includes(addDays(cur, -7)) ? addDays(cur, -7) : cur)).join('')}</select>`)}<p class="hint">Rapor; program tamamlama, ders bazında dağılım, tamamlanmayan çalışmalar, denemeler ve görüşme hedeflerini tek sayfada toplar.</p></form>`,
    foot: `<button class="btn g" data-close>Vazgeç</button><button class="btn" id="rpPng">PNG</button><button class="btn p" id="rpPdf">PDF indir</button>`,
    onMount: (box, m) => { const w = () => box.querySelector('[name=ws]').value; box.querySelector('#rpPdf').onclick = () => { const v = w(); closeModal(m); exportPDF(reportHTML(s, v), `rapor-${fileSafe(s.name)}-${v}.pdf`, false); }; box.querySelector('#rpPng').onclick = () => { const v = w(); closeModal(m); exportPNG(reportHTML(s, v), `rapor-${fileSafe(s.name)}-${v}.png`); }; }
  });
};

/* goals & topics */
let topicSub = null, topicFilter = 'all';
TAB_FN.hedef = s => {
  const g = s.goals || {};
  const lvlOrder = s.alan === 'TYT' ? ['TYT'] : ['TYT', 'AYT'];
  const alanSubs = { SAY: ['ayt-mat', 'ayt-geo', 'ayt-fiz', 'ayt-kim', 'ayt-biy'], EA: ['ayt-mat', 'ayt-geo', 'ayt-edb', 'ayt-tar', 'ayt-cog'], 'SÖZ': ['ayt-edb', 'ayt-tar', 'ayt-cog', 'ayt-fel', 'ayt-din'], 'DİL': ['ydt'] };
  let subs = SUBJECTS.filter(x => x.lvl === 'TYT').map(x => x.k);
  if (s.alan !== 'TYT') subs = subs.concat(alanSubs[s.alan] || SUBJECTS.filter(x => x.lvl === 'AYT').map(x => x.k).concat(['ydt']));
  if (!topicSub || !subs.includes(topicSub)) topicSub = subs[0];
  const tp = s.topics || {};
  const subPct = k => { const ts = topicsOf(s, k); if (!ts.length) return null; return sum(ts, t => ({ ok: 1, done: 0.75, q: 0.6, rev: 0.5, wip: 0.3 }[tp[topicKey(k, t)]?.s] || 0)) / ts.length; };
  const last = {}; const taskCnt = {};
  for (const p of plansOf(s.id)) for (const t of p.tasks || []) { const m = matchTopic(t.subject, t.topic); if (!m) continue; const k = topicKey(t.subject, m); taskCnt[k] = (taskCnt[k] || 0) + 1; if (t.status !== 'none') { const d = addDays(p.weekStart, t.day); if (!last[k] || d > last[k]) last[k] = d; } }
  const errs = {}; for (const e of examsOf(s.id)) for (const r of e.errors || []) { const m = matchTopic(r.subject, r.topic); if (m) { const k = topicKey(r.subject, m); errs[k] = (errs[k] || 0) + (int0(r.count) || 1); } }
  let list = topicsOf(s, topicSub);
  if (topicFilter === 'need') list = list.filter(t => ['rev', 'q'].includes(tp[topicKey(topicSub, t)]?.s) || errs[topicKey(topicSub, t)] >= 3);
  if (topicFilter === 'none') list = list.filter(t => !tp[topicKey(topicSub, t)] || tp[topicKey(topicSub, t)].s === 'none');
  const needAll = []; for (const k of subs) for (const t of topicsOf(s, k)) { const kk = topicKey(k, t); if (tp[kk]?.s === 'rev' || (errs[kk] >= 3 && tp[kk]?.s !== 'ok')) needAll.push([k, t, kk]); }
  return {
    html: `<section class="sec"><header><h2>Hedefler</h2><span class="muted small">Değişiklikler otomatik kaydedilir</span></header>
      <form id="gF" class="fg" data-id="${s.id}">${fld('Hedef üniversite', inp('targetUni', s.targetUni))}${fld('Hedef bölüm', inp('targetDept', s.targetDept))}${fld('Hedef sıralama', inp('targetRank', s.targetRank, 'inputmode="numeric"'))}${fld('Hedef puan', inp('targetScore', s.targetScore, 'inputmode="decimal"'))}
        ${fld('Başlangıç TYT neti', inp('g_tyt0', g.tyt0, 'inputmode="decimal"'))}${fld('Başlangıç AYT neti', inp('g_ayt0', g.ayt0, 'inputmode="decimal"'))}${fld('Hedef TYT neti', inp('g_tyt', g.tyt, 'inputmode="decimal"'))}${fld('Hedef AYT neti', inp('g_ayt', g.ayt, 'inputmode="decimal"'))}${fld('Günlük çalışma <em>(dk)</em>', inp('g_daily', g.daily, 'inputmode="numeric"'))}${fld('Haftalık soru hedefi', inp('g_weeklyQ', g.weeklyQ, 'inputmode="numeric"'))}</form></section>
    ${needAll.length ? `<div class="banner"><span><b>Tekrar edilmesi gereken ${needAll.length} konu:</b> ${needAll.slice(0, 8).map(([k, t]) => `${esc(SUBJ[k].lvl)} ${esc(SUBJ[k].s)} · ${esc(t)}`).join(', ')}${needAll.length > 8 ? '…' : ''}</span></div>` : ''}
    <section class="sec"><header><h2>Konu takibi</h2><div class="seg">${[['all', 'Tümü'], ['need', 'Tekrar / soru gereken'], ['none', 'Başlanmayan']].map(([k, n]) => `<button class="${topicFilter === k ? 'on' : ''}" data-a="topicFilter" data-v="${k}">${n}</button>`).join('')}</div></header>
    <div class="tlayout"><nav class="sublist">${lvlOrder.concat(s.alan !== 'TYT' && subs.includes('ydt') ? [''] : []).map(l => `<div class="small muted" style="margin:10px 10px 4px">${l || 'Dil'}</div>` + subs.filter(k => (SUBJ[k].lvl || '') === l).map(k => `<a class="${k === topicSub ? 'on' : ''}" data-a="topicSub" data-v="${k}"><span>${esc(SUBJ[k].n.replace(/^(TYT|AYT) /, ''))}</span>${barH(subPct(k))}</a>`).join('')).join('')}</nav>
    <div><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><h3>${esc(subjName(topicSub))}</h3><span class="muted small">${fmtPct(subPct(topicSub))} ilerleme</span></div>
      ${list.map(t => { const k = topicKey(topicSub, t), cur = tp[k]?.s || 'none'; return `<div class="trow" data-tk="${esc(k)}"><div><div class="ttl">${esc(t)}</div><div class="tm">${[last[k] && 'son çalışma ' + fDs(last[k]), taskCnt[k] && taskCnt[k] + ' görev', errs[k] && errs[k] + ' yanlış (deneme)', tp[k]?.d && 'güncelleme ' + fDs(tp[k].d)].filter(Boolean).join(' · ') || 'kayıt yok'}</div></div>
        <div class="sts">${TOPIC_ST.map(([sk, n, c]) => `<button class="${cur === sk ? 'on c-' + c : ''}" data-a="setTopic" data-id="${s.id}" data-k="${esc(k)}" data-v="${sk}">${n}</button>`).join('')}</div></div>`; }).join('') || '<div class="empty">Bu filtreye uyan konu yok.</div>'}
      <form data-submit="addTopic" data-id="${s.id}" style="display:flex;gap:8px;margin-top:12px"><input class="in" name="t" placeholder="Listeye özel konu ekle…" autocomplete="off"><button class="btn">Ekle</button></form>
      <p class="hint">Programdaki bir konu görevi tamamlandığında “son çalışma” otomatik güncellenir ve durumu ilerletmeniz önerilir.</p></div></div></section>${matrixHTML(s)}`,
    after: el => {
      const f = el.querySelector('#gF'); let tm;
      f.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { const d = formData(f); const c = get('student', s.id); const next = { ...c, targetUni: d.targetUni, targetDept: d.targetDept, targetRank: d.targetRank, targetScore: d.targetScore, goals: { ...(c.goals || {}), tyt0: d.g_tyt0, ayt0: d.g_ayt0, tyt: d.g_tyt, ayt: d.g_ayt, daily: d.g_daily, weeklyQ: d.g_weeklyQ } }; if (JSON.stringify(next) !== JSON.stringify(c)) { save('student', next); refreshSync(); } }, 600); };
    }
  };
};
A.topicSub = el => { topicSub = el.dataset.v; render(); };
A.topicFilter = el => { topicFilter = el.dataset.v; render(); };
A.topicFocus = ([k, t]) => { topicSub = k; topicFilter = 'all'; render(); setTimeout(() => { const r = $(`.trow[data-tk="${CSS.escape(topicKey(k, t))}"]`); r?.scrollIntoView({ block: 'center' }); r && (r.style.background = 'var(--sage-s)'); }, 60); };
A.setTopic = el => { const s = get('student', el.dataset.id); save('student', { ...s, topics: { ...(s.topics || {}), [el.dataset.k]: { s: el.dataset.v, d: today() } } }); render(); };
A.addTopic = f => { const t = f.t.value.trim(); if (!t) return; const s = get('student', f.dataset.id); const ct = { ...(s.customTopics || {}) }; ct[topicSub] = [...(ct[topicSub] || []), t]; save('student', { ...s, customTopics: ct }); render(); };
/* ===== Calendar ===== */
function calItems(from, to) {
  const out = [];
  for (const m of all('meeting')) if (m.date >= from && m.date <= to) { const s = get('student', m.studentId); if (!s) continue; const [n, tone] = MEET_ST[m.status || 'planned']; out.push({ d: m.date, t: m.time, title: s.name, sub: `${m.type || 'Görüşme'} · ${n}`, tone, x: m.status === 'cancelled', a: m.status === 'planned' ? 'editMeetingCal' : 'openMeeting', id: m.id, kind: 'm', conflict: m.status !== 'cancelled' && conflictsOf(m).length > 0 }); }
  for (const e of all('event')) if (e.date >= from && e.date <= to) out.push({ d: e.date, t: e.time, title: e.title, sub: (EVENT_TYPES[e.type]?.[0] || '') + (e.studentId ? ' · ' + (get('student', e.studentId)?.name || '') : ''), tone: EVENT_TYPES[e.type]?.[1] || 'blue', x: e.done, a: 'editEvent', id: e.id, kind: 'e' });
  for (const e of all('exam')) if (e.date >= from && e.date <= to) { const s = get('student', e.studentId); if (s) out.push({ d: e.date, t: '', title: `${s.name} · ${examLabel(e)}`, sub: `${e.name || ''} · ${fmtN(examNet(e))} net`, tone: 'lav', a: 'editExam', id: e.id, kind: 'x' }); }
  for (const x of settings().exams || []) if (x.date >= from && x.date <= to) out.push({ d: x.date, t: '', title: x.name, sub: 'Sınav', tone: 'rose', a: 'go', h: '#ayarlar', kind: 's' });
  return out.sort((a, b) => (a.d + (a.t || '00:00')) < (b.d + (b.t || '00:00')) ? -1 : 1);
}
const itemAttrs = i => `data-a="${i.a}" ${i.id ? `data-id="${i.id}"` : ''} ${i.h ? `data-h="${i.h}"` : ''}`;
VIEWS.calendar = r => {
  const mode = ['ay', 'hafta', 'gun'].includes(r.mode) ? r.mode : 'ay', d = r.d || today();
  let html = '', label = '', prev, next;
  if (mode === 'ay') {
    const dt = parseD(d), first = iso(new Date(dt.getFullYear(), dt.getMonth(), 1)), gs = weekStart(first);
    const last = iso(new Date(dt.getFullYear(), dt.getMonth() + 1, 0)), ge = addDays(weekStart(last), 6);
    const items = calItems(gs, ge); label = `${MONTHS[dt.getMonth()]} ${dt.getFullYear()}`;
    prev = iso(new Date(dt.getFullYear(), dt.getMonth() - 1, 1)); next = iso(new Date(dt.getFullYear(), dt.getMonth() + 1, 1));
    let cells = ''; for (let x = gs; x <= ge; x = addDays(x, 1)) {
      const its = items.filter(i => i.d === x), out = parseD(x).getMonth() !== dt.getMonth();
      cells += `<div class="cd ${out ? 'out' : ''} ${x === today() ? 'today' : ''}" data-a="calDay" data-d="${x}"><span class="dn">${parseD(x).getDate()}</span>${its.slice(0, 4).map(i => `<div class="ev c-${i.tone} ${i.x ? 'x' : ''}" ${itemAttrs(i)} title="${esc(i.title + ' · ' + i.sub)}">${i.conflict ? '⚠ ' : ''}${i.t ? esc(i.t) + ' ' : ''}${esc(i.title)}</div>`).join('')}${its.length > 4 ? `<span class="small muted">+${its.length - 4} daha</span>` : ''}</div>`;
    }
    html = `<div class="cal">${DAYS_S.map(x => `<div class="ch">${x}</div>`).join('')}${cells}</div>`;
  } else {
    const ws = mode === 'hafta' ? weekStart(d) : d, n = mode === 'hafta' ? 7 : 1, items = calItems(ws, addDays(ws, n - 1));
    label = mode === 'hafta' ? fWeek(ws) : fDL(d); prev = addDays(ws, -n); next = addDays(ws, n);
    html = `<div class="agenda" style="${n === 1 ? 'grid-template-columns:minmax(0,1fr)' : ''}">${Array.from({ length: n }, (_, k) => { const x = addDays(ws, k), its = items.filter(i => i.d === x); return `<div><div class="ah" data-a="calDay" data-d="${x}" style="${x === today() ? 'color:var(--sage-d)' : ''}"><span>${DAYS_S[dayIdx(x)]} ${parseD(x).getDate()}</span><span class="muted small">${its.length || ''}</span></div>${its.map(i => `<div class="ai c-${i.tone} ${i.x ? 'ev x' : ''}" ${itemAttrs(i)}>${i.t ? `<b>${esc(i.t)}${i.conflict ? ' · çakışma' : ''}</b>` : ''}<span>${esc(i.title)}</span><div class="sub">${esc(i.sub)}</div></div>`).join('') || (n === 1 ? '<div class="empty" style="padding:16px">Bu gün için kayıt yok.</div>' : '')}</div>`; }).join('')}</div>`;
  }
  const ws = weekStart(d);
  const regular = activeStudents().filter(s => s.meetDay !== '' && s.meetDay != null);
  return {
    title: 'Takvim', sub: label,
    acts: `<div class="seg">${[['ay', 'Ay'], ['hafta', 'Hafta'], ['gun', 'Gün']].map(([k, n]) => `<button class="${mode === k ? 'on' : ''}" data-a="go" data-h="${H.cal(k, d)}">${n}</button>`).join('')}</div>
      <button class="btn" data-a="go" data-h="${H.cal(mode, prev)}" aria-label="Önceki">${ic('left')}</button><button class="btn" data-a="go" data-h="${H.cal(mode, today())}">Bugün</button><button class="btn" data-a="go" data-h="${H.cal(mode, next)}" aria-label="Sonraki">${ic('right')}</button>
      <button class="btn" data-a="newEvent" data-d="${d}">${ic('plus')}Hatırlatma</button><button class="btn p" data-a="newMeetingAt" data-d="${d}">${ic('plus')}Görüşme</button>`,
    html: (regular.length ? `<div class="banner info"><span>${regular.length} öğrencinin düzenli görüşme günü tanımlı.</span><button class="btn sm" data-a="genWeekly" data-ws="${ws}">${fWeek(ws)} için görüşmeleri oluştur</button></div>` : '') + html +
      `<div class="legend" style="margin-top:12px">${[['blue', 'Planlı görüşme'], ['sage', 'Yapılan görüşme'], ['rose', 'Gelmedi / sınav'], ['lav', 'Deneme'], ['peach', 'Hatırlatma']].map(([c, n]) => `<span><i style="background:var(--${c})"></i>${n}</span>`).join('')}</div>`
  };
};
A.openMeeting = el => { const m = get('meeting', el.dataset.id); if (m) go(H.session(m.studentId, m.id)); };
A.calDay = (el, e) => {
  const d = el.dataset.d;
  openModal({
    title: fDL(d), body: `<div class="rows">${calItems(d, d).map(i => `<div class="r click" ${itemAttrs(i)}><span class="time">${esc(i.t || '–')}</span><div class="grow"><div class="ttl">${esc(i.title)}</div><div class="sub">${esc(i.sub)}</div></div></div>`).join('') || '<div class="empty">Kayıt yok.</div>'}</div>`,
    foot: `<a class="btn g left" href="${H.cal('gun', d)}" data-close>Gün görünümü</a><button class="btn" data-a="newEvent" data-d="${d}">Hatırlatma ekle</button><button class="btn p" data-a="newMeetingAt" data-d="${d}">Görüşme planla</button>`,
    onMount: (box, m) => box.addEventListener('click', ev => { if (ev.target.closest('[data-a]')) closeModal(m); }, true)
  });
};
A.newMeetingAt = el => meetingPlanForm({ date: el.dataset.d || today() });
A.genWeekly = async el => {
  const ws = el.dataset.ws; let n = 0, skip = 0;
  for (const s of activeStudents()) {
    if (s.meetDay === '' || s.meetDay == null) continue;
    const d = addDays(ws, +s.meetDay);
    if (meetingsOf(s.id).some(m => m.date >= ws && m.date <= addDays(ws, 6) && m.status !== 'cancelled')) { skip++; continue; }
    save('meeting', { studentId: s.id, date: d, time: s.meetTime || '', duration: num(s.meetDuration) || settings().defaultDuration || 45, type: MT_VIDEO, status: 'planned' }); n++;
  }
  render(); toast(`${n} görüşme oluşturuldu${skip ? `, ${skip} öğrencinin bu hafta zaten görüşmesi var` : ''}.`);
};
function eventForm(e = {}) {
  openModal({
    title: e.id ? 'Kaydı düzenle' : 'Yeni hatırlatma / etkinlik', body: `<form data-submit="saveEvent" id="evF" data-id="${e.id || ''}"><div class="fg">
    ${fld('Başlık', inp('title', e.title, 'required autofocus placeholder="örn. haftalık programı hazırla"'), 'wf')}
    ${fld('Tür', `<select class="in" name="type">${Object.entries(EVENT_TYPES).map(([k, [n]]) => opt(k, n, e.type || 'reminder')).join('')}</select>`)}
    ${fld('Öğrenci <em>(isteğe bağlı)</em>', `<select class="in" name="studentId">${opt('', '—', e.studentId)}${all('student').sort((a, b) => a.name.localeCompare(b.name, 'tr')).map(s => opt(s.id, s.name, e.studentId)).join('')}</select>`)}
    ${fld('Tarih', inp('date', e.date || today(), 'type="date" required'))}${fld('Saat', inp('time', e.time, 'type="time"'))}
    ${fld('Not', `<textarea class="in" name="note" rows="2">${esc(e.note || '')}</textarea>`, 'wf')}
    <label class="f" style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="done" ${e.done ? 'checked' : ''}> Tamamlandı</label></div></form>`,
    foot: `${e.id ? `<button class="btn d g left" data-a="delEvent" data-id="${e.id}">Sil</button>` : ''}<button class="btn g" data-close>Vazgeç</button><button class="btn p" form="evF">Kaydet</button>`
  });
}
A.newEvent = el => eventForm({ date: el.dataset.d || today() });
A.addReminder = el => eventForm({ studentId: el.dataset.id, date: addDays(today(), 1) });
A.editEvent = el => { const e = get('event', el.dataset.id); if (e) eventForm(e); };
A.saveEvent = f => { const d = formData(f); if (!d.title) return; save('event', { ...(get('event', f.dataset.id) || {}), ...d, id: f.dataset.id || undefined }); closeModal(); render(); toast('Kaydedildi.'); };
A.delEvent = el => { softDelete('event', el.dataset.id); closeModal(); render(); toast('Silindi.', { action: 'Geri al', onAction: () => { restore('event', el.dataset.id); render(); } }); };
/* ===== Finance ===== */
let finMonth = today().slice(0, 7);
VIEWS.finance = () => {
  const sts = all('student'), mo = finMonth;
  const inMo = d => (d || '').slice(0, 7) === mo;
  const pays = all('payment').filter(p => p.type !== 'charge' && get('student', p.studentId));
  const fins = sts.map(s => ({ s, f: financeOf(s) }));
  const moPaid = sum(pays.filter(p => inMo(p.date)), p => p.amount);
  const moEarned = sum(fins, ({ s, f }) => (s.billing === 'manual' ? 0 : sum(f.meets.filter(m => inMo(m.date)), m => num(m.fee) ?? f.fee)) + sum(f.charges.filter(c => inMo(c.date)), c => c.amount));
  const totalPaid = sum(pays, p => p.amount), pending = sum(fins, x => Math.max(0, x.f.due));
  const months = []; { const d = parseD(mo + '-01'); for (let i = 11; i >= 0; i--) { const x = new Date(d.getFullYear(), d.getMonth() - i, 1); months.push(iso(x).slice(0, 7)); } }
  const mPaid = months.map(m => sum(pays.filter(p => p.date?.slice(0, 7) === m), p => p.amount));
  const mEarn = months.map(m => sum(fins, ({ s, f }) => (s.billing === 'manual' ? 0 : sum(f.meets.filter(x => x.date.slice(0, 7) === m), x => num(x.fee) ?? f.fee)) + sum(f.charges.filter(c => c.date?.slice(0, 7) === m), c => c.amount)));
  const [y, mm] = mo.split('-').map(Number);
  const rows = fins.filter(x => x.f.earned || x.f.paid || (x.s.status || 'active') === 'active').sort((a, b) => b.f.due - a.f.due);
  return {
    title: 'Finans', sub: `${MONTHS[mm - 1]} ${y}`,
    acts: `<button class="btn" data-a="finMonth" data-v="-1" aria-label="Önceki ay">${ic('left')}</button><button class="btn" data-a="finMonth" data-v="0">Bu ay</button><button class="btn" data-a="finMonth" data-v="1" aria-label="Sonraki ay">${ic('right')}</button><button class="btn" data-a="exportPayments">${ic('down')}CSV</button><button class="btn p" data-a="quickPayment">${ic('plus')}Ödeme al</button>`,
    html: `<div class="figs"><div><b>${fmtTL(moPaid)}</b><span>Bu ay tahsilat</span></div><div><b>${fmtTL(moEarned)}</b><span>Bu ay hak edilen</span><small>yapılan görüşmeler + ücretler</small></div><div><b>${fmtTL(totalPaid)}</b><span>Toplam tahsilat</span></div><div><b style="color:var(--${pending ? 'bad' : 'ink'})">${fmtTL(pending)}</b><span>Bekleyen ödemeler</span><small>${fins.filter(x => x.f.due > 0).length} öğrenci</small></div></div>
    <section class="sec"><header><h2>Aylık gelir</h2><span class="muted small">son 12 ay</span></header>${chart({ type: 'bar', labels: months.map(m => MONTHS_S[+m.slice(5) - 1]), series: [{ name: 'Hak edilen', color: 'var(--line)', vals: mEarn }, { name: 'Tahsilat', color: 'var(--sage)', vals: mPaid }], fmt: v => fmtN(v, 0) + ' ₺' })}</section>
    <section class="sec"><header><h2>Öğrenci bazında</h2></header>${rows.length ? `<div class="panel"><table class="t stack"><thead><tr><th>Öğrenci</th><th class="n">Ücret</th><th class="n">Bu ay görüşme</th><th class="n">Hak edilen</th><th class="n">Ödenen</th><th class="n">Kalan</th></tr></thead><tbody>
      ${rows.map(({ s, f }) => `<tr class="click" data-a="go" data-h="${H.student(s.id, 'finans')}"><td>${esc(s.name)}${(s.status || 'active') !== 'active' ? ' ' + chip(ST_STU[s.status][0], 'gray') : ''}</td><td class="n">${s.billing === 'manual' ? 'Paket' : fmtTL(f.fee)}</td><td class="n">${f.meets.filter(m => inMo(m.date)).length}</td><td class="n">${fmtTL(f.earned)}</td><td class="n">${fmtTL(f.paid)}</td><td class="n" style="font-weight:600;color:var(--${f.due > 0 ? 'bad' : 'ink3'})">${fmtTL(f.due)}</td></tr>`).join('')}
      </tbody></table></div>` : '<div class="empty">Finans hareketi yok.</div>'}</section>
    <section class="sec"><header><h2>Bu ayın ödemeleri</h2></header><div class="rows">${pays.filter(p => inMo(p.date)).sort((a, b) => a.date < b.date ? 1 : -1).map(p => `<div class="r click" data-a="editPayment" data-id="${p.id}"><span class="time" style="width:58px">${fDs(p.date)}</span><div class="grow"><div class="ttl">${esc(get('student', p.studentId).name)}</div><div class="sub">${esc([p.method, p.note].filter(Boolean).join(' · '))}</div></div><b class="num">${fmtTL(p.amount)}</b></div>`).join('') || '<div class="empty">Bu ay ödeme kaydı yok.</div>'}</div></section>`
  };
};
A.finMonth = el => { const v = +el.dataset.v; if (!v) finMonth = today().slice(0, 7); else { const d = parseD(finMonth + '-01'); d.setMonth(d.getMonth() + v); finMonth = iso(d).slice(0, 7); } render(); };
A.quickPayment = async () => { const id = await pickStudent('Ödeme alınan öğrenci'); if (id) A.newPayment({ dataset: { id } }); };
A.exportPayments = () => { const rows = [['Tarih', 'Öğrenci', 'Tür', 'Tutar', 'Yöntem', 'Açıklama']]; for (const p of all('payment').sort((a, b) => a.date < b.date ? -1 : 1)) rows.push([p.date, get('student', p.studentId)?.name || '(silinmiş)', p.type === 'charge' ? 'Ücret' : 'Ödeme', p.amount, p.method, p.note]); saveFile(`odemeler-${today()}.csv`, toCSV(rows)); };

/* ===== Templates ===== */
VIEWS.templates = () => {
  const tps = all('template').sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  return {
    title: 'Program şablonları', acts: `<button class="btn p" data-a="newTemplate">${ic('plus')}Boş şablon</button>`,
    html: `<p class="ink2" style="margin:0 0 18px;max-width:720px">Sık kullandığınız haftalık düzenleri saklayın. Bir öğrencinin programında <b>⋯ › Şablon olarak kaydet</b> ile oluşturabilir, <b>Şablon uygula</b> ile istediğiniz öğrenciye uygulayabilirsiniz. Uygulanan şablon öğrenciye özel olarak düzenlenebilir; şablonun kendisi değişmez.</p>
    ${tps.length ? `<div class="panel"><div class="rows">${tps.map(t => { const st = taskStats(t.tasks || []); const sb = subjectBreakdown([{ tasks: t.tasks }]).slice(0, 6); return `<div class="r" style="padding:14px 16px"><div class="grow"><div class="ttl">${esc(t.name)}</div><div class="sub">${st.n} görev · ${st.q} soru · ${fMin(st.m)}${t.desc ? ' · ' + esc(t.desc) : ''}</div><div class="chips" style="margin-top:6px">${sb.map(x => chip(`${SUBJ[x.k]?.lvl || ''} ${SUBJ[x.k]?.s || x.k} · ${x.n}`, subjTone(x.k))).join('')}</div></div>
      <div class="acts"><button class="btn sm" data-a="tplApplyTo" data-id="${t.id}">Öğrenciye uygula</button><button class="btn sm" data-a="tplEdit" data-id="${t.id}">Düzenle</button><button class="btn sm g" data-a="tplDup" data-id="${t.id}">Kopyala</button><button class="btn sm g d" data-a="tplDel" data-id="${t.id}">Sil</button></div></div>`; }).join('')}</div></div>`
      : `<div class="empty big"><h2>Henüz şablon yok</h2><p>Bir öğrencinin haftalık programından şablon oluşturun ya da boş bir şablonla başlayın.</p><button class="btn p" data-a="newTemplate">${ic('plus')}Boş şablon</button></div>`}`
  };
};
A.newTemplate = () => { const t = save('template', { name: 'Yeni şablon', tasks: [] }); tplEditor(t.id); };
A.tplEdit = el => tplEditor(el.dataset.id);
A.tplDup = el => { const t = get('template', el.dataset.id); save('template', { name: t.name + ' (kopya)', desc: t.desc, tasks: cloneTasks(t.tasks) }); render(); toast('Şablon kopyalandı.'); };
A.tplDel = async el => { const t = get('template', el.dataset.id); if (!(await confirmBox({ title: 'Şablonu sil', text: `“${esc(t.name)}” silinecek. Daha önce uygulanan programlar etkilenmez.`, ok: 'Sil', danger: true }))) return; softDelete('template', t.id); render(); toast('Şablon silindi.', { action: 'Geri al', onAction: () => { restore('template', t.id); render(); } }); };
A.tplApplyTo = async el => {
  const sid = await pickStudent('Şablonun uygulanacağı öğrenci'); if (!sid) return;
  const ws = await choose({ title: 'Hangi hafta?', items: [0, 1, 2].map(k => ({ label: fWeek(addDays(weekStart(), 7 * k)), sub: ['Bu hafta', 'Gelecek hafta', '2 hafta sonra'][k], value: addDays(weekStart(), 7 * k) })) }); if (!ws) return;
  go(H.plan(sid, ws)); setTimeout(async () => {
    const tp = get('template', el.dataset.id), p = planOrNew(sid, ws); let mode = 'replace';
    if (p.tasks?.length) { mode = await mergeChoice('Şablon uygula', `“${esc(tp.name)}” şablonundaki ${tp.tasks.length} görev uygulanacak.`); if (!mode) return; }
    const c = cloneTasks(tp.tasks); p.tasks = mode === 'append' ? [...p.tasks, ...c.map(t => ({ ...t, order: 900 + (t.order || 0) }))] : c; savePlan(p, `“${tp.name}” şablonu uygulandı`); render(); toast('Şablon uygulandı.');
  }, 60);
};
function tplEditor(id) {
  const m = openModal({
    title: 'Şablonu düzenle', size: 'xl', body: '<div id="tplE"></div>', foot: `<span class="hint left">Her gün için hızlı yazım: <b>tyt mat problemler 40s 60dk</b></span><button class="btn p" data-close>Bitti</button>`,
    onClose: () => render(),
    onMount: box => {
      const host = box.querySelector('#tplE'); let focusDay = null;
      const draw = () => {
        const t = get('template', id); if (!t) return;
        host.innerHTML = `<div class="fg" style="margin-bottom:16px">${fld('Şablon adı', `<input class="in" id="tpN" value="${esc(t.name)}">`, 'w2')}${fld('Açıklama', `<input class="in" id="tpD" value="${esc(t.desc || '')}">`, 'w2')}</div>
        <div class="week" style="grid-template-columns:repeat(7,minmax(150px,1fr))">${DAYS.map((d, i) => `<div class="day" style="min-height:240px"><div class="dh"><b>${d}</b></div><div class="tasks">${sortTasks(t.tasks || []).filter(x => x.day === i).map(x => `<div class="task" style="padding-left:9px;cursor:default">${sjPill(x.subject)}<span class="tp">${esc(x.topic || x.kind)}</span>${taskMeta(x) ? `<span class="mt">${esc(taskMeta(x))}</span>` : ''}<span class="ta" style="display:flex"><button class="ib" data-del="${x.id}" aria-label="Sil">${ic('x')}</button></span></div>`).join('')}</div><div class="qadd"><input data-day="${i}" placeholder="+ Görev" autocomplete="off"></div></div>`).join('')}</div>`;
        host.querySelector('#tpN').onchange = e => { const c = get('template', id); save('template', { ...c, name: e.target.value.trim() || 'Adsız şablon' }); };
        host.querySelector('#tpD').onchange = e => { const c = get('template', id); save('template', { ...c, desc: e.target.value.trim() }); };
        $$('.qadd input', host).forEach(i => i.onkeydown = e => { if (e.key === 'Enter' && i.value.trim()) { e.preventDefault(); const c = get('template', id), tk = parseQuick(i.value); tk.day = +i.dataset.day; tk.order = (c.tasks || []).length; save('template', { ...c, tasks: [...(c.tasks || []), tk] }); focusDay = tk.day; draw(); } });
        host.onclick = e => { const b = e.target.closest('[data-del]'); if (!b) return; const c = get('template', id); save('template', { ...c, tasks: c.tasks.filter(x => x.id !== b.dataset.del) }); draw(); };
        if (focusDay != null) { host.querySelector(`.qadd input[data-day="${focusDay}"]`)?.focus(); focusDay = null; }
      };
      draw();
    }
  });
}

/* ===== Settings ===== */
VIEWS.settings = () => {
  const st = settings(), trash = KINDS_DB.flatMap(k => Object.values(S[k]).filter(o => o.deletedAt).map(o => ({ k, o }))).sort((a, b) => a.o.deletedAt < b.o.deletedAt ? 1 : -1);
  const total = sum(KINDS_DB, k => Object.keys(S[k]).length);
  const label = ({ k, o }) => ({ student: o.name, plan: `Program · ${get('student', o.studentId)?.name || '?'} · ${fWeek(o.weekStart)}`, exam: `Deneme · ${o.name || examLabel(o)} · ${fD(o.date)}`, meeting: `Görüşme · ${S.student[o.studentId]?.name || '?'} · ${fD(o.date)}`, event: `Hatırlatma · ${o.title}`, resource: `Kaynak · ${o.name}`, homework: `Ödev · ${o.title}`, payment: `${o.type === 'charge' ? 'Ücret' : 'Ödeme'} · ${fmtTL(o.amount)} · ${S.student[o.studentId]?.name || '?'}`, template: `Şablon · ${o.name}` }[k] || k);
  return {
    title: 'Ayarlar',
    html: `<div class="grid2e"><div>
    <section class="sec"><header><h2>Genel</h2></header><form data-submit="saveSettings" class="fg" id="setF">
      ${fld('Koç adı', inp('coachName', st.coachName, 'placeholder="Programlarda ve raporlarda görünür"'), 'w2')}
      ${fld('Varsayılan görüşme ücreti <em>(₺)</em>', inp('defaultFee', st.defaultFee || '', 'inputmode="decimal"'))}${fld('Varsayılan görüşme süresi <em>(dk)</em>', inp('defaultDuration', st.defaultDuration, 'inputmode="numeric"'))}
      <div class="wf"><button class="btn p">Kaydet</button></div></form></section>
    <section class="sec"><header><h2>Görünüm</h2></header><div class="seg">${[['light', 'Açık'], ['dark', 'Koyu'], ['auto', 'Sistemle aynı']].map(([k, n]) => `<button class="${(st.theme || 'light') === k ? 'on' : ''}" data-a="setTheme" data-v="${k}">${n}</button>`).join('')}</div></section>
    <section class="sec"><header><h2>Önemli sınav tarihleri</h2><span class="muted small">Panelde ve profillerde geri sayım</span></header>
      <div class="rows">${(st.exams || []).slice().sort((a, b) => a.date < b.date ? -1 : 1).map(x => `<div class="r"><div class="grow"><div class="ttl">${esc(x.name)}</div><div class="sub">${fDL(x.date)} · ${relDay(x.date)}</div></div><button class="ib" data-a="delExamDate" data-id="${x.id}" aria-label="Sil">${ic('x')}</button></div>`).join('') || '<div class="empty">Henüz tarih yok. Resmî tarihleri ÖSYM takviminden kontrol ederek ekleyin.</div>'}</div>
      <form data-submit="addExamDate" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><input class="in" name="name" placeholder="örn. 2027 YKS (TYT)" style="flex:2 1 200px" required><input class="in" type="date" name="date" style="flex:1 1 150px" required><button class="btn">Ekle</button></form></section>
    <section class="sec"><header><h2>Görüşme şablonları</h2><button class="btn sm" data-a="mtTplNew">${ic('plus')}Şablon</button></header>
      <div class="rows">${meetTemplates().map(t => `<div class="r click" data-a="mtTplEdit" data-id="${t.id}"><div class="grow"><div class="ttl">${esc(t.name)}</div><div class="sub">${Object.keys(t.f).map(k => ({ general: 'Genel durum', prevEval: 'Önceki hafta', examEval: 'Deneme', newGoals: 'Hedefler', nextTopics: 'Sonraki görüşme', notes: 'Not' }[k] || k)).join(' · ')}</div></div></div>`).join('')}</div></section>
    </div><div>
    <section class="sec"><header><h2>Yedekleme</h2><span class="muted small">${st.lastBackup ? 'Son yedek: ' + fD(locD(st.lastBackup)) : 'Henüz yedek alınmadı'}</span></header>
      <p class="ink2 small" style="margin:0 0 12px">${Store.mode === 'cloud' ? 'Verileriniz bulutta, yalnızca sizin erişebildiğiniz özel bir alanda tutulur. Yine de düzenli olarak tam yedek indirmenizi öneririz.' : '<b>Yerel mod:</b> veriler yalnızca bu tarayıcıda. Düzenli yedek almak çok önemli.'}</p>
      <div class="acts"><button class="btn p" data-a="backup">${ic('down')}Tam yedek indir (JSON)</button><label class="btn" style="cursor:pointer">Yedekten geri yükle<input type="file" accept=".json,application/json" id="restoreFile" hidden></label></div>
      <div class="acts" style="margin-top:10px"><button class="btn sm" data-a="exportStudents">Öğrenciler CSV</button><button class="btn sm" data-a="exportAllExams">Denemeler CSV</button><button class="btn sm" data-a="exportMeetings">Görüşmeler CSV</button><button class="btn sm" data-a="exportPayments">Ödemeler CSV</button><button class="btn sm" data-a="exportTasks">Program görevleri CSV</button></div>
      <p class="hint">CSV dosyaları Excel’de Türkçe karakterlerle açılır (noktalı virgül ayraçlı).</p></section>
    <section class="sec"><header><h2>Çöp kutusu</h2><span class="muted small">${trash.length} kayıt</span></header>
      <div class="rows" style="max-height:340px;overflow:auto">${trash.slice(0, 200).map(x => `<div class="r"><div class="grow"><div class="ttl">${esc(label(x))}</div><div class="sub">Silinme: ${fD(locD(x.o.deletedAt))}</div></div><button class="btn sm" data-a="trashRestore" data-k="${x.k}" data-id="${x.o.id}">Geri yükle</button><button class="btn sm g d" data-a="trashPurge" data-k="${x.k}" data-id="${x.o.id}">Kalıcı sil</button></div>`).join('') || '<div class="empty">Çöp kutusu boş.</div>'}</div>
      ${trash.length ? `<button class="btn sm g d" data-a="trashEmpty" style="margin-top:10px">Çöp kutusunu boşalt</button>` : ''}</section>
    <section class="sec"><header><h2>Veri ve kısayollar</h2></header>
      <dl class="kv"><dt>Depolama</dt><dd>${Store.mode === 'cloud' ? 'Bulut (kişisel, özel alan)' : 'Bu tarayıcı (yerel)'}</dd><dt>Kayıt sayısı</dt><dd>${total} / 25.000</dd><dt>Öğrenci</dt><dd>${all('student').length}</dd><dt>Program haftası</dt><dd>${all('plan').length}</dd></dl>
      <div class="acts" style="margin-top:12px"><button class="btn sm" data-a="shortcuts">Klavye kısayolları</button>${all('student').some(s => s.sample) ? `<button class="btn sm" data-a="removeSample">Örnek verileri kaldır</button>` : `<button class="btn sm" data-a="loadSample">Örnek veri yükle</button>`}</div></section>
    </div></div>`,
    after: el => { el.querySelector('#restoreFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) restoreBackup(f); }; }
  };
};
const saveSettings = patch => save('settings', { ...settings(), ...patch, id: 'main' });
A.saveSettings = f => { const d = formData(f); if (d.defaultFee !== '' && num(d.defaultFee) == null) { f.defaultFee.classList.add('err'); return; } saveSettings({ coachName: d.coachName, defaultFee: num(d.defaultFee) || 0, defaultDuration: num(d.defaultDuration) || 45 }); render(); toast('Ayarlar kaydedildi.'); };
A.addExamDate = f => { const d = formData(f); if (!d.name || !d.date) return; saveSettings({ exams: [...(settings().exams || []), { id: uid(), name: d.name, date: d.date }] }); render(); };
A.delExamDate = el => { saveSettings({ exams: (settings().exams || []).filter(x => x.id !== el.dataset.id) }); render(); };
const MT_FIELDS = [['general', 'Genel durum'], ['prevEval', 'Önceki hafta değerlendirmesi'], ['examEval', 'Deneme değerlendirmesi'], ['newGoals', 'Yeni hafta hedefleri'], ['nextTopics', 'Sonraki görüşmede'], ['notes', 'Serbest not']];
function mtTplForm(t) {
  openModal({
    title: t.id ? 'Görüşme şablonu' : 'Yeni görüşme şablonu', size: 'wide', body: `<form data-submit="mtTplSave" id="mtTF" data-id="${t.id || ''}"><div class="fg" style="grid-template-columns:1fr">${fld('Şablon adı', inp('name', t.name, 'required autofocus'))}
    ${MT_FIELDS.map(([k, n]) => fld(n + ' <em>(boş bırakılabilir)</em>', `<textarea class="in" name="${k}" rows="2">${esc(t.f?.[k] || '')}</textarea>`)).join('')}</div><p class="hint">Şablon seçildiğinde yalnızca boş alanlar doldurulur.</p></form>`,
    foot: `${t.id ? `<button class="btn g d left" data-a="mtTplDel" data-id="${t.id}">Sil</button>` : ''}<button class="btn g" data-close>Vazgeç</button><button class="btn p" form="mtTF">Kaydet</button>`
  });
}
A.mtTplNew = () => mtTplForm({});
A.mtTplEdit = el => mtTplForm(meetTemplates().find(t => t.id === el.dataset.id));
A.mtTplSave = f => { const d = formData(f), list = deep(meetTemplates()); const fobj = {}; MT_FIELDS.forEach(([k]) => { if (d[k]) fobj[k] = d[k]; }); const id = f.dataset.id || uid(); const i = list.findIndex(x => x.id === id); const t = { id, name: d.name, f: fobj }; i >= 0 ? list[i] = t : list.push(t); saveSettings({ meetTemplates: list }); closeModal(); render(); };
A.mtTplDel = el => { saveSettings({ meetTemplates: meetTemplates().filter(t => t.id !== el.dataset.id) }); closeModal(); render(); };
A.trashRestore = el => { restore(el.dataset.k, el.dataset.id); render(); toast('Geri yüklendi.'); };
A.trashPurge = async el => { if (!(await confirmBox({ title: 'Kalıcı olarak sil', text: 'Bu kayıt kalıcı olarak silinecek ve geri alınamaz.', ok: 'Kalıcı sil', danger: true }))) return; Store.hardDelete(el.dataset.k, el.dataset.id); render(); };
A.trashEmpty = async () => { const items = KINDS_DB.flatMap(k => Object.values(S[k]).filter(o => o.deletedAt).map(o => [k, o.id])); if (!(await confirmBox({ title: 'Çöp kutusunu boşalt', text: `${items.length} kayıt kalıcı olarak silinecek. Bu işlem geri alınamaz.`, ok: 'Kalıcı sil', danger: true, type: 'SİL' }))) return; items.forEach(([k, id]) => Store.hardDelete(k, id)); render(); toast('Çöp kutusu boşaltıldı.'); };

/* exports & backup */
A.exportAllExams = () => { const rows = [['Öğrenci', 'Tarih', 'Deneme', 'Tür', 'Bölümler (net)', 'Toplam net', 'Sıralama', 'Yüzdelik', 'Yanlış analizi']]; for (const e of all('exam').sort((a, b) => a.date < b.date ? -1 : 1)) { const s = get('student', e.studentId); if (!s) continue; rows.push([s.name, e.date, e.name, examLabel(e), examSecs(e).map(([k, n]) => `${n}: ${fmtN(e.type === 'BRANS' ? secNet(e.branch) : secNet(e.sections[k]))}`).join(' | '), fmtN(examNet(e)), e.rank, e.percentile, (e.errors || []).map(r => `${subjName(r.subject)} ${r.topic} – ${ERR[r.reason]} ×${r.count}`).join(' | ')]); } saveFile(`denemeler-tumu-${today()}.csv`, toCSV(rows)); };
A.exportMeetings = () => { const rows = [['Öğrenci', 'Tarih', 'Saat', 'Süre', 'Tür', 'Durum', 'Tamamlama %', 'Motivasyon', 'Genel durum', 'Önceki hafta', 'Yapılamayanlar', 'Deneme değerlendirmesi', 'Yeni hedefler', 'Sonraki görüşme', 'Not']]; for (const m of all('meeting').sort((a, b) => a.date < b.date ? -1 : 1)) { const s = get('student', m.studentId); if (!s) continue; rows.push([s.name, m.date, m.time, m.duration, m.type, MEET_ST[m.status || 'done'][0], m.completion, m.motivation, m.general, m.prevEval, m.notDone, m.examEval, m.newGoals, m.nextTopics, m.notes]); } saveFile(`gorusmeler-${today()}.csv`, toCSV(rows)); };
A.exportTasks = () => { const rows = [['Öğrenci', 'Hafta', 'Gün', 'Ders', 'Konu', 'Alt konu', 'Tür', 'Soru', 'Çözülen', 'Süre (dk)', 'Yapılan (dk)', 'Kaynak', 'Durum', 'Not']]; for (const p of all('plan').sort((a, b) => a.weekStart < b.weekStart ? -1 : 1)) { const s = get('student', p.studentId); if (!s) continue; for (const t of sortTasks(p.tasks || [])) rows.push([s.name, p.weekStart, DAYS[t.day], subjName(t.subject), t.topic, t.subtopic, t.kind, t.questions, taskDoneQ(t), t.minutes, taskDoneM(t), t.source, { done: 'Tamamlandı', partial: 'Kısmen', none: 'Yapılmadı' }[t.status || 'none'], t.note]); } saveFile(`program-gorevleri-${today()}.csv`, toCSV(rows)); };
A.backup = async () => {
  const docs = KINDS_DB.flatMap(k => Object.values(S[k]));
  const ok = await saveFile(`kocluk-masasi-yedek-${today()}.json`, JSON.stringify({ app: 'kocluk-masasi', version: 1, exportedAt: new Date().toISOString(), count: docs.length, docs }, null, 1));
  if (ok) { saveSettings({ lastBackup: new Date().toISOString() }); render(); }
};
async function restoreBackup(file) {
  let data; try { data = JSON.parse(await file.text()); } catch (e) { toast('Dosya okunamadı: geçerli bir JSON yedeği değil.', { err: true }); return; }
  if (data?.app !== 'kocluk-masasi' || !Array.isArray(data.docs)) { toast('Bu dosya Koçluk Masası yedeği değil.', { err: true }); return; }
  const docs = data.docs.filter(d => d && typeof d === 'object' && KINDS_DB.includes(d.kind) && typeof d.id === 'string' && /^[A-Za-z0-9_\-.~:@+]{1,180}$/.test(d.id));
  const counts = KINDS_DB.map(k => [k, docs.filter(d => d.kind === k).length]).filter(x => x[1]);
  const names = { student: 'öğrenci', plan: 'program haftası', exam: 'deneme', meeting: 'görüşme', event: 'hatırlatma', resource: 'kaynak', homework: 'ödev', payment: 'finans kaydı', template: 'şablon', settings: 'ayar' };
  const mode = await new Promise(res => {
    let v = null; const m = openModal({
      title: 'Yedekten geri yükle', body: `<p class="ink2" style="margin-top:0">${fD((data.exportedAt || '').slice(0, 10))} tarihli yedek: ${counts.map(([k, n]) => `${n} ${names[k]}`).join(', ')}.</p>
      <p class="ink2"><b>Birleştir:</b> yedekteki kayıtlar eklenir, aynı kayıtlar yedekteki hâliyle güncellenir; yedekte olmayan mevcut kayıtlar korunur.<br><b>Tümünü değiştir:</b> mevcut bütün veriler silinip yedekteki veriler yüklenir.</p>`,
      foot: `<button class="btn g" data-close>Vazgeç</button><button class="btn" id="rbM">Birleştir</button><button class="btn p d" id="rbR">Tümünü değiştir</button>`,
      onMount: box => { box.querySelector('#rbM').onclick = () => { v = 'merge'; closeModal(m); }; box.querySelector('#rbR').onclick = () => { v = 'replace'; closeModal(m); }; }, onClose: () => res(v)
    });
  });
  if (!mode) return;
  if (mode === 'replace' && !(await confirmBox({ title: 'Mevcut veriler silinecek', text: 'Yedek yüklenmeden önce mevcut verilerinizin yedeğini almanız önerilir. Devam edilsin mi?', ok: 'Değiştir', danger: true, type: 'DEĞİŞTİR' }))) return;
  if (mode === 'replace') KINDS_DB.forEach(k => Object.keys(S[k]).forEach(id => { if (!docs.some(d => d.kind === k && d.id === id)) Store.hardDelete(k, id); }));
  for (const d of docs) Store.write(d.kind, deep(d));
  render(); toast(`${docs.length} kayıt geri yüklendi.`);
}

/* ===== Sample data (clearly labelled) ===== */
A.loadSample = async () => {
  if (!(await confirmBox({ title: 'Örnek veriler', text: 'Uygulamayı denemeniz için “Örnek ·” önekli 3 kurgusal öğrenci; programları, denemeleri, görüşmeleri ve ödemeleriyle birlikte eklenecek. Ayarlar’dan ya da kenar çubuğundan tek tıkla kaldırabilirsiniz.', ok: 'Örnek verileri ekle' }))) return;
  const R0 = rng(42), pick = a => a[Math.floor(R0() * a.length)], ri = (a, b) => a + Math.floor(R0() * (b - a + 1));
  const ws0 = weekStart(), td = dayIdx(today());
  const defs = [
    { name: 'Örnek · Ada Kaya', edu: '12. sınıf', alan: 'SAY', diligence: 0.85, trend: 0.9, targetDept: 'Bilgisayar Mühendisliği', targetUni: 'Örnek Üniversitesi', fee: 750, meetDay: 1, meetTime: '18:00', base: 62 },
    { name: 'Örnek · Emir Tan', edu: 'Mezun', alan: 'EA', diligence: 0.55, trend: -0.4, targetDept: 'Hukuk', targetUni: '', fee: 750, meetDay: 3, meetTime: '20:00', base: 70 },
    { name: 'Örnek · Selin Demir', edu: '11. sınıf', alan: 'TYT', diligence: 0.7, trend: 0.5, targetDept: 'Psikoloji', targetUni: '', fee: 600, meetDay: 5, meetTime: '11:00', base: 48 }
  ];
  const pool = { SAY: ['tyt-mat', 'tyt-tr', 'tyt-fiz', 'ayt-mat', 'ayt-fiz', 'ayt-kim', 'tyt-geo', 'ayt-biy'], EA: ['tyt-mat', 'tyt-tr', 'ayt-mat', 'ayt-edb', 'ayt-tar', 'tyt-cog', 'tyt-geo'], TYT: ['tyt-mat', 'tyt-tr', 'tyt-geo', 'tyt-fiz', 'tyt-kim', 'tyt-biy', 'tyt-tar'] };
  for (const d of defs) {
    const s = save('student', { name: d.name, edu: d.edu, alan: d.alan, yksYear: '2027', targetDept: d.targetDept, targetUni: d.targetUni, fee: d.fee, billing: 'meeting', meetDay: d.meetDay, meetTime: d.meetTime, meetDuration: 45, status: 'active', sample: true, tags: ['örnek'], dailyStudy: 240, goals: { tyt: String(d.base + 25), ayt: d.alan === 'TYT' ? '' : '45', daily: '300', weeklyQ: '600' }, weak: [pool[d.alan][0]], strong: [pool[d.alan][1]], startDate: addDays(ws0, -49), notes: 'Kurgusal örnek öğrenci.' });
    const topics = {};
    for (let w = -6; w <= 0; w++) {
      const ws = addDays(ws0, w * 7), tasks = [];
      for (let day = 0; day < 7; day++) for (let k = 0; k < (day === 6 ? 1 : ri(2, 3)); k++) {
        const subj = day === 6 && k === 0 ? 'gen' : pick(pool[d.alan]); const topic = subj === 'gen' ? 'TYT Denemesi' : pick(CURR[subj]);
        const q = subj === 'gen' ? 120 : pick([20, 30, 40, 50, 60]), mins = subj === 'gen' ? 165 : pick([30, 45, 60, 75, 90]);
        const kind = subj === 'gen' ? 'Deneme' : R0() < 0.25 ? 'Konu çalışması' : 'Soru çözümü';
        const t = { id: uid(), day, order: k, subject: subj, topic, kind, questions: kind === 'Konu çalışması' ? null : q, minutes: mins, status: 'none' };
        if (w < 0 || day < td) { const r = R0(); const pDone = d.diligence + (subj === pool[d.alan][0] && d.trend < 0 ? w * 0.04 : 0); if (r < pDone) t.status = 'done'; else if (r < pDone + 0.15) { t.status = 'partial'; if (t.questions) t.doneQuestions = Math.round(t.questions * (0.3 + R0() * 0.5)); else t.doneMinutes = Math.round(mins * 0.5); } }
        if (t.status === 'done' && subj !== 'gen') topics[topicKey(subj, topic)] = { s: pick(['wip', 'done', 'q', 'rev']), d: addDays(ws, day) };
        tasks.push(t);
      }
      save('plan', { id: planId(s.id, ws), studentId: s.id, weekStart: ws, tasks, sample: true, note: w === 0 ? 'Bu hafta odak: problemler ve paragraf düzeni.' : '', log: [{ t: new Date().toISOString(), m: 'Örnek veriyle oluşturuldu' }] });
      const md = addDays(ws, d.meetDay);
      if (md <= today()) save('meeting', { studentId: s.id, date: md, time: d.meetTime, duration: 45, type: MT_VIDEO, status: R0() < 0.08 ? 'missed' : 'done', sample: true, motivation: clamp(Math.round(3 + d.trend * 2 + (R0() - 0.5) * 2), 1, 5), completion: null, general: 'Genel durum iyi, uyku düzeni oturuyor.', newGoals: '1. Günlük 120 soru\n2. Paragrafta süre tutarak çözüm', nextTopics: 'Deneme analizi yapılacak' });
      else save('meeting', { studentId: s.id, date: md, time: d.meetTime, duration: 45, type: MT_VIDEO, status: 'planned', sample: true });
    }
    for (let i = 0; i < 6; i++) {
      const date = addDays(ws0, -42 + i * 7 + 6); if (date > today()) continue;
      const g = d.trend * i * 2.2 + (R0() - 0.5) * 4, sec = {};
      for (const [k, , q] of EXAM_SEC.TYT) { const share = q / 120, net = clamp((d.base + g) * share, 0, q); const dd = clamp(Math.round(net + ri(1, 4)), 0, q); const yy = clamp(Math.round((dd - net) * 4), 0, q - dd); sec[k] = { d: dd, y: yy }; }
      save('exam', { studentId: s.id, type: 'TYT', name: `Örnek Yayınları TYT-${i + 1}`, date, sections: sec, sample: true, errors: [{ subject: 'tyt-mat', topic: pick(['Yüzde, Kâr–Zarar', 'Hareket Problemleri', 'Sayı ve Kesir Problemleri']), reason: pick(['islem', 'zaman', 'konu']), count: ri(1, 4) }, { subject: 'tyt-tr', topic: 'Paragraf', reason: pick(['dikkat', 'anlama', 'zaman']), count: ri(1, 3) }] });
      if (d.alan !== 'TYT' && i % 2 === 1) { const keys = ALAN[d.alan], s2 = {}; for (const k of keys) { const q = secDef('AYT', k)[2]; const dd = ri(Math.round(q * 0.3), Math.round(q * 0.7)); s2[k] = { d: dd, y: ri(0, Math.min(5, q - dd)) }; } save('exam', { studentId: s.id, type: 'AYT', alan: d.alan, name: `Örnek Yayınları AYT-${(i + 1) / 2}`, date, sections: s2, sample: true }); }
    }
    save('student', { ...get('student', s.id), topics });
    save('resource', { studentId: s.id, name: 'Örnek Soru Bankası – TYT Matematik', subject: 'tyt-mat', publisher: 'Örnek Yayınları', startDate: addDays(ws0, -40), status: 'wip', progress: 45, sample: true });
    save('homework', { studentId: s.id, title: 'Paragraf: günde 2 test', subject: 'tyt-tr', due: addDays(today(), d.trend < 0 ? -2 : 3), status: 'open', sample: true });
    save('payment', { studentId: s.id, type: 'pay', amount: d.fee * 4, date: addDays(ws0, -20), method: 'Havale/EFT', note: 'Örnek ödeme', sample: true });
  }
  render(); toast('Örnek veriler eklendi.');
};
A.removeSample = async () => {
  const items = KINDS_DB.flatMap(k => Object.values(S[k]).filter(o => o.sample).map(o => [k, o.id]));
  if (!(await confirmBox({ title: 'Örnek verileri kaldır', text: `“Örnek” olarak işaretli ${items.length} kayıt kalıcı olarak silinecek. Kendi girdiğiniz veriler etkilenmez.`, ok: 'Kaldır', danger: true }))) return;
  items.forEach(([k, id]) => Store.hardDelete(k, id)); go('#panel'); toast('Örnek veriler kaldırıldı.');
};

/* ===== Boot ===== */
/* one-time data imports shipped beside the page (import.json) */
async function applyPendingImport() {
  if (Store.mode !== 'cloud') return;
  let imp; try { const r = await fetch('./import.json', { cache: 'no-store' }); if (!r.ok) return; imp = await r.json(); } catch (e) { return; }
  if (!imp?.id || !Array.isArray(imp.docs)) return;
  const done = settings().appliedImports || []; if (done.includes(imp.id)) return;
  const isEmpty = v => v == null || v === '' || (Array.isArray(v) && !v.length) || (typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length);
  let added = 0, updated = 0;
  for (const d of imp.docs) {
    if (!d || !KINDS_DB.includes(d.kind) || typeof d.id !== 'string') continue;
    const cur = S[d.kind][d.id];
    if (!cur) { Store.write(d.kind, deep(d)); added++; continue; }
    if (cur.deletedAt) continue;
    const untouched = cur.imported && cur.createdAt === cur.updatedAt;
    const next = untouched ? { ...deep(d), createdAt: cur.createdAt } : { ...cur };
    if (!untouched) for (const k in d) if (isEmpty(cur[k]) && !isEmpty(d[k])) next[k] = deep(d[k]);
    if (JSON.stringify(next) !== JSON.stringify(cur)) { Store.write(d.kind, next); updated++; }
  }
  save('settings', { ...settings(), id: 'main', appliedImports: [...done, imp.id] });
  render(); toast(`Aktarım tamamlandı: ${added} yeni kayıt, ${updated} güncelleme.`, { ms: 6000 });
}
(async () => {
  await Store.init();
  render();
  applyPendingImport();
  Store.on(() => {
    const busy = modals.length || $('#drawer') || $('.pres-ov') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
    if (busy) { Store.deferred = true; return; }
    render();
  });
  document.addEventListener('focusout', () => setTimeout(() => { if (Store.deferred && !modals.length && !$('#drawer') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) { Store.deferred = false; render(); } }, 300));
})();
/* ===== Görüşme ekranı (ekran paylaşımına uygun, yalnızca seçili öğrencinin programı) ===== */
const progId = (sid, start) => `${sid}-${start.replace(/-/g, '')}`;
const progOf = (sid, start) => get('prog', progId(sid, start)) || { id: progId(sid, start), studentId: sid, start, items: [] };
const poolOf = prog => [...(prog.left || []).map(x => ({ ...x, left: true })), ...(prog.items || [])];
function rangeTasks(sid, start, n = 7) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const d = addDays(start, i), p = getPlan(sid, weekStart(d));
    if (!p) continue;
    for (const t of sortTasks(p.tasks || [])) if (t.day === dayIdx(d)) out.push({ t, i, date: d, p });
  }
  return out;
}

/* --- metni göreve çevirme: ders adını her yerde tanı, TYT/AYT'yi öğrencinin alışkanlığına göre seç --- */
const sfx = k => String(k || '').replace(/^(tyt|ayt)-/, '');
function prefLevel(sid, key) {
  if (!/^(tyt|ayt)-/.test(key || '')) return key;
  const other = (key.startsWith('tyt') ? 'ayt-' : 'tyt-') + sfx(key); if (!SUBJ[other]) return key;
  let a = 0, b = 0;
  for (const p of plansOf(sid).slice(0, 6)) for (const t of p.tasks || []) { if (t.subject === key) a++; else if (t.subject === other) b++; }
  return b > a ? other : key;
}
function parseFor(sid, text) {
  let t = parseQuick(text);
  if (!t.subject) {
    const w = text.trim().split(/\s+/);
    for (let j = 1; j < w.length && !t.subject; j++) for (const n of [2, 1]) {
      const k = ALIAS.get(norm(w.slice(j, j + n).join(' ').replace(/[.,:;]+$/, ''))); if (!k) continue;
      const q = parseQuick([...w.slice(j, j + n), ...w.slice(0, j), ...w.slice(j + n)].join(' '));
      if (q.subject) { q.id = t.id; t = q; } break;
    }
  }
  if (/deneme/.test(norm(text))) { t.kind = 'Deneme'; if (!t.subject) t.subject = 'gen'; }
  if (t.subject) t.subject = prefLevel(sid, t.subject);
  const cap = x => x.trim().replace(/^./, c => c.toLocaleUpperCase('tr'));
  if (!(t.topic || '').trim() || (t.subject === 'gen' && /^genel\b/i.test(norm(text.trim())))) t.topic = cap(text);
  const back = { 'Video ders': 'video', 'Konu tekrarı': 'tekrar', 'Deneme': 'deneme', 'Konu çalışması': 'konu', 'Konu taraması': 'tarama' }[t.kind];
  if (back && norm(text).includes(back) && !norm(t.topic || '').includes(back)) t.topic = `${(t.topic || '').trim()} ${back}`;
  if (/^denemes?i?$/.test(norm(t.topic || '').trim())) t.topic = cap(text);
  return t;
}
const fullPill = k => k ? `<span class="sj c-${subjTone(k)}">${esc(k === 'gen' ? 'Genel' : subjName(k))}</span>` : '';

/* --- listedeki bir görevin tabloya ne kadar girdiği --- */
const STOP = new Set(['ve', 'ile', 'de', 'da', 'bu', 'bir', 'icin', 'olan']);
const stems = s => new Set(norm(s).replace(/[^a-z0-9ğüşöçı\s]/g, ' ').split(/\s+/).filter(w => w && !/^\d+$/.test(w) && !STOP.has(w)).map(w => w.slice(0, 3)));
function nums(s) {
  const out = new Set(); const str = norm(s);
  for (const m of str.matchAll(/(\d+)\s*[-–]\s*(\d+)/g)) { const a = +m[1], b = +m[2]; if (b > a && b - a <= 20) for (let x = a; x <= b; x++) out.add(x); }
  for (const m of str.matchAll(/\d+/g)) out.add(+m[0]);
  return out;
}
function coverage(sid, it, cur) {
  if (cur.some(x => x.t.from === it.id)) return { done: true };
  const q = parseFor(sid, it.text), body = q.topic || '';
  const cands = cur.map(x => x.t).filter(t => !q.subject || sfx(t.subject) === sfx(q.subject));
  const want = nums(body), ws = stems(body);
  const shares = t => { const ts = stems(`${t.topic || ''} ${t.subtopic || ''} ${t.kind || ''}`); if (!ws.size) return true; for (const w of ws) if (ts.has(w)) return true; return false; };
  if (want.size) {
    let got = 0; for (const n of want) if (cands.some(t => nums(`${t.topic || ''} ${t.subtopic || ''}`).has(n) && shares(t))) got++;
    return { done: got === want.size, got, of: want.size };
  }
  const nb = norm(body).trim();
  return { done: !!nb && cands.some(t => { const nt = norm(`${t.topic || ''} ${t.subtopic || ''}`); return nt.includes(nb) || (nt.length > 3 && nb.includes(nt)); }) };
}

/* --- yazım düzeltme (Claude) --- */
let _sample;
async function getSample() {
  if (_sample === undefined) { try { _sample = window.claude?.use ? await claude.use('sample') : null; } catch (e) { _sample = null; } }
  return _sample;
}
async function fixSpell(text) {
  const s = await getSample(); if (!s || !text.trim()) return text;
  try {
    const r = await s(`Aşağıdaki satır, bir YKS öğrencisinin haftalık çalışma programına yazılmış kısa bir görev. Şunları yap:
1. Yazım hatalarını ve eksik Türkçe karakterleri düzelt (ör. matmatik → matematik, gun → gün, cozulecek → çözülecek, turkce → türkçe).
2. Ders adı kısaltılmışsa tam adını yaz: biyo/biy → biyoloji, mat → matematik, geo → geometri, fiz → fizik, kim → kimya, tr → türkçe, coğ/cog → coğrafya, tar → tarih, edb/ede → edebiyat, fel → felsefe. Satırda "tyt" ya da "ayt" yazıyorsa olduğu gibi bırak.
Başka kelime ekleme ya da çıkarma; sayıları, kitap/yayın ve hoca adlarını değiştirme. Hata yoksa satırı aynen yaz. Yalnızca satırın son halini yaz, açıklama ekleme.

Satır: ${text}`, { modelTier: 'quick' });
    let out = (r?.text || '').trim().split('\n')[0].replace(/^(Satır:\s*)/i, '').replace(/^["“'«]|["”'»]$/g, '').trim();
    if (!out || out.length > text.length * 2 + 16 || out.length < text.length * 0.5) return text;
    return out;
  } catch (e) { if (e?.code === 'not_granted') _sample = null; return text; }
}

/* --- görünüm --- */
let scrFocus = null, scrPick = null;
const taskLine = t => `${fullPill(t.subject)}<span data-ttx="${t.id}">${esc(t.topic || t.kind || 'Görev')}</span>${t.subtopic ? ` <span class="muted" style="font-weight:400">· ${esc(t.subtopic)}</span>` : ''}`;
VIEWS.screen = r => {
  if (!r.id || !get('student', r.id)) {
    const sts = activeStudents();
    return {
      title: 'Görüşme ekranı', html: `<div class="scr-pick">
      <h1>Programını hazırlayacağın öğrenciyi seç</h1>
      <p class="muted">Ekranı paylaşmaya öğrenciyi seçtikten sonra başla. Bu ekranda yalnızca seçtiğin öğrencinin programı görünür; menü, finans, notlar ve diğer öğrenciler gizlenir.</p>
      <div class="scr-stu">${sts.map(s => `<button class="btn" data-a="go" data-h="${H.screen(s.id)}">${esc(s.name)}</button>`).join('') || '<div class="empty">Aktif öğrenci yok.</div>'}</div>
      <button class="btn g" data-a="go" data-h="#panel">${ic('left')}Panele dön</button></div>`
    };
  }
  const s = get('student', r.id), start = r.start || today(), end = addDays(start, 6);
  const prog = progOf(s.id, start), cur = rangeTasks(s.id, start), pool = poolOf(prog);
  const cov = Object.fromEntries(pool.map(it => [it.id, coverage(s.id, it, cur)]));
  const pickDays = Array.from({ length: 10 }, (_, i) => addDays(today(), i - 3));
  const poolHTML = pool.map(it => {
    const q = parseFor(s.id, it.text), c = cov[it.id];
    return `<div class="pi ${c.done ? 'used' : ''} ${scrPick === it.id ? 'sel' : ''}" draggable="true" data-pi="${it.id}" title="${esc(it.text)}">${fullPill(q.subject)}<span class="pt" data-itx="${it.id}">${esc(q.subject ? (q.topic || '') : it.text)}</span>${!c.done && c.got ? `<span class="pd">${c.got}/${c.of}</span>` : ''}${it.left ? '<span class="pd">artan</span>' : ''}<button class="ib x" data-a="scrDelItem" data-id="${it.id}" title="Sil" aria-label="Sil">${ic('x')}</button></div>`;
  }).join('');
  const open = pool.filter(it => !cov[it.id].done).length;
  const cols = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(start, i), ts = cur.filter(x => x.i === i);
    return `<div class="day ${d === today() ? 'today' : ''}" data-col="${i}"><div class="dh"><b>${DAYS[dayIdx(d)]}</b><span>${fDs(d)}</span></div>
      <div class="tasks" data-day="${i}">${ts.map(({ t }) => `<div class="task st ${t.status === 'done' ? 'done' : ''}" draggable="true" data-t="${t.id}"><span class="tp">${taskLine(t)}</span>${taskMeta(t) ? `<span class="mt">${esc(taskMeta(t))}</span>` : ''}<span class="ta"><button class="ib" data-a="scrDelTask" data-id="${t.id}" title="Sil" aria-label="Sil">${ic('trash')}</button></span></div>`).join('')}</div>
      <div class="qadd"><input data-day="${i}" placeholder="+ Görev yaz" aria-label="${DAYS[dayIdx(d)]} için görev" autocomplete="off"></div></div>`;
  }).join('');
  return {
    title: s.name, html: `<div class="scr">
    <div class="scr-h"><div><div class="muted small">Haftalık program</div><h1>${esc(s.name)}</h1><div class="ink2">${fDs(start)} – ${fD(end)}</div></div>
      <div class="scr-start"><span class="muted small">Programın ilk günü</span><div class="seg">${pickDays.map(d => `<button type="button" class="${d === start ? 'on' : ''}" data-a="go" data-h="${H.screen(s.id, d)}">${DAYS_S[dayIdx(d)]} <b>${parseD(d).getDate()}</b></button>`).join('')}</div></div>
      <button class="btn" data-a="scrRoutine">${ic('plus')}Rutin ekle</button><button class="btn" data-a="scrExit">Çık</button></div>
    <div class="week" id="week">${cols}</div>
    <section class="pool one">
      <div class="pcol"><h2>Bu haftaya yazılacaklar <span class="muted">${pool.length ? `${open} / ${pool.length} kaldı` : ''}</span></h2>
        <div class="plist">${poolHTML || '<span class="muted small">Henüz görev yok.</span>'}</div>
        <div class="pin"><input class="in" id="poolIn" placeholder="Görev yaz, ör. matematik 52 53. günler · Enter" autocomplete="off"><button class="btn" data-a="scrAddLeft">Artan olarak ekle</button></div></div>
    </section>
    <p class="hint">Listedeki bir görevi sürükleyip tablodaki bir güne bırak, önce görevi sonra günü tıkla ya da doğrudan günün altına yaz. Listedeki görevin tamamı tabloya girince üstü çizilir: “fizik 45 46. videolar” için hem 45 hem 46 yazılınca.</p></div>`,
    after: el => screenBind(el, s, start)
  };
};

/* --- işlemler --- */
function addTaskAt(sid, start, i, t) {
  const d = addDays(start, i), ws = weekStart(d), p = planOrNew(sid, ws);
  t.day = dayIdx(d); t.order = 999; if (!t.id) t.id = uid(); if (!t.status) t.status = 'none';
  p.tasks = [...(p.tasks || []), t]; savePlan(p, !getPlan(sid, ws) ? 'Program oluşturuldu (görüşme ekranı)' : null);
  return t;
}
function findAt(sid, start, id) { return rangeTasks(sid, start).find(y => y.t.id === id) || null; }
function placeItem(sid, start, id, i) {
  const it = poolOf(progOf(sid, start)).find(x => x.id === id); if (!it) return;
  const t = parseFor(sid, it.text); t.from = it.id; if (it.left) t.carried = true; addTaskAt(sid, start, i, t);
  scrPick = null; render();
}
function addPoolItem(sid, start, text, left) {
  const prog = progOf(sid, start), it = { id: uid(), text, ...(left ? { left: true } : {}) };
  save('prog', { ...prog, items: [...(prog.items || []), it] }); scrFocus = '#poolIn'; render();
  fixSpell(text).then(fx => {
    if (fx === text) return; const pg = get('prog', progId(sid, start)); const x = pg?.items?.find(y => y.id === it.id); if (!x || x.text !== text) return;
    x.text = fx; save('prog', pg); softRender();
  });
}
function retext(sid, start, id, fx) {
  const x = findAt(sid, start, id); if (!x) return;
  const q = parseFor(sid, fx); Object.assign(x.t, { subject: q.subject || x.t.subject, topic: q.topic, subtopic: q.subtopic, kind: q.kind || x.t.kind });
  if (q.questions && !x.t.questions) x.t.questions = q.questions; if (q.minutes && !x.t.minutes) x.t.minutes = q.minutes;
  savePlan(x.p);
}
/* yazarken odak kaybolmasın: biri yazıyorsa yeniden çizimi ertele */
function softRender() { if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName) && document.activeElement.value) { Store.deferred = true; return; } const f = document.activeElement; const sel = f?.id ? '#' + f.id : f?.dataset?.day != null ? `.qadd input[data-day="${f.dataset.day}"]` : null; render(); if (sel) $(sel)?.focus(); }
function moveTask(sid, start, id, i) {
  const x = findAt(sid, start, id); if (!x || x.i === i) return;
  x.p.tasks = x.p.tasks.filter(t => t.id !== id); savePlan(x.p);
  addTaskAt(sid, start, i, { ...x.t }); render();
}
function screenBind(el, s, start) {
  const sid = s.id;
  const pin = $('#poolIn', el);
  if (pin) pin.onkeydown = e => { if (e.key === 'Enter' && pin.value.trim()) { e.preventDefault(); addPoolItem(sid, start, pin.value.trim(), false); } };
  for (const inp of $$('.qadd input', el)) inp.onkeydown = e => {
    if (e.key === 'Enter' && inp.value.trim()) {
      e.preventDefault(); const text = inp.value.trim(), i = +inp.dataset.day, t = addTaskAt(sid, start, i, parseFor(sid, text));
      scrFocus = `.qadd input[data-day="${i}"]`; render();
      fixSpell(text).then(fx => { if (fx === text) return; retext(sid, start, t.id, fx); softRender(); });
    } else if (e.key === 'Escape') { inp.value = ''; inp.blur(); }
  };
  if (scrFocus) { $(scrFocus, el)?.focus(); scrFocus = null; }
  /* tıkla-seç-bırak */
  for (const pi of $$('.pi', el)) pi.onclick = e => { if (e.target.closest('[data-a]')) return; scrPick = scrPick === pi.dataset.pi ? null : pi.dataset.pi; $$('.pi', el).forEach(x => x.classList.toggle('sel', x.dataset.pi === scrPick)); el.querySelector('#week').classList.toggle('picking', !!scrPick); };
  for (const col of $$('.day', el)) col.addEventListener('click', e => { if (!scrPick || e.target.closest('input,button,.task')) return; placeItem(sid, start, scrPick, +col.dataset.col); });
  el.querySelector('#week').classList.toggle('picking', !!scrPick);
  /* sürükle-bırak */
  let drag = null;
  const clear = () => $$('.tasks.over', el).forEach(x => x.classList.remove('over'));
  for (const pi of $$('.pi', el)) { pi.ondragstart = e => { drag = { pool: pi.dataset.pi }; try { e.dataTransfer.setData('text/plain', pi.dataset.pi); } catch (x) { } }; pi.ondragend = () => { drag = null; clear(); }; }
  for (const c of $$('.task', el)) { c.ondragstart = e => { drag = { task: c.dataset.t }; c.classList.add('drag'); try { e.dataTransfer.setData('text/plain', c.dataset.t); } catch (x) { } }; c.ondragend = () => { c.classList.remove('drag'); drag = null; clear(); }; }
  for (const col of $$('.day', el)) {
    const tl = col.querySelector('.tasks');
    col.ondragover = e => { if (!drag) return; e.preventDefault(); tl.classList.add('over'); };
    col.ondragleave = e => { if (!col.contains(e.relatedTarget)) tl.classList.remove('over'); };
    col.ondrop = e => { e.preventDefault(); tl.classList.remove('over'); if (!drag) return; const i = +col.dataset.col, d = drag; drag = null; if (d.pool) placeItem(sid, start, d.pool, i); else if (d.task) moveTask(sid, start, d.task, i); };
  }
}
A.scrDelTask = el => {
  const x = findAt(R.id, R.start || today(), el.dataset.id); if (!x) return;
  x.p.tasks = x.p.tasks.filter(t => t.id !== x.t.id); savePlan(x.p, `Görev silindi: ${subjName(x.t.subject)} ${x.t.topic || ''}`); render();
  toast('Görev silindi.', { action: 'Geri al', onAction: () => { const q = getPlan(x.p.studentId, x.p.weekStart); q.tasks.push(x.t); savePlan(q); render(); } });
};
A.scrDelItem = el => {
  const start = R.start || today(), pg = get('prog', progId(R.id, start)); if (!pg) return;
  pg.items = (pg.items || []).filter(x => x.id !== el.dataset.id); pg.left = (pg.left || []).filter(x => x.id !== el.dataset.id); save('prog', pg); render();
};
A.scrAddLeft = () => { const pin = $('#poolIn'); const v = pin?.value.trim(); if (!v) { pin?.focus(); toast('Önce görevi yaz, sonra “Artan olarak ekle”ye bas.'); return; } addPoolItem(R.id, R.start || today(), v, true); };
A.scrRoutine = () => {
  const sid = R.id, start = R.start || today();
  const m = openModal({
    title: 'Rutin ekle', body: `<div class="fg">${fld('Görev', '<input class="in" id="rtTx" placeholder="ör. 30 soru paragraf" autocomplete="off">', 'wf')}
      <div class="f wf"><span class="small ink2" style="font-weight:500">Hangi günler? Eklemek istemediğin günün işaretini kaldır.</span><div class="rtdays">${Array.from({ length: 7 }, (_, i) => { const d = addDays(start, i); return `<label class="rtd"><input type="checkbox" value="${i}" checked><span>${DAYS_S[dayIdx(d)]} <small>${parseD(d).getDate()}</small></span></label>`; }).join('')}</div></div></div>`,
    foot: `<button class="btn g" data-close>Vazgeç</button><button class="btn p" id="rtOk">Günlere ekle</button>`,
    onMount: box => {
      const tx = box.querySelector('#rtTx'), ok = box.querySelector('#rtOk'); setTimeout(() => tx.focus(), 50);
      const run = async () => {
        const text = tx.value.trim(), days = $$('.rtdays input:checked', box).map(x => +x.value);
        if (!text) { tx.focus(); return; } if (!days.length) { toast('En az bir gün seç.'); return; }
        ok.disabled = true; ok.textContent = 'Ekleniyor…';
        const fx = await fixSpell(text);
        for (const i of days) { const t = parseFor(sid, fx); t.routine = true; addTaskAt(sid, start, i, t); }
        closeModal(m); render(); toast(`“${fx}” ${days.length} güne eklendi.`);
      };
      ok.onclick = run; tx.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); run(); } };
    }
  });
};
A.scrExit = async () => {
  if (!(await confirmBox({ title: 'Görüşme ekranından çık', text: 'Çıkınca menü, finans ve diğer öğrenciler yeniden görünür. Ekran paylaşımını kapattıysan devam et.', ok: 'Çık' }))) return;
  scrPick = null; go('#panel');
};
/* ===== Takip: yanlış defteri, günlük kronometre, konu bitirme matrisi ===== */
const TK_DERSLER = ['TYT Matematik', 'AYT Matematik', 'Geometri', 'Fizik (TYT-AYT)', 'Kimya (TYT-AYT)', 'Biyoloji (TYT-AYT)', 'Paragraf & Dil Bilgisi', 'Sosyal Bilimler'];
const TK_MATRIX = [["TYT Matematik", "TYT", "Temel Kavramlar & Sayı Basamakları"], ["TYT Matematik", "TYT", "Bölme, Bölünebilme, EBOB-EKOK & Rasyonel"], ["TYT Matematik", "TYT", "Mutlak Değer, Basit Eşitsizlikler & Üslü-Köklü"], ["TYT Matematik", "TYT", "Problemler (Sayı, Kesir, Yaş, Yüzde, Hız)"], ["TYT Matematik", "TYT", "Fonksiyonlar, Polinomlar & 2. Derece Denk."], ["TYT Matematik", "TYT", "Permütasyon, Kombinasyon, Binom, Olasılık"], ["AYT Matematik", "AYT", "Trigonometri (Birim Çember - Denklemler)"], ["AYT Matematik", "AYT", "Logaritma ve Diziler"], ["AYT Matematik", "AYT", "Limit ve Süreklilik"], ["AYT Matematik", "AYT", "Türev ve Uygulamaları"], ["AYT Matematik", "AYT", "İntegral ve Alan Hesabı"], ["Geometri", "TYT-AYT", "Üçgenler (Açı, Benzerlik, Alan)"], ["Geometri", "TYT-AYT", "Çokgenler ve Dörtgenler"], ["Geometri", "TYT-AYT", "Çember, Daire ve Katı Cisimler"], ["Geometri", "AYT", "Analitik Geometri & Çember Analitiği"], ["Fizik (TYT-AYT)", "TYT", "Optik ve Dalgalar"], ["Fizik (TYT-AYT)", "AYT", "Kuvvet, Hareket, Tork, Denge, İş-Enerji"], ["Fizik (TYT-AYT)", "AYT", "Elektrik ve Manyetizma"], ["Fizik (TYT-AYT)", "AYT", "Çembersel Hareket, Basit Harmonik & Modern Fizik"], ["Kimya (TYT-AYT)", "TYT", "Mol Kavramı ve Kimyasal Hesaplamalar"], ["Kimya (TYT-AYT)", "AYT", "Modern Atom, Gazlar ve Sıvı Çözeltiler"], ["Kimya (TYT-AYT)", "AYT", "Kimyasal Denge, Asit-Baz ve Elektrokimya"], ["Kimya (TYT-AYT)", "AYT", "Organik Kimya"], ["Biyoloji (TYT-AYT)", "TYT", "Hücre Bölünmeleri ve Kalıtım"], ["Biyoloji (TYT-AYT)", "AYT", "İnsan Fizyolojisi (Sistemler)"], ["Biyoloji (TYT-AYT)", "AYT", "Genden Proteine, Fotosentez & Hücresel Solunum"], ["Biyoloji (TYT-AYT)", "AYT", "Bitki Biyolojisi ve Ekoloji"], ["Paragraf & Dil Bilgisi", "TYT", "Ses, Yazım, Noktalama & Sözcük Türleri"], ["Paragraf & Dil Bilgisi", "TYT", "Cümlenin Ögeleri, Fiilimsiler & Anlatım Bozukluğu"], ["Sosyal Bilimler", "TYT", "Tarih - İlk/Orta Çağ, Osmanlı & İnkılap Tarihi"], ["Sosyal Bilimler", "TYT", "Coğrafya - Harita, İklim, Nüfus & Doğal Afetler"], ["Sosyal Bilimler", "TYT", "Felsefe & Din Kültürü Temel Kavramlar"]];
const TK_MST = ['Başlanmadı', 'Devam Ediyor', 'Bitti'];
const TK_HATA = ['Bilgi Eksikliği', 'Dikkat Hatası', 'İşlem Hatası', 'Yorum / Süre', 'Kavram Yanılgısı', 'Görememe'];
const TK_TEKRAR = ['Bekliyor', '1. Tekrar Yapıldı', 'Tam Öğrenildi'];
const TK_ONEM = ['Kritik', 'Yüksek', 'Orta'];
const TK_ZORLUK = ['Temel', 'Temel - Orta', 'Orta', 'Orta - Zor', 'Zor (ÖSYM)', 'İleri Seviye'];
const zvTone = { 'Bekliyor': 'peach', '1. Tekrar Yapıldı': 'blue', 'Tam Öğrenildi': 'sage', 'Kritik': 'rose', 'Yüksek': 'peach', 'Orta': 'gray', 'Bitti': 'sage', 'Devam Ediyor': 'blue', 'Başlanmadı': 'gray' };
const zvChip = v => v ? chip(v, zvTone[v] || 'gray') : '';
const zvSel = (name, list, cur, empty) => `<select class="in" name="${name}">${empty != null ? opt('', empty, cur || '') : ''}${list.map(x => opt(x, x, cur)).join('')}</select>`;
const addMonth = (d, n = 1) => { const x = parseD(d); x.setMonth(x.getMonth() + n); return iso(x); };
const matrixPct = s => { const zm = s.zm || {}; return sum(TK_MATRIX, (_, i) => sum(zm[i] || [], v => v === 'Bitti' ? 1 : v === 'Devam Ediyor' ? 0.5 : 0) / 3) / TK_MATRIX.length; };

/* --- Yanlış soru defteri --- */
let wrongF = 'open';
TAB_FN.yanlis = s => {
  const all = byStudent('wrong', s.id).sort((a, b) => (a.date || '') < (b.date || '') ? 1 : -1);
  const due = w => w.status !== 'Tam Öğrenildi' && ((w.status === 'Bekliyor' && w.r1 && w.r1 <= today()) || (w.status === '1. Tekrar Yapıldı' && w.r2 && w.r2 <= today()));
  const list = wrongF === 'open' ? all.filter(w => w.status !== 'Tam Öğrenildi') : wrongF === 'due' ? all.filter(due) : all;
  const cnt = v => all.filter(w => w.status === v).length;
  return {
    html: `<div class="acts" style="margin-bottom:14px"><button class="btn p" data-a="newWrong" data-id="${s.id}">${ic('plus')}Yanlış soru ekle</button>
      <div class="seg">${[['open', 'Açık'], ['due', 'Tekrarı gelen'], ['all', 'Tümü']].map(([k, n]) => `<button class="${wrongF === k ? 'on' : ''}" data-a="wrongFilter" data-v="${k}">${n}</button>`).join('')}</div>
      <span class="muted small" style="margin-left:auto">${all.length} soru · ${cnt('Bekliyor')} bekliyor · ${cnt('1. Tekrar Yapıldı')} 1. tekrar · ${cnt('Tam Öğrenildi')} öğrenildi · ${all.filter(w => w.prio === 'Kritik').length} kritik</span></div>
    ${list.length ? `<div class="panel"><table class="t stack"><thead><tr><th>Tarih</th><th>Ders / Konu</th><th>Kaynak & soru</th><th>Hata nedeni</th><th>Çözüm püf noktası</th><th>Tekrar</th><th>Durum</th><th>Önem</th></tr></thead><tbody>
      ${list.map(w => `<tr class="click" data-a="editWrong" data-id="${w.id}"><td class="nowrap">${fDs(w.date)}</td><td><div class="ttl">${esc(w.ders || '')}</div><div class="sub">${esc(w.topic || '')}</div></td><td class="sub">${esc(w.src || '')}</td><td>${esc(w.reason || '')}</td><td class="sub" style="max-width:280px">${esc(w.tip || '')}</td>
        <td class="nowrap small">${w.r1 ? fDs(w.r1) : '–'} / ${w.r2 ? fDs(w.r2) : '–'}${due(w) ? ' ' + chip('Bugün', 'rose') : ''}</td><td>${zvChip(w.status || 'Bekliyor')}</td><td>${zvChip(w.prio)}</td></tr>`).join('')}</tbody></table></div>`
      : `<div class="empty">${all.length ? 'Bu filtreye uyan soru yok.' : 'Henüz yanlış soru eklenmedi. Denemelerde ve soru bankalarında yanlış yapılan, tekrar edilmesi gereken soruları buraya kaydedin; 1 hafta ve 1 ay sonra tekrar tarihleri kendiliğinden atanır.'}</div>`}`
  };
};
A.wrongFilter = el => { wrongF = el.dataset.v; render(); };
function wrongForm(w) {
  const dersOpts = [...TK_DERSLER];
  openModal({
    title: w.id ? 'Yanlış soruyu düzenle' : 'Yanlış soru ekle', body: `<form data-submit="saveWrong" id="wrF" data-id="${w.id || ''}" data-sid="${w.studentId}"><div class="fg">
      ${fld('Tarih', inp('date', w.date || today(), 'type="date" required'))}${fld('Ders', zvSel('ders', dersOpts, w.ders, 'Seçin'))}${fld('Konu / kazanım', inp('topic', w.topic, 'placeholder="örn. Hız problemleri"'), 'w2')}
      ${fld('Deneme / kaynak & soru no', inp('src', w.src, 'placeholder="örn. Özdebir TG - Mat 24. soru"'), 'w2')}${fld('Hata nedeni', zvSel('reason', TK_HATA, w.reason, 'Seçin'))}${fld('Önem', zvSel('prio', TK_ONEM, w.prio || 'Orta'))}
      ${fld('Sorunun özeti & çözüm püf noktası', `<textarea class="in" name="tip" rows="3">${esc(w.tip || '')}</textarea>`, 'wf')}
      ${fld('1. tekrar tarihi', inp('r1', w.r1 || '', 'type="date"'))}${fld('2. tekrar tarihi', inp('r2', w.r2 || '', 'type="date"'))}${fld('Tekrar durumu', zvSel('status', TK_TEKRAR, w.status || 'Bekliyor'))}</div>
      <p class="hint">Tekrar tarihleri boş bırakılırsa 1 hafta ve 1 ay sonrası atanır. İki tekrar yapılmadan “Tam Öğrenildi” işaretlemeyin.</p></form>`,
    foot: `${w.id ? `<button class="btn d g left" data-a="delWrong" data-id="${w.id}">Sil</button>` : ''}<button class="btn g" data-close>Vazgeç</button><button class="btn p" form="wrF">Kaydet</button>`
  });
}
A.newWrong = el => wrongForm({ studentId: el.dataset.id });
A.editWrong = el => wrongForm(get('wrong', el.dataset.id));
A.saveWrong = f => {
  const d = formData(f); if (!d.date) return;
  save('wrong', { ...(get('wrong', f.dataset.id) || {}), ...d, r1: d.r1 || addDays(d.date, 7), r2: d.r2 || addMonth(d.date), studentId: f.dataset.sid, id: f.dataset.id || undefined });
  closeModal(); render(); toast('Yanlış soru kaydedildi.');
};
A.delWrong = el => { softDelete('wrong', el.dataset.id); closeModal(); render(); toast('Silindi.', { action: 'Geri al', onAction: () => { restore('wrong', el.dataset.id); render(); } }); };

/* --- Günlük kronometre --- */
let chronoWs = null;
const chronoId = (sid, d) => `${sid}-${d.replace(/-/g, '')}`;
const CH_COLS = [['wake', 'Uyanış', 'time'], ['qMat', 'Mat & Geo', 'n'], ['qFen', 'Fiz-Kim-Biyo', 'n'], ['qTr', 'Türkçe / Paragraf', 'n'], ['qSos', 'Sosyal', 'n'], ['qDen', 'Deneme / Tekrar', 'n'], ['hTarget', 'Hedef süre (sa)', 'd'], ['hReal', 'Kronometre (sa)', 'd'], ['focus', 'Odak (1-10)', 'd'], ['note', 'Günün özeti & koç yorumu', 't']];
const chronoTotal = c => ['qMat', 'qFen', 'qTr', 'qSos', 'qDen'].reduce((a, k) => a + (num(c?.[k]) || 0), 0);
TAB_FN.gunluk = s => {
  const ws = chronoWs || weekStart();
  const days = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
  const rows = days.map(d => get('chrono', chronoId(s.id, d)) || {});
  const tot = k => rows.reduce((a, c) => a + (num(c[k]) || 0), 0);
  const foc = rows.map(c => num(c.focus)).filter(v => v > 0);
  return {
    html: `<div class="acts" style="margin-bottom:14px"><div class="seg"><button data-a="chronoWeek" data-v="-7" aria-label="Önceki hafta">${ic('left')}</button><button data-a="chronoWeek" data-v="0">${fWeek(ws)}</button><button data-a="chronoWeek" data-v="7" aria-label="Sonraki hafta">${ic('right')}</button></div>
      <span class="hint" style="margin:0">Hücrelere yazın, kendiliğinden kaydedilir. Soru sütunları o gün çözülen soru sayısıdır.</span></div>
    <div class="panel scroll"><table class="t chrono" id="chT"><thead><tr><th>Gün</th>${CH_COLS.map(([, n]) => `<th>${n}</th>`).join('')}<th class="n">Toplam soru</th></tr></thead><tbody>
    ${days.map((d, i) => { const c = rows[i]; return `<tr data-d="${d}" class="${d === today() ? 'today' : ''}"><td class="nowrap"><b style="font-weight:500">${DAYS[dayIdx(d)]}</b><div class="sub">${fDs(d)}</div></td>${CH_COLS.map(([k, , t]) => `<td><input class="in" data-k="${k}" ${t === 'time' ? 'type="time"' : t === 't' ? 'type="text"' : `inputmode="decimal"`} value="${esc(c[k] ?? '')}" aria-label="${esc(k)}"></td>`).join('')}<td class="n"><b class="num" data-tot>${chronoTotal(c) || ''}</b></td></tr>`; }).join('')}
    </tbody><tfoot><tr><td><b>Haftalık toplam</b></td><td></td>${['qMat', 'qFen', 'qTr', 'qSos', 'qDen', 'hTarget', 'hReal'].map(k => `<td class="n num">${fmtN(tot(k), 1)}</td>`).join('')}<td class="n num">${foc.length ? fmtN(sum(foc) / foc.length, 1) : '–'}</td><td></td><td class="n num"><b>${rows.reduce((a, c) => a + chronoTotal(c), 0)}</b></td></tr></tfoot></table></div>`,
    after: el => {
      const tb = el.querySelector('#chT'); let tm = {};
      tb.oninput = e => {
        const inpEl = e.target.closest('input[data-k]'); if (!inpEl) return; const tr = inpEl.closest('tr'), d = tr.dataset.d, k = inpEl.dataset.k;
        clearTimeout(tm[d]); tm[d] = setTimeout(() => {
          const id = chronoId(s.id, d), cur = get('chrono', id) || { id, studentId: s.id, date: d };
          const v = inpEl.value.trim(); const next = { ...cur, [k]: v };
          save('chrono', next); const t = tr.querySelector('[data-tot]'); if (t) t.textContent = chronoTotal(next) || '';
        }, 500);
      };
    }
  };
};
A.chronoWeek = el => { const v = +el.dataset.v; chronoWs = v ? addDays(chronoWs || weekStart(), v) : weekStart(); render(); };

/* --- Konu bitirme matrisi (Hedefler & Konular sekmesinde) --- */
function matrixHTML(s) {
  const zm = s.zm || {}; let lastD = '';
  return `<section class="sec"><header><h2>Konu & kaynak bitirme matrisi</h2><span class="muted small">Müfredat hakimiyeti: <b>${fmtPct(matrixPct(s))}</b></span></header>
    <p class="hint" style="margin-top:0">Her konunun video ders / konu özeti, 1. ve 2. soru bankası durumunu işaretleyin.</p>
    <div class="panel scroll"><table class="t mtx"><thead><tr><th>Ders</th><th>Konu</th><th>Video / konu özeti</th><th>1. soru bankası</th><th>2. soru bankası</th><th class="n">Hakimiyet</th></tr></thead><tbody>
    ${TK_MATRIX.map(([d, lv, t], i) => { const v = zm[i] || []; const p = sum(v, x => x === 'Bitti' ? 1 : x === 'Devam Ediyor' ? 0.5 : 0) / 3; const show = d !== lastD; lastD = d;
      return `<tr${show ? ' class="grp"' : ''}><td class="small">${show ? esc(d) : ''}</td><td><div class="ttl">${esc(t)}</div><div class="sub">${esc(lv)}</div></td>${[0, 1, 2].map(j => `<td><div class="mst">${TK_MST.map((x, q) => `<button class="${(v[j] || 'Başlanmadı') === x ? 'on c-' + ['gray', 'blue', 'sage'][q] : ''}" data-a="setMatrix" data-id="${s.id}" data-i="${i}" data-j="${j}" data-v="${x}" title="${x}">${['–', 'Devam', 'Bitti'][q]}</button>`).join('')}</div></td>`).join('')}<td class="n num">${fmtPct(p)}</td></tr>`; }).join('')}
    </tbody></table></div></section>`;
}
A.setMatrix = el => {
  const s = get('student', el.dataset.id), i = el.dataset.i, j = +el.dataset.j; const zm = { ...(s.zm || {}) };
  const row = [...(zm[i] || ['Başlanmadı', 'Başlanmadı', 'Başlanmadı'])]; row[j] = el.dataset.v; zm[i] = row;
  const y = window.scrollY; save('student', { ...s, zm }); render(); window.scrollTo(0, y);
};
})();
