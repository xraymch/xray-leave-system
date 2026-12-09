// ============================================================
// LMS eBook: คู่มือหลักเกณฑ์การจองลาล่วงหน้าและเพดานโควต้า (ฉบับสมบูรณ์ 10 บท)
// รูปแบบบทความกึ่งทางการ • อ่านสบายตาไม่ลดฟอนต์ • แสดงเหมือนกันทุกคน
// รองรับ: สารบัญลัด, ปุ่มพลิกหน้า, ปัดซ้าย-ขวา, คีย์บอร์ด ← → และแผนภาพประกอบ
// ============================================================
(function () {
    const POLICY_CHAPTERS = [
        // ==================== บทที่ 1 ====================
        {
            title: 'ทำไมต้องมีหลักเกณฑ์นี้? ที่มาและเจตนารมณ์ร่วมกัน',
            tag: 'ปฐมบท',
            color: 'indigo',
            mockup: `
                <div class="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-4 text-white shadow-sm space-y-3">
                    <div class="text-sm md:text-base font-extrabold text-amber-300">🎯 หัวใจสำคัญของหลักเกณฑ์นี้</div>
                    <p class="text-sm text-slate-200 leading-relaxed">
                        <strong class="text-white underline decoration-amber-400">ไม่ได้จัดทำขึ้นเพื่อจำกัดโอกาสการลางานของใคร</strong> แต่สร้างขึ้นเพื่อเป็น <strong>“กติกาและบรรทัดฐานเดียวกัน”</strong> ให้ทุกคนในแผนกวางแผนชีวิตและวันลาได้อย่างเป็นธรรม
                    </p>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-bold text-center pt-1">
                        <div class="bg-white/10 rounded-xl py-2 px-2">⚖️ สิทธิเท่าเทียมกัน</div>
                        <div class="bg-white/10 rounded-xl py-2 px-2">🚫 ลดการจองเผื่อเกินจำเป็น</div>
                        <div class="bg-white/10 rounded-xl py-2 px-2">🏥 งานบริการเดินหน้าต่อเนื่อง</div>
                    </div>
                </div>`,
            body: `
                <div class="space-y-4 text-sm md:text-base text-slate-700 leading-relaxed">
                    <p>ปัจจุบันภาระงานและอัตรากำลังของแผนกมีการขยายตัวมากขึ้น จากแนวทางการจองลาแบบเดิมที่เคยปฏิบัติกันมา พบว่าเกิดช่องว่างสำคัญ 3 ประการที่ส่งผลกระทบต่อทีมโดยรวม ได้แก่:</p>

                    <div class="bg-rose-50/80 p-4 rounded-2xl border border-rose-200 space-y-2">
                        <div class="font-extrabold text-rose-900">📌 ปัญหาที่พบจากแนวทางเดิม</div>
                        <ul class="list-disc list-inside space-y-1.5 text-rose-950/90">
                            <li><strong>จองล่วงหน้านานเกินความจำเป็น:</strong> ลงคิวข้ามปีไว้ก่อนทั้งที่ยังไม่มีกำหนดการที่แน่นอน</li>
                            <li><strong>จองเผื่อต่อเนื่องหลายวัน:</strong> ลงคิวสำรองยาวๆ เพื่อกันที่ไว้ก่อน ทำให้คิววันนั้นเต็มเร็วเกินจริง</li>
                            <li><strong>ไม่ยกเลิกรายการเมื่อไม่ได้ลาจริง:</strong> ปล่อยชื่อค้างไว้จนถึงวันจริง ทำให้เพื่อนร่วมงานที่มีธุระจำเป็นเสียโอกาสในการวางแผน</li>
                        </ul>
                    </div>

                    <p>ปัญหาเหล่านี้มักนำไปสู่ความเข้าใจคลาดเคลื่อนและความรู้สึกไม่เป็นธรรมระหว่างบุคคล แผนกจึงจัดทำหลักเกณฑ์และแนวทางนี้ขึ้น เพื่อให้ทุกคนมี <strong>ความชัดเจนในการวางแผนลางาน</strong> สามารถบริหารจัดการเวลาทำงานและชีวิตส่วนตัวได้ดีขึ้น ภายใต้กติกาเดียวกันและความรับผิดชอบต่อหน่วยงานร่วมกัน</p>
                </div>`
        },

        // ==================== บทที่ 2 ====================
        {
            title: '3 เสาหลักของการจองลาล่วงหน้า & แนวทางการยกเลิก',
            tag: 'กติกาหลัก',
            color: 'blue',
            mockup: `
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-center">
                    <div class="bg-white rounded-2xl p-3.5 border-2 border-indigo-200 shadow-sm">
                        <div class="text-xs font-bold text-indigo-600">ระยะเวลาจองล่วงหน้า</div>
                        <div class="text-xl font-extrabold text-slate-900 my-1">ไม่เกิน 1 ปี</div>
                        <div class="text-xs text-slate-500">นับแบบเดือนชนเดือน (+12 เดือน)</div>
                    </div>
                    <div class="bg-white rounded-2xl p-3.5 border-2 border-teal-200 shadow-sm">
                        <div class="text-xs font-bold text-teal-600">เพดานรายเดือน (MQL)</div>
                        <div class="text-xl font-extrabold text-slate-900 my-1">10 วัน / เดือน</div>
                        <div class="text-xs text-slate-500">รวมลาไปแล้ว + จองล่วงหน้า</div>
                    </div>
                    <div class="bg-white rounded-2xl p-3.5 border-2 border-blue-200 shadow-sm">
                        <div class="text-xs font-bold text-blue-600">เพดานรายปี (AQL)</div>
                        <div class="text-xl font-extrabold text-slate-900 my-1">60 วัน / ปี</div>
                        <div class="text-xs text-slate-500">นับตามปีปฏิทิน (ม.ค.–ธ.ค.)</div>
                    </div>
                </div>`,
            body: `
                <div class="space-y-4 text-sm md:text-base text-slate-700 leading-relaxed">
                    <p>การทำรายการจองลาล่วงหน้าของทุกคนในแผนก จะอยู่ภายใต้กรอบ 3 เสาหลักที่ชัดเจนดังนี้:</p>

                    <div class="space-y-3">
                        <div class="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200">
                            <div class="font-extrabold text-indigo-950 mb-1">1. ระยะเวลาจองล่วงหน้า: ไม่เกิน 1 ปี (เดือนชนเดือน)</div>
                            <p>สามารถลงคิวจองลาล่วงหน้าได้นับจากเดือนปัจจุบันไปอีก <strong>12 เดือนถัดไป</strong> เพื่อป้องกันการจองคิวข้ามปีที่ยังไม่มีความแน่นอน</p>
                        </div>

                        <div class="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200">
                            <div class="font-extrabold text-teal-950 mb-1">2. เพดานโควต้ารายเดือน (MQL): สูงสุด 10 วัน / เดือน</div>
                            <p>ทุกคนสามารถจองล่วงหน้าหรือลางานได้รวมกันไม่เกิน <strong>10 วันต่อเดือน</strong> โดยนับรวมทั้งวันที่ได้ลางานไปแล้วก่อนหน้า และรายการที่จองล่วงหน้าไว้ในเดือนนั้น</p>
                        </div>

                        <div class="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200">
                            <div class="font-extrabold text-blue-950 mb-1">3. เพดานโควต้ารายปี (AQL): สูงสุด 60 วัน / ปีปฏิทิน</div>
                            <p>รวมตลอดทั้งปีปฏิทิน (มกราคม–ธันวาคม) สามารถจองล่วงหน้าและลางานจริงรวมกันได้ไม่เกิน <strong>60 วันต่อปี</strong></p>
                        </div>
                    </div>

                    <div class="bg-amber-50 p-4 rounded-2xl border-2 border-amber-300 text-amber-950 space-y-1.5">
                        <div class="font-extrabold">⏰ แนวปฏิบัติเมื่อไม่ประสงค์จะลางาน</div>
                        <p>หากแผนการเปลี่ยนและไม่ได้ใช้สิทธิลาตามที่จองไว้ <strong>ควรรีบกดยกเลิกรายการจองล่วงหน้าไม่น้อยกว่า 24 ชั่วโมงก่อนถึงวันลา</strong> เพื่อคืนเพดานโควต้าให้ตัวเอง และเปิดโอกาสให้เพื่อนร่วมงานวางแผนลางานแทนได้</p>
                    </div>
                </div>`
        },

        // ==================== บทที่ 3 ====================
        {
            title: 'ทำความเข้าใจให้ตรงกัน: “เพดานโควต้า” ≠ “สิทธิวันลา”',
            tag: 'เงื่อนไขที่ 1 – 2',
            color: 'amber',
            mockup: `
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs md:text-sm">
                    <div class="bg-white rounded-2xl p-3.5 border-2 border-amber-300 shadow-sm">
                        <div class="font-extrabold text-amber-900 mb-1">🚧 เพดานโควต้า (MQL / AQL)</div>
                        <p class="text-slate-600 text-xs leading-relaxed">คือ <strong>“กรอบจำกัดการจอง”</strong> (10 วัน/เดือน, 60 วัน/ปี) เพื่อแสดงความประสงค์ลางานอย่างเท่าเทียม</p>
                        <div class="mt-2 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs">✕ ไม่ใช่สิทธิวันลา • ใช้ไม่ครบไม่ทบ</div>
                    </div>
                    <div class="bg-white rounded-2xl p-3.5 border-2 border-emerald-300 shadow-sm">
                        <div class="font-extrabold text-emerald-900 mb-1">💳 สิทธิวันลางานจริง (D / V)</div>
                        <p class="text-slate-600 text-xs leading-relaxed">คือ <strong>“กระเป๋าวันลาส่วนตัว”</strong> ได้แก่ วันบวกสะสม (D) และวันลาพักร้อน (V) ที่ใช้หักเมื่อลางานจริง</p>
                        <div class="mt-2 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-bold text-xs">✓ หักจริงเมื่ออนุมัติ • เปลี่ยน OT ได้เหมือนเดิม</div>
                    </div>
                </div>`,
            body: `
                <div class="space-y-4 text-sm md:text-base text-slate-700 leading-relaxed">
                    <p>จุดที่หลายคนมักสับสนคือการนำ <strong>เพดานโควต้า (10 วัน/เดือน, 60 วัน/ปี)</strong> ไปปนกับ <strong>สิทธิวันลาส่วนตัว</strong> จึงขอย้ำเงื่อนไขสำคัญ 2 ข้อให้ชัดเจนดังนี้:</p>

                    <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                        <div class="font-extrabold text-slate-900">🔹 เงื่อนไขที่ 1: เพดานโควต้าคือ “สิทธิในการลงคิว” ไม่ใช่การการันตีวันหยุด</div>
                        <p>การมีเพดาน 10 วัน/เดือน (MQL) และ 60 วัน/ปี (AQL) เป็นเพียงข้อกำหนดร่วมกันว่าในหนึ่งช่วงเวลา บุคลากรหนึ่งคนสามารถแสดงความต้องการลางานได้สูงสุดกี่วัน เพื่อไม่ให้จองปิดกั้นโอกาสผู้อื่น <strong>แต่การลงคิวได้ไม่ได้การันตีว่าจะได้ลางานจริงทุกวัน</strong> (ยังต้องพิจารณาอัตรากำลังและลำดับคิวประกอบ)</p>
                    </div>

                    <div class="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                        <div class="font-extrabold text-amber-950">🔹 เงื่อนไขที่ 2: เพดานโควต้า ≠ สิทธิวันลา (วันบวกสะสม + พักร้อน)</div>
                        <ul class="list-disc list-inside space-y-1.5">
                            <li>ไม่ได้บังคับว่าทุกคนต้องจองหรือต้องลาให้ครบ 10 วัน/เดือน หรือ 60 วัน/ปี</li>
                            <li>หากเดือนไหนหรือปีไหน <strong>ไม่ได้ใช้หรือใช้ไม่ครบ</strong> ไม่สามารถนำส่วนที่เหลือไปบวกเพิ่มเป็นวันบวกสะสมหรือวันลาพักร้อนได้</li>
                            <li>ควรวางแผนการจองล่วงหน้าควบคู่กับสิทธิวันลาที่ตนเองมีอยู่จริง และจองเฉพาะช่วงที่มีความจำเป็นหรือกำหนดการแน่นอนเท่านั้น</li>
                        </ul>
                    </div>
                </div>`
        },

        // ==================== บทที่ 4 ====================
        {
            title: 'วิธีการนับยอดสะสม (BL) & สูตรสำหรับพนักงานใหม่',
            tag: 'เงื่อนไขที่ 3 – 4',
            color: 'teal',
            mockup: `
                <div class="bg-white rounded-2xl p-3.5 border-2 border-teal-200 shadow-sm space-y-3">
                    <div class="flex flex-wrap items-center justify-center gap-2 text-xs md:text-sm font-extrabold">
                        <span class="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 border border-amber-300">จองล่วงหน้า (RL)</span>
                        <span class="text-slate-400">+</span>
                        <span class="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-900 border border-emerald-300">ลาไปแล้ว (TL)</span>
                        <span class="text-slate-400">=</span>
                        <span class="px-3 py-1.5 rounded-xl bg-indigo-600 text-white shadow-sm">ยอดสะสม (BL)</span>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-bold text-center">
                        <div class="p-2 rounded-xl bg-teal-50 border border-teal-200 text-teal-900">เงื่อนไขที่ 3: BL รายเดือน ≤ 10 วัน</div>
                        <div class="p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-900">เงื่อนไขที่ 4: BL รวม 12 เดือน ≤ 60 วัน</div>
                    </div>
                </div>`,
            body: `
                <div class="space-y-4 text-sm md:text-base text-slate-700 leading-relaxed">
                    <!-- กล่องคำจำกัดความตัวย่อและนิยามศัพท์ -->
                    <div class="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 space-y-2.5">
                        <div class="font-extrabold text-slate-900">📖 คำจำกัดความตัวย่อและนิยามศัพท์ที่ใช้ในหลักเกณฑ์</div>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs md:text-sm">
                            <div class="p-2.5 rounded-xl bg-white border border-slate-200">
                                <span class="font-extrabold text-teal-700">MQL (Monthly Quota Limit)</span>
                                <p class="text-slate-600 mt-0.5">เพดานโควต้ารายเดือน กำหนดกรอบการจองและลางานสูงสุด <strong>10 วัน/เดือน</strong></p>
                            </div>
                            <div class="p-2.5 rounded-xl bg-white border border-slate-200">
                                <span class="font-extrabold text-blue-700">AQL (Annual Quota Limit)</span>
                                <p class="text-slate-600 mt-0.5">เพดานโควต้ารายปี กำหนดกรอบการจองและลางานสูงสุด <strong>60 วัน/ปีปฏิทิน</strong></p>
                            </div>
                            <div class="p-2.5 rounded-xl bg-white border border-slate-200">
                                <span class="font-extrabold text-amber-700">RL (Request Leave)</span>
                                <p class="text-slate-600 mt-0.5">จำนวนวันการจองลางานล่วงหน้า (รายการที่ลงคิวไว้ล่วงหน้าและยังไม่ถึงวันลาจริง)</p>
                            </div>
                            <div class="p-2.5 rounded-xl bg-white border border-slate-200">
                                <span class="font-extrabold text-emerald-700">TL (Take Leave)</span>
                                <p class="text-slate-600 mt-0.5">จำนวนวันที่ได้ลางานจริงไปแล้ว หรือกำลังลางานอยู่ในช่วงเวลานั้น</p>
                            </div>
                            <div class="p-2.5 rounded-xl bg-white border border-slate-200 sm:col-span-2">
                                <span class="font-extrabold text-indigo-700">BL (Booked Leave) = RL + TL</span>
                                <p class="text-slate-600 mt-0.5">ยอดสะสมรวมทั้งหมดในช่วงเวลานั้น (เมื่อรายการจอง RL ถึงวันลาจริง สถานะจะเปลี่ยนเป็น TL ทันที <strong>ไม่มีการนับซ้ำ</strong>)</p>
                            </div>
                            <div class="p-2.5 rounded-xl bg-white border border-slate-200">
                                <span class="font-extrabold text-purple-700">C (Convert)</span>
                                <p class="text-slate-600 mt-0.5">จำนวนวันโควต้าที่ขอโอนหรือยืมมาชดเชยเพดานรายเดือน (จาก MQL อนาคต หรือหักจาก AQL)</p>
                            </div>
                            <div class="p-2.5 rounded-xl bg-white border border-slate-200">
                                <span class="font-extrabold text-slate-800">M (Months Remaining)</span>
                                <p class="text-slate-600 mt-0.5">จำนวนเดือนที่เหลือในปีปฏิทิน นับตั้งแต่วันบรรจุ (ใช้คำนวณเพดานพนักงานใหม่)</p>
                            </div>
                            <div class="p-2.5 rounded-xl bg-blue-50/60 border border-blue-200">
                                <span class="font-extrabold text-blue-900">D (วันบวกสะสม)</span>
                                <p class="text-slate-600 mt-0.5">สิทธิวันลาจริงประเภทสะสม ทบยอดต่อเนื่องได้ ไม่ถูกตัดทิ้งตอนสิ้นปี</p>
                            </div>
                            <div class="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-200">
                                <span class="font-extrabold text-emerald-900">V (วันลาพักร้อน)</span>
                                <p class="text-slate-600 mt-0.5">สิทธิวันลาจริงประจำปี คิดตามรอบ <strong>1 พ.ค. – 30 เม.ย.</strong> (ไม่ทบข้ามรอบ)</p>
                            </div>
                        </div>
                    </div>

                    <div class="space-y-3">
                        <div class="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200 space-y-1">
                            <div class="font-extrabold text-teal-950">🔹 เงื่อนไขที่ 3: เพดานรายเดือน (BL ≤ 10 วัน/เดือน)</div>
                            <p>• เมื่อรายการที่จองไว้ (RL) ถึงวันจริงและได้ลางาน ระบบจะเปลี่ยนสถานะเป็นลางานแล้ว (TL) ทันที <strong>ไม่มีการนับซ้ำ</strong></p>
                            <p>• หากกดลบรายการจองออก ยอดนั้นจะถูกคืนกลับทันที ไม่ถูกนับสะสม</p>
                            <p>• <strong>ผลเมื่อเกินเงื่อนไข:</strong> ระบบจะไม่อนุญาตให้ทำรายการจองเพิ่มในเดือนนั้น</p>
                        </div>

                        <div class="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-1">
                            <div class="font-extrabold text-rose-950">🔹 เงื่อนไขที่ 4: เพดานรายปี (BL รวมทั้งปี ≤ 60 วัน/ปี)</div>
                            <p>• นำยอด BL ของทั้ง 12 เดือนในปีปฏิทินมารวมกัน ต้องไม่เกิน 60 วัน</p>
                            <p>• <strong>ผลเมื่อเกินเงื่อนไข:</strong> ระบบจะปิดการจองเพิ่มทันที ผู้จองต้องพิจารณาลบรายการล่วงหน้าที่ไม่เร่งด่วนออก หรือหาผู้ปฏิบัติงานแทน</p>
                        </div>
                    </div>

                    <div class="bg-indigo-50/80 p-4 rounded-2xl border border-indigo-200 space-y-1.5">
                        <div class="font-extrabold text-indigo-950">🆕 สูตรคำนวณเพดานรายปีสำหรับพนักงานบรรจุใหม่</div>
                        <p>นับตั้งแต่วันที่บรรจุ โดยคำนวณตามสัดส่วนจำนวนเดือนที่เหลือในปีนั้น (<strong>M เดือน</strong>) ด้วยวิธีเทียบบัญญัติไตรยางศ์:</p>
                        <div class="bg-white p-2.5 rounded-xl border border-indigo-200 text-center font-extrabold text-indigo-900">
                            เพดานรายปี = (จำนวนเดือนที่เหลือ M × 60) ÷ 12
                        </div>
                        <p class="text-xs text-slate-600">ตัวอย่าง: บรรจุวันที่ 1 กรกฎาคม (เหลือ 6 เดือนในปีนั้น) → (6 × 60) ÷ 12 = ได้รับเพดานรายปี <strong>30 วัน</strong></p>
                    </div>
                </div>`
        },

        // ==================== บทที่ 5 ====================
        {
            title: 'ความยืดหยุ่นกรณีจำเป็น: ระบบชดเชยเพดาน (Convert)',
            tag: 'เงื่อนไขที่ 5 – 7',
            color: 'purple',
            mockup: `
                <div class="space-y-2.5 text-xs">
                    <div class="bg-white rounded-2xl p-3 border-2 border-emerald-200 shadow-sm">
                        <div class="font-extrabold text-emerald-900 mb-2">วิธีที่ 1 (เงื่อนไขที่ 5): ยืม MQL เดือนอนาคต → เติมเดือนเป้าหมาย</div>
                        <div class="grid grid-cols-3 gap-1.5 text-center font-bold">
                            <div class="p-2 rounded-xl bg-slate-100 text-slate-400 border border-slate-200">เดือนอดีต<br><span class="text-rose-600 text-[11px]">✕ ห้ามดึงมาใช้</span></div>
                            <div class="p-2 rounded-xl bg-emerald-100 text-emerald-900 border border-emerald-300">เดือนที่ต้องการ<br><span class="text-emerald-700 text-[11px]">รับเพิ่มได้ ✓</span></div>
                            <div class="p-2 rounded-xl bg-amber-100 text-amber-900 border border-amber-300">เดือนอนาคต<br><span class="text-indigo-700 text-[11px]">← ยืมมาได้</span></div>
                        </div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div class="bg-indigo-50 rounded-xl p-3 border border-indigo-200">
                            <div class="font-extrabold text-indigo-950">วิธีที่ 2 (เงื่อนไขที่ 6): หัก AQL → เพิ่ม MQL</div>
                            <p class="text-indigo-800 mt-0.5">ลดเพดานรายปีลง เพื่อเพิ่มเพดานรายเดือนได้ (ทำย้อนกลับไม่ได้ ✕)</p>
                        </div>
                        <div class="bg-rose-50 rounded-xl p-3 border border-rose-200">
                            <div class="font-extrabold text-rose-900">ข้อห้ามเด็ดขาด (เงื่อนไขที่ 7)</div>
                            <p class="text-rose-800 mt-0.5">ห้ามโอน AQL ข้ามปี และห้ามโอนเพดานข้ามบุคคล ✕</p>
                        </div>
                    </div>
                </div>`,
            body: `
                <div class="space-y-4 text-sm md:text-base text-slate-700 leading-relaxed">
                    <p>หากมีเหตุจำเป็นเร่งด่วนหรือแผนการเดินทางที่แน่นอน ทำให้ต้องลาในเดือนใดเดือนหนึ่งเกิน 10 วัน ระบบอนุญาตให้ <strong>ชดเชยเพดานของตนเอง (Convert)</strong> ได้ 2 วิธี ภายใต้เงื่อนไขที่ 5, 6 และ 7 ดังนี้:</p>

                    <div class="space-y-3">
                        <div class="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1.5">
                            <div class="font-extrabold text-emerald-950">🔹 เงื่อนไขที่ 5: ยืมเพดานรายเดือน (MQL) จากเดือนอนาคต</div>
                            <p>• ดึงเพดานจาก <strong>เดือนอนาคตในปีปฏิทินเดียวกัน</strong> มาเพิ่มให้เดือนปัจจุบันหรือเดือนที่ต้องการได้</p>
                            <p>• <strong>ห้ามย้อนทิศ:</strong> ไม่สามารถนำเพดานของเดือนอดีต หรือเดือนปัจจุบัน ไปเพิ่มให้เดือนอนาคตได้</p>
                            <p>• <strong>ลิมิตที่ยืมได้สูงสุด:</strong> เท่ากับ <code>MQL เดือนอนาคต - ยอดที่จองแล้วในเดือนอนาคต</code> (ห้ามติดลบ และหลังยืมแล้วเดือนอนาคตต้องมีเพดานเหลือไม่น้อยกว่ายอดที่จองไว้)</p>
                            <p class="text-rose-700 font-bold">⚠️ กฎเหล็ก: หากยืมมาเพิ่มแล้วแต่ถึงเวลาจริงใช้ไม่หมด จะไม่สามารถโอนส่วนที่เหลือกลับไปคืนเดือนอื่นได้</p>
                        </div>

                        <div class="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-1.5">
                            <div class="font-extrabold text-indigo-950">🔹 เงื่อนไขที่ 6: หักเพดานรายปี (AQL) มาเพิ่มเพดานรายเดือน (MQL)</div>
                            <p>• ลดเพดานรายปีของตนเองลง (เช่น หักออก 2.5 วัน จาก 60 เหลือ 57.5 วัน) เพื่อนำไปเพิ่มให้เดือนที่ต้องการ (จาก 10 เป็น 12.5 วัน)</p>
                            <p>• ทำได้เฉพาะเมื่อยอดจองรวมทั้งปียังน้อยกว่าเพดานรายปี และหลังหักแล้ว <strong>ยอดจองรวมทั้งปีต้องไม่เกินเพดานรายปีใหม่ (AQL - C)</strong></p>
                            <p>• <strong>ทิศทางเดียวเท่านั้น:</strong> นำเพดานรายเดือนไปเพิ่มเพดานรายปีไม่ได้</p>
                        </div>

                        <div class="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-1">
                            <div class="font-extrabold text-rose-950">🔹 เงื่อนไขที่ 7: ข้อห้ามข้ามปีและข้ามบุคคล</div>
                            <p>ไม่อนุญาตให้ดึงเพดานรายปีของปีถัดไปหรือปีก่อนหน้ามาใช้ทบสะสม และไม่อนุญาตให้ถ่ายโอนเพดาน MQL / AQL ระหว่างบุคคล</p>
                        </div>
                    </div>
                </div>`
        },

        // ==================== บทที่ 6 ====================
        {
            title: 'ลำดับคิว อัตรากำลัง ตารางเวร และข้อยกเว้นกรณีพิเศษ',
            tag: 'การบริหารงาน',
            color: 'sky',
            mockup: `
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    <div class="bg-white rounded-2xl p-3 border border-sky-200 shadow-sm">
                        <div class="font-extrabold text-sky-900 mb-1">🥇 1. ลำดับคิวก่อน–หลัง</div>
                        <p class="text-slate-600">ผู้ที่ลงคิวจองก่อนยังคงได้รับสิทธิพิจารณาการลาเป็นลำดับแรกเหมือนเดิม</p>
                    </div>
                    <div class="bg-white rounded-2xl p-3 border border-amber-200 shadow-sm">
                        <div class="font-extrabold text-amber-900 mb-1">📋 2. ตารางเวรเป็นหลัก</div>
                        <p class="text-slate-600">หากตารางเวรออกแล้วมีชื่อขึ้นเวร ผู้จองต้องรับผิดชอบหาคนแลก/แทนเอง</p>
                    </div>
                    <div class="bg-white rounded-2xl p-3 border border-indigo-200 shadow-sm">
                        <div class="font-extrabold text-indigo-900 mb-1">⭐ 3. ข้อยกเว้นพิเศษ</div>
                        <p class="text-slate-600">พิจารณาโดยหัวหน้าแผนก อ้างอิง “เอกสารอัตรากำลังเวร DAY เทค”</p>
                    </div>
                </div>`,
            body: `
                <div class="space-y-4 text-sm md:text-base text-slate-700 leading-relaxed">
                    <div class="space-y-2">
                        <div class="font-extrabold text-slate-900">1. หลักการให้สิทธิการลางาน</div>
                        <ul class="list-disc list-inside space-y-1.5">
                            <li><strong>มาก่อนได้ก่อน (First-Come, First-Served):</strong> ผู้ที่จองลางานเป็นลำดับแรกได้รับสิทธิพิจารณาลาก่อนตามกติกาเดิมของแผนก</li>
                            <li><strong>หักวันลาจริงตามสิทธิที่มี:</strong> เมื่อได้ลางานจริง ระบบจะหักจากวันบวกสะสม (D) หรือวันลาพักร้อน (V) เหมือนเดิม และยังสามารถเปลี่ยน OT เป็นวันบวกสะสมได้ตามปกติ</li>
                            <li><strong>ไม่ได้ลาจริงต้องลบทันที:</strong> เพื่อคืนเพดานโควต้าให้ตัวเองและเปิดโอกาสให้คนถัดไป</li>
                        </ul>
                    </div>

                    <div class="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-1.5">
                        <div class="font-extrabold text-amber-950">2. ความสัมพันธ์ระหว่าง “การจองลา” กับ “ตารางปฏิบัติงาน”</div>
                        <p>จำนวนผู้ลาได้ในแต่ละวันจะคำนึงถึงอัตรากำลังเป็นสำคัญ การจองลาล่วงหน้าเป็นเพียงการแสดงความประสงค์และจัดลำดับสิทธิ <strong>ไม่ได้มีผลปรับเปลี่ยนตารางเวรหรือยกเว้นการปฏิบัติงานโดยอัตโนมัติ</strong></p>
                        <p>ดังนั้น หากตารางปฏิบัติงานออกประกาศแล้วพบว่าผู้ที่จองลายังคงมีชื่ออยู่ในตารางเวร และยังมีความประสงค์จะลาในวันนั้น <strong>ผู้จองจะต้องเป็นผู้รับผิดชอบในการแลกเปลี่ยนหรือหาผู้ปฏิบัติงานแทน</strong> ตามข้อตกลงของแผนก</p>
                    </div>

                    <div class="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-1.5">
                        <div class="font-extrabold text-indigo-950">3. การพิจารณากรณีพิเศษ (ข้อยกเว้น)</div>
                        <p>หากมีเหตุจำเป็นเร่งด่วนหรือเหตุสุดวิสัยที่ไม่สามารถอยู่ภายใต้กรอบเพดานรายเดือนปกติได้ สามารถนำเสนอให้ <strong>หัวหน้าแผนกพิจารณาเป็นรายกรณี</strong> โดยพิจารณาจากความจำเป็น ความเป็นธรรมต่อเพื่อนร่วมงาน และความพร้อมของอัตรากำลัง อ้างอิงแนวทางเดียวกับ <strong>“เอกสารอัตรากำลังเวร DAY เทคที่ออกประกาศ”</strong> พร้อมบันทึกเหตุผลไว้เป็นหลักฐาน</p>
                    </div>
                </div>`
        },

        // ==================== บทที่ 7 ====================
        {
            title: 'ไทม์ไลน์การเริ่มใช้ & ข้อควรปฏิบัติช่วงเปลี่ยนผ่าน',
            tag: 'กำหนดการสำคัญ',
            color: 'rose',
            mockup: `
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    <div class="bg-white rounded-2xl p-3 border-l-4 border-indigo-600 border border-slate-200 shadow-sm">
                        <div class="font-bold text-indigo-600">ระยะที่ 1</div>
                        <div class="text-base font-extrabold text-slate-900">2 ธ.ค. 2569</div>
                        <p class="text-slate-600 mt-1">เริ่มจำกัดการจองล่วงหน้าไม่เกิน 1 ปี (เดือนชนเดือน)</p>
                    </div>
                    <div class="bg-white rounded-2xl p-3 border-l-4 border-amber-500 border border-slate-200 shadow-sm">
                        <div class="font-bold text-amber-600">ระยะที่ 2</div>
                        <div class="text-base font-extrabold text-slate-900">1 ม.ค. 2570</div>
                        <p class="text-slate-600 mt-1">เริ่มนับเพดานโควต้า MQL (10 วัน) และ AQL (60 วัน) ทันที</p>
                    </div>
                    <div class="bg-white rounded-2xl p-3 border-l-4 border-emerald-600 border border-slate-200 shadow-sm">
                        <div class="font-bold text-emerald-600">ระยะที่ 3</div>
                        <div class="text-base font-extrabold text-slate-900">1 พ.ค. 2570</div>
                        <p class="text-slate-600 mt-1">คาดว่าเริ่มใช้ระบบบันทึกวันลาออนไลน์เต็มรูปแบบ</p>
                    </div>
                </div>`,
            body: `
                <div class="space-y-4 text-sm md:text-base text-slate-700 leading-relaxed">
                    <div class="space-y-2">
                        <div class="font-extrabold text-slate-900">📅 ลำดับการบังคับใช้หลักเกณฑ์</div>
                        <ul class="list-disc list-inside space-y-1.5">
                            <li><strong>2 ธันวาคม 2569 เป็นต้นไป:</strong> เริ่มใช้กติกาจองล่วงหน้าไม่เกิน 1 ปี รายการที่จองไว้ก่อนวันเริ่มใช้ให้คงไว้ได้แต่ห้ามแก้ไขเพิ่ม และควรคัดเลือกลบรายการที่ไม่จำเป็นออก</li>
                            <li><strong>1 มกราคม 2570 เป็นต้นไป:</strong> เริ่มนับเพดานโควต้ารายเดือน (10 วัน) และรายปี (60 วัน) ทุกรายการที่มีผลในปี 2570 รวมถึงผู้ที่ได้ลางานจริงตั้งแต่ 1 ม.ค. 2570 (ก่อนเริ่มใช้ระบบออนไลน์จริง) จะถูกนับสะสมเข้าเพดานทันที</li>
                            <li><strong>ช่วงเปลี่ยนผ่านสู่ระบบออนไลน์:</strong> ระหว่างนี้จนกว่าผู้ช่วยจะเกษียณอายุงาน (ไม่เกิน 3–4 เดือน) ยังคงอ้างอิงแฟ้มลางานควบคู่ไปก่อน ขอความร่วมมือทุกคนทดลองใช้งานระบบออนไลน์เสมือนจริงเพื่อทดสอบและปรับปรุง ก่อนเริ่มใช้งานจริงคาดว่า <strong>1 พฤษภาคม 2570</strong></li>
                        </ul>
                    </div>

                    <div class="bg-rose-50 p-4 rounded-2xl border-2 border-rose-300 text-rose-950 space-y-1.5">
                        <div class="font-extrabold">🚨 คำแนะนำสำคัญเพื่อรักษาผลประโยชน์ของท่าน (ก่อน 1 ม.ค. 2570)</div>
                        <p>ขอให้ท่านเข้าไปคัดเลือกรายการจองลาล่วงหน้าเดิมให้เหลือเฉพาะวันที่มีความจำเป็นเร่งด่วนหรือกำหนดการแน่นอนก่อนเริ่มนับเพดาน</p>
                        <p><strong>หากไม่ดำเนินการ:</strong> ระบบจะจัดเรียงรายการเดิมของท่านตามลำดับเวลาที่จอง (เรียงจากบนลงล่าง และซ้ายไปขวา อ้างอิงหลักฐานเดิม) และ <strong>ตัดรายการส่วนที่เกินเพดานรายเดือนหรือรายปีออกทันที</strong> โดยถือว่าท่านไม่ได้ทำรายการจองในส่วนที่ถูกตัดออกนั้น</p>
                    </div>
                </div>`
        },

        // ==================== บทที่ 8 ====================
        {
            title: 'ตารางจำลองการนับโควต้าตลอดปี & การรีเซ็ตครบรอบ',
            tag: 'ตัวอย่างการคำนวณ',
            color: 'blue',
            mockup: `
                <div class="overflow-x-auto rounded-xl border border-slate-300 bg-white text-xs">
                    <table class="w-full text-left border-collapse min-w-[460px]">
                        <thead class="bg-slate-800 text-white">
                            <tr>
                                <th class="p-2 font-bold">เดือน (ปี 2570)</th>
                                <th class="p-2 font-bold">รายการลา / จอง</th>
                                <th class="p-2 font-bold text-center">รายเดือน</th>
                                <th class="p-2 font-bold text-center">รายปี</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-200">
                            <tr><td class="p-2 font-semibold">ม.ค. – เม.ย.</td><td class="p-2">ลาไปแล้วรวม 20.5 วัน (9 + 3.5 + 1.5 + 6.5)</td><td class="p-2 text-center text-emerald-700 font-bold">ผ่านทุกเดือน</td><td class="p-2 text-center font-bold">20.5 / 60</td></tr>
                            <tr class="bg-amber-50/70"><td class="p-2 font-semibold">พ.ค. 70</td><td class="p-2">จอง 12 วัน → <span class="text-rose-600 font-bold">ล็อค 2 วันที่เกิน</span></td><td class="p-2 text-center font-bold text-rose-600">10.0 / 10</td><td class="p-2 text-center font-bold">30.5 / 60</td></tr>
                            <tr><td class="p-2 font-semibold">มิ.ย. – ก.ค.</td><td class="p-2">มิ.ย. 9 วัน • ก.ค. จอง 15 → <span class="text-rose-600 font-bold">ล็อค 5 วัน</span></td><td class="p-2 text-center">9.0 / 10.0</td><td class="p-2 text-center font-bold">49.5 / 60</td></tr>
                            <tr><td class="p-2 font-semibold">ส.ค. 70</td><td class="p-2">จอง 10 วัน</td><td class="p-2 text-center font-bold">10.0 / 10</td><td class="p-2 text-center font-bold">59.5 / 60</td></tr>
                            <tr class="bg-rose-50/80"><td class="p-2 font-semibold">ก.ย. 70</td><td class="p-2">จอง 10 วัน → <span class="text-rose-600 font-bold">ได้ 0.5 วัน (บล็อก 9.5)</span></td><td class="p-2 text-center font-bold">0.5 / 10</td><td class="p-2 text-center font-extrabold text-rose-600">60.0 / 60</td></tr>
                            <tr class="bg-rose-100/80"><td class="p-2 font-semibold">ต.ค. – ธ.ค.</td><td class="p-2 text-rose-700 font-bold">ปิดรับจอง (เต็มเพดานรายปีแล้ว)</td><td class="p-2 text-center">0.0 / 10</td><td class="p-2 text-center font-extrabold text-rose-600">60.0 / 60</td></tr>
                        </tbody>
                    </table>
                </div>`,
            body: `
                <div class="space-y-4 text-sm md:text-base text-slate-700 leading-relaxed">
                    <p>จากตารางจำลองด้านบน (สมมติวันนี้คือ <strong>1 พฤษภาคม 2570</strong>) จะเห็นการทำงานของเพดานทั้ง 2 ชั้นอย่างชัดเจน:</p>
                    <ul class="list-disc list-inside space-y-1.5">
                        <li><strong>การล็อครายเดือน:</strong> ในเดือน พ.ค. และ ก.ค. แม้จะต้องการจอง 12 วัน และ 15 วัน ระบบจะอนุญาตให้ลงได้สูงสุดแค่เดือนละ <strong>10 วัน</strong> ส่วนเกินจะถูกล็อคทันที</li>
                        <li><strong>การล็อครายปี:</strong> เมื่อสะสมถึงเดือน ส.ค. ยอดรวมอยู่ที่ <strong>59.5 / 60 วัน</strong> พอถึงเดือน ก.ย. แม้เพดานรายเดือนจะรีเซ็ตเป็น 10 วัน แต่เพราะเพดานรายปีเหลือแค่ <strong>0.5 วัน</strong> ระบบจึงให้จองได้เพียง 0.5 วัน และปิดรับจองในเดือน ต.ค.–ธ.ค.</li>
                    </ul>

                    <div class="bg-emerald-50/80 p-4 rounded-2xl border border-emerald-200 space-y-2">
                        <div class="font-extrabold text-emerald-950">🔄 การรีเซ็ตเพดานเมื่อขึ้นเดือนใหม่ / ปีปฏิทินใหม่</div>
                        <p>• <strong>เพดานรายเดือน (MQL):</strong> รีเซ็ตกลับมาเป็น <strong>10 วัน/เดือน</strong> ทุกต้นเดือนใหม่</p>
                        <p>• <strong>เพดานรายปี (AQL):</strong> รีเซ็ตกลับมาเป็น <strong>60 วัน/ปี</strong> ทุกวันที่ 1 มกราคมของปีใหม่</p>
                        <p class="text-xs md:text-sm bg-white p-2.5 rounded-xl border border-emerald-200 text-slate-700">
                            <strong>ตัวอย่างขึ้นปีใหม่:</strong> ปี 2570 ใช้ไปทั้งหมด 59/60 วัน พอถึงวันที่ 1 พ.ย. 2570 กดจองล่วงหน้าสำหรับเดือน <strong>ม.ค. 2571</strong> จำนวน 10 วัน ระบบจะนับเป็น <strong>10/60 วันของปี 2571</strong> ทันที (ไม่ปนกับยอดของปี 2570)
                        </p>
                    </div>
                </div>`
        },

        // ==================== บทที่ 9 ====================
        {
            title: 'กรณีศึกษาจากสถานการณ์จริง (Case Studies 8 เคส)',
            tag: 'ถาม–ตอบเจาะลึก',
            color: 'emerald',
            mockup: `
                <div class="bg-white rounded-2xl p-3.5 border-2 border-emerald-200 shadow-sm space-y-2 text-xs">
                    <div class="font-extrabold text-emerald-950">✈️ เคสยอดฮิต: วางแผนไปต่างประเทศ 1–18 ก.ค. 2570 (ต้องใช้ 12.5 วัน • ขาด 2.5 วัน)</div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div class="p-2.5 rounded-xl bg-teal-50 border border-teal-200">
                            <div class="font-bold text-teal-900">ทางเลือก A: ยืม MQL เดือน ส.ค.</div>
                            <div class="text-slate-700 mt-1">• ก.ค. เพิ่มจาก 10 → <strong>12.5 วัน</strong><br>• ส.ค. ลดจาก 10 → <strong>7.5 วัน</strong><br>• AQL ทั้งปียังคงเป็น <strong>60 วัน</strong></div>
                        </div>
                        <div class="p-2.5 rounded-xl bg-indigo-50 border border-indigo-200">
                            <div class="font-bold text-indigo-900">ทางเลือก B: หัก AQL ปี 2570</div>
                            <div class="text-slate-700 mt-1">• ก.ค. เพิ่มจาก 10 → <strong>12.5 วัน</strong><br>• เดือนอื่นยังคง 10 วันปกติ<br>• AQL ทั้งปีลดจาก 60 → <strong>57.5 วัน</strong></div>
                        </div>
                    </div>
                </div>`,
            body: `
                <div class="space-y-3.5 text-sm md:text-base text-slate-700 leading-relaxed">
                    <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                        <div class="font-extrabold text-slate-900">เคสที่ 1: ไปต่างประเทศ 12.5 วันในเดือน ก.ค. (เกิน 10 วันไป 2.5 วัน) ทำอย่างไรได้บ้าง?</div>
                        <p><strong>วิธีที่ 1 (ยืม MQL เดือนอนาคต):</strong> ยืมจากเดือน ส.ค. มา 2.5 วัน โดยต้องเช็กก่อนว่ายอดจองในเดือน ส.ค. มีไม่เกิน 7.5 วัน (ถ้าเกินต้องลบออกก่อน) และยอดรวมทั้งปีต้องไม่เกิน 60 วัน</p>
                        <p><strong>วิธีที่ 2 (หัก AQL ปีปัจจุบัน):</strong> หักเพดานรายปีออก 2.5 วัน (เหลือ 57.5 วัน) แล้วนำมาเติมให้เดือน ก.ค. เป็น 12.5 วัน โดยยอดรวมทั้งปีหลังจองเพิ่มต้องไม่เกิน 57.5 วัน</p>
                    </div>

                    <div class="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-1">
                        <div class="font-extrabold text-rose-900">เคสที่ 2 (กับดักที่ต้องระวัง!): ยืมมาเติม ก.ค. เป็น 12.5 วัน แต่ใช้จริงแค่ 9.5 วัน</div>
                        <p>ส่วนต่างเพดานที่เหลืออีก 3 วันในเดือน ก.ค. <strong>ไม่สามารถโอนกลับไปคืนเดือน ส.ค.–ธ.ค. ได้</strong> (ตามเงื่อนไขที่ 5 ที่ห้ามโอนจากปัจจุบันไปอนาคต) ดังนั้นควรคำนวณวันให้แน่นอนก่อนทำรายการ Convert</p>
                    </div>

                    <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                        <div class="font-extrabold text-slate-900">เคสที่ 3: จองลาไว้แล้วแต่ไม่ได้ลาจริง และลืมกดลบออก</div>
                        <p><strong>ระบบจะนับสะสมอัตโนมัติ!</strong> ทำให้กินเพดานรายเดือน (10 วัน) และรายปี (60 วัน) ไปฟรีๆ หากไม่ได้ลาจริงควรรีบกดลบทันทีเพื่อคืนเพดานให้ตัวเอง</p>
                    </div>

                    <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                        <div class="font-extrabold text-slate-900">เคสที่ 4: อยากจองเผื่อไว้ก่อน 15 วันในเดือน พ.ย. แต่ยังไม่มีกำหนดการชัดเจน</div>
                        <p><strong>ไม่สามารถทำได้</strong> แนะนำให้จองไม่เกินเพดานปกติ (10 วัน/เดือน) เพราะยังไม่มีความจำเป็นเร่งด่วนเพียงพอที่จะขอใช้กรณีพิเศษ</p>
                    </div>

                    <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                        <div class="font-extrabold text-slate-900">เคสที่ 5: เพื่อนไม่ค่อยได้ลา ขอรับโอนเพดาน MQL / AQL จากเพื่อนได้ไหม?</div>
                        <p><strong>ไม่อนุญาตครับ</strong> ห้ามถ่ายโอนเพดานระหว่างบุคคล หากจำเป็นเร่งด่วนให้ใช้การ Convert ของตนเอง หรือเสนอหัวหน้าแผนกพิจารณาเป็นกรณีพิเศษ</p>
                    </div>

                    <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                        <div class="font-extrabold text-slate-900">เคสที่ 6: ปีนี้ใช้ไม่ถึง 60 วัน ขอทบไปปีหน้า หรือขอดึงของปีหน้ามาใช้ก่อนได้ไหม?</div>
                        <p><strong>ไม่ได้ครับ</strong> ตามเงื่อนไขที่ 7 เพดานโควต้ารายปีไม่มีการสะสมหรือดึงข้ามปีปฏิทิน</p>
                    </div>

                    <div class="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1">
                        <div class="font-extrabold text-emerald-950">เคสที่ 7: เจ็บป่วยหรือมีเหตุจำเป็นตามข้อยกเว้น ต้องลาเกินเพดานรายเดือน</div>
                        <p><strong>สามารถปรับเพิ่มเพดานรายเดือนให้ได้</strong> เพื่อบันทึกลงระบบและหักวันลาจริงตามสิทธิที่มี โดยอ้างอิงตาม <em>“เอกสารอัตรากำลังเวร DAY เทค”</em> และลงบันทึกเหตุผลไว้เป็นหลักฐาน</p>
                    </div>

                    <div class="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-1">
                        <div class="font-extrabold text-amber-950">เคสที่ 8: ใช้เพดานครบ 60 วัน/ปีแล้ว แต่ปลายปีมีธุระจำเป็นต้องลาอีก</div>
                        <p>เนื่องจากเพดานรายปี 60 วันคือเพดานสูงสุดที่ห้ามเกิน ทางเลือกที่ทำได้คือ <strong>ลบรายการจองล่วงหน้าอื่นที่ยังไม่ถึงและไม่เร่งด่วนออก</strong> หรือหากลาจริงครบ 60 วันไปแล้ว ทางเดียวที่จะลางานได้คือ <strong>หาผู้ปฏิบัติงานแทน</strong> ตามข้อตกลงของแผนก</p>
                    </div>
                </div>`
        },

        // ==================== บทที่ 10 ====================
        {
            title: 'บทสรุป 5 หัวใจสำคัญ & สถิติย้อนหลัง 3 ปีของแผนก',
            tag: 'สรุปท้ายเล่ม',
            color: 'indigo',
            mockup: `
                <div class="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-4 text-white shadow-sm space-y-2">
                    <div class="text-sm md:text-base font-extrabold text-amber-300">📊 ตัวเลข 10 วัน/เดือน และ 60 วัน/ปี มาจากไหน?</div>
                    <p class="text-sm text-slate-200 leading-relaxed">
                        จากการวิเคราะห์ <strong>สถิติการลาย้อนหลัง 3 ปีของแผนก</strong> พบว่าบุคลากร <strong class="text-emerald-300">ร้อยละ 95</strong> ลางานจริงไม่ถึง 60 วัน/ปี และตลอด 3 ปีมีเพียง <strong class="text-amber-300">1 – 2 ครั้งเท่านั้น</strong> ที่มีการลางานถึง 10 วัน/เดือน (ซึ่งเกิดจากการเจ็บป่วย)
                    </p>
                </div>`,
            body: `
                <div class="space-y-4 text-sm md:text-base text-slate-700 leading-relaxed">
                    <p class="font-extrabold text-slate-900">สรุป 5 ประเด็นสำคัญที่ทุกคนยึดถือร่วมกันได้ง่ายๆ:</p>
                    <ol class="list-decimal list-inside space-y-2.5">
                        <li><strong>เพดานรายปี (AQL) 60 วัน/ปี คือเพดานสูงสุดที่ห้ามเกิน:</strong> รวมทั้งปี (ลาแล้ว + จองล่วงหน้า) ต้องไม่เกิน 60 วัน หากลางานจริงครบ 60 วันแล้ว ทางเดียวที่จะลาเพิ่มได้คือ <strong>หาผู้มาปฏิบัติงานแทน</strong></li>
                        <li><strong>เพดานรายเดือน (MQL) 10 วัน/เดือน ยืดหยุ่นได้เฉพาะกรณีจำเป็น:</strong> สามารถใช้วิธี Convert ให้เกิน 10 วันได้เป็นบางเดือนตามความจำเป็นจริง แต่ท้ายที่สุดยอดรวมทั้งปีจะเกิน 60 วันไม่ได้</li>
                        <li><strong>สิทธิวันลาและ OT เหมือนเดิมทุกประการ:</strong> เมื่อลางานจริงยังคงหักวันบวกสะสมหรือวันลาพักร้อนเหมือนเดิม และเปลี่ยน OT เป็นวันบวกสะสมได้ตามปกติ</li>
                        <li><strong>ลำดับคิวก่อน–หลังเหมือนเดิม:</strong> ผู้ที่จองลางานล่วงหน้าก่อนยังคงได้รับสิทธิพิจารณาเป็นลำดับแรก</li>
                        <li><strong>ออกแบบจากข้อมูลจริงเพื่อความเป็นธรรม:</strong> ตัวเลขเพดานทั้งหมดเพียงพอต่อการใช้งานจริงของบุคลากรส่วนใหญ่ และช่วยลดปัญหาการจองเผื่อเกินความจำเป็นได้อย่างยั่งยืน</li>
                    </ol>
                </div>`
        }
    ];

    const THEME_MAP = {
        indigo: { badge: 'bg-indigo-100 text-indigo-800 border-indigo-200', border: 'border-indigo-200', bg: 'bg-indigo-50/70' },
        blue:   { badge: 'bg-blue-100 text-blue-800 border-blue-200',       border: 'border-blue-200',   bg: 'bg-blue-50/70' },
        emerald:{ badge: 'bg-emerald-100 text-emerald-800 border-emerald-200', border: 'border-emerald-200', bg: 'bg-emerald-50/70' },
        amber:  { badge: 'bg-amber-100 text-amber-900 border-amber-200',    border: 'border-amber-200',  bg: 'bg-amber-50/70' },
        rose:   { badge: 'bg-rose-100 text-rose-800 border-rose-200',       border: 'border-rose-200',   bg: 'bg-rose-50/70' },
        sky:    { badge: 'bg-sky-100 text-sky-800 border-sky-200',          border: 'border-sky-200',    bg: 'bg-sky-50/70' },
        purple: { badge: 'bg-purple-100 text-purple-800 border-purple-200', border: 'border-purple-200', bg: 'bg-purple-50/70' },
        teal:   { badge: 'bg-teal-100 text-teal-800 border-teal-200',       border: 'border-teal-200',   bg: 'bg-teal-50/70' }
    };

    let currentPage = 0;
    let showToc = false;
    let showGlossary = false;
    let touchStartX = 0;
    let touchStartY = 0;
    let eventsBound = false;

    function scrollModalTop() {
        const bodyEl = document.getElementById('howToUseBody');
        if (bodyEl) bodyEl.scrollTop = 0;
    }

    function bindInteractions(container) {
        if (!container || eventsBound) return;
        eventsBound = true;

        container.addEventListener('touchstart', (e) => {
            if (!e.touches || !e.touches[0]) return;
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        }, { passive: true });

        container.addEventListener('touchend', (e) => {
            if (!e.changedTouches || !e.changedTouches[0]) return;
            const dx = e.changedTouches[0].clientX - touchStartX;
            const dy = e.changedTouches[0].clientY - touchStartY;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) {
                if (dx < 0) window.LMS_EBOOK.next();
                else window.LMS_EBOOK.prev();
            }
        }, { passive: true });

        document.addEventListener('keydown', (e) => {
            const modal = document.getElementById('howToUseModal');
            const ebookTab = document.getElementById('howToTabEbook');
            if (!modal || modal.classList.contains('hidden') || !ebookTab || ebookTab.classList.contains('hidden')) return;
            if (e.key === 'ArrowRight') window.LMS_EBOOK.next();
            if (e.key === 'ArrowLeft') window.LMS_EBOOK.prev();
        });
    }

    window.LMS_EBOOK = {
        render() {
            const root = document.getElementById('howToTabEbook');
            if (!root) return;

            const chapters = POLICY_CHAPTERS;
            if (currentPage < 0) currentPage = 0;
            if (currentPage >= chapters.length) currentPage = chapters.length - 1;

            const ch = chapters[currentPage];
            const theme = THEME_MAP[ch.color] || THEME_MAP.indigo;
            const progressPct = Math.round(((currentPage + 1) / chapters.length) * 100);

            const tocHtml = showToc ? `
                <div class="mb-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 fade-in">
                    <div class="text-xs md:text-sm font-extrabold text-slate-800">📑 สารบัญหลักเกณฑ์และแนวทาง (${chapters.length} บท)</div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        ${chapters.map((item, idx) => `
                            <button type="button" onclick="LMS_EBOOK.goTo(${idx})" class="text-left px-3 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition border ${idx === currentPage ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-white text-slate-700 border-slate-200 hover:bg-indigo-50'}">
                                <span class="font-extrabold mr-1">บทที่ ${idx + 1}:</span> ${item.title}
                            </button>
                        `).join('')}
                    </div>
                </div>
            ` : '';

            const glossaryHtml = showGlossary ? `
                <div class="mb-3 p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-2 fade-in text-xs md:text-sm">
                    <div class="font-extrabold text-amber-950">📖 สรุปคำจำกัดความตัวย่อ (Quick Glossary)</div>
                    <ul class="space-y-1 text-slate-700">
                        <li><strong>• MQL (Monthly Quota Limit):</strong> เพดานโควต้ารายเดือน (10 วัน/เดือน)</li>
                        <li><strong>• AQL (Annual Quota Limit):</strong> เพดานโควต้ารายปี (60 วัน/ปีปฏิทิน)</li>
                        <li><strong>• RL (Request Leave):</strong> จำนวนวันจองลางานล่วงหน้า</li>
                        <li><strong>• TL (Take Leave):</strong> จำนวนวันที่ได้ลางานจริงไปแล้ว / กำลังลา</li>
                        <li><strong>• BL (Booked Leave):</strong> ยอดสะสมรวม (<code>BL = RL + TL</code> ไม่นับซ้ำ)</li>
                        <li><strong>• C (Convert):</strong> จำนวนวันโควต้าที่ขอโอน/ยืมมาชดเชยเพดานรายเดือน</li>
                        <li><strong>• M:</strong> จำนวนเดือนที่เหลือในปีปฏิทินนับจากวันบรรจุงาน</li>
                        <li><strong>• D / V:</strong> <strong>D</strong> = วันบวกสะสม (ทบยอดได้) | <strong>V</strong> = วันลาพักร้อน (รอบ 1 พ.ค.–30 เม.ย.)</li>
                    </ul>
                </div>
            ` : '';

            root.innerHTML = `
                <div class="space-y-3.5">
                    <!-- eBook Top Bar -->
                    <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                        <div class="flex items-center gap-2">
                            <span class="px-3 py-1 rounded-full text-xs font-extrabold border bg-indigo-100 text-indigo-800 border-indigo-200">📘 หลักเกณฑ์จองลา & เพดานโควต้า</span>
                            <span class="text-xs md:text-sm font-bold text-slate-500">บทที่ ${currentPage + 1} / ${chapters.length}</span>
                        </div>
                        <div class="flex items-center gap-1.5">
                            <button type="button" onclick="LMS_EBOOK.toggleGlossary()" class="compact-btn px-3 py-1.5 rounded-xl text-xs md:text-sm font-bold border transition ${showGlossary ? 'bg-amber-600 text-white border-amber-600' : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-200'}">
                                📖 ${showGlossary ? 'ซ่อนนิยาม' : 'นิยามตัวย่อ'}
                            </button>
                            <button type="button" onclick="LMS_EBOOK.toggleToc()" class="compact-btn px-3 py-1.5 rounded-xl text-xs md:text-sm font-bold border transition ${showToc ? 'bg-slate-800 text-white border-slate-800' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'}">
                                📑 ${showToc ? 'ซ่อนสารบัญ' : 'สารบัญ'}
                            </button>
                        </div>
                    </div>

                    <!-- Progress Bar -->
                    <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div class="h-full bg-indigo-600 rounded-full transition-all duration-300" style="width: ${progressPct}%"></div>
                    </div>

                    ${tocHtml}
                    ${glossaryHtml}

                    <!-- Book Page Card -->
                    <div class="rounded-2xl border-2 ${theme.border} bg-white shadow-sm overflow-hidden fade-in">
                        <div class="px-4 md:px-5 py-3.5 ${theme.bg} border-b ${theme.border}">
                            <span class="inline-block px-2.5 py-0.5 rounded-md text-xs font-extrabold border ${theme.badge} mb-1.5">บทที่ ${currentPage + 1} • ${ch.tag}</span>
                            <h4 class="font-extrabold text-slate-900 text-base md:text-lg leading-snug">${ch.title}</h4>
                        </div>

                        <!-- Visual Summary / Diagram Stage -->
                        <div class="p-4 bg-slate-100/80 border-b border-slate-200">
                            <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">ภาพรวมและแผนภาพประกอบ</div>
                            ${ch.mockup}
                        </div>

                        <!-- Chapter Content -->
                        <div class="p-4 md:p-5 bg-white">
                            ${ch.body}
                        </div>
                    </div>

                    <!-- Bottom Page Navigation -->
                    <div class="flex items-center justify-between gap-2 pt-1">
                        <button type="button" onclick="LMS_EBOOK.prev()" ${currentPage === 0 ? 'disabled' : ''} class="compact-btn px-4 py-2 rounded-xl text-xs md:text-sm font-bold border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition">
                            ← บทก่อนหน้า
                        </button>
                        <div class="flex items-center gap-1.5 flex-wrap justify-center">
                            ${chapters.map((_, idx) => `
                                <button type="button" onclick="LMS_EBOOK.goTo(${idx})" class="compact-btn w-2.5 h-2.5 rounded-full transition ${idx === currentPage ? 'bg-indigo-600 scale-125' : 'bg-slate-300 hover:bg-slate-400'}" title="บทที่ ${idx + 1}"></button>
                            `).join('')}
                        </div>
                        <button type="button" onclick="LMS_EBOOK.next()" ${currentPage === chapters.length - 1 ? 'disabled' : ''} class="compact-btn px-4 py-2 rounded-xl text-xs md:text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 disabled:cursor-not-allowed transition shadow-sm">
                            บทถัดไป →
                        </button>
                    </div>
                    <p class="text-center text-xs text-slate-400">💡 ปัดซ้าย–ขวาบนมือถือ หรือกดปุ่มลูกศร ← → บนคีย์บอร์ดเพื่อเปลี่ยนหน้าได้</p>
                </div>
            `;
            bindInteractions(root);
        },
        next() {
            if (currentPage < POLICY_CHAPTERS.length - 1) {
                currentPage++;
                showToc = false;
                showGlossary = false;
                this.render();
                scrollModalTop();
            }
        },
        prev() {
            if (currentPage > 0) {
                currentPage--;
                showToc = false;
                showGlossary = false;
                this.render();
                scrollModalTop();
            }
        },
        goTo(idx) {
            currentPage = idx;
            showToc = false;
            showGlossary = false;
            this.render();
            scrollModalTop();
        },
        toggleToc() {
            showToc = !showToc;
            if (showToc) showGlossary = false;
            this.render();
        },
        toggleGlossary() {
            showGlossary = !showGlossary;
            if (showGlossary) showToc = false;
            this.render();
        }
    };
})();