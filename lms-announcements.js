/* ==================== LMS ANNOUNCEMENTS & DRIVE VAULT MODULE (lms-announcements.js v1.2) ====================
 * รวมระบบประกาศ (Rich Text + Popup + รับทราบ + แจ้งแชทกลุ่ม) และคลังเอกสาร Google Drive 4 หมวด
 * - การ์ด 4 หมวดแสดงชื่อผู้อัปเดตและวันเวลาล่าสุด
 * - เปิดเอกสารผ่าน Embedded Google Drive Viewer (iframe /preview) พร้อมปุ่ม "เปิดเต็มจอใน Drive"
 * - ตาราง Assign และ ตารางเวร แสดงเฉพาะ 3 เดือน: เดือนก่อน | เดือนนี้ | เดือนหน้า
 * - ตารางเวร รองรับถ่ายรูป/เลือกรูป ย่อขนาดและส่งทับไฟล์รายเดือนผ่าน Google Apps Script Web App
 *
 * สิทธิ์ 4 ระดับ (ไม่ใช้ PIN สำหรับผู้จัดเวร — เช็กจากบัญชีที่ล็อกอิน + ติ๊กชื่อใน Admin):
 *   1. Admin     : จัดการประกาศ + เอกสารทั้ง 4 หมวด + ลิงก์โฟลเดอร์ Drive + ตั้งค่า Apps Script + ติ๊กเลือกผู้จัดเวร
 *   2. หัวหน้าแผนก: ตามสิทธิ์ User ทั่วไป (เว้นแต่ Admin ติ๊กเพิ่มเป็นผู้จัดเวรด้วย)
 *   3. ผู้จัดเวร   : เห็นแถบ "⚙️ จัดการประกาศ" ใน Popup — แก้ข้อความประกาศและจัดการลิงก์ทั้ง 4 หมวดได้
 *   4. User ทั่วไป : เปิดดูทั้ง 4 หมวด และถ่ายรูป/เลือกรูปอัปเดตทับไฟล์ "ตารางเวร" ได้อย่างเดียว (ลบไม่ได้)
 *
 * เอกสารใน COL.META:
 *   - board_holiday          : ลิงก์วันหยุดประจำปี
 *   - board_staffing         : ลิงก์อัตรากำลัง
 *   - board_assign           : ลิงก์ตาราง Assign รายเดือน { months: { 'YYYY-MM': {...} } }
 *   - board_roster           : ตารางเวรรายเดือน { months: { 'YYYY-MM': {...} } } (รองรับโครงสร้างเก่าด้วย)
 *   - board_scheduler_access : รายชื่อ userId ผู้จัดเวร { schedulerIds: [...] } (Admin แก้เท่านั้น)
 *   - board_assign_access    : (อ่านสำรองจาก v1.0 หากยังไม่เคยกดบันทึกสิทธิ์ผู้จัดเวร)
 * ============================================================================================================ */
