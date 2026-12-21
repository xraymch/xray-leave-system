// =========================================================================
// LMS QA & SYSTEM HEALTH MODULE (v1.6.4 Ready)
// Daily/Weekly Checklist + Auto-Test & Calibration + 7-Day Cloud Estimator
// Zero Extra Firestore Reads (Computes from active Admin state)
// =========================================================================

window.LMS_QA = {
    lastCalibrationResult: null,

    renderAll() {
        const root = document.getElementById('qaModuleRoot');
        if (!root || !currentUser || currentUser.role !== 'admin') return;

        root.innerHTML = `
            <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-200">
                <div>
                    <h3 class="text-lg md:text-xl font-extrabold text-slate-900 flex items-center gap-2">
                        <span>🩺</span> QA & ตรวจสอบสุขภาพระบบ (Calibration)
                    </h3>
                    <p class="text-xs text-slate-500 mt-0.5">
                        เช็กลิสต์ประจำวัน/สัปดาห์ • สอบเทียบความถูกต้องฐานข้อมูล • ประเมินโควตา Cloud (ไม่เสีย Reads เพิ่ม)
                    </p>
                </div>
                <div class="flex flex-wrap gap-2">
                    <button type="button" onclick="LMS_QA.runCalibration(true)" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs md:text-sm font-bold transition shadow-sm flex items-center gap-1.5">
                        <span>🔬</span> Run Calibration
                    </button>
                    <button type="button" onclick="LMS_QA.exportQAReport()" class="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs md:text-sm font-bold transition shadow-sm flex items-center gap-1.5">
                        <span>📄</span> Export ใบ QA (.txt)
                    </button>
                </div>
            </div>

            <!-- 1. Daily & Weekly Checklists -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div class="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    <h4 class="font-extrabold text-slate-800 text-sm mb-3 flex items-center gap-2">
                        <span class="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
                        Daily Checklist (ตรวจประจำวัน)
                    </h4>
                    <div id="qaDailyList" class="space-y-2.5"></div>
                </div>
                <div class="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    <h4 class="font-extrabold text-slate-800 text-sm mb-3 flex items-center gap-2">
                        <span class="w-2.5 h-2.5 rounded-full bg-teal-500"></span>
                        Weekly Checklist (ตรวจประจำสัปดาห์ • รอบวันอาทิตย์)
                    </h4>
                    <div id="qaWeeklyList" class="space-y-2.5"></div>
                </div>
            </div>

            <!-- 2. Auto-Test & Data Calibration -->
            <div class="bg-white rounded-2xl border-2 border-indigo-100 p-4 md:p-5 shadow-sm">
                <div class="flex flex-wrap justify-between items-center gap-2 mb-4">
                    <div>
                        <h4 class="font-extrabold text-indigo-950 text-sm md:text-base flex items-center gap-2">
                            <span>⚙️</span> ผลการสอบเทียบข้อมูล & Auto-Test (Data Calibration)
                        </h4>
                        <p id="qaCalibTimestamp" class="text-[11px] text-slate-500 mt-0.5">ยังไม่ได้รันการสอบเทียบ</p>
                    </div>
                    <div id="qaCalibSummaryBadge"></div>
                </div>
                <div id="qaCalibrationBody" class="space-y-3"></div>
            </div>

            <!-- 3. 7-Day Cloud Quota Estimator -->
            <div class="bg-slate-50 rounded-2xl border border-slate-200 p-4 md:p-5">
                <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
                    <div>
                        <h4 class="font-extrabold text-slate-900 text-sm md:text-base flex items-center gap-2">
                            <span>☁️</span> กราฟประเมินการใช้โควตา Cloud ย้อนหลัง 7 วัน (Estimator)
                        </h4>
                        <p class="text-[11px] text-slate-500 mt-0.5">
                            ประเมินจากประวัติการล็อกอินและทำรายการใน System Logs เทียบกับเพดานฟรี (50K Reads / 20K Writes ต่อวัน)
                        </p>
                    </div>
                    <span class="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-600">
                        🟢 &lt;50% | 🟡 50–80% | 🔴 &gt;80%
                    </span>
                </div>
                <div id="qaCloudChartArea" class="grid grid-cols-1 lg:grid-cols-2 gap-5"></div>
            </div>
        `;

        try {
            this.renderChecklists();
            this.runCalibration(false);
            this.renderQuotaChart();
        } catch (err) {
            console.error('LMS_QA render error:', err);
            root.innerHTML = `
                <div class="p-5 rounded-2xl bg-rose-50 border-2 border-rose-200 text-rose-900 space-y-2">
                    <div class="font-extrabold text-sm">🔴 โมดูล QA พบข้อผิดพลาดระหว่างประมวลผล</div>
                    <div class="text-xs font-mono bg-white p-3 rounded-xl border border-rose-200 text-rose-700 break-all">${escapeHTML(err?.message || String(err))}</div>
                    <button type="button" onclick="LMS_QA.renderAll()" class="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold">🔄 ลองโหลดใหม่</button>
                </div>
            `;
        }
    },

    // =========================================================================
    // 1. DAILY & WEEKLY CHECKLISTS
    // =========================================================================
    renderChecklists() {
        const todayStr = getLocalDateStr();
        const dailyEl = document.getElementById('qaDailyList');
        const weeklyEl = document.getElementById('qaWeeklyList');
        if (!dailyEl || !weeklyEl) return;

        // --- Daily Items ---
        const isOnline = navigator.onLine;
        const isClockSynced = serverClockAnchor && serverClockAnchor.isSynced;
        const offsetSec = (typeof cachedServerOffsetMs === 'number') ? (cachedServerOffsetMs / 1000).toFixed(1) : '0.0';
        const overduePending = (db.leaves || []).filter(l => l.status === 'pending' && (l.date || '') < todayStr);
        const unresolvedAlerts = (db.securityAlerts || []).filter(a => !a.resolved);
        const inactiveUsers = (db.users || []).filter(u => u.role !== 'admin' && !isUserActivated(u));

        const missingScripts = [];
        if (typeof XrayML === 'undefined') missingScripts.push('xray-nlp.js');
        if (typeof XrayAssistant === 'undefined') missingScripts.push('xray-pet.js');
        if (typeof XrayBrain === 'undefined') missingScripts.push('xray-brain.js');
        if (typeof XrayWorld === 'undefined') missingScripts.push('xray-world.js');
        if (typeof LMS_EBOOK === 'undefined') missingScripts.push('lms-ebook.js');
        if (typeof LMS_ANALYTICS === 'undefined') missingScripts.push('lms-analytics.js');
        if (typeof LMS_ACCESS === 'undefined') missingScripts.push('lms-access.js');
        if (typeof LMS_ANNOUNCEMENTS === 'undefined') missingScripts.push('lms-announcements.js');


        const hasDeltaSync = typeof DeltaCache !== 'undefined' && Boolean(window.indexedDB);
        const curEpoch = db.settings.cacheEpoch || 1;

        const hasBackupUrl = typeof SHEET_MIRROR_URL !== 'undefined' && Boolean(SHEET_MIRROR_URL) && !SHEET_MIRROR_URL.includes('วาง_URL');
        const isFailoverActive = typeof isPrimaryCloudDown !== 'undefined' && isPrimaryCloudDown === true;

        const dailyItems = [
            {
                status: isOnline && isClockSynced ? 'pass' : (!isOnline ? 'fail' : 'warn'),
                title: 'เครือข่าย & ซิงก์เวลาเซิร์ฟเวอร์ (UTC+7)',
                detail: !isOnline
                    ? `ออฟไลน์ (ใช้แคชส่วนต่างเวลา ${offsetSec} วินาที)`
                    : (isClockSynced ? `ออนไลน์ • เวลาตรงกับเซิร์ฟเวอร์ไทย (Offset ${offsetSec}s)` : `ออนไลน์ • รอซิงก์เวลา (ใช้แคช ${offsetSec}s)`),
                actionHtml: (isOnline && !isClockSynced) ? `<button type="button" onclick="LMS_QA.autoFixClock()" class="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[11px] font-bold">🔄 Auto-Fix ซิงก์เวลา</button>` : ''
            },
            {
                status: !hasBackupUrl ? 'fail' : (isFailoverActive ? 'warn' : 'pass'),
                title: 'ระบบคลาวด์คู่สำรองฉุกเฉิน (Dual-Cloud Failover)',
                detail: !hasBackupUrl
                    ? 'ยังไม่ได้เชื่อมต่อ URL ของ Cloud สำรอง (Apps Script)'
                    : (isFailoverActive
                        ? '⚠️ โหมดฉุกเฉิน: กำลังทำงานบน Cloud สำรอง (ระบบกำลังตรวจเช็กและรอซิงก์คืนทุก 20 วินาที)'
                        : 'พร้อมใช้งานปกติ (Cloud หลัก Firebase ออนไลน์ + เชื่อมต่อ Cloud สำรองแล้ว)'),
                actionHtml: (hasBackupUrl && typeof reconcileBackupToPrimary === 'function')
                    ? `<button type="button" onclick="LMS_QA.manualResyncDualCloud()" class="px-2.5 py-1 ${isFailoverActive ? 'bg-amber-500 hover:bg-amber-600 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'} rounded-lg text-[11px] font-bold">☁️ ตรวจซิงก์คืน</button>`
                    : ''
            },
            {
                status: hasDeltaSync ? 'pass' : 'warn',
                title: 'ระบบประหยัดโควต้า Delta Sync (IndexedDB)',
                detail: hasDeltaSync
                    ? `ทำงานปกติ (Cache Epoch: ${curEpoch})`
                    : 'เบราว์เซอร์ไม่รองรับ IndexedDB (สลับใช้ Auto-Fallback)',
                actionHtml: (hasDeltaSync && typeof forceFullResyncFromCloud === 'function')
                    ? `<button type="button" onclick="forceFullResyncFromCloud()" class="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg text-[11px] font-bold">🔄 รีซิงก์แคช</button>`
                    : ''
            },
            {
                status: missingScripts.length === 0 ? 'pass' : 'fail',
                title: 'ความสมบูรณ์ของสคริปต์เสริม (Script Health)',
                detail: missingScripts.length === 0 ? 'โหลดครบทั้ง 8 โมดูล (NLP, Pet, Brain, World, eBook, Analytics, Access, Announcements)' : `โหลดไม่สำเร็จ: ${missingScripts.join(', ')}`,
                actionHtml: missingScripts.length === 0 ? '' : `<button type="button" onclick="location.reload()" class="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[11px] font-bold">🔄 รีเฟรช</button>`
            },
            {
                status: overduePending.length === 0 ? 'pass' : 'warn',
                title: 'ใบลาค้างอนุมัติ (เลยวันลาแล้ว)',
                detail: overduePending.length === 0 ? 'ไม่มีใบลาค้างอนุมัติย้อนหลัง' : `พบ ${overduePending.length} รายการที่เลยวันลาแล้วแต่ยังรออนุมัติ`,
                actionHtml: overduePending.length === 0 ? '' : `<button type="button" onclick="switchAdminTab('approvals')" class="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-[11px] font-bold">ไปหน้าอนุมัติ →</button>`
            },
            {
                status: unresolvedAlerts.length === 0 ? 'pass' : 'fail',
                title: 'แจ้งเตือนความปลอดภัย (Security Alerts)',
                detail: unresolvedAlerts.length === 0 ? 'เคลียร์แจ้งเตือนครบทุกรายการแล้ว' : `มี ${unresolvedAlerts.length} รายการที่ยังไม่ได้รับทราบ/จัดการ`,
                actionHtml: unresolvedAlerts.length === 0 ? '' : `<button type="button" onclick="switchAdminTab('security')" class="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[11px] font-bold">ตรวจสอบ →</button>`
            },
            {
                status: inactiveUsers.length === 0 ? 'pass' : 'warn',
                title: 'บัญชีสมัครใหม่รอเปิดใช้งาน (Activate)',
                detail: inactiveUsers.length === 0 ? 'ไม่มีบัญชีค้างรอ Activate' : `มี ${inactiveUsers.length} บัญชีที่รอตั้งโควต้าและ Activate`,
                actionHtml: inactiveUsers.length === 0 ? '' : `<button type="button" onclick="switchAdminTab('users')" class="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-[11px] font-bold">จัดการผู้ใช้ →</button>`
            }
        ];

        // --- Weekly Items ---
        const jsonDue = isWeeklySundayBackupDue(db.settings.lastJsonBackupDate);
        const logsDue = isWeeklySundayBackupDue(db.settings.lastLogsBackupDate);
        const cloudVer = db.settings.latestVersion || APP_VERSION;
        const verMatched = String(cloudVer) === String(APP_VERSION);

        const weeklyItems = [
            {
                status: !jsonDue ? 'pass' : 'fail',
                title: 'สำรองฐานข้อมูลประจำสัปดาห์ (Backup JSON)',
                detail: db.settings.lastJsonBackupDate
                    ? `สำรองล่าสุด: ${formatDateStr(db.settings.lastJsonBackupDate)} ${jsonDue ? '(ถึงรอบสำรองใหม่แล้ว)' : '(ครบตามรอบแล้ว)'}`
                    : 'ยังไม่มีประวัติการสำรองข้อมูล',
                actionHtml: `<button type="button" onclick="LMS_QA.quickBackupJson()" class="px-2.5 py-1 ${jsonDue ? 'bg-rose-600 hover:bg-rose-700' : 'bg-blue-600 hover:bg-blue-700'} text-white rounded-lg text-[11px] font-bold">💾 Backup ทันที</button>`
            },
            {
                status: !logsDue ? 'pass' : 'warn',
                title: 'ส่งออกบันทึกระบบประจำสัปดาห์ (Export Logs)',
                detail: db.settings.lastLogsBackupDate
                    ? `ส่งออกล่าสุด: ${formatDateStr(db.settings.lastLogsBackupDate)} ${logsDue ? '(ถึงรอบส่งออกใหม่แล้ว)' : '(ครบตามรอบแล้ว)'}`
                    : 'ยังไม่มีประวัติการส่งออก Logs',
                actionHtml: `<button type="button" onclick="LMS_QA.quickExportLogs()" class="px-2.5 py-1 ${logsDue ? 'bg-amber-500 hover:bg-amber-600' : 'bg-emerald-600 hover:bg-emerald-700'} text-white rounded-lg text-[11px] font-bold">📄 Export Logs</button>`
            },
            {
                status: verMatched ? 'pass' : 'warn',
                title: 'ความตรงกันของเวอร์ชัน (Version Sync)',
                detail: `ไฟล์ปัจจุบัน v${APP_VERSION} | เวอร์ชันบน Cloud v${cloudVer}`,
                actionHtml: verMatched ? '' : `<button type="button" onclick="LMS_QA.autoFixVersion()" class="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[11px] font-bold">🚀 ประกาศ v${APP_VERSION}</button>`
            }
        ];

        const renderItem = (item) => {
            const styles = {
                pass: { bg: 'bg-white border-emerald-200', badge: 'bg-emerald-100 text-emerald-800', icon: '🟢 PASS' },
                warn: { bg: 'bg-amber-50/70 border-amber-200', badge: 'bg-amber-100 text-amber-800', icon: '🟡 WARN' },
                fail: { bg: 'bg-rose-50/70 border-rose-200', badge: 'bg-rose-100 text-rose-800', icon: '🔴 FAIL' }
            }[item.status];

            return `
                <div class="p-3 rounded-xl border ${styles.bg} flex items-center justify-between gap-2.5">
                    <div class="min-w-0">
                        <div class="flex items-center gap-1.5 flex-wrap">
                            <span class="px-1.5 py-0.5 rounded text-[10px] font-extrabold ${styles.badge}">${styles.icon}</span>
                            <span class="font-bold text-slate-800 text-xs">${escapeHTML(item.title)}</span>
                        </div>
                        <p class="text-[11px] text-slate-600 mt-1">${escapeHTML(item.detail)}</p>
                    </div>
                    <div class="shrink-0">${item.actionHtml}</div>
                </div>
            `;
        };

        dailyEl.innerHTML = dailyItems.map(renderItem).join('');
        weeklyEl.innerHTML = weeklyItems.map(renderItem).join('');
    },

    async autoFixClock() {
        await initServerClockSync();
        this.renderChecklists();
        showToast('ซิงก์เวลาเซิร์ฟเวอร์เรียบร้อยแล้ว', 'success');
    },

    async manualResyncDualCloud() {
        if (typeof reconcileBackupToPrimary !== 'function') return;
        await reconcileBackupToPrimary(false);
        this.renderChecklists();
    },

    async quickBackupJson() {
        await backupData();
        setTimeout(() => this.renderChecklists(), 500);
    },

    quickExportLogs() {
        exportLogsToTxt();
        setTimeout(() => this.renderChecklists(), 500);
    },

    async autoFixVersion() {
        db.settings.latestVersion = APP_VERSION;
        try {
            await fsSaveSettings();
            addLog(`[QA-FIX] ปรับเวอร์ชันบน Cloud ให้ตรงกับไฟล์ v${APP_VERSION}`, 'memo');
            showToast(`ประกาศเวอร์ชัน v${APP_VERSION} สำเร็จ`, 'success');
            this.renderChecklists();
        } catch (err) { return; }
    },

    // =========================================================================
    // 2. AUTO-TEST & DATA CALIBRATION (9 CHECKS)
    // =========================================================================
    async runCalibration(showNotify = false) {
        const useProgress = Boolean(showNotify && window.ProcessProgress);
        const stepProgress = async (pct, msg) => {
            if (!useProgress) return;
            ProcessProgress.update(pct, msg);
            await new Promise(r => setTimeout(r, 80));
        };

        if (useProgress) {
            ProcessProgress.open({
                title: 'กำลังสอบเทียบฐานข้อมูล (Data Calibration)',
                subtitle: 'กำลังเตรียมชุดทดสอบสูตรคำนวณหลัก...',
                icon: '🔬',
                theme: 'indigo'
            });
        }

        try {
            const todayStr = getLocalDateStr();
            const currYearStr = String(getSystemDateObj().getFullYear());
            const currMonthStr = todayStr.slice(0, 7);
            const userMap = new Map((db.users || []).map(u => [u.id, u]));

            // 2.1 Unit Self-Test (Formula Verification)
            await stepProgress(12, '1/9 ทดสอบสูตรคำนวณหลัก (รอบพักร้อน & ล็อค 12:00 น.)...');
            const testCyc1 = getAnnualCycle('2026-04-30');
            const testCyc2 = getAnnualCycle('2026-05-01');
            const unitTestsPassed =
                testCyc1.startStr === '2025-05-01' && testCyc1.endStr === '2026-04-30' &&
                testCyc2.startStr === '2026-05-01' && testCyc2.endStr === '2027-04-30' &&
                isLeaveLockedForUser('2020-01-01') === true &&
                isLeaveLockedForUser('2099-12-31') === false;

            // 2.2 Duplicate / Over-1-day Leaves
            await stepProgress(24, '2/9 ตรวจสอบใบลาซ้ำซ้อนและยอดรวมเกิน 1 วัน...');
            const dayUserGroups = {};
            (db.leaves || []).forEach(l => {
                const key = `${l.userId}__${l.date}`;
                if (!dayUserGroups[key]) dayUserGroups[key] = [];
                dayUserGroups[key].push(l);
            });
            const duplicateIssues = [];
            Object.values(dayUserGroups).forEach(arr => {
                const sumAmt = arr.reduce((s, x) => s + Number(x.amount), 0);
                if (arr.length > 1 || sumAmt > 1) {
                    duplicateIssues.push({ leaves: arr, sumAmt });
                }
            });

            // 2.3 Holiday / Sunday Conflicts
            await stepProgress(36, '3/9 ตรวจสอบใบลาตรงวันอาทิตย์และวันหยุดนักขัตฤกษ์...');
            const holidayIssues = (db.leaves || []).filter(l => isSundayOrHoliday(l.date).isBlocked);

            // 2.4 Saturday Over 0.5 Day Rule
            await stepProgress(48, '4/9 ตรวจสอบใบลาวันเสาร์ที่เกิน 0.5 วัน...');
            const saturdayOverIssues = (db.leaves || []).filter(l =>
                typeof isSaturdayDate === 'function' && isSaturdayDate(l.date) && Number(l.amount) > 0.5
            );

            // 2.5 Future-Approved Leaves Rule
            await stepProgress(58, '5/9 ตรวจสอบใบลาที่ถูกอนุมัติล่วงหน้าก่อนถึงวันจริง...');
            const futureApprovedIssues = (db.leaves || []).filter(l =>
                l.status === 'approved' && (l.date || '') > todayStr
            );

            // 2.6 User Name Mismatch (Auto-Fixable)
            await stepProgress(68, '6/9 ตรวจสอบความตรงกันของชื่อพนักงานในใบลาเก่า...');
            const nameMismatchLeaves = (db.leaves || []).filter(l => {
                const u = userMap.get(l.userId);
                return u && u.name !== l.userName;
            });

            // 2.7 Orphan Leaves (userId deleted)
            await stepProgress(78, '7/9 ตรวจสอบข้อมูลใบลาที่ไม่มีเจ้าของ (Orphan Records)...');
            const orphanLeaves = (db.leaves || []).filter(l => !userMap.has(l.userId));

            // 2.8 Negative Quota / Over MQL-AQL Audit
            await stepProgress(88, '8/9 ตรวจสอบยอดวันลาติดลบและเพดาน MQL / AQL...');
            const quotaIssues = [];
            (db.users || []).filter(u => u.role !== 'admin' && isUserActivated(u)).forEach(u => {
                const remGen = getUserQuotaLimit(u.id, 't_general', todayStr) - getUserUsedLeave(u.id, 't_general', ['approved'], todayStr);
                const remAnn = getUserQuotaLimit(u.id, 't_annual', todayStr) - getUserUsedLeave(u.id, 't_annual', ['approved'], todayStr);
                const maxY = getEffectiveMaxDays(u.id, currYearStr);
                const usedY = (db.leaves || []).filter(l => l.userId === u.id && (l.date || '').startsWith(currYearStr) && (l.status === 'approved' || l.status === 'pending')).reduce((s, l) => s + Number(l.amount), 0);
                const maxM = getEffectiveMonthlyMaxDays(u.id, currMonthStr);
                const usedM = getUserMonthlyUsed(u.id, currMonthStr);

                const reasons = [];
                if (remGen < 0) reasons.push(`วันบวกติดลบ (${remGen})`);
                if (remAnn < 0) reasons.push(`พักร้อนติดลบ (${remAnn})`);
                if (usedY > maxY) reasons.push(`เกินเพดานปี (${usedY}/${maxY})`);
                if (maxM !== null && usedM > maxM) reasons.push(`เกินเพดานเดือนนี้ (${usedM}/${maxM})`);

                if (reasons.length > 0) {
                    quotaIssues.push({ user: u, reasons });
                }
            });

            // 2.9 Invalid Amount / Missing Date Audit (Leaves & Transfers)
            await stepProgress(95, '9/9 ตรวจสอบความสมบูรณ์ของวันที่และจำนวนวัน...');
            const invalidDataIssues = [
                ...(db.leaves || []).filter(l => !l.date || !Number.isFinite(Number(l.amount)) || Number(l.amount) <= 0).map(l => ({ kind: 'ใบลา', id: l.id, label: `${l.userName || '-'} (${l.date || 'ไม่มีวันที่'} / ${l.amount})` })),
                ...(db.transfers || []).filter(t => !Number.isFinite(Number(t.amount)) || Number(t.amount) <= 0).map(t => ({ kind: 'โควต้า', id: t.id, label: `${t.memo || t.typeId} (${t.amount})` }))
            ];

            const totalIssues =
                (unitTestsPassed ? 0 : 1) +
                duplicateIssues.length +
                holidayIssues.length +
                saturdayOverIssues.length +
                futureApprovedIssues.length +
                nameMismatchLeaves.length +
                orphanLeaves.length +
                quotaIssues.length +
                invalidDataIssues.length;

            this.lastCalibrationResult = {
                timestamp: getSystemNow(),
                unitTestsPassed,
                duplicateIssues,
                holidayIssues,
                saturdayOverIssues,
                futureApprovedIssues,
                nameMismatchLeaves,
                orphanLeaves,
                quotaIssues,
                invalidDataIssues,
                totalIssues
            };

            // Render UI
            const tsEl = document.getElementById('qaCalibTimestamp');
            const badgeEl = document.getElementById('qaCalibSummaryBadge');
            const bodyEl = document.getElementById('qaCalibrationBody');
            if (!bodyEl) {
                if (useProgress) ProcessProgress.close(0);
                return;
            }

            if (tsEl) tsEl.textContent = `สอบเทียบล่าสุด: ${formatDateTimeTH(this.lastCalibrationResult.timestamp, true)} น.`;
            if (badgeEl) {
                badgeEl.innerHTML = totalIssues === 0
                    ? `<span class="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-extrabold">✅ ผ่านเกณฑ์ 100% (ไม่พบจุดผิดปกติ)</span>`
                    : `<span class="px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-xs font-extrabold">⚠️ พบจุดควรตรวจสอบ ${totalIssues} รายการ</span>`;
            }

            const buildSection = (ok, title, desc, actionBtnHtml = '', detailListHtml = '') => {
                const cls = ok ? 'bg-emerald-50/50 border-emerald-200' : 'bg-amber-50/60 border-amber-300';
                const tag = ok ? `<span class="text-emerald-700 font-extrabold text-xs">🟢 PASS</span>` : `<span class="text-rose-700 font-extrabold text-xs">🔴 CHECK</span>`;
                return `
                    <div class="p-3.5 rounded-xl border ${cls}">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <div class="flex items-center gap-2">${tag} <span class="font-bold text-slate-900 text-xs md:text-sm">${escapeHTML(title)}</span></div>
                                <p class="text-[11px] text-slate-600 mt-0.5">${escapeHTML(desc)}</p>
                            </div>
                            <div>${actionBtnHtml}</div>
                        </div>
                        ${detailListHtml ? `<div class="mt-2.5 pt-2.5 border-t border-slate-200/70 space-y-1.5">${detailListHtml}</div>` : ''}
                    </div>
                `;
            };

            let html = '';

            // 1. Unit Test
            html += buildSection(
                unitTestsPassed,
                'Formula Self-Test (ทดสอบสูตรคำนวณหลัก)',
                unitTestsPassed ? 'รอบวันลาพักร้อน (1 พ.ค.–30 เม.ย.) และระบบล็อค 12:00 น. ทำงานถูกต้อง 100%' : 'พบความผิดพลาดในการคำนวณสูตรหลักของระบบ'
            );

            // 2. Name Mismatch (Auto-Fix)
            html += buildSection(
                nameMismatchLeaves.length === 0,
                'ความตรงกันของชื่อพนักงานในใบลาเก่า',
                nameMismatchLeaves.length === 0 ? 'ชื่อพนักงานในใบลาทั้งหมดตรงกับฐานข้อมูลปัจจุบัน' : `พบใบลา ${nameMismatchLeaves.length} รายการที่ยังใช้ชื่อเดิม`,
                nameMismatchLeaves.length > 0 ? `<button type="button" onclick="LMS_QA.autoFixLeafNames()" class="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-sm">🔧 Auto-Fix แก้ชื่ออัตโนมัติ</button>` : ''
            );

            // 3. Duplicate Leaves
            const dupListHtml = duplicateIssues.map(d => {
                const sample = d.leaves[0];
                return `<div class="flex items-center justify-between gap-2 text-xs bg-white p-2 rounded-lg border border-slate-200">
                    <span><strong>${escapeHTML(sample.userName)}</strong> วันที่ ${formatDateStr(sample.date)} (รวม ${d.sumAmt} วัน / ${d.leaves.length} รายการ)</span>
                    <button type="button" onclick="openEditLeaveModal('${sample.id}')" class="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded font-bold shrink-0">✏️ ตรวจสอบ</button>
                </div>`;
            }).join('');
            html += buildSection(
                duplicateIssues.length === 0,
                'ตรวจใบลาซ้ำซ้อน / เกิน 1 วันต่อวัน',
                duplicateIssues.length === 0 ? 'ไม่พบรายการจองซ้ำในวันเดียวกัน' : `พบ ${duplicateIssues.length} วันที่มีการจองซ้ำหรือรวมเกิน 1 วัน`,
                '',
                dupListHtml
            );

            // 4. Holiday / Sunday Conflicts
            const holListHtml = holidayIssues.map(l => {
                const reason = isSundayOrHoliday(l.date).reason;
                return `<div class="flex items-center justify-between gap-2 text-xs bg-white p-2 rounded-lg border border-slate-200">
                    <span><strong>${escapeHTML(l.userName)}</strong> วันที่ ${formatDateStr(l.date)} (${escapeHTML(reason)})</span>
                    <button type="button" onclick="confirmCancelLeave('${l.id}')" class="px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-200 rounded font-bold shrink-0">🗑️ ลบ</button>
                </div>`;
            }).join('');
            html += buildSection(
                holidayIssues.length === 0,
                'ตรวจใบลาตรงวันอาทิตย์ / วันหยุดนักขัตฤกษ์',
                holidayIssues.length === 0 ? 'ไม่พบใบลาที่ตรงกับวันหยุด' : `พบ ${holidayIssues.length} รายการที่ตรงกับวันหยุด`,
                '',
                holListHtml
            );

            // 5. Saturday > 0.5 Day
            const satListHtml = saturdayOverIssues.map(l => `
                <div class="flex items-center justify-between gap-2 text-xs bg-white p-2 rounded-lg border border-slate-200">
                    <span><strong>${escapeHTML(l.userName)}</strong> วันเสาร์ที่ ${formatDateStr(l.date)} (บันทึกไว้ ${l.amount} วัน)</span>
                    <button type="button" onclick="openEditLeaveModal('${l.id}')" class="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded font-bold shrink-0">✏️ แก้ไข</button>
                </div>
            `).join('');
            html += buildSection(
                saturdayOverIssues.length === 0,
                'ตรวจใบลาวันเสาร์เกิน 0.5 วัน (Saturday Rule)',
                saturdayOverIssues.length === 0 ? 'ใบลาวันเสาร์ทั้งหมดเป็น 0.5 วันตามกติกา' : `พบใบลาวันเสาร์ที่เกิน 0.5 วัน จำนวน ${saturdayOverIssues.length} รายการ`,
                '',
                satListHtml
            );

            // 6. Future-Approved Leaves
            const futAppListHtml = futureApprovedIssues.map(l => `
                <div class="flex items-center justify-between gap-2 text-xs bg-white p-2 rounded-lg border border-slate-200">
                    <span><strong>${escapeHTML(l.userName)}</strong> วันที่ ${formatDateStr(l.date)} (${getLeaveAmountTag(l.date, l.amount)} วัน • อนุมัติล่วงหน้า)</span>
                    <button type="button" onclick="openEditLeaveModal('${l.id}')" class="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded font-bold shrink-0">⏳ ตรวจสอบ</button>
                </div>
            `).join('');
            html += buildSection(
                futureApprovedIssues.length === 0,
                'ตรวจใบลาอนุมัติล่วงหน้าก่อนถึงวันจริง (Future Approval)',
                futureApprovedIssues.length === 0 ? 'ไม่มีใบลาที่ถูกอนุมัติล่วงหน้าก่อนถึงวันจริง' : `พบใบลาที่ถูกอนุมัติล่วงหน้า จำนวน ${futureApprovedIssues.length} รายการ`,
                '',
                futAppListHtml
            );

            // 7. Quota / Negative Balance Audit
            const qListHtml = quotaIssues.map(q => `
                <div class="flex items-center justify-between gap-2 text-xs bg-white p-2 rounded-lg border border-slate-200">
                    <span><strong>${escapeHTML(q.user.name)}</strong>: <span class="text-rose-700 font-semibold">${escapeHTML(q.reasons.join(', '))}</span></span>
                    <button type="button" onclick="openHistoryModal('${q.user.id}')" class="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded font-bold shrink-0">📊 ดูประวัติโควต้า</button>
                </div>
            `).join('');
            html += buildSection(
                quotaIssues.length === 0,
                'ตรวจยอดวันลาติดลบ / เกินเพดาน MQL-AQL',
                quotaIssues.length === 0 ? 'พนักงานทุกคนมียอดคงเหลือและเพดานอยู่ในเกณฑ์ปกติ' : `พบพนักงาน ${quotaIssues.length} คนที่มียอดติดลบหรือเกินเพดาน`,
                '',
                qListHtml
            );

            // 8. Orphan Leaves
            const orphanListHtml = orphanLeaves.map(l => {
                const typeLabel = l.typeId === 't_annual' ? 'พักร้อน' : 'วันบวกสะสม';
                const statusText = l.status === 'approved' ? 'อนุมัติแล้ว' : 'รออนุมัติ';
                return `<div class="flex items-center justify-between gap-2 text-xs bg-white p-2 rounded-lg border border-slate-200">
                    <span><strong>${escapeHTML(l.userName || 'ไม่ระบุชื่อ')}</strong> วันที่ ${formatDateStr(l.date)} (${typeLabel} ${getLeaveAmountTag(l.date, l.amount)} วัน • ${statusText})</span>
                    <button type="button" onclick="confirmCancelLeave('${l.id}')" class="px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-200 rounded font-bold shrink-0">🗑️ ลบ</button>
                </div>`;
            }).join('');
            html += buildSection(
                orphanLeaves.length === 0,
                'ตรวจข้อมูลใบลาที่ไม่มีเจ้าของ (Orphan Records)',
                orphanLeaves.length === 0 ? 'ใบลาทั้งหมดเชื่อมโยงกับบัญชีผู้ใช้ถูกต้อง' : `พบ ${orphanLeaves.length} รายการที่อ้างอิงบัญชีที่ถูกลบไปแล้ว (หากเป็นบัญชีทดสอบสามารถกดลบได้ทันที)`,
                '',
                orphanListHtml
            );

            // 9. Invalid Data (Missing Date / Invalid Amount)
            const invalidListHtml = invalidDataIssues.map(item => `
                <div class="text-xs bg-white p-2 rounded-lg border border-slate-200">
                    <span class="font-bold text-rose-700">[${item.kind}]</span> ${escapeHTML(item.label)} <span class="text-slate-400">(${escapeHTML(item.id)})</span>
                </div>
            `).join('');
            html += buildSection(
                invalidDataIssues.length === 0,
                'ตรวจความสมบูรณ์ของข้อมูลวันที่และจำนวนวัน (Data Integrity)',
                invalidDataIssues.length === 0 ? 'ข้อมูลวันที่และจำนวนวันในใบลา/โควต้าครบถ้วนถูกต้อง' : `พบข้อมูลไม่สมบูรณ์ ${invalidDataIssues.length} รายการ`,
                '',
                invalidListHtml
            );

            bodyEl.innerHTML = html;

            if (useProgress) {
                ProcessProgress.update(100, totalIssues === 0 ? 'สอบเทียบผ่าน 100% ไม่พบจุดผิดปกติ!' : `สอบเทียบเสร็จสิ้น พบจุดควรตรวจสอบ ${totalIssues} รายการ`);
                ProcessProgress.close(400);
            }
            if (showNotify) {
                showToast(totalIssues === 0 ? 'Calibration ผ่าน 100% ไม่พบความผิดปกติ' : `Calibration เสร็จสิ้น พบจุดควรตรวจสอบ ${totalIssues} รายการ`, totalIssues === 0 ? 'success' : 'warning');
            }
        } catch (err) {
            if (useProgress) ProcessProgress.close(0);
            throw err;
        }
    },

    async autoFixLeafNames() {
        const userMap = new Map((db.users || []).map(u => [u.id, u]));
        const toFix = (db.leaves || []).filter(l => {
            const u = userMap.get(l.userId);
            return u && u.name !== l.userName;
        });
        if (toFix.length === 0) return;

        await withActionLock('qaAutoFixLeafNames', async () => {
            if (window.ProcessProgress) {
                ProcessProgress.open({
                    title: 'กำลังอัปเดตชื่อในใบลา (Auto-Fix)',
                    subtitle: `เตรียมอัปเดตทั้งหมด ${toFix.length} รายการ...`,
                    icon: '🔧',
                    theme: 'emerald'
                });
            }
            try {
                const chunkSize = 450;
                for (let i = 0; i < toFix.length; i += chunkSize) {
                    const batch = fs.batch();
                    toFix.slice(i, i + chunkSize).forEach(l => {
                        const u = userMap.get(l.userId);
                        batch.update(fs.collection(COL.LEAVES).doc(String(l.id)), {
                            userName: u.name,
                            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                        });
                    });
                    await withFsTimeout(batch.commit());
                    if (window.ProcessProgress) {
                        const done = Math.min(i + chunkSize, toFix.length);
                        const pct = Math.round((done / toFix.length) * 95);
                        ProcessProgress.update(pct, `อัปเดตแล้ว ${done} / ${toFix.length} รายการ...`);
                    }
                }
                if (window.ProcessProgress) {
                    ProcessProgress.update(100, 'อัปเดตชื่อในใบลาครบทุกรายการแล้ว!');
                    ProcessProgress.close(400);
                }
                addLog(`[QA-AUTOFIX] อัปเดตชื่อพนักงานในใบลาเก่าให้ตรงกับปัจจุบัน จำนวน ${toFix.length} รายการ`, 'memo');
                showToast(`แก้ไขชื่อในใบลาอัตโนมัติสำเร็จ ${toFix.length} รายการ`, 'success');
                this.runCalibration(false);
            } catch (err) {
                if (window.ProcessProgress) ProcessProgress.close(0);
                throw err;
            }
        });
    },

    // =========================================================================
    // 3. 7-DAY CLOUD QUOTA ESTIMATOR CHART
    // =========================================================================
    renderQuotaChart() {
        const area = document.getElementById('qaCloudChartArea');
        if (!area) return;

        const READ_LIMIT = 50000;
        const WRITE_LIMIT = 20000;

        // คำนวณน้ำหนัก Reads ต่อการล็อกอิน 1 ครั้งจากขนาดข้อมูลจริงในระบบ
        const userCount = (db.users || []).length || 30;
        const recentLeavesCount = Math.min((db.leaves || []).length, 450);
        const msgCount = Math.min((db.messages || []).length, 50);
        const holCount = (db.holidays || []).length;
        const avgUserTransfers = Math.max(10, Math.round(((db.transfers || []).length) / Math.max(1, userCount)));

        const isDeltaActive = typeof DeltaCache !== 'undefined';
        const estReadsPerUserLogin = isDeltaActive
            ? (avgUserTransfers + holCount + msgCount + 25) // Delta Sync: โหลดเฉพาะส่วนที่เปลี่ยน + ข้อมูลส่วนกลาง
            : (userCount + recentLeavesCount + avgUserTransfers + holCount + msgCount + 10);
        const estReadsPerAdminLogin = isDeltaActive
            ? (holCount + msgCount + Math.min((db.logs || []).length, 200) + 40)
            : (userCount + (db.leaves || []).length + (db.transfers || []).length + holCount + msgCount + Math.min((db.logs || []).length, 200) + 20);

        const days = [];
        const baseDate = getSystemDateObj();
        for (let i = 6; i >= 0; i--) {
            const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() - i);
            const dateStr = getLocalDateStr(d);
            days.push({
                dateStr,
                label: `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`,
                userLogins: 0,
                adminLogins: 0,
                actions: 0
            });
        }
        const dayMap = new Map(days.map(d => [d.dateStr, d]));

        (db.logs || []).forEach(l => {
            const dStr = getThaiDateStr(toMillis(l.timestamp));
            const bucket = dayMap.get(dStr);
            if (!bucket) return;
            bucket.actions += 1;
            if (l.action && l.action.includes('เข้าสู่ระบบสำเร็จ')) {
                if (l.user && l.user.toLowerCase().includes('admin')) bucket.adminLogins += 1;
                else bucket.userLogins += 1;
            }
        });

        const buildChartCard = (title, limit, unit, getVal) => {
            const rows = days.map(d => {
                const val = getVal(d);
                const pct = Math.min(100, Math.round((val / limit) * 100));
                const barCls = pct >= 80 ? 'bg-rose-500' : (pct >= 50 ? 'bg-amber-400' : 'bg-emerald-500');
                const txtCls = pct >= 80 ? 'text-rose-600' : (pct >= 50 ? 'text-amber-700' : 'text-slate-700');
                return `
                    <div class="flex items-center gap-2.5 text-xs">
                        <span class="w-11 font-bold text-slate-600 shrink-0">${d.label}</span>
                        <div class="flex-1 bg-slate-200 rounded-full h-3.5 overflow-hidden">
                            <div class="${barCls} h-3.5 rounded-full transition-all duration-500" style="width: ${Math.max(pct, val > 0 ? 2 : 0)}%"></div>
                        </div>
                        <span class="w-24 text-right font-bold ${txtCls} shrink-0">${val.toLocaleString()} (${pct}%)</span>
                    </div>
                `;
            }).join('');

            return `
                <div class="bg-white p-4 rounded-xl border border-slate-200 space-y-2.5">
                    <div class="flex justify-between items-center pb-2 border-b border-slate-100">
                        <span class="font-extrabold text-slate-800 text-xs md:text-sm">${title}</span>
                        <span class="text-[11px] font-semibold text-slate-500">เพดานฟรี: ${limit.toLocaleString()} ${unit}</span>
                    </div>
                    <div class="space-y-2">${rows}</div>
                </div>
            `;
        };

        area.innerHTML =
            buildChartCard(
                '📖 ประมาณการ Reads / วัน',
                READ_LIMIT,
                'ครั้ง',
                (d) => (d.userLogins * estReadsPerUserLogin) + (d.adminLogins * estReadsPerAdminLogin) + (d.actions * 5)
            ) +
            buildChartCard(
                '✍️ ประมาณการ Writes / วัน',
                WRITE_LIMIT,
                'ครั้ง',
                (d) => (d.actions * 2) + (d.userLogins * 6)
            );
    },

    // =========================================================================
    // 4. CHANGELOG & EXPORT QA REPORT (.TXT)
    // =========================================================================
    changelog: [
        {
            version: 'v1.7',
            title: 'Advanced LMS (Clarity & Smart UX v1.7)',
            items: [
                '[DOCS] เพิ่มคู่มือการใช้งานฉบับสมบูรณ์ (advanced-lms-user-guide.html) พร้อมลิงก์เปิดอ่านได้ทันทีจากหน้าล็อกอิน',
                '[DOCS] เพิ่มแท็บคู่มือแก้ปัญหาและรับมือเหตุฉุกเฉิน (SOP) แยกตามสิทธิ์: คู่มือแก้ปัญหาเบื้องต้นสำหรับ User 19 กรณี (sop-user.html) และ Admin Playbook & SOP 30 เคส (sop-admin.html) เฉพาะ Admin และหัวหน้าแผนก',
                '[UX/UI] ปรับปรุงปฏิทินบนมือถือ (< 640px) เป็นโหมดไอคอนคนยืนเรียงแถวละ 4 คน แยกสีวันบวก/พักร้อนชัดเจน พร้อมเอฟเฟกต์กระพริบเรืองแสงและป้ายเลขคิวเฉพาะของตนเอง (คงมุมมองป้ายชื่อเต็มบน PC/แท็บเล็ต)',
                '[UX/UI] จัดระเบียบแถบเมนู Desktop Navbar ใหม่โดยยุบเมนูรองเข้า Dropdown โปรไฟล์มุมขวาบน และเพิ่มปุ่มลูกศรเลื่อนซ้าย-ขวาพร้อมเงาจางขอบขวาให้แถบแท็บ Admin 9 แท็บ',
                '[UX/UI] จัดลำดับ Popup ตอนเข้าสู่ระบบแบบต่อคิว (ตาราง Assign → สรุปเพดานวันลา & คำแนะนำ AI) ไม่เด้งซ้อนทับกัน พร้อมตัวเลือก "ไม่ต้องแสดงหน้าต่างนี้อีกในวันนี้" (0 Cloud Reads/Writes)',
                '[UX/UI] เพิ่มการรองรับปุ่ม ESC ปิดหน้าต่างทีละชั้น และคลิกพื้นหลังเพื่อปิดหน้าต่างโหมดดูข้อมูล (ป้องกันการปิดขณะแก้ไขตาราง Assign) พร้อมดัน Contrast ข้อความรองบนพื้นสว่างให้อ่านง่ายขึ้น',
                '[GAME] อัปเกรดผู้ช่วยน้อง Xray และมินิเกมโลกเสมือน (xray-pet.js, xray-world.js, xray-challenge.js): เพิ่มระบบล่าบอส, คราฟของ, สมุดสะสมในห้องโชว์ และซ่อนปุ่มเกมอัตโนมัติในฝั่ง Admin',
                '[UX/UI] เพิ่มปุ่ม "ซ่อน / แสดงน้อง Xray ชั่วคราว" (จำค่าแยกตามบัญชีในเครื่อง) รวมถึงปรับคำศัพท์ตลาดซื้อขายเป็นภาษาไทยที่อ่านง่าย และระบุข้อความแจ้งตลาดพักช่วงดึก (22:00–04:59 น.) สำหรับทีมเวรดึก',
                '[SANDBOX] ปรับโฉมแถบ Sandbox Toolbar เป็นแถวเดียวแบบ Dropdown (เวลาจำลอง & เครื่องมือ) พร้อมแก้บั๊กแถบเมนูล่างมือถือดีดขึ้นด้านบน และล้าง Timer/Modal อัตโนมัติเมื่อสลับบัญชี',
                '[FIX] แก้ไขบั๊กปุ่ม "ตรวจรายการจองของฉัน" โดนหน้าต่าง Assign บัง, อัปเดตตัวเลขเพดานโควต้าอัตโนมัติเมื่อโหลดการตั้งค่าตามมาทีหลัง และเก็บตก Syntax CSS ที่ตกหล่น (-webkit-tap-highlight-color และหน้าพิมพ์ตาราง)'
            ]
        },
        {
            version: 'v1.6.5',
            title: 'Advanced LMS (Dual-Cloud & Drive Vault v1.6.5)',
            items: [
                '[UPGRADE] อัปเกรดระบบประกาศและคลังเอกสาร Google Drive 4 หมวด (วันหยุดประจำปี, อัตรากำลัง, ตารางเวร, ตาราง Assign) พร้อมการ์ดแสดงชื่อผู้อัปเดตและวันเวลาล่าสุดแบบเรียลไทม์',
                '[UPGRADE] เพิ่มหน้าต่างเปิดดูเอกสารแบบฝังในตัว (Embedded Google Drive Viewer) พร้อมปุ่ม "↗ เปิดเต็มจอใน Drive" สำหรับมือถือ',
                '[UPGRADE] ปรับหมวดตารางเวรและตาราง Assign เป็นมุมมอง 3 เดือน (เดือนก่อน | เดือนนี้ | เดือนหน้า) แยกเก็บไฟล์รายเดือนอัตโนมัติ (รองรับข้อมูลตารางเวรเดิมในเดือนปัจจุบัน)',
                '[UPGRADE] เพิ่มระบบถ่ายรูป/เลือกรูปอัปเดตตารางเวรจากในแอปโดยตรง พร้อมย่อขนาดและโหมดปรับภาพ (สีคมชัด / สีเดิม) ส่งบันทึกทับไฟล์รายเดือนใน Google Drive ผ่าน Apps Script (Drive API v3)',
                '[UPGRADE] อัปเกรดระบบแจ้งเตือนปุ่มประกาศให้ตรวจจับเวลาอัปเดต "ตารางเวร" ร่วมกับข้อความประกาศ (ขึ้นจุดแดงกระพริบโดยไม่เด้ง Popup รบกวน) พร้อมรองรับ PWA App Badge บนไอคอนแอปมือถือ และล้างสถานะเมื่อกดรับทราบ',
                '[SECURITY] แยกสิทธิ์จัดการประกาศ 4 ระดับ (Admin, หัวหน้าแผนก, ผู้จัดเวรแบบติ๊กเลือกบัญชีไม่ต้องใช้ PIN และ User ที่เปิดใช้งานแล้วสามารถถ่ายรูปอัปเดตตารางเวรได้แต่ลบไม่ได้) พร้อมบันทึกประวัติลง System Logs',
                '[ADMIN] เพิ่มกล่องตั้งค่าลิงก์โฟลเดอร์ Google Drive 4 หมวด และตั้งค่า Apps Script Web App (URL / Secret Token) ในหน้าตั้งค่าระบบ',
                '[UPGRADE] เพิ่มประวัติการเปลี่ยนแปลงวันลารายวัน (จอง/แก้ไข/ลบ/อนุมัติ) ในหน้าต่างปฏิทินสำหรับ Admin พร้อมป้าย 📝 แจ้งเตือนบนปฏิทิน และปุ่มกรองด่วนใน System Logs',
                '[UPGRADE] เพิ่มระบบเก็บคลังประวัติการลา (>30 วัน) ลง IndexedDB (LEAVE_LOGS_ARCHIVE_KEY) รองรับการดูย้อนหลัง 0 Cloud Read และแนบออกพร้อมไฟล์ Backup JSON สำหรับ Sandbox Offline',
                '[UPGRADE] เพิ่มระบบ Lifecycle Auto-Retention สำหรับ System Logs (retainUntil): ป้องกันการลบ Log ใบลาในอนาคต, เก็บย้อนหลัง 6 เดือนหลังวันลาจริงหรือหลังวันยกเลิก และกวาดล้างอัตโนมัติใน Cloud Housekeeping พร้อมรองรับการอัปเกรด Log เก่า'
            ]
        },
        {
            version: 'v1.6.4',
            title: 'Dual-Cloud Failover, Offline Print Matrix & Autonomous Maintenance',
            items: [
                '[UPGRADE] ระบบ Dual-Cloud Auto-Failover & Auto-Resync สลับไปใช้ Cloud สำรอง (Google Apps Script) อัตโนมัติเมื่อ Firebase ขัดข้อง และซิงก์ข้อมูลคืนเมื่อระบบหลักฟื้นตัว',
                '[UPGRADE] เพิ่มปุ่ม "🖨️ พิมพ์" แบบฟอร์มบันทึกการลาประจำเดือน (Matrix 12 วัน/หน้า A4 แนวนอน ขอบแคบ) ทำงานได้ 100% แม้ไม่มีอินเทอร์เน็ต สำหรับแผนสำรอง Back to Basic',
                '[UPGRADE] รวมคิวอัปเดตชีต Leaves, State_Store และ Sync_Ledger (Hash Chain) ในคำสั่งเดียว พร้อมระบบ Auto-Seed ชีต State_Store รายสัปดาห์คู่กับ Weekly Auto-PM',
                '[UPGRADE] เพิ่มระบบตัดรอบ Sync_Ledger อัตโนมัติ (Auto-Archive) เมื่อเกิน 3,000 แถว ส่งไฟล์ .csv เก็บเข้า Gmail ก่อนเคลียร์แถวเก่า โดยคง 500 แถวล่าสุดและรายการค้างซิงก์ไว้ครบถ้วน',
                '[SECURITY] อัปเกรด Firestore Security Rules รองรับ Auto-Resync & Soft Delete พร้อมล็อคสิทธิ์ห้ามผู้ใช้แก้ไขชื่อ ตำแหน่ง วันที่ และเวลาจอง (ป้องกันแซงคิว) รวมถึงล็อคสิทธิ์ตาราง Assignment เฉพาะบัญชีที่ Active',
                '[BUGFIX] เพิ่มตัวแปลง FieldValue.serverTimestamp() เป็นเวลาจริง (serializeForBackup) ก่อนส่งขึ้น Cloud สำรอง และเคลียร์สถานะ Failover Timer อัตโนมัติเมื่อออกจากระบบ'
            ]
        },
        {
            version: 'v1.6.3 (Patch - Progress & Audit)',
            title: 'Process Progress Bar, Soft Delete Housekeeping & Backup Verification',
            items: [
                '[UPGRADE] เพิ่มหลอดแสดง % Process แบบเดินหน้า (0% -> 100%) สำหรับ Backup, Import และ QA (Calibration & Auto-Fix)',
                '[UPGRADE] เพิ่มหลอดแสดง % Process แบบย้อนกลับ (100% -> 0%) สำหรับ Factory Reset',
                '[UPGRADE] เพิ่มการยืนยันรหัสผ่าน Admin ก่อนทำ Factory Reset เพื่อป้องกันการกดพลาด',
                '[BUGFIX] เปลี่ยน Cloud Housekeeping (ใบลาเกิน 3 ปี และเพดานโควต้าเก่า) เป็น Soft Delete ให้ Delta Sync ทุกเครื่องตรงกัน',
                '[BUGFIX] ปรับการส่ง Weekly Backup & PM ให้ตรวจสอบผลลัพธ์จริงแทน no-cors เพื่อป้องกันสถานะสำเร็จลวง'
            ]
        },
        {
            version: 'v1.6.2',
            title: 'Delta Sync, Pagination & Stability Upgrade',
            items: [
                '[UPGRADE] ระบบ Delta Sync (IndexedDB + updatedAt) ทั้งฝั่ง Admin และ User ลดการใช้ Firestore Reads ลง 90-95%',
                '[UPGRADE] ระบบ Soft Delete (isDeleted: true) รองรับการลบข้อมูลแบบ Real-time และกวาดขยะอัตโนมัติเมื่อเกิน 30 วัน',
                '[UPGRADE] ปรับหน้า "รายการจองลาของฉัน" แสดงเฉพาะเดือนที่เลือก (-3 เดือน ถึง +1 ปี) ครั้งละ 20 รายการ พร้อมปุ่มดูเพิ่มเติม',
                '[UPGRADE] เพิ่มระบบ cacheEpoch และปุ่มรีซิงก์ข้อมูลจาก Cloud ใหม่ทั้งหมดในหน้าตั้งค่า Admin',
                '[BUGFIX] เพิ่ม listenerSessionId และ Auto-Fallback (try/catch) ป้องกัน Zombie Listener และรองรับการเปิดไฟล์ตรง (file://)',
                '[BUGFIX] อัปเดต QA Auto-Fix (แก้ชื่อในใบลา) ให้แนบ updatedAt และปรับสูตรกราฟ Cloud Estimator ให้ตรงกับ Delta Sync'
            ]
        },
        {
            version: 'v1.6.1',
            title: 'Quota & Governance Upgrade',
            items: [
                '[UPGRADE] เงื่อนไขป้องกันการจองวันลาพักร้อนเกินสิทธิ์ 2 ชั้น พร้อมสลับเป็นวันบวกสะสมอัตโนมัติ',
                '[UPGRADE] รองรับวันที่มีผล (Effective Date) และการแก้ไข/ลบประวัติโควต้า พร้อมบันทึกหลักฐานลง System Logs',
                '[UPGRADE] รองรับการแนบลิงก์โฟลเดอร์ Google Drive ในประกาศ และเพิ่มโมดูล QA & System Health (Calibration)',
                '[UPGRADE] ปรับหน้าอนุมัติ (Approvals) แสดงเริ่มต้นเฉพาะรออนุมัติ + วันนี้/เมื่อวาน (20 รายการ) พร้อมปุ่มดูเพิ่มเติม',
                '[BUGFIX] ป้องกันการอนุมัติวันลาล่วงหน้าก่อนถึงวันจริง และแก้ปัญหาล็อคเวลา 12:00 น. ให้ยึดนาฬิกาเซิร์ฟเวอร์ไทย (UTC+7)'
            ]
        },
        {
            version: 'v1.5.1 - v1.5.3',
            title: 'Mobile UX Compact, Assignment OFF & Registration Lock',
            items: [
                '[UPGRADE] เพิ่มช่อง "OFF" ในตาราง Assignment ประจำวัน (กลุ่มที่ 5)',
                '[UPGRADE] ปรับ CSS แถบหัวเว็บและระยะห่างสำหรับหน้าจอมือถือให้กะทัดรัดและใช้งานง่ายขึ้น',
                '[SECURITY] เพิ่ม Action Lock ตอนลงทะเบียนใหม่ และตรวจสอบสถานะบัญชีที่ถูกลบใน LOGIN_LOOKUP'
            ]
        },
        {
            version: 'v1.5',
            title: 'Mobile Bottom Nav, PDF Announcement & AI Assistant Upgrade',
            items: [
                '[UPGRADE] เพิ่มแถบนำทางด้านล่างสำหรับมือถือ (Mobile Bottom Navigation Bar) พร้อมซิงก์จุดแดงแจ้งเตือนอัตโนมัติ',
                '[UPGRADE] รองรับการแนบลิงก์เอกสาร PDF (Google Drive) ในประกาศระบบ',
                '[UPGRADE] อัปเกรดสมองน้อง Xray AI Assistant ด้วยระบบ Ensemble NLP แก้คำพิมพ์ผิดอัตโนมัติ และจดจำคำศัพท์ข้ามเครื่องผ่าน Cloud'
            ]
        },
        {
            version: 'v1.4',
            title: 'Security & AI Assistant Module Upgrade',
            items: [
                '[UPGRADE] พัฒนาและปรับจูนโมดูลภายนอกของน้อง Xray AI Assistant และระบบยืนยันตัวตนความปลอดภัยอุปกรณ์'
            ]
        },
        {
            version: 'v1.3',
            title: 'Device Security, Daily Assignment & Xray AI Assistant',
            items: [
                '[UPGRADE] รองรับ PWA ติดตั้งเป็นแอปบนหน้าจอโฮม พร้อมระบบจดจำอุปกรณ์ (Trusted Device) และแป้นพิมพ์สุ่ม 4 หลักสำหรับผู้เข้าผ่านลิงก์',
                '[UPGRADE] เพิ่มกระดานตาราง Assignment ประจำวัน แยก 5 กลุ่มพื้นที่ตรวจ (±7 วัน ล็อคเวลา 12:00 น.)',
                '[UPGRADE] เปิดตัวผู้ช่วยอัจฉริยะน้อง Xray AI Assistant (มาสคอตลากย้ายได้, ป้ายแจ้งเตือนเชิงรุก, โหมดดูแลน้อง & พักใจ)',
                '[UPGRADE] ล็อควันเสาร์เฉพาะ 0.5 วัน, แสดงป้าย 0.5 (PM) สำหรับวันธรรมดา และเพิ่มหมายเหตุส่วนตัวจาก Admin บนใบลา',
                '[SECURITY] เพิ่ม Idle Timeout ตัดเซสชันอัตโนมัติ, ขยายเกณฑ์รหัสผ่านเป็น 6-8 ตัวอักษร และปิดการโหลดรายชื่อพนักงานก่อนล็อกอิน'
            ]
        },
        {
            version: 'v1.2',
            title: 'Security Approved, Firebase Auth & Governance',
            items: [
                '[SECURITY] ย้ายระบบล็อกอินไปใช้ Firebase Authentication (lms_auth_map / lms_login_lookup) และเพิ่มรหัสผ่าน Admin ชั้นที่ 2 (6 หลัก)',
                '[UPGRADE] ซิงก์เวลาเซิร์ฟเวอร์ประเทศไทย (UTC+7) ล็อคการจอง/แก้ไข/ลบหลัง 12:00 น., Concurrency Lock กันกดเบิ้ล และแถบแจ้งเตือน Offline',
                '[UPGRADE] กำหนดรอบวันลาพักร้อน 1 พ.ค. – 30 เม.ย., เพิ่มโควต้ารายเดือน, บล็อกวันอาทิตย์/วันหยุด และเพิ่มหน้าประวัติการลาของฉัน',
                '[UPGRADE] อัปเกรดเป็นห้องแชทกลุ่มสไตล์ LINE (นักรังสีฯ & Admin), โหมด Maintenance, Force Refresh และวิเคราะห์สถิติแนะนำโควต้า (Median / P80)',
                '[UPGRADE] รองรับการดึง Logs ย้อนหลัง, Export .txt, ลบ Logs และขยายการเก็บใบลาเป็น 3 ปี (Auto-Archive)'
            ]
        },
        {
            version: 'v1.1',
            title: 'SHA-256 Security, Self-Registration & Message Box',
            items: [
                '[SECURITY] เข้ารหัสรหัสผ่านด้วย SHA-256, ระบบ Login Lockout (ผิด 5 ครั้ง ล็อค 3 นาที) และป้องกัน XSS',
                '[UPGRADE] เพิ่มหน้าลงทะเบียนใช้งานครั้งแรก (รอ Admin Activate), ปุ่มลืมการเข้าใช้งาน และเมนูตั้งค่าบัญชีด้วยตนเอง',
                '[UPGRADE] เพิ่มกล่องข้อความถึง Admin, ตัวแก้ไขประกาศแบบ Rich Text, ปรับวันที่เป็น พ.ศ. และระบบ Cloud Housekeeping อัตโนมัติ'
            ]
        },
        {
            version: 'v1.0',
            title: 'Initial Firebase Real-time LMS Release',
            items: [
                '[INIT] พัฒนาระบบจัดการวันลา Real-time บน Firebase Firestore ครบ 6 คอลเลกชันหลัก',
                '[INIT] การ์ดวันบวกสะสม (D-) / วันลาพักร้อน (V-), ปฏิทินเรียงคิวแยกตามกลุ่มตำแหน่งงาน และโควต้ารายปีแบบกำหนดแยกปีได้',
                '[INIT] แผงควบคุม Admin: อนุมัติวันลา, จัดการผู้ใช้/โอนโควต้า (Ledger), วันหยุด, รายงานพร้อมพิมพ์, ประกาศ, Backup/Import JSON และ System Logs'
            ]
        }
    ],

    exportQAReport() {
        if (!this.lastCalibrationResult) this.runCalibration(false);
        const r = this.lastCalibrationResult;
        const nowStr = formatDateTimeTH(getSystemNow(), true) + ' น.';
        const todayStr = getLocalDateStr();
        const actor = activeAdminOperator ? `${currentUser.name} (${activeAdminOperator})` : (currentUser?.name || 'Admin');
        const hasDeltaSync = typeof DeltaCache !== 'undefined' && Boolean(window.indexedDB);
        const hasBackupUrl = typeof SHEET_MIRROR_URL !== 'undefined' && Boolean(SHEET_MIRROR_URL) && !SHEET_MIRROR_URL.includes('วาง_URL');
        const isFailoverActive = typeof isPrimaryCloudDown !== 'undefined' && isPrimaryCloudDown === true;
        const dualCloudStatusText = !hasBackupUrl
            ? 'FAIL (ไม่ได้ตั้งค่า URL สำรอง)'
            : (isFailoverActive ? 'FAILOVER MODE (ทำงานบน Cloud สำรอง)' : 'PASS (Primary + Backup Ready)');

        const changelogLines = [];
        (this.changelog || []).forEach(ver => {
            changelogLines.push(`* ${ver.version} — ${ver.title}`);
            (ver.items || []).forEach(item => changelogLines.push(`  - ${item}`));
        });

        const lines = [
            '====================================================',
            `   ใบรายงานการตรวจสอบและสอบเทียบระบบ (LMS QA/PM REPORT)`,
            '====================================================',
            `เวอร์ชันระบบ     : v${APP_VERSION} (Cloud: v${db.settings.latestVersion || APP_VERSION})`,
            `วัน-เวลาที่ตรวจ   : ${nowStr}`,
            `ผู้ดำเนินการ      : ${actor}`,
            `จำนวนผู้ใช้งาน    : ${(db.users || []).length} คน | ใบลาในระบบ: ${(db.leaves || []).length} รายการ`,
            '----------------------------------------------------',
            '[1] DAILY & WEEKLY CHECKLIST',
            `- Server Clock Sync      : ${serverClockAnchor?.isSynced ? 'PASS' : 'WARN'}`,
            `- Dual-Cloud Failover    : ${dualCloudStatusText}`,
            `- Delta Sync (IndexedDB) : ${hasDeltaSync ? `PASS (Epoch: ${db.settings.cacheEpoch || 1})` : 'FALLBACK'}`,
            `- ค้างอนุมัติย้อนหลัง      : ${(db.leaves || []).filter(l => l.status === 'pending' && l.date < todayStr).length} รายการ`,
            `- Security Alerts ค้าง   : ${(db.securityAlerts || []).filter(a => !a.resolved).length} รายการ`,
            `- บัญชีรอ Activate        : ${(db.users || []).filter(u => u.role !== 'admin' && !isUserActivated(u)).length} บัญชี`,
            `- Backup JSON ล่าสุด     : ${db.settings.lastJsonBackupDate ? formatDateStr(db.settings.lastJsonBackupDate) : 'ยังไม่มีประวัติ'}`,
            `- Export Logs ล่าสุด     : ${db.settings.lastLogsBackupDate ? formatDateStr(db.settings.lastLogsBackupDate) : 'ยังไม่มีประวัติ'}`,
            '----------------------------------------------------',
            '[2] DATA CALIBRATION & AUTO-TEST (9 CHECKS)',
            `- Formula Self-Test      : ${r.unitTestsPassed ? 'PASS' : 'FAIL'}`,
            `- ใบลาซ้ำซ้อน/เกิน 1 วัน  : ${r.duplicateIssues.length} รายการ`,
            `- ใบลาตรงวันหยุด         : ${r.holidayIssues.length} รายการ`,
            `- ใบลาวันเสาร์เกิน 0.5 วัน : ${(r.saturdayOverIssues || []).length} รายการ`,
            `- ใบลาอนุมัติล่วงหน้า      : ${(r.futureApprovedIssues || []).length} รายการ`,
            `- ชื่อในใบลาไม่ตรงปัจจุบัน : ${r.nameMismatchLeaves.length} รายการ`,
            `- ยอดติดลบ/เกินเพดาน     : ${r.quotaIssues.length} คน`,
            `- Orphan Records         : ${r.orphanLeaves.length} รายการ`,
            `- ข้อมูลวันที่/จำนวนไม่สมบูรณ์ : ${(r.invalidDataIssues || []).length} รายการ`,
            '----------------------------------------------------',
            '[3] คำอธิบายเกณฑ์การตรวจสอบ QA / PM (METHODOLOGY)',
            '- Daily QA  : ตรวจสอบเวลาเซิร์ฟเวอร์ (UTC+7), สถานะ Dual-Cloud Failover, แคช Delta Sync,',
            '              ความสมบูรณ์ของสคริปต์เสริม, ใบลาค้างอนุมัติ, แจ้งเตือนความปลอดภัย และบัญชีรอ Activate',
            '- Weekly PM : ตรวจสอบรอบสำรองฐานข้อมูล (Backup JSON), ส่งออก System Logs (.txt) ทุกวันอาทิตย์',
            '              พร้อม Auto-Seed คลังสำรองและตรวจความตรงกันของเวอร์ชันไฟล์กับ Cloud (Version Sync)',
            '- Calibration: สอบเทียบสูตรรอบพักร้อน (1 พ.ค.-30 เม.ย.) และเกณฑ์ล็อค 12:00 น., ตรวจใบลาซ้ำ,',
            '              ชนวันหยุด, วันเสาร์เกิน 0.5 วัน, อนุมัติล่วงหน้า, ชื่อไม่ตรง, ยอดติดลบ/เกิน MQL-AQL และ Orphan',
            '----------------------------------------------------',
            '[4] ประวัติการอัปเกรดและแก้ไขบั๊ก (UPGRADES & BUG FIXES)',
            ...changelogLines,
            '----------------------------------------------------',
            '[5] ตารางเปรียบเทียบผลลัพธ์การอัปเกรด (v1.6.1 -> v1.6.5)',
            '- ปริมาณ Cloud Reads : เดิม ~23K-34K/วัน (เสี่ยงเต็ม 50K) -> ใหม่ ~2K-5K/วัน (ลดลง ~90-95%)',
            '- ความเร็วโหลดปฏิทิน  : เดิม 1-3 วินาที (รอโหลด Cloud)  -> ใหม่ < 0.1 วินาที (อ่านจาก IndexedDB ทันที)',
            '- รูปแบบการลบข้อมูล  : เดิม Hard Delete                 -> ใหม่ Soft Delete + ลบถาวรอัตโนมัติใน 30 วัน',
            '- รายการจองลาของฉัน  : เดิมแสดงทั้งหมดในหน้าเดียว       -> ใหม่ Pagination ครั้งละ 20 รายการ (-3 ถึง +12 เดือน)',
            '- ความพร้อมใช้งาน HA : เดิมพึ่งพา Cloud รายเดียว        -> ใหม่ Dual-Cloud Failover + Auto-Resync (Hash Chain)',
            '- แผนสำรองออฟไลน์    : เดิมต้องใช้เน็ตในการพิมพ์        -> ใหม่ Back to Basic พิมพ์ตาราง Matrix A4 ออฟไลน์ 100%',
            '----------------------------------------------------',
            '[6] สรุปกลไกความปลอดภัยและนโยบายเก็บข้อมูล (SECURITY & RETENTION)',
            '- กติกาเวลาตัดรอบ    : ล็อคจอง/แก้ไข/ลบ เวลา 12:00 น. อิงเวลาเซิร์ฟเวอร์ไทย (UTC+7) และห้ามอนุมัติล่วงหน้า',
            '- ความปลอดภัยบัญชี   : Idle Timeout 10 นาที | ล็อค Login 3 นาที (ผิด 5 ครั้ง) | Trusted Device + แป้นพิมพ์สุ่ม 4 หลัก',
            '- สิทธิ์ผู้ดูแลระบบ     : รองรับรหัสผ่านชั้นที่ 2 (Admin Operators) และบันทึกประวัติ Before -> After ลง System Logs',
            '- นโยบายกวาดข้อมูลอัตโนมัติ (Auto-Housekeeping):',
            '  * ใบลาเก่าเกิน 3 ปี      : รวบยอดหักสะสมเก็บไว้ (Auto-Archive) แล้วลบใบลาเก่าออก',
            '  * System Logs          : เก็บ 6 เดือนหลังวันลาจริง/วันลบ (ห้ามลบใบลาอนาคต) กวาดอัตโนมัติตาม retainUntil',
            '  * เอกสาร Soft Delete   : เก็บย้อนหลัง 30 วัน (เกินกำหนดลบทิ้งถาวรเพื่อคืนพื้นที่)',
            '  * Logs & Soft Delete   : เก็บย้อนหลัง 30 วัน (เกินกำหนดลบทิ้งถาวรเพื่อคืนพื้นที่)',
            '  * แชทกลุ่ม / Assign     : แชทกลุ่มเก็บ 15 วัน | ตาราง Assignment ประจำวันเก็บ 7 วัน',
            '  * ประวัติเพดานโควต้า    : รายเดือนเก็บย้อนหลัง 3 เดือน | รายปีตัดรอบทุกวันที่ 16 ม.ค.',
            '  * สมุดบัญชี Sync_Ledger : เกิน 3,000 แถว ส่งออก .csv เข้า Gmail แล้วเคลียร์อัตโนมัติ (คง 500 แถวล่าสุด)',
            '----------------------------------------------------',
            `สรุปผลการสอบเทียบ : ${r.totalIssues === 0 ? 'ผ่านเกณฑ์ 100% (PASS)' : `พบจุดควรตรวจสอบ ${r.totalIssues} รายการ`}`,
            '===================================================='
        ];

        const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const now = getSystemDateObj();
        const fileDateBE = `${now.getFullYear() + 543}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        a.href = url;
        a.download = `LMS_QA_Report_${fileDateBE}.txt`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);

        addLog(`[QA] ส่งออกใบรายงานการสอบเทียบระบบ (LMS_QA_Report_${fileDateBE}.txt)`, 'memo');
        showToast('ส่งออกใบรายงาน QA (.txt) สำเร็จ', 'success');
    }
};