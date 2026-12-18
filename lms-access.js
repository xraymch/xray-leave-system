/* ==================== LMS DELEGATED ACCESS MODULE (lms-access.js v1.1 - Simple Note Mode) ====================
 * - จัดการสิทธิ์หัวหน้าแผนก (สูงสุด 1 คน) + ยืนยันตัวตนชั้นที่ 2 (PIN 6 หลัก)
 * - โหมด Logs แยกชื่อ (User ปกติ vs หัวหน้าแผนก)
 * - บันทึกกรณีพิเศษขอลาเกิน MQL (หัวหน้าบันทึก -> ขึ้นการ์ดหน้าปฏิทิน -> Admin ปรับ MQL เองด้วยเมนูเดิม)
 * ============================================================================================================ */
(function () {
    'use strict';

    const DEPT_ALLOWED_TABS = ['approvals', 'users', 'reports', 'logs'];
    let _deptModeActive = false;
    let _noteTargetUserId = null;

    const esc = (s) => {
        if (typeof escapeHTML === 'function') return escapeHTML(s);
        return String(s ?? '')
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    };

    const fmtMonthTH = (ym) => {
        if (!ym || !ym.includes('-')) return ym || '-';
        const [y, m] = ym.split('-');
        return `${m}/${Number(y) + 543}`;
    };

    const LMS_ACCESS = {
        getConfig() {
            const dh = (db && db.settings) ? db.settings.deptHead : null;
            return (dh && dh.userId && dh.passwordHash) ? dh : null;
        },

        isDeptHeadUser(user = currentUser) {
            if (!user || user.role === 'admin' || !isUserActivated(user)) return false;
            const cfg = this.getConfig();
            return Boolean(cfg && cfg.userId === user.id);
        },

        isDeptHeadActive() {
            return _deptModeActive && this.isDeptHeadUser(currentUser);
        },

        canAccessTab(user, tabName) {
            if (!user) return false;
            if (user.role === 'admin') return true;
            if (this.isDeptHeadActive()) return DEPT_ALLOWED_TABS.includes(tabName);
            return false;
        },

        ensureModals() {
            if (!document.getElementById('deptVerifyModal')) {
                document.body.insertAdjacentHTML('beforeend', `
                <div id="deptVerifyModal" class="hidden fixed inset-0 z-[95] bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-4 no-print" style="overscroll-behavior: contain;">
                    <div class="bg-white rounded-3xl max-w-sm w-full p-7 shadow-2xl border border-amber-200">
                        <div class="text-center mb-5">
                            <div class="w-14 h-14 mx-auto rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-3 text-2xl">🔐</div>
                            <h3 class="text-xl font-extrabold text-slate-900">ยืนยันตัวตนหัวหน้าแผนก</h3>
                            <p id="deptVerifyUserLabel" class="text-xs text-slate-600 mt-1 leading-relaxed">กรอกรหัสผ่านชั้นที่ 2 (6 หลัก) เพื่อเข้าสู่แผงควบคุม</p>
                        </div>
                        <form onsubmit="event.preventDefault(); LMS_ACCESS.submitVerifyPin();" class="space-y-4">
                            <div>
                                <label class="block text-sm font-semibold text-slate-700 mb-1">รหัสผ่านชั้นที่ 2 (6 หลัก)</label>
                                <input type="password" id="deptVerifyPass" required autocomplete="new-password" minlength="6" maxlength="6" placeholder="กรอกรหัสผ่าน 6 หลัก" class="w-full p-2.5 border border-slate-300 rounded-xl outline-none focus:border-amber-500 bg-slate-50 focus:bg-white text-center font-bold tracking-widest text-base">
                            </div>
                            <button type="submit" class="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-sm transition shadow-md">ยืนยันและเข้าแผงควบคุม</button>
                            <div class="text-center pt-1">
                                <button type="button" onclick="LMS_ACCESS.closeVerifyModal()" class="text-xs text-slate-500 hover:text-slate-800 font-semibold hover:underline">ยกเลิก (อยู่ในโหมดผู้ใช้ปกติ)</button>
                            </div>
                        </form>
                    </div>
                </div>`);
            }

            if (!document.getElementById('specialNoteModal')) {
                document.body.insertAdjacentHTML('beforeend', `
                <div id="specialNoteModal" class="hidden fixed inset-0 z-[85] bg-slate-900/65 backdrop-blur-sm flex items-center justify-center p-3 no-print" style="overscroll-behavior: contain;">
                    <div class="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-amber-300 overflow-hidden">
                        <div class="px-5 py-4 bg-amber-50 border-b border-amber-200 flex justify-between items-center gap-2">
                            <div>
                                <h3 class="text-base font-extrabold text-amber-950">📝 บันทึกกรณีพิเศษ (ขอลาเกิน MQL)</h3>
                                <p id="snTargetLabel" class="text-xs text-amber-800 mt-0.5"></p>
                            </div>
                            <button type="button" onclick="LMS_ACCESS.closeSpecialNoteModal()" class="text-slate-400 hover:text-slate-700 p-1">✕</button>
                        </div>
                        <div class="p-5 space-y-3.5 text-sm">
                            <div class="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-[11px] text-amber-900 leading-relaxed">
                                บันทึกนี้จะขึ้นเป็น <strong>การ์ดแจ้งบนหน้าปฏิทิน</strong> และแจ้งเตือนถึง Admin เพื่อปรับเพิ่มเพดาน MQL ให้โดยไม่ต้องชดเชย (ไม่แก้ไขใบลาหรือโควต้าอัตโนมัติ)
                            </div>
                            <div class="grid grid-cols-2 gap-3">
                                <div>
                                    <label class="block text-xs font-bold text-slate-700 mb-1">เดือน/ปีที่ขอเพิ่ม *</label>
                                    <input type="month" id="snMonth" class="w-full p-2.5 border border-slate-300 rounded-xl text-sm font-bold bg-white outline-none focus:border-amber-500">
                                </div>
                                <div>
                                    <label class="block text-xs font-bold text-slate-700 mb-1">จำนวนวันที่เกิน MQL *</label>
                                    <input type="number" id="snDays" value="1" min="0.5" step="0.5" class="w-full p-2.5 border border-slate-300 rounded-xl text-sm font-bold bg-white outline-none focus:border-amber-500">
                                </div>
                            </div>
                            <div>
                                <label class="block text-xs font-bold text-slate-700 mb-1">เหตุผลกรณีพิเศษ *</label>
                                <textarea id="snReason" rows="2" maxlength="200" placeholder="เช่น มีกิจธุระจำเป็นของครอบครัว..." class="w-full p-2.5 border border-amber-300 rounded-xl text-sm outline-none focus:border-amber-500 bg-white resize-none"></textarea>
                            </div>
                        </div>
                        <div class="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
                            <button type="button" onclick="LMS_ACCESS.closeSpecialNoteModal()" class="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-semibold text-xs transition">ยกเลิก</button>
                            <button type="button" onclick="LMS_ACCESS.saveSpecialNote()" class="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-xs transition shadow">บันทึก & แจ้ง Admin</button>
                        </div>
                    </div>
                </div>`);
            }
        },

        // --- Settings Card (Admin Only) ---
        loadDeptHeadSettings() {
            const root = document.getElementById('deptHeadSettingsRoot');
            if (!root) return;
            if (!document.getElementById('deptHeadUserSelect')) {
                root.innerHTML = `
                <div class="bg-amber-50/70 p-5 rounded-2xl border border-amber-200">
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <h4 class="font-bold text-amber-950 flex items-center gap-2">👔 ตั้งค่ารหัสผ่านชั้นที่ 2 สำหรับหัวหน้าแผนก (จำกัดสูงสุด 1 คน)</h4>
                        <span id="deptHeadStatusBadge" class="text-[11px] font-semibold text-slate-400">ยังไม่ตั้งค่า</span>
                    </div>
                    <p class="text-xs text-amber-800 mb-3 leading-relaxed">
                        หัวหน้าแผนกจะเห็นปุ่ม "แผงควบคุม" และต้องกรอกรหัส 6 หลักก่อนเข้า 4 แท็บ (สถานะการลา, จัดการผู้ใช้ดูประวัติ+บันทึกกรณีพิเศษ, สถิติรายงาน และ System Logs) • เว้นช่องรหัสว่างไว้หากใช้รหัสเดิม
                    </p>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                        <div>
                            <label class="block text-xs font-bold text-amber-900 mb-1">เลือกบัญชีหัวหน้าแผนก</label>
                            <select id="deptHeadUserSelect" class="w-full p-2.5 border border-amber-300 rounded-xl text-sm font-semibold bg-white outline-none focus:border-amber-500"></select>
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-amber-900 mb-1">รหัสผ่านชั้นที่ 2 (6 หลัก)</label>
                            <input type="password" id="deptHeadPinInput" autocomplete="new-password" maxlength="6" placeholder="รหัส 6 หลัก (เว้นว่าง = ใช้รหัสเดิม)" class="w-full p-2.5 border border-amber-300 rounded-xl text-sm bg-white outline-none focus:border-amber-500">
                        </div>
                    </div>
                    <div class="flex justify-end">
                        <button type="button" onclick="LMS_ACCESS.saveDeptHeadSettings()" class="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-sm transition shadow-sm">บันทึกข้อมูลหัวหน้าแผนก</button>
                    </div>
                </div>`;
            }

            const sel = document.getElementById('deptHeadUserSelect');
            const pinEl = document.getElementById('deptHeadPinInput');
            const statusEl = document.getElementById('deptHeadStatusBadge');
            const cfg = this.getConfig();
            const candidates = (db.users || []).filter(u => u.role !== 'admin')
                .sort((a, b) => (a.name || '').localeCompare(b.name || '', 'th'));

            sel.innerHTML = '<option value="">-- ไม่กำหนด / ปิดใช้งานสิทธิ์หัวหน้าแผนก --</option>' +
                candidates.map(u => {
                    const inactiveTag = !isUserActivated(u) ? ' [ยังไม่ Activate]' : '';
                    const isSel = cfg && cfg.userId === u.id ? 'selected' : '';
                    return `<option value="${esc(u.id)}" ${isSel}>${esc(u.name)} (@${esc(u.username)})${inactiveTag}</option>`;
                }).join('');

            if (pinEl) pinEl.value = '';
            if (statusEl) {
                const assignedUser = cfg ? candidates.find(u => u.id === cfg.userId) : null;
                if (cfg && assignedUser) {
                    statusEl.textContent = `✓ เปิดใช้งาน: ${assignedUser.name}`;
                    statusEl.className = 'text-[11px] font-bold text-emerald-700';
                } else {
                    statusEl.textContent = 'ยังไม่ตั้งค่า';
                    statusEl.className = 'text-[11px] font-semibold text-slate-400';
                }
            }
        },

        async saveDeptHeadSettings() {
            if (!currentUser || currentUser.role !== 'admin') return;
            const userId = document.getElementById('deptHeadUserSelect')?.value || '';
            const pin = document.getElementById('deptHeadPinInput')?.value || '';
            const existing = this.getConfig();

            let nextCfg = null;
            if (userId) {
                const target = (db.users || []).find(u => u.id === userId && u.role !== 'admin');
                if (!target) { showToast('ไม่พบบัญชีผู้ใช้งานที่เลือก', 'error'); return; }
                if (!isUserActivated(target)) { showToast('กรุณา Activate บัญชีนี้ก่อนแต่งตั้งเป็นหัวหน้าแผนก', 'warning'); return; }
                if (pin) {
                    if (pin.length !== 6) { showToast('รหัสผ่านชั้นที่ 2 ต้องมีครบ 6 หลัก', 'error'); return; }
                    nextCfg = { userId, passwordHash: await hashPassword(pin) };
                } else if (existing && existing.userId === userId && existing.passwordHash) {
                    nextCfg = { userId, passwordHash: existing.passwordHash };
                } else {
                    showToast('กรุณากำหนดรหัสผ่าน 6 หลักสำหรับหัวหน้าแผนก', 'warning');
                    return;
                }
            }

            try {
                db.settings.deptHead = nextCfg;
                await fsSet(COL.META, 'dept_security', { deptHead: nextCfg });
                const publicSettings = { ...db.settings };
                delete publicSettings.adminOperators;
                delete publicSettings.deptHead;
                await fsSet(COL.META, 'settings', publicSettings);

                this.loadDeptHeadSettings();
                if (nextCfg) {
                    const u = db.users.find(x => x.id === nextCfg.userId);
                    addLog(`Admin ตั้งค่าสิทธิ์หัวหน้าแผนก (ชั้นที่ 2): ${u ? u.name : nextCfg.userId}${pin ? ' [ตั้งรหัสใหม่]' : ''}`, 'memo');
                    showToast(`บันทึกสิทธิ์หัวหน้าแผนกให้ ${u ? u.name : ''} เรียบร้อยแล้ว`, 'success');
                } else {
                    addLog('Admin ยกเลิก/ปิดใช้งานสิทธิ์หัวหน้าแผนก (ชั้นที่ 2)', 'memo');
                    showToast('ปิดใช้งานสิทธิ์หัวหน้าแผนกแล้ว', 'success');
                }
            } catch (err) { return; }
        },

        // --- 2nd-Layer Verification ---
        openVerifyModal() {
            if (!this.isDeptHeadUser(currentUser)) {
                showToast('คุณไม่มีสิทธิ์เข้าถึงแผงควบคุม', 'error');
                return;
            }
            this.ensureModals();
            const label = document.getElementById('deptVerifyUserLabel');
            if (label) label.textContent = `บัญชี: ${currentUser.name} — กรอกรหัสผ่านชั้นที่ 2 (6 หลัก) เพื่อเข้าแผงควบคุม`;
            const inp = document.getElementById('deptVerifyPass');
            if (inp) inp.value = '';
            document.getElementById('deptVerifyModal').classList.remove('hidden');
            setTimeout(() => inp && inp.focus(), 80);
        },

        closeVerifyModal() {
            document.getElementById('deptVerifyModal')?.classList.add('hidden');
        },

        async submitVerifyPin() {
            const inp = document.getElementById('deptVerifyPass');
            const pass = inp ? inp.value : '';
            const cfg = this.getConfig();
            if (!cfg || !this.isDeptHeadUser(currentUser)) {
                this.closeVerifyModal();
                showToast('สิทธิ์หัวหน้าแผนกถูกยกเลิกแล้ว', 'error');
                return;
            }
            if (pass.length !== 6) {
                showToast('รหัสผ่านชั้นที่ 2 ต้องมีครบ 6 หลัก', 'error');
                if (inp) inp.value = '';
                return;
            }

            if ((await hashPassword(pass)) === cfg.passwordHash) {
                _deptModeActive = true;
                this.closeVerifyModal();
                if (inp) inp.value = '';
                this.applyPanelPermissions();

                const titleEl = document.getElementById('adminPanelTitle');
                if (titleEl) titleEl.textContent = `แผงควบคุมหัวหน้าแผนก (${currentUser.name})`;

                document.getElementById('mainView').classList.add('hidden');
                const adminView = document.getElementById('adminView');
                adminView.classList.remove('hidden');
                adminView.classList.add('flex');
                if (window.XrayAssistant) XrayAssistant.hide();
                switchAdminTab('approvals');
                addLog('เข้าสู่แผงควบคุม [โหมดหัวหน้าแผนก]', 'memo');
                showToast('เข้าสู่โหมดหัวหน้าแผนกเรียบร้อยแล้ว', 'success');
            } else {
                if (inp) inp.value = '';
                addLog(`🚨 [SECURITY] กรอกรหัสผ่านหัวหน้าแผนกชั้นที่ 2 ผิดพลาด (บัญชี: @${currentUser.username})`, 'memo');
                showToast('รหัสผ่านชั้นที่ 2 ไม่ถูกต้อง', 'error');
            }
        },

        exitMode() {
            _deptModeActive = false;
            _noteTargetUserId = null;
            document.getElementById('deptVerifyModal')?.classList.add('hidden');
            document.getElementById('specialNoteModal')?.classList.add('hidden');
            const titleEl = document.getElementById('adminPanelTitle');
            if (titleEl) titleEl.textContent = 'แผงควบคุมผู้ดูแลระบบ (Admin)';
            this.applyPanelPermissions();
        },

        applyPanelPermissions() {
            const isDept = this.isDeptHeadActive();
            ['messages', 'security', 'holidays', 'settings', 'qa'].forEach(t => {
                document.getElementById(`tabBtn-${t}`)?.classList.toggle('hidden', isDept);
            });
            document.querySelectorAll('[data-admin-only="true"]').forEach(el => {
                el.classList.toggle('hidden', isDept);
            });
            const usersSub = document.getElementById('adminUsersSubtitle');
            if (usersSub) {
                usersSub.textContent = isDept
                    ? 'โหมดหัวหน้าแผนก: ดูประวัติโควต้ารายบุคคล (อ่านอย่างเดียว) และบันทึกกรณีพิเศษขอลาเกิน MQL'
                    : 'ผู้ใช้งานที่ลงทะเบียนใหม่ต้องกำหนดโควต้าส่วนตัวและกดปุ่ม Activate ก่อนจึงจะทำรายการจองลาได้';
            }
        },

        // --- Simple Special Case Note (No leave/quota mutation) ---
        openSpecialNoteModal(userId) {
            const isAdmin = currentUser && currentUser.role === 'admin';
            const isDept = this.isDeptHeadActive();
            if (!isAdmin && !isDept) return;
            if (isDept && userId === currentUser.id) {
                showToast('หัวหน้าแผนกไม่สามารถบันทึกกรณีพิเศษให้บัญชีตนเองได้ กรุณาแจ้ง Admin', 'error');
                return;
            }
            const targetUser = (db.users || []).find(u => u.id === userId);
            if (!targetUser || targetUser.role === 'admin') return;

            this.ensureModals();
            _noteTargetUserId = userId;
            document.getElementById('snTargetLabel').textContent = `พนักงาน: ${targetUser.name} (${targetUser.jobTitle || '-'})`;
            const nowD = getSystemDateObj();
            document.getElementById('snMonth').value = `${nowD.getFullYear()}-${String(nowD.getMonth() + 1).padStart(2, '0')}`;
            document.getElementById('snDays').value = '1';
            document.getElementById('snReason').value = '';
            document.getElementById('specialNoteModal').classList.remove('hidden');
        },

        closeSpecialNoteModal() {
            _noteTargetUserId = null;
            document.getElementById('specialNoteModal')?.classList.add('hidden');
        },

        async saveSpecialNote() {
            const month = document.getElementById('snMonth')?.value || '';
            const days = Number(document.getElementById('snDays')?.value);
            const reason = (document.getElementById('snReason')?.value || '').trim();
            const targetUser = (db.users || []).find(u => u.id === _noteTargetUserId);
            if (!targetUser) return;
            if (!month) { showToast('กรุณาเลือกเดือน/ปี', 'warning'); return; }
            if (!Number.isFinite(days) || days <= 0 || Math.round(days * 100) % 50 !== 0) {
                showToast('กรุณาระบุจำนวนวันเป็นทวีคูณของ 0.5 (เช่น 0.5, 1, 1.5)', 'error');
                return;
            }
            if (!reason) { showToast('กรุณาระบุเหตุผลกรณีพิเศษ', 'warning'); return; }

            const noteObj = {
                id: generateId('smql'),
                userId: targetUser.id,
                userName: targetUser.name,
                month,
                extraDays: days,
                reason,
                approvedBy: currentUser.name,
                adminAcked: false,
                createdAt: getSystemNow()
            };

            const list = Array.isArray(db.settings.specialMqlNotes) ? db.settings.specialMqlNotes : [];
            db.settings.specialMqlNotes = [noteObj, ...list].slice(0, 50);

            try {
                await fsSaveSettings();
                const msg = `หัวหน้าอนุมัติให้ ${targetUser.name} ลาเพิ่มกรณีพิเศษเกิน MQL เดือน ${fmtMonthTH(month)} จำนวน +${days} วัน เนื่องจาก: "${reason}" (รอ Admin ปรับเพดาน MQL ให้โดยไม่ต้องชดเชย)`;
                addLog(`[SPECIAL-MQL] ${msg}`, 'memo');
                if (typeof addSecurityAlert === 'function') {
                    addSecurityAlert('special_mql_note', currentUser.username, msg, {
                        noteId: noteObj.id,
                        userId: targetUser.id,
                        userName: targetUser.name,
                        month,
                        extraDays: days,
                        reason,
                        approvedBy: currentUser.name
                    }).catch(() => {});
                }
                this.closeSpecialNoteModal();
                if (typeof renderQuotas === 'function') renderQuotas();
                showToast('บันทึกกรณีพิเศษและแจ้งเตือน Admin แล้ว', 'success');
            } catch (err) { return; }
        },

        async dismissSpecialNote(noteId) {
            if (!currentUser || currentUser.role !== 'admin') return;
            const list = Array.isArray(db.settings.specialMqlNotes) ? db.settings.specialMqlNotes : [];
            const target = list.find(x => x.id === noteId);
            if (!target) return;
            db.settings.specialMqlNotes = list.filter(x => x.id !== noteId);
            try {
                await fsSaveSettings();
                addLog(`Admin ลบ/ปิดการ์ดแจ้งกรณีพิเศษของ ${target.userName} (เดือน ${fmtMonthTH(target.month)} +${target.extraDays} วัน)`, 'memo');
                if (typeof renderQuotas === 'function') renderQuotas();
                showToast('ปิดการ์ดแจ้งกรณีพิเศษแล้ว', 'success');
            } catch (err) { return; }
        },

        async ackAndOpenMqlModal(alertId) {
            if (!currentUser || currentUser.role !== 'admin') return;
            const a = (db.securityAlerts || []).find(x => x.id === alertId);
            if (!a || a.resolved) return;

            const meta = (a.meta && typeof a.meta === 'object') ? a.meta : null;
            try {
                await fsSet(COL.ALERTS, a.id, {
                    ...a,
                    resolved: true,
                    resolvedAt: firebase.firestore.FieldValue.serverTimestamp()
                });

                if (meta && meta.noteId && Array.isArray(db.settings.specialMqlNotes)) {
                    let changed = false;
                    db.settings.specialMqlNotes = db.settings.specialMqlNotes.map(n => {
                        if (n && n.id === meta.noteId && !n.adminAcked) {
                            changed = true;
                            return { ...n, adminAcked: true };
                        }
                        return n;
                    });
                    if (changed) fsSaveSettings().catch(() => {});
                }

                addLog(`Admin กดรับทราบกรณีพิเศษ (เกิน MQL) และเปิดหน้าเพิ่มโควต้ารายเดือน: ${a.message}`, 'memo');
            } catch (err) {
                return;
            }

            if (typeof openTransferModal === 'function') {
                openTransferModal();
                document.getElementById('transActionType').value = 'add';
                if (typeof toggleTransFields === 'function') toggleTransFields();
                document.getElementById('transType').value = 't_max_monthly_days';
                if (typeof toggleTransYearField === 'function') toggleTransYearField();

                if (meta) {
                    if (meta.userId && (db.users || []).some(u => u.id === meta.userId)) {
                        document.getElementById('transTo').value = meta.userId;
                    }
                    if (meta.month) {
                        document.getElementById('transTargetMonth').value = meta.month;
                    }
                    if (meta.extraDays) {
                        document.getElementById('transAmount').value = meta.extraDays;
                    }
                    const approverText = meta.approvedBy || 'หัวหน้าแผนก';
                    document.getElementById('transMemo').value =
                        `หัวหน้าอนุมัติกรณีพิเศษ (${approverText}): ${meta.reason || '-'} (+${meta.extraDays || 1} วัน เดือน ${fmtMonthTH(meta.month)})`;

                    if (meta.userId && meta.month && typeof getEffectiveMonthlyMaxDays === 'function' && getEffectiveMonthlyMaxDays(meta.userId, meta.month) === null) {
                        showToast(`เดือน ${fmtMonthTH(meta.month)} ยังไม่ได้ตั้งเพดาน MQL (เป็นไม่จำกัด) กรุณาตั้งค่าที่แท็บตั้งค่าระบบก่อนกดบันทึก`, 'warning');
                        return;
                    }
                } else {
                    document.getElementById('transMemo').value = a.message || '';
                }
                showToast('รับทราบแล้ว — เติมข้อมูลเพิ่มโควต้ารายเดือนให้พร้อมตรวจสอบและกดบันทึก', 'success');
            }
        },

        // --- Calendar Card (ต่อจากการ์ดวันพักร้อนใน #quotasContainer) ---// --- Calendar Card (ต่อจากการ์ดวันพักร้อนใน #quotasContainer) ---
        renderCalendarCard() {
            const container = document.getElementById('quotasContainer');
            if (!container || !currentUser) return;
            const viewMonthStr = `${currentViewDate.getFullYear()}-${String(currentViewDate.getMonth() + 1).padStart(2, '0')}`;
            const notes = (Array.isArray(db.settings.specialMqlNotes) ? db.settings.specialMqlNotes : [])
                .filter(n => n && n.month === viewMonthStr);
            if (notes.length === 0) return;

            const isAdmin = currentUser.role === 'admin';
            const itemsHtml = notes.map(n => `
                <div class="flex items-center justify-between gap-2 text-[11px] leading-tight bg-amber-50/70 border border-amber-200 rounded-lg px-2.5 py-1.5">
                    <div class="text-amber-950 min-w-0">
                        <span class="inline-block px-1.5 py-0.5 rounded bg-amber-200/80 text-amber-950 font-bold text-[10px] mr-1">หัวหน้าอนุมัติ (${esc(n.approvedBy || 'หัวหน้าแผนก')})</span>
                        <strong>${esc(n.userName)}</strong> ลาเพิ่ม <span class="font-extrabold text-amber-700">+${n.extraDays} วัน</span> • ${esc(n.reason)}
                        ${n.adminAcked ? `<span class="ml-1 text-[10px] font-bold text-emerald-700">✓ Admin รับทราบแล้ว</span>` : `<span class="ml-1 text-[10px] font-semibold text-slate-500">(รอ Admin)</span>`}
                    </div>
                    ${isAdmin ? `<button type="button" onclick="LMS_ACCESS.dismissSpecialNote('${esc(n.id)}')" class="shrink-0 px-1.5 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px]" title="ปรับ MQL แล้ว / ปิดการ์ดนี้">✓</button>` : ''}
                </div>
            `).join('');

            container.innerHTML += `
                <div class="bg-white rounded-2xl shadow-sm border border-amber-200 overflow-hidden flex flex-col sm:col-span-2">
                    <div class="bg-amber-100 px-4 py-3 flex justify-between items-center border-b border-amber-200 gap-2">
                        <div class="flex items-center gap-2">
                            <span class="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                            <h3 class="font-bold text-amber-900 text-sm leading-tight">บันทึกกรณีพิเศษ (เกิน MQL)</h3>
                        </div>
                        <span class="text-[11px] bg-white/80 text-amber-900 px-2.5 py-0.5 rounded-full font-bold whitespace-nowrap shadow-sm border border-amber-200">เดือน ${fmtMonthTH(viewMonthStr)}</span>
                    </div>
                    <div class="p-3 space-y-1.5 max-h-36 overflow-y-auto bg-white">${itemsHtml}</div>
                </div>
            `;
        }
    };

    window.LMS_ACCESS = LMS_ACCESS;
})();