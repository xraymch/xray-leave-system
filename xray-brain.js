// ==================== XRAY-BRAIN.JS v2.0 (DEEP LOCAL COGNITIVE ENGINE) ==================== //
(function () {
    'use strict';

    const POLICIES = [
        'LISTEN_ONLY',      // 0: รับฟังเงียบๆ ไม่ยัดเยียดปุ่ม
        'EMPATHY_DEEP',     // 1: สะท้อนอารมณ์เชิงลึก + ถามปลายเปิด
        'OFFER_COPING',     // 2: ชวนพักหายใจ/คลายกล้ามเนื้อ 30 วิ
        'SUGGEST_LEAVE',    // 3: ชวนเช็กวันน่าจองพักผ่อน
        'PLAYFUL_BANTER',   // 4: โหมดเพื่อนคุยเล่น / สายฮา
        'GROUNDING_COACH'   // 5: โหมดจัดระเบียบความคิดตอนเคสแน่น/เครื่องรวน/กังวล
    ];

    const POLICY_LABELS = {
        LISTEN_ONLY: 'รับฟังเงียบๆ (ไม่ยัดเยียดปุ่ม)',
        EMPATHY_DEEP: 'สะท้อนอารมณ์เชิงลึก',
        OFFER_COPING: 'ชวนพักหายใจ 30 วิ',
        SUGGEST_LEAVE: 'ชวนเช็กวันน่าจองลา',
        PLAYFUL_BANTER: 'เพื่อนคุยเล่น / สายฮา',
        GROUNDING_COACH: 'โค้ชจัดระเบียบความคิด'
    };

    const PERSONALITIES = {
        warm:    { label: 'อ่อนโยน',       suffix: 'นะครับ 🤍',    tone: 'soft',  minLv: 1 },
        funny:   { label: 'สายฮา',         suffix: 'ค้าบผม 😄',    tone: 'fun',   minLv: 1 },
        calm:    { label: 'สุขุม',          suffix: 'ครับ 🌿',      tone: 'zen',   minLv: 1 },
        clingy:  { label: 'ขี้อ้อน',        suffix: 'น้าา 🥺💖',    tone: 'cute',  minLv: 1 },
        wise:    { label: '✨ ปราชญ์รังสี', suffix: 'นะครับท่าน 🌌', tone: 'wise',  minLv: 7 },
        royal:   { label: '👑 จักรพรรดิ',  suffix: 'พ่ะย่ะค่ะ 👑',  tone: 'royal', minLv: 10 }
    };

    function getPetLevel() {
        if (!window.XrayAssistant || typeof XrayAssistant.getPetStage !== 'function') return 1;
        return XrayAssistant.getPetStage().level || 1;
    }

    function getBrainTier() {
        const lv = getPetLevel();
        if (lv >= 10) return { tier: 4, name: 'สมองจักรพรรดิ (MAX)', maxMem: 120, maxReplies: 7, lr: 0.11 };
        if (lv >= 7)  return { tier: 3, name: 'สมองควอนตัม',        maxMem: 90,  maxReplies: 5, lr: 0.10 };
        if (lv >= 4)  return { tier: 2, name: 'สมองผู้เชี่ยวชาญ',    maxMem: 75,  maxReplies: 5, lr: 0.095 };
        return               { tier: 1, name: 'สมองมาตรฐาน',        maxMem: 60,  maxReplies: 5, lr: 0.09 };
    }

    // --- 1. DEEP NEURAL NETWORK (12 -> 16 -> 12 -> 6) WITH MOMENTUM SGD --- //
    const XrayDNN = {
        dims: [12, 16, 12, 6],
        W: [], b: [], vW: [], vb: [],
        trainCount: 0,
        lastDecision: null,

        _seededRand(seed) {
            let s = seed % 2147483647;
            if (s <= 0) s += 2147483646;
            return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
        },

        initDefaultWeights() {
            const rand = this._seededRand(20261130);
            this.W = []; this.b = []; this.vW = []; this.vb = [];
            for (let l = 0; l < this.dims.length - 1; l++) {
                const fanIn = this.dims[l], fanOut = this.dims[l + 1];
                const scale = Math.sqrt(2 / fanIn) * 0.45;
                const wMat = Array.from({ length: fanIn }, () =>
                    Array.from({ length: fanOut }, () => (rand() * 2 - 1) * scale)
                );
                const bVec = new Array(fanOut).fill(0);
                this.W.push(wMat);
                this.b.push(bVec);
                this.vW.push(Array.from({ length: fanIn }, () => new Array(fanOut).fill(0)));
                this.vb.push(new Array(fanOut).fill(0));
            }
            this.trainCount = 0;

            // Pre-train เบาๆ 18 รอบด้วยชุดสถานการณ์จริงของแผนกรังสี (Warm Start)
            const priors = [
                // [senti, len, streak, leave, night, pref, isQ, playful, body, social, work, depth] -> targetPolicy
                [[-0.8, 0.9, 0.8, 0, 1, 0, 0, 0, 0, 1, 0, 0.7], 0], // บ่นยาว+ดิ่ง+เวรดึก+คนไข้ -> LISTEN_ONLY
                [[-0.9, 0.7, 1.0, 0, 0, 0, 0, 0, 0, 1, 1, 0.9], 0], // บ่นติดกันหนัก -> LISTEN_ONLY
                [[-0.5, 0.5, 0.2, 0, 0, 0, 0, 0, 0, 1, 0, 0.3], 1], // หน่วงระดับกลาง -> EMPATHY_DEEP
                [[-0.4, 0.6, 0.3, 0, 1, 0, 1, 0, 0, 1, 0, 0.4], 1], // ระบาย+มีคำถาม -> EMPATHY_DEEP
                [[-0.6, 0.3, 0.3, 0, 0, 0, 0, 0, 1, 0, 0, 0.2], 2], // ปวดเมื่อย/เครียด -> OFFER_COPING
                [[-0.7, 0.4, 0.4, 0, 1, 0, 0, 0, 1, 0, 1, 0.3], 2], // ล้ากาย+เวรดึก -> OFFER_COPING
                [[-0.5, 0.3, 0.2, 1, 0, 1, 0, 0, 0, 0, 0, 0.2], 3], // พูดเรื่องหยุด/พัก -> SUGGEST_LEAVE
                [[-0.3, 0.2, 0.0, 1, 0, 1, 1, 0, 0, 0, 0, 0.1], 3], // ถามเรื่องลา -> SUGGEST_LEAVE
                [[ 0.6, 0.3, 0.0, 0, 0, 0, 0, 1, 0, 0, 0, 0.2], 4], // อารมณ์ดี+ขี้เล่น -> PLAYFUL_BANTER
                [[ 0.1, 0.2, 0.0, 0, 0, 0, 0, 1, 0, 0, 0, 0.1], 4], // พิมพ์ 555/เล่นมุก -> PLAYFUL_BANTER
                [[-0.5, 0.4, 0.2, 0, 0, 0, 1, 0, 0, 0, 1, 0.3], 5], // เครื่องรวน/เคสแน่น -> GROUNDING_COACH
                [[-0.6, 0.5, 0.3, 0, 0, 0, 0, 0, 0, 0, 1, 0.2], 5]  // งานล้นมือ -> GROUNDING_COACH
            ];
            for (let epoch = 0; epoch < 18; epoch++) {
                priors.forEach(([feat, target]) => this.train(feat, target, 0.07, false));
            }
            this.trainCount = 0;
        },

        loadFromPet() {
            if (!window.XrayAssistant) { this.initDefaultWeights(); return; }
            const st = XrayAssistant.getPetState();
            const saved = st.dnnV2;
            if (saved && Array.isArray(saved.W) && saved.W.length === 3 && saved.W[0].length === this.dims[0]) {
                this.W = saved.W;
                this.b = saved.b;
                this.vW = this.W.map(m => m.map(r => r.map(() => 0)));
                this.vb = this.b.map(v => v.map(() => 0));
                this.trainCount = Number(saved.trainCount || 0);
            } else {
                this.initDefaultWeights();
            }
        },

        saveToPet() {
            if (!window.XrayAssistant) return;
            const st = XrayAssistant.getPetState();
            const round3 = arr => arr.map(v => Array.isArray(v) ? round3(v) : Math.round(v * 1000) / 1000);
            st.dnnV2 = { W: round3(this.W), b: round3(this.b), trainCount: this.trainCount };
            XrayAssistant.savePetState(st);
        },

        extractFeatures(rawText, senti) {
            const text = String(rawText || '').trim();
            const q = text.toLowerCase();
            const streak = (typeof XrayNLG !== 'undefined' && XrayNLG._ctx) ? (XrayNLG._ctx.negStreak || 0) : 0;
            const turns = (typeof XrayNLG !== 'undefined' && XrayNLG._ctx) ? (XrayNLG._ctx.turnCount || 0) : 0;
            const period = (typeof XrayNLG !== 'undefined') ? XrayNLG.getTimeMood().period : 'afternoon';
            const pref = window.XrayAssistant ? XrayAssistant.getPetState().preferredCoping : 'breathe';

            return [
                Math.max(-1, Math.min(1, (senti?.score || 0) / 5)),                          // f0: sentiment
                Math.min(1, text.length / 90),                                               // f1: msg length
                Math.min(1, streak / 4),                                                     // f2: neg streak
                /(ลา|หยุด|พักร้อน|วันบวก|เที่ยว|พักยาว)/.test(q) ? 1 : 0,                  // f3: leave hint
                (period === 'evening' || period === 'night') ? 1 : 0,                        // f4: late/night
                pref === 'leave' ? 1 : 0,                                                    // f5: coping pref
                /(\?|ไหม|มั้ย|ยังไง|ทำไม|อะไร|เหรอ)/.test(q) ? 1 : 0,                       // f6: question
                /(555+|ฮ่าๆ|อิอิ|ขำ|เย้|ชิล|งุ้ย)/.test(q) ? 1 : 0,                          // f7: playful
                /(ปวด|ง่วง|เมื่อย|เพลีย|หิว|ไมเกรน|ล้า|ตาจะปิด)/.test(q) ? 1 : 0,             // f8: somatic/body
                /(คนไข้|ญาติ|เพื่อน|หัวหน้า|โดนดุ|เหวี่ยง|วีน|ทะเลาะ|น้อยใจ)/.test(q) ? 1 : 0,// f9: social
                /(เคส|ct|mri|ultrasound|เครื่อง|ค้าง|ระบบ|เวร|pacs|his|งานล้น)/.test(q) ? 1 : 0, // f10: work/tech
                Math.min(1, turns / 6)                                                       // f11: conv depth
            ];
        },

        forward(features) {
            if (this.W.length === 0) this.loadFromPet();
            const acts = [features];
            let cur = features;
            for (let l = 0; l < this.W.length; l++) {
                const fanOut = this.b[l].length;
                const next = new Array(fanOut).fill(0);
                for (let j = 0; j < fanOut; j++) {
                    let sum = this.b[l][j];
                    for (let i = 0; i < cur.length; i++) sum += cur[i] * this.W[l][i][j];
                    next[j] = (l < this.W.length - 1) ? (sum > 0 ? sum : 0.05 * sum) : sum;
                }
                acts.push(next);
                cur = next;
            }
            const maxL = Math.max(...cur);
            const exps = cur.map(v => Math.exp(v - maxL));
            const sumE = exps.reduce((a, b) => a + b, 0) || 1;
            return { acts, probs: exps.map(v => v / sumE) };
        },

        predict(rawText, senti) {
            const features = this.extractFeatures(rawText, senti);
            const { probs } = this.forward(features);
            let bestIdx = 0;
            for (let k = 1; k < probs.length; k++) if (probs[k] > probs[bestIdx]) bestIdx = k;
            return { policy: POLICIES[bestIdx], policyIdx: bestIdx, probs, features };
        },

        train(features, targetIdx, lr = 0.06, persist = true) {
            if (this.W.length === 0) this.loadFromPet();
            const momentum = 0.8, l2 = 0.0005;
            const { acts, probs } = this.forward(features);
            let delta = probs.map((p, k) => p - (k === targetIdx ? 1 : 0));

            for (let l = this.W.length - 1; l >= 0; l--) {
                const prevAct = acts[l];
                const nextDelta = new Array(prevAct.length).fill(0);

                for (let i = 0; i < prevAct.length; i++) {
                    let sum = 0;
                    for (let j = 0; j < delta.length; j++) {
                        sum += delta[j] * this.W[l][i][j];
                        const grad = delta[j] * prevAct[i] + l2 * this.W[l][i][j];
                        this.vW[l][i][j] = momentum * this.vW[l][i][j] - lr * grad;
                        this.W[l][i][j] += this.vW[l][i][j];
                    }
                    nextDelta[i] = sum * (prevAct[i] > 0 ? 1 : 0.05);
                }
                for (let j = 0; j < delta.length; j++) {
                    this.vb[l][j] = momentum * this.vb[l][j] - lr * delta[j];
                    this.b[l][j] += this.vb[l][j];
                }
                delta = nextDelta;
            }
            if (persist) {
                this.trainCount += 1;
                this.saveToPet();
            }
        },

        recordFeedback(targetIdx) {
            if (!this.lastDecision) return;
            const lr = getBrainTier().lr;
            this.train(this.lastDecision.features, targetIdx, lr, true);
            this.lastDecision = null;
        },

        reset() {
            this.initDefaultWeights();
            this.saveToPet();
        }
    };

    // --- 2. SEMANTIC FUZZY MEMORY (TRIGRAM COSINE + MULTI-REPLY) --- //
    const XrayMemory = {
        getMaxItems() { return getBrainTier().maxMem; },
        getMaxReplies() { return getBrainTier().maxReplies; },

        _trigrams(str) {
            const s = String(str || '').toLowerCase().replace(/[^ก-๙a-z0-9]/g, '');
            const map = {};
            if (s.length < 3) { if (s) map[s] = 1; return map; }
            for (let i = 0; i <= s.length - 3; i++) {
                const g = s.slice(i, i + 3);
                map[g] = (map[g] || 0) + 1;
            }
            return map;
        },

        _cosine(a, b) {
            let dot = 0, nA = 0, nB = 0;
            for (const k in a) { nA += a[k] * a[k]; if (b[k]) dot += a[k] * b[k]; }
            for (const k in b) nB += b[k] * b[k];
            return (nA && nB) ? dot / (Math.sqrt(nA) * Math.sqrt(nB)) : 0;
        },

        getList() {
            if (!window.XrayAssistant) return [];
            const st = XrayAssistant.getPetState();
            return Array.isArray(st.customMemory) ? st.customMemory : [];
        },

        saveList(list) {
            if (!window.XrayAssistant) return;
            const st = XrayAssistant.getPetState();
            st.customMemory = list.slice(-this.getMaxItems());
            XrayAssistant.savePetState(st);
        },

        teach(trigger, reply) {
            const t = String(trigger || '').trim();
            const r = String(reply || '').trim();
            if (t.length < 2 || r.length < 1) return false;
            const list = this.getList();
            const existing = list.find(item => item.t.toLowerCase() === t.toLowerCase());
            if (existing) {
                const replies = Array.isArray(existing.rs) ? existing.rs : [existing.r];
                if (!replies.includes(r)) replies.push(r);
                existing.rs = replies.slice(-this.getMaxReplies());
                delete existing.r;
            } else {
                list.push({ t, rs: [r] });
            }
            this.saveList(list);
            return true;
        },

        removeAt(idx) {
            const list = this.getList();
            if (idx < 0 || idx >= list.length) return false;
            list.splice(idx, 1);
            this.saveList(list);
            return true;
        },

        match(rawText) {
            const q = String(rawText || '').toLowerCase().trim();
            if (!q) return null;
            const list = this.getList();
            if (list.length === 0) return null;

            const qTri = this._trigrams(q);
            let bestScore = 0, bestItem = null;

            for (const item of list) {
                const key = item.t.toLowerCase();
                if (q === key || (key.length >= 3 && q.includes(key))) {
                    bestScore = 1.0; bestItem = item; break;
                }
                const sim = this._cosine(qTri, this._trigrams(key));
                if (sim > bestScore) { bestScore = sim; bestItem = item; }
            }

            if (bestItem && bestScore >= 0.45) {
                const pool = Array.isArray(bestItem.rs) ? bestItem.rs : [bestItem.r];
                return XrayNLG.pickFresh(pool);
            }
            return null;
        }
    };

    // --- 3. EPISODIC HABIT TRACKER & PERSONALITY --- //
    const XrayProfile = {
        getPersonality() {
            const key = window.XrayAssistant ? (XrayAssistant.getPetState().personality || 'warm') : 'warm';
            return PERSONALITIES[key] || PERSONALITIES.warm;
        },
        setPersonality(key) {
            const pers = PERSONALITIES[key];
            if (!pers || !window.XrayAssistant) return false;
            const lv = getPetLevel();
            if (pers.minLv && lv < pers.minLv) {
                showToast(`🔒 นิสัย "${pers.label}" จะปลดล็อกเมื่อน้องถึง Lv.${pers.minLv} ครับ (ตอนนี้ Lv.${lv})`, 'warning');
                return false;
            }
            const st = XrayAssistant.getPetState();
            st.personality = key;
            XrayAssistant.savePetState(st);
            return true;
        },
        trackStress(features) {
            if (!window.XrayAssistant) return '';
            const st = XrayAssistant.getPetState();
            if (!st.stressStats) st.stressStats = { body: 0, social: 0, work: 0, night: 0 };
            let triggered = null;
            if (features[8]) { st.stressStats.body++; triggered = 'body'; }
            if (features[9]) { st.stressStats.social++; triggered = 'social'; }
            if (features[10]) { st.stressStats.work++; triggered = 'work'; }
            if (features[4] && features[0] < -0.3) { st.stressStats.night++; }
            if (triggered) XrayAssistant.savePetState(st);

            // ถ้าเจอเรื่องเดิมสะสม >= 3 ครั้ง แทรกความห่วงใยเฉพาะตัว
            if (triggered === 'body' && st.stressStats.body % 3 === 0) return 'ช่วงนี้เห็นบ่นเรื่องล้า/ปวดเมื่อยบ่อยมากเลย อย่าลืมยืดเส้นยืดสายด้วยนะครับ 🦴';
            if (triggered === 'social' && st.stressStats.social % 3 === 0) return 'ช่วงนี้เจอเรื่องคนรอบข้าง/คนไข้บ่อยจัง เก่งมากที่ประคองใจมาได้ขนาดนี้ 🫂';
            if (triggered === 'work' && st.stressStats.work % 3 === 0) return 'ช่วงนี้เคสกับระบบงานหนักติดๆ กันเลย หาจังหวะพักสายตาบ้างนะครับ 🩺';
            return '';
        }
    };

    // --- 3.5 WORLD-BRAIN BRIDGE (เชื่อมอาชีพ & กระเป๋าจาก XrayWorld เข้าสมอง) --- //
    const XrayWorldBridge = {
        PROF_FLAVOR: {
            barista:    { name: 'บาริสต้าเวรเช้า', icon: '☕', comfort: 'เดี๋ยวชงลาเต้อุ่นๆ หอมๆ เสิร์ฟให้พักใจสักแก้วนะ', play: 'วันนี้รับเอสเปรสโซ่หรือชานมไข่มุกดีครับ' },
            pharmacist: { name: 'เภสัชกรแผนก',    icon: '💊', comfort: 'เดี๋ยวปรุงยาหม่องสมุนไพรกับวิตามินฮีลใจไว้ให้ดูแลตัวเองนะ', play: 'วันนี้สุขภาพใจเต็มร้อยหรือยังครับ เดี๋ยวจัดวิตามินให้' },
            tailor:     { name: 'ช่างตัดชุดรังสี',   icon: '🧵', comfort: 'เดี๋ยวห่มผ้าพันคอไหมนุ่มๆ ให้อุ่นใจก่อนนะ', play: 'ช่วงนี้อยากตัดชุดใหม่หรือผ้าคลุมจักรพรรดิเพิ่มไหมครับ' },
            mystic:     { name: 'หมอดูห้องตรวจ',  icon: '🔮', comfort: 'เดี๋ยวเสกเครื่องรางเคสราบรื่นปัดเป่าเรื่องเหนื่อยใจให้นะ', play: 'มาเปิดลูกแก้วพยากรณ์เช็กดวงกันหน่อยไหมครับ' },
            chef:       { name: 'เชฟโรงอาหาร',    icon: '🍳', comfort: 'เดี๋ยวทำข้าวไข่เจียวร้อนๆ กับฮันนี่โทสต์เยียวยาใจให้นะ', play: 'หิวหรือยังครับ เดี๋ยวเชฟจัดเมนูเด็ดให้' },
            engineer:   { name: 'ช่างเทคนิค',      icon: '🔧', comfort: 'เดี๋ยวต่อพาวเวอร์แบงก์ชาร์จพลังใจให้กลับมาเต็มร้อยนะ', play: 'ระบบพร้อมลุยหรือยังครับ เดี๋ยวอัปเกรดชิปเร่งสปีดให้' },
            florist:    { name: 'นักจัดดอกไม้',    icon: '💐', comfort: 'เดี๋ยวจุดน้ำมันหอมลาเวนเดอร์ให้ห้องนี้ผ่อนคลายขึ้นนะ', play: 'รับกุหลาบให้กำลังใจสักช่อไหมครับ' },
            gamer:      { name: 'กูรูเกมและของเล่น', icon: '🎮', comfort: 'พักกด Pause เกมชีวิตสักแป๊บ แล้วค่อยกลับมาลุยด่านต่อไปนะ', play: 'เบื่อๆ แบบนี้มาทอยลูกเต๋าเสี่ยงทายกันไหมครับ' }
        },

        getWorldSnapshot() {
            if (!window.XrayAssistant) return null;
            const st = XrayAssistant.getPetState();
            const w = st.world;
            if (!w) return null;
            const prof = w.profession ? this.PROF_FLAVOR[w.profession] : null;
            const invItems = Object.entries(w.inventory || {}).filter(([, qty]) => qty > 0);
            const remainGather = Math.max(0, 3 - (w.dailyGatherCount || 0));
            const matCount = Object.values(w.materials || {}).reduce((s, q) => s + (q || 0), 0);
            const rareCount = (w.rareCollection || []).length;
            return { st, w, prof, invItems, remainGather, matCount, rareCount };
        },

        getRoleplayLine(mode = 'comfort') {
            const snap = this.getWorldSnapshot();
            if (!snap || !snap.prof) return '';
            const line = mode === 'play' ? snap.prof.play : snap.prof.comfort;
            return `${snap.prof.icon} ${line}`;
        },

        getSmartWorldButton(mode = 'comfort') {
            if (!window.XrayWorld) return '';
            const snap = this.getWorldSnapshot();
            if (!snap) return '';

            // ถ้าผู้ใช้เหนื่อย/เครียด และมีของที่ผลิตไว้ในกระเป๋า -> เสนอปุ่มกดใช้งานได้ทันที
            if (mode === 'comfort' && snap.invItems.length > 0) {
                const [itemId] = snap.invItems[0];
                return `<button type="button" onclick="XrayWorld.useCraftedItem('${itemId}')" class="px-2.5 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-bold">✨ ใช้ไอเทมในกระเป๋าฮีลใจ</button>`;
            }
            // ถ้าคุยเล่น/ว่าง และยังเหลือสิทธิ์สำรวจ -> ชวนไปสำรวจ
            if (mode === 'play' && snap.remainGather > 0) {
                return `<button type="button" onclick="XrayWorld.openModal(); XrayWorld.switchTab('gather');" class="px-2.5 py-1 rounded-full bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border border-cyan-200 text-[11px] font-bold">🧭 ไปสำรวจหาวัตถุดิบ (เหลือ ${snap.remainGather}/3)</button>`;
            }
            return '';
        },

        buildWorldSummaryHtml() {
            const snap = this.getWorldSnapshot();
            const petName = escapeHTML((window.XrayAssistant && XrayAssistant.getPetIdentity().name) || 'น้อง Xray');
            if (!snap) {
                return `🌍 <strong>${petName}</strong> ยังไม่ได้เปิดใช้งานโลกเสมือนเลยครับ กดปุ่ม <strong>🌍 โลกเสมือน</strong> เพื่อเริ่มเลือกอาชีพได้เลย!`;
            }
            const profTxt = snap.prof ? `${snap.prof.icon} ${snap.prof.name}` : 'ยังไม่เลือกอาชีพ';
            const invTotal = snap.invItems.reduce((s, [, q]) => s + q, 0);
            const openBtn = window.XrayWorld
                ? `<div class="mt-2 flex flex-wrap gap-1.5">
                    <button type="button" onclick="XrayWorld.openModal()" class="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold">🌍 เปิดโลกเสมือน</button>
                    <button type="button" onclick="XrayWorld.openModal(); XrayWorld.switchTab('market');" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold">🏪 ไปตลาด</button>
                   </div>`
                : '';
            return `<div class="text-xs space-y-1">
                <div class="font-bold text-cyan-900">🌍 สถานะโลกเสมือนของ ${petName}</div>
                <div>• อาชีพปัจจุบัน: <strong>${profTxt}</strong></div>
                <div>• สิทธิ์สำรวจวันนี้: เหลือ <strong>${snap.remainGather}/3 ครั้ง</strong> | วัตถุดิบในคลัง: <strong>${snap.matCount} ชิ้น</strong></div>
                <div>• สินค้าในกระเป๋า: <strong>${invTotal} ชิ้น</strong> | ของสะสมเทศกาล: <strong>${snap.rareCount} ชิ้น</strong></div>
                ${openBtn}
            </div>`;
        }
    };

    // --- 4. DEEP MODULAR RESPONSE BUILDER (6 POLICIES) --- //
    function buildDeepBrainResponse(rawText, senti) {
        if (XrayDNN.lastDecision && XrayDNN.lastDecision.hadButton && senti.score < 0) {
            XrayDNN.train(XrayDNN.lastDecision.features, 0, 0.06, true); // เมินปุ่มแล้วบ่นต่อ -> สอนให้ฟังเงียบๆ มากขึ้น
        }

        const pred = XrayDNN.predict(rawText, senti);
        const p = XrayAssistant.getPetIdentity();
        const pers = XrayProfile.getPersonality();
        const petName = escapeHTML(p.name || 'น้อง Xray');
        const flavor = XrayNLG.getPetFlavor(XrayAssistant.getPetState().species || 'cat');
        const mirror = XrayNLG.extractMirror(rawText);
        const habitNote = XrayProfile.trackStress(pred.features);

        let body = '';
        let actionHtml = '';
        let hadButton = false;

        switch (pred.policy) {
            case 'LISTEN_ONLY': {
                const open = XrayNLG.pickFresh([
                    `รับฟังอยู่นะ${pers.suffix} ไม่ต้องรีบแก้ปัญหาอะไรตอนนี้ก็ได้`,
                    `กอดแน่นๆ เลย${pers.suffix} วางเรื่องหนักๆ ไว้ตรงนี้ก่อนนะ`,
                    `อยู่เป็นเพื่อนเงียบๆ ตรงนี้เสมอ${pers.suffix} ระบายออกมาให้หมดได้เลย`
                ]);
                body = `${open}${mirror ? ` ${mirror}` : ''}${habitNote ? `<br><span class="text-[11px] text-indigo-600">💭 ${habitNote}</span>` : ''}<br>${flavor}`;
                break;
            }
            case 'EMPATHY_DEEP': {
                const roleLine = XrayWorldBridge.getRoleplayLine('comfort');
                const worldBtn = XrayWorldBridge.getSmartWorldButton('comfort');
                body = XrayNLG.composeEmpathyReply(rawText, senti, p)
                    + (roleLine ? `<div class="text-xs text-cyan-800 mt-1 font-medium">${roleLine}</div>` : '')
                    + (habitNote ? `<div class="text-[11px] text-indigo-600 mt-1">💭 ${habitNote}</div>` : '');
                if (worldBtn) {
                    actionHtml = `<div class="mt-2">${worldBtn}</div>`;
                    hadButton = true;
                }
                break;
            }
            case 'OFFER_COPING': {
                const roleLine = XrayWorldBridge.getRoleplayLine('comfort');
                const worldBtn = XrayWorldBridge.getSmartWorldButton('comfort');
                const open = XrayNLG.pickFresh([
                    `ฟังดูตอนนี้ทั้งกายและใจกำลังตึงเลย${pers.suffix}`,
                    `พักสายตาแล้วปล่อยไหล่ลงสัก 30 วินาทีไหม${pers.suffix}`
                ]);
                body = `${open}${mirror ? ` ${mirror}` : ''}${roleLine ? `<br><span class="text-cyan-800">${roleLine}</span>` : ''} ${flavor}`;
                actionHtml = `<div class="mt-2 flex flex-wrap gap-1.5"><button type="button" onclick="XrayBrain.feedback(2); XrayAssistant.ask('พักหายใจ')" class="px-2.5 py-1 rounded-full bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-[11px] font-bold">🌬️ พักหายใจ 30 วิกับ${petName}</button>${worldBtn}</div>`;
                hadButton = true;
                break;
            }
            case 'SUGGEST_LEAVE': {
                const open = XrayNLG.pickFresh([
                    `ลุยงานมาต่อเนื่องเลย${pers.suffix} ถ้าอยากหาวันชาร์จพลัง เดี๋ยว${petName}ช่วยสแกนวันว่างให้ได้นะ`,
                    `ร่างกายและใจต้องการวันพักบ้างนะ${pers.suffix} อยากลองดูวันที่คิวทีมว่างๆ ไหม`
                ]);
                body = `${open}${mirror ? ` ${mirror}` : ''}`;
                actionHtml = `<div class="mt-2"><button type="button" onclick="XrayBrain.feedback(3); XrayAssistant.ask('วันน่าจองลา')" class="px-2.5 py-1 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[11px] font-bold">🗓️ ดูวันน่าจองพักผ่อน</button></div>`;
                hadButton = true;
                break;
            }
            case 'PLAYFUL_BANTER': {
                const roleLine = XrayWorldBridge.getRoleplayLine('play');
                const worldBtn = XrayWorldBridge.getSmartWorldButton('play');
                const open = XrayNLG.pickFresh([
                    `555 อารมณ์ดีแบบนี้ค่อยหายห่วงหน่อย${pers.suffix}`,
                    `พลังบวกมาเต็มเลยนะเนี่ย${pers.suffix} ชวน${petName}เสี่ยงเซียมซีหรือสุ่มของกินไหม`,
                    `ฟังแล้ว${petName}ยิ้มตามเลย${pers.suffix} ${flavor}`
                ]);
                body = `${open}${mirror ? ` ${mirror}` : ''}${roleLine ? `<br><span class="text-cyan-800">${roleLine}</span>` : ''}`;
                if (worldBtn) {
                    actionHtml = `<div class="mt-2">${worldBtn}</div>`;
                    hadButton = true;
                }
                break;
            }
            case 'GROUNDING_COACH': {
                const open = XrayNLG.pickFresh([
                    `ตอนงานรุมหรือระบบรวน ใจมันจะรีบตามเป็นธรรมดา${pers.suffix} ลองแยกทีละ 1 เรื่องที่ด่วนสุดตรงหน้าก่อนนะ`,
                    `ค่อยๆ ตั้งหลักทีละขั้น${pers.suffix} อะไรที่คุมไม่ได้พักวางไว้ก่อน จัดการแค่เคสตรงหน้าก็เก่งมากแล้ว`
                ]);
                body = `${open}${mirror ? ` ${mirror}` : ''}${habitNote ? `<br><span class="text-[11px] text-indigo-600">💭 ${habitNote}</span>` : ''}`;
                actionHtml = `<div class="mt-2"><button type="button" onclick="XrayBrain.feedback(5); XrayAssistant.ask('พักหายใจ')" class="px-2.5 py-1 rounded-full bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-[11px] font-bold">🧘 ตั้งสติ 30 วิ</button></div>`;
                hadButton = true;
                break;
            }
        }

        XrayDNN.lastDecision = { features: pred.features, policyIdx: pred.policyIdx, hadButton };
        return `${body}${actionHtml}`;
    }

    // --- 5. HOOK INTO XrayAssistant (ZERO-RISK TO CORE LMS) --- //
    function attachBrain() {
        if (!window.XrayAssistant || window.XrayAssistant._brainAttached) return;
        window.XrayAssistant._brainAttached = true;

        const origSingleReply = XrayAssistant.generateSingleReply.bind(XrayAssistant);

        XrayAssistant.generateSingleReply = function (rawText, returnMeta = false) {
            const text = String(rawText || '').trim();
            const wrap = (html, intentName = 'brain_cmd') => returnMeta ? { html, intent: intentName } : html;

            // คำสั่ง: /สอน คำที่พูด = คำตอบ
            if (text.startsWith('/สอน')) {
                const payload = text.replace(/^\/สอน\s*/, '');
                const sepIdx = payload.indexOf('=');
                if (sepIdx === -1) {
                    return wrap(`🧠 <strong>วิธีสอนน้องพูด (v2.0 จำความหมาย+ตอบได้หลายแบบ):</strong><br><code>/สอน คำที่พูด = คำตอบที่อยากให้น้องตอบ</code><br><span class="text-[11px] text-slate-500">สอนซ้ำคำเดิมเพื่อเพิ่มรูปแบบคำตอบได้สูงสุด ${XrayMemory.getMaxReplies()} แบบครับ</span>`);
                }
                const trigger = payload.slice(0, sepIdx).trim();
                const reply = payload.slice(sepIdx + 1).trim();
                if (XrayMemory.teach(trigger, reply)) {
                    return wrap(`🧠 จำได้แล้วครับ! ถ้าพิมพ์คล้ายๆ <strong>"${escapeHTML(trigger)}"</strong> น้องจะตอบว่า <em>"${escapeHTML(reply)}"</em> ✨`);
                }
                return wrap(`⚠️ กรุณาระบุทั้งคำที่พูดและคำตอบให้ครบนะครับ`);
            }

            // คำสั่ง: /ความจำ
            if (text === '/ความจำ') {
                const list = XrayMemory.getList();
                if (list.length === 0) {
                    return wrap(`🧠 ยังไม่มีคำพูดส่วนตัวที่สอนไว้ครับ ลองพิมพ์ <code>/สอน คำที่พูด = คำตอบ</code> ได้เลย!`);
                }
                const rows = list.map((it, idx) => {
                    const ans = Array.isArray(it.rs) ? it.rs.join(' | ') : it.r;
                    return `<div class="flex items-center justify-between gap-2 p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px]">
                        <div class="truncate"><strong>${escapeHTML(it.t)}</strong> → ${escapeHTML(ans)}</div>
                        <button type="button" onclick="XrayBrain.openModal()" class="text-indigo-600 font-bold px-1.5 shrink-0">จัดการ</button>
                    </div>`;
                }).join('');
                return wrap(`<div class="font-bold text-indigo-900 mb-1.5">🧠 ความจำส่วนตัว (${list.length}/${XrayMemory.getMaxItems()})</div><div class="space-y-1 max-h-48 overflow-y-auto">${rows}</div>`);
            }

            // คำสั่ง: /นิสัย
            if (text.startsWith('/นิสัย')) {
                const lv = getPetLevel();
                const btns = Object.entries(PERSONALITIES).map(([k, v]) => {
                    const locked = v.minLv && lv < v.minLv;
                    const active = XrayProfile.getPersonality().label === v.label;
                    const cls = locked
                        ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                        : (active ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-indigo-50');
                    return `<button type="button" onclick="XrayBrain.setPersonality('${k}')" class="px-2.5 py-1 rounded-xl text-xs font-bold border ${cls}">${locked ? `🔒 ${v.label} (Lv.${v.minLv})` : v.label}</button>`;
                }).join('');
                return wrap(`<div class="font-bold text-indigo-900 mb-1.5">🎭 เลือกนิสัยของน้อง Xray</div><div class="flex flex-wrap gap-1.5">${btns}</div>`);
            }

            // คำสั่ง: /สมอง
            if (text === '/สมอง') {
                XrayDNN.loadFromPet();
                const st = XrayAssistant.getPetState();
                const tier = getBrainTier();
                const samplePred = XrayDNN.predict('เหนื่อยมากเลยวันนี้ เคสแน่นไปหมด', { score: -3.5 });
                const probRows = POLICIES.map((pol, i) =>
                    `<div class="flex justify-between text-[11px]"><span>• ${POLICY_LABELS[pol]}</span><strong>${Math.round(samplePred.probs[i] * 100)}%</strong></div>`
                ).join('');
                const ss = st.stressStats || { body: 0, social: 0, work: 0, night: 0 };
                return wrap(`<div class="text-xs space-y-1">
                    <div class="font-bold text-indigo-900">🧠 Xray-Brain v2.0 • ${tier.name} (Lv.${getPetLevel()})</div>
                    <div>• นิสัยปัจจุบัน: <strong>${XrayProfile.getPersonality().label}</strong> (พิมพ์ <code>/นิสัย</code> เพื่อเปลี่ยน)</div>
                    <div>• เรียนรู้จากคุณแล้ว: <strong>${XrayDNN.trainCount} ครั้ง</strong> | คำสอน: <strong>${XrayMemory.getList().length}/${tier.maxMem}</strong></div>
                    <div class="text-[11px] text-slate-500">• สถิติเรื่องที่บ่นบ่อย: งาน ${ss.work} | คนไข้/ทีม ${ss.social} | ล้ากาย ${ss.body} | ดึก ${ss.night}</div>
                    <div class="pt-1 text-[11px] font-bold text-slate-700">จำลองการตัดสินใจ ("เหนื่อยมากเลยวันนี้ เคสแน่นไปหมด"):</div>
                    <div class="p-2 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-0.5">${probRows}</div>
                    <div class="pt-1"><button type="button" onclick="XrayBrain.resetDNN()" class="text-[11px] text-rose-600 underline font-bold">รีเซ็ตสมอง DNN เป็นค่าเริ่มต้น</button></div>
                </div>`);
            }
            // คำสั่ง: /โลก หรือถามเรื่องอาชีพ/วัตถุดิบ/กระเป๋าในโลกเสมือน
            if (text === '/โลก' || /(โลกเสมือน|อาชีพอะไร|กระเป๋ามีอะไร|วัตถุดิบเหลือ|ไปสำรวจ|เปิดตลาด)/.test(text)) {
                return wrap(XrayWorldBridge.buildWorldSummaryHtml(), 'world_status');
            }
            // ตรวจเช็ก Semantic Custom Memory ก่อน (ไม่ทับคำสั่ง / และคำสั่งวันลา)
            const isSystemLeaveQuery = text.startsWith('/') || /(ลา|โควต้า|คิว|อนุมัติ|ปฏิทิน|รหัส|แอดมิน|admin|วันหยุด|assign|12:00|พักร้อน|วันบวก)/i.test(text);
            if (!isSystemLeaveQuery) {
                const customReply = XrayMemory.match(text);
                if (customReply) {
                    return wrap(`${escapeHTML(customReply)} <span class="text-[10px] text-indigo-400">🧠</span>`, 'custom_memory');
                }
            }

            const baseResult = origSingleReply(rawText, true);

            // ส่งโหมดอารมณ์/ระบาย/คุยเล่น ให้ Deep MLP ตัดสินใจ
            if (baseResult && /^(emotion_tired|chat_vent|psych_burnout|psych_anxious|chat_happy|chat_sleepy)$/.test(baseResult.intent || '')) {
                const senti = XrayML.analyzeSentiment(text);
                return wrap(buildDeepBrainResponse(text, senti), baseResult.intent);
            }

            return returnMeta ? baseResult : baseResult.html;
        };

        const origInitPet = XrayAssistant.initPet.bind(XrayAssistant);
        XrayAssistant.initPet = async function () {
            await origInitPet();
            XrayDNN.loadFromPet();
        };

        const origShow = XrayAssistant.show.bind(XrayAssistant);
        XrayAssistant.show = function () {
            origShow();
            injectBrainUI();
            const brainChip = document.getElementById('xrayBrainChipBtn');
            if (brainChip) brainChip.classList.toggle('hidden', currentUser?.role === 'admin');
        };

        const origHide = XrayAssistant.hide.bind(XrayAssistant);
        XrayAssistant.hide = function () {
            origHide();
            XrayBrain.closeModal();
            XrayDNN.W = [];
            XrayDNN.b = [];
            XrayDNN.lastDecision = null;
        };

        const origResetPet = XrayAssistant.resetMyPet.bind(XrayAssistant);
        XrayAssistant.resetMyPet = async function () {
            await origResetPet();
            XrayDNN.lastDecision = null;
            XrayDNN.loadFromPet();
            if (!document.getElementById('xrayBrainModal')?.classList.contains('hidden')) {
                renderBrainModal();
            }
        };
        injectBrainUI();
    }

    // --- 6. AUTO-INJECT BUTTON & MODAL (ไม่ต้องแก้ index.html) --- //
    function injectBrainUI() {
        // 1. แทรกปุ่มชิป "🧠 สอนน้อง & นิสัย" ข้างปุ่มดูแลน้องในหน้าต่างแชท
        if (typeof currentUser !== 'undefined' && currentUser?.role === 'admin') return;
        const petChip = document.getElementById('xrayPetChipBtn');
        if (petChip && !document.getElementById('xrayBrainChipBtn')) {
            petChip.insertAdjacentHTML('afterend', `
                <button id="xrayBrainChipBtn" type="button" onclick="XrayBrain.openModal()" class="px-2.5 py-1.5 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-[11px] font-bold whitespace-nowrap transition">🧠 สอนน้อง & นิสัย</button>
            `);
        }

        // 2. สร้างหน้าต่าง Modal สำหรับสอนน้องและปรับนิสัย
        if (!document.getElementById('xrayBrainModal')) {
            document.body.insertAdjacentHTML('beforeend', `
                <div id="xrayBrainModal" class="hidden fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[77] fade-in p-3 no-print">
                    <div class="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-purple-200 flex flex-col max-h-[88vh] overflow-hidden">
                        <div class="px-5 py-3.5 bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 text-white flex items-center justify-between">
                            <div>
                                <h3 class="font-extrabold text-base flex items-center gap-1.5"><span>🧠</span> สอนน้องพูด & ปรับนิสัย</h3>
                                <p class="text-[11px] text-purple-200">สอนครั้งแรกของวันรับโบนัส +1 🪙 (ไม่เกิน 10/วัน)</p>
                            </div>
                            <button type="button" onclick="XrayBrain.closeModal()" class="text-slate-300 hover:text-white p-1.5 rounded-xl hover:bg-white/10">✕</button>
                        </div>

                        <div class="p-4 overflow-y-auto flex-1 space-y-4 bg-slate-50/60">
                            <!-- เลือกนิสัยน้อง -->
                            <div class="bg-white p-3.5 rounded-2xl border border-slate-200">
                                <div class="text-xs font-bold text-slate-800 mb-2">🎭 นิสัยของน้อง Xray</div>
                                <div id="brainPersonalityGrid" class="grid grid-cols-3 gap-1.5"></div>
                            </div>

                            <!-- ฟอร์มสอนน้องพูด -->
                            <div class="bg-white p-3.5 rounded-2xl border border-purple-200 space-y-2.5">
                                <div class="text-xs font-bold text-purple-900">💬 สอนคำพูดใหม่ให้น้องจำ</div>
                                <div>
                                    <label class="block text-[11px] font-semibold text-slate-600 mb-1">เมื่อฉันพิมพ์คำว่า...</label>
                                    <input type="text" id="brainTeachTrigger" maxlength="60" placeholder="เช่น โดนแกงอีกแล้ว" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs md:text-sm outline-none focus:border-purple-500 bg-slate-50 focus:bg-white">
                                </div>
                                <div>
                                    <label class="block text-[11px] font-semibold text-slate-600 mb-1">ให้น้องตอบว่า... <span class="text-slate-400 font-normal">(สอนคำเดิมซ้ำเพื่อเพิ่มคำตอบได้ <span id="brainMaxReplies">5</span> แบบ)</span></label>
                                    <input type="text" id="brainTeachReply" maxlength="160" placeholder="เช่น โอ๋ๆ ใครแกล้งคุณครับเนี่ย!" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs md:text-sm outline-none focus:border-purple-500 bg-slate-50 focus:bg-white">
                                </div>
                                <button type="button" onclick="XrayBrain.submitTeachForm()" class="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold text-xs md:text-sm transition shadow-sm">
                                    💾 บันทึกคำสอน
                                </button>
                            </div>

                            <!-- รายการความจำที่สอนไว้ -->
                            <div class="bg-white p-3.5 rounded-2xl border border-slate-200">
                                <div class="flex items-center justify-between mb-2">
                                    <span class="text-xs font-bold text-slate-800">📚 คำที่สอนไว้ (<span id="brainMemCount">0</span>/<span id="brainMemMax">60</span>)</span>
                                    <span id="brainDnnStat" class="text-[10px] font-semibold text-indigo-600"></span>
                                </div>
                                <div id="brainMemList" class="space-y-1.5 max-h-44 overflow-y-auto"></div>
                            </div>
                        </div>

                        <div class="px-4 py-3 bg-white border-t border-slate-200 flex items-center justify-between">
                            <button type="button" onclick="XrayBrain.resetDNN()" class="text-[11px] text-rose-600 hover:underline font-bold">รีเซ็ตสมอง DNN</button>
                            <button type="button" onclick="XrayBrain.closeModal()" class="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold text-xs">ปิดหน้าต่าง</button>
                        </div>
                    </div>
                </div>
            `);
        }
    }

    function renderBrainModal() {
        const pGrid = document.getElementById('brainPersonalityGrid');
        const memList = document.getElementById('brainMemList');
        const memCount = document.getElementById('brainMemCount');
        const dnnStat = document.getElementById('brainDnnStat');
        if (!pGrid || !memList) return;

        const lv = getPetLevel();
        const tier = getBrainTier();
        const curLabel = XrayProfile.getPersonality().label;
        pGrid.innerHTML = Object.entries(PERSONALITIES).map(([k, v]) => {
            const locked = v.minLv && lv < v.minLv;
            const active = curLabel === v.label;
            const cls = locked
                ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                : (active ? 'bg-purple-600 text-white border-purple-600 shadow-sm' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-purple-50');
            return `<button type="button" onclick="XrayBrain.setPersonality('${k}')" class="py-1.5 px-1 rounded-xl text-[11px] font-bold border transition ${cls}">${locked ? `🔒 Lv.${v.minLv}` : v.label}</button>`;
        }).join('');

        const list = XrayMemory.getList();
        if (memCount) memCount.textContent = list.length;
        const memMaxEl = document.getElementById('brainMemMax');
        if (memMaxEl) memMaxEl.textContent = tier.maxMem;
        const maxRepEl = document.getElementById('brainMaxReplies');
        if (maxRepEl) maxRepEl.textContent = tier.maxReplies;
        if (dnnStat) dnnStat.textContent = `${tier.name} • เรียนรู้ ${XrayDNN.trainCount} ครั้ง`;

        if (list.length === 0) {
            memList.innerHTML = `<div class="text-center text-xs text-slate-400 py-4">ยังไม่มีคำที่สอนไว้ ลองสอนคำแรกด้านบนได้เลย!</div>`;
        } else {
            memList.innerHTML = list.map((it, idx) => {
                const ans = Array.isArray(it.rs) ? it.rs.join(' | ') : it.r;
                return `<div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                    <div class="min-w-0 flex-1">
                        <div class="font-bold text-slate-800 truncate">${escapeHTML(it.t)}</div>
                        <div class="text-[11px] text-slate-500 truncate">→ ${escapeHTML(ans)}</div>
                    </div>
                    <button type="button" onclick="XrayBrain.deleteMemory(${idx})" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-[11px] shrink-0">ลบ</button>
                </div>`;
            }).join('');
        }
    }

    window.XrayBrain = {
        dnn: XrayDNN,
        memory: XrayMemory,
        profile: XrayProfile,
        feedback(targetIdx) { XrayDNN.recordFeedback(targetIdx); },
        openModal() {
            injectBrainUI();
            XrayDNN.loadFromPet();
            document.getElementById('xrayChatWindow')?.classList.add('hidden');
            renderBrainModal();
            document.getElementById('xrayBrainModal')?.classList.remove('hidden');
        },
        closeModal() {
            document.getElementById('xrayBrainModal')?.classList.add('hidden');
        },
        submitTeachForm() {
            const tEl = document.getElementById('brainTeachTrigger');
            const rEl = document.getElementById('brainTeachReply');
            const trigger = tEl ? tEl.value.trim() : '';
            const reply = rEl ? rEl.value.trim() : '';
            if (trigger.length < 2 || !reply) {
                showToast('กรุณากรอกคำที่พูด (อย่างน้อย 2 ตัวอักษร) และคำตอบให้ครบ', 'warning');
                return;
            }
            if (XrayMemory.teach(trigger, reply)) {
                tEl.value = '';
                rEl.value = '';

                // โบนัส +1 เหรียญ สำหรับการสอนครั้งแรกของวัน (เฉพาะ User ทั่วไป)
                let coinMsg = '';
                if (window.XrayAssistant && (!currentUser || currentUser.role !== 'admin')) {
                    const st = XrayAssistant.getPetState();
                    const today = getLocalDateStr();
                    if (st.lastTeachCoinDate !== today) {
                        const gained = XrayAssistant.addCoinsCapped(st, 1, false);
                        st.lastTeachCoinDate = today;
                        XrayAssistant.savePetState(st);
                        if (gained > 0) coinMsg = ` (+${gained} 🪙 โบนัสสอนน้องประจำวัน)`;
                    }
                }
                renderBrainModal();
                showToast(`🧠 สอนน้องจำคำว่า "${trigger}" สำเร็จ!${coinMsg}`, 'success');
            }
        },
        setPersonality(key) {
            if (XrayProfile.setPersonality(key)) {
                renderBrainModal();
                showToast(`เปลี่ยนนิสัยน้องเป็น "${PERSONALITIES[key].label}" แล้ว!`, 'success');
            }
        },
        deleteMemory(idx) {
            if (XrayMemory.removeAt(idx)) {
                renderBrainModal();
                showToast('ลบคำที่สอนไว้เรียบร้อยแล้ว', 'success');
            }
        },
        resetDNN() {
            XrayDNN.reset();
            renderBrainModal();
            showToast('รีเซ็ตสมอง Deep MLP เป็นค่าเริ่มต้นแล้ว', 'success');
        }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', attachBrain);
    } else {
        attachBrain();
    }
})();