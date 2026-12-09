// shops.js — รายชื่อร้านและข้อมูลตั้งต้นของแต่ละร้าน (ร้านในโรงเรียน)
// ตอนนี้มีร้านเดียว: ก๋วยเตี๋ยว แบบนักเรียนสแกน QR สั่งเอง (จดเพื่อทำ) — เปลี่ยนจากร้านข้าวขาหมูเมื่อ 2026-12-09
// (ข้อมูลเก่าของร้านข้าวขาหมูยังอยู่ที่ shops/khaomoo ใน Firestore ไม่ได้ลบ)
// เพิ่มร้านใหม่: เพิ่ม 1 รายการใน SHOPS แล้วเพิ่มเมนูตั้งต้นใน seedFor()
// ข้อมูลจริงของแต่ละร้านอยู่ที่ shops/{id} ใน Firestore (ตั้งค่า + เมนู + ออเดอร์ + ยอดรายวัน แยกกันทั้งหมด)
//
// แบบของร้าน (settings.mode)
//   'record'  = จดเฉยๆ   : กดเมนูแล้วกด "เงินสด"/"โอน" บันทึกเป็นยอดขายทันที ไม่มีคิว
//   'kitchen' = จดเพื่อทำ : มีคิวรอทำ แตะเสร็จทีละรายการ และเปิดให้นักเรียนสแกนสั่งเองได้
//   เลือกแบบ 'kitchen' ได้เฉพาะร้านที่ตั้ง kitchenOk: true (ตอนนี้: ก๋วยเตี๋ยว) ร้านอื่นเป็นแบบจดเฉยๆ ตลอด

export const SHOPS = [
  // รหัส 'kuayteow' เป็นรหัสใหม่ (ไม่ใช้ 'noodle' เพราะใน Firestore ยังมีเมนูชุดเก่าของร้านก๋วยเตี๋ยวเดิมค้างอยู่)
  { id: 'kuayteow', name: 'ก๋วยเตี๋ยว', short: 'ก๋วยเตี๋ยว', mark: 'ก', color: '#B42318', note: 'นักเรียนสแกนสั่ง', kitchenOk: true },
];

export function shopById(id) {
  return SHOPS.find((s) => s.id === id) || null;
}

const clone = (x) => JSON.parse(JSON.stringify(x));

// ---------- ร้านก๋วยเตี๋ยว ----------
// เมนูและราคาตามป้ายหน้าร้าน (รูปถ่าย 2026-12-09)
//   ป้ายเขียว: ธรรมดา 45 พิเศษ 55 · เกาเหลา 50 · มาม่าซอง +5 · เพิ่มหมูกรอบ +15 · ไข่ต้ม +10 · ไก่ทอด +20 · แคบหมู 10
//   (น่องไก่ ราคาบนป้ายถูกบัง ยังไม่ได้ใส่ — แม่ค้าเพิ่มเองได้ในหน้าตั้งค่า → เมนู)

const NOODLES = ['เล็ก', 'ใหญ่', 'หมี่', 'บะหมี่']; // ชื่อสั้นแบบที่ร้านเรียก ("เล็กน้ำใส") ปุ่มจะได้ไม่ล้นแถว
const BAMEE = NOODLES.indexOf('บะหมี่');
const noodleGroup = (def = 0) => ({
  name: 'เส้น', key: true, multi: false, def,
  choices: [...NOODLES.map((name) => ({ name, price: 0 })), { name: 'มาม่า', price: 5 }, { name: 'เกาเหลา', price: 5 }],
});
const SOUP = { name: 'น้ำ/แห้ง', multi: false, def: 0, choices: [{ name: 'น้ำ', price: 0 }, { name: 'แห้ง', price: 0 }] };
const SIZE = { name: 'ขนาด', multi: false, def: 0, choices: [{ name: 'ธรรมดา', price: 0 }, { name: 'พิเศษ', price: 10 }] };
const EXTRAS = { name: 'เพิ่ม', multi: true, def: 0, choices: [
  { name: 'หมูกรอบ', price: 15 }, { name: 'ไข่ต้ม', price: 10 }, { name: 'ไก่ทอด', price: 20 }, { name: 'แคบหมู', price: 10 },
] };

/** ชุดตัวเลือก: noodle = เลือกเส้นได้ (ค่าเริ่มต้นเส้นเล็ก), bamee = เลือกเส้นได้ (ค่าเริ่มต้นบะหมี่), plain = เส้นตายตัว มีแค่ขนาด + ของเพิ่ม */
const OPTS = {
  noodle: () => clone([noodleGroup(0), SOUP, SIZE, EXTRAS]),
  bamee: () => clone([noodleGroup(BAMEE), SOUP, SIZE, EXTRAS]),
  plain: () => clone([SIZE, EXTRAS]),
  none: () => [],
};

