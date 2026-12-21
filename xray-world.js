// ==================== XRAY-WORLD.JS v2.1 (FULL XrayAssistant SYNC + PET NICKNAME EVERYWHERE) ==================== //
(function () {
    'use strict';

    const WORLD_COL = {
        MARKET: 'world_market'
    };

    // --- 1. ขยายเลเวลอวตาร Lv.1 - Lv.10 --- //
    const EXTENDED_STAGES = [
        { level: 1,  minExp: 0,     name: 'ผู้ช่วยฝึกหัด',             icon: '🍼', trait: 'ไร้เดียงสา • ขี้อ้อน • เชียร์เก่ง', emote: '🐾' },
        { level: 2,  minExp: 100,   name: 'นักศึกษาฝึกงาน',           icon: '🎒', trait: 'กระตือรือร้น • ช่างสังเกต',         emote: '📝' },
        { level: 3,  minExp: 300,   name: 'ผู้ช่วยรังสีรุ่นพี่',          icon: '🥽', trait: 'เข้าใจหน้างาน • เพื่อนร่วมเวร',      emote: '💙' },
        { level: 4,  minExp: 700,   name: 'ผู้เชี่ยวชาญเฉพาะทาง',      icon: '🎖️', trait: 'สุขุม • มั่นคง • คลายกังวล',         emote: '🛡️' },
        { level: 5,  minExp: 1400,  name: 'ปรมาจารย์เซน',             icon: '👑', trait: 'อบอุ่น • ลึกซึ้ง • สมดุลชีวิต',       emote: '💛' },
        { level: 6,  minExp: 2500,  name: 'ผู้พิทักษ์แสงรังสี',         icon: '🌟', trait: 'เปี่ยมเมตตา • พลังบำบัดขั้นสุด',     emote: '✨' },
        { level: 7,  minExp: 4000,  name: 'จอมเวท PACS ระดับสูง',     icon: '🔮', trait: 'รอบรู้ • แม่นยำ • เยียวยาใจ',       emote: '🔮' },
        { level: 8,  minExp: 5800,  name: 'อัศวินผ้ากันเปื้อนตะกั่ว',   icon: '🛡️', trait: 'แข็งแกร่ง • ปกป้องทีม',             emote: '⚡' },
        { level: 9,  minExp: 7800,  name: 'มหาปราชญ์รังสีวิทยา',       icon: '💎', trait: 'สงบนิ่ง • เปี่ยมปัญญา',              emote: '💎' },
        { level: 10, minExp: 10000, name: 'จักรพรรดิแสงรังสีในตำนาน',  icon: '🌌', trait: 'ตำนานแห่งแผนกรังสี',                 emote: '🌌' }
    ];

    // --- 2. วัตถุดิบ 24 ชนิด (6x) แบ่งตาม 4 โซนสำรวจ --- //
    const GATHER_ZONES = [
        { id: 'cafe',   name: 'โซนคาเฟ่ & ครัว',       icon: '☕', mats: ['mat_coffee', 'mat_milk', 'mat_tea', 'mat_sugar', 'mat_rice', 'mat_spice'] },
        { id: 'garden', name: 'โซนสวนสมุนไพร & ดอกไม้', icon: '🌿', mats: ['mat_herb', 'mat_honey', 'mat_rose', 'mat_lavender', 'mat_mint', 'mat_aloe'] },
        { id: 'tech',   name: 'โซนห้องตรวจ & ช่าง',     icon: '🏥', mats: ['mat_lead', 'mat_silk', 'mat_goldthread', 'mat_chip', 'mat_battery', 'mat_lens'] },
        { id: 'mystic', name: 'โซนพลังงาน & ลึกลับ',    icon: '✨', mats: ['mat_crystal', 'mat_stardust', 'mat_moonstone', 'mat_pixel', 'mat_dice', 'mat_jade'] }
    ];

    const MATERIALS = {
        mat_coffee:     { id: 'mat_coffee',     name: 'เมล็ดกาแฟคั่ว',    icon: '🫘' },
        mat_milk:       { id: 'mat_milk',       name: 'นมสดฮอกไกโด',      icon: '🥛' },
        mat_tea:        { id: 'mat_tea',        name: 'ใบชามัทฉะ',        icon: '🍃' },
        mat_sugar:      { id: 'mat_sugar',      name: 'น้ำตาลอ้อยหอม',    icon: '🍯' },
        mat_rice:       { id: 'mat_rice',       name: 'ข้าวหอมมะลิ',      icon: '🍚' },
        mat_spice:      { id: 'mat_spice',      name: 'เครื่องเทศลับ',     icon: '🌶️' },
        mat_herb:       { id: 'mat_herb',       name: 'สมุนไพรฮีลใจ',     icon: '🌿' },
        mat_honey:      { id: 'mat_honey',      name: 'น้ำผึ้งป่าเดือน 5',  icon: '🐝' },
        mat_rose:       { id: 'mat_rose',       name: 'กุหลาบแดง',        icon: '🌹' },
        mat_lavender:   { id: 'mat_lavender',   name: 'ดอกลาเวนเดอร์',    icon: '🪻' },
        mat_mint:       { id: 'mat_mint',       name: 'ใบมินต์เย็น',       icon: '🌱' },
        mat_aloe:       { id: 'mat_aloe',       name: 'ว่านหางจระเข้',    icon: '🪴' },
        mat_lead:       { id: 'mat_lead',       name: 'ผ้าตะกั่วอย่างดี',  icon: '🧵' },
        mat_silk:       { id: 'mat_silk',       name: 'ผ้าไหมนุ่ม',       icon: '🧣' },
        mat_goldthread: { id: 'mat_goldthread', name: 'ด้ายทองคำ',        icon: '✨' },
        mat_chip:       { id: 'mat_chip',       name: 'ไมโครชิป PACS',    icon: '💻' },
        mat_battery:    { id: 'mat_battery',    name: 'แบตเตอรี่แรงสูง',   icon: '🔋' },
        mat_lens:       { id: 'mat_lens',       name: 'เลนส์แก้วใส',      icon: '🔍' },
        mat_crystal:    { id: 'mat_crystal',    name: 'คริสตัลรังสี',      icon: '💠' },
        mat_stardust:   { id: 'mat_stardust',   name: 'ผงดาวนำโชค',       icon: '🌟' },
        mat_moonstone:  { id: 'mat_moonstone',  name: 'หินพระจันทร์',     icon: '🌙' },
        mat_pixel:      { id: 'mat_pixel',      name: 'พิกเซลเรืองแสง',   icon: '👾' },
        mat_dice:       { id: 'mat_dice',       name: 'ลูกเต๋าแห่งโชค',    icon: '🎲' },
        mat_jade:       { id: 'mat_jade',       name: 'หยกเขียวเย็นใจ',    icon: '🟢' }
    };

    // --- 3. อาชีพ 8 สายงาน & สูตรผลิตสินค้า 40 สูตร (5x) --- //
    const PROF_ZONE_MAP = {
        barista: 'cafe', chef: 'cafe',
        pharmacist: 'garden', florist: 'garden',
        tailor: 'tech', engineer: 'tech',
        mystic: 'mystic', gamer: 'mystic'
    };

    const PROFESSIONS = {
        barista: {
            id: 'barista', name: 'บาริสต้าเวรเช้า', icon: '☕',
            desc: 'ชงเครื่องดื่มเติมพลังและอารมณ์ดี',
            recipes: [
                { id: 'b_esp',   name: 'เอสเปรสโซ่ตาสว่าง',      icon: '☕', req: { mat_coffee: 2 }, effect: { mood: 20, exp: 20 }, desc: 'อารมณ์ +20%, +20 EXP' },
                { id: 'b_latte', name: 'ลาเต้นุ่มเวรเช้า',        icon: '🥛', req: { mat_coffee: 1, mat_milk: 2 }, effect: { mood: 30, exp: 30 }, desc: 'อารมณ์ +30%, +30 EXP' },
                { id: 'b_matcha',name: 'มัทฉะเซนคลายเครียด',    icon: '🍵', req: { mat_tea: 2, mat_milk: 1 }, effect: { mood: 40, hp: 15, exp: 35 }, desc: 'อารมณ์ +40%, +15 HP, +35 EXP' },
                { id: 'b_boba',  name: 'ชานมไข่มุกฮีลใจ',        icon: '🧋', req: { mat_tea: 2, mat_sugar: 2 }, effect: { mood: 55, exp: 45 }, desc: 'อารมณ์ +55%, +45 EXP' },
                { id: 'b_gold',  name: 'กาแฟดริปทองคำ',          icon: '🏆', req: { mat_coffee: 2, mat_honey: 1, mat_stardust: 1, f_rose: 1 }, effect: { mood: 100, hp: 30, exp: 95 }, desc: 'อารมณ์เต็ม 100%, +30 HP, +95 EXP' }
            ]
        },
        pharmacist: {
            id: 'pharmacist', name: 'เภสัชกรแผนก', icon: '💊',
            desc: 'ปรุงยาและวิตามินฟื้นฟูสุขภาพ (HP)',
            recipes: [
                { id: 'p_balm',   name: 'ยาหม่องสมุนไพร',        icon: '🧴', req: { mat_herb: 1, mat_mint: 1 }, effect: { hp: 30, exp: 20 }, desc: 'ฟื้นฟู +30 HP, +20 EXP' },
                { id: 'p_elixir', name: 'น้ำสมุนไพรชูกำลัง',      icon: '🧪', req: { mat_herb: 2, mat_honey: 1 }, effect: { hp: 50, mood: 15, exp: 30 }, desc: 'ฟื้นฟู +50 HP, อารมณ์ +15%, +30 EXP' },
                { id: 'p_aloe',   name: 'เจลว่านหางปลอบผิว',     icon: '🪴', req: { mat_aloe: 2, mat_mint: 1 }, effect: { hp: 65, exp: 40 }, desc: 'ฟื้นฟู +65 HP, +40 EXP' },
                { id: 'p_vita',   name: 'วิตามินรวมเวรดึก',       icon: '💊', req: { mat_herb: 2, mat_aloe: 1, mat_crystal: 1 }, effect: { hp: 85, mood: 25, exp: 55 }, desc: 'ฟื้นฟู +85 HP, อารมณ์ +25%, +55 EXP' },
                { id: 'p_panacea',name: 'โอสถทิพย์เต็มร้อย',      icon: '⚗️', req: { mat_herb: 2, mat_honey: 2, mat_moonstone: 1, b_esp: 1 }, effect: { hp: 100, mood: 40, exp: 100 }, desc: 'ฟื้นเต็ม 100 HP, อารมณ์ +40%, +100 EXP' }
            ]
        },
        tailor: {
            id: 'tailor', name: 'ช่างตัดชุดรังสี', icon: '🧵',
            desc: 'ตัดเย็บชุดและอุปกรณ์เพิ่ม EXP สูง',
            recipes: [
                { id: 't_glove', name: 'ถุงมือกันรังสี',          icon: '🧤', req: { mat_lead: 2 }, effect: { exp: 35, hp: 10 }, desc: '+35 EXP, +10 HP' },
                { id: 't_scarf', name: 'ผ้าพันคอกันหนาวแอร์',     icon: '🧣', req: { mat_silk: 2, mat_lead: 1 }, effect: { exp: 50, mood: 20 }, desc: '+50 EXP, อารมณ์ +20%' },
                { id: 't_collar',name: 'ปลอกคอไทรอยด์พรีเมียม',  icon: '🛡️', req: { mat_lead: 2, mat_silk: 1 }, effect: { exp: 65, hp: 20 }, desc: '+65 EXP, +20 HP' },
                { id: 't_coat',  name: 'เสื้อกาวน์ไหมทองคำ',      icon: '🥼', req: { mat_silk: 2, mat_goldthread: 2 }, effect: { exp: 95, mood: 25 }, desc: '+95 EXP, อารมณ์ +25%' },
                { id: 't_cape',  name: 'ผ้าคลุมจักรพรรดิรังสี',   icon: '🦸', req: { mat_lead: 2, mat_goldthread: 2, mat_stardust: 1, e_pbank: 1 }, effect: { exp: 165, mood: 30 }, desc: '+165 EXP, อารมณ์ +30%' }
            ]
        },
        mystic: {
            id: 'mystic', name: 'หมอดูห้องตรวจ', icon: '🔮',
            desc: 'สร้างเครื่องรางเรียกเหรียญและโชคลาภ',
            recipes: [
                { id: 'm_charm',  name: 'เครื่องรางเคสราบรื่น',   icon: '🧿', req: { mat_crystal: 2 }, effect: { coins: 4, exp: 20 }, desc: 'รับ +4 🪙, +20 EXP' },
                { id: 'm_jade',   name: 'กำไลหยกใจเย็น',          icon: '🟢', req: { mat_jade: 2, mat_crystal: 1 }, effect: { coins: 6, mood: 25, exp: 30 }, desc: 'รับ +6 🪙, อารมณ์ +25%, +30 EXP' },
                { id: 'm_moon',   name: 'จี้พระจันทร์เวรดึก',     icon: '🌙', req: { mat_moonstone: 2, mat_stardust: 1 }, effect: { coins: 8, exp: 45 }, desc: 'รับ +8 🪙, +45 EXP' },
                { id: 'm_orb',    name: 'ลูกแก้วพยากรณ์',         icon: '🔮', req: { mat_crystal: 2, mat_lens: 1, mat_stardust: 1 }, effect: { coins: 10, mood: 30, exp: 55 }, desc: 'รับ +10 🪙, อารมณ์ +30%, +55 EXP' },
                { id: 'm_relic',  name: 'ยันต์มหาเศรษฐีแผนก',     icon: '🧧', req: { mat_jade: 2, mat_goldthread: 1, mat_moonstone: 1, g_dice: 1 }, effect: { coins: 16, exp: 95 }, desc: 'รับ +16 🪙, +95 EXP' }
            ]
        },
        chef: {
            id: 'chef', name: 'เชฟโรงอาหาร', icon: '🍳',
            desc: 'ทำอาหารจานเด็ดเพิ่มทั้ง HP และอารมณ์',
            recipes: [
                { id: 'c_rice',  name: 'ข้าวไข่เจียวทรงเครื่อง',  icon: '🍳', req: { mat_rice: 2 }, effect: { hp: 25, mood: 25, exp: 20 }, desc: '+25 HP, อารมณ์ +25%, +20 EXP' },
                { id: 'c_spicy', name: 'กะเพราไฟลุกเวรบ่าย',      icon: '🌶️', req: { mat_rice: 1, mat_spice: 2 }, effect: { hp: 35, mood: 35, exp: 35 }, desc: '+35 HP, อารมณ์ +35%, +35 EXP' },
                { id: 'c_toast', name: 'ฮันนี่โทสต์เยียวยา',      icon: '🍞', req: { mat_sugar: 2, mat_honey: 1, mat_milk: 1 }, effect: { hp: 30, mood: 55, exp: 45 }, desc: '+30 HP, อารมณ์ +55%, +45 EXP' },
                { id: 'c_curry', name: 'แกงกะหรี่สูตรลับ',        icon: '🍛', req: { mat_rice: 2, mat_spice: 2, mat_herb: 1 }, effect: { hp: 60, mood: 45, exp: 60 }, desc: '+60 HP, อารมณ์ +45%, +60 EXP' },
                { id: 'c_bento', name: 'เบนโตะจักรพรรดิ',         icon: '🍱', req: { mat_rice: 2, mat_spice: 1, mat_honey: 1, mat_jade: 1, p_balm: 1 }, effect: { hp: 90, mood: 80, exp: 110 }, desc: '+90 HP, อารมณ์ +80%, +110 EXP' }
            ]
        },
        engineer: {
            id: 'engineer', name: 'ช่างเทคนิคเครื่องมือ', icon: '🔧',
            desc: 'ประดิษฐ์แกดเจ็ตเร่ง EXP และคืนพลังงาน',
            recipes: [
                { id: 'e_pbank', name: 'พาวเวอร์แบงก์ฉุกเฉิน',    icon: '🔋', req: { mat_battery: 2 }, effect: { hp: 35, exp: 30 }, desc: '+35 HP, +30 EXP' },
                { id: 'e_glass', name: 'แว่นกรองแสงจอ PACS',      icon: '👓', req: { mat_lens: 2, mat_chip: 1 }, effect: { mood: 30, exp: 50 }, desc: 'อารมณ์ +30%, +50 EXP' },
                { id: 'e_chip',  name: 'ชิปเร่งสปีดคอมตรวจ',      icon: '💻', req: { mat_chip: 2, mat_battery: 1 }, effect: { exp: 75, coins: 3 }, desc: '+75 EXP, +3 🪙' },
                { id: 'e_drone', name: 'โดรนส่งฟิล์มอัตโนมัติ',   icon: '🛸', req: { mat_chip: 2, mat_battery: 2, mat_lens: 1 }, effect: { exp: 110, mood: 20 }, desc: '+110 EXP, อารมณ์ +20%' },
                { id: 'e_ai',    name: 'แกนพลังงาน AI ควอนตัม',   icon: '⚛️', req: { mat_chip: 2, mat_crystal: 2, mat_battery: 1, m_charm: 1 }, effect: { exp: 185, hp: 50 }, desc: '+185 EXP, +50 HP' }
            ]
        },
        florist: {
            id: 'florist', name: 'นักจัดดอกไม้ฮีลใจ', icon: '💐',
            desc: 'จัดดอกไม้และอโรมาบำบัดความเครียด',
            recipes: [
                { id: 'f_rose',  name: 'กุหลาบให้กำลังใจ',        icon: '🌹', req: { mat_rose: 2 }, effect: { mood: 35, exp: 20 }, desc: 'อารมณ์ +35%, +20 EXP' },
                { id: 'f_aroma', name: 'น้ำมันหอมลาเวนเดอร์',     icon: '🪻', req: { mat_lavender: 2, mat_mint: 1 }, effect: { mood: 50, hp: 20, exp: 35 }, desc: 'อารมณ์ +50%, +20 HP, +35 EXP' },
                { id: 'f_bouq',  name: 'ช่อดอกไม้ประจำแผนก',      icon: '💐', req: { mat_rose: 2, mat_lavender: 1, mat_silk: 1 }, effect: { mood: 70, exp: 55 }, desc: 'อารมณ์ +70%, +55 EXP' },
                { id: 'f_diff',  name: 'เครื่องพ่นอโรมาห้องพัก',  icon: '🕯️', req: { mat_lavender: 2, mat_aloe: 1, mat_lens: 1 }, effect: { mood: 80, hp: 35, exp: 65 }, desc: 'อารมณ์ +80%, +35 HP, +65 EXP' },
                { id: 'f_crown', name: 'มงกุฎดอกไม้แห่งความสุข',  icon: '🌺', req: { mat_rose: 2, mat_lavender: 2, mat_stardust: 1, t_glove: 1 }, effect: { mood: 100, hp: 50, exp: 115 }, desc: 'อารมณ์เต็ม 100%, +50 HP, +115 EXP' }
            ]
        },
        gamer: {
            id: 'gamer', name: 'กูรูเกมและของเล่น', icon: '🎮',
            desc: 'สร้างของเล่นสุ่มโบนัสเหรียญและ EXP สุดมันส์',
            recipes: [
                { id: 'g_dice',  name: 'ลูกเต๋าเสี่ยงทาย',        icon: '🎲', req: { mat_dice: 2 }, effect: { coins: 5, mood: 20, exp: 20 }, desc: '+5 🪙, อารมณ์ +20%, +20 EXP' },
                { id: 'g_pixel', name: 'พวงกุญแจพิกเซล',         icon: '👾', req: { mat_pixel: 2, mat_battery: 1 }, effect: { mood: 35, exp: 45 }, desc: 'อารมณ์ +35%, +45 EXP' },
                { id: 'g_card',  name: 'การ์ดแรร์สะสม',           icon: '🃏', req: { mat_dice: 1, mat_pixel: 2, mat_goldthread: 1 }, effect: { coins: 8, exp: 60 }, desc: '+8 🪙, +60 EXP' },
                { id: 'g_cons',  name: 'เครื่องเกมพกพาย้อนยุค',   icon: '🎮', req: { mat_pixel: 2, mat_chip: 1, mat_battery: 1 }, effect: { mood: 65, exp: 85 }, desc: 'อารมณ์ +65%, +85 EXP' },
                { id: 'g_vr',    name: 'แว่น VR โลกแห่งฝัน',      icon: '🥽', req: { mat_pixel: 2, mat_lens: 2, mat_stardust: 1, c_rice: 1 }, effect: { mood: 100, coins: 10, exp: 130 }, desc: 'อารมณ์เต็ม 100%, +10 🪙, +130 EXP' }
            ]
        }
    };

    const ALL_CRAFT_ITEMS = {};
    Object.values(PROFESSIONS).forEach(p => p.recipes.forEach(r => { ALL_CRAFT_ITEMS[r.id] = r; }));

    function isMaterialItem(itemId) {
        return Boolean(MATERIALS[itemId]) || String(itemId || '').startsWith('mat_');
    }
    function getMarketItemMeta(itemId) {
        if (ALL_CRAFT_ITEMS[itemId]) return ALL_CRAFT_ITEMS[itemId];
        if (MATERIALS[itemId]) return { ...MATERIALS[itemId], desc: 'วัตถุดิบสำหรับผลิตสินค้า' };
        return null;
    }
    function getOwnedQty(w, itemId) {
        if (isMaterialItem(itemId)) return (w.materials && w.materials[itemId]) || 0;
        return (w.inventory && w.inventory[itemId]) || 0;
    }
    function addOwnedQty(w, itemId, delta) {
        if (isMaterialItem(itemId)) {
            if (!w.materials) w.materials = {};
            w.materials[itemId] = Math.max(0, (w.materials[itemId] || 0) + delta);
        } else {
            if (!w.inventory) w.inventory = {};
            w.inventory[itemId] = Math.max(0, (w.inventory[itemId] || 0) + delta);
        }
    }

    // --- 4. กล่องสุ่มตามเทศกาล --- //
    function getCurrentSeasonTheme() {
        const d = getSystemDateObj();
        const m = d.getMonth() + 1;
        if (m === 12) return { name: 'เทศกาลคริสต์มาส & ปีใหม่', icon: '🎄', rare: { id: 'rare_xmas_bell', name: 'กระดิ่งซานต้าทองคำ', icon: '🔔', exp: 120, mood: 40 } };
        if (m === 1)  return { name: 'เทศกาลปีใหม่', icon: '🎉', rare: { id: 'rare_ny_star', name: 'ดาวนำโชคปีใหม่', icon: '🌠', exp: 120, mood: 40 } };
        if (m === 2)  return { name: 'เทศกาลตรุษจีน & วาเลนไทน์', icon: '🧧', rare: { id: 'rare_val_rose', name: 'กุหลาบคริสตัล', icon: '🌹', exp: 120, mood: 40 } };
        if (m === 4)  return { name: 'เทศกาลสงกรานต์', icon: '💦', rare: { id: 'rare_sk_bowl', name: 'ขันเงินสงกรานต์', icon: '🪷', exp: 120, mood: 40 } };
        if (m === 10) return { name: 'เทศกาลฮาโลวีน', icon: '🎃', rare: { id: 'rare_hl_candy', name: 'ลูกอมฟักทองวิเศษ', icon: '🍬', exp: 120, mood: 40 } };
        if (m === 11) return { name: 'เทศกาลลอยกระทง', icon: '🪷', rare: { id: 'rare_lk_lantern', name: 'โคมลอยแสงจันทร์', icon: '🏮', exp: 120, mood: 40 } };
        return { name: 'กล่องสุ่มประจำฤดูกาล', icon: '🎁', rare: { id: 'rare_rad_badge', name: 'เข็มกลัดรังสีสีรุ้ง', icon: '🌈', exp: 100, mood: 35 } };
    }

    // --- STATE HELPERS --- //
    function getPetDisplayName(st) {
        const state = st || (window.XrayAssistant && typeof XrayAssistant.getPetState === 'function' ? XrayAssistant.getPetState() : {});
        const raw = state && (state.nickname || state.name || state.petName)
            ? String(state.nickname || state.name || state.petName).trim()
            : '';
        return raw || 'น้อง Xray';
    }

    async function fetchPetNameMap() {
        const petNameMap = {};
        if (window.XrayAssistant && XrayAssistant._friendsCache) {
            Object.assign(petNameMap, XrayAssistant._friendsCache);
        }
        if (typeof currentUser !== 'undefined' && currentUser) {
            petNameMap[currentUser.id] = getPetDisplayName();
        }
        return petNameMap;
    }

    function isMarketOpenNow() {
        const nowMs = (typeof getSystemNow === 'function') ? getSystemNow() : Date.now();
        const h = Number(new Intl.DateTimeFormat('en-US', {
            timeZone: 'Asia/Bangkok',
            hour: '2-digit',
            hour12: false
        }).format(new Date(nowMs))) % 24;
        return h >= 5 && h < 22; // เปิด 05:00 - 21:59 น. (เวลาไทย UTC+7)
    }

    let marketClockTimer = null;

    function getMarketTimeStr() {
        const nowMs = (typeof getSystemNow === 'function') ? getSystemNow() : Date.now();
        return new Intl.DateTimeFormat('th-TH', {
            timeZone: 'Asia/Bangkok',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        }).format(new Date(nowMs)) + ' น.';
    }

    function stopMarketClock() {
        if (marketClockTimer) {
            clearInterval(marketClockTimer);
            marketClockTimer = null;
        }
    }

    function startMarketClock() {
        stopMarketClock();
        const tick = () => {
            const el = document.getElementById('worldMarketLiveTime');
            if (!el) { stopMarketClock(); return; }
            el.textContent = getMarketTimeStr();
        };
        tick();
        marketClockTimer = setInterval(tick, 1000);
    }
    
    async function reclaimExpiredMarketOrders() {
        if (!navigator.onLine || typeof currentUser === 'undefined' || !currentUser) return;
        const today = getLocalDateStr();
        const reclaimKey = `lms_world_reclaim_date_${currentUser.id}`;
        if (localStorage.getItem(reclaimKey) === today) return;
        try {
            const snap = await withFsTimeout(
                fs.collection(WORLD_COL.MARKET)
                    .where('ownerId', '==', currentUser.id)
                    .get(),
                6000
            );
            if (snap.empty) return;
            let returnedItems = 0, refundedCoins = 0;

            const { st, w } = getWorldState();
            for (const doc of snap.docs) {
                const d = doc.data();
                if (d.status === 'open' && d.tradingDate && d.tradingDate < today) {
                    let reclaimed = false;
                    await withFsTimeout(fs.runTransaction(async (tx) => {
                        const fresh = await tx.get(doc.ref);
                        if (!fresh.exists || fresh.data().status !== 'open') return;
                        tx.delete(doc.ref);
                        reclaimed = true;
                    }), 6000);

                    if (!reclaimed) continue;
                    if (d.orderType === 'bid') {
                        st.coins = (st.coins || 0) + Number(d.price || 0);
                        refundedCoins += Number(d.price || 0);
                    } else {
                        addOwnedQty(w, d.itemId, 1);
                        returnedItems += 1;
                    }
                }
            }
            localStorage.setItem(reclaimKey, today);
            if (returnedItems > 0 || refundedCoins > 0) {
                saveWorldState(st);
                const parts = [];
                if (returnedItems > 0) parts.push(`คืนสินค้า ${returnedItems} ชิ้น`);
                if (refundedCoins > 0) parts.push(`คืนเหรียญ ${refundedCoins} 🪙`);
                showToast(`🔄 เคลียร์ออเดอร์ค้างจากวันก่อน: ${parts.join(' และ ')}`, 'success');
            }
        } catch (_) {}
    }

    function getWorldState() {
        const st = XrayAssistant.getPetState();
        const today = getLocalDateStr();
        if (!st.world) {
            st.world = {
                profession: null,
                lastProfChange: '',
                materials: { mat_coffee: 2, mat_herb: 2, mat_lead: 2, mat_crystal: 2 },
                inventory: {},
                rareCollection: [],
                dailyGatherDate: today,
                dailyGatherCount: 0,
                selectedZone: 'cafe',
            };
        }
        if (!st.world.materials) st.world.materials = {};
        if (!st.world.selectedZone) st.world.selectedZone = 'cafe';
        if (st.world.dailyGatherDate !== today) {
            st.world.dailyGatherDate = today;
            st.world.dailyGatherCount = 0;
        }
        return { st, w: st.world };
    }

    function saveWorldState(st) {
        if (!st || !window.XrayAssistant || typeof XrayAssistant.savePetState !== 'function') return;
        XrayAssistant.savePetState(st);
    }

    function getExtendedStage(exp) {
        if (window.XrayAssistant && typeof XrayAssistant.getPetStage === 'function') {
            return XrayAssistant.getPetStage(exp || 0);
        }
        let cur = EXTENDED_STAGES[0];
        for (const s of EXTENDED_STAGES) {
            if (exp >= s.minExp) cur = s;
        }
        const next = EXTENDED_STAGES.find(s => s.level === cur.level + 1) || null;
        return { ...cur, nextExp: next ? next.minExp : null };
    }

    function awardWorldExp(st, amount) {
        if (!amount || amount <= 0) return;
        const oldLv = getExtendedStage(st.exp || 0).level;
        st.exp = (st.exp || 0) + amount;
        const newStage = getExtendedStage(st.exp);
        if (newStage.level > oldLv) {
            const petName = getPetDisplayName(st);
            setTimeout(() => {
                XrayAssistant.triggerEmote('happy', '🎉');
                showToast(`🎉 ${petName} เติบโตเป็น "${newStage.icon} Lv.${newStage.level} ${newStage.name}" แล้ว!`, 'success');
            }, 600);
        }
    }

    // --- UI INJECTION --- //
    let currentWorldTab = 'prof';

    function injectWorldStyles() {}

    function injectWorldUI() {
        injectWorldStyles();
        const isAdmin = Boolean(typeof currentUser !== 'undefined' && currentUser && currentUser.role === 'admin');
        const petChip = document.getElementById('xrayPetChipBtn');
        const chipBar = petChip ? petChip.parentElement : null;

        if (chipBar && !document.getElementById('xrayWorldChipBtn')) {
            const btn = document.createElement('button');
            btn.id = 'xrayWorldChipBtn';
            btn.type = 'button';
            btn.className = 'px-2.5 py-1.5 rounded-full bg-cyan-600 hover:bg-cyan-700 text-white border border-cyan-700 text-[11px] font-bold whitespace-nowrap transition shrink-0 shadow-sm';
            btn.textContent = '🌍 โลกเสมือน';
            btn.onclick = () => XrayWorld.openModal();

            const brainBtn = document.getElementById('xrayBrainChipBtn');
            const targetAfter = brainBtn || petChip;
            if (targetAfter && targetAfter.nextSibling) {
                chipBar.insertBefore(btn, targetAfter.nextSibling);
            } else {
                chipBar.appendChild(btn);
            }
        }

        const worldBtn = document.getElementById('xrayWorldChipBtn');
        if (worldBtn) {
            worldBtn.classList.toggle('hidden', isAdmin);
        }

        if (!document.getElementById('xrayWorldModal')) {
            document.body.insertAdjacentHTML('beforeend', `
                <div id="xrayWorldModal" class="hidden fixed inset-0 bg-slate-900/65 backdrop-blur-sm flex items-center justify-center z-[78] fade-in p-2 sm:p-3 no-print">
                    <div class="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-cyan-200 flex flex-col max-h-[92vh] overflow-hidden">
                        <div class="px-5 py-3.5 bg-gradient-to-r from-slate-900 via-cyan-950 to-indigo-950 text-white flex items-center justify-between gap-2 shrink-0">
                            <div class="min-w-0">
                                <div class="flex items-center gap-2 flex-wrap">
                                    <h3 class="font-extrabold text-base flex items-center gap-1.5"><span>🌍</span> โลกเสมือนของ <span id="worldPetNameTitle" class="text-cyan-200">น้อง Xray</span></h3>
                                    <span id="worldStageBadge" class="text-[11px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200 border border-cyan-400/30 font-bold"></span>
                                </div>
                                <div class="text-[11px] text-slate-300 mt-0.5 flex items-center gap-3 flex-wrap">
                                    <span>🪙 เหรียญ: <strong id="worldCoinsText" class="text-amber-300">0</strong></span>
                                    <span>⭐ EXP: <strong id="worldExpText" class="text-cyan-300">0</strong></span>
                                    <span>💼 อาชีพ: <strong id="worldProfText" class="text-emerald-300">ยังไม่เลือก</strong></span>
                                </div>
                            </div>
                            <button type="button" onclick="XrayWorld.closeModal()" class="text-slate-300 hover:text-white p-1.5 rounded-xl hover:bg-white/10 shrink-0">✕</button>
                        </div>

                        <div class="px-4 pt-2.5 bg-slate-50 border-b border-slate-200 flex gap-1.5 overflow-x-auto shrink-0">
                            <button type="button" id="wTabBtn-prof"   onclick="XrayWorld.switchTab('prof')"   class="px-3 py-2 rounded-t-xl text-xs font-bold whitespace-nowrap transition">💼 อาชีพ (8) & ผลิต</button>
                            <button type="button" id="wTabBtn-gather" onclick="XrayWorld.switchTab('gather')" class="px-3 py-2 rounded-t-xl text-xs font-bold whitespace-nowrap transition">🧭 หาวัตถุดิบ (24) & กระเป๋า</button>
                            <button type="button" id="wTabBtn-market" onclick="XrayWorld.switchTab('market')" class="px-3 py-2 rounded-t-xl text-xs font-bold whitespace-nowrap transition">🏪 ตลาดซื้อขาย</button>
                            <button type="button" id="wTabBtn-gacha"  onclick="XrayWorld.switchTab('gacha')"  class="px-3 py-2 rounded-t-xl text-xs font-bold whitespace-nowrap transition">🎁 กล่องสุ่มเทศกาล</button>
                        </div>

                        <div id="worldModalBody" class="p-4 overflow-y-auto flex-1 bg-white"></div>
                    </div>
                </div>
            `);
        }
    }

    function updateWorldHeader() {
        const modal = document.getElementById('xrayWorldModal');
        if (!modal) return;
        const { st, w } = getWorldState();
        const stage = getExtendedStage(st.exp || 0);
        const prof = w.profession ? PROFESSIONS[w.profession] : null;
        const petName = getPetDisplayName(st);
        const titleEl = document.getElementById('worldPetNameTitle');
        if (titleEl) titleEl.textContent = petName;
        const stageEl = document.getElementById('worldStageBadge');
        if (stageEl) stageEl.textContent = `${stage.icon} Lv.${stage.level} ${stage.name}`;
        const coinsEl = document.getElementById('worldCoinsText');
        if (coinsEl) coinsEl.textContent = st.coins || 0;
        const expEl = document.getElementById('worldExpText');
        if (expEl) expEl.textContent = stage.nextExp ? `${st.exp}/${stage.nextExp}` : `${st.exp} MAX`;
        const profEl = document.getElementById('worldProfText');
        if (profEl) profEl.textContent = prof ? `${prof.icon} ${prof.name}` : 'ยังไม่เลือก';
    }

    function renderCurrentTab() {
        updateWorldHeader();
        ['prof', 'gather', 'market', 'gacha'].forEach(t => {
            const btn = document.getElementById(`wTabBtn-${t}`);
            if (!btn) return;
            btn.className = t === currentWorldTab
                ? 'px-3 py-2 rounded-t-xl text-xs font-bold whitespace-nowrap transition bg-cyan-600 text-white shadow-sm'
                : 'px-3 py-2 rounded-t-xl text-xs font-bold whitespace-nowrap transition bg-slate-200/70 text-slate-600 hover:bg-slate-200';
        });

        if (currentWorldTab === 'prof') renderProfTab();
        else if (currentWorldTab === 'gather') renderGatherTab();
        else if (currentWorldTab === 'market') loadMarketTab();
        else if (currentWorldTab === 'gacha') renderGachaTab();
    }

    // TAB 1: อาชีพ (8 สาย) & โต๊ะผลิตสินค้า (อาชีพละ 5 สูตร)
    function renderProfTab() {
        const { st, w } = getWorldState();
        const petName = escapeHTML(getPetDisplayName(st));
        const body = document.getElementById('worldModalBody');
        const curProf = w.profession ? PROFESSIONS[w.profession] : null;

        const profCards = Object.values(PROFESSIONS).map(p => {
            const isSel = w.profession === p.id;
            return `<div class="p-2.5 rounded-2xl border ${isSel ? 'border-cyan-500 bg-cyan-50/70 ring-2 ring-cyan-200' : 'border-slate-200 bg-white'} flex flex-col justify-between gap-2">
                <div>
                    <div class="font-bold text-xs md:text-sm text-slate-900 flex items-center gap-1 flex-wrap">${p.icon} ${p.name} ${isSel ? '<span class="text-[9px] px-1.5 py-0.5 rounded bg-cyan-600 text-white">ใช้งานอยู่</span>' : ''}</div>
                    <p class="text-[11px] text-slate-500 mt-0.5 leading-snug">${p.desc}</p>
                </div>
                <button type="button" onclick="XrayWorld.selectProfession('${p.id}')" ${isSel ? 'disabled' : ''} class="w-full py-1.5 rounded-xl text-[11px] font-bold transition ${isSel ? 'bg-slate-200 text-slate-500 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 text-white'}">${isSel ? 'อาชีพปัจจุบัน' : 'เลือกอาชีพนี้'}</button>
            </div>`;
        }).join('');

        let craftHtml = '';
        if (curProf) {
            const recipeCards = curProf.recipes.map((r, idx) => {
                const reqText = Object.entries(r.req).map(([mId, qty]) => {
                    const m = getMarketItemMeta(mId) || { icon: '📦', name: mId };
                    const have = getOwnedQty(w, mId);
                    const ok = have >= qty;
                    const isCrossItem = !isMaterialItem(mId);
                    return `<span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold ${ok ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : (isCrossItem ? 'bg-amber-50 text-amber-800 border border-amber-300' : 'bg-rose-50 text-rose-700 border border-rose-200')}">${isCrossItem ? '🤝 ' : ''}${m.icon} ${m.name} ${have}/${qty}</span>`;
                }).join(' ');
                const canCraft = Object.entries(r.req).every(([mId, qty]) => getOwnedQty(w, mId) >= qty);
                const tierBadge = idx === 4 ? '<span class="text-[9px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-extrabold">★ ตำนาน</span>' : '';

                return `<div class="p-3 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div>
                        <div class="font-bold text-xs md:text-sm text-slate-900 flex items-center gap-1.5">${r.icon} ${r.name} ${tierBadge}</div>
                        <div class="text-[11px] text-indigo-700 font-semibold">${r.desc}</div>
                        <div class="flex flex-wrap gap-1 mt-1.5">${reqText}</div>
                    </div>
                    <button type="button" onclick="XrayWorld.craftItem('${r.id}')" ${canCraft ? '' : 'disabled'} class="px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition ${canCraft ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}">🔨 ผลิต</button>
                </div>`;
            }).join('');

            craftHtml = `<div class="mt-4 pt-4 border-t border-slate-200">
                <h4 class="font-bold text-slate-900 text-sm mb-2.5">🔨 โต๊ะผลิตสินค้าของ ${petName} (${curProf.icon} ${curProf.name} — 5 สูตร)</h4>
                <div class="space-y-2">${recipeCards}</div>
            </div>`;
        } else {
            craftHtml = `<div class="mt-4 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 text-center font-semibold">กรุณาเลือก 1 ใน 8 อาชีพให้ ${petName} ก่อนเพื่อปลดล็อคโต๊ะผลิตสินค้า (เปลี่ยนอาชีพได้ทุก 7 วัน)</div>`;
        }

        body.innerHTML = `<div class="grid grid-cols-2 sm:grid-cols-4 gap-2">${profCards}</div>${craftHtml}`;
    }

    // TAB 2: สำรวจตามโซน (4 โซน / 24 วัตถุดิบ) & กระเป๋าไอเทม
    function renderGatherTab() {
        const { st, w } = getWorldState();
        const petName = escapeHTML(getPetDisplayName(st));
        const body = document.getElementById('worldModalBody');
        const remainGather = Math.max(0, 3 - (w.dailyGatherCount || 0));

        const myProfZone = w.profession ? PROF_ZONE_MAP[w.profession] : null;
        const zoneBtns = GATHER_ZONES.map(z => {
            const active = w.selectedZone === z.id;
            const isAffinity = myProfZone === z.id;
            return `<button type="button" onclick="XrayWorld.selectZone('${z.id}')" class="p-2 rounded-xl border text-left transition ${active ? 'bg-cyan-600 text-white border-cyan-600 shadow-sm' : 'bg-white text-slate-700 border-slate-200 hover:bg-cyan-50'}">
                <div class="text-xs font-bold flex items-center justify-between gap-1">
                    <span class="truncate">${z.icon} ${z.name}</span>
                    ${isAffinity ? `<span class="text-[9px] px-1.5 py-0.5 rounded-full shrink-0 ${active ? 'bg-amber-400 text-slate-900' : 'bg-amber-100 text-amber-800'}">★ +1 ชิ้น</span>` : ''}
                </div>
                <div class="text-[10px] ${active ? 'text-cyan-100' : 'text-slate-400'} truncate mt-0.5">${z.mats.map(m => MATERIALS[m].icon).join(' ')}</div>
            </button>`;
        }).join('');

        const ownedMats = Object.values(MATERIALS).filter(m => (w.materials[m.id] || 0) > 0);
        const matHtml = ownedMats.length === 0
            ? `<div class="text-center text-xs text-slate-400 py-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">ยังไม่มีวัตถุดิบ กดเลือกโซนแล้วพา ${petName} ออกสำรวจด้านบนได้เลย!</div>`
            : `<div class="grid grid-cols-2 sm:grid-cols-3 gap-1.5">${ownedMats.map(m =>
                `<div class="p-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-1.5 text-xs">
                    <span class="truncate font-semibold text-slate-700">${m.icon} ${m.name}</span>
                    <div class="flex items-center gap-1 shrink-0">
                        <span class="font-extrabold text-indigo-700">x${w.materials[m.id]}</span>
                        <button type="button" onclick="XrayWorld.listOnMarket('${m.id}')" class="px-1.5 py-0.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-bold transition" title="วางขายในตลาด">🏪</button>
                    </div>
                </div>`
            ).join('')}</div>`;

        const invEntries = Object.entries(w.inventory || {}).filter(([, qty]) => qty > 0);
        const invHtml = invEntries.length === 0
            ? `<div class="text-center text-xs text-slate-400 py-5 bg-slate-50 rounded-2xl border border-dashed border-slate-200">ยังไม่มีสินค้าในกระเป๋าของ ${petName} ไปผลิตที่แท็บ "อาชีพ & ผลิต" หรือซื้อจากตลาดได้เลย!</div>`
            : invEntries.map(([itemId, qty]) => {
                const item = ALL_CRAFT_ITEMS[itemId];
                if (!item) return '';
                return `<div class="p-2.5 rounded-2xl border border-slate-200 bg-white flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <div class="font-bold text-xs md:text-sm text-slate-900">${item.icon} ${item.name} <span class="text-indigo-600">(x${qty})</span></div>
                        <div class="text-[11px] text-slate-500">${item.desc}</div>
                    </div>
                    <div class="flex gap-1.5">
                        <button type="button" onclick="XrayWorld.useCraftedItem('${itemId}')" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition">✨ ใช้งาน</button>
                        <button type="button" onclick="XrayWorld.listOnMarket('${itemId}')" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition">🏪 วางขาย</button>
                    </div>
                </div>`;
            }).join('');

        body.innerHTML = `
            <div class="p-3.5 rounded-2xl bg-gradient-to-r from-cyan-50 to-indigo-50 border border-cyan-200 space-y-2.5 mb-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <div class="font-extrabold text-sm text-cyan-950">🧭 พา ${petName} ออกสำรวจหาวัตถุดิบ (สุ่มได้ 2–4 ชิ้น/ครั้ง)</div>
                        <div class="text-[11px] text-cyan-800">เหลือสิทธิ์สำรวจวันนี้: <strong>${remainGather}/3 ครั้ง</strong></div>
                    </div>
                    <button type="button" onclick="XrayWorld.gatherMaterials()" ${remainGather <= 0 ? 'disabled' : ''} class="px-4 py-2 rounded-xl font-bold text-xs transition shadow-sm shrink-0 ${remainGather > 0 ? 'bg-cyan-600 hover:bg-cyan-700 text-white' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}">
                        ${remainGather > 0 ? '🔍 สำรวจโซนนี้!' : '✓ ครบ 3 ครั้งแล้ว'}
                    </button>
                </div>
                <div class="grid grid-cols-2 gap-1.5">${zoneBtns}</div>
            </div>
            <h4 class="font-bold text-slate-800 text-xs mb-2">📦 คลังวัตถุดิบของ ${petName} (${ownedMats.length}/24 ชนิด)</h4>
            <div class="mb-4">${matHtml}</div>
            <h4 class="font-bold text-slate-800 text-xs mb-2">🎒 กระเป๋าสินค้า (${invEntries.reduce((s, [, q]) => s + q, 0)} ชิ้น)</h4>
            <div class="space-y-2">${invHtml}</div>
        `;
    }

    let marketCache = { ts: 0, date: '', list: [] };
    let marketLastManualRefresh = 0;

    // TAB 3: ตลาดซื้อขายแบบกระดานหุ้น (Bid / Ask / Last Trade • เปิด 05:00 - 22:00 น.)
    async function loadMarketTab(forceRefresh = false) {
        const body = document.getElementById('worldModalBody');
        const today = getLocalDateStr();
        const nowMs = Date.now();
        const MARKET_TTL_MS = 30 * 1000;

        if (!navigator.onLine) {
            body.innerHTML = `<div class="text-center text-xs text-rose-600 py-8">ไม่มีสัญญาณอินเทอร์เน็ต ไม่สามารถเปิดตลาดได้</div>`;
            return;
        }
        try {
            await reclaimExpiredMarketOrders();
            const marketOpen = isMarketOpenNow();
            const petNameMap = await fetchPetNameMap();
            let allToday = [];

            if (!forceRefresh && marketCache.date === today && (nowMs - marketCache.ts) < MARKET_TTL_MS) {
                allToday = marketCache.list;
            } else {
                body.innerHTML = `<div class="text-center text-xs text-slate-400 py-8 animate-pulse">กำลังโหลดกระดานซื้อขายประจำวัน...</div>`;
                const snap = await withFsTimeout(
                    fs.collection(WORLD_COL.MARKET).where('tradingDate', '==', today).limit(80).get(),
                    8000
                );
                allToday = snap.docs.map(d => ({ id: d.id, ...d.data() }));
                marketCache = { ts: Date.now(), date: today, list: allToday };
            }
            const openOrders = allToday.filter(o => o.status === 'open');
            const filledOrders = allToday.filter(o => o.status === 'filled')
                .sort((a, b) => toMillis(b.soldAt || b.timestamp) - toMillis(a.soldAt || a.timestamp));

            // สร้างตารางสรุปราคาตลาดต่อสินค้า (Bid / Ask / Last)
            const tickerMap = {};
            const ensureTicker = (itemId) => {
                if (!tickerMap[itemId]) {
                    const meta = getMarketItemMeta(itemId) || { icon: '📦', name: itemId };
                    tickerMap[itemId] = { itemId, icon: meta.icon, name: meta.name, bestBid: null, bestAsk: null, lastPrice: null };
                }
                return tickerMap[itemId];
            };

            openOrders.forEach(o => {
                const tk = ensureTicker(o.itemId);
                if (o.orderType === 'bid') {
                    if (tk.bestBid === null || o.price > tk.bestBid) tk.bestBid = o.price;
                } else {
                    if (tk.bestAsk === null || o.price < tk.bestAsk) tk.bestAsk = o.price;
                }
            });
            filledOrders.forEach(o => {
                const tk = ensureTicker(o.itemId);
                if (tk.lastPrice === null) tk.lastPrice = o.price;
            });

            const tickers = Object.values(tickerMap);
            const tickerHtml = tickers.length === 0
                ? `<div class="text-center text-[11px] text-slate-400 py-3">ยังไม่มีรายการซื้อขายในวันนี้</div>`
                : `<div class="overflow-x-auto"><table class="w-full text-left text-[11px]">
                    <thead class="text-slate-500 border-b border-slate-200">
                        <tr><th class="py-1.5">สินค้า</th><th class="py-1.5 text-right text-emerald-700">ราคารับซื้อสูงสุด</th><th class="py-1.5 text-right text-rose-700">ราคาขายต่ำสุด</th><th class="py-1.5 text-right text-indigo-700">ซื้อขายล่าสุด</th></tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                        ${tickers.map(t => `<tr>
                            <td class="py-1.5 font-bold text-slate-800">${t.icon} ${escapeHTML(t.name)}</td>
                            <td class="py-1.5 text-right font-extrabold text-emerald-600">${t.bestBid !== null ? t.bestBid + ' 🪙' : '-'}</td>
                            <td class="py-1.5 text-right font-extrabold text-rose-600">${t.bestAsk !== null ? t.bestAsk + ' 🪙' : '-'}</td>
                            <td class="py-1.5 text-right font-extrabold text-indigo-700">${t.lastPrice !== null ? t.lastPrice + ' 🪙' : '-'}</td>
                        </tr>`).join('')}
                    </tbody>
                </table></div>`;

            const { w } = getWorldState();
            const asks = openOrders.filter(o => o.orderType !== 'bid').sort((a, b) => a.price - b.price);
            const bids = openOrders.filter(o => o.orderType === 'bid').sort((a, b) => b.price - a.price);

            const renderOrderRow = (o) => {
                const isMine = currentUser && (o.ownerId === currentUser.id || o.sellerId === currentUser.id);
                const ownerPet = petNameMap[o.ownerId || o.sellerId] || o.sellerName || 'น้อง Xray';
                const isBid = o.orderType === 'bid';
                const haveItem = getOwnedQty(w, o.itemId) > 0;
                const actionBtn = isMine
                    ? `<button type="button" onclick="XrayWorld.cancelListing('${o.id}')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold">ยกเลิก</button>`
                    : (!marketOpen
                        ? `<span class="text-[10px] text-slate-400 font-bold">ตลาดปิด</span>`
                        : (isBid
                            ? `<button type="button" onclick="XrayWorld.fillBidOrder('${o.id}')" ${haveItem ? '' : 'disabled'} class="px-2.5 py-1 rounded-lg text-[11px] font-bold ${haveItem ? 'bg-rose-600 hover:bg-rose-700 text-white' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}">ขายให้</button>`
                            : `<button type="button" onclick="XrayWorld.buyListing('${o.id}')" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold">ซื้อเลย</button>`));

                return `<div class="p-2.5 rounded-xl border ${isMine ? 'border-amber-200 bg-amber-50/40' : 'border-slate-200 bg-white'} flex items-center justify-between gap-2">
                    <div class="min-w-0">
                        <div class="font-bold text-xs text-slate-900 truncate">${escapeHTML(o.itemIcon || '📦')} ${escapeHTML(o.itemName)}</div>
                        <div class="text-[10px] text-slate-500">${isBid ? 'ผู้รับซื้อ' : 'ผู้เสนอขาย'}: <span class="text-indigo-600 font-semibold">${escapeHTML(ownerPet)}</span></div>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        <span class="px-2 py-0.5 rounded-md font-extrabold text-xs ${isBid ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}">🪙 ${o.price}</span>
                        ${actionBtn}
                    </div>
                </div>`;
            };

            const matOpts = Object.values(MATERIALS)
                .map(m => `<option value="${m.id}">${m.icon} ${m.name}</option>`).join('');
            const craftOpts = Object.values(ALL_CRAFT_ITEMS)
                .map(it => `<option value="${it.id}">${it.icon} ${it.name}</option>`).join('');
            const itemOptions = `<optgroup label="📦 วัตถุดิบ (24 ชนิด)">${matOpts}</optgroup><optgroup label="✨ สินค้าที่ผลิต (40 ชนิด)">${craftOpts}</optgroup>`;

            body.innerHTML = `
                <div class="mb-2.5 px-3.5 py-2 rounded-2xl bg-slate-900 text-white flex items-center justify-between gap-2 text-xs shadow-sm">
                    <span class="font-semibold text-slate-300 flex items-center gap-1.5"><span>⏱️</span> เวลาตลาด (ซิงก์ระบบ)</span>
                    <span id="worldMarketLiveTime" class="font-mono font-extrabold text-cyan-300 tracking-wider">${getMarketTimeStr()}</span>
                </div>
                <div class="flex flex-wrap items-center justify-between gap-2 mb-3 p-3 rounded-2xl border ${marketOpen ? 'bg-emerald-50/70 border-emerald-200' : 'bg-rose-50/80 border-rose-200'}">
                    <div class="text-xs">
                        <div class="font-extrabold ${marketOpen ? 'text-emerald-950' : 'text-rose-900'}">${marketOpen ? '🟢 ตลาดเปิดทำการ (05:00 – 22:00 น.)' : '🔴 ตลาดพักช่วงดึก (เปิดอีกครั้ง 05:00 น.) — สำรวจ/คราฟของ/ล่าบอสได้ตามปกติ'}</div>
                        <div class="text-[11px] text-slate-600">เคลียร์กระดานทุกวันอัตโนมัติ (ออเดอร์ค้างจะคืนของ/เหรียญให้วันถัดไป)</div>
                    </div>
                    <button type="button" onclick="XrayWorld.refreshMarket()" class="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded-xl text-xs font-bold shrink-0">🔄 รีเฟรช</button>
                </div>

                <div class="mb-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                    <div class="text-xs font-bold text-slate-800 mb-1.5">📈 กระดานราคาตลาดวันนี้</div>
                    ${tickerHtml}
                </div>

                ${marketOpen ? `<div class="mb-3 p-3 rounded-2xl bg-indigo-50/60 border border-indigo-200 flex flex-wrap items-center gap-2">
                    <select id="worldBidItemSelect" class="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-xl border border-indigo-300 bg-white text-xs font-semibold outline-none">${itemOptions}</select>
                    <input type="number" id="worldBidPriceInput" min="2" max="40" value="10" class="w-20 px-2.5 py-1.5 rounded-xl border border-indigo-300 bg-white text-xs font-bold text-center outline-none" placeholder="ราคา">
                    <button type="button" onclick="XrayWorld.placeBidOrder()" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0">+ ตั้งรับซื้อ (Bid)</button>
                </div>` : ''}

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <div class="text-xs font-bold text-rose-700 mb-1.5">📉 ฝั่งเสนอขาย (Ask — ${asks.length})</div>
                        <div class="space-y-1.5">${asks.length ? asks.map(renderOrderRow).join('') : '<div class="text-[11px] text-slate-400 text-center py-4 bg-slate-50 rounded-xl">ไม่มีรายการเสนอขาย</div>'}</div>
                    </div>
                    <div>
                        <div class="text-xs font-bold text-emerald-700 mb-1.5">📈 ฝั่งเสนอซื้อ (Bid — ${bids.length})</div>
                        <div class="space-y-1.5">${bids.length ? bids.map(renderOrderRow).join('') : '<div class="text-[11px] text-slate-400 text-center py-4 bg-slate-50 rounded-xl">ไม่มีรายการเสนอซื้อ</div>'}</div>
                    </div>
                </div>
            `;
            startMarketClock();
        } catch (err) {
            body.innerHTML = `<div class="text-center text-xs text-rose-600 py-8">โหลดกระดานตลาดไม่สำเร็จ กรุณาลองใหม่</div>`;
        }
    }

    // TAB 4: กล่องสุ่มตามเทศกาล
    function renderGachaTab() {
        const { st, w } = getWorldState();
        const petName = escapeHTML(getPetDisplayName(st));
        const theme = getCurrentSeasonTheme();
        const body = document.getElementById('worldModalBody');
        const rares = w.rareCollection || [];

        const rareBadges = rares.length === 0
            ? `<span class="text-xs text-slate-400">ยังไม่มีของสะสมเทศกาล</span>`
            : rares.map(r => `<span class="px-2.5 py-1 rounded-full bg-purple-50 text-purple-800 border border-purple-200 text-xs font-bold">${r.icon} ${escapeHTML(r.name)}${(r.count && r.count > 1) ? ` <span class="text-amber-600">★${r.count}</span>` : ''}</span>`).join('');

        body.innerHTML = `
            <div class="p-5 rounded-3xl bg-gradient-to-br from-purple-900 via-indigo-900 to-slate-900 text-white text-center space-y-3 shadow-lg">
                <div class="text-4xl">${theme.icon}</div>
                <h4 class="text-lg font-extrabold">${theme.name}</h4>
                <p class="text-xs text-purple-200">ลุ้นรับวัตถุดิบหายากชุดใหญ่ 4 ชิ้น, โบนัส EXP/เหรียญ หรือของสะสมประจำเทศกาล:<br><strong class="text-amber-300">${theme.rare.icon} ${theme.rare.name}</strong> (+${theme.rare.exp} EXP)</p>
                <button type="button" onclick="XrayWorld.openMysteryBox()" class="px-6 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-extrabold text-sm transition shadow-lg">
                    🎁 เปิดกล่องสุ่ม (8 🪙)
                </button>
                <div class="text-[11px] text-slate-300">เหรียญของ ${petName} ตอนนี้: <strong>${st.coins || 0} 🪙</strong></div>
            </div>
            <div class="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div class="flex items-center justify-between gap-2 mb-2">
                    <div class="text-xs font-bold text-slate-800">🏆 ตู้โชว์ของสะสมเทศกาลของ ${petName} (${rares.length} ชิ้น)</div>
                    <button type="button" onclick="XrayWorld.closeModal(); XrayAssistant._currentMyHomeRoom='showcase'; XrayAssistant.openPetModal(); XrayAssistant.switchPetTab('home');" class="px-2.5 py-1 rounded-lg bg-indigo-100 hover:bg-indigo-200 text-indigo-800 text-[11px] font-bold transition">🏠 ดูในห้องโชว์</button>
                </div>
                <div class="flex flex-wrap gap-1.5">${rareBadges}</div>
            </div>
        `;
    }
    // --- PUBLIC ACTIONS --- //
    window.XrayWorld = {
        openModal() {
            if (typeof currentUser !== 'undefined' && currentUser && currentUser.role === 'admin') {
                showToast('โหมดโลกเสมือนสงวนไว้สำหรับบัญชีพนักงาน (User) ครับ', 'warning');
                return;
            }
            injectWorldUI();
            document.getElementById('xrayChatWindow')?.classList.add('hidden');
            document.getElementById('xrayPetModal')?.classList.add('hidden');
            currentWorldTab = 'prof';
            renderCurrentTab();
            document.getElementById('xrayWorldModal')?.classList.remove('hidden');
            XrayAssistant.claimPendingGifts();
        },
        closeModal() {
            stopMarketClock();
            document.getElementById('xrayWorldModal')?.classList.add('hidden');
        },
        switchTab(tab) {
            if (tab !== 'market') stopMarketClock();
            currentWorldTab = tab;
            renderCurrentTab();
        },
        async refreshMarket() {
            const nowMs = Date.now();
            const COOLDOWN_MS = 15 * 1000;
            if ((nowMs - marketLastManualRefresh) < COOLDOWN_MS) {
                const waitSec = Math.ceil((COOLDOWN_MS - (nowMs - marketLastManualRefresh)) / 1000);
                showToast(`เพิ่งรีเฟรชตลาดไปครับ รออีก ${waitSec} วินาทีนะ (ประหยัดโควต้า Cloud)`, 'warning');
                return;
            }
            marketLastManualRefresh = nowMs;
            await withActionLock('worldRefreshMarket', async () => {
                await XrayAssistant.claimPendingGifts(true);
                updateWorldHeader();
                await loadMarketTab(true);
            });
        },
        selectZone(zoneId) {
            const { st, w } = getWorldState();
            w.selectedZone = zoneId;
            saveWorldState(st);
            renderGatherTab();
        },
        selectProfession(profId) {
            const prof = PROFESSIONS[profId];
            if (!prof) return;
            const { st, w } = getWorldState();
            const petName = getPetDisplayName(st);
            const today = getLocalDateStr();
            if (w.profession && w.lastProfChange) {
                const diffDays = Math.floor((new Date(today) - new Date(w.lastProfChange)) / 86400000);
                if (diffDays < 7) {
                    showToast(`เปลี่ยนอาชีพได้อีกครั้งในอีก ${7 - diffDays} วันครับ`, 'warning');
                    return;
                }
            }
            w.profession = profId;
            w.lastProfChange = today;
            saveWorldState(st);
            showToast(`${petName} เลือกอาชีพ "${prof.icon} ${prof.name}" สำเร็จ!`, 'success');
            renderProfTab();
            updateWorldHeader();
        },
        gatherMaterials() {
            const { st, w } = getWorldState();
            const petName = getPetDisplayName(st);
            if ((st.hp || 0) <= 0) {
                showToast(`${petName} ตุยอยู่ ต้องชุบชีวิตก่อนออกสำรวจครับ!`, 'error');
                return;
            }
            if ((w.dailyGatherCount || 0) >= 3) {
                showToast('ครบสิทธิ์สำรวจ 3 ครั้งสำหรับวันนี้แล้วครับ', 'warning');
                return;
            }
            const zone = GATHER_ZONES.find(z => z.id === w.selectedZone) || GATHER_ZONES[0];
            const isAffinity = w.profession && PROF_ZONE_MAP[w.profession] === zone.id;
            const count = 2 + Math.floor(Math.random() * 3) + (isAffinity ? 1 : 0);
            const found = [];
            for (let i = 0; i < count; i++) {
                const k = zone.mats[Math.floor(Math.random() * zone.mats.length)];
                w.materials[k] = (w.materials[k] || 0) + 1;
                found.push(`${MATERIALS[k].icon}${MATERIALS[k].name}`);
            }
            w.dailyGatherCount = (w.dailyGatherCount || 0) + 1;
            awardWorldExp(st, 12);
            saveWorldState(st);
            const bonusTag = isAffinity ? ' (โบนัสโซนอาชีพ +1 ชิ้น!)' : '';
            showToast(`🧭 ${petName} สำรวจ${zone.name} พบ: ${found.join(', ')} (+12 EXP)${bonusTag}`, 'success');
            renderGatherTab();
            updateWorldHeader();
        },
        craftItem(recipeId) {
            const recipe = ALL_CRAFT_ITEMS[recipeId];
            if (!recipe) return;
            const { st, w } = getWorldState();
            const petName = getPetDisplayName(st);
            if ((st.hp || 0) <= 0) {
                showToast(`${petName} ตุยอยู่ ต้องชุบชีวิตก่อนผลิตสินค้าครับ!`, 'error');
                return;
            }
            for (const [mId, qty] of Object.entries(recipe.req)) {
                if (getOwnedQty(w, mId) < qty) {
                    showToast('วัตถุดิบหรือสินค้าตั้งต้นไม่เพียงพอครับ', 'warning');
                    return;
                }
            }
            for (const [mId, qty] of Object.entries(recipe.req)) {
                addOwnedQty(w, mId, -qty);
            }
            w.inventory[recipeId] = (w.inventory[recipeId] || 0) + 1;
            awardWorldExp(st, 18);
            saveWorldState(st);
            showToast(`🔨 ${petName} ผลิต "${recipe.icon} ${recipe.name}" สำเร็จ! (+18 EXP)`, 'success');
            renderProfTab();
            updateWorldHeader();
        },
        useCraftedItem(itemId) {
            const item = ALL_CRAFT_ITEMS[itemId];
            if (!item) return;
            const { st, w } = getWorldState();
            const petName = getPetDisplayName(st);
            if ((st.hp || 0) <= 0) {
                showToast(`${petName} ตุยอยู่ ต้องชุบชีวิตในหน้า "ดูแลน้อง" ก่อนใช้งานไอเทมครับ!`, 'error');
                return;
            }
            if (!w.inventory[itemId] || w.inventory[itemId] <= 0) return;

            w.inventory[itemId] -= 1;
            const ef = item.effect || {};
            if (ef.hp) st.hp = Math.min(100, (st.hp || 0) + ef.hp);
            if (ef.mood) st.mood = Math.min(100, (st.mood || 0) + ef.mood);
            if (ef.exp) awardWorldExp(st, ef.exp);
            if (ef.coins) st.coins = (st.coins || 0) + ef.coins;

            saveWorldState(st);
            XrayAssistant.triggerEmote('happy', item.icon);
            showToast(`✨ ${petName} ใช้งาน "${item.name}" สำเร็จ (${item.desc})!`, 'success');
            const worldModal = document.getElementById('xrayWorldModal');
            if (worldModal && !worldModal.classList.contains('hidden') && currentWorldTab === 'gather') {
                renderGatherTab();
            }
            updateWorldHeader();
        },
        async listOnMarket(itemId) {
            if (!isMarketOpenNow()) { showToast('ตลาดปิดทำการครับ (เปิด 05:00 – 22:00 น.)', 'warning'); return; }
            if (!navigator.onLine || (typeof currentUser === 'undefined' || !currentUser)) { showToast('ต้องเชื่อมต่ออินเทอร์เน็ตก่อนวางขายครับ', 'error'); return; }
            const item = getMarketItemMeta(itemId);
            if (!item) return;
            const { st, w } = getWorldState();
            if (getOwnedQty(w, itemId) <= 0) return;

            const priceStr = prompt(`ตั้งราคาเสนอขาย (Ask) "${item.name}" (2 – 40 เหรียญ 🪙):`, '10');
            if (priceStr === null) return;
            const price = Math.floor(Number(priceStr));
            if (!price || price < 2 || price > 40) {
                showToast('กรุณาตั้งราคาเป็นตัวเลขระหว่าง 2 – 40 เหรียญครับ', 'warning');
                return;
            }

            await withActionLock('worldListMarket', async () => {
                const listingId = generateId('mkt');
                const petName = getPetDisplayName(st);
                await fsSet(WORLD_COL.MARKET, listingId, {
                    id: listingId,
                    orderType: 'ask',
                    ownerId: currentUser.id,
                    sellerId: currentUser.id,
                    sellerName: petName,
                    itemId: item.id,
                    itemName: item.name,
                    itemIcon: item.icon,
                    itemDesc: item.desc,
                    price: price,
                    status: 'open',
                    tradingDate: getLocalDateStr(),
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });
                addOwnedQty(w, itemId, -1);
                saveWorldState(st);
                marketCache.ts = 0; // ล้างแคชตลาดเพื่อให้เห็นของที่เพิ่งลงขายทันทีเมื่อสลับแท็บ
                showToast(`🏪 ${petName} ตั้งเสนอขาย "${item.name}" ราคา ${price} 🪙 ในตลาดเรียบร้อย!`, 'success');
                renderGatherTab();
            });
        },
        async cancelListing(listingId) {
            if (!navigator.onLine || (typeof currentUser === 'undefined' || !currentUser)) return;
            await withActionLock(`worldCancel_${listingId}`, async () => {
                const ref = fs.collection(WORLD_COL.MARKET).doc(listingId);
                let returnedData = null;
                await withFsTimeout(fs.runTransaction(async (tx) => {
                    const doc = await tx.get(ref);
                    const d = doc.exists ? doc.data() : null;
                    if (!d || d.status !== 'open' || (d.ownerId || d.sellerId) !== currentUser.id) throw new Error('NOT_AVAILABLE');
                    returnedData = d;
                    tx.delete(ref);
                }), 8000);

                if (returnedData) {
                    const { st, w } = getWorldState();
                    if (returnedData.orderType === 'bid') {
                        st.coins = (st.coins || 0) + Number(returnedData.price || 0);
                        saveWorldState(st);
                        showToast(`ยกเลิกการตั้งรับซื้อและคืนเหรียญ +${returnedData.price} 🪙 แล้ว`, 'success');
                    } else {
                        addOwnedQty(w, returnedData.itemId, 1);
                        saveWorldState(st);
                        showToast('ยกเลิกการขายและคืนสินค้าเข้ากระเป๋าแล้ว', 'success');
                    }
                }
                updateWorldHeader();
                loadMarketTab(true);
            });
        },
        async buyListing(listingId) {
            if (!isMarketOpenNow()) { showToast('ตลาดปิดทำการครับ (เปิด 05:00 – 22:00 น.)', 'warning'); return; }
            if (!navigator.onLine || (typeof currentUser === 'undefined' || !currentUser)) { showToast('ต้องเชื่อมต่ออินเทอร์เน็ตก่อนซื้อครับ', 'error'); return; }
            const { st, w } = getWorldState();

            await withActionLock(`worldBuy_${listingId}`, async () => {
                const ref = fs.collection(WORLD_COL.MARKET).doc(listingId);
                let boughtData = null;
                try {
                    await withFsTimeout(fs.runTransaction(async (tx) => {
                        const doc = await tx.get(ref);
                        if (!doc.exists || doc.data().status !== 'open') throw new Error('SOLD_OUT');
                        const d = doc.data();
                        if ((d.ownerId || d.sellerId) === currentUser.id) throw new Error('OWN_ITEM');
                        if ((st.coins || 0) < d.price) throw new Error('NO_COINS');
                        boughtData = d;
                        const giftId = `mktpay_${listingId}`;
                        const giftRef = fs.collection(COL.PET_GIFTS).doc(giftId);
                        tx.update(ref, { status: 'filled', buyerId: currentUser.id, soldAt: firebase.firestore.FieldValue.serverTimestamp() });
                        tx.set(giftRef, {
                            id: giftId,
                            fromUserId: currentUser.id,
                            fromName: `ตลาดแผนก (${getPetDisplayName(st)} ซื้อ ${d.itemName})`,
                            toUserId: d.ownerId || d.sellerId,
                            type: 'coins',
                            coins: d.price,
                            hpBoost: 0,
                            timestamp: firebase.firestore.FieldValue.serverTimestamp()
                        });
                    }), 10000);
                } catch (err) {
                    if (err.message === 'SOLD_OUT') showToast('เสียดายจัง! สินค้าชิ้นนี้มีเพื่อนซื้อไปแล้วครับ', 'warning');
                    else if (err.message === 'NO_COINS') showToast('เหรียญไม่พอซื้อสินค้าชิ้นนี้ครับ', 'warning');
                    else handleFsError(err, 'ซื้อสินค้า');
                    loadMarketTab(true);
                    return;
                }

                st.coins -= boughtData.price;
                addOwnedQty(w, boughtData.itemId, 1);
                saveWorldState(st);
                const buyerPetName = getPetDisplayName(st);

                showToast(`🛍️ ${buyerPetName} ซื้อ "${boughtData.itemName}" สำเร็จ! เก็บเข้ากระเป๋าแล้ว`, 'success');
                updateWorldHeader();
                loadMarketTab(true);
            });
        },
        async placeBidOrder() {
            if (!isMarketOpenNow()) { showToast('ตลาดปิดทำการครับ (เปิด 05:00 – 22:00 น.)', 'warning'); return; }
            if (!navigator.onLine || (typeof currentUser === 'undefined' || !currentUser)) { showToast('ต้องเชื่อมต่ออินเทอร์เน็ตก่อนตั้งรับซื้อครับ', 'error'); return; }
            const itemId = document.getElementById('worldBidItemSelect')?.value;
            const price = Math.floor(Number(document.getElementById('worldBidPriceInput')?.value));
            const item = getMarketItemMeta(itemId);
            if (!item || !price || price < 2 || price > 40) {
                showToast('กรุณาตั้งราคาเสนอซื้อระหว่าง 2 – 40 เหรียญครับ', 'warning');
                return;
            }
            const { st } = getWorldState();
            if ((st.coins || 0) < price) { showToast('เหรียญไม่พอตั้งรับซื้อครับ', 'warning'); return; }

            await withActionLock('worldPlaceBid', async () => {
                const orderId = generateId('bid');
                const petName = getPetDisplayName(st);
                await fsSet(WORLD_COL.MARKET, orderId, {
                    id: orderId,
                    orderType: 'bid',
                    ownerId: currentUser.id,
                    sellerId: currentUser.id,
                    sellerName: petName,
                    itemId: item.id,
                    itemName: item.name,
                    itemIcon: item.icon,
                    itemDesc: item.desc,
                    price: price,
                    status: 'open',
                    tradingDate: getLocalDateStr(),
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });
                st.coins -= price;
                saveWorldState(st);
                showToast(`📈 ${petName} ตั้งรับซื้อ "${item.name}" ราคา ${price} 🪙 สำเร็จ!`, 'success');
                updateWorldHeader();
                loadMarketTab(true);
            });
        },
        async fillBidOrder(orderId) {
            if (!isMarketOpenNow()) { showToast('ตลาดปิดทำการครับ (เปิด 05:00 – 22:00 น.)', 'warning'); return; }
            if (!navigator.onLine || (typeof currentUser === 'undefined' || !currentUser)) { showToast('ต้องเชื่อมต่ออินเทอร์เน็ตก่อนขายครับ', 'error'); return; }
            const { st, w } = getWorldState();

            await withActionLock(`worldFillBid_${orderId}`, async () => {
                const ref = fs.collection(WORLD_COL.MARKET).doc(orderId);
                let bidData = null;
                try {
                    await withFsTimeout(fs.runTransaction(async (tx) => {
                        const doc = await tx.get(ref);
                        if (!doc.exists || doc.data().status !== 'open' || doc.data().orderType !== 'bid') throw new Error('NOT_OPEN');
                        const d = doc.data();
                        if ((d.ownerId || d.sellerId) === currentUser.id) throw new Error('OWN_ORDER');
                        if (getOwnedQty(w, d.itemId) <= 0) throw new Error('NO_ITEM');
                        bidData = d;
                        const giftId = `mktitem_${orderId}`;
                        const giftRef = fs.collection(COL.PET_GIFTS).doc(giftId);
                        tx.update(ref, { status: 'filled', buyerId: currentUser.id, soldAt: firebase.firestore.FieldValue.serverTimestamp() });
                        tx.set(giftRef, {
                            id: giftId,
                            fromUserId: currentUser.id,
                            fromName: `ตลาดแผนก (${getPetDisplayName(st)} ขาย ${d.itemName} ให้)`,
                            toUserId: d.ownerId || d.sellerId,
                            type: 'item',
                            itemId: d.itemId,
                            itemKind: isMaterialItem(d.itemId) ? 'material' : 'craft',
                            coins: 0,
                            hpBoost: 0,
                            timestamp: firebase.firestore.FieldValue.serverTimestamp()
                        });
                    }), 10000);
                } catch (err) {
                    if (err.message === 'NOT_OPEN') showToast('ออเดอร์รับซื้อนี้ถูกปิดไปแล้วครับ', 'warning');
                    else if (err.message === 'NO_ITEM') showToast('คุณไม่มีสินค้านี้ในกระเป๋าครับ', 'warning');
                    else handleFsError(err, 'ขายสินค้า');
                    loadMarketTab(true);
                    return;
                }

                addOwnedQty(w, bidData.itemId, -1);
                st.coins = (st.coins || 0) + Number(bidData.price);
                saveWorldState(st);

                const sellerPetName = getPetDisplayName(st);
                showToast(`💰 ${sellerPetName} ขาย "${bidData.itemName}" รับ +${bidData.price} 🪙 สำเร็จ!`, 'success');
                updateWorldHeader();
                loadMarketTab(true);
            });
        },
        
        openMysteryBox() {
            const { st, w } = getWorldState();
            const petName = getPetDisplayName(st);
            if ((st.hp || 0) <= 0) {
                showToast(`${petName} ตุยอยู่ ต้องชุบชีวิตก่อนเปิดกล่องสุ่มครับ!`, 'error');
                return;
            }
            if ((st.coins || 0) < 8) {
                showToast('เหรียญไม่พอครับ (ต้องการ 8 🪙)', 'warning');
                return;
            }
            st.coins -= 8;
            const theme = getCurrentSeasonTheme();
            const roll = Math.random();
            let msg = '';

            if (roll < 0.22) {
                if (!w.rareCollection) w.rareCollection = [];
                const existing = w.rareCollection.find(r => r.id === theme.rare.id);
                if (!existing) {
                    w.rareCollection.push({ id: theme.rare.id, name: theme.rare.name, icon: theme.rare.icon, count: 1 });
                    msg = `🎉 แจ็กพอต! ${petName} ได้รับของสะสมเทศกาล "${theme.rare.icon} ${theme.rare.name}" (+${theme.rare.exp} EXP) จัดวางในห้องโชว์แล้ว!`;
                } else {
                    existing.count = (existing.count || 1) + 1;
                    st.coins = (st.coins || 0) + 3;
                    msg = `🌟 แจ็กพอตซ้ำ! อัปเกรด "${theme.rare.icon} ${theme.rare.name}" เป็น ★${existing.count} (+${theme.rare.exp} EXP และคืน +3 🪙)!`;
                }
                awardWorldExp(st, theme.rare.exp);
                st.mood = Math.min(100, (st.mood || 80) + theme.rare.mood);
            } else if (roll < 0.68) {
                const matKeys = Object.keys(MATERIALS);
                const got = [];
                for (let i = 0; i < 4; i++) {
                    const k = matKeys[Math.floor(Math.random() * matKeys.length)];
                    w.materials[k] = (w.materials[k] || 0) + 1;
                    got.push(MATERIALS[k].icon + MATERIALS[k].name);
                }
                msg = `📦 ${petName} เปิดกล่องได้วัตถุดิบ 4 ชิ้น: ${got.join(', ')}!`;
            } else {
                awardWorldExp(st, 60);
                st.coins += 4;
                msg = `✨ ${petName} ได้รับโบนัส +60 EXP และเงินคืน +4 🪙!`;
            }

            saveWorldState(st);
            XrayAssistant.triggerEmote('happy', '🎁');
            showToast(msg, 'success');
            renderGachaTab();
            updateWorldHeader();
        }
    };

    // --- HOOK INTO XrayAssistant --- //
    function attachWorld() {
        if (!window.XrayAssistant || window.XrayAssistant._worldAttached) return;
        window.XrayAssistant._worldAttached = true;

        // ซิงก์คลาส CSS Lv.7 - Lv.10 บนตัวน้อง
        const origApplyVisual = XrayAssistant.applyPetStageVisual.bind(XrayAssistant);
        XrayAssistant.applyPetStageVisual = function () {
            const btn = document.getElementById('xrayMascotBtn');
            if (btn) btn.classList.remove('xray-stage-7', 'xray-stage-8', 'xray-stage-9', 'xray-stage-10');
            origApplyVisual();
            if (!document.getElementById('xrayWorldModal')?.classList.contains('hidden')) {
                updateWorldHeader();
            }
        };

        const origShow = XrayAssistant.show.bind(XrayAssistant);
        XrayAssistant.show = function () {
            origShow();
            injectWorldUI();
        };

        const origHide = XrayAssistant.hide.bind(XrayAssistant);
        XrayAssistant.hide = function () {
            XrayWorld.closeModal();
            origHide();
        };

        const origToggle = XrayAssistant.toggle.bind(XrayAssistant);
        XrayAssistant.toggle = function () {
            origToggle();
            injectWorldUI();
        };

        const origRename = XrayAssistant.renamePet.bind(XrayAssistant);
        XrayAssistant.renamePet = function () {
            origRename();
            updateWorldHeader();
        };

        const origReset = XrayAssistant.resetMyPet.bind(XrayAssistant);
        XrayAssistant.resetMyPet = async function () {
            await origReset();
            updateWorldHeader();
        };

        injectWorldUI();
        XrayAssistant.applyPetStageVisual();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', attachWorld);
    } else {
        attachWorld();
    }
})();