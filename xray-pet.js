// ==================== XRAY-PET.JS v1.0 (XrayAssistant + Pet + Shop + Friends + Chat Engine) ==================== //
window.XrayAssistant = {
    _dragInitialized: false,
    _wasDragged: false,
    _dismissedKey: null,
    memory: { lastDateStr: null, lastIntent: null, pendingActions: {}, convTopic: null, convTurns: 0, lastReplies: [] },

    _roamTimer: null,
    _isHovered: false,
    _isDragging: false,

    _chatterTimer: null,
    _chatterHideTimer: null,
    _cloudSyncVerified: false,
    _pendingPetInit: false,
    _petDocUnsub: null,
    _pendingCloudSync: false,
    _cloudPushInFlight: false,
    _cloudRetryCount: 0,
    _cloudRetryTimer: null,
    _lastGiftClaimMs: 0,
    _flushBound: false,

    _isHiddenByUser() {
        return currentUser ? localStorage.getItem(`lms_xray_hidden_${currentUser.id}`) === '1' : false;
    },
    setHiddenByUser(hidden) {
        if (!currentUser) return;
        localStorage.setItem(`lms_xray_hidden_${currentUser.id}`, hidden ? '1' : '0');
        const el = document.getElementById('xrayFloatingContainer');
        const win = document.getElementById('xrayChatWindow');
        const bubble = document.getElementById('xraySpeechBubble');
        if (hidden) {
            this.stopRoaming();
            this.stopChatter();
            if (win) win.classList.add('hidden');
            if (bubble) bubble.classList.add('hidden');
            if (el) el.classList.add('hidden');
            showToast('ซ่อนน้อง Xray ชั่วคราวแล้ว (กดปุ่ม "น้อง Xray" ในเมนูเพื่อเรียกกลับมาได้ตลอด)', 'success');
        } else {
            if (el) el.classList.remove('hidden');
            this.startRoaming();
            this.startChatter();
            this.updateSpeechBubble();
            showToast('เรียกน้อง Xray กลับมาแล้วครับ! 🐾', 'success');
        }
    },
    toggleHiddenByUser() {
        this.setHiddenByUser(!this._isHiddenByUser());
    },
    show() {
        const el = document.getElementById('xrayFloatingContainer');
        const petChip = document.getElementById('xrayPetChipBtn');
        if (petChip) petChip.classList.toggle('hidden', currentUser?.role === 'admin');
        this.bindCloudFlushEvents();
        this.initDrag();
        this.initPet();
        if (this._isHiddenByUser()) {
            if (el) el.classList.add('hidden');
            this.stopRoaming();
            this.stopChatter();
            return;
        }
        if (el) el.classList.remove('hidden');
        this.updateSpeechBubble();
        this.startRoaming();
        this.startChatter();
    },
    hide() {
        this.closePetModal();
        this.stopPetDocListener();
        if (this._cloudSyncTimer) { clearTimeout(this._cloudSyncTimer); this._cloudSyncTimer = null; }
        if (this._cloudRetryTimer) { clearTimeout(this._cloudRetryTimer); this._cloudRetryTimer = null; }
        this._pendingCloudSync = false;
        this._cloudRetryCount = 0;
        this._lastGiftClaimMs = 0;
        this.stopRoaming();
        this.stopChatter();
        const el = document.getElementById('xrayFloatingContainer');
        const win = document.getElementById('xrayChatWindow');
        const bubble = document.getElementById('xraySpeechBubble');
        if (win) win.classList.add('hidden');
        if (bubble) bubble.classList.add('hidden');
        if (el) el.classList.add('hidden');
        this._dismissedKey = null;
        this._friendsListCache = { ts: 0, list: [] };
        this._friendsById = {};
        this._visitingFriendId = null;
        this._friendsLastManualRefresh = 0;
        this._cloudSyncVerified = false;
        this._pendingPetInit = false;
        this.memory = { lastDateStr: null, lastIntent: null, pendingActions: {}, convTopic: null, convTurns: 0, lastReplies: [] };
    },

    // --- FULL VIRTUAL PET, COIN ECONOMY (MAX 10/DAY), HEALTH & 32-ITEM SHOP ---
    _petKey() {
        return `lms_xray_pet_v2_${currentUser ? currentUser.id : 'guest'}`;
    },
    PET_SPECIES: {
        cat: {
            name: 'แมว', icon: '🐱', limbColor: '#ffffff',
            tail: '<path class="xray-tail" d="M54 68 Q68 62 66 48 Q65 42 70 40" fill="none" stroke="#ffffff" stroke-width="6.5" stroke-linecap="round"/><path class="xray-tail" d="M54 68 Q68 62 66 48 Q65 42 70 40" fill="none" stroke="#cbd5e1" stroke-width="1.5" stroke-linecap="round"/>',
            head: '<path d="M21 28 L18 7 L35 18 Z" fill="#ffffff" stroke="#94a3b8" stroke-width="2" stroke-linejoin="round"/><path d="M59 28 L62 7 L45 18 Z" fill="#ffffff" stroke="#94a3b8" stroke-width="2" stroke-linejoin="round"/><path d="M22.5 24 L21 12.5 L31.5 19 Z" fill="#fda4af"/><path d="M57.5 24 L59 12.5 L48.5 19 Z" fill="#fda4af"/><ellipse cx="40" cy="31" rx="22" ry="18" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/>',
            face: '<ellipse cx="25" cy="35" rx="3.4" ry="2" fill="#fda4af" opacity="0.75"/><ellipse cx="55" cy="35" rx="3.4" ry="2" fill="#fda4af" opacity="0.75"/><polygon points="38.2,33.5 41.8,33.5 40,36" fill="#f43f5e"/><path d="M36.5 37 Q38.2 39.5 40 37 Q41.8 39.5 43.5 37" stroke="#334155" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M14 31 L22 32.5 M14 36 L22 35.5 M66 31 L58 32.5 M66 36 L58 35.5" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round"/>'
        },
        shiba: {
            name: 'ชิบะ', icon: '🐕', limbColor: '#f59e0b',
            tail: '<path class="xray-tail" d="M55 68 Q71 63 68 50 Q64 43 58 49" fill="none" stroke="#f59e0b" stroke-width="7.5" stroke-linecap="round"/><path class="xray-tail" d="M64 46 Q60 44 58 49" fill="none" stroke="#fef3c7" stroke-width="4" stroke-linecap="round"/>',
            head: '<path d="M20 26 L18 8 L34 17 Z" fill="#f59e0b" stroke="#b45309" stroke-width="2" stroke-linejoin="round"/><path d="M60 26 L62 8 L46 17 Z" fill="#f59e0b" stroke="#b45309" stroke-width="2" stroke-linejoin="round"/><path d="M22 23 L21 13 L31 18 Z" fill="#fef3c7"/><path d="M58 23 L59 13 L49 18 Z" fill="#fef3c7"/><ellipse cx="40" cy="31" rx="22" ry="18" fill="#f59e0b" stroke="#b45309" stroke-width="2"/><path d="M20 34 Q28 28 40 32 Q52 28 60 34 Q58 48 40 48 Q22 48 20 34 Z" fill="#fffbeb"/><ellipse cx="32" cy="23.5" rx="2.6" ry="1.5" fill="#fffbeb"/><ellipse cx="48" cy="23.5" rx="2.6" ry="1.5" fill="#fffbeb"/>',
            face: '<ellipse cx="25" cy="36" rx="3.4" ry="2" fill="#fda4af" opacity="0.65"/><ellipse cx="55" cy="36" rx="3.4" ry="2" fill="#fda4af" opacity="0.65"/><ellipse cx="40" cy="34.5" rx="3" ry="2" fill="#1e293b"/><path d="M35.5 38 Q40 42 44.5 38" stroke="#334155" stroke-width="1.7" fill="none" stroke-linecap="round"/>'
        },
        rabbit: {
            name: 'กระต่าย', icon: '🐰', limbColor: '#ffffff',
            tail: '<circle class="xray-tail" cx="59" cy="68" r="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.8"/>',
            head: '<ellipse cx="29" cy="11" rx="5.5" ry="13" transform="rotate(-10 29 11)" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/><ellipse cx="51" cy="11" rx="5.5" ry="13" transform="rotate(10 51 11)" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/><ellipse cx="29" cy="12" rx="2.8" ry="8.5" transform="rotate(-10 29 12)" fill="#fda4af"/><ellipse cx="51" cy="12" rx="2.8" ry="8.5" transform="rotate(10 51 12)" fill="#fda4af"/><ellipse cx="40" cy="31" rx="22" ry="18" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/>',
            face: '<ellipse cx="24.5" cy="35" rx="3.6" ry="2.2" fill="#fda4af" opacity="0.8"/><ellipse cx="55.5" cy="35" rx="3.6" ry="2.2" fill="#fda4af" opacity="0.8"/><ellipse cx="40" cy="34.2" rx="2.4" ry="1.6" fill="#f43f5e"/><path d="M36.5 37.5 Q38.2 39.8 40 37.5 Q41.8 39.8 43.5 37.5" stroke="#334155" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
        },
        bear: {
            name: 'หมี', icon: '🐻', limbColor: '#b47b56',
            tail: '<circle class="xray-tail" cx="59" cy="69" r="5" fill="#b47b56" stroke="#78350f" stroke-width="1.8"/>',
            head: '<circle cx="22" cy="16" r="7.5" fill="#b47b56" stroke="#78350f" stroke-width="2"/><circle cx="58" cy="16" r="7.5" fill="#b47b56" stroke="#78350f" stroke-width="2"/><circle cx="22" cy="16" r="4" fill="#fde68a"/><circle cx="58" cy="16" r="4" fill="#fde68a"/><ellipse cx="40" cy="31" rx="22" ry="18" fill="#b47b56" stroke="#78350f" stroke-width="2"/><ellipse cx="40" cy="36.5" rx="9.5" ry="6.8" fill="#fef3c7"/>',
            face: '<ellipse cx="24.5" cy="35" rx="3.2" ry="1.8" fill="#fda4af" opacity="0.65"/><ellipse cx="55.5" cy="35" rx="3.2" ry="1.8" fill="#fda4af" opacity="0.65"/><ellipse cx="40" cy="34.2" rx="3.2" ry="2.2" fill="#451a03"/><path d="M36 38 Q40 41 44 38" stroke="#451a03" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
        },
        penguin: {
            name: 'เพนกวิน', icon: '🐧', limbColor: '#334155',
            tail: '<polygon class="xray-tail" points="56,65 65,69 56,73" fill="#334155" stroke="#0f172a" stroke-width="1.5" stroke-linejoin="round"/>',
            head: '<ellipse cx="40" cy="31" rx="22" ry="18" fill="#334155" stroke="#0f172a" stroke-width="2"/><path d="M22 33 C22 22 33 20 40 26 C47 20 58 22 58 33 C58 44 49 48 40 48 C31 48 22 44 22 33 Z" fill="#ffffff"/>',
            face: '<ellipse cx="25" cy="35.5" rx="3.4" ry="2" fill="#fda4af" opacity="0.8"/><ellipse cx="55" cy="35.5" rx="3.4" ry="2" fill="#fda4af" opacity="0.8"/><polygon points="35.5,33.5 44.5,33.5 40,38.5" fill="#f59e0b" stroke="#b45309" stroke-width="1.2" stroke-linejoin="round"/>'
        }
    },
    PET_ACTIONS: [
        { key: 'pet', name: 'ลูบหัว', icon: '🐾', cost: 0, exp: 5, hp: 5, mood: 20, anim: 'happy', emoji: '💖', desc: 'ฟรี • เพิ่มอารมณ์ดี' },
        { key: 'feed', name: 'ให้อาหาร', icon: '🐟', cost: 0, exp: 8, hp: 20, mood: 15, anim: 'eat', emoji: '😋', desc: 'ฟรี • ฟื้นฟูสุขภาพ' },
        { key: 'walk', name: 'พาเดินเล่น', icon: '🚶', cost: 0, exp: 10, hp: 10, mood: 20, anim: 'walk', emoji: '🌳', desc: 'ฟรี • ผ่อนคลายใจ' },
        { key: 'exercise', name: 'ออกกำลังกาย', icon: '🏋️', cost: 0, exp: 12, hp: 15, mood: 10, anim: 'exercise', emoji: '💪', desc: 'ฟรี • แข็งแรง +EXP สูง' },
        { key: 'rest', name: 'พักผ่อน', icon: '☕', cost: 0, exp: 6, hp: 15, mood: 15, anim: 'rest', emoji: '🌿', desc: 'ฟรี • ลดความเหนื่อยล้า' },
        { key: 'sleep', name: 'นอนหลับ', icon: '😴', cost: 0, exp: 6, hp: 25, mood: 10, anim: 'sleep', emoji: '💤', desc: 'ฟรี • ฟื้น HP สูงสุด' }
    ],
    SHOP_ITEMS: [
        // 1. ยาและฟื้นชีพ (2 รายการ)
        { id: 'med_heal', name: 'ยารักษาไข้', cat: 'consumable', price: 5, icon: '💊', desc: 'รักษาอาการป่วย +50 HP' },
        { id: 'med_revive', name: 'น้ำยาชุบชีวิต', cat: 'consumable', price: 10, icon: '✨', desc: 'ชุบชีวิตน้องตอนตุย (ฟื้น 60 HP)' },
        // 2. หมวก/ศีรษะ (8 รายการ)
        { id: 'h_cap', name: 'หมวกแก๊ปรังสี', cat: 'head', price: 8, icon: '🧢', svg: '<path d="M22 18 Q40 8 58 18 Z" fill="#2563eb"/><rect x="18" y="17" width="44" height="4" rx="2" fill="#1d4ed8"/>' },
        { id: 'h_nurse', name: 'หมวกพยาบาลจิ๋ว', cat: 'head', price: 10, icon: '⛑️', svg: '<path d="M28 16 L32 8 L48 8 L52 16 Z" fill="#fff" stroke="#cbd5e1" stroke-width="1.5"/><path d="M38 10 V14 M36 12 H40" stroke="#ef4444" stroke-width="2"/>' },
        { id: 'h_beanie', name: 'ไหมพรมกันหนาว', cat: 'head', price: 10, icon: '🧶', svg: '<path d="M24 18 Q40 5 56 18 Z" fill="#f43f5e"/><circle cx="40" cy="7" r="3.5" fill="#fda4af"/>' },
        { id: 'h_bow', name: 'โบว์แดงน่ารัก', cat: 'head', price: 8, icon: '🎀', svg: '<polygon points="40,14 31,9 31,19" fill="#ec4899"/><polygon points="40,14 49,9 49,19" fill="#ec4899"/><circle cx="40" cy="14" r="2.5" fill="#be185d"/>' },
        { id: 'h_grad', name: 'หมวกรับปริญญา', cat: 'head', price: 15, icon: '🎓', svg: '<polygon points="40,5 58,12 40,18 22,12" fill="#1e293b"/><line x1="55" y1="12" x2="55" y2="21" stroke="#facc15" stroke-width="1.8"/>' },
        { id: 'h_halo', name: 'วงแหวนเทวดา', cat: 'head', price: 18, icon: '😇', svg: '<ellipse cx="40" cy="5" rx="13" ry="3.5" fill="none" stroke="#fde047" stroke-width="2.5"/>' },
        { id: 'h_wizard', name: 'หมวกพ่อมด', cat: 'head', price: 20, icon: '🧙', svg: '<polygon points="40,1 55,17 25,17" fill="#6d28d9"/><ellipse cx="40" cy="17" rx="19" ry="3" fill="#4c1d95"/>' },
        { id: 'h_flower', name: 'ดอกไม้ทัดหู', cat: 'head', price: 6, icon: '🌸', svg: '<circle cx="56" cy="18" r="4.5" fill="#f9a8d4"/><circle cx="56" cy="18" r="2" fill="#facc15"/>' },
        // 3. แว่นตา (6 รายการ)
        { id: 'e_lead', name: 'แว่นตะกั่วกันรังสี', cat: 'eye', price: 10, icon: '🥽', svg: '<rect x="24" y="24" width="14" height="10" rx="3" fill="#38bdf8" fill-opacity="0.35" stroke="#0284c7" stroke-width="1.8"/><rect x="42" y="24" width="14" height="10" rx="3" fill="#38bdf8" fill-opacity="0.35" stroke="#0284c7" stroke-width="1.8"/><line x1="38" y1="29" x2="42" y2="29" stroke="#0284c7" stroke-width="1.8"/>' },
        { id: 'e_sun', name: 'แว่นกันแดดเท่ๆ', cat: 'eye', price: 12, icon: '🕶️', svg: '<rect x="24" y="25" width="14" height="8" rx="2" fill="#0f172a"/><rect x="42" y="25" width="14" height="8" rx="2" fill="#0f172a"/><line x1="38" y1="28" x2="42" y2="28" stroke="#0f172a" stroke-width="2"/>' },
        { id: 'e_round', name: 'แว่นกลมเด็กเนิร์ด', cat: 'eye', price: 10, icon: '👓', svg: '<circle cx="31" cy="29" r="6" fill="none" stroke="#334155" stroke-width="1.8"/><circle cx="49" cy="29" r="6" fill="none" stroke="#334155" stroke-width="1.8"/><line x1="37" y1="29" x2="43" y2="29" stroke="#334155" stroke-width="1.5"/>' },
        { id: 'e_heart', name: 'แว่นตาหัวใจ', cat: 'eye', price: 14, icon: '😍', svg: '<circle cx="31" cy="29" r="5.5" fill="#fb7185" fill-opacity="0.5" stroke="#e11d48" stroke-width="1.6"/><circle cx="49" cy="29" r="5.5" fill="#fb7185" fill-opacity="0.5" stroke="#e11d48" stroke-width="1.6"/>' },
        { id: 'e_cyber', name: 'แว่นไซเบอร์ PACS', cat: 'eye', price: 22, icon: '🤖', svg: '<rect x="23" y="25" width="34" height="7" rx="3" fill="#06b6d4" fill-opacity="0.7" stroke="#0891b2" stroke-width="1.5"/>' },
        { id: 'e_star', name: 'แว่นดาวประกาย', cat: 'eye', price: 16, icon: '🤩', svg: '<polygon points="31,23 33,28 38,28 34,31 35,36 31,33 27,36 28,31 24,28 29,28" fill="#facc15" fill-opacity="0.7" stroke="#ca8a04"/><polygon points="49,23 51,28 56,28 52,31 53,36 49,33 45,36 46,31 42,28 47,28" fill="#facc15" fill-opacity="0.7" stroke="#ca8a04"/>' },
        // 4. ชุด/ผ้าพันคอ (6 รายการ)
        { id: 'b_thyroid', name: 'ปลอกคอกันไทรอยด์', cat: 'body', price: 12, icon: '🛡️', svg: '<rect x="26" y="42" width="28" height="8" rx="4" fill="#0ea5e9" stroke="#0369a1" stroke-width="1.5"/>' },
        { id: 'b_scarf', name: 'ผ้าพันคอสีแดง', cat: 'body', price: 10, icon: '🧣', svg: '<rect x="25" y="43" width="30" height="7" rx="3.5" fill="#ef4444"/><rect x="44" y="47" width="7" height="14" rx="2" fill="#dc2626"/>' },
        { id: 'b_tie', name: 'เนคไทคุณหมอ', cat: 'body', price: 10, icon: '👔', svg: '<polygon points="40,46 37,51 40,63 43,51" fill="#1e293b"/>' },
        { id: 'b_apron_pink', name: 'ชุดตะกั่วสีชมพู', cat: 'body', price: 16, icon: '💗', svg: '<path d="M28 47 L31 47 L31 52 L49 52 L49 47 L52 47 L55 75 Q40 78 25 75 Z" fill="#ec4899" stroke="#f9a8d4" stroke-width="1.5"/>' },
        { id: 'b_apron_mint', name: 'ชุดตะกั่วสีมิ้นต์', cat: 'body', price: 16, icon: '💚', svg: '<path d="M28 47 L31 47 L31 52 L49 52 L49 47 L52 47 L55 75 Q40 78 25 75 Z" fill="#10b981" stroke="#6ee7b7" stroke-width="1.5"/>' },
        { id: 'b_cape', name: 'ผ้าคลุมฮีโร่รังสี', cat: 'body', price: 24, icon: '🦸', svg: '<path d="M24 47 L12 72 L24 72 Z M56 47 L68 72 L56 72 Z" fill="#dc2626"/>' },
        // 5. อุปกรณ์ถือ (6 รายการ)
        { id: 'x_film', name: 'แผ่นฟิล์มเอกซเรย์', cat: 'hand', price: 12, icon: '🩻', svg: '<rect x="4" y="46" width="14" height="18" rx="2" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5"/><path d="M8 52 H14 M8 56 H14 M11 50 V60" stroke="#e2e8f0" stroke-width="1.2"/>' },
        { id: 'x_coffee', name: 'แก้วกาแฟเวรเช้า', cat: 'hand', price: 8, icon: '☕', svg: '<rect x="61" y="53" width="10" height="11" rx="2" fill="#fff" stroke="#78350f" stroke-width="1.5"/><rect x="61" y="56" width="10" height="4" fill="#d97706"/>' },
        { id: 'x_boba', name: 'ชานมไข่มุกฮีลใจ', cat: 'hand', price: 10, icon: '🧋', svg: '<rect x="61" y="51" width="10" height="14" rx="2" fill="#fde68a" stroke="#b45309" stroke-width="1.3"/><line x1="66" y1="46" x2="66" y2="55" stroke="#0f172a" stroke-width="1.8"/>' },
        { id: 'x_wand', name: 'คทาวิเศษ', cat: 'hand', price: 18, icon: '🪄', svg: '<line x1="63" y1="64" x2="72" y2="44" stroke="#a855f7" stroke-width="2.2"/><circle cx="72" cy="44" r="3.5" fill="#facc15"/>' },
        { id: 'x_steth', name: 'หูฟังแพทย์', cat: 'hand', price: 14, icon: '🩺', svg: '<path d="M29 46 Q40 60 51 46" fill="none" stroke="#334155" stroke-width="2.2"/><circle cx="40" cy="58" r="3" fill="#94a3b8"/>' },
        { id: 'x_fish', name: 'ปลาทูคู่ใจ', cat: 'hand', price: 8, icon: '🐟', svg: '<ellipse cx="11" cy="59" rx="7" ry="3.5" fill="#60a5fa"/><polygon points="4,59 0,55 0,63" fill="#3b82f6"/>' },
        // 6. ออร่า/เอฟเฟกต์ (4 รายการ)
        { id: 'a_sparkle', name: 'ออร่าดาววิ้งค์', cat: 'aura', price: 20, icon: '✨', svg: '<circle cx="12" cy="18" r="2" fill="#facc15"/><circle cx="68" cy="22" r="2.5" fill="#38bdf8"/><circle cx="14" cy="42" r="1.8" fill="#f472b6"/>' },
        { id: 'a_heart', name: 'ออร่าหัวใจฟู', cat: 'aura', price: 22, icon: '💕', svg: '<circle cx="13" cy="20" r="3" fill="#fb7185" opacity="0.8"/><circle cx="67" cy="25" r="3" fill="#f43f5e" opacity="0.8"/>' },
        { id: 'a_rad', name: 'ออร่ารังสีสีเขียว', cat: 'aura', price: 25, icon: '☢️', svg: '<circle cx="40" cy="48" r="36" fill="none" stroke="#22c55e" stroke-width="2" stroke-dasharray="6 4" opacity="0.65"/>' },
        { id: 'a_rainbow', name: 'ออร่าสายรุ้งเซน', cat: 'aura', price: 30, icon: '🌈', svg: '<path d="M8 45 A32 32 0 0 1 72 45" fill="none" stroke="#f43f5e" stroke-width="2" opacity="0.5"/><path d="M12 45 A28 28 0 0 1 68 45" fill="none" stroke="#38bdf8" stroke-width="2" opacity="0.5"/>' }
    ],
    FESTIVAL_ITEMS: [
        // 1. ปีใหม่ (28 ธ.ค. – 5 ม.ค.)
        { id: 'f_ny_hat', name: 'หมวกปาร์ตี้ปีใหม่', cat: 'head', isFestival: true, festName: 'ปีใหม่', months: [[12,28,31],[1,1,5]], price: 12, icon: '🎉', desc: 'ชุดเทศกาลปีใหม่', svg: '<polygon points="40,2 52,17 28,17" fill="#ec4899" stroke="#facc15" stroke-width="1.5"/><circle cx="40" cy="2" r="3" fill="#facc15"/>' },
        { id: 'f_ny_aura', name: 'ออร่าพลุปีใหม่', cat: 'aura', isFestival: true, festName: 'ปีใหม่', months: [[12,28,31],[1,1,5]], price: 15, icon: '🎆', desc: 'ชุดเทศกาลปีใหม่', svg: '<circle cx="14" cy="18" r="3" fill="#facc15"/><circle cx="66" cy="16" r="3.5" fill="#f43f5e"/><circle cx="68" cy="36" r="2.5" fill="#38bdf8"/>' },
        // 2. ตรุษจีน (20 ม.ค. – 20 ก.พ.)
        { id: 'f_cny_hat', name: 'หมวกจีนมงคล', cat: 'head', isFestival: true, festName: 'ตรุษจีน', months: [[1,20,31],[2,1,20]], price: 14, icon: '🧧', desc: 'ชุดเทศกาลตรุษจีน', svg: '<path d="M24 18 Q40 6 56 18 Z" fill="#dc2626" stroke="#facc15" stroke-width="1.5"/><circle cx="40" cy="9" r="3.5" fill="#facc15"/>' },
        { id: 'f_cny_hand', name: 'ซองอั่งเปาเรียกทรัพย์', cat: 'hand', isFestival: true, festName: 'ตรุษจีน', months: [[1,20,31],[2,1,20]], price: 10, icon: '🏮', desc: 'ชุดเทศกาลตรุษจีน', svg: '<rect x="61" y="50" width="11" height="15" rx="2" fill="#dc2626" stroke="#facc15" stroke-width="1.4"/><circle cx="66.5" cy="57.5" r="2.2" fill="#facc15"/>' },
        // 3. วาเลนไทน์ (10 ก.พ. – 18 ก.พ.)
        { id: 'f_val_head', name: 'ที่คาดผมหัวใจคู่', cat: 'head', isFestival: true, festName: 'วาเลนไทน์', months: [[2,10,18]], price: 12, icon: '💘', desc: 'ชุดเทศกาลวาเลนไทน์', svg: '<path d="M26 17 Q40 8 54 17" fill="none" stroke="#f43f5e" stroke-width="2"/><circle cx="32" cy="9" r="3.5" fill="#fb7185"/><circle cx="48" cy="9" r="3.5" fill="#fb7185"/>' },
        { id: 'f_val_hand', name: 'ช่อกุหลาบฮีลใจ', cat: 'hand', isFestival: true, festName: 'วาเลนไทน์', months: [[2,10,18]], price: 10, icon: '🌹', desc: 'ชุดเทศกาลวาเลนไทน์', svg: '<line x1="65" y1="64" x2="68" y2="49" stroke="#16a34a" stroke-width="2"/><circle cx="68" cy="48" r="4.5" fill="#e11d48"/>' },
        // 4. สงกรานต์ (10 เม.ย. – 18 เม.ย.)
        { id: 'f_sk_body', name: 'เสื้อลายดอกสงกรานต์', cat: 'body', isFestival: true, festName: 'สงกรานต์', months: [[4,10,18]], price: 14, icon: '🌺', desc: 'ชุดเทศกาลสงกรานต์', svg: '<path d="M26 47 L54 47 L56 75 Q40 78 24 75 Z" fill="#0ea5e9"/><circle cx="34" cy="56" r="3" fill="#fde047"/><circle cx="46" cy="64" r="3.5" fill="#f472b6"/><circle cx="35" cy="68" r="2.5" fill="#ffffff"/>' },
        { id: 'f_sk_hand', name: 'ปืนฉีดน้ำจิ๋ว', cat: 'hand', isFestival: true, festName: 'สงกรานต์', months: [[4,10,18]], price: 12, icon: '🔫', desc: 'ชุดเทศกาลสงกรานต์', svg: '<rect x="59" y="54" width="15" height="6" rx="2" fill="#22c55e"/><rect x="61" y="59" width="4" height="6" rx="1" fill="#facc15"/><circle cx="66" cy="52" r="3" fill="#38bdf8"/>' },
        // 5. ฮาโลวีน (25 ต.ค. – 2 พ.ย.)
        { id: 'f_hl_head', name: 'หมวกฟักทองฮาโลวีน', cat: 'head', isFestival: true, festName: 'ฮาโลวีน', months: [[10,25,31],[11,1,2]], price: 14, icon: '🎃', desc: 'ชุดเทศกาลฮาโลวีน', svg: '<ellipse cx="40" cy="13" rx="13" ry="7" fill="#f97316" stroke="#c2410c" stroke-width="1.5"/><rect x="38.5" y="4" width="3" height="4" fill="#15803d"/>' },
        { id: 'f_hl_body', name: 'ผ้าคลุมแวมไพร์', cat: 'body', isFestival: true, festName: 'ฮาโลวีน', months: [[10,25,31],[11,1,2]], price: 16, icon: '🦇', desc: 'ชุดเทศกาลฮาโลวีน', svg: '<path d="M23 46 L10 74 L24 72 Z M57 46 L70 74 L56 72 Z" fill="#1e1b4b" stroke="#dc2626" stroke-width="1.2"/>' },
        // 6. ลอยกระทง (1 พ.ย. – 30 พ.ย.)
        { id: 'f_lk_head', name: 'ปิ่นทองชุดไทย', cat: 'head', isFestival: true, festName: 'ลอยกระทง', months: [[11,1,30]], price: 14, icon: '👑', desc: 'ชุดเทศกาลลอยกระทง', svg: '<polygon points="40,2 47,16 33,16" fill="#facc15" stroke="#b45309" stroke-width="1.4"/><circle cx="40" cy="11" r="2" fill="#ef4444"/>' },
        { id: 'f_lk_hand', name: 'กระทงดอกบัวจิ๋ว', cat: 'hand', isFestival: true, festName: 'ลอยกระทง', months: [[11,1,30]], price: 12, icon: '🪷', desc: 'ชุดเทศกาลลอยกระทง', svg: '<ellipse cx="66" cy="61" rx="8" ry="4" fill="#16a34a"/><path d="M60 60 L66 53 L72 60 Z" fill="#f472b6"/><circle cx="66" cy="52" r="2" fill="#fde047"/>' },
        // 7. คริสต์มาส (18 ธ.ค. – 27 ธ.ค.)
        { id: 'f_xm_head', name: 'หมวกซานต้า', cat: 'head', isFestival: true, festName: 'คริสต์มาส', months: [[12,18,27]], price: 14, icon: '🎅', desc: 'ชุดเทศกาลคริสต์มาส', svg: '<path d="M24 18 Q40 2 56 16 Z" fill="#dc2626"/><rect x="22" y="16" width="36" height="4.5" rx="2.2" fill="#ffffff"/><circle cx="56" cy="14" r="3.5" fill="#ffffff"/>' },
        { id: 'f_xm_hand', name: 'ไม้เท้าลูกกวาด', cat: 'hand', isFestival: true, festName: 'คริสต์มาส', months: [[12,18,27]], price: 10, icon: '🍬', desc: 'ชุดเทศกาลคริสต์มาส', svg: '<path d="M65 65 V50 Q65 45 70 46 Q73 47 72 51" fill="none" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>' }
    ],
    HOME_ROOMS: [
        {
            id: 'bath', name: 'ห้องน้ำ', icon: '🛁',
            bgSvg: '<rect x="0" y="0" width="320" height="122" fill="#e0f2fe"/><path d="M0 30 H320 M0 60 H320 M0 90 H320 M40 0 V122 M80 0 V122 M120 0 V122 M160 0 V122 M200 0 V122 M240 0 V122 M280 0 V122" stroke="#bae6fd" stroke-width="1" opacity="0.6"/><rect x="0" y="122" width="320" height="58" fill="#cbd5e1"/><path d="M0 122 H320" stroke="#94a3b8" stroke-width="2"/><path d="M0 150 H320 M64 122 V180 M128 122 V180 M192 122 V180 M256 122 V180" stroke="#94a3b8" stroke-width="1" opacity="0.45"/>'
        },
        {
            id: 'bed', name: 'ห้องนอน', icon: '🛏️',
            bgSvg: '<rect x="0" y="0" width="320" height="122" fill="#f5f3ff"/><rect x="0" y="114" width="320" height="8" fill="#ddd6fe"/><rect x="0" y="122" width="320" height="58" fill="#d6b48c"/><path d="M0 122 H320" stroke="#b08968" stroke-width="2"/><path d="M0 142 H320 M0 162 H320" stroke="#b08968" stroke-width="1" opacity="0.45"/>'
        },
        {
            id: 'kitchen', name: 'ห้องครัว', icon: '🍳',
            bgSvg: '<rect x="0" y="0" width="320" height="122" fill="#fefce8"/><rect x="0" y="72" width="320" height="50" fill="#fef3c7"/><path d="M0 72 H320 M0 97 H320 M40 72 V122 M80 72 V122 M120 72 V122 M160 72 V122 M200 72 V122 M240 72 V122 M280 72 V122" stroke="#fde68a" stroke-width="1"/><rect x="0" y="122" width="320" height="58" fill="#e7e5e4"/><path d="M0 122 H320" stroke="#a8a29e" stroke-width="2"/>'
        },
        {
            id: 'living', name: 'ห้องรับแขก', icon: '🛋️',
            bgSvg: '<rect x="0" y="0" width="320" height="122" fill="#ecfdf5"/><rect x="0" y="114" width="320" height="8" fill="#a7f3d0"/><rect x="0" y="122" width="320" height="58" fill="#deb887"/><path d="M0 122 H320" stroke="#a16207" stroke-width="2" opacity="0.5"/><path d="M0 144 H320 M0 164 H320" stroke="#a16207" stroke-width="1" opacity="0.28"/>'
        },
        {
            id: 'work', name: 'ห้องทำงาน', icon: '💻',
            bgSvg: '<rect x="0" y="0" width="320" height="122" fill="#f1f5f9"/><rect x="0" y="114" width="320" height="8" fill="#cbd5e1"/><rect x="0" y="122" width="320" height="58" fill="#94a3b8"/><path d="M0 122 H320" stroke="#64748b" stroke-width="2"/><path d="M0 152 H320" stroke="#64748b" stroke-width="1" opacity="0.35"/>'
        },
        {
            id: 'showcase', name: 'ห้องโชว์ของสะสม', icon: '🏆', isShowcase: true,
            bgSvg: '<rect x="0" y="0" width="320" height="122" fill="#1e1b4b"/><rect x="0" y="114" width="320" height="8" fill="#4338ca"/><rect x="0" y="122" width="320" height="58" fill="#312e81"/><path d="M0 122 H320" stroke="#818cf8" stroke-width="2"/><rect x="20" y="34" width="280" height="6" rx="3" fill="#f59e0b" opacity="0.85"/><rect x="20" y="84" width="280" height="6" rx="3" fill="#f59e0b" opacity="0.85"/>'
        }
    ],
    HOME_ITEMS: [
        // 1. ห้องน้ำ (5 ชิ้น)
        { id: 'rm_bath_1', room: 'bath', name: 'อ่างอาบน้ำฟองสบู่', cat: 'home', price: 14, icon: '🛁', desc: 'ห้องน้ำ • แช่น้ำอุ่นคลายล้า', layer: 'back', svg: '<rect x="14" y="96" width="96" height="36" rx="14" fill="#ffffff" stroke="#64748b" stroke-width="2"/><rect x="10" y="92" width="104" height="8" rx="4" fill="#f8fafc" stroke="#64748b" stroke-width="1.8"/><circle cx="34" cy="89" r="7" fill="#ffffff" stroke="#bae6fd" stroke-width="1.5"/><circle cx="48" cy="86" r="9" fill="#ffffff" stroke="#bae6fd" stroke-width="1.5"/><circle cx="66" cy="88" r="8" fill="#ffffff" stroke="#bae6fd" stroke-width="1.5"/><circle cx="82" cy="90" r="6" fill="#ffffff" stroke="#bae6fd" stroke-width="1.5"/>' },
        { id: 'rm_bath_2', room: 'bath', name: 'ฝักบัวเรนชาวเวอร์', cat: 'home', price: 12, icon: '🚿', desc: 'ห้องน้ำ • สายน้ำชุ่มฉ่ำ', layer: 'back', svg: '<path d="M24 94 V28 Q24 18 36 18 H54" fill="none" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="56" cy="22" rx="12" ry="4" fill="#cbd5e1" stroke="#64748b" stroke-width="1.5"/><path d="M48 30 L46 44 M56 30 L56 46 M64 30 L66 44" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="3 3" stroke-linecap="round"/>' },
        { id: 'rm_bath_3', room: 'bath', name: 'กระจกไฟ LED', cat: 'home', price: 10, icon: '🪞', desc: 'ห้องน้ำ • ส่องหน้าใสหลังเลิกเวร', layer: 'back', svg: '<ellipse cx="256" cy="54" rx="28" ry="34" fill="#f0f9ff" stroke="#38bdf8" stroke-width="3"/><ellipse cx="256" cy="54" rx="24" ry="30" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="4 3"/><path d="M242 40 L254 28 M244 54 L264 34" stroke="#ffffff" stroke-width="2.2" opacity="0.85" stroke-linecap="round"/><rect x="226" y="94" width="60" height="8" rx="3" fill="#ffffff" stroke="#94a3b8" stroke-width="1.5"/>' },
        { id: 'rm_bath_4', room: 'bath', name: 'ต้นไม้ฟอกอากาศจิ๋ว', cat: 'home', price: 8, icon: '🪴', desc: 'ห้องน้ำ • เพิ่มความสดชื่น', layer: 'front', svg: '<polygon points="274,158 296,158 292,138 278,138" fill="#d97706" stroke="#92400e" stroke-width="1.5"/><ellipse cx="285" cy="126" rx="12" ry="14" fill="#22c55e" stroke="#15803d" stroke-width="1.5"/><ellipse cx="275" cy="132" rx="7" ry="10" transform="rotate(-25 275 132)" fill="#4ade80" stroke="#15803d" stroke-width="1.2"/><ellipse cx="295" cy="132" rx="7" ry="10" transform="rotate(25 295 132)" fill="#4ade80" stroke="#15803d" stroke-width="1.2"/>' },
        { id: 'rm_bath_5', room: 'bath', name: 'เป็ดยางเหลืองลอยน้ำ', cat: 'home', price: 8, icon: '🦆', desc: 'ห้องน้ำ • เพื่อนอาบน้ำสุดน่ารัก', layer: 'front', svg: '<ellipse cx="74" cy="148" rx="13" ry="8" fill="#facc15" stroke="#ca8a04" stroke-width="1.5"/><circle cx="82" cy="138" r="7" fill="#facc15" stroke="#ca8a04" stroke-width="1.5"/><polygon points="88,138 95,140 88,142" fill="#f97316"/><circle cx="84" cy="136.5" r="1.4" fill="#0f172a"/>' },

        // 2. ห้องนอน (5 ชิ้น)
        { id: 'rm_bed_1', room: 'bed', name: 'เตียงนุ่มผ้าห่มเมฆ', cat: 'home', price: 16, icon: '🛏️', desc: 'ห้องนอน • หลับสบายหลังลงเวรดึก', layer: 'back', svg: '<rect x="14" y="76" width="16" height="58" rx="4" fill="#92400e"/><rect x="26" y="100" width="96" height="32" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.8"/><rect x="30" y="92" width="24" height="12" rx="5" fill="#e0e7ff" stroke="#818cf8" stroke-width="1.4"/><path d="M52 100 H118 Q122 100 122 106 V132 H52 Z" fill="#a78bfa" stroke="#7c3aed" stroke-width="1.6"/>' },
        { id: 'rm_bed_2', room: 'bed', name: 'หน้าต่างชมดาว', cat: 'home', price: 12, icon: '🌌', desc: 'ห้องนอน • วิวยามค่ำคืนสุดผ่อนคลาย', layer: 'back', svg: '<rect x="218" y="20" width="76" height="62" rx="6" fill="#1e1b4b" stroke="#a78bfa" stroke-width="3"/><line x1="256" y1="20" x2="256" y2="82" stroke="#a78bfa" stroke-width="2.2"/><line x1="218" y1="51" x2="294" y2="51" stroke="#a78bfa" stroke-width="2.2"/><circle cx="238" cy="36" r="7" fill="#fef08a"/><circle cx="241" cy="34" r="6" fill="#1e1b4b"/><circle cx="274" cy="34" r="1.8" fill="#ffffff"/><circle cx="282" cy="44" r="1.4" fill="#fef08a"/><circle cx="234" cy="66" r="1.5" fill="#ffffff"/>' },
        { id: 'rm_bed_3', room: 'bed', name: 'โคมไฟพระจันทร์', cat: 'home', price: 10, icon: '🌙', desc: 'ห้องนอน • แสงอุ่นกล่อมนอน', layer: 'back', svg: '<rect x="234" y="106" width="38" height="28" rx="4" fill="#b45309" stroke="#78350f" stroke-width="1.6"/><circle cx="253" cy="92" r="13" fill="#fef08a" stroke="#facc15" stroke-width="2"/><circle cx="249" cy="89" r="2.2" fill="#fde047"/><circle cx="258" cy="95" r="3" fill="#fde047"/>' },
        { id: 'rm_bed_4', room: 'bed', name: 'พรมขนนุ่มพาสเทล', cat: 'home', price: 10, icon: '🧶', desc: 'ห้องนอน • นุ่มเท้าทุกก้าว', layer: 'back', svg: '<ellipse cx="160" cy="158" rx="76" ry="16" fill="#fbcfe8" stroke="#f472b6" stroke-width="2" stroke-dasharray="6 3"/><ellipse cx="160" cy="158" rx="58" ry="10" fill="#fce7f3"/>' },
        { id: 'rm_bed_5', room: 'bed', name: 'หมอนข้างตุ๊กตานุ่มนิ่ม', cat: 'home', price: 8, icon: '🧸', desc: 'ห้องนอน • กอดอุ่นฮีลใจ', layer: 'front', svg: '<rect x="24" y="142" width="54" height="20" rx="10" fill="#f9a8d4" stroke="#db2777" stroke-width="1.6"/><circle cx="38" cy="150" r="1.8" fill="#831843"/><circle cx="48" cy="150" r="1.8" fill="#831843"/><path d="M41 154 Q43 156.5 45 154" stroke="#831843" stroke-width="1.4" fill="none" stroke-linecap="round"/>' },

        // 3. ห้องครัว (5 ชิ้น)
        { id: 'rm_kit_1', room: 'kitchen', name: 'เคาน์เตอร์ครัวมินิมอล', cat: 'home', price: 14, icon: '🍽️', desc: 'ห้องครัว • ทำอาหารมื้ออร่อย', layer: 'back', svg: '<rect x="12" y="86" width="102" height="46" rx="4" fill="#ffffff" stroke="#94a3b8" stroke-width="1.8"/><rect x="10" y="82" width="106" height="8" rx="3" fill="#d97706"/><line x1="46" y1="90" x2="46" y2="132" stroke="#cbd5e1" stroke-width="1.5"/><line x1="80" y1="90" x2="80" y2="132" stroke="#cbd5e1" stroke-width="1.5"/><circle cx="28" cy="108" r="2.2" fill="#94a3b8"/><circle cx="63" cy="108" r="2.2" fill="#94a3b8"/>' },
        { id: 'rm_kit_2', room: 'kitchen', name: 'เครื่องชงกาแฟเอสเปรสโซ่', cat: 'home', price: 14, icon: '☕', desc: 'ห้องครัว • เติมคาเฟอีนก่อนเข้าเวร', layer: 'back', svg: '<rect x="24" y="54" width="32" height="28" rx="4" fill="#334155" stroke="#0f172a" stroke-width="1.6"/><rect x="29" y="64" width="22" height="14" rx="2" fill="#94a3b8"/><rect x="35" y="70" width="10" height="8" rx="2" fill="#ffffff"/><circle cx="33" cy="59" r="2" fill="#ef4444"/><circle cx="40" cy="59" r="2" fill="#22c55e"/>' },
        { id: 'rm_kit_3', room: 'kitchen', name: 'ตู้เย็นติดสติ๊กเกอร์', cat: 'home', price: 14, icon: '🧊', desc: 'ห้องครัว • เต็มไปด้วยของอร่อย', layer: 'back', svg: '<rect x="234" y="34" width="62" height="98" rx="8" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/><line x1="234" y1="74" x2="296" y2="74" stroke="#cbd5e1" stroke-width="2"/><rect x="242" y="48" width="4" height="16" rx="2" fill="#64748b"/><rect x="242" y="82" width="4" height="22" rx="2" fill="#64748b"/><circle cx="272" cy="50" r="5" fill="#facc15"/><rect x="262" y="86" width="16" height="12" rx="2" fill="#fda4af"/>' },
        { id: 'rm_kit_4', room: 'kitchen', name: 'โต๊ะทานข้าวไม้', cat: 'home', price: 12, icon: '🪑', desc: 'ห้องครัว • นั่งกินข้าวพร้อมหน้า', layer: 'front', svg: '<rect x="218" y="136" width="84" height="10" rx="3" fill="#b45309" stroke="#78350f" stroke-width="1.5"/><rect x="228" y="146" width="7" height="26" fill="#92400e"/><rect x="285" y="146" width="7" height="26" fill="#92400e"/>' },
        { id: 'rm_kit_5', room: 'kitchen', name: 'ชุดกาน้ำชาอุ่นใจ', cat: 'home', price: 8, icon: '🫖', desc: 'ห้องครัว • จิบชาหอมๆ ยามบ่าย', layer: 'front', svg: '<ellipse cx="256" cy="128" rx="12" ry="9" fill="#38bdf8" stroke="#0284c7" stroke-width="1.5"/><path d="M244 128 Q236 122 240 118" fill="none" stroke="#0284c7" stroke-width="2"/><path d="M268 124 Q276 124 274 130 Q272 134 266 132" fill="none" stroke="#0284c7" stroke-width="2"/><rect x="276" y="128" width="10" height="8" rx="2" fill="#ffffff" stroke="#0284c7" stroke-width="1.3"/>' },

        // 4. ห้องรับแขก (5 ชิ้น)
        { id: 'rm_liv_1', room: 'living', name: 'โซฟาเบดตัวใหญ่', cat: 'home', price: 16, icon: '🛋️', desc: 'ห้องรับแขก • นอนดูซีรีส์วันหยุด', layer: 'back', svg: '<rect x="14" y="84" width="100" height="46" rx="10" fill="#10b981" stroke="#047857" stroke-width="2"/><rect x="10" y="98" width="14" height="32" rx="6" fill="#059669" stroke="#047857" stroke-width="1.8"/><rect x="104" y="98" width="14" height="32" rx="6" fill="#059669" stroke="#047857" stroke-width="1.8"/><rect x="28" y="92" width="22" height="16" rx="5" fill="#fef08a" stroke="#eab308" stroke-width="1.4"/>' },
        { id: 'rm_liv_2', room: 'living', name: 'ทีวีจอแบนสมาร์ททีวี', cat: 'home', price: 16, icon: '📺', desc: 'ห้องรับแขก • เปิดหนังเรื่องโปรด', layer: 'back', svg: '<rect x="216" y="34" width="84" height="52" rx="5" fill="#0f172a" stroke="#475569" stroke-width="2.5"/><rect x="222" y="40" width="72" height="40" rx="2" fill="#38bdf8" opacity="0.35"/><polygon points="252,52 252,68 266,60" fill="#ffffff" opacity="0.9"/><rect x="248" y="86" width="20" height="8" fill="#475569"/><rect x="222" y="94" width="72" height="36" rx="4" fill="#92400e" stroke="#78350f" stroke-width="1.6"/>' },
        { id: 'rm_liv_3', room: 'living', name: 'ชั้นวางของสะสม', cat: 'home', price: 12, icon: '🏆', desc: 'ห้องรับแขก • โชว์รางวัลและตุ๊กตา', layer: 'back', svg: '<rect x="128" y="34" width="70" height="7" rx="3" fill="#b45309"/><circle cx="144" cy="26" r="6" fill="#facc15" stroke="#b45309" stroke-width="1.4"/><rect x="158" y="18" width="12" height="16" rx="2" fill="#fb7185"/><circle cx="182" cy="26" r="6" fill="#38bdf8"/>' },
        { id: 'rm_liv_4', room: 'living', name: 'นาฬิกาแขวนผนัง', cat: 'home', price: 8, icon: '🕰️', desc: 'ห้องรับแขก • เตือนเวลาพักผ่อน', layer: 'back', svg: '<circle cx="62" cy="42" r="18" fill="#ffffff" stroke="#0f766e" stroke-width="3"/><line x1="62" y1="42" x2="62" y2="30" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/><line x1="62" y1="42" x2="72" y2="45" stroke="#ef4444" stroke-width="1.8" stroke-linecap="round"/><circle cx="62" cy="42" r="2" fill="#0f172a"/>' },
        { id: 'rm_liv_5', room: 'living', name: 'โต๊ะกลางพร้อมแจกันดอกไม้', cat: 'home', price: 10, icon: '💐', desc: 'ห้องรับแขก • เพิ่มสีสันให้บ้าน', layer: 'front', svg: '<rect x="22" y="148" width="78" height="10" rx="4" fill="#d97706" stroke="#92400e" stroke-width="1.5"/><rect x="30" y="158" width="6" height="16" fill="#92400e"/><rect x="86" y="158" width="6" height="16" fill="#92400e"/><path d="M55 148 L52 134 H70 L67 148 Z" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.4"/><circle cx="57" cy="128" r="4.5" fill="#f43f5e"/><circle cx="65" cy="127" r="4.5" fill="#facc15"/><circle cx="61" cy="122" r="4.5" fill="#ec4899"/>' },

        // 5. ห้องทำงาน (5 ชิ้น)
        { id: 'rm_wrk_1', room: 'work', name: 'โต๊ะคอมจอมอนิเตอร์ PACS', cat: 'home', price: 18, icon: '🖥️', desc: 'ห้องทำงาน • จอคู่คมชัดสไตล์รังสี', layer: 'back', svg: '<rect x="14" y="98" width="102" height="10" rx="3" fill="#475569"/><rect x="20" y="108" width="8" height="28" fill="#334155"/><rect x="102" y="108" width="8" height="28" fill="#334155"/><rect x="24" y="54" width="38" height="32" rx="3" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8"/><ellipse cx="43" cy="70" rx="9" ry="11" fill="none" stroke="#e2e8f0" stroke-width="1.6" stroke-dasharray="3 2"/><rect x="66" y="54" width="38" height="32" rx="3" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8"/><path d="M74 64 H96 M74 71 H92 M74 78 H88" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round"/><rect x="40" y="86" width="6" height="12" fill="#334155"/><rect x="82" y="86" width="6" height="12" fill="#334155"/>' },
        { id: 'rm_wrk_2', room: 'work', name: 'เก้าอี้ Ergonomic เพื่อสุขภาพ', cat: 'home', price: 14, icon: '💺', desc: 'ห้องทำงาน • ถนอมหลังเวลาทำงาน', layer: 'front', svg: '<rect x="34" y="114" width="34" height="32" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="1.6"/><rect x="32" y="142" width="38" height="10" rx="4" fill="#334155"/><line x1="51" y1="152" x2="51" y2="166" stroke="#64748b" stroke-width="3.5"/><line x1="36" y1="166" x2="66" y2="166" stroke="#475569" stroke-width="3" stroke-linecap="round"/>' },
        { id: 'rm_wrk_3', room: 'work', name: 'ตู้ไฟอ่านฟิล์ม (Light Box)', cat: 'home', price: 14, icon: '🩻', desc: 'ห้องทำงาน • ไอเทมซิกเนเจอร์ชาวรังสี', layer: 'back', svg: '<rect x="134" y="24" width="68" height="48" rx="4" fill="#ffffff" stroke="#334155" stroke-width="2.5"/><rect x="142" y="30" width="24" height="36" rx="2" fill="#0f172a"/><path d="M154 36 V60 M147 42 H161 M147 48 H161 M148 54 H160" stroke="#e2e8f0" stroke-width="1.5"/><rect x="170" y="30" width="24" height="36" rx="2" fill="#0f172a"/><circle cx="182" cy="48" r="8" fill="none" stroke="#94a3b8" stroke-width="1.8"/>' },
        { id: 'rm_wrk_4', room: 'work', name: 'ชั้นหนังสือรังสีวิทยา', cat: 'home', price: 12, icon: '📚', desc: 'ห้องทำงาน • คลังความรู้คู่ใจ', layer: 'back', svg: '<rect x="224" y="34" width="76" height="98" rx="4" fill="#78350f" stroke="#451a03" stroke-width="2"/><rect x="230" y="42" width="64" height="24" fill="#fef3c7"/><rect x="234" y="46" width="10" height="20" fill="#ef4444"/><rect x="246" y="48" width="10" height="18" fill="#3b82f6"/><rect x="258" y="45" width="12" height="21" fill="#10b981"/><rect x="272" y="49" width="10" height="17" fill="#f59e0b"/><rect x="230" y="74" width="64" height="24" fill="#fef3c7"/><rect x="236" y="78" width="12" height="20" fill="#8b5cf6"/><rect x="250" y="80" width="10" height="18" fill="#ec4899"/><rect x="262" y="77" width="14" height="21" fill="#06b6d4"/><rect x="230" y="104" width="64" height="22" fill="#fef3c7"/>' },
        { id: 'rm_wrk_5', room: 'work', name: 'บอร์ดแพลนเนอร์จัดเวร', cat: 'home', price: 10, icon: '📋', desc: 'ห้องทำงาน • วางแผนวันลาเป๊ะๆ', layer: 'back', svg: '<rect x="22" y="14" width="84" height="32" rx="4" fill="#fef9c3" stroke="#ca8a04" stroke-width="2"/><rect x="28" y="20" width="18" height="14" fill="#fda4af"/><rect x="52" y="20" width="18" height="14" fill="#93c5fd"/><rect x="76" y="20" width="22" height="18" fill="#86efac"/>' }
    ],
    SHOWCASE_CATALOG: [
        // ของสะสมเทศกาล (7 ชิ้น)
        { id: 'rare_xmas_bell',    name: 'กระดิ่งซานต้าทองคำ',    icon: '🔔', src: '🎁 กล่องสุ่ม (ธ.ค.)' },
        { id: 'rare_ny_star',      name: 'ดาวนำโชคปีใหม่',         icon: '🌠', src: '🎁 กล่องสุ่ม (ม.ค.)' },
        { id: 'rare_val_rose',     name: 'กุหลาบคริสตัล',          icon: '🌹', src: '🎁 กล่องสุ่ม (ก.พ.)' },
        { id: 'rare_sk_bowl',      name: 'ขันเงินสงกรานต์',        icon: '🪷', src: '🎁 กล่องสุ่ม (เม.ย.)' },
        { id: 'rare_hl_candy',     name: 'ลูกอมฟักทองวิเศษ',       icon: '🍬', src: '🎁 กล่องสุ่ม (ต.ค.)' },
        { id: 'rare_lk_lantern',   name: 'โคมลอยแสงจันทร์',       icon: '🏮', src: '🎁 กล่องสุ่ม (พ.ย.)' },
        { id: 'rare_rad_badge',    name: 'เข็มกลัดรังสีสีรุ้ง',       icon: '🌈', src: '🎁 กล่องสุ่มฤดูกาล' },
        // ถ้วยรางวัลล่าบอส Lv.1 - Lv.20 (20 ชิ้น)
        { id: 'trophy_battery',    name: 'ถ้วยแบตเต็มร้อย',        icon: '⚡', src: '⚔️ บอส Lv.1' },
        { id: 'trophy_film',       name: 'ถ้วยภาพคมชัดระดับ HD',    icon: '🩻', src: '⚔️ บอส Lv.2' },
        { id: 'trophy_queue',      name: 'ถ้วยเคลียร์คิวไว',        icon: '🏅', src: '⚔️ บอส Lv.3' },
        { id: 'trophy_printer',    name: 'ถ้วยปราบกระดาษติด',      icon: '📄', src: '⚔️ บอส Lv.4' },
        { id: 'trophy_pacs',       name: 'ถ้วยปราบ PACS ค้าง',      icon: '🏆', src: '⚔️ บอส Lv.5' },
        { id: 'trophy_cable',      name: 'ถ้วยจัดสายไฟเป๊ะ',        icon: '🔌', src: '⚔️ บอส Lv.6' },
        { id: 'trophy_cassette',   name: 'โล่แผ่นรับภาพแกร่ง',      icon: '🛡️', src: '⚔️ บอส Lv.7' },
        { id: 'trophy_night',      name: 'มงกุฎผู้พิชิตเวรดึก',      icon: '👑', src: '⚔️ บอส Lv.8' },
        { id: 'trophy_portable',   name: 'ถ้วยนักซิ่งหวอด',         icon: '🏎️', src: '⚔️ บอส Lv.9' },
        { id: 'trophy_contrast',   name: 'ขวดสารทึบใสวิ้ง',         icon: '💎', src: '⚔️ บอส Lv.10' },
        { id: 'trophy_ultrasound', name: 'ถ้วยคลื่นเสียงทองคำ',     icon: '🔊', src: '⚔️ บอส Lv.11' },
        { id: 'trophy_carm',       name: 'ถ้วยจ้าวห้องผ่าตัด',       icon: '⚙️', src: '⚔️ บอส Lv.12' },
        { id: 'trophy_bmd',        name: 'ถ้วยมวลกระดูกเต็มร้อย',   icon: '🦴', src: '⚔️ บอส Lv.13' },
        { id: 'trophy_mammo',      name: 'เข็มกลัดโบว์ชมพูทอง',     icon: '🎀', src: '⚔️ บอส Lv.14' },
        { id: 'trophy_ct',         name: 'วงแหวนสแกนความเร็วแสง',   icon: '🌀', src: '⚔️ บอส Lv.15' },
        { id: 'trophy_mri',        name: 'ถ้วยพลังแม่เหล็ก 3T',     icon: '🧲', src: '⚔️ บอส Lv.16' },
        { id: 'trophy_tube',       name: 'ขนนกฟีนิกซ์คูลลิ่ง',      icon: '🔥', src: '⚔️ บอส Lv.17' },
        { id: 'trophy_scatter',    name: 'เหรียญตรา ALARA สูงสุด',  icon: '☢️', src: '⚔️ บอส Lv.18' },
        { id: 'trophy_audit',      name: 'โล่รับรองมาตรฐานทองคำ',   icon: '📜', src: '⚔️ บอส Lv.19' },
        { id: 'trophy_omega',      name: 'มงกุฎควอนตัมในตำนาน',     icon: '🌌', src: '⚔️ บอส Lv.20' }
    ],
    _myShowcasePage: 0,
    _friendShowcasePage: 0,
    getShowcaseBook(rares = []) {
        const ownedList = Array.isArray(rares) ? rares : [];
        const ownedMap = new Map(ownedList.map(r => [r.id, r]));
        const items = this.SHOWCASE_CATALOG.map(c => {
            const own = ownedMap.get(c.id);
            return { ...c, owned: Boolean(own), count: own ? (own.count || 1) : 0 };
        });
        ownedList.forEach(r => {
            if (!this.SHOWCASE_CATALOG.some(c => c.id === r.id)) {
                items.push({ id: r.id, name: r.name, icon: r.icon || '🏆', src: '✨ พิเศษ', owned: true, count: r.count || 1 });
            }
        });
        return items;
    },
    stepShowcasePage(target, delta) {
        if (target === 'friend') {
            this._friendShowcasePage = Math.max(0, (this._friendShowcasePage || 0) + delta);
            this.renderFriendHomeView();
        } else {
            this._myShowcasePage = Math.max(0, (this._myShowcasePage || 0) + delta);
            this.renderMyHome();
        }
    },
    _currentMyHomeRoom: 'living',
    _visitingFriendId: null,
    _visitingFriendRoom: 'living',
    _friendsListCache: { ts: 0, list: [] },
    _friendsById: {},
    _friendsLastManualRefresh: 0,
    getAllShopItems() {
        return [...this.SHOP_ITEMS, ...this.FESTIVAL_ITEMS, ...this.HOME_ITEMS];
    },
    isFestivalActiveNow(item) {
        if (!item || !item.months) return false;
        const d = getSystemDateObj();
        const m = d.getMonth() + 1, day = d.getDate();
        return item.months.some(([tm, s, e]) => tm === m && day >= s && day <= e);
    },
    getVisibleShopItems(state = this.getPetState()) {
        const owned = state.ownedItems || [];
        const fest = this.FESTIVAL_ITEMS.filter(item => this.isFestivalActiveNow(item) || owned.includes(item.id));
        return [...fest, ...this.SHOP_ITEMS, ...this.HOME_ITEMS];
    },
    _currentShopCat: 'all',
    _breathTimer: null,
    isUserOnLeaveDate(dateStr) {
        if (!currentUser || !dateStr) return false;
        return (db.leaves || []).some(l => l.userId === currentUser.id && l.date === dateStr);
    },
    getPetState() {
        const defaults = {
            nickname: 'น้อง Xray',
            species: 'cat',
            learnedSamples: [],
            lastMoodEvent: null,
            preferredCoping: 'breathe',
            exp: 0, hp: 100, mood: 80, coins: 0,
            streak: 0, lastMoodDate: '', todayMood: null, lastBreathDate: '',
            dailyCoinsEarned: 0, dailyUsageCoins: 0,
            dailyActions: {}, lastVisitDate: '',
            ownedItems: [], homeItems: [], equipped: { head: null, eye: null, body: null, hand: null, aura: null }
        };
        try {
            const saved = JSON.parse(localStorage.getItem(this._petKey()) || 'null');
            const merged = saved ? { ...defaults, ...saved } : { ...defaults };
            if (!Array.isArray(merged.learnedSamples)) merged.learnedSamples = [];
            if (!Array.isArray(merged.homeItems)) merged.homeItems = [];
            return merged;
        } catch (_) {
            return { ...defaults };
        }
    },
    recordEpisodicMood(topicTag, sentimentScore) {
        if (!topicTag || sentimentScore > -2) return;
        const labels = {
            shift: 'ล้าจากการอยู่เวร',
            patient: 'เหนื่อยใจเรื่องรับมือคนไข้',
            workload: 'เคสแน่นจนแทบไม่ได้พัก',
            colleague: 'กังวลเรื่องคนรอบข้าง',
            machine: 'หงุดหงิดเรื่องระบบ/เครื่องค้าง',
            body: 'ปวดเมื่อยร่างกาย'
        };
        const st = this.getPetState();
        st.lastMoodEvent = {
            tag: topicTag,
            label: labels[topicTag] || 'เหนื่อยกับงาน',
            ts: getSystemNow(),
            greeted: false
        };
        if (typeof this.savePetState === 'function') this.savePetState(st);
    },
    consumeEpisodicGreeting() {
        const st = this.getPetState();
        const ev = st.lastMoodEvent;
        if (!ev || ev.greeted) return '';
        const hoursAgo = (getSystemNow() - Number(ev.ts || 0)) / 3600000;
        if (hoursAgo >= 6 && hoursAgo <= 48) {
            ev.greeted = true;
            if (typeof this.savePetState === 'function') this.savePetState(st);
            return `ครั้งก่อนเห็นบ่นว่า<strong>${escapeHTML(ev.label)}</strong> วันนี้เป็นยังไงบ้างครับ ได้พักหายเหนื่อยบ้างหรือยัง 🫂`;
        }
        return '';
    },
    recordCopingChoice(type) {
        const st = this.getPetState();
        st.preferredCoping = type;
        if (typeof this.savePetState === 'function') this.savePetState(st);
    },
    renderCopingButtons() {
        const pref = this.getPetState().preferredCoping || 'breathe';
        const btnBreathe = `<button type="button" onclick="XrayAssistant.recordCopingChoice('breathe'); XrayAssistant.ask('พักหายใจ')" class="px-2.5 py-1 rounded-full bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-[11px] font-bold">🌬️ พักหายใจ 30 วิ</button>`;
        const btnLeave = `<button type="button" onclick="XrayAssistant.recordCopingChoice('leave'); XrayAssistant.ask('วันน่าจองลา')" class="px-2.5 py-1 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[11px] font-bold">🗓️ ดูวันน่าจองพัก</button>`;
        return `<div class="flex flex-wrap gap-1.5 mt-2">${pref === 'leave' ? btnLeave + btnBreathe : btnBreathe + btnLeave}</div>`;
    },
    deliverReplyWithPacing(replyHtml, appendBotBubbleFn) {
        const parts = String(replyHtml || '').split('<!--SPLIT-->').map(s => s.trim()).filter(Boolean);
        if (parts.length === 0) return;

        const box = document.getElementById('xrayMessagesBox');
        const showTyping = () => {
            if (!box) return null;
            const id = 'xrayTyping_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
            const petName = escapeHTML(this.getPetState().nickname || 'น้อง Xray');
            box.insertAdjacentHTML('beforeend', `<div id="${id}" class="flex items-start gap-2"><div class="w-7 h-7 rounded-full bg-slate-900 border border-cyan-400/60 flex items-center justify-center shrink-0 mt-0.5 text-[11px] font-bold text-cyan-300">X</div><div class="bg-white text-slate-400 border border-slate-200 px-3.5 py-2 rounded-2xl rounded-tl-sm shadow-sm text-xs italic animate-pulse">${petName} กำลังพิมพ์...</div></div>`);
            box.scrollTop = box.scrollHeight;
            return id;
        };

        let idx = 0;
        const next = () => {
            if (idx >= parts.length) return;
            const chunk = parts[idx++];
            const typingId = showTyping();
            const delay = Math.min(850, Math.max(420, chunk.replace(/<[^>]+>/g, '').length * 8));
            setTimeout(() => {
                if (typingId) {
                    const tEl = document.getElementById(typingId);
                    if (tEl) tEl.remove();
                }
                appendBotBubbleFn(chunk);
                if (idx < parts.length) setTimeout(next, 220);
            }, delay);
        };
        next();
    },
    savePetState(state, skipCloudSync = false, immediate = true) {
        if ((state.exp || 0) > 0 || (state.ownedItems || []).length > 0 || (state.homeItems || []).length > 0) {
            delete state.isManualReset;
        }
        state.updatedAtMs = typeof getSystemNow === 'function' ? getSystemNow() : Date.now();
        localStorage.setItem(this._petKey(), JSON.stringify(state));
        this.applyPetStageVisual();
        if (!skipCloudSync) this.scheduleCloudPetSync(state, immediate);
    },
    getPetStage(exp = this.getPetState().exp) {
        const safeExp = Math.max(0, Number(exp) || 0);
        if (safeExp >= 10000) {
            const extra = Math.floor((safeExp - 10000) / 2500);
            const level = 10 + extra;
            const nextExp = 10000 + ((extra + 1) * 2500);
            const starTag = extra > 0 ? ` ★${extra}` : '';
            return { level, visualTier: 10, name: `จักรพรรดิแสงรังสีในตำนาน${starTag}`, icon: '🌌', trait: 'ตำนานแห่งแผนกรังสี (Endless)', nextExp, emote: '🌌' };
        }
        if (safeExp >= 7800)  return { level: 9, visualTier: 9, name: 'มหาปราชญ์รังสีวิทยา', icon: '💎', trait: 'สงบนิ่ง • เปี่ยมปัญญา', nextExp: 10000, emote: '💎' };
        if (safeExp >= 5800)  return { level: 8, visualTier: 8, name: 'อัศวินผ้ากันเปื้อนตะกั่ว', icon: '🛡️', trait: 'แข็งแกร่ง • ปกป้องทีม', nextExp: 7800, emote: '⚡' };
        if (safeExp >= 4000)  return { level: 7, visualTier: 7, name: 'จอมเวท PACS ระดับสูง', icon: '🔮', trait: 'รอบรู้ • แม่นยำ • เยียวยาใจ', nextExp: 5800, emote: '🔮' };
        if (safeExp >= 2500)  return { level: 6, visualTier: 6, name: 'ผู้พิทักษ์แสงรังสี', icon: '🌟', trait: 'เปี่ยมเมตตา • พลังบำบัดขั้นสุด', nextExp: 4000, emote: '✨' };
        if (safeExp >= 1400)  return { level: 5, visualTier: 5, name: 'ปรมาจารย์เซน', icon: '👑', trait: 'อบอุ่น • ลึกซึ้ง • สมดุลชีวิต', nextExp: 2500, emote: '💛' };
        if (safeExp >= 700)   return { level: 4, visualTier: 4, name: 'ผู้เชี่ยวชาญเฉพาะทาง', icon: '🎖️', trait: 'สุขุม • มั่นคง • คลายกังวล', nextExp: 1400, emote: '🛡️' };
        if (safeExp >= 300)   return { level: 3, visualTier: 3, name: 'ผู้ช่วยรังสีรุ่นพี่', icon: '🥽', trait: 'เข้าใจหน้างาน • เพื่อนร่วมเวร', nextExp: 700, emote: '💙' };
        if (safeExp >= 100)   return { level: 2, visualTier: 2, name: 'นักศึกษาฝึกงาน', icon: '🎒', trait: 'กระตือรือร้น • ช่างสังเกต', nextExp: 300, emote: '📝' };
        return { level: 1, visualTier: 1, name: 'ผู้ช่วยฝึกหัด', icon: '🍼', trait: 'ไร้เดียงสา • ขี้อ้อน • เชียร์เก่ง', nextExp: 100, emote: '🐾' };
    },
    getEvolutionOverlaySvg(level, equipped = {}) {
        if (level < 7) return '';
        let svg = '';
        if (level === 7) {
            svg += '<path d="M22 48 L4 34 L10 54 L4 64 L22 58 Z M58 48 L76 34 L70 54 L76 64 L58 58 Z" fill="#38bdf8" fill-opacity="0.45" stroke="#0284c7" stroke-width="1.4" stroke-linejoin="round"/>';
            svg += '<ellipse cx="40" cy="46" rx="36" ry="14" transform="rotate(-12 40 46)" fill="none" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="5 3" opacity="0.75"/>';
        } else if (level === 8) {
            svg += '<polygon points="10,28 14,20 18,28 14,36" fill="#67e8f9" stroke="#0891b2" stroke-width="1.2"/><polygon points="62,28 66,20 70,28 66,36" fill="#67e8f9" stroke="#0891b2" stroke-width="1.2"/>';
            svg += '<polygon points="6,54 11,46 16,54 11,62" fill="#818cf8" stroke="#4f46e5" stroke-width="1.2"/><polygon points="64,54 69,46 74,54 69,62" fill="#818cf8" stroke="#4f46e5" stroke-width="1.2"/>';
            if (!equipped?.head) {
                svg += '<polygon points="40,3 45,14 40,17 35,14" fill="#38bdf8" stroke="#0284c7" stroke-width="1.3"/>';
            }
        } else if (level === 9) {
            svg += '<path d="M23 48 Q6 32 3 46 Q9 52 14 54 Q6 58 8 66 Q17 64 24 58 Z M57 48 Q74 32 77 46 Q71 52 66 54 Q74 58 72 66 Q63 64 56 58 Z" fill="#fffbeb" stroke="#f59e0b" stroke-width="1.5" stroke-linejoin="round"/>';
            svg += '<circle cx="14" cy="20" r="2.2" fill="#fde047"/><circle cx="66" cy="20" r="2.2" fill="#fde047"/><circle cx="40" cy="4" r="2.5" fill="#facc15"/>';
        } else if (level >= 10) {
            svg += '<circle cx="40" cy="45" r="36" fill="none" stroke="#facc15" stroke-width="2" stroke-dasharray="7 4" opacity="0.8"/>';
            svg += '<path d="M23 47 Q4 28 2 44 Q9 51 14 54 Q5 59 7 68 Q17 65 24 58 Z M57 47 Q76 28 78 44 Q71 51 66 54 Q75 59 73 68 Q63 65 56 58 Z" fill="#fef08a" stroke="#d97706" stroke-width="1.6" stroke-linejoin="round"/>';
            svg += '<path d="M23 50 Q10 40 9 49 Q14 54 23 56 Z M57 50 Q70 40 71 49 Q66 54 57 56 Z" fill="#38bdf8" opacity="0.75"/>';
            if (!equipped?.head) {
                svg += '<polygon points="27,16 30,5 36,12 40,2 44,12 50,5 53,16" fill="#facc15" stroke="#b45309" stroke-width="1.4" stroke-linejoin="round"/><circle cx="40" cy="11" r="2" fill="#38bdf8"/>';
            }
        }
        return svg;
    },
    addCoinsCapped(state, amount, isUsageBonus = false) {
        const remainDaily = Math.max(0, 10 - (state.dailyCoinsEarned || 0));
        if (remainDaily <= 0) return 0;
        let allowed = Math.min(amount, remainDaily);
        if (isUsageBonus) {
            const remainUsage = Math.max(0, 5 - (state.dailyUsageCoins || 0));
            allowed = Math.min(allowed, remainUsage);
            state.dailyUsageCoins = (state.dailyUsageCoins || 0) + allowed;
        }
        state.coins = (state.coins || 0) + allowed;
        state.dailyCoinsEarned = (state.dailyCoinsEarned || 0) + allowed;
        return allowed;
    },
    async initPet() {
        if (currentUser && currentUser.role === 'admin') {
            this.applyPetStageVisual();
            return;
        }
        if (navigator.onLine && typeof serverClockAnchor !== 'undefined' && !serverClockAnchor.isSynced && typeof initServerClockSync === 'function') {
            await initServerClockSync();
        }
        if (!this._cloudSyncVerified) {
            const synced = await this.syncPetFromCloud();
            if (!synced || !currentUser || currentUser.role === 'admin') {
                this.applyPetStageVisual();
                return;
            }
        }
        this.startPetDocListener();
        if (typeof isLeavesLoaded !== 'undefined' && !isLeavesLoaded) {
            this._pendingPetInit = true;
            this.applyPetStageVisual();
            return;
        }
        this._pendingPetInit = false;
        const state = this.getPetState();
        const today = getLocalDateStr();
        if (state.lastVisitDate !== today) {
            if (state.lastVisitDate) {
                const d1 = new Date(state.lastVisitDate + 'T00:00:00');
                const d2 = new Date(today + 'T00:00:00');
                const diffDays = Math.max(0, Math.round((d2 - d1) / 86400000));

                if (diffDays === 1) {
                    state.streak = (state.streak || 0) + 1;
                } else if (diffDays > 1) {
                    let nonLeaveMissedDays = 0;
                    for (let i = 1; i < diffDays; i++) {
                        const checkStr = getLocalDateStr(new Date(d1.getFullYear(), d1.getMonth(), d1.getDate() + i));
                        if (!this.isUserOnLeaveDate(checkStr) && !isSundayOrHoliday(checkStr).isBlocked) nonLeaveMissedDays++;
                    }
                    if (nonLeaveMissedDays > 0) {
                        state.streak = 1;
                        if (state.hp > 0) {
                            const decay = nonLeaveMissedDays * 20;
                            state.hp = Math.max(0, state.hp - decay);
                            state.mood = Math.max(10, state.mood - decay);
                        }
                    } else {
                        state.streak = (state.streak || 0) + 1;
                    }
                }
            } else {
                state.streak = 1;
            }

            state.lastVisitDate = today;
            state.dailyActions = {};
            state.dailyCoinsEarned = 0;
            state.dailyUsageCoins = 0;
            state.dailyDonatedCoins = 0;
            state.dailyVisitedFriends = {};
            this.addCoinsCapped(state, 1, false);

            if (state.streak > 0 && state.streak % 7 === 0) {
                state.coins = (state.coins || 0) + 5;
                setTimeout(() => showToast(`🔥 ดูแล ${state.nickname} ต่อเนื่องครบ ${state.streak} วัน! รับโบนัสพิเศษ +5 เหรียญ`, 'success'), 1000);
            }

            this.savePetState(state);
        } else {
            this.applyPetStageVisual();
        }
        this.claimPendingGifts();
    },
    addPetExp(points = 3) {
        if (currentUser && currentUser.role === 'admin') return;
        const state = this.getPetState();
        if (state.hp <= 0) return;
        const oldStage = this.getPetStage(state.exp).level;
        state.exp += points;
        this.addCoinsCapped(state, 1, true);
        this.savePetState(state, false, false);
        const newStageObj = this.getPetStage(state.exp);
        if (newStageObj.level > oldStage) {
            this.triggerEmote('happy', '🎉');
            showToast(`น้อง Xray เติบโตเป็น "${newStageObj.icon} ${newStageObj.name}" แล้ว!`, 'success');
        }
    },
    applyPetStageVisual() {
        const btn = document.getElementById('xrayMascotBtn');
        if (!btn) return;
        const state = this.getPetState();
        const stage = this.getPetStage(state.exp);
        const isDead = state.hp <= 0;
        const isSick = state.hp > 0 && state.hp <= 40;

        const vTier = stage.visualTier || Math.min(10, stage.level);
        btn.classList.remove('xray-stage-1', 'xray-stage-2', 'xray-stage-3', 'xray-stage-4', 'xray-stage-5', 'xray-stage-6', 'xray-stage-7', 'xray-stage-8', 'xray-stage-9', 'xray-stage-10', 'xray-state-sick', 'xray-state-dead');
        btn.classList.add(`xray-stage-${vTier}`);
        if (isDead) btn.classList.add('xray-state-dead');
        else if (isSick) btn.classList.add('xray-state-sick');

        const statusTxt = isDead ? '💀 ตุย (ต้องชุบชีวิต)' : (isSick ? '🤒 ป่วย' : '💚 แข็งแรง');
        const petName = state.nickname || 'น้อง Xray';
        btn.title = `${petName} (Lv.${stage.level} ${stage.name} • ${stage.trait} • ${statusTxt} • ${state.coins} 🪙)`;
        const chatHeaderNameEl = document.getElementById('xrayChatHeaderName');
        if (chatHeaderNameEl) chatHeaderNameEl.textContent = petName;
        const chatInputEl = document.getElementById('xrayInput');
        if (chatInputEl) chatInputEl.placeholder = `พิมพ์ถาม${petName} เช่น ทำไมลบไม่ได้...`;
        document.getElementById('xrayStageGear2')?.classList.toggle('hidden', stage.level < 2 || !!state.equipped?.body);
        document.getElementById('xrayStageGear3')?.classList.toggle('hidden', stage.level < 3 || !!state.equipped?.eye);
        document.getElementById('xrayStageGear4')?.classList.toggle('hidden', stage.level < 4 || !!state.equipped?.body);
        document.getElementById('xrayStageGear5')?.classList.toggle('hidden', stage.level < 5 || stage.level >= 8 || !!state.equipped?.head);
        document.getElementById('xrayStageGear6')?.classList.toggle('hidden', stage.level !== 6 || !!state.equipped?.aura);
        document.getElementById('xrayNatural1')?.classList.toggle('hidden', stage.level !== 1 || isDead);
        document.getElementById('xrayNatural5')?.classList.toggle('hidden', stage.level < 5 || isDead);
        document.getElementById('xraySickOverlay')?.classList.toggle('hidden', !isSick);
        document.getElementById('xrayDeadOverlay')?.classList.toggle('hidden', !isDead);

        this.renderSpeciesVisual(state.species || 'cat');

        const gearLayer = document.getElementById('xrayEquippedGear');
        if (gearLayer) {
            let svgHtml = this.getEvolutionOverlaySvg(stage.level, state.equipped);
            ['aura', 'body', 'hand', 'eye', 'head'].forEach(slot => {
                const itemId = state.equipped?.[slot];
                const item = this.getAllShopItems().find(i => i.id === itemId);
                if (item && item.svg) svgHtml += item.svg;
            });
            gearLayer.innerHTML = svgHtml;
        }
    },
    renderSpeciesVisual(speciesKey = 'cat') {
        const sp = this.PET_SPECIES[speciesKey] || this.PET_SPECIES.cat;
        const tailEl = document.getElementById('xraySpeciesTail');
        const headEl = document.getElementById('xraySpeciesHead');
        const faceEl = document.getElementById('xraySpeciesFace');
        if (tailEl) tailEl.innerHTML = sp.tail;
        if (headEl) headEl.innerHTML = sp.head;
        if (faceEl) faceEl.innerHTML = sp.face;
        document.querySelectorAll('#xrayMascotBtn .xray-limb-fill').forEach(el => {
            el.setAttribute('fill', sp.limbColor);
        });
    },
    setPetSpecies(speciesKey) {
        if (!this.PET_SPECIES[speciesKey]) return;
        const state = this.getPetState();
        if ((state.species || 'cat') === speciesKey) return;
        state.species = speciesKey;
        this.savePetState(state);
        this.triggerEmote('happy', this.PET_SPECIES[speciesKey].icon);
        this.renderPetModal();
        showToast(`เปลี่ยนตัวละครเป็น ${this.PET_SPECIES[speciesKey].icon} น้อง${this.PET_SPECIES[speciesKey].name} แล้ว!`, 'success');
    },
    triggerEmote(type = 'happy', emoji = '💖') {
        const btn = document.getElementById('xrayMascotBtn');
        const heart = document.getElementById('xrayHeartPop');
        if (!btn) return;
        const animMap = {
            happy: 'xray-happy', stretch: 'xray-stretch', eat: 'xray-act-eat',
            walk: 'xray-walking', exercise: 'xray-act-exercise', rest: 'xray-act-rest',
            sleep: 'xray-act-sleep', revive: 'xray-act-revive'
        };
        const cls = animMap[type] || 'xray-happy';
        btn.classList.remove(...Object.values(animMap));
        void btn.offsetWidth;
        btn.classList.add(cls);

        if (heart && emoji) {
            heart.textContent = emoji;
            heart.classList.remove('hidden', 'xray-heart-pop');
            void heart.offsetWidth;
            heart.classList.add('xray-heart-pop');
            setTimeout(() => heart.classList.add('hidden'), 1200);
        }
        setTimeout(() => btn.classList.remove(cls), 2200);
    },
    openPetModal() {
        this._previewEquipped = {};
        document.getElementById('xrayChatWindow')?.classList.add('hidden');
        this.switchPetTab('care');
        this.renderPetModal();
        document.getElementById('xrayPetModal')?.classList.remove('hidden');
    },
    closePetModal() {
        this._previewEquipped = {};
        this.stopBreathingBreak();
        document.getElementById('xrayPetModal')?.classList.add('hidden');
    },
    renamePet() {
        const state = this.getPetState();
        const newName = prompt('ตั้งชื่อเล่นให้น้อง (ไม่เกิน 18 ตัวอักษร):', state.nickname || 'น้อง Xray');
        if (newName === null) return;
        const clean = newName.replace(/[^ก-๙a-zA-Z0-9\s]/g, '').trim().slice(0, 18);
        if (!clean) {
            showToast('กรุณาตั้งชื่อด้วยตัวอักษรไทย อังกฤษ หรือตัวเลขเท่านั้น', 'warning');
            return;
        }
        state.nickname = clean;
        this.savePetState(state);
        this.renderPetModal();
        showToast(`เปลี่ยนชื่อน้องเป็น "${clean}" เรียบร้อย!`, 'success');
    },
    checkInMood(moodKey) {
        const state = this.getPetState();
        const today = getLocalDateStr();
        const replies = {
            bright: `☀️ ดีใจจังที่วันนี้คุณสดใส! ${state.nickname} ขอเก็บพลังบวกนี้ไว้ลุยเคสไปด้วยกันนะครับ ✨`,
            busy: `😮‍💨 เคสแน่นแค่ไหน ค่อยๆ ไปทีละคนนะ ${state.nickname} คอยส่งพลังอยู่ข้างจอ ไม่ต้องรีบจนใจเหนื่อยครับ 🩺`,
            drained: `🔋 วันนี้หมดแรงก็ไม่เป็นไรเลยนะ พักสายตาสักแป๊บแล้วอย่าลืมให้รางวัลตัวเองหลังเลิกเวรนะครับ 🫂`,
            rough: `🌧️ กอดๆ นะครับ ไม่ว่าวันนี้จะเจอเรื่องแย่แค่ไหน คุณผ่านมันมาได้เก่งมากแล้ว ${state.nickname} อยู่ข้างๆ เสมอนะ 🤍`
        };
        const replyBox = document.getElementById('petMoodReplyBox');
        if (replyBox) {
            replyBox.textContent = replies[moodKey] || '';
            replyBox.classList.remove('hidden');
        }
        if (state.lastMoodDate !== today) {
            state.lastMoodDate = today;
            state.todayMood = moodKey;
            if (state.hp > 0) state.mood = Math.min(100, (state.mood || 80) + 10);
            this.savePetState(state);
            this.triggerEmote('happy', '💛');
            this.renderPetModal();
            showToast('บันทึกความรู้สึกวันนี้แล้ว (อารมณ์น้อง +10%)', 'success');
        }
    },
    startBreathingBreak() {
        this.stopBreathingBreak();
        const startBtn = document.getElementById('petBreathStartBtn');
        const activeArea = document.getElementById('petBreathActiveArea');
        const circle = document.getElementById('petBreathCircle');
        const guide = document.getElementById('petBreathGuideText');
        if (!activeArea || !circle || !guide) return;

        if (startBtn) startBtn.classList.add('hidden');
        activeArea.classList.remove('hidden');

        let secLeft = 30;
        const updateGuide = () => {
            circle.textContent = secLeft;
            const phase = (30 - secLeft) % 6;
            guide.textContent = phase < 3 ? 'หายใจเข้าลึกๆ ช้าๆ... 🌿' : 'ค่อยๆ ผ่อนลมหายใจออก... 🍃';
        };
        updateGuide();

        this._breathTimer = setInterval(() => {
            secLeft -= 1;
            if (secLeft <= 0) {
                this.stopBreathingBreak();
                const state = this.getPetState();
                const today = getLocalDateStr();
                if (state.lastBreathDate !== today && state.hp > 0) {
                    state.lastBreathDate = today;
                    state.exp += 8;
                    state.mood = Math.min(100, (state.mood || 80) + 10);
                    this.savePetState(state);
                    this.renderPetModal();
                    showToast(`🌿 พักหายใจครบ 30 วิแล้ว! ${state.nickname} ได้รับ +8 EXP`, 'success');
                } else {
                    showToast('🌿 พักหายใจครบ 30 วินาทีแล้ว รู้สึกผ่อนคลายขึ้นไหมครับ?', 'success');
                }
                return;
            }
            updateGuide();
        }, 1000);
    },
    stopBreathingBreak() {
        if (this._breathTimer) {
            clearInterval(this._breathTimer);
            this._breathTimer = null;
        }
        document.getElementById('petBreathStartBtn')?.classList.remove('hidden');
        document.getElementById('petBreathActiveArea')?.classList.add('hidden');
    },
    _previewEquipped: {},
    previewShopItem(itemId) {
        const item = this.getAllShopItems().find(i => i.id === itemId);
        if (!item || item.cat === 'consumable') return;
        if (!this._previewEquipped) this._previewEquipped = {};
        if (this._previewEquipped[item.cat] === item.id) {
            delete this._previewEquipped[item.cat];
        } else {
            this._previewEquipped[item.cat] = item.id;
        }
        this.renderPetModal();
    },
    clearShopPreview() {
        this._previewEquipped = {};
        this.renderPetModal();
    },
    renderShopPreview() {
        const previewBox = document.getElementById('petShopPreviewBox');
        const mascotSvg = document.querySelector('#xrayMascotBtn svg');
        if (!previewBox || !mascotSvg) return;

        const clone = mascotSvg.cloneNode(true);
        const gearLayer = clone.querySelector('#xrayEquippedGear');

        const state = this.getPetState();
        const stage = this.getPetStage(state.exp);
        const merged = { ...(state.equipped || {}), ...(this._previewEquipped || {}) };

        clone.querySelector('#xrayStageGear2')?.classList.toggle('hidden', stage.level < 2 || !!merged.body);
        clone.querySelector('#xrayStageGear3')?.classList.toggle('hidden', stage.level < 3 || !!merged.eye);
        clone.querySelector('#xrayStageGear4')?.classList.toggle('hidden', stage.level < 4 || !!merged.body);
        clone.querySelector('#xrayStageGear5')?.classList.toggle('hidden', stage.level < 5 || stage.level >= 8 || !!merged.head);
        clone.querySelector('#xrayStageGear6')?.classList.toggle('hidden', stage.level !== 6 || !!merged.aura);
        clone.querySelector('#xrayNatural1')?.classList.toggle('hidden', stage.level !== 1 || state.hp <= 0);
        clone.querySelector('#xrayNatural5')?.classList.toggle('hidden', stage.level < 5 || state.hp <= 0);
        if (gearLayer) {
            let svgHtml = this.getEvolutionOverlaySvg(stage.level, merged);
            ['aura', 'body', 'hand', 'eye', 'head'].forEach(slot => {
                const itemId = merged[slot];
                const item = this.getAllShopItems().find(i => i.id === itemId);
                if (item && item.svg) svgHtml += item.svg;
            });
            gearLayer.innerHTML = svgHtml;
        }

        clone.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
        previewBox.innerHTML = '';
        previewBox.appendChild(clone);
    },
    switchPetTab(tab) {
        ['care', 'home', 'shop', 'friends'].forEach(t => {
            document.getElementById(`petTab-${t}`)?.classList.toggle('hidden', tab !== t);
            const btn = document.getElementById(`petTabBtn-${t}`);
            if (btn) {
                btn.className = tab === t
                    ? 'px-3 py-2 rounded-t-xl text-xs font-bold whitespace-nowrap shrink-0 bg-indigo-600 text-white'
                    : 'px-3 py-2 rounded-t-xl text-xs font-bold whitespace-nowrap shrink-0 bg-slate-100 text-slate-600 hover:bg-slate-200';
            }
        });
        if (tab !== 'friends') {
            this._visitingFriendId = null;
        }
        if (tab === 'friends') {
            this.closeFriendHome(false);
            this.loadFriendsPets(false);
        } else if (tab === 'home') {
            this.renderPetModal();
            this.renderMyHome();
        } else {
            this.renderPetModal();
        }
    },
    buildPetSvgHtml(petDataObj) {
        const mascotSvg = document.querySelector('#xrayMascotBtn svg');
        if (!mascotSvg) return '';
        const clone = mascotSvg.cloneNode(true);
        const st = petDataObj || {};
        const stage = this.getPetStage(st.exp || 0);
        const hp = st.hp ?? 100;
        const isDead = hp <= 0;
        const isSick = hp > 0 && hp <= 40;
        const sp = this.PET_SPECIES[st.species || 'cat'] || this.PET_SPECIES.cat;
        const eq = st.equipped || {};

        const tailEl = clone.querySelector('#xraySpeciesTail');
        const headEl = clone.querySelector('#xraySpeciesHead');
        const faceEl = clone.querySelector('#xraySpeciesFace');
        if (tailEl) tailEl.innerHTML = sp.tail;
        if (headEl) headEl.innerHTML = sp.head;
        if (faceEl) faceEl.innerHTML = sp.face;
        clone.querySelectorAll('.xray-limb-fill').forEach(el => el.setAttribute('fill', sp.limbColor));

        clone.querySelector('#xrayStageGear2')?.classList.toggle('hidden', stage.level < 2 || !!eq.body);
        clone.querySelector('#xrayStageGear3')?.classList.toggle('hidden', stage.level < 3 || !!eq.eye);
        clone.querySelector('#xrayStageGear4')?.classList.toggle('hidden', stage.level < 4 || !!eq.body);
        clone.querySelector('#xrayStageGear5')?.classList.toggle('hidden', stage.level < 5 || stage.level >= 8 || !!eq.head);
        clone.querySelector('#xrayStageGear6')?.classList.toggle('hidden', stage.level !== 6 || !!eq.aura);
        clone.querySelector('#xrayNatural1')?.classList.toggle('hidden', stage.level !== 1 || isDead);
        clone.querySelector('#xrayNatural5')?.classList.toggle('hidden', stage.level < 5 || isDead);
        clone.querySelector('#xraySickOverlay')?.classList.toggle('hidden', !isSick);
        clone.querySelector('#xrayDeadOverlay')?.classList.toggle('hidden', !isDead);

        const gearLayer = clone.querySelector('#xrayEquippedGear');
        if (gearLayer) {
            let svgHtml = this.getEvolutionOverlaySvg(stage.level, eq);
            ['aura', 'body', 'hand', 'eye', 'head'].forEach(slot => {
                const itemId = eq[slot];
                const item = this.getAllShopItems().find(i => i.id === itemId);
                if (item && item.svg) svgHtml += item.svg;
            });
            gearLayer.innerHTML = svgHtml;
        }

        clone.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
        const vTier = stage.visualTier || Math.min(10, stage.level);
        const stateCls = isDead ? 'xray-state-dead' : (isSick ? 'xray-state-sick' : 'xray-float');
        return `<div class="xray-stage-${vTier} ${stateCls} w-20 h-24 flex items-center justify-center pointer-events-none">${clone.outerHTML}</div>`;
    },
    buildRoomSceneHtml(roomId, homeItems = [], petDataObj = {}, badgeLabel = '', guestPetDataObj = null, justCelebrated = false, showcasePage = 0) {
        const room = this.HOME_ROOMS.find(r => r.id === roomId) || this.HOME_ROOMS[0];
        const ownedSet = new Set(Array.isArray(homeItems) ? homeItems : []);
        const roomItems = this.HOME_ITEMS.filter(i => i.room === room.id && ownedSet.has(i.id));
        const rares = Array.isArray(petDataObj?.world?.rareCollection) ? petDataObj.world.rareCollection : [];
        const bookItems = room.isShowcase ? this.getShowcaseBook(rares) : [];
        const totalPages = Math.max(1, Math.ceil(bookItems.length / 8));
        const safePage = Math.max(0, Math.min(showcasePage || 0, totalPages - 1));

        let showcaseSvg = '';
        if (room.isShowcase) {
            const slotCoords = [
                { x: 52, y: 31 }, { x: 118, y: 31 }, { x: 202, y: 31 }, { x: 268, y: 31 },
                { x: 52, y: 81 }, { x: 118, y: 81 }, { x: 202, y: 81 }, { x: 268, y: 81 }
            ];
            const pageSlice = bookItems.slice(safePage * 8, (safePage + 1) * 8);
            showcaseSvg = pageSlice.map((r, idx) => {
                const pos = slotCoords[idx];
                if (!r.owned) {
                    return `<g opacity="0.45">
                        <circle cx="${pos.x}" cy="${pos.y - 10}" r="12" fill="#0f172a" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 2"/>
                        <text x="${pos.x}" y="${pos.y - 5}" text-anchor="middle" font-size="11" font-weight="bold" fill="#cbd5e1">?</text>
                    </g>`;
                }
                const starTxt = r.count > 1 ? `★${r.count}` : '';
                return `<g>
                    <circle cx="${pos.x}" cy="${pos.y - 10}" r="13" fill="#ffffff" fill-opacity="0.18" stroke="#facc15" stroke-width="1.4"/>
                    <text x="${pos.x}" y="${pos.y - 4}" text-anchor="middle" font-size="16">${escapeHTML(r.icon || '🏆')}</text>
                    ${starTxt ? `<text x="${pos.x}" y="${pos.y + 11}" text-anchor="middle" font-size="7.5" font-weight="bold" fill="#fde047">${starTxt}</text>` : ''}
                </g>`;
            }).join('');
        }

        const backSvg = room.isShowcase
            ? showcaseSvg
            : roomItems.filter(i => i.layer !== 'front').map(i => i.svg).join('');
        const frontSvg = room.isShowcase
            ? ''
            : roomItems.filter(i => i.layer === 'front').map(i => i.svg).join('');
        let petHtml = this.buildPetSvgHtml(petDataObj);

        let petsLayerHtml = `<div class="absolute left-1/2 bottom-[8%] -translate-x-1/2 z-10">${petHtml}</div>`;
        if (guestPetDataObj) {
            let guestHtml = this.buildPetSvgHtml(guestPetDataObj).replace('class="', 'class="xray-face-left ');
            if (justCelebrated) {
                petHtml = petHtml.replace('xray-float', 'xray-happy');
                guestHtml = guestHtml.replace('xray-float', 'xray-happy');
            }
            const hostName = escapeHTML(petDataObj.nickname || 'น้องเพื่อน');
            const guestName = escapeHTML(guestPetDataObj.nickname || 'น้องของฉัน');
            const hostHp = petDataObj.hp ?? 100;
            const roomGreetMap = {
                bath: 'แวะมาดูห้องน้ำเหรอ สดชื่นมากเลย! 🫧',
                bed: 'ห้องนอนนุ่มน่านอนสุดๆ 🌙',
                kitchen: 'หิวไหม เดี๋ยวชงกาแฟให้ดื่มนะ ☕',
                living: 'ยินดีต้อนรับสู่บ้านเรานะ! 🛋️',
                work: 'แวะมาส่องมุมทำงาน PACS กัน 💻'
            };
            const greetText = justCelebrated
                ? 'เย้! ขอบคุณที่มาลูบหัวให้นะ 💖'
                : (hostHp <= 0 ? 'ช่วยด้วย... ตุยอยู่ครับ 💀' : (hostHp <= 40 ? 'ไม่ค่อยสบายเลย ขอกำลังใจหน่อย 🤒' : (roomGreetMap[room.id] || 'ยินดีต้อนรับนะ! ✨')));

            petsLayerHtml = `
                <div class="xray-bubble-anim absolute left-1/2 top-9 -translate-x-1/2 z-30 px-2.5 py-1 rounded-full bg-white/95 border border-indigo-200 text-[10px] font-bold text-indigo-900 shadow-sm whitespace-nowrap max-w-[90%] truncate">
                    💬 ${greetText}
                </div>
                ${justCelebrated ? '<span class="xray-heart-pop pointer-events-none absolute left-1/2 bottom-[42%] z-30 text-2xl">💖</span>' : ''}
                <div class="absolute left-[36%] bottom-[8%] -translate-x-1/2 z-10 flex flex-col items-center scale-[0.82] sm:scale-100 origin-bottom">
                    <span class="mb-0.5 px-1.5 py-0.5 rounded-full bg-white/85 border border-slate-200 text-[9px] font-bold text-slate-700 whitespace-nowrap shadow-sm">${hostName}</span>
                    ${petHtml}
                </div>
                <div class="absolute left-[64%] bottom-[8%] -translate-x-1/2 z-10 flex flex-col items-center scale-[0.82] sm:scale-100 origin-bottom">
                    <span class="mb-0.5 px-1.5 py-0.5 rounded-full bg-indigo-600/90 text-[9px] font-bold text-white whitespace-nowrap shadow-sm">${guestName}</span>
                    ${guestHtml}
                </div>
            `;
        }

        return `<div class="relative w-full aspect-[16/9] select-none overflow-hidden">
            <svg viewBox="0 0 320 180" class="w-full h-full block">${room.bgSvg}${backSvg}</svg>
            ${petsLayerHtml}
            ${frontSvg ? `<svg viewBox="0 0 320 180" class="w-full h-full absolute inset-0 z-20 pointer-events-none">${frontSvg}</svg>` : ''}
            <div class="absolute top-2 left-2 z-30 px-2 py-0.5 rounded-full bg-slate-900/65 text-white text-[10px] font-bold backdrop-blur-sm">${room.icon} ${room.name} (${room.isShowcase ? `${rares.length}/${bookItems.length} • หน้า ${safePage + 1}/${totalPages}` : `${roomItems.length}/5`})</div>
            ${badgeLabel ? `<div class="absolute top-2 right-2 z-30 px-2 py-0.5 rounded-full bg-white/85 text-indigo-900 border border-indigo-200 text-[10px] font-bold backdrop-blur-sm">${badgeLabel}</div>` : ''}
        </div>`;
    },
    selectMyHomeRoom(roomId) {
        this._currentMyHomeRoom = roomId;
        this.renderMyHome();
    },
    renderMyHome() {
        const tabsEl = document.getElementById('petMyHomeRoomTabs');
        const stageEl = document.getElementById('petMyHomeStage');
        const gridEl = document.getElementById('petMyHomeItemsGrid');
        const titleEl = document.getElementById('petMyHomeRoomTitle');
        const progTxt = document.getElementById('petMyHomeProgressText');
        const progBar = document.getElementById('petMyHomeProgressBar');
        if (!tabsEl || !stageEl || !gridEl) return;

        const state = this.getPetState();
        const ownedHome = state.homeItems || [];
        const total = this.HOME_ITEMS.length;
        const pct = Math.round((ownedHome.length / total) * 100);
        if (progTxt) progTxt.textContent = `${ownedHome.length}/${total} ชิ้น (${pct}%)`;
        if (progBar) progBar.style.width = `${pct}%`;

        const myRares = Array.isArray(state?.world?.rareCollection) ? state.world.rareCollection : [];
        tabsEl.innerHTML = this.HOME_ROOMS.map(r => {
            const cnt = r.isShowcase ? myRares.length : this.HOME_ITEMS.filter(i => i.room === r.id && ownedHome.includes(i.id)).length;
            const active = this._currentMyHomeRoom === r.id;
            const badgeTxt = r.isShowcase ? `(${cnt})` : `(${cnt}/5)`;
            return `<button type="button" onclick="XrayAssistant.selectMyHomeRoom('${r.id}')" class="px-2.5 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap border transition ${active ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-slate-50 hover:bg-indigo-50 text-slate-700 border-slate-200'}">${r.icon} ${r.name} <span class="opacity-80">${badgeTxt}</span></button>`;
        }).join('');

        const stage = this.getPetStage(state.exp);
        const room = this.HOME_ROOMS.find(r => r.id === this._currentMyHomeRoom) || this.HOME_ROOMS[0];
        const bookItems = room.isShowcase ? this.getShowcaseBook(myRares) : [];
        const totalPages = Math.max(1, Math.ceil(bookItems.length / 8));
        this._myShowcasePage = Math.max(0, Math.min(this._myShowcasePage || 0, totalPages - 1));

        stageEl.innerHTML = this.buildRoomSceneHtml(this._currentMyHomeRoom, ownedHome, state, `${stage.icon} Lv.${stage.level}`, null, false, this._myShowcasePage);

        if (room.isShowcase) {
            const ownedTotal = bookItems.filter(i => i.owned).length;
            const pageItems = bookItems.slice(this._myShowcasePage * 8, (this._myShowcasePage + 1) * 8);
            if (titleEl) titleEl.textContent = `📖 สมุดสะสมของฉัน (${ownedTotal}/${bookItems.length} ชิ้น)`;

            const pagerHtml = `<div class="sm:col-span-2 flex items-center justify-between gap-2 p-2 rounded-xl bg-indigo-50 border border-indigo-200 text-xs">
                <button type="button" onclick="XrayAssistant.stepShowcasePage('my', -1)" ${this._myShowcasePage <= 0 ? 'disabled' : ''} class="px-2.5 py-1 rounded-lg font-bold transition ${this._myShowcasePage <= 0 ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-white hover:bg-indigo-100 text-indigo-800 border border-indigo-200'}">◀ หน้าก่อน</button>
                <span class="font-extrabold text-indigo-950">📖 หน้า ${this._myShowcasePage + 1} / ${totalPages}</span>
                <button type="button" onclick="XrayAssistant.stepShowcasePage('my', 1)" ${this._myShowcasePage >= totalPages - 1 ? 'disabled' : ''} class="px-2.5 py-1 rounded-lg font-bold transition ${this._myShowcasePage >= totalPages - 1 ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-white hover:bg-indigo-100 text-indigo-800 border border-indigo-200'}">หน้าถัดไป ▶</button>
            </div>`;

            const cardsHtml = pageItems.map(r => r.owned
                ? `<div class="p-2.5 rounded-2xl border border-amber-300 bg-amber-50/60 flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2 min-w-0">
                        <span class="text-xl shrink-0">${escapeHTML(r.icon)}</span>
                        <div class="min-w-0">
                            <div class="font-bold text-xs text-slate-900 truncate">${escapeHTML(r.name)}</div>
                            <div class="text-[10px] text-amber-800 font-semibold truncate">${escapeHTML(r.src)}</div>
                        </div>
                    </div>
                    <span class="px-2 py-0.5 rounded-lg bg-amber-200 text-amber-950 text-[10px] font-extrabold shrink-0">★${r.count}</span>
                </div>`
                : `<div class="p-2.5 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2 opacity-75">
                    <div class="flex items-center gap-2 min-w-0">
                        <span class="text-lg shrink-0 grayscale opacity-50">🔒</span>
                        <div class="min-w-0">
                            <div class="font-bold text-xs text-slate-500 truncate">??? (ยังไม่ปลดล็อก)</div>
                            <div class="text-[10px] text-slate-400 truncate">${escapeHTML(r.src)}</div>
                        </div>
                    </div>
                </div>`
            ).join('');

            gridEl.innerHTML = pagerHtml + cardsHtml;
        } else {
            const items = this.HOME_ITEMS.filter(i => i.room === room.id);
            const ownedCount = items.filter(i => ownedHome.includes(i.id)).length;
            if (titleEl) titleEl.textContent = `${room.icon} ของแต่ง${room.name} (${ownedCount}/5 ชิ้น)`;

            gridEl.innerHTML = items.map(item => {
                const has = ownedHome.includes(item.id);
                return `<div class="p-2.5 rounded-2xl border ${has ? 'border-emerald-300 bg-emerald-50/50' : 'border-slate-200 bg-white'} flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2 min-w-0">
                        <span class="text-xl shrink-0">${item.icon}</span>
                        <div class="min-w-0">
                            <div class="font-bold text-xs text-slate-900 truncate">${item.name}</div>
                            <div class="text-[10px] text-slate-500 truncate">${item.desc}</div>
                        </div>
                    </div>
                    ${has
                        ? `<span class="px-2 py-1 rounded-xl bg-emerald-100 text-emerald-800 text-[10px] font-bold shrink-0">✓ วางแล้ว</span>`
                        : `<button type="button" onclick="XrayAssistant.buyOrUseItem('${item.id}')" class="px-2.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] shrink-0">ซื้อ ${item.price} 🪙</button>`}
                </div>`;
            }).join('');
        }
    },
    renderPetModal() {
        const state = this.getPetState();
        const stage = this.getPetStage(state.exp);
        document.getElementById('petModalStageBadge').textContent = `${stage.icon} ${stage.name}`;
        const nickEl = document.getElementById('petModalNickname');
        if (nickEl) nickEl.textContent = state.nickname || 'น้อง Xray';
        const streakEl = document.getElementById('petStreakText');
        if (streakEl) streakEl.textContent = state.streak || 0;
        const leaveBanner = document.getElementById('petLeaveSyncBanner');
        if (leaveBanner) leaveBanner.classList.toggle('hidden', !this.isUserOnLeaveDate(getLocalDateStr()));
        this.renderShopPreview();
        document.getElementById('petStatHp').textContent = `${state.hp}/100`;
        document.getElementById('petStatMood').textContent = `${state.mood}%`;
        document.getElementById('petModalStageBadge').textContent = `${stage.icon} Lv.${stage.level} ${stage.name}`;
        document.getElementById('petModalStageBadge').title = stage.trait;
        document.getElementById('petStatExp').textContent = stage.nextExp ? `${state.exp}/${stage.nextExp}` : `${state.exp} MAX`;
        document.getElementById('petStatCoins').textContent = `🪙 ${state.coins}`;
        document.getElementById('petDailyCoinText').textContent = `${state.dailyCoinsEarned || 0}/10`;

        const alertBox = document.getElementById('petHealthAlertBox');
        if (state.hp <= 0) {
            alertBox.className = 'p-3 rounded-2xl border bg-slate-900 border-slate-700 text-white text-xs font-bold flex items-center justify-between gap-2';
            alertBox.innerHTML = `<span>💀 น้อง Xray ตุยแล้วเพราะขาดการดูแล!</span><button type="button" onclick="XrayAssistant.buyOrUseItem('med_revive')" class="px-3 py-1.5 bg-amber-400 text-slate-900 rounded-xl font-extrabold shrink-0">✨ ชุบชีวิต (10🪙)</button>`;
        } else if (state.hp <= 40) {
            alertBox.className = 'p-3 rounded-2xl border bg-rose-50 border-rose-300 text-rose-800 text-xs font-bold flex items-center justify-between gap-2';
            alertBox.innerHTML = `<span>🤒 น้องกำลังป่วย! รีบให้อาหาร/พักผ่อน หรือซื้อยา</span><button type="button" onclick="XrayAssistant.buyOrUseItem('med_heal')" class="px-3 py-1.5 bg-rose-600 text-white rounded-xl font-bold shrink-0">💊 ซื้อยา (5🪙)</button>`;
        } else {
            alertBox.className = 'hidden';
        }

        const spSelector = document.getElementById('petSpeciesSelector');
        if (spSelector) {
            const currentSp = state.species || 'cat';
            spSelector.innerHTML = Object.entries(this.PET_SPECIES).map(([key, sp]) => {
                const isActive = currentSp === key;
                return `<button type="button" onclick="XrayAssistant.setPetSpecies('${key}')" class="py-1.5 px-1 rounded-xl border text-center transition flex flex-col items-center gap-0.5 ${isActive ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm font-bold' : 'bg-white hover:bg-indigo-50 text-slate-700 border-slate-200 font-semibold'}">
                    <span class="text-base leading-none">${sp.icon}</span>
                    <span class="text-[10px] leading-tight">${sp.name}</span>
                </button>`;
            }).join('');
        }

        const grid = document.getElementById('petActionsGrid');
        grid.innerHTML = this.PET_ACTIONS.map(a => {
            const done = !!state.dailyActions?.[a.key];
            const disabled = done || state.hp <= 0;
            return `<button type="button" onclick="XrayAssistant.doPetAction('${a.key}')" ${disabled ? 'disabled' : ''} class="p-3 rounded-2xl border text-left transition ${disabled ? 'bg-slate-100 border-slate-200 opacity-60 cursor-not-allowed' : 'bg-indigo-50/60 hover:bg-indigo-100 border-indigo-200 shadow-sm'}">
                <div class="flex items-center justify-between mb-1">
                    <span class="text-xl">${a.icon}</span>
                    <span class="text-[10px] font-bold px-1.5 py-0.5 rounded-md ${done ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-indigo-700'}">${done ? '✓ ทำแล้ว' : '1 ครั้ง/วัน'}</span>
                </div>
                <div class="font-bold text-slate-900 text-xs">${a.name}</div>
                <div class="text-[10px] text-slate-500 mt-0.5">${a.desc}</div>
            </button>`;
        }).join('');

        const visibleItems = this.getVisibleShopItems(state);
        const shopCountEl = document.getElementById('petShopTabCount');
        if (shopCountEl) shopCountEl.textContent = visibleItems.length;
        const hasFestival = visibleItems.some(i => i.isFestival);
        const cats = [
            { id: 'all', label: `ทั้งหมด (${visibleItems.length})` },
            ...(hasFestival ? [{ id: 'festival', label: '🎊 เทศกาล' }] : []),
            { id: 'home', label: `🏠 แต่งบ้าน (${this.HOME_ITEMS.length})` },
            { id: 'consumable', label: '💊 ยา/ฟื้นชีพ' },
            { id: 'head', label: '🎩 หมวก' }, { id: 'eye', label: '🥽 แว่น' },
            { id: 'body', label: '🦺 ชุด' }, { id: 'hand', label: '🩻 อุปกรณ์' }, { id: 'aura', label: '✨ ออร่า' }
        ];
        document.getElementById('petShopCatTabs').innerHTML = cats.map(c =>
            `<button type="button" onclick="XrayAssistant._currentShopCat='${c.id}'; XrayAssistant.renderPetModal();" class="px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap border ${this._currentShopCat === c.id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-600 border-slate-200'}">${c.label}</button>`
        ).join('');

        const items = this._currentShopCat === 'all'
            ? visibleItems
            : (this._currentShopCat === 'festival'
                ? visibleItems.filter(i => i.isFestival)
                : visibleItems.filter(i => i.cat === this._currentShopCat));
        document.getElementById('petShopGrid').innerHTML = items.map(item => {
            const isHome = item.cat === 'home';
            const owned = isHome ? state.homeItems?.includes(item.id) : state.ownedItems?.includes(item.id);
            const equipped = !isHome && state.equipped?.[item.cat] === item.id;
            const isPreviewing = !isHome && this._previewEquipped?.[item.cat] === item.id;
            const canPreview = item.cat !== 'consumable' && !isHome;

            let btnHtml = '';
            if (item.cat === 'consumable') {
                btnHtml = `<button type="button" onclick="XrayAssistant.buyOrUseItem('${item.id}')" class="w-full py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-[11px]">ซื้อและใช้ (${item.price} 🪙)</button>`;
            } else if (isHome) {
                btnHtml = owned
                    ? `<button type="button" onclick="XrayAssistant._currentMyHomeRoom='${item.room}'; XrayAssistant.switchPetTab('home');" class="w-full py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold text-[11px]">✓ วางในห้องแล้ว (ดู →)</button>`
                    : `<button type="button" onclick="XrayAssistant.buyOrUseItem('${item.id}')" class="w-full py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px]">แต่งบ้าน ${item.price} 🪙</button>`;
            } else if (equipped) {
                btnHtml = `<button type="button" onclick="XrayAssistant.toggleEquip('${item.id}')" class="w-full py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-[11px]">ถอดออก</button>`;
            } else if (owned) {
                btnHtml = `<button type="button" onclick="XrayAssistant.toggleEquip('${item.id}')" class="w-full py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px]">สวมใส่</button>`;
            } else {
                btnHtml = `<button type="button" onclick="XrayAssistant.buyOrUseItem('${item.id}')" class="w-full py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px]">แลก ${item.price} 🪙</button>`;
            }

            const cardBorder = isPreviewing
                ? 'border-indigo-500 ring-2 ring-indigo-200 bg-indigo-50/40'
                : (equipped ? 'border-emerald-400 bg-emerald-50/40' : 'border-slate-200 bg-white');

            return `<div class="p-2.5 rounded-2xl border ${cardBorder} flex flex-col justify-between gap-2 transition">
                <div ${canPreview ? `onclick="XrayAssistant.previewShopItem('${item.id}')"` : ''} class="flex items-start gap-2 ${canPreview ? 'cursor-pointer hover:opacity-80' : ''}" title="${canPreview ? 'แตะเพื่อลองสวมใส่ดูตัวอย่าง' : ''}">
                    <span class="text-xl shrink-0">${item.icon}</span>
                    <div class="min-w-0 flex-1">
                        <div class="font-bold text-xs text-slate-900 truncate flex items-center gap-1">
                            <span>${item.name}</span>
                            ${isPreviewing ? '<span class="text-[9px] px-1 py-0.5 rounded bg-indigo-600 text-white shrink-0">ลองใส่</span>' : ''}
                        </div>
                        <div class="text-[10px] text-slate-500 leading-tight">${item.desc || (canPreview ? 'แตะไอคอนเพื่อลองใส่' : '')}</div>
                    </div>
                </div>
                ${btnHtml}
            </div>`;
        }).join('');
    },
    doPetAction(actionKey) {
        const state = this.getPetState();
        if (state.hp <= 0) { showToast('น้องตุยอยู่ ต้องชุบชีวิตก่อนนะครับ!', 'error'); return; }
        if (state.dailyActions?.[actionKey]) { showToast('ทำกิจกรรมนี้ไปแล้ววันนี้ (จำกัด 1 ครั้ง/วัน)', 'warning'); return; }
        const act = this.PET_ACTIONS.find(a => a.key === actionKey);
        if (!act) return;

        const oldStage = this.getPetStage(state.exp).level;
        state.dailyActions[actionKey] = true;
        state.exp += act.exp;
        state.hp = Math.min(100, state.hp + act.hp);
        state.mood = Math.min(100, state.mood + act.mood);

        const rawReward = (state.mood >= 85 && Math.random() < 0.45) ? 3 : 1;
        const gained = this.addCoinsCapped(state, rawReward, false);

        this.savePetState(state);
        this.triggerEmote(act.anim, act.emoji);
        this.renderPetModal();

        const coinMsg = gained > 0 ? ` น้องให้โบนัส +${gained} เหรียญ!` : ' (ครบเพดาน 10 เหรียญ/วันแล้ว)';
        showToast(`${act.icon} ${act.name}สำเร็จ!${coinMsg}`, 'success');

        const newStageObj = this.getPetStage(state.exp);
        if (newStageObj.level > oldStage) {
            setTimeout(() => showToast(`🎉 น้อง Xray เติบโตเป็น "${newStageObj.icon} ${newStageObj.name}" แล้ว!`, 'success'), 800);
        }
    },
    buyOrUseItem(itemId) {
        const state = this.getPetState();
        const item = this.getAllShopItems().find(i => i.id === itemId);
        if (!item) return;
        if (state.coins < item.price) {
            showToast(`เหรียญไม่พอครับ (ต้องการ ${item.price} 🪙 แต่มี ${state.coins} 🪙)`, 'warning');
            return;
        }
        if (item.id === 'med_revive') {
            if (state.hp > 0) { showToast('น้องยังมีชีวิตอยู่ครับ ไม่ต้องชุบชีวิต!', 'warning'); return; }
            state.coins -= item.price;
            state.hp = 60;
            state.mood = 70;
            this.savePetState(state);
            this.triggerEmote('revive', '✨');
            this.renderPetModal();
            showToast('✨ ชุบชีวิตน้อง Xray สำเร็จแล้ว! ดูแลน้องดีๆ นะครับ', 'success');
            return;
        }
        if (item.id === 'med_heal') {
            if (state.hp <= 0) { showToast('น้องตุยแล้ว ต้องใช้น้ำยาชุบชีวิตครับ', 'error'); return; }
            if (state.hp >= 100) { showToast('น้องแข็งแรงเต็ม 100 อยู่แล้วครับ!', 'warning'); return; }
            state.coins -= item.price;
            state.hp = Math.min(100, state.hp + 50);
            this.savePetState(state);
            this.triggerEmote('happy', '💊');
            this.renderPetModal();
            showToast('💊 รักษาน้องเรียบร้อย! สุขภาพฟื้นฟู +50 HP', 'success');
            return;
        }
        if (item.cat === 'home') {
            if (!Array.isArray(state.homeItems)) state.homeItems = [];
            if (state.homeItems.includes(item.id)) {
                showToast('คุณมีของแต่งบ้านชิ้นนี้อยู่แล้วครับ!', 'warning');
                return;
            }
            state.coins -= item.price;
            state.homeItems.push(item.id);
            this.savePetState(state);
            this.triggerEmote('happy', item.icon);
            this.renderPetModal();
            this.renderMyHome();
            const rm = this.HOME_ROOMS.find(r => r.id === item.room);
            showToast(`🏠 ซื้อ "${item.name}" จัดวางใน${rm ? rm.name : 'บ้าน'}เรียบร้อย!`, 'success');
            return;
        }
        if (state.ownedItems?.includes(item.id)) {
            showToast('คุณมีไอเทมชิ้นนี้อยู่แล้วครับ!', 'warning');
            return;
        }
        state.coins -= item.price;
        if (!state.ownedItems) state.ownedItems = [];
        state.ownedItems.push(item.id);
        if (!state.equipped) state.equipped = {};
        state.equipped[item.cat] = item.id;
        this.savePetState(state);
        this.triggerEmote('happy', item.icon);
        this.renderPetModal();
        showToast(`🛍️ แลกและสวมใส่ "${item.name}" เรียบร้อย!`, 'success');
    },
    toggleEquip(itemId) {
        const state = this.getPetState();
        const item = this.getAllShopItems().find(i => i.id === itemId);
        if (!item) return;
        if (!state.equipped) state.equipped = {};
        state.equipped[item.cat] = (state.equipped[item.cat] === item.id) ? null : item.id;
        this.savePetState(state);
        this.renderPetModal();
    },

    // --- FRIEND-HELP-FRIEND & CLOUD-FIRST SYNC ---
    bindCloudFlushEvents() {
        if (this._flushBound) return;
        this._flushBound = true;
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'hidden') this.flushCloudPetSync();
        });
        window.addEventListener('pagehide', () => this.flushCloudPetSync());
    },
    startPetDocListener() {
        this.stopPetDocListener();
        if (!currentUser || currentUser.role === 'admin' || !navigator.onLine) return;
        const uid = currentUser.id;
        this._petDocUnsub = fs.collection(COL.PETS).doc(uid).onSnapshot((doc) => {
            if (!currentUser || currentUser.id !== uid || !doc.exists) return;
            if (doc.metadata && doc.metadata.fromCache) return;
            if (this._pendingCloudSync || this._cloudPushInFlight) return;

            const cloud = doc.data();
            if (!cloud || !cloud.petData) return;
            const incoming = { ...cloud.petData };
            if (typeof incoming.dnnV2 === 'string') {
                try { incoming.dnnV2 = JSON.parse(incoming.dnnV2); } catch (_) { delete incoming.dnnV2; }
            }
            const cloudTime = Number(cloud.updatedAtMs || incoming.updatedAtMs || 0);
            const localTime = Number(this.getPetState().updatedAtMs || 0);
            if (cloudTime > localTime) {
                incoming._syncedFromCloud = true;
                localStorage.setItem(this._petKey(), JSON.stringify(incoming));
                this.applyPetStageVisual();
                if (!document.getElementById('xrayPetModal')?.classList.contains('hidden')) {
                    this.renderPetModal();
                }
            }
        }, (err) => {
            console.warn('Pet live listener skipped:', err?.code || err?.message);
        });
    },
    stopPetDocListener() {
        if (typeof this._petDocUnsub === 'function') {
            this._petDocUnsub();
            this._petDocUnsub = null;
        }
    },
    async _pushPetToCloud(state = null) {
        if (!currentUser || currentUser.role === 'admin' || !navigator.onLine) return false;
        if (typeof isPrimaryCloudDown !== 'undefined' && isPrimaryCloudDown) return false;
        if (this._cloudPushInFlight) return false;

        this._cloudPushInFlight = true;
        try {
            let targetState = state || this.getPetState();
            if (!this._cloudSyncVerified && !targetState.isManualReset) {
                const ok = await this.syncPetFromCloud();
                if (!ok) return false;
                targetState = this.getPetState();
            }
            const stage = this.getPetStage(targetState.exp);
            const safePetData = { ...targetState };
            if (safePetData.dnnV2 && typeof safePetData.dnnV2 === 'object') {
                safePetData.dnnV2 = JSON.stringify(safePetData.dnnV2);
            }
            await fsSet(COL.PETS, currentUser.id, {
                userId: currentUser.id,
                ownerName: currentUser.name,
                jobTitle: currentUser.jobTitle || '',
                nickname: targetState.nickname || 'น้อง Xray',
                species: targetState.species || 'cat',
                hp: targetState.hp,
                mood: targetState.mood,
                stageLevel: stage.level,
                stageName: stage.name,
                stageIcon: stage.icon,
                homeCount: Array.isArray(targetState.homeItems) ? targetState.homeItems.length : 0,
                petData: safePetData,
                updatedAtMs: targetState.updatedAtMs || Date.now(),
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            }, true);
            this._pendingCloudSync = false;
            this._cloudRetryCount = 0;
            return true;
        } catch (err) {
            const code = String(err?.code || '').toLowerCase();
            const isFatal = code === 'permission-denied' || code === 'resource-exhausted' || code === 'unauthenticated';
            console.warn('Cloud pet sync failed:', err?.code || err?.message);
            if (isFatal || this._cloudRetryCount >= 3) {
                this._pendingCloudSync = false;
                return false;
            }
            this._pendingCloudSync = true;
            this._cloudRetryCount += 1;
            const backoffMs = 5000 * Math.pow(3, this._cloudRetryCount - 1); // 5s -> 15s -> 45s
            if (this._cloudRetryTimer) clearTimeout(this._cloudRetryTimer);
            this._cloudRetryTimer = setTimeout(() => {
                this._cloudRetryTimer = null;
                if (this._pendingCloudSync && navigator.onLine && currentUser && currentUser.role !== 'admin') {
                    this._pushPetToCloud();
                }
            }, backoffMs);
            return false;
        } finally {
            this._cloudPushInFlight = false;
        }
    },
    scheduleCloudPetSync(state, immediate = true) {
        if (!currentUser || currentUser.role === 'admin' || !navigator.onLine) return;
        if (typeof isPrimaryCloudDown !== 'undefined' && isPrimaryCloudDown) return;
        this._pendingCloudSync = true;
        if (this._cloudSyncTimer) {
            clearTimeout(this._cloudSyncTimer);
            this._cloudSyncTimer = null;
        }
        if (immediate) {
            this._pushPetToCloud(state);
        } else {
            this._cloudSyncTimer = setTimeout(() => {
                this._cloudSyncTimer = null;
                this._pushPetToCloud();
            }, 45000);
        }
    },
    flushCloudPetSync() {
        if (!this._pendingCloudSync && !this._cloudSyncTimer) return Promise.resolve(false);
        if (this._cloudSyncTimer) {
            clearTimeout(this._cloudSyncTimer);
            this._cloudSyncTimer = null;
        }
        return this._pushPetToCloud();
    },
    async syncPetFromCloud() {
        if (!currentUser || !navigator.onLine) return false;
        const uid = currentUser.id;
        try {
            const doc = await withFsTimeout(fs.collection(COL.PETS).doc(uid).get({ source: 'server' }), 6000);
            if (!currentUser || currentUser.id !== uid) return false;
            this._cloudSyncVerified = true;

            const local = this.getPetState();
            if (!doc.exists) {
                if (!local._syncedFromCloud) {
                    local._syncedFromCloud = true;
                    localStorage.setItem(this._petKey(), JSON.stringify(local));
                }
                return true;
            }
            const cloud = doc.data();
            if (!cloud || !cloud.petData) return true;
            if (typeof cloud.petData.dnnV2 === 'string') {
                try { cloud.petData.dnnV2 = JSON.parse(cloud.petData.dnnV2); } catch (_) { delete cloud.petData.dnnV2; }
            }

            const cloudTime = Number(cloud.updatedAtMs || cloud.petData.updatedAtMs || 0);
            const localTime = Number(local.updatedAtMs || 0);
            const localIsFresh = (local.exp || 0) === 0 && (local.ownedItems || []).length === 0 && (local.homeItems || []).length === 0;
            const cloudIsFresh = (cloud.petData.exp || 0) === 0 && (cloud.petData.ownedItems || []).length === 0 && (cloud.petData.homeItems || []).length === 0;
            const neverSyncedOnDevice = !local._syncedFromCloud && !local.isManualReset;
            const cloudHasMoreProgress = (cloud.petData.exp || 0) > (local.exp || 0)
                || (cloud.petData.ownedItems || []).length > (local.ownedItems || []).length
                || (cloud.petData.homeItems || []).length > (local.homeItems || []).length;

            if (Array.isArray(cloud.petData.learnedSamples) && cloud.petData.learnedSamples.length > 0) {
                if (typeof XrayML !== 'undefined' && typeof XrayML.mergeCloudSamples === 'function') {
                    XrayML.mergeCloudSamples(cloud.petData.learnedSamples);
                }
            }

            if (cloudIsFresh && !localIsFresh && !cloud.petData.isManualReset) {
                local._syncedFromCloud = true;
                localStorage.setItem(this._petKey(), JSON.stringify(local));
                this.scheduleCloudPetSync(local);
                return true;
            }

            const cloudDateNewer = (cloud.petData.lastVisitDate || '') > (local.lastVisitDate || '');
            if (localIsFresh || cloudTime > localTime || cloudDateNewer || (neverSyncedOnDevice && cloudHasMoreProgress)) {
                const merged = { ...local, ...cloud.petData, _syncedFromCloud: true };
                localStorage.setItem(this._petKey(), JSON.stringify(merged));
                this.applyPetStageVisual();
                if (!document.getElementById('xrayPetModal')?.classList.contains('hidden')) {
                    this.renderPetModal();
                }
            } else if (!local._syncedFromCloud) {
                local._syncedFromCloud = true;
                localStorage.setItem(this._petKey(), JSON.stringify(local));
            }
            return true;
        } catch (err) {
            console.warn('Sync pet from cloud skipped:', err?.code || err?.message);
            return false;
        }
    },
    async resetMyPet() {
        if (!confirm('ต้องการรีเซ็ตน้อง Xray กลับไปเริ่มต้นใหม่หรือไม่?\n(EXP, เหรียญ, Streak, ของแต่งบ้าน และชุดที่ซื้อไว้ทั้งหมดจะถูกล้างเป็น 0 — ไม่กระทบข้อมูลลางานหลัก)')) {
            return;
        }
        const freshState = {
            nickname: 'น้อง Xray',
            species: 'cat',
            exp: 0, hp: 100, mood: 80, coins: 0,
            streak: 1, lastMoodDate: '', todayMood: null, lastBreathDate: '',
            dailyCoinsEarned: 0, dailyUsageCoins: 0,
            dailyDonatedCoins: 0, dailyVisitedFriends: {},
            dailyActions: {}, lastVisitDate: getLocalDateStr(),
            ownedItems: [], homeItems: [], equipped: { head: null, eye: null, body: null, hand: null, aura: null },
            world: null, customMemory: [], learnedSamples: [], personality: 'warm',
            stressStats: { body: 0, social: 0, work: 0, night: 0 },
            lastMoodEvent: null, lastTeachCoinDate: '', dnnV2: null,
            isManualReset: true,
            _syncedFromCloud: true,
            updatedAtMs: typeof getSystemNow === 'function' ? getSystemNow() : Date.now()
        };
        this._previewEquipped = {};
        localStorage.setItem(this._petKey(), JSON.stringify(freshState));
        this.applyPetStageVisual();
        this.renderPetModal();
        this.renderMyHome();

        if (currentUser && navigator.onLine) {
            try {
                await fsSet(COL.PETS, currentUser.id, {
                    userId: currentUser.id,
                    ownerName: currentUser.name,
                    jobTitle: currentUser.jobTitle || '',
                    nickname: freshState.nickname,
                    species: freshState.species,
                    hp: freshState.hp,
                    mood: freshState.mood,
                    stageLevel: 1,
                    stageName: 'ผู้ช่วยฝึกหัด',
                    stageIcon: '🍼',
                    homeCount: 0,
                    petData: freshState,
                    updatedAtMs: freshState.updatedAtMs,
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                }, true);
            } catch (_) {}
        }
        showToast('🔄 รีเซ็ตน้อง Xray เริ่มต้นใหม่เรียบร้อยแล้ว!', 'success');
    },
    async claimPendingGifts(force = false) {
        if (!currentUser || !navigator.onLine) return;
        const nowMs = Date.now();
        if (!force && (nowMs - (this._lastGiftClaimMs || 0)) < 120000) return;
        this._lastGiftClaimMs = nowMs;
        try {
            const snap = await withFsTimeout(
                fs.collection(COL.PET_GIFTS).where('toUserId', '==', currentUser.id).get(),
                6000
            );
            if (snap.empty) return;

            const state = this.getPetState();
            const myPetName = state.nickname || 'น้อง Xray';
            let totalCoins = 0, totalHp = 0, totalItems = 0;
            const senders = new Set();
            const batch = fs.batch();

            snap.docs.forEach(doc => {
                const g = doc.data();
                if (g.coins > 0) totalCoins += Number(g.coins);
                if (g.hpBoost > 0 && state.hp > 0) totalHp += Number(g.hpBoost);
                if (g.itemId) {
                    if (!state.world) state.world = { inventory: {}, materials: {} };
                    if (g.itemKind === 'material' || String(g.itemId).startsWith('mat_')) {
                        if (!state.world.materials) state.world.materials = {};
                        state.world.materials[g.itemId] = (state.world.materials[g.itemId] || 0) + 1;
                    } else {
                        if (!state.world.inventory) state.world.inventory = {};
                        state.world.inventory[g.itemId] = (state.world.inventory[g.itemId] || 0) + 1;
                    }
                    totalItems += 1;
                }
                if (g.fromName) senders.add(g.fromName);
                batch.delete(doc.ref);
            });

            await withFsTimeout(batch.commit(), 6000);

            if (totalCoins > 0) state.coins = (state.coins || 0) + totalCoins;
            if (totalHp > 0 && state.hp > 0) state.hp = Math.min(100, state.hp + totalHp);
            this.savePetState(state);

            const senderTxt = Array.from(senders).slice(0, 3).join(', ');
            const rewardParts = [];
            if (totalCoins > 0) rewardParts.push(`+${totalCoins} 🪙`);
            if (totalHp > 0) rewardParts.push(`+${totalHp} HP`);
            if (totalItems > 0) rewardParts.push(`+${totalItems} ไอเทมเข้ากระเป๋า`);
            if (rewardParts.length > 0) {
                this.triggerEmote('happy', '🎁');
                showToast(`🎁 ${senderTxt} ส่งความช่วยเหลือให้ ${myPetName}: ${rewardParts.join(' และ ')}!`, 'success');
            }
        } catch (err) {
            console.warn('Claim pet gifts skipped:', err?.code || err?.message);
        }
    },
    async loadFriendsPets(forceRefresh = false) {
        const listEl = document.getElementById('petFriendsList');
        const donateTxt = document.getElementById('petDailyDonateText');
        if (!listEl || !currentUser) return;

        const myState = this.getPetState();
        if (donateTxt) donateTxt.textContent = `${myState.dailyDonatedCoins || 0}/10`;

        const nowMs = Date.now();
        const CACHE_TTL_MS = 15 * 60 * 1000; // ขยายแคชเป็น 15 นาที
        const REFRESH_COOLDOWN_MS = 30 * 1000;
        const LS_FRIENDS_KEY = `lms_xray_friends_cache_${currentUser.id}`;

        // ดึงจาก localStorage ก่อนหาก RAM ว่าง (เช่น เพิ่งเปิดแอปหรือกด F5)
        if (!forceRefresh && this._friendsListCache.list.length === 0) {
            try {
                const saved = JSON.parse(localStorage.getItem(LS_FRIENDS_KEY) || 'null');
                if (saved && Array.isArray(saved.list) && (nowMs - Number(saved.ts || 0)) < CACHE_TTL_MS) {
                    this._friendsListCache = saved;
                    this._friendsCache = {};
                    this._friendsById = {};
                    saved.list.forEach(f => {
                        this._friendsCache[f.userId] = String(f.nickname || 'น้อง Xray').replace(/[^ก-๙a-zA-Z0-9\s]/g, '').trim() || 'น้อง Xray';
                        this._friendsById[f.userId] = f;
                    });
                }
            } catch (_) {}
        }

        if (forceRefresh && (nowMs - this._friendsLastManualRefresh) < REFRESH_COOLDOWN_MS && this._friendsListCache.list.length > 0) {
            const waitSec = Math.ceil((REFRESH_COOLDOWN_MS - (nowMs - this._friendsLastManualRefresh)) / 1000);
            showToast(`เพิ่งอัปเดตไปครับ รออีก ${waitSec} วินาทีค่อยรีเฟรชใหม่นะ (ประหยัดโควต้า Cloud)`, 'warning');
            this.renderFriendsListFromCache();
            return;
        }

        if (!forceRefresh && this._friendsListCache.list.length > 0 && (nowMs - this._friendsListCache.ts) < CACHE_TTL_MS) {
            this.renderFriendsListFromCache();
            return;
        }

        if (!navigator.onLine) {
            listEl.innerHTML = `<div class="text-center text-xs text-rose-500 py-6">ไม่มีสัญญาณอินเทอร์เน็ต ไม่สามารถดึงข้อมูลเพื่อนได้</div>`;
            return;
        }
        listEl.innerHTML = `<div class="text-center text-xs text-slate-400 py-6 animate-pulse">กำลังโหลดบ้านของเพื่อนๆ...</div>`;

        try {
            const snap = await withFsTimeout(fs.collection(COL.PETS).get(), 8000);
            const friends = snap.docs
                .map(d => d.data())
                .filter(p => p.userId && p.userId !== currentUser.id && p.jobTitle !== 'admin' && p.userId !== 'u_admin')
                .sort((a, b) => (a.hp ?? 100) - (b.hp ?? 100) || ((b.homeCount ?? b.petData?.homeItems?.length ?? 0) - (a.homeCount ?? a.petData?.homeItems?.length ?? 0)));

            this._friendsListCache = { ts: Date.now(), list: friends };
            try { localStorage.setItem(LS_FRIENDS_KEY, JSON.stringify(this._friendsListCache)); } catch (_) {}
            if (forceRefresh) this._friendsLastManualRefresh = Date.now();
            this._friendsCache = {};
            this._friendsById = {};
            friends.forEach(f => {
                this._friendsCache[f.userId] = String(f.nickname || 'น้อง Xray').replace(/[^ก-๙a-zA-Z0-9\s]/g, '').trim() || 'น้อง Xray';
                this._friendsById[f.userId] = f;
            });

            this.renderFriendsListFromCache();
        } catch (err) {
            listEl.innerHTML = `<div class="text-center text-xs text-rose-500 py-6">โหลดข้อมูลเพื่อนไม่สำเร็จ กรุณาลองใหม่</div>`;
        }
    },
    renderFriendsListFromCache() {
        const listEl = document.getElementById('petFriendsList');
        const donateTxt = document.getElementById('petDailyDonateText');
        if (!listEl || !currentUser) return;

        const myState = this.getPetState();
        if (donateTxt) donateTxt.textContent = `${myState.dailyDonatedCoins || 0}/10`;

        const friends = this._friendsListCache.list || [];
        if (friends.length === 0) {
            listEl.innerHTML = `<div class="text-center text-xs text-slate-400 py-6">ยังไม่มีข้อมูลบ้านของเพื่อนในระบบ (เพื่อนจะปรากฏเมื่อเข้าใช้งานระบบ)</div>`;
            return;
        }

        const totalHome = this.HOME_ITEMS.length;
        const visitedMap = myState.dailyVisitedFriends || {};

        listEl.innerHTML = friends.map(f => {
            const safePetName = this._friendsCache[f.userId] || 'น้อง Xray';
            const petData = f.petData || {};
            const sp = this.PET_SPECIES[petData.species || f.species || 'cat'] || this.PET_SPECIES.cat;
            const stage = this.getPetStage(petData.exp ?? 0);
            const hp = f.hp ?? petData.hp ?? 100;
            const isDead = hp <= 0;
            const isSick = !isDead && hp <= 40;
            const homeItems = Array.isArray(petData.homeItems) ? petData.homeItems : [];
            const homePct = Math.round((homeItems.length / totalHome) * 100);
            const visitedToday = !!visitedMap[f.userId];

            const statusBadge = isDead
                ? `<span class="px-2 py-0.5 rounded-md bg-slate-900 text-white text-[10px] font-bold">💀 ตุย</span>`
                : (isSick
                    ? `<span class="px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 text-[10px] font-bold border border-rose-200">🤒 ป่วย (${hp} HP)</span>`
                    : `<span class="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-700 text-[10px] font-bold border border-emerald-200">💚 ${hp} HP</span>`);

            return `<div class="p-3 rounded-2xl border ${isDead ? 'border-slate-400 bg-slate-100/70' : (isSick ? 'border-rose-300 bg-rose-50/40' : 'border-slate-200 bg-white')} space-y-2">
                <div class="flex items-center justify-between gap-2">
                    <div class="min-w-0">
                        <div class="font-bold text-xs text-slate-900 truncate">${sp.icon} ${escapeHTML(safePetName)} <span class="text-indigo-600 font-bold">• ${stage.icon} Lv.${stage.level}</span></div>
                        <div class="text-[10px] text-slate-500 mt-0.5 flex items-center gap-1.5 flex-wrap">
                            <span>${stage.name}</span>
                            ${statusBadge}
                            ${visitedToday ? '<span class="text-pink-600 font-bold">✓ เยี่ยมแล้ววันนี้</span>' : ''}
                        </div>
                    </div>
                    <button type="button" onclick="XrayAssistant.openFriendHome('${f.userId}')" class="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm shrink-0 transition">🏡 เยี่ยมบ้าน</button>
                </div>
                <div class="space-y-1">
                    <div class="flex items-center justify-between text-[10px] font-semibold text-slate-600">
                        <span>🏠 ความก้าวหน้าบ้าน</span>
                        <span class="text-indigo-700 font-bold">${homeItems.length}/${totalHome} ชิ้น (${homePct}%)</span>
                    </div>
                    <div class="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div class="h-full bg-gradient-to-r from-indigo-500 to-cyan-500" style="width: ${homePct}%"></div>
                    </div>
                </div>
            </div>`;
        }).join('');
    },
    openFriendHome(userId) {
        if (!this._friendsById[userId]) return;
        this._visitingFriendId = userId;
        this._visitingFriendRoom = 'living';
        this._friendShowcasePage = 0;
        document.getElementById('petFriendsListView')?.classList.add('hidden');
        document.getElementById('petFriendVisitView')?.classList.remove('hidden');
        this.renderFriendHomeView();
    },
    closeFriendHome(rerenderList = true) {
        this._visitingFriendId = null;
        document.getElementById('petFriendVisitView')?.classList.add('hidden');
        document.getElementById('petFriendsListView')?.classList.remove('hidden');
        if (rerenderList && this._friendsListCache.list.length > 0) {
            this.renderFriendsListFromCache();
        }
    },
    selectFriendHomeRoom(roomId) {
        this._visitingFriendRoom = roomId;
        this.renderFriendHomeView();
    },
    renderFriendHomeView() {
        const viewEl = document.getElementById('petFriendVisitView');
        const f = this._friendsById[this._visitingFriendId];
        if (!viewEl || !f) return;

        const myState = this.getPetState();
        const safePetName = this._friendsCache[f.userId] || 'น้อง Xray';
        const petData = f.petData || { hp: f.hp ?? 100, exp: 0, species: f.species || 'cat', equipped: {}, homeItems: [] };
        const sp = this.PET_SPECIES[petData.species || f.species || 'cat'] || this.PET_SPECIES.cat;
        const stage = this.getPetStage(petData.exp ?? 0);
        const hp = f.hp ?? petData.hp ?? 100;
        const isDead = hp <= 0;
        const isSick = !isDead && hp <= 40;
        const homeItems = Array.isArray(petData.homeItems) ? petData.homeItems : [];
        const totalHome = this.HOME_ITEMS.length;
        const homePct = Math.round((homeItems.length / totalHome) * 100);
        const visitedToday = !!myState.dailyVisitedFriends?.[f.userId];
        const visitDisabled = visitedToday || isDead;
        const remainDonate = Math.max(0, 10 - (myState.dailyDonatedCoins || 0));
        const donateDisabled = remainDonate <= 0 || (myState.coins || 0) <= 0;

        const friendRares = Array.isArray(petData?.world?.rareCollection) ? petData.world.rareCollection : [];
        const roomTabsHtml = this.HOME_ROOMS.map(r => {
            const cnt = r.isShowcase ? friendRares.length : this.HOME_ITEMS.filter(i => i.room === r.id && homeItems.includes(i.id)).length;
            const active = this._visitingFriendRoom === r.id;
            const badgeTxt = r.isShowcase ? `(${cnt})` : `(${cnt}/5)`;
            return `<button type="button" onclick="XrayAssistant.selectFriendHomeRoom('${r.id}')" class="px-2.5 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap border transition ${active ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-slate-50 hover:bg-indigo-50 text-slate-700 border-slate-200'}">${r.icon} ${r.name} ${badgeTxt}</button>`;
        }).join('');

        const justCelebrated = this._justVisitedFriendId === f.userId;
        if (justCelebrated) this._justVisitedFriendId = null;

        const activeRoomObj = this.HOME_ROOMS.find(r => r.id === this._visitingFriendRoom);
        const friendBook = (activeRoomObj && activeRoomObj.isShowcase) ? this.getShowcaseBook(friendRares) : [];
        const friendTotalPages = Math.max(1, Math.ceil(friendBook.length / 8));
        this._friendShowcasePage = Math.max(0, Math.min(this._friendShowcasePage || 0, friendTotalPages - 1));

        const sceneHtml = this.buildRoomSceneHtml(
            this._visitingFriendRoom,
            homeItems,
            { ...petData, hp, nickname: safePetName },
            `${stage.icon} Lv.${stage.level} ${stage.name}`,
            myState,
            justCelebrated,
            this._friendShowcasePage
        );
        const itemsChipsHtml = (activeRoomObj && activeRoomObj.isShowcase)
            ? (`<div class="col-span-full flex items-center justify-between gap-2 p-2 rounded-xl bg-indigo-50 border border-indigo-200 text-[11px]">
                    <button type="button" onclick="XrayAssistant.stepShowcasePage('friend', -1)" ${this._friendShowcasePage <= 0 ? 'disabled' : ''} class="px-2.5 py-1 rounded-lg font-bold ${this._friendShowcasePage <= 0 ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-white hover:bg-indigo-100 text-indigo-800 border border-indigo-200'}">◀ หน้าก่อน</button>
                    <span class="font-extrabold text-indigo-950">📖 สมุดสะสมเพื่อน (${friendRares.length}/${friendBook.length}) • หน้า ${this._friendShowcasePage + 1}/${friendTotalPages}</span>
                    <button type="button" onclick="XrayAssistant.stepShowcasePage('friend', 1)" ${this._friendShowcasePage >= friendTotalPages - 1 ? 'disabled' : ''} class="px-2.5 py-1 rounded-lg font-bold ${this._friendShowcasePage >= friendTotalPages - 1 ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-white hover:bg-indigo-100 text-indigo-800 border border-indigo-200'}">หน้าถัดไป ▶</button>
                </div>` +
                friendBook.slice(this._friendShowcasePage * 8, (this._friendShowcasePage + 1) * 8).map(r => r.owned
                    ? `<div class="px-2.5 py-1.5 rounded-xl border bg-amber-50 border-amber-200 text-amber-900 text-[11px] font-bold flex items-center justify-between gap-1">
                        <span class="truncate">${escapeHTML(r.icon)} ${escapeHTML(r.name)}</span>
                        <span class="text-[10px] text-amber-700 shrink-0">★${r.count}</span>
                    </div>`
                    : `<div class="px-2.5 py-1.5 rounded-xl border border-dashed bg-slate-50 border-slate-200 text-slate-400 text-[11px] font-bold flex items-center gap-1">
                        <span>🔒</span><span class="truncate">???</span>
                    </div>`
                ).join(''))
            : this.HOME_ITEMS.filter(i => i.room === this._visitingFriendRoom).map(i => {
                const has = homeItems.includes(i.id);
                return `<div class="px-2.5 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1.5 ${has ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-400'}">
                    <span>${has ? i.icon : '🔒'}</span>
                    <span class="truncate">${has ? i.name : 'ยังไม่ปลดล็อก'}</span>
                </div>`;
            }).join('');

        viewEl.innerHTML = `
            <div class="flex items-center justify-between gap-2">
                <button type="button" onclick="XrayAssistant.closeFriendHome()" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition">← กลับหน้ารายชื่อเพื่อน</button>
                <span class="text-[11px] font-bold text-indigo-700">🏠 ${homeItems.length}/${totalHome} ชิ้น (${homePct}%)</span>
            </div>

            <div class="p-3 rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex items-center justify-between gap-2">
                <div class="min-w-0">
                    <div class="font-extrabold text-sm truncate">${sp.icon} บ้านของ ${escapeHTML(safePetName)}</div>
                    <div class="text-[11px] text-cyan-200 mt-0.5">${stage.icon} Lv.${stage.level} ${stage.name} • ${petData.exp || 0} EXP</div>
                </div>
                <div class="text-right shrink-0">
                    <div class="text-xs font-extrabold ${isDead ? 'text-slate-300' : (isSick ? 'text-rose-300' : 'text-emerald-300')}">${isDead ? '💀 ตุย' : (isSick ? `🤒 ป่วย (${hp} HP)` : `💚 ${hp}/100 HP`)}</div>
                    <div class="text-[10px] text-slate-300">ชุดที่ใส่: ${Object.values(petData.equipped || {}).filter(Boolean).length}/5 ช่อง</div>
                </div>
            </div>

            <div class="flex gap-1.5 overflow-x-auto pb-1">${roomTabsHtml}</div>
            <div class="rounded-2xl overflow-hidden border border-slate-200 shadow-inner bg-slate-100">${sceneHtml}</div>

            <div class="grid grid-cols-2 sm:grid-cols-3 gap-1.5">${itemsChipsHtml}</div>

            <div class="p-3 rounded-2xl bg-sky-50 border border-sky-200 space-y-2">
                <div class="flex items-center justify-between text-xs font-bold text-sky-900">
                    <span>🤝 ช่วยเหลือน้องเพื่อน</span>
                    <span class="text-[11px] font-semibold text-sky-700">บริจาควันนี้ ${myState.dailyDonatedCoins || 0}/10 🪙</span>
                </div>
                <div class="flex flex-wrap gap-1.5">
                    <button type="button" onclick="XrayAssistant.sendFriendHelp('${f.userId}', 'visit', 0)" ${visitDisabled ? 'disabled' : ''} class="px-3 py-1.5 rounded-xl text-xs font-bold border transition ${visitDisabled ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed' : 'bg-pink-500 hover:bg-pink-600 text-white border-pink-600 shadow-sm'}">
                        ${visitedToday ? '✓ เยี่ยมแล้ววันนี้' : '💖 ลูบหัวเยี่ยม (+5 HP ฟรี)'}
                    </button>
                    ${[1, 3, 5].map(amt => {
                        const cant = donateDisabled || amt > remainDonate || amt > (myState.coins || 0);
                        return `<button type="button" onclick="XrayAssistant.sendFriendHelp('${f.userId}', 'coins', ${amt})" ${cant ? 'disabled' : ''} class="px-2.5 py-1.5 rounded-xl text-xs font-bold border transition ${cant ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed' : 'bg-amber-400 hover:bg-amber-500 text-slate-900 border-amber-500'}">🪙 ส่ง ${amt}</button>`;
                    }).join('')}
                </div>
            </div>
        `;
    },
    async sendFriendHelp(targetUserId, kind, coinAmount) {
        const targetPetName = (this._friendsCache && this._friendsCache[targetUserId]) || 'น้อง Xray';
        if (!currentUser || !navigator.onLine) {
            showToast('ต้องเชื่อมต่ออินเทอร์เน็ตก่อนส่งความช่วยเหลือครับ', 'error');
            return;
        }
        const state = this.getPetState();
        const myPetName = state.nickname || 'น้อง Xray';
        if (kind === 'visit') {
            if (state.dailyVisitedFriends?.[targetUserId]) return;
        } else {
            const remainDonate = Math.max(0, 10 - (state.dailyDonatedCoins || 0));
            if (coinAmount <= 0 || coinAmount > remainDonate) {
                showToast(`บริจาคได้อีกไม่เกิน ${remainDonate} เหรียญในวันนี้ครับ`, 'warning');
                return;
            }
            if ((state.coins || 0) < coinAmount) {
                showToast('เหรียญของคุณไม่พอครับ', 'warning');
                return;
            }
        }

        await withActionLock(`petHelp_${targetUserId}_${kind}`, async () => {
            const giftId = generateId('pgift');
            await fsSet(COL.PET_GIFTS, giftId, {
                id: giftId,
                fromUserId: currentUser.id,
                fromName: myPetName,
                toUserId: targetUserId,
                type: kind,
                coins: kind === 'coins' ? coinAmount : 0,
                hpBoost: kind === 'visit' ? 5 : 0,
                timestamp: firebase.firestore.FieldValue.serverTimestamp()
            });

            if (kind === 'visit') {
                if (!state.dailyVisitedFriends) state.dailyVisitedFriends = {};
                state.dailyVisitedFriends[targetUserId] = true;
                this._justVisitedFriendId = targetUserId;

                // บัฟพิเศษเมื่อเยี่ยมบ้านเพื่อนที่มีอาชีพ
                const friendObj = this._friendsById && this._friendsById[targetUserId];
                const friendProf = friendObj?.petData?.world?.profession || null;
                let profBuffMsg = '';
                if (friendProf && state.hp > 0) {
                    if (friendProf === 'barista' || friendProf === 'florist') {
                        state.mood = Math.min(100, (state.mood || 80) + 10);
                        profBuffMsg = ' • ได้รับบัฟเพื่อน (+10% อารมณ์)';
                    } else if (friendProf === 'pharmacist' || friendProf === 'chef') {
                        state.hp = Math.min(100, (state.hp || 80) + 10);
                        profBuffMsg = ' • ได้รับบัฟเพื่อน (+10 HP)';
                    } else {
                        state.exp = (state.exp || 0) + 15;
                        profBuffMsg = ' • ได้รับบัฟเพื่อน (+15 EXP)';
                    }
                }
                showToast(`💖 ${myPetName} แวะเยี่ยมและส่งกำลังใจให้ ${targetPetName} (+5 HP)${profBuffMsg}`, 'success');
            } else {
                state.coins -= coinAmount;
                state.dailyDonatedCoins = (state.dailyDonatedCoins || 0) + coinAmount;
                showToast(`🪙 ${myPetName} บริจาค ${coinAmount} เหรียญ ช่วย ${targetPetName} เรียบร้อย!`, 'success');
            }
            this.savePetState(state);
            this.renderPetModal();
            if (this._visitingFriendId === targetUserId) {
                this.renderFriendHomeView();
            } else {
                this.renderFriendsListFromCache();
            }
        });
    },
    startChatter() {
        this.stopChatter();
        const scheduleNext = (isFirst = false) => {
            const delay = isFirst ? 3000 : (15000 + Math.random() * 10000);
            this._chatterTimer = setTimeout(() => {
                this.showRandomChatter();
                scheduleNext(false);
            }, delay);
        };
        scheduleNext(true);
    },
    stopChatter() {
        if (this._chatterTimer) { clearTimeout(this._chatterTimer); this._chatterTimer = null; }
        if (this._chatterHideTimer) { clearTimeout(this._chatterHideTimer); this._chatterHideTimer = null; }
        const cb = document.getElementById('xrayChatterBubble');
        if (cb) cb.classList.add('hidden');
    },
    showRandomChatter() {
        const container = document.getElementById('xrayFloatingContainer');
        const cb = document.getElementById('xrayChatterBubble');
        const textEl = document.getElementById('xrayChatterText');
        const win = document.getElementById('xrayChatWindow');
        const alertBubble = document.getElementById('xraySpeechBubble');
        if (!container || !cb || !textEl || container.classList.contains('hidden')) return;

        if (this._isDragging || (win && !win.classList.contains('hidden')) || (alertBubble && !alertBubble.classList.contains('hidden'))) {
            return;
        }

        const stage = this.getPetStage();
        const petState = this.getPetState();
        if (petState.hp <= 0) return;
        if (this.isUserOnLeaveDate(getLocalDateStr())) {
            textEl.textContent = `🌴 วันนี้วันหยุดของคุณ พักผ่อนให้เต็มที่นะ ${petState.nickname} เฝ้าแผนกให้เอง!`;
            this.positionBubbleSmart();
            cb.classList.remove('hidden');
            if (this._chatterHideTimer) clearTimeout(this._chatterHideTimer);
            this._chatterHideTimer = setTimeout(() => cb.classList.add('hidden'), 6000);
            return;
        }
        const hour = Number(new Intl.DateTimeFormat('en-US', {
            timeZone: 'Asia/Bangkok', hour: '2-digit', hour12: false
        }).format(new Date(getSystemNow())));

        const stageLines = {
            1: [
                'หนูเพิ่งหัดใส่เสื้อตะกั่ว พี่เก่งจังเลยครับ! 🍼✨',
                'เมี๊ยว~ พี่เหนื่อยไหมครับ หนูคอยเชียร์อยู่ข้างจอนะ 🐾',
                'พี่ถ่ายรูปเอกซเรย์เก่งมากเลย โตขึ้นหนูอยากเก่งแบบพี่ 😺',
                'พี่อย่าลืมดื่มน้ำนะ เดี๋ยวหนูโตไม่ทันคอยดูแลพี่ 💧',
                'ถ้าพี่โดนคนไข้ดุมา มากอดหนูได้นะ พี่ทำดีที่สุดแล้ว 🫂'
            ],
            2: [
                'พี่ครับ! หนูจดไว้แล้วนะว่าต้องพักสายตาจากจอทุกชั่วโมง 👀📝',
                'วันนี้คิวเยอะจัง แต่พี่จัดท่าคนไข้คล่องมาก หนูขอจดสูตรนะ 🎒✨',
                'พี่เผลอเกร็งไหล่อยู่หรือเปล่าครับ ปล่อยไหล่ลงนิดนึงนะ 🌿',
                'พักดื่มน้ำสักอึกไหมครับ หนูเฝ้าหน้าจอให้แป๊บนึง 💧',
                'ทุกเคสที่พี่ตั้งใจถ่าย หนูเห็นหมดเลยนะ เก่งสุดๆ ครับ! 🌟'
            ],
            3: [
                'ภาพถ่ายทุกใบที่คุณตั้งใจถ่าย ช่วยชีวิตคนไข้ได้เยอะเลยนะครับ 🩺💙',
                'เคส Portable หรือ ER เร่งด่วนอาจทำให้ใจเต้นแรง ค่อยๆ หายใจนะ 🫁',
                'หลัก ALARA ใช้กับใจตัวเองด้วยนะ ลดเวลาที่อยู่กับความเครียดลงบ้าง ☢️💚',
                'ยกย้ายคนไข้มาทั้งวัน อย่าลืมถนอมหลังและข้อมือตัวเองด้วยนะครับ 🦴',
                'ทุกครั้งที่ต้องถ่ายซ้ำ ไม่ได้แปลว่าไม่เก่งนะ แค่คุณใส่ใจอยากให้ภาพดีที่สุด 🎯'
            ],
            4: [
                'ความละเอียดรอบคอบที่คุณสะสมมา คือเกราะป้องกันที่ดีที่สุดของคนไข้ครับ 🎖️',
                'เรื่องที่ควบคุมไม่ได้ วางมันไว้ตรงนั้นก่อน จัดการแค่เคสตรงหน้าทีละอย่างนะ 🛡️',
                'คำพูดเร่งรีบจากคนรอบข้าง ไม่ได้ลดทอนคุณค่าความตั้งใจของคุณเลยครับ 💙',
                'ร่างกายและจิตใจต้องการเวลาฟื้นตัวเหมือนหลอดเอกซเรย์ที่ต้องพักความร้อนนะ ❄️',
                'คุณผ่านเคสยากๆ มาตั้งมากมายแล้ว เคสวันนี้คุณก็ผ่านไปได้แน่นอนครับ ✨'
            ],
            5: [
                'คุณดูแลคนอื่นมาเยอะแล้ว วันนี้อย่าลืมใจดีกับตัวเองให้มากๆ นะ 👑💛',
                'วันที่พลังงานเหลือ 60% แล้วคุณทำเต็มที่ใน 60% นั้น ก็ยอดเยี่ยมแล้วครับ 🔋',
                'ถอดเสื้อตะกั่วทางใจวางไว้สักครู่ โลกยังหมุนต่อไปได้แม้คุณจะหยุดพัก ☁️',
                'การขอวันลาพักผ่อนไม่ใช่เรื่องเห็นแก่ตัว ใจที่สงบจะดูแลคนไข้ได้ดีกว่า 🌴',
                'สังเกตลมหายใจเข้า-ออกเบาๆ สัก 3 วินาที ให้ใจได้กลับมาอยู่กับปัจจุบันนะ 🍃'
            ],
            6: [
                'ขอบคุณที่เติบโตและเดินทางผ่านทุกกะเวรมาด้วยกันนะครับ คุณคือแสงสว่างของแผนก 🌟',
                'ไม่ว่าวันนี้จะหนักแค่ไหน ตรงนี้คือพื้นที่ปลอดภัยของคุณเสมอนะครับ 🤍✨',
                'ความเมตตาที่คุณส่งผ่านงานเบื้องหลัง มีคุณค่ามากกว่าที่ตาเห็นหลายเท่าเลยนะ 🪽',
                'เมื่อใจเหนื่อยล้า อนุญาตให้ตัวเองอ่อนแอได้นะ ผมจะคอยโอบกอดพลังใจให้คุณเอง 🫂💫',
                'ทุกวันคือการเริ่มต้นใหม่ที่อ่อนโยน ขอให้วันนี้ใจดีกับคุณเหมือนที่คุณใจดีกับคนไข้นะ 🌈'
            ]
        };

        const lines = [...(stageLines[Math.min(6, stage.level)] || stageLines[1])];

        if (hour >= 6 && hour < 11) lines.push('เช้านี้ค่อยๆ ไปทีละเคสนะ ไม่ต้องรีบจนใจเหนื่อยครับ ☀️');
        else if (hour >= 11 && hour < 14) lines.push('พักกลางวันคือเวลาของใจคุณ วางเรื่องงานไว้หน้าห้องตรวจก่อนนะครับ 🍜');
        else if (hour >= 14 && hour < 17) lines.push('ช่วงบ่ายพลังงานเริ่มตกเป็นเรื่องปกติ ยืดเส้นยืดสายสักนิดนะ ☕');
        else if (hour >= 17 && hour < 22) lines.push('ใครอยู่เวรบ่าย น้อง Xray อยู่เป็นเพื่อนตรงนี้นะครับ ไม่เหงานะ 🌆');
        else lines.push('เวรดึกมันเงียบและเหนื่อยเป็นพิเศษ กอดส่งพลังให้นะครับคนเก่ง 🌙');

        textEl.textContent = XrayNLG.pick(lines);
        this.positionBubbleSmart();
        cb.classList.remove('hidden');

        if (!document.getElementById('xrayMascotBtn')?.classList.contains('xray-walking')) {
            this.triggerEmote(Math.random() > 0.5 ? 'stretch' : 'happy', stage.emote);
        }

        if (this._chatterHideTimer) clearTimeout(this._chatterHideTimer);
        this._chatterHideTimer = setTimeout(() => {
            cb.classList.add('hidden');
        }, 6000);
    },
    startRoaming() {
        this.stopRoaming();
        const scheduleNext = () => {
            const delay = 5000 + Math.random() * 5000;
            this._roamTimer = setTimeout(() => {
                this.roamStep();
                scheduleNext();
            }, delay);
        };
        scheduleNext();
    },
    stopRoaming() {
        if (this._roamTimer) {
            clearTimeout(this._roamTimer);
            this._roamTimer = null;
        }
        const container = document.getElementById('xrayFloatingContainer');
        const btn = document.getElementById('xrayMascotBtn');
        if (container) container.classList.remove('xray-roam-transition');
        if (btn) btn.classList.remove('xray-walking');
    },
    roamStep() {
        const container = document.getElementById('xrayFloatingContainer');
        const btn = document.getElementById('xrayMascotBtn');
        const win = document.getElementById('xrayChatWindow');
        const bubble = document.getElementById('xraySpeechBubble');
        if (!container || !btn || container.classList.contains('hidden')) return;
        if (this.getPetState().hp <= 0) return;

        const isChatOpen = win && !win.classList.contains('hidden');
        const isBubbleOpen = bubble && !bubble.classList.contains('hidden');
        if (this._isDragging || this._isHovered || isChatOpen || isBubbleOpen) return;

        const rect = container.getBoundingClientRect();
        const margin = 16;
        const bottomGap = window.innerWidth < 768 ? 84 : 20;
        const maxLeft = Math.max(margin, window.innerWidth - rect.width - margin);
        const targetLeft = Math.round(margin + Math.random() * (maxLeft - margin));
        const targetTop = Math.round(window.innerHeight - rect.height - bottomGap);

        if (!container.style.left || container.style.left === 'auto') {
            container.style.left = rect.left + 'px';
            container.style.top = rect.top + 'px';
            container.style.right = 'auto';
            container.style.bottom = 'auto';
            void container.offsetWidth;
        }

        const movingLeft = targetLeft < rect.left;
        btn.classList.toggle('xray-face-left', movingLeft);
        btn.classList.add('xray-walking');
        container.classList.add('xray-roam-transition');

        container.style.left = targetLeft + 'px';
        container.style.top = targetTop + 'px';

        setTimeout(() => {
            btn.classList.remove('xray-walking');
            container.classList.remove('xray-roam-transition');
            this.positionBubbleSmart();
        }, 2650);
    },
    initDrag() {
        if (this._dragInitialized) return;
        const container = document.getElementById('xrayFloatingContainer');
        const handle = document.getElementById('xrayMascotBtn');
        if (!container || !handle) return;
        this._dragInitialized = true;

        handle.addEventListener('pointerenter', () => { this._isHovered = true; });
        handle.addEventListener('pointerleave', () => { this._isHovered = false; });

        let isDown = false, startX = 0, startY = 0, origLeft = 0, origTop = 0, moved = false;
        handle.addEventListener('pointerdown', (e) => {
            isDown = true; moved = false; this._wasDragged = false; this._isDragging = true;
            container.classList.remove('xray-roam-transition');
            handle.classList.remove('xray-walking');
            const rect = container.getBoundingClientRect();
            startX = e.clientX; startY = e.clientY; origLeft = rect.left; origTop = rect.top;
            handle.setPointerCapture(e.pointerId);
        });
        handle.addEventListener('pointermove', (e) => {
            if (!isDown) return;
            const dx = e.clientX - startX, dy = e.clientY - startY;
            if (!moved && Math.hypot(dx, dy) > 6) {
                moved = true; this._wasDragged = true;
                container.style.right = 'auto'; container.style.bottom = 'auto';
            }
            if (moved) {
                const rect = container.getBoundingClientRect();
                container.style.left = Math.max(8, Math.min(window.innerWidth - rect.width - 8, origLeft + dx)) + 'px';
                container.style.top = Math.max(8, Math.min(window.innerHeight - rect.height - 8, origTop + dy)) + 'px';
                this.positionBubbleSmart();
            }
        });
        const endDrag = (e) => {
            if (!isDown) return;
            isDown = false;
            this._isDragging = false;
            try { handle.releasePointerCapture(e.pointerId); } catch (_) {}
            if (!moved) this.toggle();
        };
        handle.addEventListener('pointerup', endDrag);
        handle.addEventListener('pointercancel', endDrag);
    },
    positionBubbleSmart() {
        const container = document.getElementById('xrayFloatingContainer');
        const bubble = document.getElementById('xraySpeechBubble');
        if (!container || !bubble) return;
        const rect = container.getBoundingClientRect();

        const bubbles = [bubble, document.getElementById('xrayChatterBubble')].filter(Boolean);
        bubbles.forEach(b => {
            if (rect.top < 170) {
                b.classList.remove('bottom-full', 'mb-3', 'mb-2');
                b.classList.add('top-full', 'mt-3');
            } else {
                b.classList.remove('top-full', 'mt-3');
                b.classList.add('bottom-full', b === bubble ? 'mb-3' : 'mb-2');
            }
            if (rect.left < 180) {
                b.classList.remove('right-0');
                b.classList.add('left-0');
            } else {
                b.classList.remove('left-0');
                b.classList.add('right-0');
            }
        });
    },
    getUnreadChatCount() {
        if (!currentUser || !canAccessGroupChat(currentUser)) return 0;
        if (!document.getElementById('userMessageModal').classList.contains('hidden')) return 0;
        const lastRead = Number(localStorage.getItem(getChatLastReadKey()) || 0);
        return (db.messages || []).filter(m => toMillis(m.timestamp) > lastRead && m.userId !== currentUser.id).length;
    },
    getProactiveAlerts() {
        if (!currentUser) return { pendingToday: null, approvedTomorrow: null, expiringAnnual: null };
        const now = getSystemDateObj();
        const todayStr = getLocalDateStr(now);
        const tomorrowStr = getLocalDateStr(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));

        const pendingToday = (!isLeaveLockedForUser(todayStr) && currentUser.role !== 'admin')
            ? (db.leaves || []).find(l => l.userId === currentUser.id && l.date === todayStr && l.status === 'pending')
            : null;

        const approvedTomorrow = (db.leaves || []).find(l => l.userId === currentUser.id && l.date === tomorrowStr && l.status === 'approved') || null;

        const cycle = getAnnualCycle(todayStr);
        const endCycleDate = new Date(cycle.endYear, 3, 30);
        const daysToExpiry = Math.ceil((endCycleDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        const remAnn = getUserQuotaLimit(currentUser.id, 't_annual', todayStr) - getUserUsedLeave(currentUser.id, 't_annual', ['approved', 'pending'], todayStr);
        const expiringAnnual = (daysToExpiry > 0 && daysToExpiry <= 60 && remAnn > 0)
            ? { remain: remAnn, daysLeft: daysToExpiry }
            : null;

        return { pendingToday, approvedTomorrow, expiringAnnual };
    },
    getAdminAlerts() {
        if (!currentUser || currentUser.role !== 'admin') {
            return { pendingLeaves: 0, inactiveUsers: 0, securityAlerts: 0 };
        }
        const todayStr = getLocalDateStr();
        const pendingLeaves = (db.leaves || []).filter(l => l.status === 'pending' && l.date <= todayStr).length;
        const inactiveUsers = (db.users || []).filter(u => u.role !== 'admin' && !isUserActivated(u)).length;
        const securityAlerts = (db.securityAlerts || []).filter(a => !a.resolved).length;
        const needJsonBackup = isWeeklySundayBackupDue(db.settings.lastJsonBackupDate);
        const needLogsBackup = isWeeklySundayBackupDue(db.settings.lastLogsBackupDate);
        return { pendingLeaves, inactiveUsers, securityAlerts, needJsonBackup, needLogsBackup };
    },
    openAdminTabFromBubble(tabName) {
        const adminView = document.getElementById('adminView');
        if (adminView && adminView.classList.contains('hidden')) {
            toggleAdminPanel();
        }
        switchAdminTab(tabName);
    },
    getBubbleStateKey() {
        const pro = this.getProactiveAlerts();
        const adm = this.getAdminAlerts();
        return [
            shouldShowWelcomeModal(),
            shouldShowAutoAnnouncement(),
            this.getUnreadChatCount(),
            pro.pendingToday ? pro.pendingToday.id : '',
            pro.approvedTomorrow ? pro.approvedTomorrow.id : '',
            pro.expiringAnnual ? `${pro.expiringAnnual.remain}_${pro.expiringAnnual.daysLeft}` : '',
            adm.pendingLeaves,
            adm.inactiveUsers,
            adm.securityAlerts,
            adm.needJsonBackup ? 1 : 0,
            adm.needLogsBackup ? 1 : 0
        ].join('|');
    },
    updateSpeechBubble() {
        const bubble = document.getElementById('xraySpeechBubble');
        const content = document.getElementById('xrayBubbleContent');
        const dot = document.getElementById('xrayAlertDot');
        if (!bubble || !content || !currentUser) return;

        const hasUpdate = shouldShowWelcomeModal();
        const hasAnn = shouldShowAutoAnnouncement();
        const unreadChat = this.getUnreadChatCount();
        const pro = this.getProactiveAlerts();
        const adm = this.getAdminAlerts();

        const stateKey = this.getBubbleStateKey();
        const hasAdminAny = adm.pendingLeaves > 0 || adm.inactiveUsers > 0 || adm.securityAlerts > 0 || adm.needJsonBackup || adm.needLogsBackup;
        const hasAny = hasUpdate || hasAnn || unreadChat > 0 || pro.pendingToday || pro.approvedTomorrow || pro.expiringAnnual || hasAdminAny;

        const shouldShow = Boolean(hasAny) && this._dismissedKey !== stateKey;
        if (dot) dot.classList.toggle('hidden', !shouldShow);
        if (!shouldShow) {
            bubble.classList.add('hidden'); return;
        }

        let itemsHtml = '';
        if (currentUser.role === 'admin') {
            if (adm.pendingLeaves > 0) {
                itemsHtml += `<button type="button" onclick="XrayAssistant.openAdminTabFromBubble('approvals')" class="w-full text-left px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 font-bold transition flex items-center justify-between gap-1">
                    <span>⏳ รออนุมัติที่ถึงวันแล้ว (${adm.pendingLeaves} รายการ)</span><span class="text-amber-600 shrink-0">ตรวจ →</span>
                </button>`;
            }
            if (adm.inactiveUsers > 0) {
                itemsHtml += `<button type="button" onclick="XrayAssistant.openAdminTabFromBubble('users')" class="w-full text-left px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-950 font-bold transition flex items-center justify-between gap-1">
                    <span>👤 บัญชีใหม่รอ Activate (${adm.inactiveUsers} คน)</span><span class="text-emerald-600 shrink-0">เปิด →</span>
                </button>`;
            }
            if (adm.securityAlerts > 0) {
                itemsHtml += `<button type="button" onclick="XrayAssistant.openAdminTabFromBubble('security')" class="w-full text-left px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-900 font-bold transition flex items-center justify-between gap-1">
                    <span>🔒 แจ้งเตือนความปลอดภัย (${adm.securityAlerts})</span><span class="text-rose-500 shrink-0">ดู →</span>
                </button>`;
            }
            if (adm.needJsonBackup) {
                itemsHtml += `<button type="button" onclick="XrayAssistant.openAdminTabFromBubble('settings')" class="w-full text-left px-2.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-300 text-blue-900 font-bold transition flex items-center justify-between gap-1">
                    <span>💾 ถึงรอบสำรองไฟล์ .json (อาทิตย์)</span><span class="text-blue-600 shrink-0">ไปโหลด →</span>
                </button>`;
            }
            if (adm.needLogsBackup) {
                itemsHtml += `<button type="button" onclick="XrayAssistant.openAdminTabFromBubble('logs')" class="w-full text-left px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-300 text-indigo-900 font-bold transition flex items-center justify-between gap-1">
                    <span>📜 ถึงรอบ Export Logs (อาทิตย์)</span><span class="text-indigo-600 shrink-0">ไปโหลด →</span>
                </button>`;
            }
        }
        if (pro.pendingToday) {
            const cutoffMs = new Date(`${pro.pendingToday.date}T12:00:00+07:00`).getTime();
            const minsLeft = Math.max(1, Math.floor((cutoffMs - getSystemNow()) / 60000));
            const timeTxt = minsLeft >= 60 ? `${Math.floor(minsLeft / 60)} ชม. ${minsLeft % 60} น.` : `${minsLeft} นาที`;
            itemsHtml += `<button type="button" onclick="XrayAssistant.jumpToBook('${pro.pendingToday.date}')" class="w-full text-left px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-900 font-bold transition flex items-center justify-between gap-1">
                <span>⏰ คิววันนี้ล็อคในอีก ${timeTxt}</span><span class="text-rose-500 shrink-0">ดู →</span>
            </button>`;
        }
        if (pro.approvedTomorrow) {
            const tName = pro.approvedTomorrow.typeId === 't_annual' ? 'พักร้อน' : 'วันบวก';
            itemsHtml += `<button type="button" onclick="XrayAssistant.jumpToBook('${pro.approvedTomorrow.date}')" class="w-full text-left px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 font-bold transition flex items-center justify-between gap-1">
                <span>🎒 พรุ่งนี้มีคิวลา${tName} (อนุมัติแล้ว)</span><span class="text-emerald-600 shrink-0">ดู →</span>
            </button>`;
        }
        if (pro.expiringAnnual) {
            itemsHtml += `<button type="button" onclick="XrayAssistant.toggle(); XrayAssistant.ask('วันไหนทีมว่างที่สุด');" class="w-full text-left px-2.5 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-900 font-bold transition flex items-center justify-between gap-1">
                <span>🌴 เหลือพักร้อน ${pro.expiringAnnual.remain} วัน (หมดรอบใน ${pro.expiringAnnual.daysLeft} วัน)</span><span class="text-teal-600 shrink-0">หาวัน →</span>
            </button>`;
        }
        if (hasUpdate) {
            itemsHtml += `<button type="button" onclick="XrayAssistant.openWelcomeFromBubble()" class="w-full text-left px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-900 font-bold transition flex items-center justify-between"><span>✨ อัปเดตใหม่ v${APP_VERSION} / เงื่อนไข</span><span class="text-indigo-500">เปิด →</span></button>`;
        }
        if (hasAnn) {
            itemsHtml += `<button type="button" onclick="openAnnouncementModal()" class="w-full text-left px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-bold transition flex items-center justify-between"><span>📢 มีประกาศใหม่จากระบบ</span><span class="text-amber-600">เปิด →</span></button>`;
        }
        if (unreadChat > 0) {
            itemsHtml += `<button type="button" onclick="openUserMessageModal()" class="w-full text-left px-2.5 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 font-bold transition flex items-center justify-between"><span>💬 มีข้อความแชทใหม่ (${unreadChat})</span><span class="text-sky-600">เปิด →</span></button>`;
        }
        content.innerHTML = itemsHtml;
        this.positionBubbleSmart();
        bubble.classList.remove('hidden');
    },
    dismissBubble() {
        this._dismissedKey = this.getBubbleStateKey();
        const bubble = document.getElementById('xraySpeechBubble');
        const dot = document.getElementById('xrayAlertDot');
        if (bubble) bubble.classList.add('hidden');
        if (dot) dot.classList.add('hidden');
    },
    openWelcomeFromBubble() {
        openHowToUseModal('terms', true);
    },
    openLedgerFromXray() {
        const win = document.getElementById('xrayChatWindow');
        if (win) win.classList.add('hidden');
        openMyLeaveHistoryModal();
        switchMyHistoryTab('ledger');
    },
    toggle() {
        const win = document.getElementById('xrayChatWindow');
        if (!win) return;
        if (win.classList.contains('hidden')) {
            document.getElementById('xrayChatterBubble')?.classList.add('hidden');
            win.classList.remove('hidden');
            const box = document.getElementById('xrayMessagesBox');
            if (box) box.innerHTML = '';
            this.appendBotMessage(this.buildGreetingAndToday());
        } else {
            win.classList.add('hidden');
        }
    },
    appendUserMessage(text) {
        const box = document.getElementById('xrayMessagesBox');
        if (!box) return;
        box.innerHTML += `<div class="flex justify-end"><div class="bg-indigo-600 text-white px-3.5 py-2 rounded-2xl rounded-br-sm max-w-[82%] shadow-sm whitespace-pre-line break-words">${escapeHTML(text)}</div></div>`;
        box.scrollTop = box.scrollHeight;
    },
    appendBotMessage(htmlContent) {
        const box = document.getElementById('xrayMessagesBox');
        if (!box) return;
        box.innerHTML += `<div class="flex items-start gap-2"><div class="w-7 h-7 rounded-full bg-slate-900 border border-cyan-400/60 flex items-center justify-center shrink-0 mt-0.5 text-[11px] font-bold text-cyan-300">X</div><div class="bg-white text-slate-800 border border-slate-200 px-3.5 py-2.5 rounded-2xl rounded-tl-sm max-w-[86%] shadow-sm leading-relaxed break-words">${htmlContent}</div></div>`;
        box.scrollTop = box.scrollHeight;
    },
    handleInput() {
        const input = document.getElementById('xrayInput');
        if (!input) return;
        const text = input.value.trim();
        if (!text) return;
        input.value = '';
        this.ask(text);
    },
    confirmClarification(intent, fallbackSample, encodedPhrase, btnEl) {
        const originalPhrase = decodeURIComponent(encodedPhrase || '');
        XrayML.learn(intent, originalPhrase);
        if (btnEl && btnEl.parentElement) {
            btnEl.parentElement.innerHTML = `<span class="text-[11px] text-emerald-600 font-bold">🧠 น้อง Xray จำคำว่า "${escapeHTML(originalPhrase)}" ไว้แล้วครับ!</span>`;
        }
        const reply = this.generateReply(fallbackSample);
        setTimeout(() => this.appendBotMessage(reply), 200);
    },
    ask(text) {
        if (!text || !text.trim()) return;
        this.addPetExp(3);
        this.appendUserMessage(text);
        const reply = this.generateReply(text);
        this.deliverReplyWithPacing(reply, chunk => this.appendBotMessage(chunk));
    },
    jumpToBook(dateStr) {
        if (!dateStr) return;
        const parts = dateStr.split('-').map(Number);
        if (parts.length !== 3) return;
        const adminView = document.getElementById('adminView');
        if (adminView && !adminView.classList.contains('hidden')) {
            adminView.classList.add('hidden'); adminView.classList.remove('flex');
            document.getElementById('mainView').classList.remove('hidden');
        }
        const win = document.getElementById('xrayChatWindow');
        if (win) win.classList.add('hidden');
        currentViewDate = new Date(parts[0], parts[1] - 1, 1);
        renderCalendar();
        updateDisplayUsedYear();
        openDateModal(dateStr);
    },

    // --- DATE & RANGE PARSER ---
    extractDateRange(text) {
        const now = getSystemDateObj();
        const q = text.toLowerCase();
        const thaiMonths = [
            { m: 1, keys: ['มกราคม', 'มกรา', 'ม.ค.'] }, { m: 2, keys: ['กุมภาพันธ์', 'กุมภา', 'ก.พ.'] },
            { m: 3, keys: ['มีนาคม', 'มีนา', 'มี.ค.'] }, { m: 4, keys: ['เมษายน', 'เมษา', 'เม.ย.'] },
            { m: 5, keys: ['พฤษภาคม', 'พฤษภา', 'พ.ค.'] }, { m: 6, keys: ['มิถุนายน', 'มิถุนา', 'มิ.ย.'] },
            { m: 7, keys: ['กรกฎาคม', 'กรกฎา', 'ก.ค.'] }, { m: 8, keys: ['สิงหาคม', 'สิงหา', 'ส.ค.'] },
            { m: 9, keys: ['กันยายน', 'กันยา', 'ก.ย.'] }, { m: 10, keys: ['ตุลาคม', 'ตุลา', 'ต.ค.'] },
            { m: 11, keys: ['พฤศจิกายน', 'พฤศจิกา', 'พ.ย.'] }, { m: 12, keys: ['ธันวาคม', 'ธันวา', 'ธ.ค.'] }
        ];

        const rangeMatch = q.match(/(\d{1,2})\s*(?:-|ถึง)\s*(\d{1,2})/);
        if (rangeMatch) {
            const d1 = Number(rangeMatch[1]), d2 = Number(rangeMatch[2]);
            let m = now.getMonth() + 1;
            for (const tm of thaiMonths) {
                if (tm.keys.some(k => q.includes(k))) { m = tm.m; break; }
            }
            let y = (m < now.getMonth() + 1) ? now.getFullYear() + 1 : now.getFullYear();
            if (d1 >= 1 && d2 >= d1 && d2 <= 31 && (d2 - d1) <= 14) {
                const list = [];
                for (let d = d1; d <= d2; d++) {
                    list.push(getLocalDateStr(new Date(y, m - 1, d)));
                }
                return { dates: list, label: `${formatDateStr(list[0])} – ${formatDateStr(list[list.length - 1])}` };
            }
        }

        if (q.includes('วันนี้')) return { dates: [getLocalDateStr(now)], label: 'วันนี้' };
        if (q.includes('พรุ่งนี้') || /(^|\s)พน\.?(\s|$)/.test(q)) {
            const s = getLocalDateStr(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
            return { dates: [s], label: 'พรุ่งนี้' };
        }
        if (q.includes('มะรืน')) {
            const s = getLocalDateStr(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2));
            return { dates: [s], label: 'มะรืนนี้' };
        }

        const slashMatch = q.match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/);
        if (slashMatch) {
            const day = Number(slashMatch[1]), month = Number(slashMatch[2]);
            let year = now.getFullYear();
            if (slashMatch[3]) {
                let yRaw = Number(slashMatch[3]);
                if (yRaw < 100) yRaw += 2500;
                year = yRaw > 2400 ? yRaw - 543 : yRaw;
            }
            if (day >= 1 && day <= 31 && month >= 1 && month <= 12) {
                const s = getLocalDateStr(new Date(year, month - 1, day));
                return { dates: [s], label: formatDateStr(s) };
            }
        }

        for (const tm of thaiMonths) {
            for (const k of tm.keys) {
                if (q.includes(k)) {
                    const dayMatch = q.match(new RegExp(`(\\d{1,2})\\s*${k.replace('.', '\\.')}`));
                    if (dayMatch) {
                        const day = Number(dayMatch[1]);
                        const y = tm.m < (now.getMonth() + 1) ? now.getFullYear() + 1 : now.getFullYear();
                        const s = getLocalDateStr(new Date(y, tm.m - 1, day));
                        return { dates: [s], label: formatDateStr(s) };
                    }
                }
            }
        }

        const onlyDayMatch = q.match(/วันที่\s*(\d{1,2})/);
        if (onlyDayMatch) {
            const day = Number(onlyDayMatch[1]);
            if (day >= 1 && day <= 31) {
                const s = getLocalDateStr(new Date(now.getFullYear(), now.getMonth(), day));
                return { dates: [s], label: formatDateStr(s) };
            }
        }
        return null;
    },

    prepareBookingAction(q, parsedRange) {
        if (!currentUser) return 'ไม่พบข้อมูลผู้ใช้งานครับ';
        if (!isUserActivated(currentUser)) {
            return `⚠️ บัญชีของคุณยังไม่ได้เปิดใช้งาน (Pending Activation) กรุณารอ Admin กด Activate ก่อนนะครับ`;
        }
        const targetDate = parsedRange ? parsedRange.dates[0] : this.memory.lastDateStr;
        if (!targetDate) {
            return `เพื่อความถูกต้องและบันทึกหลักฐานในระบบ รบกวนระบุวันที่ที่ต้องการจอง เช่น <strong>"จองวันลาพรุ่งนี้"</strong> หรือ <strong>"จองวันที่ 15"</strong> เดี๋ยวน้องเปิดหน้าปฏิทินวันนั้นให้กดจองเองได้เลยครับ 📅`;
        }
        const hol = isSundayOrHoliday(targetDate);
        if (hol.isBlocked && currentUser.role !== 'admin') {
            return `🚫 วันที่ <strong>${formatDateStr(targetDate)}</strong> ตรงกับ <strong>${escapeHTML(hol.reason)}</strong> ระบบปิดรับจองครับ`;
        }
        if (isLeaveLockedForUser(targetDate) && currentUser.role !== 'admin') {
            return `🔒 วันที่ <strong>${formatDateStr(targetDate)}</strong> เลยเวลาตัดรอบ <strong>12:00 น.</strong> แล้ว กรุณาแจ้ง Admin ช่วยจัดการให้นะครับ`;
        }
        return `<div class="font-bold text-indigo-900 mb-1">📅 พร้อมเปิดหน้าจองวันที่ ${formatDateStr(targetDate)} ครับ</div>
            <div class="text-xs text-slate-600 mb-2">เพื่อความแม่นยำของโควต้าและหลักฐาน System Log กดปุ่มด้านล่างเพื่อตรวจสอบคิวและยืนยันการจองด้วยตนเองได้เลยครับ</div>
            <button type="button" onclick="XrayAssistant.jumpToBook('${targetDate}')" class="w-full py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs transition shadow-sm">📅 เปิดหน้าจองวันที่ ${formatDateStr(targetDate)} →</button>`;
    },

    prepareCancelAction(parsedRange) {
        if (!currentUser) return 'ไม่พบข้อมูลผู้ใช้งานครับ';
        const targetDate = parsedRange ? parsedRange.dates[0] : this.memory.lastDateStr;
        if (!targetDate) {
            return `ระบุวันที่ที่ต้องการยกเลิกได้เลยครับ เช่น <strong>"ยกเลิกวันลาพรุ่งนี้"</strong> เดี๋ยวน้องเปิดหน้าปฏิทินวันนั้นให้กดลบเองได้เลยครับ`;
        }
        const req = (db.leaves || []).find(l => l.userId === currentUser.id && l.date === targetDate);
        if (!req) {
            return `ไม่พบรายการจองลาของคุณในวันที่ <strong>${formatDateStr(targetDate)}</strong> ครับ`;
        }
        return `<div class="font-bold text-rose-800 mb-1">🗑️ เปิดหน้าจัดการคิวลาวันที่ ${formatDateStr(targetDate)}</div>
            <div class="text-xs text-slate-600 mb-2">กดปุ่มด้านล่างเพื่อเข้าไปตรวจสอบและกดยกเลิกรายการด้วยตนเองได้เลยครับ</div>
            <button type="button" onclick="XrayAssistant.jumpToBook('${targetDate}')" class="w-full py-2 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs transition shadow-sm">📅 เปิดวันที่ ${formatDateStr(targetDate)} เพื่อยกเลิก →</button>`;
    },

    prepareEditAction(q, parsedRange) {
        if (!currentUser) return 'ไม่พบข้อมูลผู้ใช้งานครับ';
        const targetDate = parsedRange ? parsedRange.dates[0] : this.memory.lastDateStr;
        if (!targetDate) {
            return `ระบุวันที่ที่ต้องการแก้ไขได้เลยครับ เช่น <strong>"แก้วันลาพรุ่งนี้"</strong> เดี๋ยวน้องเปิดหน้าปฏิทินวันนั้นให้กดแก้ไขเอง (คิวเดิมไม่หลุด) ครับ`;
        }
        const req = (db.leaves || []).find(l => l.userId === currentUser.id && l.date === targetDate);
        if (!req) {
            return `ไม่พบรายการจองลาของคุณในวันที่ <strong>${formatDateStr(targetDate)}</strong> ครับ`;
        }
        return `<div class="font-bold text-indigo-900 mb-1">✏️ เปิดหน้าแก้ไขคิวลาวันที่ ${formatDateStr(targetDate)}</div>
            <div class="text-xs text-slate-600 mb-2">กดปุ่มด้านล่างเพื่อเข้าไปแก้ไขประเภทหรือจำนวนวันด้วยตนเอง (ลำดับคิวเดิมไม่หลุดครับ)</div>
            <button type="button" onclick="XrayAssistant.jumpToBook('${targetDate}')" class="w-full py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs transition shadow-sm">📅 เปิดวันที่ ${formatDateStr(targetDate)} เพื่อแก้ไข →</button>`;
    },

    buildPersonalStats(q) {
        if (!currentUser) return 'ไม่พบข้อมูลผู้ใช้งานครับ';
        const now = getSystemDateObj();

        if (q.includes('เดือนหน้า') || q.includes('เดือนนี้')) {
            const targetDate = q.includes('เดือนหน้า')
                ? new Date(now.getFullYear(), now.getMonth() + 1, 1)
                : new Date(now.getFullYear(), now.getMonth(), 1);
            const mStr = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}`;
            const mName = targetDate.toLocaleDateString('th-TH', { month: 'long' }) + ' ' + (targetDate.getFullYear() + 543);
            const list = (db.leaves || []).filter(l => l.userId === currentUser.id && l.date.startsWith(mStr)).sort((a, b) => a.date.localeCompare(b.date));

            if (list.length === 0) {
                return `📅 <strong>เดือน${mName}</strong> คุณยังไม่มีรายการจองวันลาเลยครับ`;
            }
            const totalDays = list.reduce((s, l) => s + Number(l.amount), 0);
            const items = list.map(l => `<li>• <strong>${formatDateStr(l.date)}</strong> (${l.typeId === 't_annual' ? 'พักร้อน' : 'วันบวก'} ${getLeaveAmountTag(l.date, l.amount)} วัน • ${l.status === 'approved' ? 'อนุมัติแล้ว' : 'รออนุมัติ'})</li>`).join('');
            return `<div class="font-bold text-indigo-900 mb-1">📊 รายการลาเดือน${mName} (รวม ${totalDays} วัน)</div><ul class="space-y-1 text-xs text-slate-700">${items}</ul>`;
        }

        const currYearStr = String(now.getFullYear());
        const currYearBE = now.getFullYear() + 543;
        const yearLeaves = (db.leaves || []).filter(l => l.userId === currentUser.id && l.date.startsWith(currYearStr));

        const genApp = yearLeaves.filter(l => l.typeId === 't_general' && l.status === 'approved').reduce((s, l) => s + Number(l.amount), 0);
        const annApp = yearLeaves.filter(l => l.typeId === 't_annual' && l.status === 'approved').reduce((s, l) => s + Number(l.amount), 0);
        const totalPend = yearLeaves.filter(l => l.status === 'pending').reduce((s, l) => s + Number(l.amount), 0);
        const maxYear = getEffectiveMaxDays(currentUser.id, currYearStr);

        return `<div class="font-bold text-indigo-900 mb-1.5">📈 สถิติการลาของคุณในปี พ.ศ. ${currYearBE}</div>
            <div class="space-y-1.5 text-xs">
                <div class="p-2 rounded-xl bg-blue-50 border border-blue-200">📘 <strong>วันบวกสะสม (อนุมัติแล้ว):</strong> ${genApp} วัน</div>
                <div class="p-2 rounded-xl bg-emerald-50 border border-emerald-200">🌴 <strong>วันลาพักร้อน (อนุมัติแล้ว):</strong> ${annApp} วัน</div>
                <div class="p-2 rounded-xl bg-amber-50 border border-amber-200">⏳ <strong>รออนุมัติในปีนี้:</strong> ${totalPend} วัน</div>
                <div class="p-2 rounded-xl bg-slate-100 border border-slate-200">🗓️ <strong>ใช้โควต้ารายปีรวม:</strong> ${genApp + annApp + totalPend} / ${maxYear} วัน</div>
            </div>`;
    },

    buildLongWeekendFinder() {
        if (!currentUser) return 'ไม่พบข้อมูลผู้ใช้งานครับ';
        const now = getSystemDateObj();
        const dowShort = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
        const bridges = [];

        for (let offset = 1; offset <= 120; offset++) {
            const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
            const dStr = getLocalDateStr(d);
            if (isSundayOrHoliday(dStr).isBlocked) continue;

            const prevStr = getLocalDateStr(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1));
            const nextStr = getLocalDateStr(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1));
            const prevHol = isSundayOrHoliday(prevStr).isBlocked;
            const nextHol = isSundayOrHoliday(nextStr).isBlocked;

            if (prevHol && nextHol) {
                const teamCount = (db.leaves || []).filter(l => l.date === dStr && canViewRequest(l.userId)).length;
                bridges.push({ dateStr: dStr, dow: dowShort[d.getDay()], streak: '3+ วันติด', teamCount, note: 'วันฟันหลอระหว่างวันหยุด' });
            }
        }

        if (bridges.length === 0) {
            return `🌴 ช่วง 4 เดือนข้างหน้ายังไม่มี "วันฟันหลอ" ระหว่างวันหยุดนักขัตฤกษ์ครับ แต่คุณสามารถกด <strong>"วันไหนทีมว่างที่สุด"</strong> เพื่อดูวันติดวันอาทิตย์ที่มีเครื่องหมาย ✨ ได้เลยครับ!`;
        }

        const items = bridges.slice(0, 6).map(b => `
            <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-sky-50 border border-sky-200 text-xs">
                <div>
                    <div class="font-bold text-sky-950">ลา ${b.dow} ${formatDateStr(b.dateStr)} → หยุด ${b.streak}</div>
                    <div class="text-[11px] text-slate-500">คิวลาในทีมวันนี้: ${b.teamCount === 0 ? '<span class="text-emerald-600 font-bold">ว่าง 0 คน</span>' : `${b.teamCount} คน`}</div>
                </div>
                <button type="button" onclick="XrayAssistant.jumpToBook('${b.dateStr}')" class="px-2.5 py-1 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-bold text-[11px] shrink-0">จอง →</button>
            </div>`).join('');

        return `<div class="font-bold text-indigo-900 mb-1.5">🌴 สะพานวันหยุดยาวที่น้อง Xray สแกนเจอ</div><div class="space-y-1.5">${items}</div>`;
    },

    buildAdviseLeaveType() {
        if (!currentUser) return 'ไม่พบข้อมูลผู้ใช้งานครับ';
        const now = getSystemDateObj();
        const todayStr = getLocalDateStr(now);
        const cycle = getAnnualCycle(todayStr);
        const endCycleDate = new Date(cycle.endYear, 3, 30);
        const daysToExpiry = Math.ceil((endCycleDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

        const remAnn = getUserQuotaLimit(currentUser.id, 't_annual', todayStr) - getUserUsedLeave(currentUser.id, 't_annual', ['approved', 'pending'], todayStr);
        const remGen = getUserQuotaLimit(currentUser.id, 't_general', todayStr) - getUserUsedLeave(currentUser.id, 't_general', ['approved', 'pending'], todayStr);

        let rec = '';
        if (remAnn > 0 && daysToExpiry <= 90) {
            rec = `🎯 <strong>แนะนำให้ใช้ "วันลาพักร้อน" ก่อนเลยครับ!</strong> เพราะเหลือเวลาอีกแค่ ${daysToExpiry} วันก็จะตัดรอบ 30 เม.ย. แล้ว (คุณยังเหลือพักร้อน ${remAnn} วัน เดี๋ยวเสียสิทธิ์ครับ)`;
        } else if (remAnn > 0) {
            rec = `💡 <strong>ใช้ "วันลาพักร้อน" (เหลือ ${remAnn} วัน) ก่อนจะคุ้มกว่าครับ</strong> เพราะพักร้อนมีวันหมดอายุรอบ 30 เม.ย. ส่วนวันบวกสะสม (${remGen} วัน) เก็บสะสมไว้ใช้ยาวๆ ได้ครับ`;
        } else {
            rec = `📌 ตอนนี้วันลาพักร้อนรอบ ${cycle.labelTH} ใช้ครบแล้ว (${remAnn} วัน) <strong>แนะนำให้เลือก "หักวันบวกสะสม"</strong> (คงเหลือ ${remGen} วัน) แทนครับ`;
        }
        return `${rec}<div class="text-[11px] text-slate-400 mt-1.5">* วิเคราะห์จากยอดคงเหลือจริงรวมรายการรออนุมัติของคุณครับ</div>`;
    },

    buildEmpathyReply() {
        const mood = XrayNLG.getTimeMood();
        const opener = XrayNLG.pick([
            `กอดๆ ส่งกำลังใจให้นะครับคุณ ${escapeHTML(currentUser?.name || '')} 🫂`,
            `เข้าใจเลยครับ งานแผนกรังสีบางวันเคสแน่นจริงๆ 🩺`,
            `พักหายใจลึกๆ สักครู่ก่อนนะครับคุณ ${escapeHTML(currentUser?.name || '')} 💙`
        ]);

        const todayStr = getLocalDateStr();
        const nextLeave = (db.leaves || [])
            .filter(l => l.userId === currentUser?.id && l.date > todayStr)
            .sort((a, b) => a.date.localeCompare(b.date))[0];

        let countdownHtml = '';
        if (nextLeave) {
            const p = nextLeave.date.split('-').map(Number);
            const diffDays = Math.ceil((new Date(p[0], p[1] - 1, p[2]).getTime() - getSystemDateObj().getTime()) / (1000 * 60 * 60 * 24));
            countdownHtml = `<div class="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs mt-2">
                ⏳ อดใจรออีก <strong>${diffDays} วัน</strong> ก็จะถึงคิวลาวันที่ <strong>${formatDateStr(nextLeave.date)}</strong> แล้วนะครับ! สู้ๆ ✨
            </div>`;
        } else {
            countdownHtml = `<div class="p-2 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs mt-2">
                ตอนนี้คุณยังไม่ได้ลงคิวลาพักผ่อนเลยครับ อยากให้น้อง Xray สแกนหาวันว่างให้สักวันไหมครับ?
                <div class="mt-1.5"><button type="button" onclick="XrayAssistant.ask('วันไหนทีมว่างที่สุด')" class="px-2.5 py-1 bg-indigo-600 text-white rounded-lg font-bold text-[11px]">✨ สแกนหาวันว่างพักผ่อน</button></div>
            </div>`;
        }

        return XrayNLG.compose([
            `<div class="font-bold text-slate-800">${opener}</div>`,
            `<div class="text-xs text-slate-600 mt-1">${mood.shiftHint}</div>`,
            countdownHtml
        ]);
    },

    buildFunFoodReply() {
        const menus = ['ข้าวมันไก่ต้ม+ทอด', 'กะเพราหมูสับไข่ดาวกรอบ', 'ก๋วยเตี๋ยวต้มยำน้ำข้น', 'ข้าวขาหมูพิเศษคากิ', 'ส้มตำไทย+ไก่ย่าง', 'ราดหน้าหมูหมัก', 'ข้าวผัดปู', 'สุกี้แห้งทะเล', 'เย็นตาโฟต้มยำ', 'ข้าวหมูกรอบ'];
        const picked = XrayNLG.pick(menus);
        return `🍜 น้อง Xray สุ่มเมนูเติมพลังให้แล้วครับ: <strong>"${picked}"</strong> เป็นไงครับ!<br>
            <button type="button" onclick="XrayAssistant.ask('สุ่มเมนูอีกที')" class="mt-1.5 px-2.5 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-lg font-bold text-[11px]">🎲 สุ่มใหม่อีกที</button>`;
    },

    getPetIdentity() {
        const st = this.getPetState();
        const sp = (this.PET_SPECIES && this.PET_SPECIES[st.species || 'cat']) || { name: 'แมว', icon: '🐱' };
        return { name: st.nickname || 'น้อง Xray', icon: sp.icon, speciesName: sp.name, hp: st.hp ?? 100, mood: st.mood ?? 80 };
    },
    pickFresh(arr) {
        if (!arr || arr.length === 0) return '';
        const recent = this.memory.lastReplies || [];
        const pool = arr.filter(x => !recent.includes(x));
        const chosen = XrayNLG.pick(pool.length > 0 ? pool : arr);
        this.memory.lastReplies = [...recent.slice(-4), chosen];
        return chosen;
    },
    setConvContext(topic) {
        this.memory.convTopic = topic;
        this.memory.convTurns = 0;
    },
    buildChatVent(rawText) {
        const p = this.getPetIdentity();
        this.setConvContext('venting');
        const q = rawText.toLowerCase();
        let specific = '';
        if (q.includes('คนไข้') || q.includes('ดุ') || q.includes('เหวี่ยง')) {
            specific = this.pickFresh([
                `โอ๋ๆ นะครับ 🫂 เจอคนไข้เหวี่ยงใส่แบบนี้ใจเสียแย่เลย แต่คุณทำหน้าที่เต็มที่แล้วนะ อย่าเก็บคำพูดแย่ๆ มาใส่ใจเลยครับ`,
                `กอดส่งพลังให้เลยครับ 💙 บางทีคนไข้เขาก็กังวลเรื่องอาการป่วยจนเผลอใส่อารมณ์ คุณใจเย็นและเก่งมากแล้วครับ`
            ]);
        } else if (q.includes('เครื่อง') || q.includes('ค้าง') || q.includes('เสีย') || q.includes('ระบบ')) {
            specific = this.pickFresh([
                `โห เครื่องมารวนตอนงานยุ่งนี่มันน่าหงุดหงิดสุดๆ เลยครับ! 😤 พักหายใจลึกๆ สักครู่ ระหว่างรอให้ระบบนิ่งนะ`,
                `เข้าใจเลยครับ เวลาเครื่องค้างแล้วคิวรออยู่หน้าห้องมันกดดันมาก ค่อยๆ แก้ไปทีละขั้นนะครับ ${p.name} เอาใจช่วยอยู่ ${p.icon}`
            ]);
        } else {
            specific = this.pickFresh([
                `กอดแน่นๆ เลยครับ 🫂 วันนี้หนักมากเลยใช่ไหม เล่าให้ ${p.name} ฟังต่อได้นะ ไม่ต้องเกรงใจเลย`,
                `พักวางเรื่องปวดหัวไว้ตรงนี้สัก 1 นาทีก่อนนะครับ 🤍 หายใจเข้าลึกๆ มีอะไรอยากระบายพิมพ์มาได้เลย ${p.name} นั่งฟังอยู่ข้างๆ นะ ${p.icon}`,
                `เหนื่อยหรือเครียดแค่ไหนก็ระบายออกมาได้เต็มที่เลยครับ ตรงนี้พื้นที่ปลอดภัยของคุณเสมอนะ 🌿`
            ]);
        }
        return `${specific}<div class="text-[11px] text-slate-400 mt-1.5">💬 พิมพ์เล่าต่อได้เลยนะครับ น้องรับฟังอยู่</div>`;
    },
    buildChatHappy() {
        const p = this.getPetIdentity();
        this.setConvContext('happy');
        return this.pickFresh([
            `เย้! ดีใจด้วยนะครับ 🎉 เห็นคุณอารมณ์ดีแบบนี้ ${p.name} ก็พลอยยิ้มแก้มปริไปด้วยเลย ${p.icon}✨`,
            `ยอดเยี่ยมมากครับ! ☀️ เก็บความรู้สึกดีๆ แบบนี้ไว้เยอะๆ นะ วันนี้ขอให้ราบรื่นทั้งวันเลยครับ`,
            `โอ้โห ข่าวดีเลยครับแบบนี้! 🎊 เลิกงานแล้วอย่าลืมให้รางวัลตัวเองด้วยของอร่อยสักมื้อนะครับ 🍜`
        ]);
    },
    buildChatSleepy() {
        const p = this.getPetIdentity();
        this.setConvContext('sleepy');
        return this.pickFresh([
            `ฮ้าวว~ 🥱 ตาจะปิดแล้วเหรอครับ ลองลุกไปล้างหน้าหรือดื่มน้ำเย็นสักแก้วดูนะ เดี๋ยว ${p.name} อยู่เป็นเพื่อนคุยแก้ง่วงเอง ${p.icon}`,
            `อยู่เวรดึกหรือง่วงช่วงบ่ายครับเนี่ย 🌙 ถ้าพอมีจังหวะว่าง ลองหลับตาพักสายตาจากจอสัก 2–3 นาทีจะช่วยได้เยอะเลยนะ`,
            `สู้ๆ นะครับคนเก่ง 💤 ถ้าไม่ไหวจริงๆ ลองยืดเส้นยืดสาย ขยับไหล่สักหน่อย หรือให้ ${p.name} สุ่มเมนูกาแฟให้ไหมครับ?`
        ]);
    },
    buildChatJoke() {
        const p = this.getPetIdentity();
        this.setConvContext('chatting');
        const jokes = [
            `😂 มุกชาวรังสี: ทำไมนักรังสีถึงไม่ค่อยมีความลับ? ...เพราะทุกอย่างมัน <strong>"โปร่งใส (Radiolucent)"</strong> ไปหมดแล้วครับ! 🩻`,
            `😄 รู้ไหมครับว่าทำไม ${p.name} ถึงชอบอยู่ใกล้คุณ? ...เพราะคุณมี <strong>"รังสีความน่ารัก"</strong> แผ่ออกมาตลอดเวลาเลยครับ! ${p.icon}✨`,
            `🤣 วันไหนงานยุ่งจนตาลาย ให้จำไว้ว่า... <strong>"ขนาดหลอดเอกซเรย์ยังมีช่วงพักความร้อน แล้วคนอย่างเราจะไม่พักได้ไง!"</strong> ไปดื่มน้ำกันครับ 💧`,
            `😜 ทำไมภาพเอกซเรย์ถึงชอบสีขาวดำ? ...เพราะถ้าเป็นสีรุ้งเดี๋ยวหมอจะมัวแต่ชมว่าสวยจนลืมอ่านฟิล์มครับ! 🌈`
        ];
        return `${this.pickFresh(jokes)}<div class="mt-1.5"><button type="button" onclick="XrayAssistant.ask('ขอมุกตลกอีก')" class="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg font-bold text-[11px]">🎲 ขออีกมุก</button></div>`;
    },
    buildChatDrink() {
        const drinks = ['อเมริกาโน่เย็นหวานน้อย ☕', 'ลาเต้เย็นนุ่มๆ 🥛', 'ชานมไข่มุกหวาน 50% 🧋', 'มัทฉะลาเต้เย็น 🍵', 'ชาไทยเย็นหอมๆ 🧡', 'น้ำแดงมะนาวโซดาซ่าๆ 🍋', 'โกโก้เย็นเข้มข้น 🍫', 'น้ำเปล่าเย็นเจี๊ยบชื่นใจ 💧'];
        const picked = this.pickFresh(drinks);
        return `🥤 น้องแนะนำแก้วนี้เติมพลังให้ครับ: <strong>"${picked}"</strong> ดื่มแล้วสดชื่นแน่นอน!<br>
            <button type="button" onclick="XrayAssistant.ask('สุ่มเครื่องดื่มอีก')" class="mt-1.5 px-2.5 py-1 bg-sky-100 hover:bg-sky-200 text-sky-900 rounded-lg font-bold text-[11px]">🎲 สุ่มแก้วอื่น</button>`;
    },
    buildChatAboutPet(rawText) {
        const p = this.getPetIdentity();
        const q = rawText.toLowerCase();
        if (q.includes('รัก') || q.includes('คิดถึง')) {
            return this.pickFresh([
                `${p.name} ก็รักและเป็นห่วงคุณเหมือนกันนะครับ! 💖 ${p.icon} อยู่ด้วยกันไปนานๆ นะ`,
                `เขินเลยครับเนี่ย 🥰 ขอบคุณที่แวะมาคุยกับ ${p.name} นะครับ กำลังใจเต็ม 100 เลย! ${p.icon}`
            ]);
        }
        const hpTxt = p.hp <= 0 ? 'ตอนนี้กำลังตุยอยู่ครับ รอชุบชีวิตนะ 💀' : (p.hp <= 40 ? `ตอนนี้ไม่ค่อยสบาย (HP ${p.hp}/100) อ้อนขอยาหน่อยครับ 🤒` : `แข็งแรงดีมากครับ (HP ${p.hp}/100 • อารมณ์ ${p.mood}%)`);
        return `${p.icon} สวัสดีครับ! ผมชื่อ <strong>${escapeHTML(p.name)}</strong> (น้อง${p.speciesName}) ตอนนี้กำลังนั่งเฝ้าหน้าจอให้คุณอยู่ครับ — สถานะ: ${hpTxt}`;
    },
    buildChatFortune() {
        const p = this.getPetIdentity();
        this.triggerEmote('happy', '🔮');
        const fortunes = [
            { level: '🌟 ดวงปังระดับ 5 ดาว', text: 'วันนี้เคสราบรื่น คนไข้น่ารัก ถ่ายรอบเดียวผ่านเป๊ะไม่เสียฟิล์ม!', color: 'สีฟ้า / สีขาว' },
            { level: '🍀 ดวงเฮงสายชิล', text: 'มีเกณฑ์ได้กินของอร่อย หรือมีคนซื้อขนม/กาแฟมาฝากแบบไม่ทันตั้งตัว!', color: 'สีเขียวมิ้นต์ / สีเหลือง' },
            { level: '⚡ ดวงสายลุยเอาอยู่', text: 'งานอาจเข้ามาเป็นระลอก แต่คุณจัดการได้คล่องมือสุดๆ เพื่อนร่วมงานแอบชื่นชม!', color: 'สีน้ำเงิน / สีส้ม' },
            { level: '💖 ดวงเมตตามหานิยม', text: 'วันนี้เสน่ห์แรงเป็นพิเศษ คุยกับใครก็ราบรื่น ขอแลกเวรหรือขอความช่วยเหลือมีคนรีบช่วย!', color: 'สีชมพู / สีม่วงอ่อน' },
            { level: '🧘 ดวงสงบสุขุม', text: 'อาจมีเรื่องจุกจิกนิดหน่อยช่วงสาย แต่ช่วงบ่ายจะโล่งสบาย อย่าลืมดื่มน้ำเยอะๆ นะ!', color: 'สีครีม / สีเทาอ่อน' }
        ];
        const f = this.pickFresh(fortunes);
        return `<div class="p-2.5 rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-200 space-y-1">
            <div class="font-extrabold text-indigo-900 text-xs">${p.icon} เซียมซีประจำวันจาก ${escapeHTML(p.name)}</div>
            <div class="font-bold text-purple-800 text-xs">${f.level}</div>
            <div class="text-xs text-slate-700">${f.text}</div>
            <div class="text-[11px] text-indigo-600 font-semibold pt-0.5">🎨 สีเสริมพลังวันนี้: ${f.color}</div>
        </div>
        <div class="mt-1.5"><button type="button" onclick="XrayAssistant.ask('เสี่ยงเซียมซีอีกครั้ง')" class="px-2.5 py-1 bg-purple-100 hover:bg-purple-200 text-purple-900 rounded-lg font-bold text-[11px]">🎋 เขย่าใหม่อีกรอบ</button></div>`;
    },
    buildChatWeather(rawText) {
        const q = rawText.toLowerCase();
        const p = this.getPetIdentity();
        if (q.includes('ฝน')) {
            return this.pickFresh([
                `ฝนตกแบบนี้บรรยากาศน่านอนสุดๆ เลยครับ 🌧️ ขากลับบ้านอย่าลืมพกร่ม ระวังถนนลื่นด้วยนะ ${p.icon}`,
                `ได้ยินเสียงฝนแล้วใจเย็นลงเลยครับ ☔ ระวังเปียกฝนเดี๋ยวไม่สบายนะ ${p.name} เป็นห่วงครับ`
            ]);
        }
        if (q.includes('หนาว') || q.includes('แอร์')) {
            return this.pickFresh([
                `แอร์ห้องตรวจเย็นเจี๊ยบเลยใช่ไหมครับ 🥶 หาเสื้อคลุมอุ่นๆ มาใส่หรือจิบชาร้อนๆ หน่อยนะ ${p.icon}`,
                `หนาวแบบนี้ขอมานั่งซุกข้างๆ แบ่งความอุ่นให้นะครับ 🧣 อย่าลืมดูแลสุขภาพด้วยนะ`
            ]);
        }
        return this.pickFresh([
            `แดดข้างนอกร้อนแรงมากครับ ☀️ ดีนะที่อยู่ในห้องแอร์ อย่าลืมดื่มน้ำเปล่าเยอะๆ ชดเชยน้ำด้วยนะ ${p.icon}`,
            `อากาศร้อนแบบนี้ใจอย่าร้อนตามนะครับ 🧊 แวะหาเครื่องดื่มเย็นๆ เติมความสดชื่นสักแก้วไหมครับ?`
        ]);
    },
    buildChatMoney() {
        const p = this.getPetIdentity();
        const day = getSystemDateObj().getDate();
        if (day >= 25 || day <= 3) {
            return this.pickFresh([
                `ช่วงเวลาแห่งความหวังมาถึงแล้วครับ! 💸 เงินเข้าปุ๊บอย่าลืมแบ่งไว้เปย์ของอร่อยให้รางวัลตัวเองสักมื้อนะ ${p.icon}`,
                `ช่วงนี้กระเป๋าตังค์เริ่มอุ่นๆ แล้วใช่ไหมครับ ✨ แต่อย่าเพิ่งช้อปเพลินจนลืมค่ากาแฟกลางเดือนน้า ฮ่าๆ`
            ]);
        }
        return this.pickFresh([
            `ฮึบไว้นะครับ! กินมาม่าใส่ไข่ไปก่อน อีกไม่กี่วันก็สิ้นเดือนแล้ว 🍜 สู้ๆ นะ ${p.name} กินปลาทูเป็นเพื่อน ${p.icon}`,
            `เข้าใจหัวอกมนุษย์เงินเดือนเลยครับ 😅 ช่วงนี้เน้นประหยัดแต่ห้ามอดข้าวนะ เดี๋ยวไม่มีแรงลุยเคส!`
        ]);
    },
    buildChatWeekend() {
        const p = this.getPetIdentity();
        const dow = getSystemDateObj().getDay();
        const vibe = XrayNLG.getDayVibe();
        if (dow === 5 || dow === 6 || dow === 0) {
            return `${vibe} ${p.icon} มีแพลนไปเที่ยวหรือนอนเปื่อยที่บ้านครับเนี่ย?`;
        }
        return `${vibe} ถ้ารู้สึกอยากพักยาวๆ กดให้น้องช่วยหาวันหยุดยาวได้นะ ${p.icon}
            <div class="mt-1.5"><button type="button" onclick="XrayAssistant.ask('หาวันหยุดยาว')" class="px-2.5 py-1 bg-sky-100 hover:bg-sky-200 text-sky-900 rounded-lg font-bold text-[11px]">🌴 หาสะพานวันหยุดยาว</button></div>`;
    },
    buildChatCompliment() {
        const p = this.getPetIdentity();
        this.triggerEmote('happy', '🥰');
        return this.pickFresh([
            `งุ้ยยย ชมแบบนี้ ${p.name} เขินตัวม้วนหมดแล้วครับ! 🥰 คุณเองก็น่ารักและเก่งมากๆ เหมือนกันนะ ${p.icon}💖`,
            `โอ๊ยย พลังใจพุ่งทะลุ 1000% เลยครับ! ✨ ขอบคุณนะครับที่ใจดีกับ ${p.name} เสมอเลย 💛`,
            `ชมบ่อยๆ เดี๋ยว ${p.name} ลอยติดเพดานห้องตรวจนะ ฮ่าๆ 😄 อยู่คุยเล่นกันไปนานๆ นะครับ!`
        ]);
    },

    buildPsychBurnout() {
        const p = this.getPetIdentity();
        this.setConvContext('psych_support');
        const msg = this.pickFresh([
            `กอดแน่นๆ เลยนะครับ 🫂 อาการ <strong>"หมดไฟ"</strong> ไม่ได้แปลว่าคุณอ่อนแอ แต่มันแปลว่าคุณ <em>ทุ่มเทและอดทนมานานเกินไป</em> โดยไม่ได้ชาร์จพลังเลย`,
            `รับรู้ได้เลยครับว่าช่วงนี้ข้างในมันหนักและล้ามาก 🤍 วันนี้ไม่ต้องพยายามเป็นคนเก่งหรือเข้มแข็งตลอดเวลาก็ได้นะ แค่ประคองตัวให้ผ่านวันนี้ไปได้ก็ยอดเยี่ยมมากแล้ว`,
            `เวลาที่ใจมันบอกว่าไม่ไหวแล้ว นั่นคือสัญญาณเตือนที่ซื่อสัตย์ที่สุดครับ 🌿 ลองอนุญาตให้ตัวเองพักโดยไม่รู้สึกผิดดูบ้างนะ ${p.name} อยู่ข้างๆ ตรงนี้เสมอ ${p.icon}`
        ]);
        return `${msg}${this.renderCopingButtons()}`;
    },
    buildPsychAnxious() {
        const p = this.getPetIdentity();
        this.setConvContext('psych_support');
        const msg = this.pickFresh([
            `ค่อยๆ วางความกังวลลงตรงนี้ก่อนนะครับ 🫧 สมองเรามักจะฉายภาพเหตุการณ์ที่แย่ที่สุดล่วงหน้า ทั้งที่ความจริงมันอาจจะไม่ได้ร้ายแรงขนาดนั้นเลย`,
            `เข้าใจความรู้สึกกดดันนั้นดีเลยครับ 🤍 ตอนนี้ลองดึงใจกลับมาอยู่กับสิ่งที่อยู่ตรงหน้าทีละ 1 อย่างก่อนนะ อะไรที่ยังควบคุมไม่ได้ พักวางไว้ก่อนครับ`,
            `ความกังวลแปลว่าคุณใส่ใจและรับผิดชอบงานมากครับ 🌿 แต่ตอนนี้ใจกำลังทำงานหนักเกินไปแล้ว ลองหายใจลึกๆ ไปพร้อมกับ ${p.name} สักรอบไหมครับ ${p.icon}`
        ]);
        return `${msg}<div class="mt-2">
            <button type="button" onclick="XrayAssistant.ask('พักหายใจ')" class="px-2.5 py-1 rounded-full bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-[11px] font-bold">🌬️ ฝึกหายใจลดความกังวล</button>
        </div>`;
    },
    buildPsychSelfDoubt() {
        const p = this.getPetIdentity();
        this.setConvContext('psych_support');
        const msg = this.pickFresh([
            `อย่าใจร้ายกับตัวเองเลยนะครับ 🫂 ความผิดพลาดเป็นแค่ <strong>"เหตุการณ์ที่เกิดขึ้น"</strong> ไม่ได้แปลว่า <em>ตัวคุณไม่เก่งหรือไม่ดีพอ</em> นะครับ`,
            `ถ้าเพื่อนสนิทของคุณเจอเรื่องเดียวกันนี้ คุณคงปลอบเขาอย่างอ่อนโยนใช่ไหมครับ? 💛 วันนี้ขอมอบความอ่อนโยนแบบเดียวกันนั้นให้ตัวคุณเองด้วยนะ`,
            `งานหน้างานมันมีตัวแปรเยอะมากครับ ไม่มีใครทำได้สมบูรณ์แบบ 100% ทุกวันหรอก แค่คุณใส่ใจและอยากทำให้ดีขึ้นก็พิสูจน์แล้วว่าคุณมีคุณภาพมากครับ ${p.icon}`
        ]);
        return `${msg}<div class="text-[11px] text-slate-400 mt-1.5">💬 อยากเล่าเหตุการณ์ที่ทำให้ไม่สบายใจให้ ${escapeHTML(p.name)} ฟังต่อได้นะครับ</div>`;
    },
    buildPsychBreathe() {
        const p = this.getPetIdentity();
        const boxId = 'xray_breathe_' + Date.now();
        setTimeout(() => this.startBreathingGuide(boxId), 100);
        return `🌬️ มาพักใจด้วยกัน 30 วินาทีนะครับ ${p.icon} ปล่อยไหล่ให้สบาย วางมือลง แล้วทำตามจังหวะด้านล่างนี้เลย:
            <div id="${boxId}" class="mt-2 p-3 rounded-xl bg-teal-50 border border-teal-200 text-center">
                <div class="text-sm font-extrabold text-teal-800">เตรียมตัว... หายใจออกให้หมด</div>
                <div class="text-[11px] text-teal-600 mt-0.5">กำลังเริ่มรอบฝึกหายใจ (4-4-4)</div>
            </div>`;
    },
    startBreathingGuide(boxId) {
        const steps = [
            { text: '🌬️ หายใจเข้าช้าๆ ทางจมูก...', sub: 'นับ 1... 2... 3... 4', ms: 4000, bg: 'bg-sky-50 border-sky-200 text-sky-800' },
            { text: '⏸️ กลั้นหายใจไว้เบาๆ...', sub: 'รู้สึกถึงความนิ่ง 1... 2... 3... 4', ms: 4000, bg: 'bg-indigo-50 border-indigo-200 text-indigo-800' },
            { text: '🍃 ผ่อนลมหายใจออกช้าๆ ทางปาก...', sub: 'ปล่อยความตึงเครียดออกไป 1... 2... 3... 4', ms: 4000, bg: 'bg-teal-50 border-teal-200 text-teal-800' },
            { text: '🌬️ หายใจเข้าลึกๆ อีกรอบครับ...', sub: 'เติมอากาศใหม่เข้าไป 1... 2... 3... 4', ms: 4000, bg: 'bg-sky-50 border-sky-200 text-sky-800' },
            { text: '🍃 ผ่อนออกยาวๆ ให้สุด...', sub: 'ปล่อยไหล่ให้ตกลงสบายๆ', ms: 4000, bg: 'bg-teal-50 border-teal-200 text-teal-800' },
            { text: '✨ เก่งมากครับ รู้สึกเบาขึ้นไหม?', sub: 'แวะมาพักหายใจกับน้องได้ทุกเมื่อเลยนะ 💚', ms: 0, bg: 'bg-emerald-50 border-emerald-200 text-emerald-800' }
        ];
        let idx = 0;
        const runStep = () => {
            const el = document.getElementById(boxId);
            if (!el || idx >= steps.length) return;
            const s = steps[idx];
            el.className = `mt-2 p-3 rounded-xl border text-center transition-all duration-500 ${s.bg}`;
            el.innerHTML = `<div class="text-sm font-extrabold">${s.text}</div><div class="text-[11px] opacity-80 mt-0.5">${s.sub}</div>`;
            if (s.ms > 0) {
                idx += 1;
                setTimeout(runStep, s.ms);
            }
        };
        runStep();
    },

    buildContextualFollowUp(rawText) {
        const q = rawText.toLowerCase();
        const p = this.getPetIdentity();
        const topic = this.memory.convTopic;

        if (/(ลา|โควต้า|คิว|อนุมัติ|ปฏิทิน|รหัส|แอดมิน|admin|วันหยุด|assign)/.test(q)) {
            return null;
        }

        if (/(ดีขึ้น|โอเค|หายแล้ว|โล่ง|ภูมิใจ|สำเร็จ|ผ่านแล้ว|ขอบคุณ|ขอบใจ|สู้ต่อ|สบายใจ)/.test(q)) {
            this.setConvContext('positive');
            return this.pickFresh([
                `ดีใจจังเลยครับที่ได้ยินแบบนั้น! 💛 อย่าลืมขอบคุณตัวเองที่ผ่านมันมาได้ด้วยนะ คุณเก่งกว่าที่คิดเยอะเลย ${p.icon}✨`,
                `อบอุ่นใจตามเลยครับ ☀️ เก็บความรู้สึกดีๆ ตรงนี้ไว้เป็นพลังใจนะ วันไหนล้าอีกก็แวะมาคุยกับ ${p.name} ได้เสมอเลย`,
                `ยอดเยี่ยมมากครับ! 🌿 แค่ได้เห็นคุณเบาใจขึ้น ${p.name} ก็มีความสุขแล้ว ขอให้ช่วงเวลาต่อจากนี้ราบรื่นนะครับ`
            ]);
        }

        if (/(ทะเลาะ|ไม่เข้าใจ|น้อยใจ|เพื่อนร่วมงาน|หัวหน้า|โดนว่า|นินทา)/.test(q)) {
            this.setConvContext('psych_support');
            return this.pickFresh([
                `เรื่องความสัมพันธ์ในที่ทำงานมันบั่นทอนใจได้ง่ายกว่าเรื่องงานอีกนะครับ 🫂 เข้าใจเลยว่าทำไมคุณถึงรู้สึกแย่ ระบายออกมาให้หมดได้เลยนะ`,
                `การถูกเข้าใจผิดหรือไม่ได้รับความยุติธรรมมันน่าน้อยใจจริงๆ ครับ 🤍 อย่างน้อยตรงนี้คุณไม่ต้องพิสูจน์อะไรกับใครเลย ${p.name} เชื่อและอยู่ข้างคุณนะ ${p.icon}`
            ]);
        }
        if (/(ปวดหลัง|ปวดไหล่|ปวดคอ|เมื่อย|ปวดขา|ปวดตา|ปวดหัว)/.test(q)) {
            this.setConvContext('psych_support');
            return `ร่างกายกำลังส่งสัญญาณขอพักแล้วนะครับ 🦴 ลองวางมือจากหน้าจอ ยืดไหล่ช้าๆ แล้วจิบน้ำอุ่นสักอึกนะ ดูแลตัวเองด้วยนะครับ ${p.icon}`;
        }

        const senti = XrayML.analyzeSentiment(rawText);
        if (senti.level === 'heavy_neg') {
            this.setConvContext('psych_support');
            return `${this.pickFresh([
                `รับรู้ได้เลยครับว่าตอนนี้ข้างในมันหนักหน่วงมากจริงๆ 🫂 ไม่ต้องฝืนยิ้มหรือเก็บไว้คนเดียวนะ พักวางทุกอย่างลงตรงนี้ก่อนครับ`,
                `กอดส่งพลังให้แน่นๆ เลยนะครับ 🤍 เจอเรื่องหนักขนาดนี้คุณอดทนเก่งมากแล้ว ลองพักหายใจช้าๆ ไปพร้อมกับ ${p.name} สัก 30 วินาทีไหมครับ ${p.icon}`
            ])}${this.renderCopingButtons()}`;
        }
        if ((topic === 'venting' || topic === 'psych_support') && this.memory.convTurns < 5) {
            this.memory.convTurns += 1;
            const dynText = XrayNLG.composeEmpathyReply(rawText, senti, p);
            return `${dynText}<div class="mt-1.5"><button type="button" onclick="XrayAssistant.ask('พักหายใจ')" class="px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200 text-[10px] font-bold">🌬️ พักหายใจ 30 วิ</button></div>`;
        }

        if (/^(555+|ฮ่าๆ|ขำ|อิอิ|เหอะๆ)/.test(q)) {
            this.triggerEmote('happy', '😄');
            return this.pickFresh([
                `55555 อารมณ์ดีแบบนี้ค่อยหายห่วงหน่อยครับ! 😄 ${p.icon}`,
                `ขำตามเลยครับเนี่ย ฮ่าๆ ✨ วันนี้ขอให้มีเรื่องยิ้มได้ทั้งวันเลยนะ!`
            ]);
        }
        if (/^(จ้า|เค|โอเค|อืม|อื้อ|คับ|ครับ|ค่ะ|ได้|จริงดิ|หรอ|เหรอ)/.test(q) && q.length <= 10) {
            return this.pickFresh([
                `อื้อๆ มีอะไรอยากเล่าหรืออยากให้ ${p.name} ช่วย ทักมาได้ตลอดเลยนะ ${p.icon}`,
                `รับทราบครับผม! 🫡 ถ้าง่วงหรือเบื่อๆ ชวนน้องเสี่ยงเซียมซีหรือสุ่มของกินได้นะ`
            ]);
        }
        if (rawText.trim().length >= 2) {
            this.setConvContext('chatting');
            const dynText = XrayNLG.composeEmpathyReply(rawText, senti, p);
            return `${dynText}<div class="flex flex-wrap gap-1.5 mt-2">
                <button type="button" onclick="XrayAssistant.ask('เสี่ยงเซียมซี')" class="px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-bold">🔮 เสี่ยงเซียมซี</button>
                <button type="button" onclick="XrayAssistant.ask('พักหายใจ')" class="px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200 text-[10px] font-bold">🌬️ พักหายใจ</button>
                <button type="button" onclick="XrayAssistant.ask('รวมคำถามที่พบบ่อย')" class="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold">📚 เมนูวันลา</button>
            </div>`;
        }
        return null;
    },

    buildGreetingAndToday() {
        return this.buildDateStatusReport(getLocalDateStr(), 'วันนี้', true);
    },
    buildDateStatusReport(dateStr, dateLabel, isGreeting = false) {
        if (!currentUser) return 'สวัสดีครับ น้อง Xray พร้อมให้บริการครับ!';
        this.memory.lastDateStr = dateStr;
        const holidayCheck = isSundayOrHoliday(dateStr);
        const isLocked = isLeaveLockedForUser(dateStr);
        const mood = XrayNLG.getTimeMood();

        const dayRequests = (db.leaves || [])
            .filter(req => req.date === dateStr && canViewRequest(req.userId))
            .sort((a, b) => toMillis(a.timestamp) - toMillis(b.timestamp));

        const myLeave = dayRequests.find(req => req.userId === currentUser.id);
        let msg = isGreeting
            ? `<div class="font-bold text-indigo-900 mb-1">${mood.greet} คุณ ${escapeHTML(currentUser.name)} 👋</div>
               <div class="text-[11px] text-slate-500 mb-2">น้อง Xray สแกนคิววันนี้ (${formatDateStr(dateStr)}) ให้แล้วครับ:</div>`
            : `<div class="font-bold text-indigo-900 mb-1.5">📅 ผลสแกนวันที่ ${formatDateStr(dateStr)} (${escapeHTML(dateLabel)})</div>`;

        if (myLeave) {
            const typeName = myLeave.typeId === 't_annual' ? 'ลาพักร้อน' : 'ลาหักวันบวกสะสม';
            const statusTxt = myLeave.status === 'approved' ? 'อนุมัติแล้ว' : 'รออนุมัติ';
            msg += `<div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 mb-2">
                🎉 <strong>เย้! ${dateLabel === 'วันนี้' ? 'วันนี้' : 'วันนั้น'}คุณได้ลางานครับ</strong> (${typeName} ${getLeaveAmountTag(myLeave.date, myLeave.amount)} วัน • ${statusTxt})<br>
                ${dateLabel === 'วันนี้' ? 'พักผ่อนให้เต็มที่ ชาร์จพลังให้สดใสนะครับ! ✨' : 'เตรียมตัวพักผ่อนได้เลยครับ ✨'}
            </div>`;
        } else if (holidayCheck.isBlocked) {
            msg += `<div class="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 mb-2">🚫 ตรงกับ <strong>${escapeHTML(holidayCheck.reason)}</strong> (ระบบปิดรับจองครับ)</div>`;
        } else if (isLocked && currentUser.role !== 'admin') {
            msg += `<div class="p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs mb-2">🔒 เลยเวลาตัดรอบ <strong>12:00 น.</strong> แล้วครับ (หากจำเป็นกรุณาแจ้ง Admin)</div>`;
        } else if (!isGreeting) {
            msg += `<div class="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs mb-2 flex items-center justify-between gap-2">
                <span>✅ <strong>จองวันลาได้ครับ</strong></span>
                <button type="button" onclick="XrayAssistant.jumpToBook('${dateStr}')" class="px-2 py-0.5 bg-emerald-600 text-white rounded-lg font-bold text-[11px]">เปิดหน้าจอง →</button>
            </div>`;
        }

        if (dayRequests.length === 0) {
            msg += `<div class="text-slate-700">✅ <strong>ทีมอยู่กันครบครับ</strong> ไม่มีใครลางาน ${isGreeting ? mood.shiftHint : ''}</div>`;
        } else {
            const listHtml = dayRequests.map((req, idx) => {
                const amtTag = getLeaveAmountTag(req.date, req.amount);
                const code = req.typeId === 't_annual' ? `V-${amtTag}` : `D-${amtTag}`;
                const isMe = req.userId === currentUser.id ? ' <span class="text-emerald-600 font-bold">(คุณ)</span>' : '';
                return `<li class="ml-1">${idx + 1}. ${escapeHTML(req.userName)}${isMe} <span class="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">${code}</span></li>`;
            }).join('');
            msg += `<div class="text-slate-800 font-semibold mb-1">📋 รายชื่อผู้ลางาน (${dayRequests.length} คน):</div><ul class="space-y-1 text-xs text-slate-700 mb-1">${listHtml}</ul>`;
        }

        if (!isGreeting && !holidayCheck.isBlocked && !isLocked && !myLeave) {
            msg += `<div class="text-[11px] text-slate-400 mt-1.5">💡 พิมพ์ต่อว่า <em>"งั้นจองเลย"</em> เพื่อให้น้องเปิดหน้าปฏิทินวันนี้ให้กดจองได้เลยครับ</div>`;
        }
        return msg;
    },

    buildQuotaSummary(requestedDays = null) {
        if (!currentUser) return 'ไม่พบข้อมูลผู้ใช้งานครับ';
        const now = getSystemDateObj(), todayStr = getLocalDateStr(now);
        const currYearStr = String(now.getFullYear()), currYearBE = now.getFullYear() + 543;
        const currMonthStr = `${currYearStr}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        const annualCycle = getAnnualCycle(todayStr);

        const remainGen = getUserQuotaLimit(currentUser.id, 't_general', todayStr) - getUserUsedLeave(currentUser.id, 't_general', ['approved'], todayStr);
        const pendGen = getUserUsedLeave(currentUser.id, 't_general', ['pending'], todayStr);
        const remainAnn = getUserQuotaLimit(currentUser.id, 't_annual', todayStr) - getUserUsedLeave(currentUser.id, 't_annual', ['approved'], todayStr);
        const pendAnn = getUserUsedLeave(currentUser.id, 't_annual', ['pending'], todayStr);

        const usedMonth = getUserMonthlyUsed(currentUser.id, currMonthStr);
        const maxMonth = getEffectiveMonthlyMaxDays(currentUser.id, currMonthStr);
        const usedYear = (db.leaves || []).filter(l => l.userId === currentUser.id && l.date.startsWith(currYearStr) && (l.status === 'approved' || l.status === 'pending')).reduce((s, l) => s + Number(l.amount), 0);
        const maxYear = getEffectiveMaxDays(currentUser.id, currYearStr);

        let simHtml = '';
        if (requestedDays && requestedDays > 0) {
            const passY = (usedYear + requestedDays) <= maxYear;
            const passM = maxMonth === null || (usedMonth + requestedDays) <= maxMonth;
            const comb = (remainGen - pendGen) + (remainAnn - pendAnn);
            simHtml = (!passY || !passM)
                ? `<div class="p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs mb-2">🔴 ลาเพิ่ม ${requestedDays} วันไม่ได้ครับ (เกินโควต้า${!passY ? 'รายปี' : 'รายเดือน'})</div>`
                : (requestedDays > comb
                    ? `<div class="p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs mb-2">🟡 ลาเพิ่ม ${requestedDays} วันได้ แต่เกินยอดคงเหลือสุทธิ (${comb} วัน)</div>`
                    : `<div class="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs mb-2">🟢 ลาเพิ่ม ${requestedDays} วันได้สบายๆ ครับ!</div>`);
        }

        return `<div class="font-bold text-indigo-900 mb-2">📊 สรุปยอดวันลาของคุณ ${escapeHTML(currentUser.name)}</div>${simHtml}
            <div class="space-y-1.5 text-xs">
                <div class="p-2 rounded-xl bg-blue-50 border border-blue-200">
                    <div class="font-bold text-blue-900">วันบวกสะสม: ${remainGen} วัน ${pendGen > 0 ? `<span class="text-amber-700 font-normal">(รออนุมัติ ${pendGen} วัน → เหลือ ${remainGen - pendGen})</span>` : ''}</div>
                </div>
                <div class="p-2 rounded-xl bg-emerald-50 border border-emerald-200">
                    <div class="font-bold text-emerald-900">พักร้อน (${annualCycle.labelTH}): ${remainAnn} วัน ${pendAnn > 0 ? `<span class="text-amber-700 font-normal">(รออนุมัติ ${pendAnn} วัน → เหลือ ${remainAnn - pendAnn})</span>` : ''}</div>
                </div>
                <div class="p-2 rounded-xl bg-slate-100 border border-slate-200">
                    <div>🗓️ โควต้าเดือนนี้: ${usedMonth} / ${maxMonth !== null ? maxMonth + ' วัน' : 'ไม่จำกัด'} | 📆 ปี ${currYearBE}: ${usedYear}/${maxYear} วัน</div>
                </div>
            </div>`;
    },

    buildMyUpcomingLeaves() {
        const todayStr = getLocalDateStr();
        const upcoming = (db.leaves || []).filter(l => l.userId === currentUser.id && l.date >= todayStr).sort((a, b) => a.date.localeCompare(b.date));
        if (upcoming.length === 0) return `📅 ตอนนี้คุณยังไม่มีรายการจองวันลาตั้งแต่วันนี้เป็นต้นไปครับ`;
        const items = upcoming.slice(0, 8).map(l => `<li>• <strong>${formatDateStr(l.date)}</strong> (${l.typeId === 't_annual' ? 'พักร้อน' : 'วันบวก'} ${getLeaveAmountTag(l.date, l.amount)} วัน • ${l.status === 'approved' ? 'อนุมัติแล้ว' : 'รออนุมัติ'})</li>`).join('');
        return `<div class="font-bold text-indigo-900 mb-1">🗓️ คิวลาของคุณตั้งแต่วันนี้ (${upcoming.length} รายการ)</div><ul class="space-y-1 text-xs text-slate-700">${items}</ul>`;
    },

    buildUpcomingHolidays() {
        const todayStr = getLocalDateStr();
        const upcoming = (db.holidays || []).filter(h => h.date >= todayStr).sort((a, b) => a.date.localeCompare(b.date));
        if (upcoming.length === 0) return `🎈 ยังไม่มีวันหยุดนักขัตฤกษ์ที่บันทึกไว้ตั้งแต่วันนี้ครับ`;
        const items = upcoming.slice(0, 6).map(h => `<li>• <strong>${formatDateStr(h.date)}</strong> — ${escapeHTML(h.name)}</li>`).join('');
        return `<div class="font-bold text-rose-700 mb-1">🎈 วันหยุดนักขัตฤกษ์ที่กำลังจะมาถึง</div><ul class="space-y-1 text-xs text-slate-700">${items}</ul>`;
    },

    extractTargetMonths(text) {
        const now = getSystemDateObj(), q = text.toLowerCase();
        if (q.includes('เดือนนี้')) return [{ year: now.getFullYear(), month: now.getMonth(), tag: 'เดือนนี้' }];
        if (q.includes('เดือนหน้า')) {
            const n = new Date(now.getFullYear(), now.getMonth() + 1, 1);
            return [{ year: n.getFullYear(), month: n.getMonth(), tag: 'เดือนหน้า' }];
        }
        const n = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        return [{ year: now.getFullYear(), month: now.getMonth(), tag: 'เดือนนี้' }, { year: n.getFullYear(), month: n.getMonth(), tag: 'เดือนหน้า' }];
    },

    buildBestDaysToLeave(rawText) {
        if (!currentUser) return 'ไม่พบข้อมูลผู้ใช้งานครับ';
        const targets = this.extractTargetMonths(rawText);
        const dowShort = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
        const sectionsHtml = targets.map(t => {
            const daysInMonth = new Date(t.year, t.month + 1, 0).getDate();
            const monthNameTH = new Date(t.year, t.month, 1).toLocaleDateString('th-TH', { month: 'long' });
            const candidates = [];
            for (let d = 1; d <= daysInMonth; d++) {
                const dateStr = `${t.year}-${String(t.month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                if (isSundayOrHoliday(dateStr).isBlocked) continue;
                if (currentUser.role !== 'admin' && isLeaveLockedForUser(dateStr)) continue;
                const dayReqs = (db.leaves || []).filter(req => req.date === dateStr && canViewRequest(req.userId));
                if (dayReqs.some(req => req.userId === currentUser.id)) continue;
                const nearHol = isSundayOrHoliday(getLocalDateStr(new Date(t.year, t.month, d - 1))).isBlocked || isSundayOrHoliday(getLocalDateStr(new Date(t.year, t.month, d + 1))).isBlocked;
                candidates.push({ dateStr, day: d, dow: dowShort[new Date(t.year, t.month, d).getDay()], count: dayReqs.length, nearHol });
            }
            if (candidates.length === 0) return `<div class="p-2 rounded-xl bg-slate-100 text-xs">🗓️ ${t.tag} (${monthNameTH}): ไม่มีวันเปิดจองเหลือแล้ว</div>`;
            const minCount = Math.min(...candidates.map(c => c.count));
            const best = candidates.filter(c => c.count === minCount);
            const chips = best.slice(0, 10).map(c => `<button type="button" onclick="XrayAssistant.jumpToBook('${c.dateStr}')" class="px-2 py-1 rounded-lg bg-white hover:bg-teal-600 hover:text-white text-teal-900 border border-teal-300 text-[11px] font-bold transition">${c.dow} ${c.day}${c.nearHol ? ' ✨' : ''}</button>`).join('');
            return `<div class="p-2.5 rounded-xl bg-teal-50/70 border border-teal-200 text-xs"><div class="font-bold text-teal-950 mb-1.5">🗓️ ${t.tag} (${monthNameTH}) — ${minCount === 0 ? 'ว่าง 0 คนลา' : `น้อยสุด ${minCount} คน`}</div><div class="flex flex-wrap gap-1.5">${chips}</div></div>`;
        }).join('');
        return `<div class="font-bold text-indigo-900 mb-1.5">✨ วันน่าจองลา — คิวลาน้อยสุด (แตะเพื่อเปิดหน้าจอง)</div><div class="space-y-2">${sectionsHtml}</div>`;
    },

    buildSmartDiagnosis(q) {
        if (q.includes('ไม่ลด') || q.includes('ไม่หัก')) {
            const pCount = (db.leaves || []).filter(l => l.userId === currentUser.id && l.status === 'pending').length;
            return `💡 การ์ด <strong>วันบวกสะสม / พักร้อน</strong> จะหักยอดเมื่อ Admin กด <strong>อนุมัติแล้ว</strong> เท่านั้นครับ (ตอนนี้คุณมีรออนุมัติ ${pCount} รายการ)`;
        }
        return `<strong>⏰ สาเหตุหลักที่จอง แก้ไข หรือลบไม่ได้:</strong><br>
1. เลยเวลา <strong>12:00 น.</strong> ของวันที่ลา (ล็อคอัตโนมัติ)<br>
2. รายการถูก <strong>อนุมัติแล้ว</strong> (แก้/ลบเองได้เฉพาะรออนุมัติ)<br>
3. ตรงวันอาทิตย์/วันหยุด หรือเต็มโควต้าเดือน/ปี<br>
            <span class="text-[11px] text-slate-500">* หากติดเงื่อนไขเหล่านี้แจ้ง Admin ช่วยจัดการได้ครับ</span>`;
    },
    buildFaqMenu() {
        const isAdmin = currentUser && currentUser.role === 'admin';
        const sections = [
            {
                title: '📘 ความหมายและนิยามพื้นฐาน',
                color: 'indigo',
                items: [
                    { label: '🐱 น้อง Xray ทำอะไรได้บ้าง? (คำสั่งลัด)', q: 'น้อง xray ทำอะไรได้บ้าง' },
                    { label: '🔔 จุดสีแดง & ป้ายคำพูดเตือนอะไรบ้าง?', q: 'จุดสีแดงบนตัวน้อง xray คืออะไร' },
                    { label: 'วันบวกสะสม (D-) คืออะไร?', q: 'วันบวกสะสมคืออะไร' },
                    { label: 'วันลาพักร้อน (V-) คืออะไร?', q: 'วันลาพักร้อนคืออะไร' },
                    { label: 'โควต้าต่อเดือน / ต่อปี คืออะไร?', q: 'โควต้าต่อปีคืออะไร' },
                    { label: 'จองแล้วหักวันลาตอนไหน?', q: 'หักวันลาตอนไหน' },
                    { label: 'ความหมายสีป้าย (เขียว/เหลือง/แดง)', q: 'ความหมายสีป้าย' }
                ]
            },
            {
                title: '🗓️ กติกาการจอง คิว และปฏิทิน',
                color: 'teal',
                items: [
                    { label: 'ลำดับคิว & แก้ไขแล้วคิวหลุดไหม?', q: 'แก้ไขวันลาคิวหลุดไหม' },
                    { label: 'จองซ้ำวันเดิม / ลาผสม 2 ประเภท', q: 'จองซ้ำวันเดิมได้ไหม' },
                    { label: 'ทำไมยอดวันลาติดลบ (สีแดง)?', q: 'ทำไมวันลาติดลบ' },
                    { label: 'วันที่มีผล (Effective Date) คืออะไร?', q: 'วันที่มีผลคืออะไร' },
                    { label: 'ใครเห็นวันลาของฉันบ้าง?', q: 'ใครเห็นวันลาฉันบ้าง' },
                    { label: 'ดูปฏิทินย้อนหลัง/ล่วงหน้าได้กี่ปี?', q: 'ดูปฏิทินล่วงหน้าได้กี่ปี' },
                    { label: 'นาฬิกาเซิร์ฟเวอร์ & ล็อค 12:00 น.', q: 'ปรับเวลาในมือถือได้ไหม' },
                    { label: 'กติกาวันอาทิตย์ & วันหยุดนักขัตฤกษ์', q: 'วันหยุดนักขัตฤกษ์จองได้ไหม' }
                ]
            },
            {
                title: '👤 บัญชี ประวัติ และการติดต่อ',
                color: 'amber',
                items: [
                    { label: 'สมัครใหม่โควต้า 0 / รอ Activate', q: 'สมัครใหม่โควต้าเป็น 0' },
                    { label: 'ลืมรหัส / เปลี่ยน Username & รหัส', q: 'ลืมรหัสผ่าน' },
                    { label: 'เปลี่ยนชื่อ-สกุล หรือตำแหน่งงาน', q: 'เปลี่ยนชื่อสกุลยังไง' },
                    { label: 'ยอดไม่ตรง / โอนสิทธิ์ให้เพื่อน', q: 'ยอดวันลาไม่ตรง' },
                    { label: 'ประวัติการลาเก็บไว้นานแค่ไหน?', q: 'ดูประวัติย้อนหลังได้กี่เดือน' },
                    { label: 'กติกาห้องแชทกลุ่ม & ประกาศ', q: 'ห้องแชทกลุ่ม' },
                    { label: 'ติดตั้งเป็นแอปบนหน้าจอมือถือ', q: 'ติดตั้งลงมือถือ' },
                    { label: 'วิธีแจ้งข้อมูลให้ Admin ช่วยแก้', q: 'ติดต่อ admin ยังไง' },
                    { label: 'อาการปิดปรับปรุง / อัปเดต / เน็ตหลุด', q: 'ปิดปรับปรุงระบบ' }
                ]
            }
        ];

        if (isAdmin) {
            sections.push({
                title: '🛡️ คู่มือระบบฝั่ง Admin',
                color: 'rose',
                items: [
                    { label: 'การอนุมัติคิว / ตั้งโควต้า / Activate', q: 'วิธีอนุมัติวันลา' },
                    { label: 'Backup / Import JSON & Factory Reset', q: 'backup ข้อมูลยังไง' },
                    { label: 'ระบบเก็บ System Logs (200 / 30 วัน)', q: 'system logs เก็บกี่วัน' }
                ]
            });
        }

        const html = sections.map(sec => {
            const btns = sec.items.map(it =>
                `<button type="button" onclick="XrayAssistant.ask('${escapeHTML(it.q)}')" class="text-left px-2.5 py-1.5 rounded-lg bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-800 border border-slate-200 text-[11px] font-semibold transition">${it.label}</button>`
            ).join('');
            return `<div class="p-2 rounded-xl bg-slate-50 border border-slate-200">
                <div class="font-bold text-slate-800 text-xs mb-1.5">${sec.title}</div>
                <div class="grid grid-cols-1 gap-1">${btns}</div>
            </div>`;
        }).join('');

        return `<div class="font-bold text-indigo-900 mb-1.5">📚 รวมคำถามที่พบบ่อยเกี่ยวกับระบบ (แตะเลือกได้เลย)</div>
            <div class="space-y-2 max-h-64 overflow-y-auto pr-1">${html}</div>`;
    },

    splitMultiQuestions(rawText) {
        const text = String(rawText || '').trim();
        const parts = text
            .split(/(?:\s+(?:แล้วก็|แล้ว|และ|ส่วน|กับ)\s+|[?？\n]+)/)
            .map(s => s.trim())
            .filter(s => s.length >= 4);
        return parts.length > 1 ? parts.slice(0, 3) : [text];
    },
    generateReply(rawText) {
        const clauses = this.splitMultiQuestions(rawText);
        if (clauses.length === 1) {
            return this.generateSingleReply(clauses[0]);
        }

        const replies = [];
        const usedIntents = new Set();
        for (const c of clauses) {
            const res = this.generateSingleReply(c, true);
            if (res && res.html && (!res.intent || !usedIntents.has(res.intent))) {
                if (res.intent) usedIntents.add(res.intent);
                replies.push(`<div class="pb-2 mb-2 border-b border-slate-200 last:border-b-0 last:pb-0 last:mb-0">
                    <div class="text-[10px] font-bold text-indigo-500 mb-1">📌 ประเด็น: "${escapeHTML(c)}"</div>
                    ${res.html}
                </div>`);
            }
        }
        if (replies.length === 0) return this.generateSingleReply(rawText);
        return replies.join('');
    },
    _entityMem: { lastDateText: null, lastLeaveType: null, ttl: 0 },
    resolveCoreference(rawText) {
        let text = String(rawText || '');
        const mem = this._entityMem;
        const dateMatch = text.match(/(พรุ่งนี้|มะรืนนี้|วันนี้|วันที่\s*\d{1,2}(?:\s*[ก-ฮ.]+)?(?:\s*ถึง\s*\d{1,2})?)/);
        if (dateMatch) {
            mem.lastDateText = dateMatch[1];
            mem.ttl = 3;
        }
        if (/พักร้อน/.test(text)) { mem.lastLeaveType = 'ลาพักร้อน'; mem.ttl = 3; }
        else if (/(วันบวก|สะสม|ot)/i.test(text)) { mem.lastLeaveType = 'หักวันบวก'; mem.ttl = 3; }
        if (mem.ttl > 0) {
            let used = false;
            if (mem.lastDateText && /(วันนั้น|วันที่ว่า|วันเดิม|วันดังกล่าว)/.test(text)) {
                text = text.replace(/(วันนั้น|วันที่ว่า|วันเดิม|วันดังกล่าว)/g, mem.lastDateText);
                used = true;
            }
            if (mem.lastLeaveType && /(อันนั้น|แบบนั้น|ประเภทนั้น)/.test(text)) {
                text = text.replace(/(อันนั้น|แบบนั้น|ประเภทนั้น)/g, mem.lastLeaveType);
                used = true;
            }
            if (!dateMatch) mem.ttl = Math.max(0, mem.ttl - (used ? 0 : 1));
        }
        return text;
    },

    generateSingleReply(rawText, returnMeta = false) {
        const resolvedText = this.resolveCoreference(rawText);
        const senti = XrayML.analyzeSentiment(resolvedText);
        const wrap = (html, intentName = null) => {
            let finalHtml = html;
            if (senti.score <= -2 && XrayNLG._ctx?.lastTopicTag) {
                this.recordEpisodicMood(XrayNLG._ctx.lastTopicTag, senti.score);
            }
            const isTaskIntent = intentName && !/^(psych_|chat_|emotion_|system_check)/.test(intentName);
            if (isTaskIntent && senti.score <= -2 && typeof html === 'string' && html.length > 0) {
                const empPrefix = XrayNLG.pickFresh([
                    'โห เหนื่อยหน่อยนะครับ กอดส่งพลังก่อนนะ 🫂',
                    'รับรู้เลยครับว่าวันนี้ล้ามาก พักหายใจนิดนึงนะครับ 🤍',
                    'สู้ๆ นะครับ เดี๋ยวช่วยเช็กเรื่องวันลาให้เลยนะ 🌿'
                ]);
                finalHtml = `${empPrefix}<!--SPLIT-->${html}`;
            }
            if (intentName === 'greeting') {
                const epi = this.consumeEpisodicGreeting();
                if (epi) finalHtml = `${finalHtml}<!--SPLIT-->${epi}`;
            }
            return returnMeta ? { html: finalHtml, intent: intentName } : finalHtml;
        };
        if (rawText.trim() === '/check') {
            XrayML.train();
            const st = this.getPetState();
            const fuzzyRes = XrayML.fuzzyCorrect('งวงมาก ลยคิว');
            const fuzzyOk = fuzzyRes === 'ง่วงมาก ลบคิว';
            const sentiNeg = XrayML.analyzeSentiment('เหนื่อยมากไม่ไหวแล้ว');
            const sentiPos = XrayML.analyzeSentiment('ไม่เครียดแล้ว สบายใจขึ้นเยอะ');
            const html = `<div class="text-xs space-y-1">
                <div class="font-bold text-indigo-700">🩺 XrayML v2 Health Check</div>
                <div>• หัวข้อทั้งหมด: <b>${XrayML.trainingData.length}</b> | ประโยคเทรน: <b>${XrayML._docs.length}</b></div>
                <div>• Ensemble (BM25+NB): <b>${XrayML._nbStats && XrayML._avgDocLen > 0 ? '✅ พร้อมใช้งาน' : '❌ ผิดพลาด'}</b></div>
                <div>• Fuzzy Matching: <b>${fuzzyOk ? '✅ ผ่าน' : `❌ ไม่ผ่าน (ได้: "${fuzzyRes}")`}</b></div>
                <div>• Sentiment Model: <b>${sentiNeg.level === 'heavy_neg' && sentiPos.score > 0 ? '✅ ผ่าน' : '❌ ไม่ผ่าน'}</b></div>
                <div>• คำที่สอนเพิ่ม (Cloud Sync): <b>${Array.isArray(st.learnedSamples) ? st.learnedSamples.length + '/80 คำ' : '❌ ไม่พบฟิลด์'}</b></div>
            </div>`;
            return wrap(html, 'system_check');
        }
        const lvMatch = rawText.trim().match(/^\/lv\s*(\d+)$/i);
        if (currentUser?.role === 'admin' && lvMatch) {
            const targetLv = Number(lvMatch[1]);
            const expMap = { 1: 0, 2: 100, 3: 300, 4: 700, 5: 1400, 6: 2500, 7: 4000, 8: 5800, 9: 7800, 10: 10000 };
            if (targetLv === 0) {
                this.applyPetStageVisual();
                return wrap('🔄 กลับสู่ร่างจริงเรียบร้อยครับ', 'system_check');
            }
            if (expMap[targetLv] !== undefined) {
                const st = this.getPetState();
                const stage = this.getPetStage(expMap[targetLv]);
                const btn = document.getElementById('xrayMascotBtn');
                if (btn) {
                    btn.classList.remove('xray-stage-1', 'xray-stage-2', 'xray-stage-3', 'xray-stage-4', 'xray-stage-5', 'xray-stage-6', 'xray-stage-7', 'xray-stage-8', 'xray-stage-9', 'xray-stage-10', 'xray-state-sick', 'xray-state-dead');
                    btn.classList.add(`xray-stage-${stage.level}`);
                }
                document.getElementById('xrayStageGear2')?.classList.toggle('hidden', stage.level < 2 || !!st.equipped?.body);
                document.getElementById('xrayStageGear3')?.classList.toggle('hidden', stage.level < 3 || !!st.equipped?.eye);
                document.getElementById('xrayStageGear4')?.classList.toggle('hidden', stage.level < 4 || !!st.equipped?.body);
                document.getElementById('xrayStageGear5')?.classList.toggle('hidden', stage.level < 5 || stage.level >= 8 || !!st.equipped?.head);
                document.getElementById('xrayStageGear6')?.classList.toggle('hidden', stage.level !== 6 || !!st.equipped?.aura);
                document.getElementById('xrayNatural1')?.classList.toggle('hidden', stage.level !== 1);
                document.getElementById('xrayNatural5')?.classList.toggle('hidden', stage.level < 5);

                const gearLayer = document.getElementById('xrayEquippedGear');
                if (gearLayer) {
                    let svgHtml = this.getEvolutionOverlaySvg(stage.level, st.equipped);
                    ['aura', 'body', 'hand', 'eye', 'head'].forEach(slot => {
                        const item = this.getAllShopItems().find(i => i.id === st.equipped?.[slot]);
                        if (item && item.svg) svgHtml += item.svg;
                    });
                    gearLayer.innerHTML = svgHtml;
                }
                return wrap(`✨ พรีวิวร่าง <b>${stage.icon} Lv.${stage.level} ${stage.name}</b> บนตัวน้องแล้ว (พิมพ์ <code>/lv 0</code> เพื่อกลับร่างจริง)`, 'system_check');
            }
        }
        const q = resolvedText.toLowerCase().trim();
        const parsedRange = this.extractDateRange(q);
        const daysMatch = q.match(/(\d+(?:\.\d+)?)\s*วัน/);
        const requestedDays = daysMatch ? Number(daysMatch[1]) : null;

        let intent = null;
        if ((q.includes('จอง') || q.includes('ขอลา')) && !q.includes('ไม่ได้') && !q.includes('ยังไง') && !q.includes('ทำไม') && !q.includes('น่าจอง') && !q.includes('ได้ไหม') && !q.includes('กี่ปี') && !q.includes('ตอนไหน') && !q.includes('ไว้บ้าง')) {
            intent = 'book_leave';
        } else if ((q.includes('ยกเลิก') || q.includes('ลบคิว') || q.includes('ไม่ลาแล้ว')) && !q.includes('ไม่ได้') && !q.includes('ทำไม')) {
            intent = 'cancel_leave';
        } else if ((q.includes('แก้วันลา') || q.includes('แก้คิว') || q.includes('เปลี่ยนเป็นครึ่งวัน') || q.includes('เปลี่ยนเป็นเต็มวัน') || q.includes('สลับเป็น')) && !q.includes('ไม่ได้') && !q.includes('ทำไม')) {
            intent = 'edit_leave';
        } else if ((q.includes('ทำไมจองไม่ได้') || q.includes('ทำไมลบไม่ได้') || q.includes('ทำไมแก้ไม่ได้') || q.includes('ยอดไม่ลด') || q.includes('ไม่หักวันลา') || q.includes('กติกาล็อค 12:00')) && !q.includes('วันอาทิตย์') && !q.includes('สมัคร')) {
            intent = 'diagnose';
        } else {
            const top = XrayML.predictTop(q);
            const first = top[0];
            const second = top[1];

            if (first && first.confidence >= 0.38) {
                if (second && (first.confidence - second.confidence) < 0.06 && first.confidence < 0.65) {
                    const label1 = XrayML.intentLabels[first.intent] || first.intent;
                    const label2 = XrayML.intentLabels[second.intent] || second.intent;
                    const sample1 = XrayML.trainingData.find(g => g.intent === first.intent)?.samples[0] || label1;
                    const sample2 = XrayML.trainingData.find(g => g.intent === second.intent)?.samples[0] || label2;
                    const encQ = encodeURIComponent(rawText.trim());
                    return wrap(`น้อง Xray ไม่แน่ใจว่าคุณหมายถึงเรื่องไหนครับ เลือกให้หน่อยนะ (น้องจะจำไว้รอบหน้าด้วย) 👇
                        <div class="flex flex-col gap-1.5 mt-2">
                            <button type="button" onclick="XrayAssistant.confirmClarification('${first.intent}', '${escapeHTML(sample1)}', '${encQ}', this)" class="text-left px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-bold">1. ${label1}</button>
                            <button type="button" onclick="XrayAssistant.confirmClarification('${second.intent}', '${escapeHTML(sample2)}', '${encQ}', this)" class="text-left px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold">2. ${label2}</button>
                        </div>`, null);
                }
                intent = first.intent;
            } else if (first && first.confidence >= 0.22) {
                const label1 = XrayML.intentLabels[first.intent] || first.intent;
                const sample1 = XrayML.trainingData.find(g => g.intent === first.intent)?.samples[0] || label1;
                const encQ = encodeURIComponent(rawText.trim());
                return wrap(`หมายถึงเรื่อง <strong>"${label1}"</strong> ใช่ไหมครับ?
                    <div class="flex gap-2 mt-2">
                        <button type="button" onclick="XrayAssistant.confirmClarification('${first.intent}', '${escapeHTML(sample1)}', '${encQ}', this)" class="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold">ใช่ ดูเลย (จำคำนี้ไว้ด้วย)</button>
                    </div>`, null);
            } else if (parsedRange) {
                intent = 'date_queue';
            }
        }

        this.memory.lastIntent = intent;

        const resultHtml = (() => {
            switch (intent) {
                case 'greeting':
                    return (q.includes('ขอบคุณ') || q.includes('ขอบใจ') || q.includes('เก่ง'))
                        ? `ยินดีมากครับคุณ ${escapeHTML(currentUser?.name || '')} 😊 มีเรื่องวันลาหรืออยากหาเพื่อนคุย เรียกน้อง Xray ได้ตลอดเลยนะ!`
                        : this.buildGreetingAndToday();
                case 'emotion_tired':
                    this.setConvContext('venting');
                    return this.buildEmpathyReply();
                case 'fun_food': return this.buildFunFoodReply();
                case 'chat_vent': return this.buildChatVent(rawText);
                case 'chat_happy': return this.buildChatHappy();
                case 'chat_sleepy': return this.buildChatSleepy();
                case 'chat_joke': return this.buildChatJoke();
                case 'chat_drink': return this.buildChatDrink();
                case 'chat_about_pet': return this.buildChatAboutPet(rawText);
                case 'chat_fortune': return this.buildChatFortune();
                case 'chat_weather': return this.buildChatWeather(rawText);
                case 'chat_money': return this.buildChatMoney();
                case 'chat_weekend': return this.buildChatWeekend();
                case 'chat_compliment': return this.buildChatCompliment();
                case 'psych_burnout': return this.buildPsychBurnout();
                case 'psych_anxious': return this.buildPsychAnxious();
                case 'psych_self_doubt': return this.buildPsychSelfDoubt();
                case 'psych_breathe': return this.buildPsychBreathe();
                case 'book_leave': return this.prepareBookingAction(q, parsedRange);
                case 'cancel_leave': return this.prepareCancelAction(parsedRange);
                case 'edit_leave': return this.prepareEditAction(q, parsedRange);
                case 'personal_stats': return this.buildPersonalStats(q);
                case 'best_days': return this.buildBestDaysToLeave(q);
                case 'long_weekend': return this.buildLongWeekendFinder();
                case 'advise_type': return this.buildAdviseLeaveType();
                case 'date_queue':
                    return parsedRange
                        ? this.buildDateStatusReport(parsedRange.dates[0], parsedRange.label, false)
                        : this.buildGreetingAndToday();
                case 'my_leaves': return this.buildMyUpcomingLeaves();
                case 'quota': return this.buildQuotaSummary(requestedDays);
                case 'holidays': return this.buildUpcomingHolidays();
                case 'diagnose': return this.buildSmartDiagnosis(q);
                case 'faq_menu': return this.buildFaqMenu();

                case 'rule_annual':
                    return `<strong>🌴 กติกาวันลาพักร้อน (อิงตามระบบจริง)</strong><br>
- คิดเป็นรอบปี <strong>1 พ.ค. – 30 เม.ย.</strong> ครับ<br>
- พอขึ้นรอบใหม่ ยอดจะเริ่มที่ <strong>0 วันเสมอ</strong> แล้วรอ Admin เพิ่มสิทธิ์ให้ตามวันที่มีผล (Effective Date)<br>
- ยอดในการ์ดจะหักออกจริงๆ ก็ต่อเมื่อ Admin กด <strong>อนุมัติแล้ว</strong> เท่านั้นครับ`;

                case 'rule_colors':
                    return `<strong>🎨 ความหมายของสีป้ายแจ้งเตือนและตัวย่อ</strong><br>
- บนปฏิทิน: <strong>D-</strong> = หักวันบวกสะสม, <strong>V-</strong> = หักวันลาพักร้อน<br>
                        🟢 <strong>สีเขียว:</strong> จองผ่านฉลุย โควต้าและยอดวันลาพอ (ป้ายจะปิดเอง)<br>
                        🟡 <strong>สีเหลือง:</strong> จองคิวได้ครับ แต่น้องเตือนไว้ก่อนว่าเกินยอดวันบวก+พักร้อนคงเหลือ หรือพักร้อนรอบนี้ไม่พอ (ต้องกดปุ่มปิดเอง)<br>
                        🔴 <strong>สีแดง:</strong> จองไม่ได้ครับ เช่น เกินโควต้าเดือน/ปี, จองซ้ำวันเดิม, ตรงวันอาทิตย์/วันหยุด หรือเลยเที่ยงแล้ว`;

                case 'rule_account':
                    return `<strong>🔑 เรื่องบัญชี รหัสผ่าน และความปลอดภัย</strong><br>
- <strong>เปลี่ยน Username หรือรหัสผ่าน:</strong> กดปุ่ม <strong>ตั้งค่าการเข้าสู่ระบบ</strong> ด้านบนได้เลย (Username อังกฤษ/ตัวเลขเท่านั้น, รหัสผ่าน 6–8 ตัวอักษร)<br>
- <strong>ลืมรหัสผ่าน:</strong> กด <em>"ลืมการเข้าใช้งาน?"</em> หน้าล็อกอิน แล้วพิมพ์ <strong>ชื่อ-สกุล</strong> เพื่อแจ้ง Admin รีเซ็ตให้<br>
  - <strong>กรอกรหัสผิดครบ 5 ครั้ง:</strong> ระบบจะพักการเข้าสู่ระบบชั่วคราว <strong>3 นาที</strong> และส่งแจ้งเตือนไปหา Admin ครับ<br>
  - <strong>สมัครใหม่:</strong> โควต้าเริ่มต้นจะเป็น 0 ต้องรอ Admin กำหนดโควต้าและกด <strong>Activate</strong> ก่อนถึงจะจองได้ครับ`;

                case 'rule_chat': {
                    const canChat = canAccessGroupChat(currentUser);
                    return `<strong>💬 กติกาห้องแชทกลุ่ม & ประกาศ</strong><br>
- ห้องแชทกลุ่มสงวนสิทธิ์เฉพาะ <strong>นักรังสีการแพทย์ และ Admin</strong> ครับ ${canChat ? '(บัญชีคุณเข้าใช้งานได้)' : '(ตำแหน่งปัจจุบันของคุณจะไม่เห็นปุ่มแชทกลุ่ม)'}<br>
- พิมพ์ได้เฉพาะข้อความตัวอักษรล้วน (ส่งรูปไม่ได้) และข้อความที่เก่าเกิน <strong>15 วัน</strong> ระบบจะลบให้อัตโนมัติครับ`;
                }

                case 'rule_visibility': {
                    const myJob = currentUser?.role === 'admin' ? 'Admin (มองเห็นทุกคนทุกตำแหน่ง)' : (currentUser?.jobTitle || 'ตำแหน่งเดียวกัน');
                    return `<strong>👀 ใครเห็นวันลาของฉันบ้าง?</strong><br>
- ระบบจะแสดงคิวลาบนปฏิทินเฉพาะคนใน <strong>กลุ่มตำแหน่งงานเดียวกัน</strong> ครับ (เพื่อไม่ให้ปฏิทินรกและดูคิวทีมตัวเองง่ายขึ้น)<br>
- ตอนนี้สิทธิ์ของคุณคือ: <strong>${escapeHTML(myJob)}</strong> ส่วน <strong>Admin</strong> จะมองเห็นคิวของทุกคนในระบบครับ`;
                }

                case 'rule_calendar_range': {
                    const maxFwd = Math.min(5, Math.max(1, Number(db.settings.maxAdvanceYears) || 2));
                    const maxBack = currentUser?.role === 'admin' ? 3 : 1;
                    return `<strong>📅 ช่วงเวลาที่เลื่อนดูปฏิทินได้ตอนนี้</strong><br>
- ดูย้อนหลังได้สูงสุด <strong>${maxBack} ปี</strong><br>
- ดูและจองล่วงหน้าได้สูงสุด <strong>${maxFwd} ปี</strong> (ตั้งค่าโดย Admin ซึ่งปรับได้สูงสุด 5 ปีครับ)`;
                }

                case 'rule_duplicate_mix':
                    return `<strong>🔀 จองซ้ำวันเดิม หรือลาผสม 2 ประเภทได้ไหม?</strong><br>
- ระบบ <strong>ห้ามจองซ้ำในวันเดียวกัน</strong> ครับ (1 คน จองได้ 1 รายการต่อวัน คือ 1 วัน หรือ 0.5 วัน)<br>
- ถ้าอยากลาเต็มวันแบบหักผสม (เช่น เช้าพักร้อน บ่ายวันบวกสะสม) ให้จองไป 1 ประเภทก่อน แล้วแจ้ง <strong>Admin</strong> ช่วยปรับโควต้าชดเชยให้แทนนะครับ`;

                case 'rule_history_retention':
                    return `<strong>🗂️ ประวัติการลาและข้อมูลเก็บไว้นานแค่ไหน?</strong><br>
- หน้า <strong>ประวัติการลาของฉัน</strong> จะแสดงย้อนหลัง <strong>3 เดือน</strong> บวกกับรายการที่จองล่วงหน้าทั้งหมดครับ<br>
- ในแท็บประวัติโควต้า (Ledger) วันบวกสะสมที่เก่ากว่า 3 เดือนจะถูกทบเป็น <em>"ยอดยกมา"</em> ส่วนพักร้อนจะแสดงเต็มรอบ 1 พ.ค.–30 เม.ย.<br>
- ข้อมูลใบลาที่เก่าเกิน <strong>3 ปี</strong> ระบบจะรวบยอดหักสะสมเก็บไว้ให้แล้วลบใบลาเก่าออกอัตโนมัติครับ`;

                case 'rule_clock_sync':
                    return `<strong>⏱️ นาฬิกาบนแถบเมนู & ระบบกันปรับเวลาเครื่อง</strong><br>
- เวลาที่แสดงด้านบนซิงก์ตรงกับ <strong>เซิร์ฟเวอร์เวลาประเทศไทย (UTC+7)</strong> ครับ (จุดสีเขียว = ซิงก์ตรงแล้ว)<br>
- ดังนั้นต่อให้เปลี่ยนเวลาในมือถือถอยหลัง ก็ไม่สามารถปลดล็อคเวลาตัดรอบ <strong>12:00 น.</strong> ได้นะครับ หากเลยเที่ยงแล้วต้องแจ้ง Admin ช่วยจัดการให้ครับ`;

                case 'rule_profile_edit':
                    return `<strong>👤 อยากเปลี่ยนชื่อ-สกุล หรือเปลี่ยนตำแหน่งงาน</strong><br>
- ผู้ใช้งานสามารถแก้เองได้เฉพาะ <strong>Username และรหัสผ่าน</strong> ที่ปุ่ม "ตั้งค่าการเข้าสู่ระบบ" ครับ<br>
- หากต้องการเปลี่ยน <strong>ชื่อ-สกุล</strong> หรือย้าย <strong>ตำแหน่งงาน</strong> ให้แจ้ง <strong>Admin</strong> แก้ไขให้ได้เลย (พอ Admin แก้ชื่อ ระบบจะตามไปอัปเดตชื่อในประวัติการลาเก่าให้ด้วยครับ)`;

                case 'rule_deduct_timing':
                    return `<strong>⚖️ จองแล้วระบบหักวันลาตอนไหน? (แยกเป็น 2 ส่วนครับ)</strong><br>
1. <strong>การ์ดวันบวกสะสม & วันลาพักร้อน (ด้านบน):</strong> จะหักยอดออกก็ต่อเมื่อ Admin กด <strong>อนุมัติแล้ว</strong> เท่านั้น<br>
2. <strong>โควต้าสิทธิการลาต่อเดือน และต่อปี (ใต้ชื่อเดือน):</strong> จะนับรวมทันทีที่กดจอง (นับทั้ง <em>อนุมัติแล้ว + รออนุมัติ</em>) เพื่อกันไม่ให้จองเกินเพดานครับ`;

                case 'def_general':
                    return `<strong>📘 วันบวกสะสม (D-) คืออะไร?</strong><br>
- คือ <strong>กระเป๋าวันลาสะสม</strong> ที่ทบยอดต่อเนื่องได้เรื่อยๆ ไม่ถูกตัดทิ้งตอนสิ้นปีครับ<br>
- ยอดจะมาจากสิทธิตั้งต้น + ยอดที่ Admin เพิ่มหรือโอนให้ และจะถูกหักออกจริงเมื่อ Admin กด <strong>อนุมัติแล้ว</strong> เท่านั้น<br>
- บนปฏิทินจะแสดงตัวย่อเป็น <strong>D-1</strong> (เต็มวัน) หรือ <strong>D-0.5</strong> (ครึ่งวัน) ครับ`;

                case 'def_annual':
                    return `<strong>🌴 วันลาพักร้อน (V-) คืออะไร?</strong><br>
- คือ <strong>กระเป๋าวันลาประจำปี</strong> ที่คิดเป็นรอบ <strong>1 พ.ค. – 30 เม.ย.</strong> ของทุกปีครับ<br>
- เมื่อขึ้นรอบใหม่ ยอดจะเริ่มที่ <strong>0 วันเสมอ</strong> แล้วรอ Admin เพิ่มสิทธิ์ให้ตามวันที่มีผล (ไม่ทบยอดข้ามรอบ)<br>
- หักยอดจริงเมื่อ Admin กด <strong>อนุมัติแล้ว</strong> และบนปฏิทินจะแสดงตัวย่อเป็น <strong>V-1</strong> หรือ <strong>V-0.5</strong> ครับ`;

                case 'def_quota_limit':
                    return `<strong>🚧 โควต้าต่อปี และโควต้าต่อเดือน คืออะไร?</strong><br>
- ทั้งคู่คือ <strong>"เพดานจำกัดจำนวนวันลาสูงสุด"</strong> ที่คุณจองได้ในช่วงเวลานั้นๆ (นับรวมทั้งวันบวกสะสม + พักร้อนเข้าด้วยกัน)<br>
- <strong>โควต้าต่อเดือน:</strong> จำกัดไม่ให้ลาเกินกี่วันในเดือนนั้น (หากไม่ได้ตั้งค่าไว้ ระบบจะแสดงว่า <em>ไม่จำกัด</em>)<br>
- <strong>โควต้าต่อปี:</strong> จำกัดจำนวนวันลารวมสูงสุดตลอดปี พ.ศ. นั้นๆ<br>
- <strong>ข้อสำคัญ:</strong> ระบบจะนับรวมทันทีที่กดจอง (ทั้ง <em>อนุมัติแล้ว + รออนุมัติ</em>) ถ้าเต็มเพดานแล้วจะไม่สามารถกดจองเพิ่มได้ครับ`;

                case 'rule_queue_order':
                    return `<strong>🔢 กติกาลำดับคิว (1, 2, 3) & แก้ไขแล้วคิวหลุดไหม?</strong><br>
- ระบบเรียงลำดับคิวตาม <strong>เวลาที่กดจองก่อน-หลัง</strong> ครับ แต่สิทธิ์การอนุมัติขั้นสุดท้ายขึ้นอยู่กับหัวหน้างาน/Admin<br>
- <strong>กด "แก้ไข" (เช่น เปลี่ยนเป็นครึ่งวัน หรือสลับประเภท):</strong> ลำดับคิวจะ<strong>ยังคงเดิมไม่หลุดครับ</strong> เพราะระบบเก็บเวลาจองเดิมไว้ให้<br>
- <strong>กด "ลบแล้วจองใหม่":</strong> อันนี้คิวจะหลุดไปต่อท้ายสุดทันทีครับ แนะนำให้ใช้ปุ่ม <em>แก้ไข</em> แทนนะ!`;

                case 'rule_negative_balance':
                    return `<strong>🔴 ทำไมยอดวันลาติดลบ (ตัวเลขสีแดง) ได้?</strong><br>
- เพราะระบบอนุญาตให้จองล่วงหน้าได้ (โดยขึ้นป้ายสีเหลืองเตือนก่อน) ตราบใดที่ยังไม่เกิน <strong>โควต้าต่อเดือน/ต่อปี</strong> ครับ<br>
- เมื่อรายการถูกอนุมัติเกินยอดที่มีอยู่ ยอดคงเหลือจะแสดงเป็นตัวเลขติดลบสีแดง<br>
- <strong>วิธีจัดการ:</strong> สามารถรอรับยอดวันบวกสะสมเพิ่มในอนาคตเพื่อหักกลบ หรือแจ้ง Admin ช่วยสลับประเภท/ปรับรายการให้ได้ครับ`;

                case 'rule_ledger_transfer':
                    return `<strong>🔍 สงสัยยอดวันลาไม่ตรง & กติกาการโอนสิทธิ์</strong><br>
- คุณสามารถเช็กประวัติการเพิ่ม-หัก-โอนสิทธิ์ พร้อมหมายเหตุ (Memo) จาก Admin ได้เองที่หน้า <strong>ประวัติความเคลื่อนไหวโควต้า</strong> ครับ<br>
- <strong>การโอนสิทธิ์ให้เพื่อน:</strong> ต้องแจ้ง Admin เป็นคนทำรายการให้ และระบบ <strong>ห้ามโอนโควต้ารายปี/รายเดือนข้ามกลุ่มตำแหน่งงาน</strong> ครับ
                        <div class="mt-2"><button type="button" onclick="XrayAssistant.openLedgerFromXray()" class="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs transition shadow-sm">📊 เปิดดูประวัติโควต้าของฉัน →</button></div>`;

                case 'rule_install_app':
                    return `<strong>📱 วิธีติดตั้งเป็นแอป (เพื่อเปิดใช้งานระบบจดจำอุปกรณ์)</strong><br>
- <strong>iPhone / iPad (Safari):</strong> กดปุ่ม <strong>แชร์ (สี่เหลี่ยมมีลูกศรชี้ขึ้น)</strong> → เลือก <strong>"เพิ่มไปยังหน้าจอโฮม"</strong><br>
- <strong>Android (Chrome):</strong> กด <strong>จุด 3 จุด</strong> มุมขวาบน → เลือก <strong>"เพิ่มลงในหน้าจอหลัก"</strong> → เลือก <strong>"ติดตั้ง (Install)"</strong> <em>(ห้ามเลือก "สร้างทางลัด" เพราะระบบจะไม่จดจำเครื่อง)</em><br>
- <strong>Windows (Chrome / Edge):</strong> กดไอคอน <strong>ติดตั้งแอป</strong> ที่มุมขวาแถบ URL <em>(หรือ จุด 3 จุด → บันทึกและแชร์ → ติดตั้งหน้านี้เป็นแอป)</em><br>
- เปิดจากไอคอนแอปครั้งแรก ยืนยันรหัส 4 หลักแค่ครั้งเดียวจบครับ!`;

                case 'rule_system_status':
                    return `<strong>🛠️ ทำไมหน้าจอขึ้นปิดปรับปรุง / ให้อัปเดต / บันทึกไม่เข้า?</strong><br>
- <strong>ปิดปรับปรุงชั่วคราว:</strong> Admin กำลังปรับฐานข้อมูลอยู่ครับ รอสักครู่แล้วค่อยเข้าใหม่นะ<br>
- <strong>พบเวอร์ชันใหม่ (Force Update):</strong> ให้กดปุ่มสีน้ำเงิน <em>"อัปเดตและรีเฟรช"</em> เพื่อล้างแคชเก่าในมือถือ ให้กติกาตรงกันทุกเครื่อง<br>
- <strong>แถบสีแดงด้านบน / หมดเวลาเชื่อมต่อ:</strong> แปลว่าเน็ตมือถือหลุดหรือช้าเกิน 12 วินาที ระบบจะยกเลิกการบันทึกอัตโนมัติเพื่อกันข้อมูลเบิ้ลครับ`;

                case 'rule_contact_admin': {
                    const chatBtn = canAccessGroupChat(currentUser)
                        ? `<div class="mt-2"><button type="button" onclick="XrayAssistant.toggle(); openUserMessageModal();" class="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-bold text-xs transition shadow-sm">💬 เปิดห้องแชทกลุ่มแจ้ง Admin →</button></div>`
                        : '';
                    return `<strong>📨 วิธีแจ้ง Admin ให้ช่วยจัดการ (จะได้เสร็จไวในรอบเดียว)</strong><br>
                        เวลาติดล็อค 12:00 น., อยากแก้รายการที่อนุมัติแล้ว หรือลาผสมเช้า-บ่าย แนะนำให้ส่งข้อมูลให้ครบ 3 อย่างนี้ครับ:<br>
1. <strong>วันที่ต้องการแก้ไข</strong><br>
2. <strong>ประเภทการลาและจำนวนวัน</strong> (เช่น หักวันบวก 0.5 วัน)<br>
3. <strong>สิ่งที่ต้องการให้ทำ</strong> (เพิ่ม / แก้ไข / ลบ / โอนสิทธิ์)${chatBtn}`;
                }

                case 'rule_effective_date':
                    return `<strong>📆 วันที่มีผล (Effective Date) คืออะไร?</strong><br>
- เวลา Admin เพิ่มสิทธิ์วันลาพักร้อนหรือวันบวกสะสมให้ <strong>ล่วงหน้า</strong> ระบบจะยึดตาม <strong>วันที่มีผล</strong> ที่ระบุไว้ครับ<br>
- หากวันนี้ยังไม่ถึงวันที่มีผล ยอดในการ์ดด้านบนจะ <strong>ยังไม่บวกเพิ่มให้</strong> จนกว่าจะถึงวันนั้น (สามารถเข้าไปเช็กรายการที่รอกำหนดผลได้ที่หน้า <em>ประวัติโควต้า</em> ครับ)`;

                case 'rule_new_account_zero':
                    return `<strong>🆕 สมัครสมาชิกใหม่แล้วทำไมโควต้าเป็น 0 และจองไม่ได้?</strong><br>
- เพื่อความปลอดภัย บัญชีที่สมัครใหม่ทุกคนจะมีสถานะ <strong>รอเปิดใช้งาน (Pending Activation)</strong> และมีโควต้าเริ่มต้นเป็น 0 วันครับ<br>
- กรุณาแจ้ง <strong>Admin</strong> ให้ตรวจสอบชื่อ-ตำแหน่งงาน กำหนดโควต้าตั้งต้น และกดปุ่ม <strong>Activate</strong> ให้ก่อน จึงจะเริ่มจองวันลาได้ครับ`;

                case 'rule_xray_guide':
                    return `<strong>🐱 น้อง Xray ทำอะไรได้บ้าง? (สั่งผ่านแชทได้เลย)</strong><br>
- <strong>เปิดหน้าจอง/แก้ไข/ยกเลิก:</strong> พิมพ์ <em>"จองวันลาพรุ่งนี้"</em>, <em>"แก้วันลาวันที่ 15"</em> หรือ <em>"ยกเลิกวันลาวันที่ 20"</em> น้องจะช่วยเช็กเงื่อนไขแล้วเปิดหน้าปฏิทินวันนั้นให้กดทำรายการเองทันที<br>
- <strong>ช่วยวางแผน:</strong> พิมพ์ <em>"วันน่าจองลา"</em>, <em>"หาวันหยุดยาว"</em> หรือ <em>"ใช้พักร้อนหรือวันบวกดี"</em><br>
- <strong>เช็กข้อมูลส่วนตัว:</strong> พิมพ์ <em>"เช็กยอดวันลา"</em>, <em>"ปีนี้ฉันลากี่วันแล้ว"</em> หรือ <em>"เดือนหน้าจองวันไหนไว้บ้าง"</em>`;

                case 'rule_sunday_holiday':
                    return `<strong>🚫 กติกาวันอาทิตย์และวันหยุดนักขัตฤกษ์</strong><br>
- ระบบจะ <strong>ปิดรับจองอัตโนมัติ</strong> ในทุกวันอาทิตย์และวันหยุดนักขัตฤกษ์ที่บันทึกไว้ในระบบ (ยกเว้นสิทธิ์ <strong>Admin</strong> ที่สามารถจัดการให้เป็นกรณีพิเศษได้)<br>
- หากสั่งจองหลายวันติดกันผ่านน้อง Xray น้องจะคัดวันอาทิตย์และวันหยุดออกให้โดยอัตโนมัติครับ<br>
- กรณีมีวันหยุดพิเศษเพิ่มเติมจากประกาศทางการ ต้องรอ Admin เพิ่มลงในปฏิทินวันหยุดของระบบก่อนนะครับ`;

                case 'rule_xray_alerts':
                    return `<strong>🔔 จุดสีแดงและป้ายคำพูดบนตัวน้อง Xray เตือนอะไรบ้าง?</strong><br>
- <strong>เตือนเชิงรุกส่วนตัว:</strong> เตือนก่อนล็อค 12:00 น. (ถ้าวันนี้มีคิวรออนุมัติ), เตือนคิวลาพรุ่งนี้ (อนุมัติแล้ว) และเตือนพักร้อนใกล้หมดรอบ 30 เม.ย. (60 วันสุดท้าย)<br>
- <strong>เตือนระบบ:</strong> แจ้งเมื่อมีอัปเดตเวอร์ชันใหม่, ประกาศใหม่จากระบบ และข้อความใหม่ในห้องแชทกลุ่ม<br>
- <strong>วิธีจัดการ:</strong> กดปุ่ม <strong>✕</strong> ที่มุมป้ายเพื่อซ่อนทั้งป้ายและจุดสีแดงชั่วคราวได้ (จะกลับมาเตือนใหม่เฉพาะเมื่อมีเรื่องใหม่เข้ามา) และสามารถแตะค้างเพื่อลากย้ายตำแหน่งน้องบนหน้าจอได้ครับ`;

                case 'admin_backup_reset':
                    if (currentUser?.role !== 'admin') {
                        return `🔒 หัวข้อนี้เป็นส่วนตั้งค่าเฉพาะ <strong>ผู้ดูแลระบบ (Admin)</strong> ครับ`;
                    }
                    return `<strong>💾 [Admin] ระบบ Backup / Import (JSON) และ Factory Reset</strong><br>
- <strong>Backup ข้อมูล:</strong> ส่งออกฐานข้อมูลทั้งหมด (ผู้ใช้, วันลา, โควต้า, วันหยุด, ตั้งค่า) เป็นไฟล์ <code>.json</code> เพื่อเก็บสำรองไว้ในเครื่อง<br>
- <strong>Import ข้อมูล:</strong> นำเข้าไฟล์ <code>.json</code> กลับเข้าระบบเพื่อกู้คืนข้อมูล<br>
- <strong>Factory Reset:</strong> ล้างข้อมูลใน Firestore ทั้งหมดกลับสู่ค่าเริ่มต้น (ควร Backup ก่อนทำทุกครั้งครับ)`;

                case 'admin_logs':
                    if (currentUser?.role !== 'admin') {
                        return `🔒 หน้า System Logs สงวนสิทธิ์เฉพาะ <strong>ผู้ดูแลระบบ (Admin)</strong> ครับ`;
                    }
                    return `<strong>📜 [Admin] ระบบเก็บประวัติกิจกรรม (System Logs)</strong><br>
- ระบบบันทึกความเคลื่อนไหวสำคัญ (จอง/แก้/ลบ/อนุมัติ/โอนโควต้า/แจ้งเตือนรหัสผิด) โดยเก็บสูงสุด <strong>200 รายการล่าสุด</strong> และลบรายการที่เก่าเกิน <strong>30 วัน</strong> อัตโนมัติครับ`;

                case 'admin_manage_users':
                    if (currentUser?.role !== 'admin') {
                        return `🔒 การจัดการผู้ใช้และอนุมัติคิวสงวนสิทธิ์เฉพาะ <strong>ผู้ดูแลระบบ (Admin)</strong> ครับ`;
                    }
                    return `<strong>🛡️ [Admin] คู่มือจัดการผู้ใช้และคิวลา</strong><br>
- <strong>Activate บัญชีใหม่:</strong> เข้าแผงควบคุม Admin → แท็บจัดการผู้ใช้ → กำหนดโควต้าตั้งต้นแล้วกดเปิดใช้งาน<br>
- <strong>อนุมัติ/ปฏิเสธคิว:</strong> กดที่วันที่บนปฏิทิน หรือจัดการผ่านแท็บรออนุมัติ (สิทธิ์ Admin จอง/แก้/ลบได้แม้เลย 12:00 น.)<br>
- <strong>เพิ่มโควต้าล่วงหน้า:</strong> ระบุ <em>วันที่มีผล (Effective Date)</em> เพื่อให้ยอดแสดงตามรอบที่กำหนดครับ`;

                default: {
                    const ctxReply = this.buildContextualFollowUp(rawText);
                    if (ctxReply) return ctxReply;
                    return `น้อง Xray ยังไม่แน่ใจคำถามนี้ครับ 😅 แต่ช่วยเรื่องเหล่านี้ได้ทันทีเลย ลองกดดูนะครับ:
                        <div class="flex flex-wrap gap-1.5 mt-2">
                            <button type="button" onclick="XrayAssistant.ask('รวมคำถามที่พบบ่อย')" class="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-bold">📚 รวมคำถาม (FAQ)</button>
                            <button type="button" onclick="XrayAssistant.ask('วันน่าจองลา')" class="px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200 text-[11px] font-bold">✨ วันน่าจองลา</button>
                            <button type="button" onclick="XrayAssistant.ask('หาวันหยุดยาว')" class="px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200 text-[11px] font-bold">🌴 หาวันหยุดยาว</button>
                            <button type="button" onclick="XrayAssistant.ask('ใช้พักร้อนหรือวันบวกดี')" class="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold">🤔 พักร้อนหรือวันบวกดี</button>
                        </div>`;
                }
            }
        })();

        const isFaqIntent = intent && (intent.startsWith('rule_') || intent.startsWith('def_') || intent.startsWith('admin_'));
        const finalHtml = isFaqIntent
            ? `${resultHtml}<div class="mt-2.5 pt-2 border-t border-slate-100"><button type="button" onclick="XrayAssistant.ask('รวมคำถามที่พบบ่อย')" class="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-800 transition">← กลับไปเมนูรวมคำถาม (FAQ)</button></div>`
            : resultHtml;

        return wrap(finalHtml, intent);
    }
};

if (typeof currentUser !== 'undefined' && currentUser) {
    window.XrayAssistant.show();
}