// ==================== XRAY-CHALLENGE.JS v2.0 (POKEMON-STYLE BATTLE ARENA • 0 EXTRA READS) ==================== //
(function () {
    'use strict';

    // --- 1. กราฟิก SVG มอนสเตอร์บอสทั้ง 20 ตัว (ธีมแผนกรังสีวิทยา) --- //
    const BOSS_SVGS = {
        // 1. สไลม์แบตเตอรี่หมด (Lv.1)
        boss_battery: `<svg viewBox="0 0 96 96" class="w-24 h-24 drop-shadow-md overflow-visible">
            <ellipse cx="48" cy="84" rx="28" ry="6" fill="#0f172a" opacity="0.22"/>
            <rect x="37" y="12" width="22" height="8" rx="3" fill="#94a3b8" stroke="#334155" stroke-width="2"/>
            <path d="M24 30 Q24 20 34 20 H62 Q72 20 72 30 L76 68 Q76 80 62 80 H34 Q20 80 20 68 Z" fill="#22c55e" stroke="#14532d" stroke-width="2.5"/>
            <rect x="28" y="52" width="40" height="20" rx="5" fill="#ef4444" opacity="0.9"/>
            <polygon points="51,28 40,48 48,48 44,64 58,42 50,42" fill="#facc15" stroke="#854d0e" stroke-width="1.5" stroke-linejoin="round"/>
            <circle cx="36" cy="40" r="4" fill="#0f172a"/><circle cx="60" cy="40" r="4" fill="#0f172a"/>
            <path d="M31 33 L41 37 M65 33 L55 37" stroke="#14532d" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M40 50 Q48 45 56 50" fill="none" stroke="#14532d" stroke-width="2.2" stroke-linecap="round"/>
        </svg>`,

        // 2. ผีฟิล์มเบลอ (Lv.2)
        boss_film: `<svg viewBox="0 0 96 96" class="w-24 h-24 drop-shadow-md overflow-visible">
            <ellipse cx="48" cy="85" rx="24" ry="5" fill="#0f172a" opacity="0.2"/>
            <path d="M24 44 Q24 14 48 14 Q72 14 72 44 L74 76 Q66 68 58 76 Q48 68 38 76 Q30 68 22 76 Z" fill="#e2e8f0" stroke="#475569" stroke-width="2.5" stroke-linejoin="round"/>
            <rect x="31" y="24" width="34" height="24" rx="4" fill="#0f172a" opacity="0.85"/>
            <circle cx="40" cy="36" r="4.5" fill="#38bdf8"/><circle cx="56" cy="36" r="4.5" fill="#38bdf8"/>
            <circle cx="40" cy="36" r="2" fill="#fff"/><circle cx="56" cy="36" r="2" fill="#fff"/>
            <path d="M38 56 H58 M41 62 H55" stroke="#64748b" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="4 3"/>
        </svg>`,

        // 3. ปีศาจเคสค้าง (Lv.3)
        boss_queue: `<svg viewBox="0 0 96 96" class="w-24 h-24 drop-shadow-md overflow-visible">
            <ellipse cx="48" cy="84" rx="28" ry="6" fill="#0f172a" opacity="0.22"/>
            <rect x="22" y="18" width="52" height="62" rx="8" fill="#f8fafc" stroke="#334155" stroke-width="2.5"/>
            <rect x="34" y="11" width="28" height="12" rx="4" fill="#d97706" stroke="#78350f" stroke-width="2"/>
            <path d="M22 36 L10 28 L14 46 Z M74 36 L86 28 L82 46 Z" fill="#f97316" stroke="#9a3412" stroke-width="2" stroke-linejoin="round"/>
            <circle cx="38" cy="42" r="4.5" fill="#dc2626"/><circle cx="58" cy="42" r="4.5" fill="#dc2626"/>
            <circle cx="37" cy="40.5" r="1.5" fill="#fff"/><circle cx="57" cy="40.5" r="1.5" fill="#fff"/>
            <path d="M31 34 L43 39 M65 34 L53 39" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M34 56 L40 52 L46 56 L52 52 L58 56 L62 53" fill="none" stroke="#dc2626" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M32 66 H64 M32 72 H54" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/>
        </svg>`,

        // 4. มังกรกระดาษติด (Lv.4)
        boss_printer: `<svg viewBox="0 0 96 96" class="w-24 h-24 drop-shadow-md overflow-visible">
            <ellipse cx="48" cy="85" rx="30" ry="6" fill="#0f172a" opacity="0.22"/>
            <rect x="26" y="14" width="44" height="22" rx="3" fill="#ffffff" stroke="#64748b" stroke-width="2"/>
            <rect x="14" y="32" width="68" height="36" rx="8" fill="#475569" stroke="#1e293b" stroke-width="2.5"/>
            <circle cx="34" cy="46" r="4.5" fill="#facc15"/><circle cx="62" cy="46" r="4.5" fill="#facc15"/>
            <circle cx="34" cy="46" r="2" fill="#dc2626"/><circle cx="62" cy="46" r="2" fill="#dc2626"/>
            <path d="M26 60 L34 78 L44 68 L52 78 L62 68 L70 78 L72 60 Z" fill="#fef08a" stroke="#ca8a04" stroke-width="2" stroke-linejoin="round"/>
            <circle cx="72" cy="40" r="3" fill="#ef4444"/>
        </svg>`,

        // 5. ไวรัส PACS ค้าง (Lv.5)
        boss_pacs: `<svg viewBox="0 0 96 96" class="w-24 h-24 drop-shadow-md overflow-visible">
            <ellipse cx="48" cy="85" rx="28" ry="6" fill="#0f172a" opacity="0.25"/>
            <rect x="16" y="20" width="64" height="48" rx="8" fill="#1e1b4b" stroke="#6366f1" stroke-width="2.5"/>
            <rect x="22" y="26" width="52" height="36" rx="4" fill="#0f172a"/>
            <path d="M38 68 L34 78 H62 L58 68 Z" fill="#475569" stroke="#1e293b" stroke-width="2"/>
            <circle cx="48" cy="44" r="11" fill="none" stroke="#38bdf8" stroke-width="3" stroke-dasharray="14 8"/>
            <path d="M30 35 L38 41 M38 35 L30 41 M58 35 L66 41 M66 35 L58 41" stroke="#f43f5e" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M16 32 L6 24 M16 48 L4 48 M80 32 L90 24 M80 48 L92 48" stroke="#a855f7" stroke-width="3" stroke-linecap="round"/>
            <circle cx="6" cy="24" r="3.5" fill="#f43f5e"/><circle cx="90" cy="24" r="3.5" fill="#f43f5e"/>
        </svg>`,

        // 6. ปลาหมึกสายไฟพันกัน (Lv.6)
        boss_cable: `<svg viewBox="0 0 96 96" class="w-24 h-24 drop-shadow-md overflow-visible">
            <ellipse cx="48" cy="85" rx="28" ry="6" fill="#0f172a" opacity="0.22"/>
            <path d="M26 58 Q10 66 14 78 M36 62 Q28 76 34 82 M60 62 Q68 76 62 82 M70 58 Q86 66 82 78" fill="none" stroke="#334155" stroke-width="5" stroke-linecap="round"/>
            <path d="M26 58 Q10 66 14 78 M70 58 Q86 66 82 78" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4 4"/>
            <ellipse cx="48" cy="40" rx="26" ry="24" fill="#6366f1" stroke="#312e81" stroke-width="2.5"/>
            <circle cx="38" cy="38" r="5" fill="#fff"/><circle cx="58" cy="38" r="5" fill="#fff"/>
            <circle cx="39" cy="38" r="2.5" fill="#0f172a"/><circle cx="57" cy="38" r="2.5" fill="#0f172a"/>
            <path d="M32 30 L43 34 M64 30 L53 34" stroke="#312e81" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M41 50 Q48 45 55 50" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
        </svg>`,

        // 7. โกเลมแผ่นรับภาพ DR (Lv.7)
        boss_cassette: `<svg viewBox="0 0 96 96" class="w-24 h-24 drop-shadow-md overflow-visible">
            <ellipse cx="48" cy="85" rx="30" ry="6" fill="#0f172a" opacity="0.24"/>
            <rect x="20" y="16" width="56" height="62" rx="6" fill="#334155" stroke="#0f172a" stroke-width="2.5"/>
            <rect x="26" y="22" width="44" height="50" rx="3" fill="#1e293b" stroke="#38bdf8" stroke-width="1.8"/>
            <rect x="8" y="34" width="12" height="28" rx="4" fill="#64748b" stroke="#0f172a" stroke-width="2"/>
            <rect x="76" y="34" width="12" height="28" rx="4" fill="#64748b" stroke="#0f172a" stroke-width="2"/>
            <polygon points="34,36 44,40 34,44" fill="#38bdf8"/><polygon points="62,36 52,40 62,44" fill="#38bdf8"/>
            <rect x="34" y="54" width="28" height="6" rx="2" fill="#0ea5e9"/>
        </svg>`,

        // 8. บอสเวรดึกมหาประลัย (Lv.8)
        boss_night: `<svg viewBox="0 0 96 96" class="w-24 h-24 drop-shadow-lg overflow-visible">
            <ellipse cx="48" cy="86" rx="30" ry="6" fill="#0f172a" opacity="0.3"/>
            <path d="M22 44 Q6 24 12 58 Q18 68 28 62 Z M74 44 Q90 24 84 58 Q78 68 68 62 Z" fill="#4c1d95" stroke="#a855f7" stroke-width="2"/>
            <path d="M24 38 Q24 14 48 14 Q72 14 72 38 L76 74 Q64 66 56 76 Q48 66 40 76 Q32 66 20 74 Z" fill="#1e1b4b" stroke="#c084fc" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M36 16 L40 6 L48 13 L56 6 L60 16 Z" fill="#facc15" stroke="#b45309" stroke-width="1.8" stroke-linejoin="round"/>
            <ellipse cx="38" cy="40" rx="5" ry="3.5" fill="#facc15"/><ellipse cx="58" cy="40" rx="5" ry="3.5" fill="#facc15"/>
            <circle cx="38" cy="40" r="1.8" fill="#dc2626"/><circle cx="58" cy="40" r="1.8" fill="#dc2626"/>
            <path d="M38 54 Q48 62 58 54" fill="none" stroke="#c084fc" stroke-width="2.5" stroke-linecap="round"/>
        </svg>`,

        // 9. รถเข็น Portable ซิ่ง (Lv.9)
        boss_portable: `<svg viewBox="0 0 96 96" class="w-24 h-24 drop-shadow-md overflow-visible">
            <ellipse cx="48" cy="86" rx="32" ry="5" fill="#0f172a" opacity="0.24"/>
            <rect x="20" y="42" width="56" height="30" rx="6" fill="#e2e8f0" stroke="#334155" stroke-width="2.5"/>
            <path d="M34 42 V20 H66 V30" fill="none" stroke="#475569" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
            <rect x="54" y="26" width="22" height="12" rx="3" fill="#0284c7" stroke="#0c4a6e" stroke-width="2"/>
            <circle cx="30" cy="76" r="8" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/>
            <circle cx="66" cy="76" r="8" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/>
            <circle cx="36" cy="54" r="4" fill="#ef4444"/><circle cx="56" cy="54" r="4" fill="#ef4444"/>
            <path d="M32 64 H60" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
        </svg>`,

        // 10. สไลม์สารทึบรังสี (Lv.10)
        boss_contrast: `<svg viewBox="0 0 96 96" class="w-24 h-24 drop-shadow-md overflow-visible">
            <ellipse cx="48" cy="85" rx="32" ry="6" fill="#0f172a" opacity="0.22"/>
            <path d="M16 66 Q16 24 48 22 Q80 24 80 66 Q80 80 48 80 Q16 80 16 66 Z" fill="#06b6d4" stroke="#155e75" stroke-width="2.5"/>
            <path d="M26 62 Q28 36 48 34 Q68 36 70 62" fill="#67e8f9" opacity="0.45"/>
            <circle cx="36" cy="50" r="5" fill="#fff"/><circle cx="60" cy="50" r="5" fill="#fff"/>
            <circle cx="37" cy="50" r="2.5" fill="#0f172a"/><circle cx="59" cy="50" r="2.5" fill="#0f172a"/>
            <path d="M40 62 Q48 68 56 62" fill="none" stroke="#083344" stroke-width="2.5" stroke-linecap="round"/>
            <circle cx="28" cy="24" r="5" fill="#67e8f9" stroke="#0891b2" stroke-width="1.5"/>
            <circle cx="70" cy="20" r="4" fill="#a5f3fc" stroke="#0891b2" stroke-width="1.5"/>
        </svg>`,

        // 11. แมงกะพรุนเจลอัลตราซาวด์ (Lv.11)
        boss_ultrasound: `<svg viewBox="0 0 96 96" class="w-24 h-24 drop-shadow-md overflow-visible">
            <ellipse cx="48" cy="86" rx="24" ry="5" fill="#0f172a" opacity="0.2"/>
            <path d="M28 54 Q24 70 30 80 M40 56 Q38 72 42 82 M56 56 Q58 72 54 82 M68 54 Q72 70 66 80" fill="none" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>
            <path d="M18 52 Q18 16 48 16 Q78 16 78 52 Q64 60 48 56 Q32 60 18 52 Z" fill="#7dd3fc" stroke="#0284c7" stroke-width="2.5"/>
            <circle cx="38" cy="38" r="4" fill="#0c4a6e"/><circle cx="58" cy="38" r="4" fill="#0c4a6e"/>
            <circle cx="37" cy="36.5" r="1.4" fill="#fff"/><circle cx="57" cy="36.5" r="1.4" fill="#fff"/>
            <path d="M43 46 Q48 42 53 46" fill="none" stroke="#0c4a6e" stroke-width="2.2" stroke-linecap="round"/>
        </svg>`,

        // 12. หุ่นยนต์ C-Arm คลั่ง (Lv.12)
        boss_carm: `<svg viewBox="0 0 96 96" class="w-24 h-24 drop-shadow-md overflow-visible">
            <ellipse cx="48" cy="86" rx="28" ry="5" fill="#0f172a" opacity="0.24"/>
            <path d="M62 20 A30 30 0 1 0 62 76" fill="none" stroke="#94a3b8" stroke-width="10" stroke-linecap="round"/>
            <path d="M62 20 A30 30 0 1 0 62 76" fill="none" stroke="#334155" stroke-width="2.5" stroke-linecap="round"/>
            <rect x="52" y="12" width="22" height="14" rx="4" fill="#0284c7" stroke="#0f172a" stroke-width="2"/>
            <rect x="52" y="68" width="22" height="14" rx="4" fill="#475569" stroke="#0f172a" stroke-width="2"/>
            <circle cx="32" cy="48" r="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
            <circle cx="32" cy="48" r="5" fill="#ef4444"/>
            <path d="M63 26 V68" stroke="#facc15" stroke-width="2" stroke-dasharray="4 4"/>
        </svg>`,

        // 13. โครงกระดูก BMD ทองคำ (Lv.13)
        boss_bmd: `<svg viewBox="0 0 96 96" class="w-24 h-24 drop-shadow-md overflow-visible">
            <ellipse cx="48" cy="86" rx="26" ry="5" fill="#0f172a" opacity="0.24"/>
            <path d="M26 42 Q26 14 48 14 Q70 14 70 42 Q70 56 60 60 V72 H36 V60 Q26 56 26 42 Z" fill="#fef08a" stroke="#a16207" stroke-width="2.5"/>
            <ellipse cx="38" cy="40" rx="6" ry="7" fill="#451a03"/><ellipse cx="58" cy="40" rx="6" ry="7" fill="#451a03"/>
            <circle cx="38" cy="40" r="2.2" fill="#facc15"/><circle cx="58" cy="40" r="2.2" fill="#facc15"/>
            <polygon points="48,47 45,54 51,54" fill="#451a03"/>
            <path d="M40 62 V72 M46 62 V72 M52 62 V72 M58 62 V72" stroke="#a16207" stroke-width="2"/>
            <path d="M16 74 L80 20 M16 20 L80 74" stroke="#facc15" stroke-width="3" opacity="0.35" stroke-linecap="round"/>
        </svg>`,

        // 14. คีมยักษ์แมมโมแกรม (Lv.14)
        boss_mammo: `<svg viewBox="0 0 96 96" class="w-24 h-24 drop-shadow-md overflow-visible">
            <ellipse cx="48" cy="85" rx="28" ry="6" fill="#0f172a" opacity="0.22"/>
            <path d="M16 42 Q6 24 22 22 L28 34 Z M80 42 Q90 24 74 22 L68 34 Z" fill="#f43f5e" stroke="#881337" stroke-width="2.2" stroke-linejoin="round"/>
            <ellipse cx="48" cy="54" rx="28" ry="22" fill="#fb7185" stroke="#881337" stroke-width="2.5"/>
            <rect x="28" y="38" width="40" height="6" rx="2" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>
            <circle cx="38" cy="54" r="4.5" fill="#0f172a"/><circle cx="58" cy="54" r="4.5" fill="#0f172a"/>
            <circle cx="37" cy="52.5" r="1.5" fill="#fff"/><circle cx="57" cy="52.5" r="1.5" fill="#fff"/>
            <path d="M40 64 Q48 60 56 64" fill="none" stroke="#881337" stroke-width="2.2" stroke-linecap="round"/>
        </svg>`,

        // 15. วงแหวน CT วอร์เท็กซ์ (Lv.15)
        boss_ct: `<svg viewBox="0 0 96 96" class="w-24 h-24 drop-shadow-md overflow-visible">
            <ellipse cx="48" cy="86" rx="30" ry="5" fill="#0f172a" opacity="0.25"/>
            <rect x="14" y="14" width="68" height="68" rx="18" fill="#f1f5f9" stroke="#334155" stroke-width="2.5"/>
            <circle cx="48" cy="48" r="24" fill="#0f172a" stroke="#38bdf8" stroke-width="3"/>
            <circle cx="48" cy="48" r="16" fill="none" stroke="#818cf8" stroke-width="3" stroke-dasharray="10 6"/>
            <circle cx="48" cy="48" r="8" fill="#38bdf8"/>
            <circle cx="48" cy="48" r="3.5" fill="#fff"/>
            <path d="M24 24 H34 M62 24 H72" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>
        </svg>`,

        // 16. แม่เหล็ก MRI แรงสูง (Lv.16)
        boss_mri: `<svg viewBox="0 0 96 96" class="w-24 h-24 drop-shadow-lg overflow-visible">
            <ellipse cx="48" cy="86" rx="30" ry="5" fill="#0f172a" opacity="0.25"/>
            <path d="M22 22 V52 A26 26 0 0 0 74 52 V22 H60 V52 A12 12 0 0 1 36 52 V22 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5" stroke-linejoin="round"/>
            <rect x="22" y="16" width="14" height="12" rx="2" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>
            <rect x="60" y="16" width="14" height="12" rx="2" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>
            <circle cx="40" cy="60" r="4" fill="#fef08a"/><circle cx="56" cy="60" r="4" fill="#fef08a"/>
            <path d="M40 12 Q48 22 56 12 M38 28 Q48 38 58 28" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round"/>
        </svg>`,

        // 17. ฟีนิกซ์หลอดเอกซเรย์ร้อนจัด (Lv.17)
        boss_tube: `<svg viewBox="0 0 96 96" class="w-24 h-24 drop-shadow-lg overflow-visible">
            <ellipse cx="48" cy="86" rx="28" ry="5" fill="#0f172a" opacity="0.25"/>
            <path d="M24 46 Q4 20 12 56 Q20 68 32 60 Z M72 46 Q92 20 84 56 Q76 68 64 60 Z" fill="#f97316" stroke="#9a3412" stroke-width="2"/>
            <path d="M28 52 Q28 24 48 16 Q68 24 68 52 Q68 74 48 76 Q28 74 28 52 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="2.5"/>
            <ellipse cx="48" cy="52" rx="13" ry="18" fill="#fef08a"/>
            <circle cx="42" cy="46" r="3.5" fill="#0f172a"/><circle cx="54" cy="46" r="3.5" fill="#0f172a"/>
            <polygon points="48,50 44,56 52,56" fill="#f97316"/>
        </svg>`,

        // 18. ปีศาจรังสีกระเจิง (Lv.18)
        boss_scatter: `<svg viewBox="0 0 96 96" class="w-24 h-24 drop-shadow-lg overflow-visible">
            <ellipse cx="48" cy="86" rx="28" ry="5" fill="#0f172a" opacity="0.25"/>
            <circle cx="48" cy="46" r="30" fill="#facc15" stroke="#854d0e" stroke-width="2.5"/>
            <path d="M48 46 L34 22 A28 28 0 0 1 62 22 Z" fill="#0f172a"/>
            <path d="M48 46 L74 46 A28 28 0 0 1 60 70 Z" fill="#0f172a"/>
            <path d="M48 46 L36 70 A28 28 0 0 1 22 46 Z" fill="#0f172a"/>
            <circle cx="48" cy="46" r="12" fill="#facc15" stroke="#0f172a" stroke-width="2"/>
            <circle cx="44" cy="45" r="2.2" fill="#dc2626"/><circle cx="52" cy="45" r="2.2" fill="#dc2626"/>
            <path d="M44 51 Q48 48 52 51" fill="none" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round"/>
        </svg>`,

        // 19. อัศวินตรวจมาตรฐาน HA (Lv.19)
        boss_audit: `<svg viewBox="0 0 96 96" class="w-24 h-24 drop-shadow-lg overflow-visible">
            <ellipse cx="48" cy="86" rx="28" ry="5" fill="#0f172a" opacity="0.28"/>
            <path d="M48 10 L76 22 V50 Q76 74 48 84 Q20 74 20 50 V22 Z" fill="#1e3a8a" stroke="#facc15" stroke-width="3" stroke-linejoin="round"/>
            <path d="M48 18 L68 27 V48 Q68 66 48 75 Q28 66 28 48 V27 Z" fill="#1d4ed8"/>
            <rect x="30" y="38" width="36" height="10" rx="4" fill="#0f172a"/>
            <circle cx="40" cy="43" r="3" fill="#38bdf8"/><circle cx="56" cy="43" r="3" fill="#38bdf8"/>
            <path d="M38 60 L45 66 L58 53" fill="none" stroke="#facc15" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,

        // 20. จักรพรรดิควอนตัมรังสี (Lv.20)
        boss_omega: `<svg viewBox="0 0 96 96" class="w-24 h-24 drop-shadow-xl overflow-visible">
            <ellipse cx="48" cy="88" rx="32" ry="5" fill="#0f172a" opacity="0.3"/>
            <ellipse cx="48" cy="48" rx="40" ry="15" transform="rotate(-28 48 48)" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
            <ellipse cx="48" cy="48" rx="40" ry="15" transform="rotate(28 48 48)" fill="none" stroke="#c084fc" stroke-width="2.5"/>
            <circle cx="48" cy="48" r="24" fill="#0f172a" stroke="#facc15" stroke-width="3"/>
            <path d="M34 25 L39 10 L48 19 L57 10 L62 25 Z" fill="#facc15" stroke="#ca8a04" stroke-width="1.8" stroke-linejoin="round"/>
            <polygon points="36,44 45,48 36,52" fill="#38bdf8"/><polygon points="60,44 51,48 60,52" fill="#38bdf8"/>
            <circle cx="48" cy="58" r="3.5" fill="#f43f5e"/>
        </svg>`
    };

    const BOSSES = [
        { id: 'boss_battery',    name: 'สไลม์แบตเตอรี่หมด',       icon: '🔋', minLv: 1,  maxHp: 90,   atk: 12, expReward: 30,  matCount: 2, trophy: { id: 'trophy_battery',    name: 'ถ้วยแบตเต็มร้อย',      icon: '⚡' }, desc: 'มอนสเตอร์เริ่มต้น ชอบแอบดูดแบตเครื่อง Portable' },
        { id: 'boss_film',       name: 'ผีฟิล์มเบลอ',              icon: '👻', minLv: 2,  maxHp: 130,  atk: 15, expReward: 42,  matCount: 2, trophy: { id: 'trophy_film',       name: 'ถ้วยภาพคมชัดระดับ HD',  icon: '🩻' }, desc: 'ชอบแกล้งให้คนไข้ขยับตัวตอนกำลังกดถ่าย' },
        { id: 'boss_queue',      name: 'ปีศาจเคสค้าง',             icon: '📋', minLv: 3,  maxHp: 170,  atk: 18, expReward: 55,  matCount: 3, trophy: { id: 'trophy_queue',      name: 'ถ้วยเคลียร์คิวไว',      icon: '🏅' }, desc: 'โผล่มาทุกครั้งที่คนไข้แน่นหน้าห้องตรวจ' },
        { id: 'boss_printer',    name: 'มังกรกระดาษติด',           icon: '🖨️', minLv: 4,  maxHp: 215,  atk: 21, expReward: 70,  matCount: 3, trophy: { id: 'trophy_printer',    name: 'ถ้วยปราบกระดาษติด',    icon: '📄' }, desc: 'พ่นกระดาษยับยู่ยี่ใส่ตอนกำลังรีบพิมพ์ใบนำทาง' },
        { id: 'boss_pacs',       name: 'ไวรัส PACS ค้าง',          icon: '👾', minLv: 5,  maxHp: 265,  atk: 24, expReward: 85,  matCount: 3, trophy: { id: 'trophy_pacs',       name: 'ถ้วยปราบ PACS ค้าง',    icon: '🏆' }, desc: 'ทำให้หน้าจอโหลดหมุนติ้วๆ ต้องใช้พลังทีมรังสีปราบ' },
        { id: 'boss_cable',      name: 'ปลาหมึกสายไฟพันกัน',       icon: '🐙', minLv: 6,  maxHp: 320,  atk: 27, expReward: 100, matCount: 3, trophy: { id: 'trophy_cable',      name: 'ถ้วยจัดสายไฟเป๊ะ',      icon: '🔌' }, desc: 'รัดสายโพรบและสายไฟหลังเครื่องจนแกะไม่ออก' },
        { id: 'boss_cassette',   name: 'โกเลมแผ่นรับภาพ DR',       icon: '🛡️', minLv: 7,  maxHp: 380,  atk: 30, expReward: 115, matCount: 4, trophy: { id: 'trophy_cassette',   name: 'โล่แผ่นรับภาพแกร่ง',    icon: '🛡️' }, desc: 'เกราะหนาระดับพรีเมียม น้ำหนักเบาแต่ป้องกันสูง' },
        { id: 'boss_night',      name: 'บอสเวรดึกมหาประลัย',       icon: '🌙', minLv: 8,  maxHp: 440,  atk: 33, expReward: 135, matCount: 4, trophy: { id: 'trophy_night',      name: 'มงกุฎผู้พิชิตเวรดึก',    icon: '👑' }, desc: 'เจ้าแห่งความง่วงที่โผล่มาตอนตีสาม' },
        { id: 'boss_portable',   name: 'รถเข็น Portable ซิ่ง',      icon: '🛒', minLv: 9,  maxHp: 500,  atk: 36, expReward: 155, matCount: 4, trophy: { id: 'trophy_portable',   name: 'ถ้วยนักซิ่งหวอด',       icon: '🏎️' }, desc: 'ล้อฝืดบ้างหมุนเองบ้าง พุ่งชนทุกโค้งทางเดิน' },
        { id: 'boss_contrast',   name: 'สไลม์สารทึบรังสี',         icon: '🧪', minLv: 10, maxHp: 560,  atk: 40, expReward: 180, matCount: 4, trophy: { id: 'trophy_contrast',   name: 'ขวดสารทึบใสวิ้ง',       icon: '💎' }, desc: 'ราชาสไลม์ใสแจ๋ว พลังเด้งดึ๋งระดับ Lv.10' },
        { id: 'boss_ultrasound', name: 'แมงกะพรุนเจลอัลตราซาวด์',  icon: '🪼', minLv: 11, maxHp: 620,  atk: 43, expReward: 205, matCount: 4, trophy: { id: 'trophy_ultrasound', name: 'ถ้วยคลื่นเสียงทองคำ',   icon: '🔊' }, desc: 'ลื่นไหลจับตัวยาก แผ่พลังเย็นเจี๊ยบทั่วห้อง' },
        { id: 'boss_carm',       name: 'หุ่นยนต์ C-Arm คลั่ง',     icon: '🦾', minLv: 12, maxHp: 680,  atk: 46, expReward: 230, matCount: 5, trophy: { id: 'trophy_carm',       name: 'ถ้วยจ้าวห้องผ่าตัด',     icon: '⚙️' }, desc: 'แขนกลทรงพลังหมุนได้ 360 องศาในห้อง OR' },
        { id: 'boss_bmd',        name: 'โครงกระดูก BMD ทองคำ',     icon: '💀', minLv: 13, maxHp: 740,  atk: 49, expReward: 255, matCount: 5, trophy: { id: 'trophy_bmd',        name: 'ถ้วยมวลกระดูกเต็มร้อย', icon: '🦴' }, desc: 'T-Score แกร่งเกินต้าน ท้าประลองความแม่นยำ' },
        { id: 'boss_mammo',      name: 'คีมยักษ์แมมโมแกรม',       icon: '🦀', minLv: 14, maxHp: 800,  atk: 52, expReward: 280, matCount: 5, trophy: { id: 'trophy_mammo',      name: 'เข็มกลัดโบว์ชมพูทอง',   icon: '🎀' }, desc: 'พลังบีบอัดละเอียดอ่อนแต่ทรงอานุภาพสูง' },
        { id: 'boss_ct',         name: 'วงแหวน CT วอร์เท็กซ์',     icon: '🌀', minLv: 15, maxHp: 860,  atk: 55, expReward: 310, matCount: 5, trophy: { id: 'trophy_ct',         name: 'วงแหวนสแกนความเร็วแสง', icon: '🌀' }, desc: 'หมุนวนด้วยความเร็วสูง สร้างคลื่นสแกน 3 มิติ' },
        { id: 'boss_mri',        name: 'แม่เหล็ก MRI แรงสูง',      icon: '🧲', minLv: 16, maxHp: 925,  atk: 58, expReward: 340, matCount: 5, trophy: { id: 'trophy_mri',        name: 'ถ้วยพลังแม่เหล็ก 3T',   icon: '🧲' }, desc: 'สนามแม่เหล็กมหาศาล ดูดทุกโลหะที่เข้าใกล้' },
        { id: 'boss_tube',       name: 'ฟีนิกซ์หลอดเอกซเรย์ร้อนจัด', icon: '🔥', minLv: 17, maxHp: 990,  atk: 61, expReward: 375, matCount: 6, trophy: { id: 'trophy_tube',       name: 'ขนนกฟีนิกซ์คูลลิ่ง',    icon: '🔥' }, desc: 'ความร้อนสะสมทะลุ 100% พ่นเปลวไฟแห่งรังสี' },
        { id: 'boss_scatter',    name: 'ปีศาจรังสีกระเจิง',        icon: '☢️', minLv: 18, maxHp: 1060, atk: 64, expReward: 410, matCount: 6, trophy: { id: 'trophy_scatter',    name: 'เหรียญตรา ALARA สูงสุด', icon: '☢️' }, desc: 'กระเจิงไปทั่วทิศ ต้องใช้เกราะตะกั่วรับมือ' },
        { id: 'boss_audit',      name: 'อัศวินตรวจมาตรฐาน HA',     icon: '📜', minLv: 19, maxHp: 1130, atk: 67, expReward: 450, matCount: 6, trophy: { id: 'trophy_audit',      name: 'โล่รับรองมาตรฐานทองคำ', icon: '📜' }, desc: 'สุภาพแต่ดุดัน ตรวจเช็กทุกขั้นตอนเป๊ะ 100%' },
        { id: 'boss_omega',      name: 'จักรพรรดิควอนตัมรังสี',    icon: '🌌', minLv: 20, maxHp: 1220, atk: 70, expReward: 500, matCount: 7, trophy: { id: 'trophy_omega',      name: 'มงกุฎควอนตัมในตำนาน',   icon: '🌌' }, desc: 'บอสสูงสุดแห่งจักรวาลรังสีวิทยา ท้าทายระดับ Endless!' }
    ];

    const MAT_POOL = [
        { id: 'mat_coffee', name: 'เมล็ดกาแฟคั่ว', icon: '🫘' },
        { id: 'mat_milk', name: 'นมสดฮอกไกโด', icon: '🥛' },
        { id: 'mat_tea', name: 'ใบชามัทฉะ', icon: '🍃' },
        { id: 'mat_sugar', name: 'น้ำตาลอ้อยหอม', icon: '🍯' },
        { id: 'mat_rice', name: 'ข้าวหอมมะลิ', icon: '🍚' },
        { id: 'mat_spice', name: 'เครื่องเทศลับ', icon: '🌶️' },
        { id: 'mat_herb', name: 'สมุนไพรฮีลใจ', icon: '🌿' },
        { id: 'mat_honey', name: 'น้ำผึ้งป่าเดือน 5', icon: '🐝' },
        { id: 'mat_rose', name: 'กุหลาบแดง', icon: '🌹' },
        { id: 'mat_lavender', name: 'ดอกลาเวนเดอร์', icon: '🪻' },
        { id: 'mat_mint', name: 'ใบมินต์เย็น', icon: '🌱' },
        { id: 'mat_aloe', name: 'ว่านหางจระเข้', icon: '🪴' },
        { id: 'mat_lead', name: 'ผ้าตะกั่วอย่างดี', icon: '🧵' },
        { id: 'mat_silk', name: 'ผ้าไหมนุ่ม', icon: '🧣' },
        { id: 'mat_goldthread', name: 'ด้ายทองคำ', icon: '✨' },
        { id: 'mat_chip', name: 'ไมโครชิป PACS', icon: '💻' },
        { id: 'mat_battery', name: 'แบตเตอรี่แรงสูง', icon: '🔋' },
        { id: 'mat_lens', name: 'เลนส์แก้วใส', icon: '🔍' },
        { id: 'mat_crystal', name: 'คริสตัลรังสี', icon: '💠' },
        { id: 'mat_stardust', name: 'ผงดาวนำโชค', icon: '🌟' },
        { id: 'mat_moonstone', name: 'หินพระจันทร์', icon: '🌙' },
        { id: 'mat_pixel', name: 'พิกเซลเรืองแสง', icon: '👾' },
        { id: 'mat_dice', name: 'ลูกเต๋าแห่งโชค', icon: '🎲' },
        { id: 'mat_jade', name: 'หยกเขียวเย็นใจ', icon: '🟢' }
    ];

    const PROF_SKILLS = {
        barista:    { name: 'ช็อตเอสเปรสโซ่', icon: '☕', mult: 1.7, heal: 15, desc: 'โจมตีแรง x1.7 + ฟื้น 15 HP' },
        pharmacist: { name: 'โอสถฟื้นฟู',     icon: '💊', mult: 1.2, heal: 45, desc: 'โจมตี x1.2 + ฟื้น 45 HP' },
        tailor:     { name: 'เกราะผ้าตะกั่ว',  icon: '🛡️', mult: 1.5, heal: 25, desc: 'โจมตี x1.5 + ฟื้น 25 HP' },
        mystic:     { name: 'ลำแสงพยากรณ์',   icon: '🔮', mult: 2.0, heal: 0,  desc: 'โจมตีคริติคอล x2.0' },
        chef:       { name: 'กระทะเหล็กไฟลุก', icon: '🍳', mult: 1.6, heal: 20, desc: 'โจมตีแรง x1.6 + ฟื้น 20 HP' },
        engineer:   { name: 'โอเวอร์คล็อก PACS', icon: '🔧', mult: 2.1, heal: 0, desc: 'โจมตีทะลุเกราะ x2.1' },
        florist:    { name: 'อโรมาบำบัด',     icon: '💐', mult: 1.3, heal: 40, desc: 'โจมตี x1.3 + ฟื้น 40 HP' },
        gamer:      { name: 'คอมโบสุ่มคริ',    icon: '🎮', mult: 2.3, heal: 0,  desc: 'โจมตีสุ่มแรงสุด x2.3' },
        default:    { name: 'ลำแสงเอกซเรย์',  icon: '🩻', mult: 1.6, heal: 15, desc: 'โจมตี x1.6 + ฟื้น 15 HP' }
    };

    let battle = null;
    let bossTierFilter = 'all';

    function injectChallengeStyles() {
        if (document.getElementById('xrayChallengeStyles')) return;
        const st = document.createElement('style');
        st.id = 'xrayChallengeStyles';
        st.textContent = `
            @keyframes chlBossFloat { 0%,100% { transform: translateY(0px); } 50% { transform: translateY(-6px); } }
            @keyframes chlLungePlayer { 0% { transform: translate(0,0) scale(1); } 45% { transform: translate(42px,-22px) scale(1.1); } 100% { transform: translate(0,0) scale(1); } }
            @keyframes chlLungeBoss { 0% { transform: translate(0,0) scale(1); } 45% { transform: translate(-42px,22px) scale(1.1); } 100% { transform: translate(0,0) scale(1); } }
            @keyframes chlHitShake { 0%,100% { transform: translateX(0); filter: none; } 20%,60% { transform: translateX(-7px); filter: brightness(1.8) saturate(2); } 40%,80% { transform: translateX(7px); filter: brightness(1.4); } }
            @keyframes chlDmgPop { 0% { opacity: 0; transform: translate(-50%, 6px) scale(0.7); } 25% { opacity: 1; transform: translate(-50%, -12px) scale(1.15); } 100% { opacity: 0; transform: translate(-50%, -32px) scale(0.95); } }
            .chl-boss-idle { animation: chlBossFloat 2.4s ease-in-out infinite; }
            .chl-lunge-player { animation: chlLungePlayer 0.42s ease-out !important; }
            .chl-lunge-boss { animation: chlLungeBoss 0.42s ease-out !important; }
            .chl-hit { animation: chlHitShake 0.42s ease-in-out !important; }
            .chl-dmg-pop { animation: chlDmgPop 0.9s ease-out forwards; }
        `;
        document.head.appendChild(st);
    }

    function getChallengeState() {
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
                selectedZone: 'cafe'
            };
        }
        if (!st.world.materials) st.world.materials = {};
        if (!st.world.inventory) st.world.inventory = {};
        if (!st.world.rareCollection) st.world.rareCollection = [];
        if (st.world.dailyChallengeDate !== today) {
            st.world.dailyChallengeDate = today;
            st.world.dailyChallengeCount = 0;
        }
        return { st, w: st.world };
    }

    function getPlayerStats(st) {
        const stage = XrayAssistant.getPetStage(st.exp || 0);
        const eqCount = Object.values(st.equipped || {}).filter(Boolean).length;
        const moodBonus = (st.mood || 80) >= 80 ? 5 : 0;
        const maxHp = 90 + (stage.level * 18) + (eqCount * 8);
        const atk = 18 + (stage.level * 6) + (eqCount * 3) + moodBonus;
        const prof = st.world?.profession || 'default';
        const skill = PROF_SKILLS[prof] || PROF_SKILLS.default;
        return { level: stage.level, stage, maxHp, atk, eqCount, skill, name: st.nickname || 'น้อง Xray' };
    }

    function getHpBarColor(pct) {
        if (pct > 50) return 'bg-emerald-500';
        if (pct > 25) return 'bg-amber-400';
        return 'bg-rose-500';
    }

    function injectChallengeUI() {
        injectChallengeStyles();
        const isAdmin = Boolean(typeof currentUser !== 'undefined' && currentUser && currentUser.role === 'admin');
        const worldBtn = document.getElementById('xrayWorldChipBtn');
        const petChip = document.getElementById('xrayPetChipBtn');
        const chipBar = (worldBtn || petChip)?.parentElement;

        if (chipBar && !document.getElementById('xrayChallengeChipBtn')) {
            const btn = document.createElement('button');
            btn.id = 'xrayChallengeChipBtn';
            btn.type = 'button';
            btn.className = 'px-2.5 py-1.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white border border-rose-700 text-[11px] font-bold whitespace-nowrap transition shrink-0 shadow-sm';
            btn.textContent = '⚔️ ล่าบอส';
            btn.onclick = () => XrayChallenge.openModal();

            const anchor = worldBtn || petChip;
            if (anchor && anchor.nextSibling) chipBar.insertBefore(btn, anchor.nextSibling);
            else chipBar.appendChild(btn);
        }

        const cBtn = document.getElementById('xrayChallengeChipBtn');
        if (cBtn) cBtn.classList.toggle('hidden', isAdmin);

        if (!document.getElementById('xrayChallengeModal')) {
            document.body.insertAdjacentHTML('beforeend', `
                <div id="xrayChallengeModal" class="hidden fixed inset-0 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center z-[79] fade-in p-2 sm:p-3 no-print">
                    <div class="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-rose-200 flex flex-col max-h-[92vh] overflow-hidden">
                        <div class="px-5 py-3.5 bg-gradient-to-r from-slate-900 via-rose-950 to-indigo-950 text-white flex items-center justify-between gap-2 shrink-0">
                            <div>
                                <h3 class="font-extrabold text-base flex items-center gap-1.5"><span>⚔️</span> ล่าบอสแผนกรังสี (Challenge)</h3>
                                <p id="challengeHeaderSub" class="text-[11px] text-rose-200 mt-0.5">ชนะรับวัตถุดิบ + EXP + ถ้วยรางวัลโชว์ในบ้าน</p>
                            </div>
                            <button type="button" onclick="XrayChallenge.closeModal()" class="text-slate-300 hover:text-white p-1.5 rounded-xl hover:bg-white/10">✕</button>
                        </div>
                        <div id="challengeModalBody" class="p-3.5 sm:p-4 overflow-y-auto flex-1 bg-white"></div>
                    </div>
                </div>
            `);
        }
    }

    function renderBossSelect() {
        const body = document.getElementById('challengeModalBody');
        if (!body) return;
        const { st, w } = getChallengeState();
        const stats = getPlayerStats(st);
        const remain = Math.max(0, 3 - (w.dailyChallengeCount || 0));

        const sub = document.getElementById('challengeHeaderSub');
        if (sub) sub.textContent = `${stats.name} (Lv.${stats.level} • ATK ${stats.atk} • HP ${stats.maxHp}) • เหลือสิทธิ์วันนี้ ${remain}/3`;

        const tierTabs = [
            { id: 'all', label: `ทั้งหมด (${BOSSES.length})` },
            { id: 't1',  label: 'Lv.1–5' },
            { id: 't2',  label: 'Lv.6–10' },
            { id: 't3',  label: 'Lv.11–15' },
            { id: 't4',  label: 'Lv.16–20' }
        ];
        const tierBarHtml = `<div class="flex gap-1.5 overflow-x-auto pb-2 mb-2">${tierTabs.map(t =>
            `<button type="button" onclick="XrayChallenge.setTierFilter('${t.id}')" class="px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap border transition ${bossTierFilter === t.id ? 'bg-rose-600 text-white border-rose-600 shadow-sm' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-rose-50'}">${t.label}</button>`
        ).join('')}</div>`;

        const filteredBosses = BOSSES.filter(b => {
            if (bossTierFilter === 't1') return b.minLv <= 5;
            if (bossTierFilter === 't2') return b.minLv >= 6 && b.minLv <= 10;
            if (bossTierFilter === 't3') return b.minLv >= 11 && b.minLv <= 15;
            if (bossTierFilter === 't4') return b.minLv >= 16;
            return true;
        });

        const cards = filteredBosses.map(b => {
            const unlocked = stats.level >= b.minLv;
            const disabled = !unlocked || remain <= 0 || (st.hp || 0) <= 0;
            const ownedTrophy = (w.rareCollection || []).find(r => r.id === b.trophy.id);
            return `<div class="p-3 rounded-2xl border ${unlocked ? 'border-slate-200 bg-white' : 'border-slate-200 bg-slate-50 opacity-70'} flex items-center justify-between gap-3">
                <div class="flex items-start gap-2.5 min-w-0">
                    <div class="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0 p-1 overflow-hidden">
                        <div class="scale-50 origin-center">${BOSS_SVGS[b.id] || b.icon}</div>
                    </div>
                    <div class="min-w-0">
                        <div class="font-bold text-xs md:text-sm text-slate-900 flex items-center gap-1.5 flex-wrap">
                            <span>${b.name}</span>
                            <span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">HP ${b.maxHp}</span>
                            ${ownedTrophy ? `<span class="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">${b.trophy.icon} ★${ownedTrophy.count || 1}</span>` : ''}
                        </div>
                        <div class="text-[11px] text-slate-500 mt-0.5">${b.desc}</div>
                        <div class="text-[10px] text-indigo-700 font-semibold mt-1">รางวัล: +${b.expReward} EXP • วัตถุดิบ ${b.matCount} ชิ้น • ${b.trophy.icon} ${b.trophy.name}</div>
                    </div>
                </div>
                <button type="button" onclick="XrayChallenge.startBattle('${b.id}')" ${disabled ? 'disabled' : ''} class="px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition ${disabled ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm'}">
                    ${!unlocked ? `🔒 Lv.${b.minLv}` : (remain <= 0 ? 'ครบ 3 ครั้ง' : '⚔️ ท้าสู้')}
                </button>
            </div>`;
        }).join('');

        body.innerHTML = `
            <div class="mb-3 p-3 rounded-2xl bg-indigo-50/70 border border-indigo-200 text-xs text-indigo-950 flex items-center justify-between gap-2">
                <div>
                    <div class="font-bold">✨ สกิลประจำตัว: ${stats.skill.icon} ${stats.skill.name}</div>
                    <div class="text-[11px] text-indigo-700">${stats.skill.desc} (คูลดาวน์ 2 เทิร์น)</div>
                </div>
                <span class="px-2.5 py-1 rounded-xl bg-white border border-indigo-200 font-extrabold text-indigo-800 shrink-0">${remain}/3 ครั้ง</span>
            </div>
            ${tierBarHtml}
            <div class="space-y-2.5">${cards}</div>
            <p class="text-[11px] text-slate-400 mt-3 text-center">* หากแพ้จะไม่เสีย HP จริงของน้อง และได้รับวัตถุดิบปลอบใจ +1 ชิ้น</p>
        `;
    }

    function renderBattle() {
        const body = document.getElementById('challengeModalBody');
        if (!body || !battle) return;
        const b = battle.boss;
        const pPct = Math.max(0, Math.round((battle.playerHp / battle.playerMaxHp) * 100));
        const bPct = Math.max(0, Math.round((battle.bossHp / b.maxHp) * 100));
        const skillReady = battle.skillCd <= 0;
        const busy = battle.isAnimating;

        const rawPetSvg = (window.XrayAssistant && typeof XrayAssistant.buildPetSvgHtml === 'function')
            ? XrayAssistant.buildPetSvgHtml(battle.petSnapshot)
            : '';
        const petSpriteHtml = rawPetSvg || `<div class="text-5xl">🐾</div>`;
        const bossSpriteHtml = BOSS_SVGS[b.id] || `<div class="text-5xl">${b.icon}</div>`;

        const pAnimCls = battle.playerAnim || '';
        const bAnimCls = battle.bossAnim || 'chl-boss-idle';

        body.innerHTML = `
            <div class="space-y-3">
                <!-- POKEMON-STYLE BATTLE ARENA -->
                <div class="relative w-full h-60 sm:h-64 rounded-2xl overflow-hidden border-2 border-slate-800 shadow-inner select-none bg-gradient-to-b from-sky-200 via-indigo-100 to-emerald-100">
                    <!-- พื้นหลังสนามประลองสไตล์โปเกม่อน -->
                    <svg viewBox="0 0 400 240" preserveAspectRatio="none" class="absolute inset-0 w-full h-full pointer-events-none">
                        <rect x="0" y="0" width="400" height="130" fill="#dbeafe" opacity="0.65"/>
                        <path d="M0 130 Q200 112 400 130 L400 240 L0 240 Z" fill="#dcfce7"/>
                        <path d="M0 130 Q200 112 400 130" fill="none" stroke="#86efac" stroke-width="3"/>
                        <!-- แท่นยืนบอส (ขวาบน) -->
                        <ellipse cx="298" cy="118" rx="74" ry="19" fill="#bbf7d0" stroke="#4ade80" stroke-width="3"/>
                        <ellipse cx="298" cy="118" rx="56" ry="12" fill="#86efac" opacity="0.5"/>
                        <!-- แท่นยืนตัวน้อง (ซ้ายล่าง) -->
                        <ellipse cx="105" cy="212" rx="84" ry="22" fill="#bbf7d0" stroke="#4ade80" stroke-width="3"/>
                        <ellipse cx="105" cy="212" rx="64" ry="14" fill="#86efac" opacity="0.5"/>
                    </svg>

                    <!-- HUD บอส (ซ้ายบน) -->
                    <div class="absolute top-2.5 left-2.5 z-20 w-[52%] max-w-[215px] bg-white/95 backdrop-blur-sm rounded-xl rounded-br-3xl border-2 border-slate-800 px-3 py-1.5 shadow-md">
                        <div class="flex items-center justify-between gap-1 text-[11px] font-extrabold text-slate-900">
                            <span class="truncate">${b.name}</span>
                            <span class="text-rose-600 shrink-0">Lv.${b.minLv}</span>
                        </div>
                        <div class="flex items-center gap-1.5 mt-1">
                            <span class="text-[9px] font-black text-amber-600">HP</span>
                            <div class="flex-1 h-2.5 rounded-full bg-slate-200 border border-slate-400 overflow-hidden">
                                <div class="h-full ${getHpBarColor(bPct)} transition-all duration-300" style="width:${bPct}%"></div>
                            </div>
                        </div>
                        <div class="text-right text-[10px] font-mono font-bold text-slate-600 mt-0.5">${Math.max(0, battle.bossHp)} / ${b.maxHp}</div>
                    </div>

                    <!-- ตัวมอนสเตอร์บอส (ขวาบน) -->
                    <div class="absolute top-5 right-6 sm:right-10 z-10 flex flex-col items-center">
                        ${battle.bossPopup ? `<div class="chl-dmg-pop absolute -top-2 left-1/2 z-30 font-black text-base text-rose-600 drop-shadow-[0_1px_1px_rgba(255,255,255,0.95)] whitespace-nowrap">${escapeHTML(battle.bossPopup)}</div>` : ''}
                        <div class="${bAnimCls} transition-opacity ${battle.bossHp <= 0 ? 'opacity-25 grayscale' : ''}">
                            ${bossSpriteHtml}
                        </div>
                    </div>

                    <!-- ตัวน้องผู้เล่น (ซ้ายล่าง) -->
                    <div class="absolute bottom-3 left-7 sm:left-12 z-10 flex flex-col items-center">
                        ${battle.playerPopup ? `<div class="chl-dmg-pop absolute -top-4 left-1/2 z-30 font-black text-base ${battle.playerPopup.startsWith('+') ? 'text-emerald-600' : 'text-rose-600'} drop-shadow-[0_1px_1px_rgba(255,255,255,0.95)] whitespace-nowrap">${escapeHTML(battle.playerPopup)}</div>` : ''}
                        <div class="${pAnimCls} scale-105 origin-bottom ${battle.playerHp <= 0 ? 'opacity-30 grayscale' : ''}">
                            ${petSpriteHtml}
                        </div>
                    </div>

                    <!-- HUD ตัวน้อง (ขวาล่าง) -->
                    <div class="absolute bottom-2.5 right-2.5 z-20 w-[52%] max-w-[215px] bg-white/95 backdrop-blur-sm rounded-xl rounded-tl-3xl border-2 border-slate-800 px-3 py-1.5 shadow-md">
                        <div class="flex items-center justify-between gap-1 text-[11px] font-extrabold text-slate-900">
                            <span class="truncate">${escapeHTML(battle.stats.name)}</span>
                            <span class="text-indigo-600 shrink-0">Lv.${battle.stats.level}</span>
                        </div>
                        <div class="flex items-center gap-1.5 mt-1">
                            <span class="text-[9px] font-black text-amber-600">HP</span>
                            <div class="flex-1 h-2.5 rounded-full bg-slate-200 border border-slate-400 overflow-hidden">
                                <div class="h-full ${getHpBarColor(pPct)} transition-all duration-300" style="width:${pPct}%"></div>
                            </div>
                        </div>
                        <div class="text-right text-[10px] font-mono font-bold text-slate-600 mt-0.5">${Math.max(0, battle.playerHp)} / ${battle.playerMaxHp}</div>
                    </div>
                </div>

                <!-- กล่องข้อความสไตล์โปเกม่อน -->
                <div class="p-3 rounded-2xl bg-slate-900 text-slate-100 border-2 border-slate-700 text-xs space-y-1 min-h-[68px] max-h-24 overflow-y-auto font-mono shadow-inner">
                    ${battle.logs.slice(-3).map(l => `<div>▸ ${escapeHTML(l)}</div>`).join('')}
                </div>

                <!-- ปุ่มคำสั่งต่อสู้ -->
                ${battle.finished ? `
                    <button type="button" onclick="XrayChallenge.backToLobby()" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition shadow">
                        กลับหน้าเลือกบอส
                    </button>
                ` : `
                    <div class="grid grid-cols-3 gap-2">
                        <button type="button" onclick="XrayChallenge.doTurn('attack')" ${busy ? 'disabled' : ''} class="py-2.5 px-2 rounded-xl font-bold text-xs transition shadow-sm ${busy ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-rose-600 hover:bg-rose-700 text-white'}">
                            ⚔️ โจมตี
                        </button>
                        <button type="button" onclick="XrayChallenge.doTurn('skill')" ${(!skillReady || busy) ? 'disabled' : ''} class="py-2.5 px-2 rounded-xl font-bold text-xs transition shadow-sm ${(skillReady && !busy) ? 'bg-indigo-600 hover:bg-indigo-700 text-white' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}">
                            ${battle.stats.skill.icon} ${skillReady ? 'สกิลอาชีพ' : `รอ ${battle.skillCd} เทิร์น`}
                        </button>
                        <button type="button" onclick="XrayChallenge.doTurn('defend')" ${busy ? 'disabled' : ''} class="py-2.5 px-2 rounded-xl font-bold text-xs transition shadow-sm ${busy ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 text-white'}">
                            🛡️ ป้องกัน+ฮีล
                        </button>
                    </div>
                `}
            </div>
        `;
    }

    function finishBattle(won) {
        battle.finished = true;
        battle.isAnimating = false;
        battle.playerAnim = '';
        battle.bossAnim = '';
        battle.playerPopup = '';
        battle.bossPopup = '';

        const { st, w } = getChallengeState();
        w.dailyChallengeCount = (w.dailyChallengeCount || 0) + 1;
        const b = battle.boss;

        if (won) {
            const drops = [];
            for (let i = 0; i < b.matCount; i++) {
                const m = MAT_POOL[Math.floor(Math.random() * MAT_POOL.length)];
                w.materials[m.id] = (w.materials[m.id] || 0) + 1;
                drops.push(`${m.icon}${m.name}`);
            }
            const existingTrophy = w.rareCollection.find(r => r.id === b.trophy.id);
            let trophyMsg = '';
            if (!existingTrophy) {
                w.rareCollection.push({ id: b.trophy.id, name: b.trophy.name, icon: b.trophy.icon, count: 1 });
                trophyMsg = ` และปลดล็อกถ้วย "${b.trophy.icon} ${b.trophy.name}" ลงห้องโชว์แล้ว!`;
            } else {
                existingTrophy.count = (existingTrophy.count || 1) + 1;
                trophyMsg = ` และอัปเกรด "${b.trophy.icon} ${b.trophy.name}" เป็น ★${existingTrophy.count}!`;
            }
            const oldLv = XrayAssistant.getPetStage(st.exp || 0).level;
            st.exp = (st.exp || 0) + b.expReward;
            const newStage = XrayAssistant.getPetStage(st.exp);
            XrayAssistant.savePetState(st);
            XrayAssistant.triggerEmote('happy', '🏆');
            if (newStage.level > oldLv) {
                setTimeout(() => showToast(`🎉 ${st.nickname || 'น้อง Xray'} เติบโตเป็น "${newStage.icon} Lv.${newStage.level} ${newStage.name}" แล้ว!`, 'success'), 900);
            }
            battle.logs.push(`🎉 ชนะ ${b.name}! ได้รับ +${b.expReward} EXP, วัตถุดิบ ${drops.join(', ')}${trophyMsg}`);
            showToast(`🏆 ชนะ ${b.name}! +${b.expReward} EXP${trophyMsg}`, 'success');
        } else {
            const m = MAT_POOL[Math.floor(Math.random() * MAT_POOL.length)];
            w.materials[m.id] = (w.materials[m.id] || 0) + 1;
            st.exp = (st.exp || 0) + 10;
            XrayAssistant.savePetState(st);
            battle.logs.push(`💪 พ่ายแพ้แต่ไม่เป็นไร! ได้รับ +10 EXP และวัตถุดิบปลอบใจ ${m.icon}${m.name}`);
            showToast(`💪 สู้เต็มที่แล้ว! รับ +10 EXP และ ${m.icon}${m.name} ปลอบใจ`, 'warning');
        }
        renderBattle();
    }

    window.XrayChallenge = {
        openModal() {
            if (typeof currentUser !== 'undefined' && currentUser && currentUser.role === 'admin') {
                showToast('โหมดล่าบอสสงวนไว้สำหรับบัญชีพนักงาน (User) ครับ', 'warning');
                return;
            }
            injectChallengeUI();
            document.getElementById('xrayChatWindow')?.classList.add('hidden');
            document.getElementById('xrayPetModal')?.classList.add('hidden');
            document.getElementById('xrayWorldModal')?.classList.add('hidden');
            battle = null;
            renderBossSelect();
            document.getElementById('xrayChallengeModal')?.classList.remove('hidden');
        },
        closeModal() {
            battle = null;
            document.getElementById('xrayChallengeModal')?.classList.add('hidden');
        },
        backToLobby() {
            battle = null;
            renderBossSelect();
        },
        setTierFilter(tier) {
            bossTierFilter = tier || 'all';
            renderBossSelect();
        },
        startBattle(bossId) {
            const boss = BOSSES.find(b => b.id === bossId);
            if (!boss) return;
            const { st, w } = getChallengeState();
            if ((st.hp || 0) <= 0) { showToast('น้องตุยอยู่ ต้องชุบชีวิตก่อนนะครับ!', 'error'); return; }
            if ((w.dailyChallengeCount || 0) >= 3) { showToast('ครบสิทธิ์ล่าบอส 3 ครั้งสำหรับวันนี้แล้วครับ', 'warning'); return; }
            const stats = getPlayerStats(st);
            if (stats.level < boss.minLv) { showToast(`ต้องมีเลเวลอย่างน้อย Lv.${boss.minLv}`, 'warning'); return; }

            battle = {
                boss,
                stats,
                petSnapshot: { ...st, hp: 100 },
                bossHp: boss.maxHp,
                playerHp: stats.maxHp,
                playerMaxHp: stats.maxHp,
                skillCd: 0,
                isAnimating: false,
                playerAnim: '',
                bossAnim: 'chl-boss-idle',
                playerPopup: '',
                bossPopup: '',
                finished: false,
                logs: [`⚔️ ${stats.name} เผชิญหน้ากับ ${boss.name}!`]
            };
            renderBattle();
        },
        doTurn(action) {
            if (!battle || battle.finished || battle.isAnimating) return;
            const currentBattle = battle;
            const { boss, stats } = currentBattle;
            currentBattle.isAnimating = true;
            currentBattle.playerPopup = '';
            currentBattle.bossPopup = '';
            let dmgReduction = 1;

            // 1. เทิร์นฝั่งตัวน้อง
            if (action === 'attack') {
                const dmg = Math.round(stats.atk * (0.9 + Math.random() * 0.25));
                currentBattle.bossHp -= dmg;
                currentBattle.playerAnim = 'chl-lunge-player';
                currentBattle.bossAnim = 'chl-hit';
                currentBattle.bossPopup = `-${dmg}`;
                currentBattle.logs.push(`⚔️ ${stats.name} โจมตีใส่ ${boss.name} (-${dmg} HP)`);
            } else if (action === 'skill') {
                if (currentBattle.skillCd > 0) { currentBattle.isAnimating = false; return; }
                const dmg = Math.round(stats.atk * stats.skill.mult * (0.95 + Math.random() * 0.15));
                currentBattle.bossHp -= dmg;
                currentBattle.skillCd = 3;
                currentBattle.playerAnim = 'chl-lunge-player';
                currentBattle.bossAnim = 'chl-hit';
                currentBattle.bossPopup = `-${dmg}!`;
                let healTxt = '';
                if (stats.skill.heal > 0) {
                    currentBattle.playerHp = Math.min(currentBattle.playerMaxHp, currentBattle.playerHp + stats.skill.heal);
                    currentBattle.playerPopup = `+${stats.skill.heal} HP`;
                    healTxt = ` และฟื้น +${stats.skill.heal} HP`;
                }
                currentBattle.logs.push(`${stats.skill.icon} ใช้ "${stats.skill.name}" ทำดาเมจ -${dmg} HP${healTxt}!`);
            } else if (action === 'defend') {
                dmgReduction = 0.4;
                const heal = Math.round(currentBattle.playerMaxHp * 0.18);
                currentBattle.playerHp = Math.min(currentBattle.playerMaxHp, currentBattle.playerHp + heal);
                currentBattle.playerAnim = 'xray-happy';
                currentBattle.bossAnim = 'chl-boss-idle';
                currentBattle.playerPopup = `+${heal} HP`;
                currentBattle.logs.push(`🛡️ ตั้งรับลดดาเมจ 60% และฟื้นฟู +${heal} HP`);
            }
            renderBattle();

            // 2. รอแอนิเมชันจบ 550ms แล้วให้บอสสวนกลับ
            setTimeout(() => {
                if (battle !== currentBattle || currentBattle.finished) return;
                if (currentBattle.bossHp <= 0) {
                    finishBattle(true);
                    return;
                }

                const bossDmg = Math.max(4, Math.round(boss.atk * (0.85 + Math.random() * 0.3) * dmgReduction));
                currentBattle.playerHp -= bossDmg;
                currentBattle.bossAnim = 'chl-lunge-boss';
                currentBattle.playerAnim = 'chl-hit';
                currentBattle.bossPopup = '';
                currentBattle.playerPopup = `-${bossDmg}`;
                currentBattle.logs.push(`${boss.icon} ${boss.name} สวนกลับ (-${bossDmg} HP)`);
                if (currentBattle.skillCd > 0) currentBattle.skillCd -= 1;
                renderBattle();

                setTimeout(() => {
                    if (battle !== currentBattle || currentBattle.finished) return;
                    if (currentBattle.playerHp <= 0) {
                        finishBattle(false);
                        return;
                    }
                    currentBattle.isAnimating = false;
                    currentBattle.playerAnim = '';
                    currentBattle.bossAnim = 'chl-boss-idle';
                    currentBattle.playerPopup = '';
                    currentBattle.bossPopup = '';
                    renderBattle();
                }, 520);
            }, 550);
        }
    };

    function attachChallenge() {
        if (!window.XrayAssistant || window.XrayAssistant._challengeAttached) return;
        window.XrayAssistant._challengeAttached = true;

        const origShow = XrayAssistant.show.bind(XrayAssistant);
        XrayAssistant.show = function () { origShow(); injectChallengeUI(); };

        const origHide = XrayAssistant.hide.bind(XrayAssistant);
        XrayAssistant.hide = function () { XrayChallenge.closeModal(); origHide(); };

        const origToggle = XrayAssistant.toggle.bind(XrayAssistant);
        XrayAssistant.toggle = function () { origToggle(); injectChallengeUI(); };

        injectChallengeUI();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', attachChallenge);
    } else {
        attachChallenge();
    }
})();