const NOODLE_MENU = [
  { id: 'n01', name: 'น้ำใส', price: 45, color: 'yellow', opts: 'noodle' },
  { id: 'n02', name: 'น้ำตก', price: 45, color: 'brown', opts: 'noodle' },
  { id: 'n03', name: 'ต้มยำ', price: 45, color: 'orange', opts: 'noodle' },
  { id: 'n04', name: 'เย็นตาโฟ', price: 45, color: 'pink', opts: 'noodle' },
  { id: 'n05', name: 'หมูตุ๋น', price: 45, color: 'slate', opts: 'noodle' },
  { id: 'n06', name: 'ไก่ตุ๋น', price: 55, color: 'green', opts: 'noodle' },
  { id: 'n07', name: 'รวมหมู', price: 55, color: 'purple', opts: 'noodle' },
  { id: 'n08', name: 'บะหมี่เกี๊ยว หมูแดง', price: 45, color: 'red', opts: 'bamee' },
  { id: 'n09', name: 'หมูแดง หมูกรอบ', price: 55, color: 'blue', opts: 'bamee' },
  { id: 'n10', name: 'หมูกรอบ', price: 55, color: 'orange', opts: 'bamee' },
  { id: 'n11', name: 'บะหมี่ขาหมู', price: 50, color: 'brown', opts: 'bamee' },
  { id: 'n12', name: 'บะหมี่ไก่ย่าง', price: 55, color: 'green', opts: 'bamee' },
  { id: 'n13', name: 'บะหมี่แห้ง เทริยากิ', price: 45, color: 'yellow', opts: 'plain' },
  { id: 'n14', name: 'ไวไว ต้มโคล้ง', price: 50, color: 'red', opts: 'plain' },
  { id: 'n15', name: 'ข้าวต้ม เกาเหลา', price: 45, color: 'cyan', opts: 'plain' },
  { id: 'n16', name: 'เกาเหลา ผักกาดดอง', price: 55, color: 'purple', opts: 'plain' },
  { id: 'n17', name: 'แคบหมู', price: 10, color: 'slate', opts: 'none', category: 'ของทานเล่น' },
].map(({ opts, ...m }, i) => ({ category: 'ก๋วยเตี๋ยว', desc: '', ...m, options: OPTS[opts](), active: true, sortOrder: (i + 1) * 10 }));

/** สีเดิมของเมนูตั้งต้นร้านข้าวขาหมู (ก่อน 2026-11-16) — ใช้ย้ายสีเมนูที่ยังไม่เคยถูกแก้ไปเป็นชุดสีใหม่ครั้งเดียว (ร้านใหม่ไม่มีผล) */
export const LEGACY_SEED_COLORS = { k01: 'brown', k02: 'red', k03: 'amber', k04: 'tomato', k05: 'gold', k06: 'coffee' };
export const PALETTE_V = 2;

/** ชุดตัวเลือกมาตรฐานที่ใช้ในหน้าแก้เมนู (อันแรก = ค่าเริ่มต้นของเมนูใหม่) */
export const OPTION_PRESETS = [
  { id: 'noodle', label: 'ชุดก๋วยเตี๋ยว (เส้น/น้ำ/พิเศษ/ของเพิ่ม)', groups: OPTS.noodle() },
  { id: 'plain', label: 'ชุดพิเศษ + ของเพิ่ม', groups: OPTS.plain() },
];
export function presetGroups(id) {
  return clone(OPTION_PRESETS.find((p) => p.id === id)?.groups || []);
}

/** ตั้งค่าและเมนูตั้งต้นของร้าน (ใช้ตอนเปิดร้านครั้งแรก) */
export function seedFor(id) {
  const s = shopById(id);
  const base = {
    name: s?.name || 'ร้านของฉัน',
    short: s?.short || 'ร้าน',
    mark: s?.mark || 'ร',
    color: s?.color || '#1D5BD8',
    overdueMin: 10,
    promptpay: '',       // ไม่ใส่ = ให้นักเรียนสแกน QR พร้อมเพย์ที่ป้ายหน้าร้าน
    promptpayName: '',
    queue: 0,
  };
  if (id === 'kuayteow') {
    return {
      settings: {
        ...base, mode: 'kitchen', takeaway: false, qrOrdering: true, qrOpen: true, paletteV: PALETTE_V,
        quickNotes: ['ไม่ผัก', 'ไม่งอก', 'ไม่ชูรส', 'ไม่พริก', 'ไม่ถั่ว', 'ไม่เอาเลือด'],
      },
      menu: clone(NOODLE_MENU),
    };
  }
  // ร้านที่ไม่รู้จัก: เปิดเป็นร้านจดเฉยๆ เมนูว่าง
  return { settings: { ...base, mode: 'record', takeaway: false, qrOrdering: false, qrOpen: false, paletteV: PALETTE_V, quickNotes: [] }, menu: [] };
}