(function () {
    'use strict';

    const META_DOCS = {
        holiday: 'board_holiday',
        staffing: 'board_staffing',
        assign: 'board_assign',
        roster: 'board_roster',
        schedulerAccess: 'board_scheduler_access',
        legacyAssignAccess: 'board_assign_access'
    };

    const CATEGORY_META = {
        holiday: {
            key: 'holiday',
            shortLabel: 'วันหยุดประจำปี',
            title: 'ประกาศวันหยุดประจำปี',
            icon: '📅',
            permHint: 'อัปเดตได้เฉพาะ Admin และผู้จัดเวร',
            btnActive: 'bg-rose-50 hover:bg-rose-100 text-rose-800 border-rose-200',
            btnEmpty: 'bg-slate-50 hover:bg-slate-100 text-slate-500 border-slate-200'
        },
        staffing: {
            key: 'staffing',
            shortLabel: 'อัตรากำลัง',
            title: 'เอกสารอัตรากำลัง',
            icon: '👥',
            permHint: 'อัปเดตได้เฉพาะ Admin และผู้จัดเวร',
            btnActive: 'bg-sky-50 hover:bg-sky-100 text-sky-800 border-sky-200',
            btnEmpty: 'bg-slate-50 hover:bg-slate-100 text-slate-500 border-slate-200'
        },
        roster: {
            key: 'roster',
            shortLabel: 'ตารางเวร',
            title: 'ตารางเวรประจำเดือน (ล่าสุด)',
            icon: '🕒',
            permHint: 'พนักงานที่เปิดใช้งานแล้วทุกคนถ่ายรูปอัปเดตทับไฟล์เดิมได้ (ลบได้เฉพาะ Admin/ผู้จัดเวร)',
            btnActive: 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200',
            btnEmpty: 'bg-slate-50 hover:bg-slate-100 text-slate-500 border-slate-200'
        },
        assign: {
            key: 'assign',
            shortLabel: 'ตาราง Assign',
            title: 'ตาราง Assign ประจำเดือน',
            icon: '🗂️',
            permHint: 'อัปเดตได้เฉพาะ Admin และผู้จัดเวร',
            btnActive: 'bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border-indigo-200',
            btnEmpty: 'bg-slate-50 hover:bg-slate-100 text-slate-500 border-slate-200'
        }
    };

    const CATEGORY_ORDER = ['holiday', 'staffing', 'roster', 'assign'];
    const TH_MONTHS_SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    const TH_MONTHS_FULL = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];

    // ==================== Utilities ====================
    const esc = (s) => {
        if (typeof escapeHTML === 'function') return escapeHTML(s);
        return String(s ?? '')
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    };

    const plainTextOf = (html) => {
        if (typeof stripHtmlTags === 'function') return stripHtmlTags(html);
        const temp = document.createElement('div');
        temp.innerHTML = html || '';
        return temp.textContent || temp.innerText || '';
    };

    const nowMs = () => (typeof getSystemNow === 'function' ? getSystemNow() : Date.now());
    const todayDateObj = () => (typeof getSystemDateObj === 'function' ? getSystemDateObj() : new Date());

    function getCurrMonthStr() {
        const d = todayDateObj();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    }

    function shiftMonthStr(monthStr, delta) {
        const [y, m] = String(monthStr || getCurrMonthStr()).split('-').map(Number);
        if (!y || !m) return getCurrMonthStr();
        const d = new Date(y, m - 1 + delta, 1);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    }

    function getThreeMonthWindow() {
        const curr = getCurrMonthStr();
        return [
            { key: shiftMonthStr(curr, -1), label: 'เดือนก่อน' },
            { key: curr, label: 'เดือนนี้' },
            { key: shiftMonthStr(curr, 1), label: 'เดือนหน้า' }
        ];
    }

    function fmtMonthTH(monthStr, full = false) {
        const [y, m] = String(monthStr || '').split('-').map(Number);
        if (!y || !m || m < 1 || m > 12) return monthStr || '-';
        return `${(full ? TH_MONTHS_FULL : TH_MONTHS_SHORT)[m - 1]} ${y + 543}`;
    }

    function fmtDateTimeTH(ts) {
        if (!ts) return '-';
        if (typeof formatDateTimeTH === 'function') return formatDateTimeTH(ts, false) + ' น.';
        const ms = typeof toMillis === 'function' ? toMillis(ts) : Number(ts);
        if (!ms || Number.isNaN(ms)) return '-';
        const d = new Date(ms);
        return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear() + 543} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} น.`;
    }

    function fmtShortDateTimeTH(ts) {
        if (!ts) return '';
        const ms = typeof toMillis === 'function' ? toMillis(ts) : Number(ts);
        if (!ms || Number.isNaN(ms)) return '';
        const d = new Date(ms);
        return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }

    function safeUrl(raw) {
        const s = String(raw || '').trim();
        if (!s) return '';
        try {
            const u = new URL(s);
            if (u.protocol !== 'https:') return '';
            return u.href;
        } catch (err) {
            return '';
        }
    }

    function isGoogleDriveUrl(url) {
        const s = String(url || '').toLowerCase();
        return s.includes('drive.google.com') || s.includes('docs.google.com');
    }

    function isDriveFolderUrl(url) {
        return /\/drive\/folders\//i.test(String(url || ''));
    }

    function extractDriveFileId(rawUrl) {
        const s = String(rawUrl || '').trim();
        if (!s) return '';
        const mPath = s.match(/\/(?:file|document|spreadsheets|presentation)\/d\/([A-Za-z0-9_-]{10,})/);
        if (mPath) return mPath[1];
        try {
            const u = new URL(s);
            const idParam = u.searchParams.get('id');
            if (idParam && /^[A-Za-z0-9_-]{10,}$/.test(idParam)) return idParam;
        } catch (_) {}
        return '';
    }

    function toDrivePreviewUrl(rawUrl, cacheVer = '') {
        const cleaned = safeUrl(rawUrl);
        if (!cleaned || isDriveFolderUrl(cleaned)) return '';
        const verSuffix = cacheVer ? `v=${encodeURIComponent(String(cacheVer))}` : '';
        const docsMatch = cleaned.match(/^https:\/\/docs\.google\.com\/(document|spreadsheets|presentation)\/d\/([A-Za-z0-9_-]+)/);
        if (docsMatch) {
            const type = docsMatch[1];
            const id = docsMatch[2];
            const extra = type === 'spreadsheets' ? 'widget=true&headers=false' : '';
            const qs = [extra, verSuffix].filter(Boolean).join('&');
            return `https://docs.google.com/${type}/d/${id}/preview${qs ? '?' + qs : ''}`;
        }
        const fileId = extractDriveFileId(cleaned);
        if (fileId && isGoogleDriveUrl(cleaned)) {
            return `https://drive.google.com/file/d/${fileId}/preview${verSuffix ? '?' + verSuffix : ''}`;
        }
        return '';
    }

    function compressImageForRoster(file, enhanceMode = 'clear') {
        return new Promise((resolve, reject) => {
            const objUrl = URL.createObjectURL(file);
            const img = new Image();
            img.onload = () => {
                try {
                    const MAX_SIDE = 2048;
                    let w = img.naturalWidth || img.width;
                    let h = img.naturalHeight || img.height;
                    if (!w || !h) throw new Error('ขนาดภาพไม่ถูกต้อง');
                    if (Math.max(w, h) > MAX_SIDE) {
                        const ratio = MAX_SIDE / Math.max(w, h);
                        w = Math.round(w * ratio);
                        h = Math.round(h * ratio);
                    }
                    const canvas = document.createElement('canvas');
                    canvas.width = w;
                    canvas.height = h;
                    const ctx = canvas.getContext('2d');
                    if (!ctx) throw new Error('ไม่สามารถประมวลผลภาพได้');

                    if (enhanceMode === 'clear' && typeof ctx.filter === 'string') {
                        ctx.filter = 'contrast(1.22) brightness(1.06) saturate(1.05)';
                        ctx.drawImage(img, 0, 0, w, h);
                        ctx.filter = 'none';
                    } else {
                        ctx.drawImage(img, 0, 0, w, h);
                        if (enhanceMode === 'clear') {
                            const imgData = ctx.getImageData(0, 0, w, h);
                            const d = imgData.data;
                            const c = 1.22;
                            const b = 12;
                            for (let i = 0; i < d.length; i += 4) {
                                d[i] = Math.max(0, Math.min(255, c * (d[i] - 128) + 128 + b));
                                d[i + 1] = Math.max(0, Math.min(255, c * (d[i + 1] - 128) + 128 + b));
                                d[i + 2] = Math.max(0, Math.min(255, c * (d[i + 2] - 128) + 128 + b));
                            }
                            ctx.putImageData(imgData, 0, 0);
                        }
                    }

                    let dataUrl = canvas.toDataURL('image/jpeg', 0.86);
                    if (dataUrl.length > 3500000) {
                        dataUrl = canvas.toDataURL('image/jpeg', 0.74);
                    }
                    const base64 = dataUrl.split(',')[1] || '';
                    const approxKb = Math.round((base64.length * 0.75) / 1024);
                    resolve({ dataUrl, base64, approxKb, width: w, height: h, mimeType: 'image/jpeg' });
                } catch (err) {
                    reject(err);
                } finally {
                    URL.revokeObjectURL(objUrl);
                }
            };
            img.onerror = () => {
                URL.revokeObjectURL(objUrl);
                reject(new Error('ไม่สามารถอ่านไฟล์ภาพนี้ได้ (แนะนำเลือกไฟล์ JPG / PNG หรือถ่ายผ่านกล้อง)'));
            };
            img.src = objUrl;
        });
    }

    function isSafeCssColor(val) {
        const s = String(val || '').trim();
        if (!s) return false;
        return /^(#[0-9a-fA-F]{3,8}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(\s*,\s*[0-9.]+)?\s*\)|transparent|[a-zA-Z]{3,20})$/.test(s);
    }

    function sanitizeAnnouncementHTML(rawHtml) {
        if (!rawHtml) return '';
        const parser = new DOMParser();
        const doc = parser.parseFromString(String(rawHtml), 'text/html');
        const allowedTags = new Set(['B', 'STRONG', 'U', 'SPAN', 'FONT', 'BR', 'DIV', 'P']);

        function cleanNode(node) {
            Array.from(node.childNodes).forEach(child => {
                if (child.nodeType === Node.ELEMENT_NODE) {
                    if (!allowedTags.has(child.tagName)) {
                        node.replaceChild(document.createTextNode(child.textContent || ''), child);
                    } else {
                        const colorAttr = child.getAttribute('color');
                        const styleColor = child.style ? child.style.color : '';
                        const styleBg = child.style ? child.style.backgroundColor : '';
                        const styleDeco = child.style ? child.style.textDecoration : '';
                        const styleWeight = child.style ? child.style.fontWeight : '';

                        Array.from(child.attributes).forEach(attr => child.removeAttribute(attr.name));

                        if (isSafeCssColor(colorAttr)) child.style.color = colorAttr.trim();
                        if (isSafeCssColor(styleColor)) child.style.color = styleColor.trim();
                        if (isSafeCssColor(styleBg) && styleBg.trim().toLowerCase() !== 'transparent') {
                            child.style.backgroundColor = styleBg.trim();
                            child.style.padding = '0 3px';
                            child.style.borderRadius = '4px';
                        }
                        if (styleDeco && styleDeco.includes('underline')) {
                            child.style.textDecoration = 'underline';
                        }
                        if (styleWeight && /^(bold|bolder|normal|[1-9]00)$/i.test(styleWeight.trim())) {
                            child.style.fontWeight = styleWeight.trim();
                        }
                        cleanNode(child);
                    }
                } else if (child.nodeType !== Node.TEXT_NODE) {
                    node.removeChild(child);
                }
            });
        }

        cleanNode(doc.body);
        return doc.body.innerHTML;
    }

    function notify(msg, type = 'info') {
        if (typeof showToast === 'function') showToast(msg, type);
        else alert(msg);
    }

    function writeLog(msg, level = 'memo') {
        if (typeof addLog === 'function') addLog(msg, level);
    }

    function isAdminUser() {
        return Boolean(typeof currentUser !== 'undefined' && currentUser && currentUser.role === 'admin');
    }

    function isActivatedUser() {
        if (typeof currentUser === 'undefined' || !currentUser) return false;
        if (currentUser.role === 'admin') return true;
        return typeof isUserActivated === 'function' ? isUserActivated(currentUser) : Boolean(currentUser.isActive);
    }

    // ==================== Main Module ====================
    const LMS_ANNOUNCEMENTS = {
        docsLoaded: false,
        _hasSchedulerDoc: false,
        docs: {
            holiday: null,
            staffing: null,
            roster: { months: {} },
            assign: { months: {} }
        },
        schedulerIds: [],
        activeCategory: null,
        activeManageTab: 'text',
        assignMonth: getCurrMonthStr(),
        rosterMonth: getCurrMonthStr(),
        editingForm: false,
        _rosterDraft: null,
        _rosterUploading: false,
        _pendingConfirmFn: null,

        _isMonthlyCat(cat) {
            return cat === 'assign' || cat === 'roster';
        },

        _getSelectedMonth(cat) {
            return cat === 'roster' ? (this.rosterMonth || getCurrMonthStr()) : (this.assignMonth || getCurrMonthStr());
        },

        _getMonthsMap(cat) {
            const doc = this.docs[cat];
            if (!doc) return {};
            if (doc.months && typeof doc.months === 'object') return doc.months;
            if (cat === 'roster' && safeUrl(doc.url)) {
                return { [getCurrMonthStr()]: doc };
            }
            return {};
        },

        // ---- Existing Announcement Compatibility ----
        getAnnouncementReadKey() {
            return (typeof currentUser !== 'undefined' && currentUser)
                ? `lms_announce_read_${currentUser.id}`
                : 'lms_announce_read';
        },

        hasAnnouncementText() {
            const raw = (typeof db !== 'undefined' && db.settings && db.settings.announcement) || '';
            return plainTextOf(sanitizeAnnouncementHTML(raw)).trim().length > 0;
        },

        shouldShowAutoAnnouncement() {
            if (typeof currentUser === 'undefined' || !currentUser) return false;
            const updatedTs = (db.settings && db.settings.announcementUpdated) ? toMillis(db.settings.announcementUpdated) : 0;
            const lastReadTs = Number(localStorage.getItem(this.getAnnouncementReadKey()) || 0);
            return this.hasAnnouncementText() && updatedTs > lastReadTs;
        },

        getLatestRosterUpdateTs() {
            const monthsMap = this._getMonthsMap('roster');
            let maxTs = 0;
            getThreeMonthWindow().forEach(w => {
                const rec = monthsMap[w.key];
                if (rec && safeUrl(rec.url) && rec.updatedAt) {
                    const ts = typeof toMillis === 'function' ? toMillis(rec.updatedAt) : Number(rec.updatedAt);
                    if (ts > maxTs) maxTs = ts;
                }
            });
            return maxTs;
        },

        getLatestBoardUpdateTs() {
            const annTs = (this.hasAnnouncementText() && db.settings && db.settings.announcementUpdated)
                ? (typeof toMillis === 'function' ? toMillis(db.settings.announcementUpdated) : Number(db.settings.announcementUpdated))
                : 0;
            return Math.max(annTs, this.getLatestRosterUpdateTs());
        },

        hasUnreadBoardUpdate() {
            if (typeof currentUser === 'undefined' || !currentUser) return false;
            const latestTs = this.getLatestBoardUpdateTs();
            const lastReadTs = Number(localStorage.getItem(this.getAnnouncementReadKey()) || 0);
            return latestTs > lastReadTs;
        },

        checkAnnouncementBlink() {
            const btn = document.getElementById('announcementBtn');
            const dot = document.getElementById('announcementUnreadDot');
            if (!btn || !dot || typeof currentUser === 'undefined' || !currentUser) return;

            const hasUnread = this.hasUnreadBoardUpdate();
            if (hasUnread) {
                btn.classList.add('animate-pulse', 'ring-2', 'ring-amber-400', 'bg-amber-500/40');
                dot.classList.remove('hidden');
            } else {
                btn.classList.remove('animate-pulse', 'ring-2', 'ring-amber-400', 'bg-amber-500/40');
                dot.classList.add('hidden');
            }

            if (typeof navigator !== 'undefined' && 'setAppBadge' in navigator && 'clearAppBadge' in navigator) {
                if (hasUnread) navigator.setAppBadge(1).catch(() => {});
                else navigator.clearAppBadge().catch(() => {});
            }

            if (window.XrayAssistant && typeof XrayAssistant.updateSpeechBubble === 'function') {
                XrayAssistant.updateSpeechBubble();
            }
        },

        // ---- Permissions (Admin + Ticked ผู้จัดเวร, No PIN) ----
        isScheduler() {
            if (!isActivatedUser()) return false;
            return this.schedulerIds.includes(currentUser.id);
        },

        canManageAnnouncements() {
            return isAdminUser() || this.isScheduler();
        },

        canEditCategory(cat) {
            if (cat === 'holiday' || cat === 'staffing' || cat === 'assign') return this.canManageAnnouncements();
            if (cat === 'roster') return isActivatedUser();
            return false;
        },

        canDeleteDoc() {
            return this.canManageAnnouncements();
        },

        // ---- Rich-Text Announcement Save / Clear ----
        execAnnounceCmd(command, value = null) {
            const editor = document.getElementById('settingAnnouncementEditor');
            if (!editor) return;
            editor.focus();
            document.execCommand('styleWithCSS', false, true);
            document.execCommand(command, false, value);
        },

        async saveAnnouncement() {
            if (!this.canManageAnnouncements()) {
                notify('คุณไม่มีสิทธิ์แก้ไขประกาศจากระบบ', 'error');
                return;
            }
            const editor = document.getElementById('settingAnnouncementEditor');
            const sanitized = sanitizeAnnouncementHTML(editor ? editor.innerHTML : '');
            const plainText = plainTextOf(sanitized).trim();
            const saveBtn = document.getElementById('lmsAnnSaveBtn');

            const doSave = async () => {
                const hasContent = plainText.length > 0;
                db.settings.announcement = hasContent ? sanitized : '';
                db.settings.announcementUpdated = firebase.firestore.FieldValue.serverTimestamp();
                try {
                    await fsSaveSettings();
                    if (hasContent && typeof sendSystemChatMessage === 'function') {
                        const preview = plainText.length > 120 ? plainText.substring(0, 120) + '...' : plainText;
                        await sendSystemChatMessage(`📢 ประกาศใหม่จากระบบ:\n"${preview}"\n(กรุณากดปุ่ม "ประกาศ" ด้านบนเพื่ออ่านรายละเอียดและเอกสาร Google Drive)`);
                    }
                    const roleTag = isAdminUser() ? '[ANNOUNCEMENT]' : '[ANNOUNCEMENT-SCHEDULER]';
                    writeLog(hasContent ? `${roleTag} อัปเดตข้อความประกาศระบบ` : `${roleTag} ล้างข้อความประกาศระบบ`, 'memo');
                    this.checkAnnouncementBlink();
                    this._renderPopupContent();
                    this.renderSettingsSummaryBar();
                    notify('บันทึกประกาศสำเร็จ', 'success');
                } catch (err) {
                    notify('บันทึกประกาศไม่สำเร็จ กรุณาลองใหม่อีกครั้ง', 'error');
                }
            };

            if (typeof withActionLock === 'function') await withActionLock('saveAnnouncement', doSave, saveBtn);
            else await doSave();
        },

        clearAnnouncementPrompt() {
            if (!this.canManageAnnouncements()) return;
            this.openConfirmModal(
                '<div>ยืนยันการลบข้อความประกาศปัจจุบัน?</div><div class="text-[11px] text-slate-500">เอกสารในคลัง Google Drive ทั้ง 4 หมวดจะยังคงอยู่ตามเดิม</div>',
                async () => {
                    const editor = document.getElementById('settingAnnouncementEditor');
                    if (editor) editor.innerHTML = '';
                    await this.saveAnnouncement();
                }
            );
        },

        // ---- Cloud Metadata Sync ----
        applyMetaDoc(idStr, data) {
            if (idStr === META_DOCS.holiday) this.docs.holiday = data || null;
            else if (idStr === META_DOCS.staffing) this.docs.staffing = data || null;
            else if (idStr === META_DOCS.assign) {
                this.docs.assign = { months: (data && data.months && typeof data.months === 'object') ? data.months : {} };
            } else if (idStr === META_DOCS.roster) {
                if (data && data.months && typeof data.months === 'object') {
                    this.docs.roster = { months: data.months };
                } else {
                    this.docs.roster = data || { months: {} };
                }
            } else if (idStr === META_DOCS.schedulerAccess) {
                if (data && Array.isArray(data.schedulerIds)) {
                    this.schedulerIds = data.schedulerIds;
                    this._hasSchedulerDoc = true;
                }
            } else if (idStr === META_DOCS.legacyAssignAccess) {
                if (!this._hasSchedulerDoc && data && Array.isArray(data.uploaderIds)) {
                    this.schedulerIds = data.uploaderIds;
                }
            } else return;

            this.refreshOpenViews(idStr);
        },

        async loadDocs(force = false) {
            if (this.docsLoaded && !force) return;
            if (typeof fs === 'undefined' || !fs || typeof COL === 'undefined' || !COL.META) return;

            await Promise.all(Object.values(META_DOCS).map(async (idStr) => {
                try {
                    const snap = await fs.collection(COL.META).doc(idStr).get();
                    const data = (snap && snap.exists) ? snap.data() : null;
                    this.applyMetaDoc(idStr, data);
                } catch (err) {
                    console.warn('Board doc load skipped:', idStr, err?.code || err?.message);
                }
            }));
            this.docsLoaded = true;
            this.refreshOpenViews();
        },

        async saveMetaDoc(idStr, payload) {
            if (typeof fsSet === 'function' && typeof COL !== 'undefined' && COL.META) {
                await fsSet(COL.META, idStr, payload);
            } else if (typeof fs !== 'undefined' && fs && typeof COL !== 'undefined' && COL.META) {
                await fs.collection(COL.META).doc(idStr).set(payload);
            }
            this.applyMetaDoc(idStr, payload);
        },

        getFolderUrl(cat) {
            const folders = (db.settings && db.settings.boardFolders) || {};
            return safeUrl(folders[cat] || '');
        },

        getDocRecord(cat, monthStr) {
            if (this._isMonthlyCat(cat)) {
                const m = monthStr || this._getSelectedMonth(cat);
                return this._getMonthsMap(cat)[m] || null;
            }
            return this.docs[cat] || null;
        },

        hasAnyLink(cat) {
            if (this._isMonthlyCat(cat)) {
                const months = this._getMonthsMap(cat);
                return getThreeMonthWindow().some(w => months[w.key] && safeUrl(months[w.key].url));
            }
            const rec = this.docs[cat];
            return Boolean(rec && safeUrl(rec.url));
        },

        _getVaultCardRecord(cat) {
            if (!this._isMonthlyCat(cat)) {
                const rec = this.docs[cat];
                return (rec && safeUrl(rec.url)) ? { rec, prefix: '' } : null;
            }
            const win = getThreeMonthWindow();
            const monthsMap = this._getMonthsMap(cat);
            const curr = monthsMap[win[1].key];
            if (curr && safeUrl(curr.url)) return { rec: curr, prefix: '' };

            const recent = win
                .map(w => ({ label: TH_MONTHS_SHORT[Number(w.key.split('-')[1]) - 1] || '', rec: monthsMap[w.key] }))
                .filter(x => x.rec && safeUrl(x.rec.url))
                .sort((a, b) => (toMillis(b.rec.updatedAt) || 0) - (toMillis(a.rec.updatedAt) || 0))[0];
            return recent ? { rec: recent.rec, prefix: `${recent.label}: ` } : null;
        },

        // ---- Modals Injection ----
        _ensureModals() {
            if (!document.getElementById('announcementModal')) {
                const el = document.createElement('div');
                el.id = 'announcementModal';
                el.className = 'hidden fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[75] fade-in p-3 sm:p-4 no-print';
                el.innerHTML = `
                    <div class="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden border border-amber-200 max-h-[90vh] flex flex-col">
                        <div class="px-5 py-3.5 border-b border-amber-200 flex justify-between items-center bg-amber-50 shrink-0">
                            <h3 class="text-base sm:text-lg font-extrabold text-amber-950 flex items-center gap-2">
                                <svg class="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"></path></svg>
                                ประกาศจากระบบ
                            </h3>
                            <button type="button" onclick="closeAnnouncementModal()" class="text-slate-400 hover:text-slate-700 p-1 rounded-lg" aria-label="ปิด">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                            </button>
                        </div>
                        <div id="announcementManageBar" class="hidden px-4 py-2 bg-indigo-50/80 border-b border-indigo-200 shrink-0"></div>
                        <div id="announcementVaultBar" class="px-4 py-2.5 bg-slate-50 border-b border-slate-200 shrink-0"></div>
                        <div class="p-4 sm:p-5 overflow-y-auto flex-1 min-h-[120px]">
                            <div id="announcementDisplayContent" class="text-slate-800 text-sm leading-relaxed break-words bg-slate-50 p-4 rounded-xl border border-slate-200 min-h-[96px]"></div>
                            <p id="announcementUpdatedText" class="text-[11px] text-slate-400 mt-3 text-right"></p>
                        </div>
                        <div class="px-4 sm:px-5 py-3 bg-slate-50 border-t border-slate-200 shrink-0">
                            <button type="button" onclick="LMS_ANNOUNCEMENTS.acknowledgeAnnouncement()" class="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold text-sm transition shadow">
                                รับทราบ
                            </button>
                        </div>
                    </div>
                `;
                document.body.appendChild(el);
            }

            if (!document.getElementById('lmsAnnManageModal')) {
                const el = document.createElement('div');
                el.id = 'lmsAnnManageModal';
                el.className = 'hidden fixed inset-0 bg-slate-900/65 backdrop-blur-sm flex items-center justify-center z-[80] fade-in p-3 sm:p-4 no-print';
                el.innerHTML = `
                    <div class="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-indigo-200 overflow-hidden max-h-[92vh] flex flex-col">
                        <div class="px-5 py-3.5 bg-indigo-950 text-white flex items-center justify-between gap-2 shrink-0">
                            <div class="min-w-0">
                                <h3 class="text-sm sm:text-base font-extrabold flex items-center gap-2">⚙️ จัดการประกาศ & คลังเอกสาร</h3>
                                <p id="lmsManageRoleSubtitle" class="text-[11px] text-indigo-200 truncate mt-0.5"></p>
                            </div>
                            <button type="button" onclick="LMS_ANNOUNCEMENTS.closeManageModal()" class="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center font-bold transition shrink-0" aria-label="ปิด">✕</button>
                        </div>
                        <div class="px-4 pt-3 bg-slate-50 border-b border-slate-200 flex gap-2 shrink-0">
                            <button type="button" id="lmsManageTabBtn-text" onclick="LMS_ANNOUNCEMENTS.switchManageTab('text')" class="compact-btn px-3.5 py-2 rounded-t-xl text-xs font-bold border-b-2 transition">✏️ ข้อความประกาศ</button>
                            <button type="button" id="lmsManageTabBtn-docs" onclick="LMS_ANNOUNCEMENTS.switchManageTab('docs')" class="compact-btn px-3.5 py-2 rounded-t-xl text-xs font-bold border-b-2 transition">📂 เอกสาร Google Drive (4 หมวด)</button>
                        </div>
                        <div class="p-4 sm:p-5 overflow-y-auto flex-1">
                            <div id="lmsManageTab-text" class="space-y-3">
                                <p class="text-xs text-slate-600">จัดรูปแบบตัวหนา ขีดเส้นใต้ ไฮไลต์ และสีข้อความ แล้วกดบันทึกเพื่อแจ้งในแชทกลุ่มและเปิดจุดแดงบนปุ่มประกาศ</p>
                                <div>
                                    <div class="flex flex-wrap items-center gap-1.5 bg-slate-50 p-2 rounded-t-xl border border-b-0 border-amber-300">
                                        <button type="button" onmousedown="event.preventDefault(); execAnnounceCmd('bold')" class="compact-btn px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-200 text-slate-800 font-extrabold text-xs transition border border-slate-200" title="ตัวหนา">B</button>
                                        <button type="button" onmousedown="event.preventDefault(); execAnnounceCmd('underline')" class="compact-btn px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-200 text-slate-800 underline font-bold text-xs transition border border-slate-200" title="ขีดเส้นใต้">U</button>
                                        <span class="h-4 w-px bg-slate-300 mx-1"></span>
                                        <button type="button" onmousedown="event.preventDefault(); execAnnounceCmd('hiliteColor', '#fef08a')" class="compact-btn px-2.5 py-1.5 rounded-lg bg-yellow-200 hover:bg-yellow-300 text-slate-900 font-bold text-xs transition border border-yellow-300" title="ไฮไลต์เหลือง">ไฮไลต์</button>
                                        <button type="button" onmousedown="event.preventDefault(); execAnnounceCmd('hiliteColor', '#bbf7d0')" class="compact-btn px-2.5 py-1.5 rounded-lg bg-emerald-200 hover:bg-emerald-300 text-emerald-950 font-bold text-xs transition border border-emerald-300" title="ไฮไลต์เขียว">ไฮไลต์เขียว</button>
                                        <button type="button" onmousedown="event.preventDefault(); execAnnounceCmd('hiliteColor', 'transparent')" class="compact-btn px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-600 text-xs transition border border-slate-200" title="ล้างไฮไลต์">ล้างไฮไลต์</button>
                                        <span class="h-4 w-px bg-slate-300 mx-1"></span>
                                        <span class="text-[11px] font-semibold text-slate-500 mr-0.5">สีตัวอักษร:</span>
                                        <button type="button" onmousedown="event.preventDefault(); execAnnounceCmd('foreColor', '#dc2626')" class="compact-btn w-6 h-6 rounded-full bg-red-600 border-2 border-white shadow-sm hover:scale-110 transition" title="สีแดง"></button>
                                        <button type="button" onmousedown="event.preventDefault(); execAnnounceCmd('foreColor', '#2563eb')" class="compact-btn w-6 h-6 rounded-full bg-blue-600 border-2 border-white shadow-sm hover:scale-110 transition" title="สีน้ำเงิน"></button>
                                        <button type="button" onmousedown="event.preventDefault(); execAnnounceCmd('foreColor', '#059669')" class="compact-btn w-6 h-6 rounded-full bg-emerald-600 border-2 border-white shadow-sm hover:scale-110 transition" title="สีเขียว"></button>
                                        <button type="button" onmousedown="event.preventDefault(); execAnnounceCmd('foreColor', '#d97706')" class="compact-btn w-6 h-6 rounded-full bg-amber-600 border-2 border-white shadow-sm hover:scale-110 transition" title="สีส้ม"></button>
                                        <button type="button" onmousedown="event.preventDefault(); execAnnounceCmd('foreColor', '#1e293b')" class="compact-btn w-6 h-6 rounded-full bg-slate-800 border-2 border-white shadow-sm hover:scale-110 transition" title="สีดำปกติ"></button>
                                    </div>
                                    <div id="settingAnnouncementEditor" contenteditable="true" data-placeholder="พิมพ์ข้อความประกาศ กติกา หรือแจ้งข่าวสารถึงพนักงานทุกคน..."
                                        class="w-full min-h-[150px] max-h-72 overflow-y-auto p-3.5 border border-amber-300 rounded-b-xl outline-none focus:border-amber-500 bg-white text-sm text-slate-800 leading-relaxed"></div>
                                </div>
                                <div class="flex flex-wrap gap-2 justify-end pt-1">
                                    <button type="button" onclick="LMS_ANNOUNCEMENTS.clearAnnouncementPrompt()" class="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition">ล้างข้อความประกาศ</button>
                                    <button type="button" id="lmsAnnSaveBtn" onclick="saveAnnouncement()" class="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-xs sm:text-sm transition shadow-sm">บันทึกประกาศ</button>
                                </div>
                            </div>
                            <div id="lmsManageTab-docs" class="hidden space-y-2.5"></div>
                        </div>
                    </div>
                `;
                document.body.appendChild(el);
            }

            if (!document.getElementById('lmsDocModal')) {
                const el = document.createElement('div');
                el.id = 'lmsDocModal';
                el.className = 'hidden fixed inset-0 bg-slate-900/65 backdrop-blur-sm flex items-center justify-center z-[82] p-3 sm:p-4 no-print';
                el.innerHTML = `
                    <div class="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col">
                        <div class="px-4 py-3 bg-slate-900 text-white flex items-center justify-between gap-2 shrink-0">
                            <h3 id="lmsDocModalTitle" class="text-sm sm:text-base font-bold truncate">เอกสารคลัง Google Drive</h3>
                            <button type="button" onclick="LMS_ANNOUNCEMENTS.closeDocModal()" class="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center font-bold transition" aria-label="ปิด">✕</button>
                        </div>
                        <div id="lmsDocModalBody" class="p-4 overflow-y-auto space-y-3 text-sm flex-1"></div>
                    </div>
                `;
                document.body.appendChild(el);
            }

            if (!document.getElementById('lmsBoardConfirmModal')) {
                const el = document.createElement('div');
                el.id = 'lmsBoardConfirmModal';
                el.className = 'hidden fixed inset-0 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center z-[88] p-4 no-print';
                el.innerHTML = `
                    <div class="bg-white w-full max-w-sm rounded-2xl shadow-2xl border border-amber-200 overflow-hidden">
                        <div class="px-4 py-3 bg-amber-50 border-b border-amber-200 font-bold text-amber-900 text-sm">⚠️ ยืนยันการดำเนินการ</div>
                        <div id="lmsBoardConfirmText" class="p-4 text-xs sm:text-sm text-slate-700 leading-relaxed space-y-1.5"></div>
                        <div class="px-4 py-3 bg-slate-50 border-t border-slate-200 flex gap-2 justify-end">
                            <button type="button" onclick="LMS_ANNOUNCEMENTS.closeConfirmModal()" class="px-3.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold">ยกเลิก</button>
                            <button type="button" onclick="LMS_ANNOUNCEMENTS.runConfirmed()" class="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm">ยืนยัน</button>
                        </div>
                    </div>
                `;
                document.body.appendChild(el);
            }
        },

        renderManageBar() {
            const bar = document.getElementById('announcementManageBar');
            if (!bar) return;
            if (!this.canManageAnnouncements()) {
                bar.classList.add('hidden');
                bar.innerHTML = '';
                return;
            }
            const roleLabel = isAdminUser() ? 'Admin' : 'ผู้จัดเวร';
            bar.classList.remove('hidden');
            bar.innerHTML = `
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="text-[11px] font-bold text-indigo-800">สิทธิ์จัดการประกาศ: ${roleLabel}</span>
                    <button type="button" onclick="LMS_ANNOUNCEMENTS.openManageModal('text')" class="compact-btn px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition">
                        ⚙️ จัดการประกาศ
                    </button>
                </div>
            `;
        },

        renderVaultBarHtml() {
            const cards = CATEGORY_ORDER.map(cat => {
                const m = CATEGORY_META[cat];
                const info = this._getVaultCardRecord(cat);
                const hasLink = Boolean(info);
                const cls = hasLink ? m.btnActive : m.btnEmpty;
                const dot = hasLink
                    ? '<span class="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block shrink-0" title="มีเอกสารแล้ว"></span>'
                    : '<span class="w-1.5 h-1.5 rounded-full bg-slate-300 inline-block shrink-0" title="ยังไม่มีลิงก์"></span>';
                const subText = hasLink
                    ? `${info.prefix}${info.rec.updatedBy || '-'} • ${fmtShortDateTimeTH(info.rec.updatedAt)}`
                    : 'ยังไม่มีเอกสาร';
                return `
                    <button type="button" onclick="LMS_ANNOUNCEMENTS.openDocModal('${cat}')"
                        class="compact-btn flex flex-col items-start justify-between gap-0.5 px-2.5 py-2 rounded-xl border text-left transition shadow-sm min-w-0 ${cls}">
                        <div class="w-full flex items-center justify-between gap-1 text-[11px] sm:text-xs font-extrabold">
                            <span class="flex items-center gap-1 min-w-0 truncate"><span>${m.icon}</span><span class="truncate">${esc(m.shortLabel)}</span></span>
                            ${dot}
                        </div>
                        <div class="w-full text-[9.5px] sm:text-[10px] font-medium opacity-80 truncate" title="${esc(subText)}">${esc(subText)}</div>
                    </button>
                `;
            }).join('');
            return `<div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">${cards}</div>`;
        },

        // ---- Announcement Popup Open / Close / Acknowledge ----
        _renderPopupContent() {
            this.renderManageBar();
            const barEl = document.getElementById('announcementVaultBar');
            const contentEl = document.getElementById('announcementDisplayContent');
            const updatedEl = document.getElementById('announcementUpdatedText');
            if (barEl) barEl.innerHTML = this.renderVaultBarHtml();

            const sanitizedHtml = sanitizeAnnouncementHTML((db.settings && db.settings.announcement) || '');
            const plainCheck = plainTextOf(sanitizedHtml).trim();
            if (contentEl) {
                if (plainCheck) {
                    contentEl.innerHTML = sanitizedHtml;
                    contentEl.classList.remove('text-slate-400', 'italic');
                    contentEl.classList.add('text-slate-800');
                } else {
                    contentEl.textContent = 'ยังไม่มีข้อความประกาศเพิ่มเติม (กดเลือกปุ่มเอกสารด้านบนเพื่อเปิดดูคลัง Google Drive ได้เลย)';
                    contentEl.classList.add('text-slate-400', 'italic');
                    contentEl.classList.remove('text-slate-800');
                }
            }
            if (updatedEl) {
                updatedEl.textContent = (db.settings && db.settings.announcementUpdated)
                    ? `อัปเดตล่าสุด: ${fmtDateTimeTH(db.settings.announcementUpdated)}`
                    : '';
            }
        },

        openAnnouncementModal() {
            this._ensureModals();
            this._renderPopupContent();
            document.getElementById('announcementModal')?.classList.remove('hidden');
            this.loadDocs(false);
        },

        closeAnnouncementModal() {
            document.getElementById('announcementModal')?.classList.add('hidden');
        },

        acknowledgeAnnouncement() {
            const latestTs = this.getLatestBoardUpdateTs();
            if (latestTs > 0) {
                localStorage.setItem(this.getAnnouncementReadKey(), String(latestTs));
            }
            this.checkAnnouncementBlink();
            this.closeAnnouncementModal();
        },

        // ---- Dedicated Manage Modal (Admin + ผู้จัดเวร) ----
        async openManageModal(defaultTab = 'text') {
            this._ensureModals();
            await this.loadDocs(false);

            if (!this.canManageAnnouncements()) {
                notify('คุณไม่มีสิทธิ์เข้าใช้งานหน้าจัดการประกาศ', 'error');
                return;
            }

            const roleSub = document.getElementById('lmsManageRoleSubtitle');
            if (roleSub) {
                roleSub.textContent = isAdminUser()
                    ? 'เข้าใช้งานในสิทธิ์ Admin • แก้ไขประกาศและจัดการลิงก์ได้ครบทั้ง 4 หมวด'
                    : `เข้าใช้งานในสิทธิ์ผู้จัดเวร (${currentUser?.name || '-'}) • แก้ไขประกาศและจัดการลิงก์ได้ครบทั้ง 4 หมวด`;
            }

            const editor = document.getElementById('settingAnnouncementEditor');
            if (editor) {
                editor.innerHTML = sanitizeAnnouncementHTML((db.settings && db.settings.announcement) || '');
            }

            this.switchManageTab(defaultTab);
            document.getElementById('lmsAnnManageModal')?.classList.remove('hidden');
        },

        closeManageModal() {
            document.getElementById('lmsAnnManageModal')?.classList.add('hidden');
        },

        switchManageTab(tab) {
            this.activeManageTab = tab === 'docs' ? 'docs' : 'text';
            const isText = this.activeManageTab === 'text';

            document.getElementById('lmsManageTab-text')?.classList.toggle('hidden', !isText);
            document.getElementById('lmsManageTab-docs')?.classList.toggle('hidden', isText);

            const btnText = document.getElementById('lmsManageTabBtn-text');
            const btnDocs = document.getElementById('lmsManageTabBtn-docs');
            if (btnText) {
                btnText.className = isText
                    ? 'compact-btn px-3.5 py-2 rounded-t-xl text-xs font-bold border-b-2 border-indigo-600 text-indigo-700 bg-white transition'
                    : 'compact-btn px-3.5 py-2 rounded-t-xl text-xs font-bold border-b-2 border-transparent text-slate-500 hover:text-slate-800 transition';
            }
            if (btnDocs) {
                btnDocs.className = !isText
                    ? 'compact-btn px-3.5 py-2 rounded-t-xl text-xs font-bold border-b-2 border-indigo-600 text-indigo-700 bg-white transition'
                    : 'compact-btn px-3.5 py-2 rounded-t-xl text-xs font-bold border-b-2 border-transparent text-slate-500 hover:text-slate-800 transition';
            }

            if (!isText) this.renderManageDocsTab();
        },

        renderManageDocsTab() {
            const container = document.getElementById('lmsManageTab-docs');
            if (!container) return;

            container.innerHTML = CATEGORY_ORDER.map(cat => {
                const m = CATEGORY_META[cat];
                const rec = this._isMonthlyCat(cat) ? null : this.docs[cat];
                const hasLink = this.hasAnyLink(cat);
                let detailText = 'ยังไม่มีลิงก์เอกสาร';

                if (this._isMonthlyCat(cat)) {
                    const monthsMap = this._getMonthsMap(cat);
                    const count = getThreeMonthWindow().filter(w => monthsMap[w.key] && safeUrl(monthsMap[w.key].url)).length;
                    detailText = count > 0 ? `แสดงช่วง 3 เดือน (เดือนก่อน/นี้/หน้า) • มีเอกสาร ${count}/3 เดือน` : 'ยังไม่มีเอกสารในช่วง 3 เดือน (เดือนก่อน/นี้/หน้า)';
                } else if (rec && safeUrl(rec.url)) {
                    detailText = `อัปเดตโดย ${rec.updatedBy || '-'} • ${fmtDateTimeTH(rec.updatedAt)}`;
                }

                return `
                    <div class="p-3.5 rounded-xl border ${hasLink ? 'border-emerald-200 bg-emerald-50/40' : 'border-slate-200 bg-slate-50'} flex flex-wrap items-center justify-between gap-3">
                        <div class="min-w-0">
                            <div class="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                                <span>${m.icon}</span>
                                <span>${esc(m.title)}</span>
                                ${hasLink ? '<span class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">มีลิงก์</span>' : ''}
                            </div>
                            <div class="text-[11px] text-slate-600 mt-0.5">${esc(detailText)}</div>
                        </div>
                        <button type="button" onclick="LMS_ANNOUNCEMENTS.openDocModal('${cat}')" class="compact-btn px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm shrink-0">
                            เปิดดู / แก้ไข
                        </button>
                    </div>
                `;
            }).join('');
        },

        closeAllModals() {
            this.closeConfirmModal();
            this.closeDocModal();
            this.closeManageModal();
            this.closeAnnouncementModal();
        },

        // ---- Document Vault Modal (Embedded Viewer + 3-Month Window + Roster Photo Upload) ----
        _clearRosterDraft() {
            this._rosterDraft = null;
        },

        getRosterScriptConfig() {
            const c = (typeof db !== 'undefined' && db.settings && db.settings.boardRosterConfig) || {};
            return {
                scriptUrl: safeUrl(c.scriptUrl || ''),
                token: String(c.token || '').trim(),
                fileId: String(c.fileId || '').trim()
            };
        },

        async openDocModal(cat, monthOpt) {
            if (!CATEGORY_META[cat]) return;
            this._ensureModals();
            await this.loadDocs(false);

            this.activeCategory = cat;
            if (this._isMonthlyCat(cat)) {
                const winKeys = getThreeMonthWindow().map(w => w.key);
                const targetM = (monthOpt && winKeys.includes(monthOpt)) ? monthOpt : winKeys[1];
                if (cat === 'roster') this.rosterMonth = targetM;
                else this.assignMonth = targetM;
            }
            this.editingForm = false;
            this._clearRosterDraft();

            this.renderDocModalBody();
            document.getElementById('lmsDocModal')?.classList.remove('hidden');
        },

        closeDocModal() {
            document.getElementById('lmsDocModal')?.classList.add('hidden');
            this.activeCategory = null;
            this.editingForm = false;
            this._clearRosterDraft();
            if (!document.getElementById('lmsAnnManageModal')?.classList.contains('hidden')) {
                this.renderManageDocsTab();
            }
        },

        selectAssignMonth(mStr) {
            const winKeys = getThreeMonthWindow().map(w => w.key);
            if (!winKeys.includes(mStr)) return;
            if (this.activeCategory === 'roster') {
                this.rosterMonth = mStr;
                this._clearRosterDraft();
            } else {
                this.assignMonth = mStr;
            }
            this.editingForm = false;
            this.renderDocModalBody();
        },

        toggleEditForm(show) {
            this.editingForm = Boolean(show);
            this._clearRosterDraft();
            this.renderDocModalBody();
        },

        async handleRosterFilePick(event) {
            const input = event && event.target;
            const file = input && input.files && input.files[0];
            if (input) input.value = '';
            if (!file) return;
            if (!this.canEditCategory('roster')) {
                notify('บัญชีของคุณยังไม่ได้เปิดใช้งาน (Activate)', 'error');
                return;
            }
            const looksImage = (file.type && file.type.startsWith('image/')) || /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name || '');
            if (!looksImage) {
                notify('กรุณาเลือกไฟล์รูปภาพหรือถ่ายจากกล้องเท่านั้น', 'error');
                return;
            }
            try {
                const compressed = await compressImageForRoster(file, 'clear');
                this._rosterDraft = {
                    file,
                    enhance: 'clear',
                    note: '',
                    ...compressed
                };
                this.editingForm = false;
                this.renderDocModalBody();
            } catch (err) {
                notify(err?.message || 'ไม่สามารถอ่านไฟล์ภาพได้', 'error');
            }
        },

        async setRosterEnhance(mode) {
            if (!this._rosterDraft || !this._rosterDraft.file) return;
            const currNote = document.getElementById('lmsRosterNoteInput')?.value ?? this._rosterDraft.note ?? '';
            const nextMode = mode === 'original' ? 'original' : 'clear';
            try {
                const compressed = await compressImageForRoster(this._rosterDraft.file, nextMode);
                this._rosterDraft = {
                    file: this._rosterDraft.file,
                    enhance: nextMode,
                    note: currNote,
                    ...compressed
                };
                this.renderDocModalBody();
            } catch (err) {
                notify('ปรับโหมดภาพไม่สำเร็จ', 'error');
            }
        },

        cancelRosterDraft() {
            this._clearRosterDraft();
            this.renderDocModalBody();
        },

        async uploadRosterPhoto() {
            if (this._rosterUploading) return;
            if (!this.canEditCategory('roster')) {
                notify('บัญชีของคุณไม่มีสิทธิ์อัปเดตตารางเวร', 'error');
                return;
            }
            const draft = this._rosterDraft;
            if (!draft || !draft.base64) {
                notify('กรุณาถ่ายรูปหรือเลือกภาพก่อนอัปโหลด', 'warning');
                return;
            }
            const cfg = this.getRosterScriptConfig();
            if (!cfg.scriptUrl) {
                notify('Admin ยังไม่ได้ตั้งค่าลิงก์ Apps Script สำหรับอัปโหลดรูปตารางเวร (ตั้งค่าได้ที่ Admin → ตั้งค่าระบบ)', 'warning');
                return;
            }

            const mKey = this.rosterMonth || getCurrMonthStr();
            const existing = this.getDocRecord('roster', mKey);
            const targetFileId = (existing && (existing.fileId || extractDriveFileId(existing.url))) || '';
            const note = (document.getElementById('lmsRosterNoteInput')?.value || draft.note || '').trim().slice(0, 200);
            draft.note = note;

            this._rosterUploading = true;
            const btn = document.getElementById('lmsRosterUploadBtn');
            if (btn) {
                btn.disabled = true;
                btn.textContent = '⏳ กำลังอัปโหลดทับไฟล์เดิม...';
            }

            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 45000);
            try {
                const res = await fetch(cfg.scriptUrl, {
                    method: 'POST',
                    redirect: 'follow',
                    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                    body: JSON.stringify({
                        token: cfg.token,
                        monthKey: mKey,
                        fileId: targetFileId,
                        mimeType: draft.mimeType || 'image/jpeg',
                        fileName: `roster_${mKey}.jpg`,
                        base64: draft.base64,
                        uploadedBy: (currentUser && currentUser.name) || '-',
                        note
                    }),
                    signal: controller.signal
                });
                const rawText = await res.text();
                let resp;
                try { resp = JSON.parse(rawText); }
                catch (_) { throw new Error('Apps Script ตอบกลับผิดรูปแบบ (ตรวจสอบว่า Deploy เป็น Web App และเปิด Who has access: Anyone)'); }

                if (!resp || resp.ok !== true) {
                    throw new Error((resp && resp.error) || 'อัปโหลดรูปไปยัง Google Drive ไม่สำเร็จ');
                }

                const newRecord = {
                    url: safeUrl(resp.url) || (existing && safeUrl(existing.url)) || `https://drive.google.com/file/d/${resp.fileId}/view`,
                    fileId: resp.fileId || targetFileId,
                    title: `ตารางเวรประจำเดือน ${fmtMonthTH(mKey)}`,
                    note,
                    updatedBy: (currentUser && currentUser.name) || '-',
                    updatedById: (currentUser && currentUser.id) || '',
                    updatedAt: nowMs()
                };
                const prevBy = (existing && safeUrl(existing.url)) ? ` (เดิมโดย ${existing.updatedBy || '-'})` : '';
                const nextMonths = { ...this._getMonthsMap('roster'), [mKey]: newRecord };
                await this.saveMetaDoc(META_DOCS.roster, { months: nextMonths, updatedAt: nowMs() });
                writeLog(`[BOARD-ROSTER] ${newRecord.updatedBy} ถ่าย/อัปเดตรูปตารางเวรเดือน ${fmtMonthTH(mKey)}${prevBy}${note ? ` • ${note}` : ''}`, 'memo');
                this._clearRosterDraft();
                notify(`อัปเดตรูปตารางเวรเดือน ${fmtMonthTH(mKey)} เรียบร้อยแล้ว`, 'success');
            } catch (err) {
                console.error('Roster upload failed:', err);
                const msg = err?.name === 'AbortError'
                    ? 'หมดเวลาการอัปโหลด (สัญญาณเน็ตช้า) กรุณาลองใหม่อีกครั้ง'
                    : (err?.message || 'อัปโหลดรูปตารางเวรไม่สำเร็จ');
                notify(msg, 'error');
            } finally {
                clearTimeout(timer);
                this._rosterUploading = false;
                if (this.activeCategory === 'roster') this.renderDocModalBody();
            }
        },

        renderDocModalBody() {
            const cat = this.activeCategory;
            if (!cat) return;
            const meta = CATEGORY_META[cat];
            const titleEl = document.getElementById('lmsDocModalTitle');
            const bodyEl = document.getElementById('lmsDocModalBody');
            if (!bodyEl) return;

            const isMonthly = this._isMonthlyCat(cat);
            const selectedM = this._getSelectedMonth(cat);

            if (titleEl) {
                titleEl.textContent = `${meta.icon} ${meta.title}${isMonthly ? ` (${fmtMonthTH(selectedM)})` : ''}`;
            }

            const canEdit = this.canEditCategory(cat);
            const rec = this.getDocRecord(cat, selectedM);
            const docUrl = rec ? safeUrl(rec.url) : '';
            const folderUrl = this.getFolderUrl(cat);

            let monthPickerHtml = '';
            if (isMonthly) {
                const monthsMap = this._getMonthsMap(cat);
                const winTabs = getThreeMonthWindow().map(w => {
                    const active = w.key === selectedM;
                    const recM = monthsMap[w.key];
                    const hasM = Boolean(recM && safeUrl(recM.url));
                    const dot = hasM
                        ? '<span class="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"></span>'
                        : '<span class="w-1.5 h-1.5 rounded-full bg-slate-300 inline-block"></span>';
                    const subM = hasM ? `${recM.updatedBy || '-'} • ${fmtShortDateTimeTH(recM.updatedAt)}` : 'ยังไม่แนบ';
                    return `
                        <button type="button" onclick="LMS_ANNOUNCEMENTS.selectAssignMonth('${esc(w.key)}')"
                            class="compact-btn flex flex-col items-center justify-center p-2 rounded-xl border text-center transition ${active ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-white text-indigo-900 border-indigo-200 hover:bg-indigo-50'}">
                            <span class="text-[11px] font-extrabold flex items-center gap-1">${esc(w.label)} ${dot}</span>
                            <span class="text-[10px] font-semibold ${active ? 'text-indigo-100' : 'text-indigo-600'}">${esc(fmtMonthTH(w.key))}</span>
                            <span class="text-[9px] truncate max-w-full ${active ? 'text-indigo-100/90' : 'text-slate-400'}">${esc(subM)}</span>
                        </button>
                    `;
                }).join('');
                monthPickerHtml = `
                    <div class="p-2 rounded-xl bg-indigo-50/70 border border-indigo-200 grid grid-cols-3 gap-1.5">
                        ${winTabs}
                    </div>
                `;
            }

            let rosterUploadHtml = '';
            if (cat === 'roster' && canEdit && !this.editingForm) {
                const draft = this._rosterDraft;
                const cfg = this.getRosterScriptConfig();
                if (draft) {
                    const prevWarn = docUrl
                        ? `<div class="text-[11px] text-amber-900 bg-amber-100/70 border border-amber-300 rounded-lg px-2.5 py-1.5">
                               ⚠️ จะบันทึกทับไฟล์เดิมของเดือน ${esc(fmtMonthTH(selectedM))} (อัปเดตล่าสุดโดย <strong>${esc(rec.updatedBy || '-')}</strong> • ${esc(fmtDateTimeTH(rec.updatedAt))})
                           </div>`
                        : '';
                    rosterUploadHtml = `
                        <div class="p-3.5 rounded-xl bg-emerald-50/70 border-2 border-emerald-300 space-y-2.5">
                            <div class="flex items-center justify-between gap-2">
                                <span class="text-xs font-extrabold text-emerald-950">📸 ตรวจสอบภาพก่อนอัปโหลด (${esc(fmtMonthTH(selectedM))})</span>
                                <span class="text-[10px] font-bold text-slate-500">~${draft.approxKb} KB (${draft.width}×${draft.height})</span>
                            </div>
                            ${prevWarn}
                            <div class="bg-slate-900/5 rounded-xl p-1.5 border border-emerald-200 max-h-[42vh] overflow-auto">
                                <img src="${draft.dataUrl}" alt="ตัวอย่างรูปตารางเวร" class="w-full h-auto rounded-lg">
                            </div>
                            <div class="flex items-center gap-1.5">
                                <span class="text-[11px] font-bold text-slate-600 mr-1">โหมดภาพ:</span>
                                <button type="button" id="lmsRosterEnhClearBtn" onclick="LMS_ANNOUNCEMENTS.setRosterEnhance('clear')" class="compact-btn px-2.5 py-1 rounded-lg text-[11px] font-bold border ${draft.enhance === 'clear' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-300'}">สีคมชัด (แนะนำ)</button>
                                <button type="button" id="lmsRosterEnhOrigBtn" onclick="LMS_ANNOUNCEMENTS.setRosterEnhance('original')" class="compact-btn px-2.5 py-1 rounded-lg text-[11px] font-bold border ${draft.enhance === 'original' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-300'}">สีเดิม</button>
                            </div>
                            <input id="lmsRosterNoteInput" type="text" maxlength="200" value="${esc(draft.note || '')}" placeholder="หมายเหตุสั้นๆ (เช่น แลกเวรวันที่ 12 คุณ ก. ↔ คุณ ข.)"
                                class="w-full p-2 border border-slate-300 rounded-lg bg-white text-xs outline-none focus:border-emerald-500">
                            ${!cfg.scriptUrl ? `<div class="text-[11px] text-rose-700 font-semibold">⚠️ ยังไม่ได้ตั้งค่า Apps Script URL ที่หน้า Admin → ตั้งค่าระบบ</div>` : ''}
                            <div class="flex gap-2">
                                <button type="button" onclick="LMS_ANNOUNCEMENTS.cancelRosterDraft()" class="px-3.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold">ยกเลิก</button>
                                <button type="button" id="lmsRosterUploadBtn" onclick="LMS_ANNOUNCEMENTS.uploadRosterPhoto()" ${(!cfg.scriptUrl || this._rosterUploading) ? 'disabled' : ''}
                                    class="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-extrabold shadow-sm">
                                    📤 ยืนยันอัปโหลดทับไฟล์เดิม
                                </button>
                            </div>
                        </div>
                    `;
                } else {
                    rosterUploadHtml = `
                        <div class="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                            <div class="text-xs font-bold text-emerald-950">อัปเดตตารางเวรเดือน ${esc(fmtMonthTH(selectedM))} (ถ่ายรูปส่งเข้าโฟลเดอร์ตารางเวรโดยตรง)</div>
                            <input id="lmsRosterCamInput" type="file" accept="image/*" capture="environment" class="hidden" onchange="LMS_ANNOUNCEMENTS.handleRosterFilePick(event)">
                            <input id="lmsRosterGalInput" type="file" accept="image/*" class="hidden" onchange="LMS_ANNOUNCEMENTS.handleRosterFilePick(event)">
                            <div class="grid grid-cols-2 gap-2">
                                <button type="button" onclick="document.getElementById('lmsRosterCamInput').click()" class="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition">
                                    📸 ถ่ายรูปอัปเดต
                                </button>
                                <button type="button" onclick="document.getElementById('lmsRosterGalInput').click()" class="py-2.5 px-3 rounded-xl bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-300 text-xs font-bold transition">
                                    🖼️ เลือกรูปจากอัลบั้ม
                                </button>
                            </div>
                            ${!cfg.scriptUrl ? `<div class="text-[10.5px] text-amber-800">* รอ Admin ตั้งค่า Web App URL ของ Apps Script ในหน้าตั้งค่าระบบจึงจะอัปโหลดตรงจากปุ่มนี้ได้</div>` : ''}
                        </div>
                    `;
                }
            }

            const previewUrl = docUrl ? toDrivePreviewUrl(docUrl, rec.updatedAt || '') : '';
            const statusCardHtml = docUrl
                ? `<div class="rounded-xl bg-emerald-50/50 border border-emerald-200 overflow-hidden">
                    <div class="px-3 py-2 flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200/80">
                        <div class="min-w-0">
                            <div class="text-xs font-extrabold text-emerald-950 truncate">${esc(rec.title || meta.title)}</div>
                            <div class="text-[11px] text-slate-600">อัปเดตล่าสุดโดย: <strong>${esc(rec.updatedBy || '-')}</strong> • ${esc(fmtDateTimeTH(rec.updatedAt))}</div>
                            ${rec.note ? `<div class="text-[11px] text-amber-900 mt-0.5 break-words">หมายเหตุ: ${esc(rec.note)}</div>` : ''}
                        </div>
                        <a href="${esc(docUrl)}" target="_blank" rel="noopener noreferrer"
                            class="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-sm transition">
                            ↗ เปิดเต็มจอใน Drive
                        </a>
                    </div>
                    ${previewUrl
                        ? `<div class="bg-slate-200/80">
                               <iframe src="${esc(previewUrl)}" class="w-full h-[52vh] min-h-[340px] border-0 bg-white" loading="lazy" allow="autoplay"></iframe>
                           </div>
                           <div class="px-3 py-1.5 bg-white text-[10px] text-slate-500 border-t border-emerald-100">
                               * หากจอมือถือแสดงหน้าขาวหรือขอให้ล็อกอิน Google ให้กดปุ่ม <strong>"เปิดเต็มจอใน Drive"</strong> ด้านบน
                           </div>`
                        : `<div class="p-4 text-center text-xs text-slate-600 bg-white">
                               ลิงก์นี้เป็นโฟลเดอร์หรือไฟล์ภายนอกที่ไม่รองรับการฝังหน้าต่าง กรุณากด <strong>"เปิดเต็มจอใน Drive"</strong> ด้านบน
                           </div>`}
                </div>`
                : `<div class="p-5 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center space-y-1">
                    <div class="text-sm font-bold text-slate-600">ยังไม่มีเอกสาร${isMonthly ? ` สำหรับเดือน ${esc(fmtMonthTH(selectedM))}` : ''}</div>
                    <div class="text-[11px] text-slate-400">${esc(meta.permHint)}</div>
                </div>`;

            const folderBtnHtml = (folderUrl && this.canManageAnnouncements())
                ? `<a href="${esc(folderUrl)}" target="_blank" rel="noopener noreferrer"
                    class="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-bold text-xs transition">
                    📁 เปิดโฟลเดอร์คลัง Drive (สำหรับ Admin / ผู้จัดเวร)
                </a>`
                : '';

            let controlsHtml = '';
            if (this.canManageAnnouncements() && !this.editingForm && !this._rosterDraft) {
                const delBtn = docUrl
                    ? `<button type="button" onclick="LMS_ANNOUNCEMENTS.promptDeleteDoc()" class="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold">🗑️ ลบลิงก์</button>`
                    : '';
                controlsHtml = `
                    <div class="flex gap-2 pt-1">
                        <button type="button" onclick="LMS_ANNOUNCEMENTS.toggleEditForm(true)" class="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm">
                            ${docUrl ? '✏️ อัปเดตลิงก์เอกสาร / File ID' : '➕ แนบลิงก์ Google Drive'}
                        </button>
                        ${delBtn}
                    </div>
                `;
            }

            let formHtml = '';
            if (this.canManageAnnouncements() && this.editingForm) {
                const defaultUrl = docUrl || '';
                const defaultNote = (rec && docUrl && rec.note) ? rec.note : '';
                const defaultTitle = (rec && docUrl && rec.title) ? rec.title : `${meta.title}${isMonthly ? ` ${fmtMonthTH(selectedM)}` : ''}`;
                const sameLinkBtn = docUrl
                    ? `<button type="button" onclick="LMS_ANNOUNCEMENTS.useSameLinkRefresh()" class="w-full py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-[11px] font-bold">
                        🔄 ใช้ลิงก์เดิม แต่อัปเดตชื่อ & เวลาล่าสุด (กรณีใช้ Manage Versions ใน Drive)
                    </button>`
                    : '';

                formHtml = `
                    <div class="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200 space-y-2.5">
                        <div class="text-xs font-extrabold text-amber-900">${docUrl ? 'อัปเดตลิงก์แทนที่ของเดิม' : 'เพิ่มลิงก์เอกสารจาก Google Drive'}</div>
                        <div>
                            <label class="block text-[11px] font-bold text-slate-700 mb-1">ลิงก์ Google Drive (ต้องขึ้นต้นด้วย https://)</label>
                            <input id="lmsDocUrlInput" type="url" value="${esc(defaultUrl)}" placeholder="https://drive.google.com/file/d/..."
                                class="w-full p-2 border border-slate-300 rounded-lg bg-white text-xs outline-none focus:border-indigo-500">
                        </div>
                        <div>
                            <label class="block text-[11px] font-bold text-slate-700 mb-1">ชื่อแสดงเอกสาร (ไม่บังคับ)</label>
                            <input id="lmsDocTitleInput" type="text" maxlength="100" value="${esc(defaultTitle)}"
                                class="w-full p-2 border border-slate-300 rounded-lg bg-white text-xs outline-none focus:border-indigo-500">
                        </div>
                        <div>
                            <label class="block text-[11px] font-bold text-slate-700 mb-1">หมายเหตุสั้นๆ (เช่น แลกเวรวันที่ 12 / ฉบับแก้ไขครั้งที่ 2)</label>
                            <input id="lmsDocNoteInput" type="text" maxlength="200" value="${esc(defaultNote)}" placeholder="ระบุรายละเอียดเพิ่มเติม (ถ้ามี)"
                                class="w-full p-2 border border-slate-300 rounded-lg bg-white text-xs outline-none focus:border-indigo-500">
                        </div>
                        ${sameLinkBtn}
                        <div class="flex gap-2 pt-1">
                            <button type="button" onclick="LMS_ANNOUNCEMENTS.toggleEditForm(false)" class="px-3.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold">ยกเลิก</button>
                            <button type="button" onclick="LMS_ANNOUNCEMENTS.submitDocForm()" class="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm">บันทึกลิงก์</button>
                        </div>
                    </div>
                `;
            }

            bodyEl.innerHTML = `
                ${monthPickerHtml}
                ${rosterUploadHtml}
                ${statusCardHtml}
                ${folderBtnHtml}
                <div class="text-[11px] text-slate-500">สิทธิ์จัดการ: ${esc(meta.permHint)}</div>
                ${controlsHtml}
                ${formHtml}
            `;
        },

        submitDocForm() {
            const cat = this.activeCategory;
            if (!cat || !this.canManageAnnouncements()) {
                notify('คุณไม่มีสิทธิ์แก้ไขลิงก์เอกสารหมวดนี้', 'error');
                return;
            }
            const rawUrl = document.getElementById('lmsDocUrlInput')?.value || '';
            const url = safeUrl(rawUrl);
            if (!url) {
                notify('กรุณาวางลิงก์ที่ถูกต้องและขึ้นต้นด้วย https:// เท่านั้น', 'error');
                return;
            }
            const monthStr = this._getSelectedMonth(cat);
            const title = (document.getElementById('lmsDocTitleInput')?.value || '').trim().slice(0, 100);
            const note = (document.getElementById('lmsDocNoteInput')?.value || '').trim().slice(0, 200);
            const existing = this.getDocRecord(cat, monthStr);
            const existingUrl = existing ? safeUrl(existing.url) : '';

            const doSave = () => this._commitDocSave(cat, monthStr, {
                url,
                fileId: extractDriveFileId(url) || (existing && existing.fileId) || '',
                title: title || CATEGORY_META[cat].title,
                note,
                updatedBy: (currentUser && currentUser.name) || '-',
                updatedById: (currentUser && currentUser.id) || '',
                updatedAt: nowMs()
            }, Boolean(existingUrl));

            const driveWarn = !isGoogleDriveUrl(url)
                ? `<div class="p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px]">ลิงก์นี้ไม่ใช่โดเมน drive.google.com / docs.google.com — กรุณาตรวจสอบว่าปลอดภัยและทีมเปิดดูได้</div>`
                : '';

            if (existingUrl && (this._isMonthlyCat(cat) || driveWarn)) {
                this.openConfirmModal(
                    `<div>ต้องการแทนที่เอกสารเดิมหรือไม่?</div>
                     <div class="p-2.5 rounded-xl bg-slate-100 text-[11px] space-y-0.5">
                        <div><strong>อัปเดตก่อนหน้าโดย:</strong> ${esc(existing.updatedBy || '-')}</div>
                        <div><strong>เมื่อเวลา:</strong> ${esc(fmtDateTimeTH(existing.updatedAt))}</div>
                        ${existing.note ? `<div><strong>หมายเหตุเดิม:</strong> ${esc(existing.note)}</div>` : ''}
                     </div>
                     ${driveWarn}`,
                    doSave
                );
                return;
            }
            if (driveWarn) {
                this.openConfirmModal(`<div>ยืนยันการใช้ลิงก์นี้?</div>${driveWarn}`, doSave);
                return;
            }
            doSave();
        },

        useSameLinkRefresh() {
            const cat = this.activeCategory;
            const monthStr = this._getSelectedMonth(cat);
            const existing = this.getDocRecord(cat, monthStr);
            if (!existing || !safeUrl(existing.url)) {
                notify('ยังไม่มีลิงก์เดิมให้ใช้ซ้ำ', 'warning');
                return;
            }
            const urlInput = document.getElementById('lmsDocUrlInput');
            if (urlInput) urlInput.value = existing.url;
            this.submitDocForm();
        },

        async _commitDocSave(cat, monthStr, record, isOverwrite) {
            const prevRec = this.getDocRecord(cat, monthStr);
            try {
                if (this._isMonthlyCat(cat)) {
                    const months = { ...this._getMonthsMap(cat) };
                    months[monthStr] = record;
                    await this.saveMetaDoc(META_DOCS[cat], { months, updatedAt: nowMs() });
                    const tag = cat === 'roster' ? 'BOARD-ROSTER' : 'BOARD-ASSIGN';
                    writeLog(`[${tag}] ${record.updatedBy} ${isOverwrite ? 'อัปเดตทับ' : 'แนบ'}ลิงก์${CATEGORY_META[cat].shortLabel} เดือน ${fmtMonthTH(monthStr)}${prevRec && safeUrl(prevRec.url) ? ` (เดิมโดย ${prevRec.updatedBy || '-'})` : ''}${record.note ? ` • ${record.note}` : ''}`, 'memo');
                } else {
                    await this.saveMetaDoc(META_DOCS[cat], record);
                    const tag = cat === 'holiday' ? 'BOARD-HOLIDAY' : 'BOARD-STAFFING';
                    writeLog(`[${tag}] ${record.updatedBy} ${isOverwrite ? 'อัปเดตทับ' : 'แนบ'}ลิงก์${CATEGORY_META[cat].shortLabel}${prevRec && safeUrl(prevRec.url) ? ` (เดิมโดย ${prevRec.updatedBy || '-'})` : ''}${record.note ? ` • ${record.note}` : ''}`, 'memo');
                }
                this.editingForm = false;
                this.renderDocModalBody();
                notify(`บันทึกลิงก์${CATEGORY_META[cat].shortLabel}เรียบร้อยแล้ว`, 'success');
            } catch (err) {
                console.error('Save board doc failed:', err);
                notify('บันทึกลิงก์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง', 'error');
            }
        },

        promptDeleteDoc() {
            const cat = this.activeCategory;
            if (!cat || !this.canDeleteDoc()) {
                notify('เฉพาะ Admin และผู้จัดเวรเท่านั้นที่ลบลิงก์ได้', 'error');
                return;
            }
            const monthStr = this._getSelectedMonth(cat);
            const label = this._isMonthlyCat(cat) ? `${CATEGORY_META[cat].shortLabel} เดือน ${fmtMonthTH(monthStr)}` : CATEGORY_META[cat].shortLabel;
            this.openConfirmModal(
                `<div>ยืนยันการลบลิงก์ <strong>${esc(label)}</strong> ออกจากระบบ?</div>
                 <div class="text-[11px] text-slate-500">ไฟล์ต้นฉบับใน Google Drive จะไม่ถูกลบ</div>`,
                () => this._commitDeleteDoc(cat, monthStr)
            );
        },

        async _commitDeleteDoc(cat, monthStr) {
            try {
                if (this._isMonthlyCat(cat)) {
                    const months = { ...this._getMonthsMap(cat) };
                    delete months[monthStr];
                    await this.saveMetaDoc(META_DOCS[cat], { months, updatedAt: nowMs() });
                    const tag = cat === 'roster' ? 'BOARD-ROSTER' : 'BOARD-ASSIGN';
                    writeLog(`[${tag}] ${(currentUser && currentUser.name) || '-'} ลบลิงก์${CATEGORY_META[cat].shortLabel} เดือน ${fmtMonthTH(monthStr)}`, 'memo');
                } else {
                    await this.saveMetaDoc(META_DOCS[cat], {
                        url: '', title: '', note: '', cleared: true,
                        updatedBy: (currentUser && currentUser.name) || '-',
                        updatedAt: nowMs()
                    });
                    writeLog(`[BOARD-DOC] ${(currentUser && currentUser.name) || '-'} ลบลิงก์${CATEGORY_META[cat].shortLabel}`, 'memo');
                }
                this.renderDocModalBody();
                notify('ลบลิงก์ออกจากระบบแล้ว', 'success');
            } catch (err) {
                notify('ลบลิงก์ไม่สำเร็จ', 'error');
            }
        },

        // ---- Custom Confirm Modal ----
        openConfirmModal(html, onConfirm) {
            this._ensureModals();
            this._pendingConfirmFn = onConfirm;
            const txt = document.getElementById('lmsBoardConfirmText');
            if (txt) txt.innerHTML = html;
            document.getElementById('lmsBoardConfirmModal')?.classList.remove('hidden');
        },

        closeConfirmModal() {
            this._pendingConfirmFn = null;
            document.getElementById('lmsBoardConfirmModal')?.classList.add('hidden');
        },

        runConfirmed() {
            const fn = this._pendingConfirmFn;
            this.closeConfirmModal();
            if (typeof fn === 'function') fn();
        },

        // ---- Admin Settings Section (#announcementSettingsRoot in #tab-settings) ----
        async mountSettings() {
            const root = document.getElementById('announcementSettingsRoot');
            if (!root || !isAdminUser()) return;
            this._ensureModals();

            if (!document.getElementById('lmsAnnSummaryBar')) {
                root.innerHTML = `
                    <div class="space-y-6">
                        <div id="lmsAnnSummaryBar"></div>
                        <div id="lmsSchedulerAccessBox"></div>
                        <div id="lmsAnnFoldersBox"></div>
                        <div id="lmsAnnRosterScriptBox"></div>
                    </div>
                `;
            }

            this.renderSettingsSummaryBar();
            this.renderFoldersBox();
            this.renderRosterScriptBox();
            await this.loadDocs(false);
            this.renderSchedulerAccessBox();
        },

        renderRosterScriptBox() {
            const el = document.getElementById('lmsAnnRosterScriptBox');
            if (!el || !isAdminUser()) return;
            const cfg = (db.settings && db.settings.boardRosterConfig) || {};
            el.innerHTML = `
                <div class="bg-emerald-50/60 p-5 rounded-2xl border border-emerald-200 space-y-3">
                    <div>
                        <h4 class="font-bold text-emerald-950 text-sm">📸 ตั้งค่าอัปโหลดรูปตารางเวรทับไฟล์เดิม (Google Apps Script • Admin เท่านั้น)</h4>
                        <p class="text-xs text-emerald-800 mt-0.5">ช่วยให้ User ทั่วไปถ่ายรูปอัปเดตตารางเวรจากแอปได้ตรงๆ โดยระบบส่งภาพไปทับไฟล์รายเดือนใน Google Drive</p>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div class="md:col-span-2">
                            <label class="block text-xs font-bold text-slate-700 mb-1">Web App URL (จาก Apps Script Deployment)</label>
                            <input id="lmsRosterScriptUrlInput" type="url" value="${esc(cfg.scriptUrl || '')}" placeholder="https://script.google.com/macros/s/.../exec"
                                class="w-full p-2 border border-slate-300 rounded-lg bg-white text-xs outline-none focus:border-emerald-500">
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-slate-700 mb-1">Secret Token (ต้องตรงกับ ROSTER_SECRET_TOKEN ใน Code.gs)</label>
                            <input id="lmsRosterTokenInput" type="text" value="${esc(cfg.token || '')}" placeholder="เช่น XRAY"
                                class="w-full p-2 border border-slate-300 rounded-lg bg-white text-xs outline-none focus:border-emerald-500">
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-slate-700 mb-1">File ID ตารางเวรตั้งต้น (ไม่บังคับ — โหมด 3 เดือนแยกตามเดือนอัตโนมัติ)</label>
                            <input id="lmsRosterFileIdInput" type="text" value="${esc(cfg.fileId || '')}" placeholder="เว้นว่างได้"
                                class="w-full p-2 border border-slate-300 rounded-lg bg-white text-xs outline-none focus:border-emerald-500">
                        </div>
                    </div>
                    <div class="flex justify-end">
                        <button type="button" onclick="LMS_ANNOUNCEMENTS.saveRosterScriptConfig()" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition">บันทึกการตั้งค่า Apps Script</button>
                    </div>
                </div>
            `;
        },

        async saveRosterScriptConfig() {
            if (!isAdminUser()) return;
            const rawUrl = (document.getElementById('lmsRosterScriptUrlInput')?.value || '').trim();
            const token = (document.getElementById('lmsRosterTokenInput')?.value || '').trim();
            const rawFileId = (document.getElementById('lmsRosterFileIdInput')?.value || '').trim();

            if (rawUrl && !safeUrl(rawUrl)) {
                notify('Web App URL ต้องขึ้นต้นด้วย https:// เท่านั้น', 'error');
                return;
            }
            const fileId = extractDriveFileId(rawFileId) || rawFileId;
            db.settings.boardRosterConfig = {
                scriptUrl: rawUrl ? safeUrl(rawUrl) : '',
                token,
                fileId
            };
            try {
                await fsSaveSettings();
                writeLog('[BOARD-ROSTER-CFG] Admin อัปเดตการตั้งค่า Google Apps Script สำหรับอัปโหลดรูปตารางเวร', 'memo');
                notify(rawUrl ? 'บันทึกการตั้งค่า Apps Script เรียบร้อยแล้ว' : 'ปิดการอัปโหลดรูปผ่าน Apps Script ชั่วคราวแล้ว', 'success');
            } catch (err) {
                notify('บันทึกการตั้งค่าไม่สำเร็จ', 'error');
            }
        },

        renderSettingsSummaryBar() {
            const el = document.getElementById('lmsAnnSummaryBar');
            if (!el) return;
            const plain = plainTextOf(sanitizeAnnouncementHTML((db.settings && db.settings.announcement) || '')).trim();
            const preview = plain
                ? (plain.length > 140 ? plain.slice(0, 140) + '...' : plain)
                : 'ยังไม่มีข้อความประกาศ';
            const updatedText = (db.settings && db.settings.announcementUpdated)
                ? `อัปเดตล่าสุด: ${fmtDateTimeTH(db.settings.announcementUpdated)}`
                : 'ยังไม่เคยบันทึกประกาศ';

            el.innerHTML = `
                <div class="bg-amber-50/70 p-5 rounded-2xl border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div class="min-w-0 space-y-1">
                        <h4 class="font-bold text-amber-950 flex items-center gap-2">📢 ประกาศจากระบบ & คลังเอกสาร Google Drive</h4>
                        <p class="text-xs text-slate-700 break-words">${esc(preview)}</p>
                        <p class="text-[11px] text-amber-800">${esc(updatedText)}</p>
                    </div>
                    <div class="flex flex-wrap gap-2 shrink-0">
                        <button type="button" onclick="openAnnouncementModal()" class="px-3.5 py-2 rounded-xl bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold transition">ดูตัวอย่าง Popup</button>
                        <button type="button" onclick="LMS_ANNOUNCEMENTS.openManageModal('text')" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow transition">⚙️ จัดการประกาศ</button>
                    </div>
                </div>
            `;
        },

        renderSchedulerAccessBox() {
            const el = document.getElementById('lmsSchedulerAccessBox');
            if (!el || !isAdminUser()) return;
            const staff = (db.users || [])
                .filter(u => u.role !== 'admin' && isUserActivated(u))
                .sort((a, b) => (a.name || '').localeCompare(b.name || '', 'th'));

            const listHtml = staff.length
                ? staff.map(u => {
                    const checked = this.schedulerIds.includes(u.id) ? 'checked' : '';
                    return `
                        <label class="flex items-center gap-2 p-2 rounded-xl border border-slate-200 bg-white hover:bg-indigo-50/40 cursor-pointer text-xs">
                            <input type="checkbox" class="lmsSchedulerChk rounded accent-indigo-600" value="${esc(u.id)}" ${checked}>
                            <span class="font-semibold text-slate-800 truncate">${esc(u.name)}</span>
                            <span class="text-[10px] text-slate-400 ml-auto shrink-0">${esc(u.jobTitle || '')}</span>
                        </label>
                    `;
                }).join('')
                : `<div class="text-xs text-slate-400 col-span-full py-2">ยังไม่มีรายชื่อพนักงานที่เปิดใช้งาน</div>`;

            el.innerHTML = `
                <div class="bg-indigo-50/60 p-5 rounded-2xl border border-indigo-200 space-y-3">
                    <div>
                        <h4 class="font-bold text-indigo-950 text-sm">🗓️ กำหนดสิทธิ์ "ผู้จัดเวร" (Admin เท่านั้น)</h4>
                        <p class="text-xs text-indigo-700 mt-0.5">พนักงานที่ติ๊กเลือกจะเห็นแถบ <strong>⚙️ จัดการประกาศ</strong> ในหน้าต่างประกาศ (เช็กจากบัญชีที่ล็อกอิน ไม่ต้องใช้ PIN) เพื่อแก้ไขข้อความประกาศและจัดการลิงก์เอกสารทั้ง 4 หมวด โดยไม่เห็นแผงควบคุม Admin</p>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">${listHtml}</div>
                    <div class="flex justify-end">
                        <button type="button" onclick="LMS_ANNOUNCEMENTS.saveSchedulerAccess()" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition">บันทึกสิทธิ์ผู้จัดเวร</button>
                    </div>
                </div>
            `;
        },

        async saveSchedulerAccess() {
            if (!isAdminUser()) return;
            const ids = Array.from(document.querySelectorAll('.lmsSchedulerChk:checked')).map(el => el.value);
            const names = ids.map(id => ((db.users || []).find(x => x.id === id)?.name) || id);
            try {
                this._hasSchedulerDoc = true;
                await this.saveMetaDoc(META_DOCS.schedulerAccess, {
                    schedulerIds: ids,
                    updatedBy: currentUser.name || 'Admin',
                    updatedAt: nowMs()
                });
                writeLog(`[BOARD-SCHEDULER] Admin ตั้งค่าสิทธิ์ผู้จัดเวร: ${names.length ? names.join(', ') : '(ไม่มี)'}`, 'memo');
                notify('บันทึกสิทธิ์ผู้จัดเวรเรียบร้อยแล้ว', 'success');
            } catch (err) {
                notify('บันทึกสิทธิ์ไม่สำเร็จ', 'error');
            }
        },

        renderFoldersBox() {
            const el = document.getElementById('lmsAnnFoldersBox');
            if (!el) return;
            const folders = (db.settings && db.settings.boardFolders) || {};
            el.innerHTML = `
                <div class="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
                    <div>
                        <h4 class="font-bold text-slate-900 text-sm">📁 ลิงก์โฟลเดอร์คลังเอกสาร Google Drive (Admin เท่านั้น)</h4>
                        <p class="text-xs text-slate-500 mt-0.5">แสดงเป็นทางลัดใต้ปุ่มแต่ละหมวด เพื่อให้ผู้มีสิทธิ์เปิดแอป Google Drive ไปสแกน/อัปโหลดได้สะดวก (ตัวโปรแกรมเก็บแค่ลิงก์)</p>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        ${CATEGORY_ORDER.map(cat => `
                            <div>
                                <label class="block text-xs font-bold text-slate-700 mb-1">${CATEGORY_META[cat].icon} โฟลเดอร์${CATEGORY_META[cat].shortLabel}</label>
                                <input id="lmsFolderInput_${cat}" type="url" value="${esc(folders[cat] || '')}" placeholder="https://drive.google.com/drive/folders/..."
                                    class="w-full p-2 border border-slate-300 rounded-lg bg-white text-xs outline-none focus:border-indigo-500">
                            </div>
                        `).join('')}
                    </div>
                    <div class="flex justify-end">
                        <button type="button" onclick="LMS_ANNOUNCEMENTS.saveFolderUrls()" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition shadow-sm">บันทึกลิงก์โฟลเดอร์</button>
                    </div>
                </div>
            `;
        },

        async saveFolderUrls() {
            if (!isAdminUser()) return;
            const folders = {};
            for (const cat of CATEGORY_ORDER) {
                const trimmed = (document.getElementById(`lmsFolderInput_${cat}`)?.value || '').trim();
                if (trimmed && !safeUrl(trimmed)) {
                    notify(`ลิงก์โฟลเดอร์${CATEGORY_META[cat].shortLabel} ต้องขึ้นต้นด้วย https://`, 'error');
                    return;
                }
                folders[cat] = trimmed ? safeUrl(trimmed) : '';
            }
            db.settings.boardFolders = folders;
            try {
                await fsSaveSettings();
                writeLog('[BOARD-FOLDER] Admin อัปเดตลิงก์โฟลเดอร์คลังเอกสาร Google Drive', 'memo');
                notify('บันทึกลิงก์โฟลเดอร์เรียบร้อยแล้ว', 'success');
            } catch (err) {
                notify('บันทึกลิงก์โฟลเดอร์ไม่สำเร็จ', 'error');
            }
        },

        refreshOpenViews(changedDocId = null) {
            const annModal = document.getElementById('announcementModal');
            if (annModal && !annModal.classList.contains('hidden')) {
                this.renderManageBar();
                const barEl = document.getElementById('announcementVaultBar');
                if (barEl) barEl.innerHTML = this.renderVaultBarHtml();
            }
            const manageModal = document.getElementById('lmsAnnManageModal');
            if (manageModal && !manageModal.classList.contains('hidden') && this.activeManageTab === 'docs') {
                this.renderManageDocsTab();
            }
            const docModal = document.getElementById('lmsDocModal');
            if (docModal && !docModal.classList.contains('hidden') && this.activeCategory && !this.editingForm && !this._rosterDraft && !this._rosterUploading) {
                this.renderDocModalBody();
            }
            if (changedDocId === META_DOCS.schedulerAccess || changedDocId === META_DOCS.legacyAssignAccess || changedDocId === null) {
                const box = document.getElementById('lmsSchedulerAccessBox');
                if (box && !box.contains(document.activeElement)) {
                    this.renderSchedulerAccessBox();
                }
            }
            this.renderSettingsSummaryBar();
            this.checkAnnouncementBlink();
        }
    };

    window.LMS_ANNOUNCEMENTS = LMS_ANNOUNCEMENTS;
    window.sanitizeAnnouncementHTML = sanitizeAnnouncementHTML;
    window.execAnnounceCmd = (cmd, val = null) => LMS_ANNOUNCEMENTS.execAnnounceCmd(cmd, val);
    window.getAnnouncementReadKey = () => LMS_ANNOUNCEMENTS.getAnnouncementReadKey();
    window.checkAnnouncementBlink = () => LMS_ANNOUNCEMENTS.checkAnnouncementBlink();
    window.openAnnouncementModal = () => LMS_ANNOUNCEMENTS.openAnnouncementModal();
    window.closeAnnouncementModal = () => LMS_ANNOUNCEMENTS.closeAnnouncementModal();
    window.shouldShowAutoAnnouncement = () => LMS_ANNOUNCEMENTS.shouldShowAutoAnnouncement();
    window.saveAnnouncement = () => LMS_ANNOUNCEMENTS.saveAnnouncement();
})();