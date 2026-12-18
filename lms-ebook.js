// ============================================================
// LMS eBook: คู่มือหลักเกณฑ์การจองลา เพดานโควต้า และระบบ Advanced LMS v1.6.5 (ฉบับสมบูรณ์ละเอียดสูงสุด 12 บท)
// รูปแบบบทความกึ่งทางการ • อ่านสบายตาไม่ลดฟอนต์ • แสดงเหมือนกันทุกคน
// รองรับ: สารบัญลัด, นิยามตัวย่อ, ปุ่มพลิกหน้า, ปัดซ้าย-ขวา, คีย์บอร์ด ← → และแผนภาพประกอบ
// ============================================================
(function () {
    const POLICY_CHAPTERS = [
        // ==================== บทที่ 1 ====================
        {
            title: 'ทำไมต้องมีหลักเกณฑ์นี้? ที่มา เจตนารมณ์ และภาพรวมการเปลี่ยนผ่าน',
            tag: 'ปฐมบท',
            color: 'indigo',
            mockup: `
                <div class="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-4 text-white shadow-sm space-y-3">
                    <div class="flex items-center justify-between flex-wrap gap-2">
                        <div class="text-sm md:text-base font-extrabold text-amber-300">🎯 หัวใจสำคัญของหลักเกณฑ์และระบบ Advanced LMS</div>
                        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/30 text-indigo-200 border border-indigo-400/40">บรรทัดฐานเดียวกันทั้งแผนก</span>
                    </div>
                    <p class="text-sm text-slate-200 leading-relaxed">
                        <strong class="text-white underline decoration-amber-400">ไม่ได้จัดทำขึ้นเพื่อจำกัดโอกาสการลางานของใคร</strong> แต่สร้างขึ้นเพื่อเป็น <strong>“กติกาและบรรทัดฐานเดียวกัน”</strong> ให้ทุกคนในแผนกรังสีวิทยาวางแผนชีวิตและวันลาได้อย่างเป็นธรรม โปร่งใส และตรวจสอบได้จริง
                    </p>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-bold text-center pt-1">
                        <div class="bg-white/10 rounded-xl py-2.5 px-2 border border-white/10">⚖️ สิทธิเท่าเทียมกัน<div class="text-[10px] font-normal text-slate-300 mt-0.5">กติกาเดียว ทุกคนเสมอภาค</div></div>
                        <div class="bg-white/10 rounded-xl py-2.5 px-2 border border-white/10">🚫 ลดการจองเผื่อเกินจำเป็น<div class="text-[10px] font-normal text-slate-300 mt-0.5">เปิดทางให้คนมีธุระจริง</div></div>
                        <div class="bg-white/10 rounded-xl py-2.5 px-2 border border-white/10">🏥 งานบริการเดินหน้าต่อเนื่อง<div class="text-[10px] font-normal text-slate-300 mt-0.5">อัตรากำลังสมดุลทุกวัน</div></div>
                    </div>
                </div>`,
            body: `
                <div class="space-y-4 text-sm md:text-base text-slate-700 leading-relaxed">
                    <p>ปัจจุบันภาระงานตรวจวินิจฉัยทางรังสีวิทยาและจำนวนอัตรากำลังบุคลากรในแผนกมีการขยายตัวเพิ่มขึ้นอย่างต่อเนื่อง จากแนวทางการจองลาแบบเดิมที่อาศัย <strong>“แฟ้มลางานกระดาษ”</strong> และไม่มีกรอบเพดานควบคุมการจองล่วงหน้า พบว่าเกิดช่องว่างสำคัญ 3 ประการที่ส่งผลกระทบต่อทีมโดยรวม ได้แก่:</p>

                    <div class="bg-rose-50/80 p-4 rounded-2xl border border-rose-200 space-y-2.5">
                        <div class="font-extrabold text-rose-900">📌 ปัญหาที่พบจากแนวทางเดิม (Pain Points)</div>
                        <ul class="list-disc list-inside space-y-2 text-rose-950/90">
                            <li><strong>1. การจองลาล่วงหน้านานเกินความจำเป็น:</strong> มีการลงชื่อจองคิวข้ามปีไว้ล่วงหน้าเป็นระยะเวลานานมาก ทั้งที่ยังไม่มีกำหนดการเดินทางหรือภารกิจที่แน่นอน ส่งผลให้ปฏิทินเต็มเร็วผิดปกติ</li>
                            <li><strong>2. การจองลาต่อเนื่องหลายวันเผื่อสำรองไว้ก่อน:</strong> ลงชื่อจองคิวเหมาช่วงยาวๆ เผื่อเลือกไว้ก่อน ทำให้เพื่อนร่วมงานคนอื่นที่มองหาวันลาจริงเข้าใจว่าคิวเต็มแล้วและไม่สามารถวางแผนได้</li>
                            <li><strong>3. ไม่มีการปรับปรุงหรือยกเลิกรายการเมื่อไม่ได้ใช้สิทธิจริง:</strong> ปล่อยชื่อจองค้างไว้ในแฟ้มจนถึงวันจริงโดยไม่ขีดฆ่าหรือยกเลิกล่วงหน้า ทำให้เสียโอกาสการลาของเพื่อนร่วมงานในวันนั้นไปโดยเปล่าประโยชน์</li>
                        </ul>
                    </div>

                    <div class="bg-indigo-50/70 p-4 rounded-2xl border border-indigo-200 space-y-2">
                        <div class="font-extrabold text-indigo-950">💡 วัตถุประสงค์และเจตนารมณ์ที่แท้จริง</div>
                        <p>ปัญหาข้างต้นมักนำไปสู่ความเข้าใจคลาดเคลื่อนเกี่ยวกับความหมายของ <strong>“การจองลาล่วงหน้า”</strong> กับ <strong>“การลางานจริง”</strong> และอาจสะสมจนเกิดความรู้สึกไม่เป็นธรรมระหว่างบุคคล แผนกจึงจัดทำหลักเกณฑ์นี้ควบคู่กับการนำระบบ <strong>Advanced LMS v1.6.5</strong> เข้ามาใช้งาน โดยมีเป้าหมาย 4 ด้าน:</p>
                        <ol class="list-decimal list-inside space-y-1.5 text-slate-700">
                            <li><strong>สร้างข้อตกลงร่วมกันที่ทุกคนยึดถือได้:</strong> มีตัวเลขและกติกาชัดเจน ไม่คลุมเครือ</li>
                            <li><strong>เปิดโอกาสให้ผู้มีความจำเป็นจริง:</strong> ลดการจองเผื่อโดยไม่จำเป็น เพื่อให้คนที่มีกำหนดการแน่นอนสามารถวางแผนลางานได้อย่างเท่าเทียม</li>
                            <li><strong>เห็นคิวแบบเรียลไทม์และโปร่งใส:</strong> ทุกคนเห็นลำดับคิวในกลุ่มตำแหน่งงานเดียวกัน (นักรังสีการแพทย์ / ผู้ช่วยและธุรการ) และเช็กยอดวันลาคงเหลือของตนเองได้ตลอด 24 ชั่วโมง</li>
                            <li><strong>สร้างสมดุลระหว่างชีวิตส่วนตัวและหน่วยงาน:</strong> บริหารจัดการเวลาชีวิตได้ดีขึ้นควบคู่กับความรับผิดชอบต่อการให้บริการผู้ป่วยร่วมกัน</li>
                        </ol>
                    </div>
                </div>`
        },

        // ==================== บทที่ 2 ====================
        {
            title: '3 เสาหลักของการจองลาล่วงหน้า, กติกาหน้างาน & เวลาตัดรอบ 12:00 น.',
            tag: 'กติกาหลัก',
            color: 'blue',
            mockup: `
                <div class="space-y-2.5">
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
                    </div>
                    <div class="bg-indigo-100/80 border border-indigo-200 rounded-xl px-3 py-2 text-center text-[11px] md:text-xs font-bold text-indigo-900">
                        แถบสถานะใต้ชื่อเดือนบนปฏิทิน: ปี พ.ศ. 2570 สิทธิการลาต่อปีใช้แล้ว <span class="text-rose-600">12</span> / 60 วัน และต่อเดือนใช้แล้ว <span class="text-rose-600">2</span> / 10 วัน
                    </div>
                </div>`,
            body: `
                <div class="space-y-4 text-sm md:text-base text-slate-700 leading-relaxed">
                    <p>ทุกครั้งที่บุคลากรกดจองวันลาบนปฏิทิน ระบบ <strong>Advanced LMS v1.6.5</strong> จะตรวจสอบเงื่อนไข 3 เสาหลักและกติกาหน้างานให้อัตโนมัติทันที ดังนี้:</p>

                    <div class="space-y-3">
                        <div class="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-1">
                            <div class="font-extrabold text-indigo-950">1. ระยะเวลาจองล่วงหน้า: ไม่เกิน 1 ปี (นับแบบเดือนชนเดือน)</div>
                            <p>สามารถลงคิวจองลาล่วงหน้าได้นับจากเดือนปัจจุบันไปอีก <strong>12 เดือนถัดไป</strong> (ในระบบปฏิทิน ผู้ใช้ทั่วไปสามารถกดเลื่อนดูย้อนหลังได้ 1 ปี และเลื่อนดูล่วงหน้าได้ตามกรอบที่ Admin กำหนด พร้อมปุ่ม <strong>“วันนี้”</strong> สำหรับกระโดดกลับมาเดือนปัจจุบันในคลิกเดียว)</p>
                        </div>

                        <div class="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200 space-y-1">
                            <div class="font-extrabold text-teal-950">2. เพดานโควต้ารายเดือน (MQL): สูงสุด 10 วัน / เดือน</div>
                            <p>ทุกคนสามารถจองล่วงหน้าหรือลางานได้รวมกันไม่เกิน <strong>10 วันต่อเดือน</strong> โดยนับรวมทั้งวันที่ได้ลางานไปแล้วก่อนหน้า (อนุมัติแล้ว) และรายการที่จองล่วงหน้าไว้ (รออนุมัติ) ตัวเลขจะอัปเดตสดบนแถบใต้ชื่อเดือนทันทีที่กดบันทึก</p>
                        </div>

                        <div class="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-1">
                            <div class="font-extrabold text-blue-950">3. เพดานโควต้ารายปี (AQL): สูงสุด 60 วัน / ปีปฏิทิน</div>
                            <p>รวมตลอดทั้งปีปฏิทิน (1 มกราคม – 31 ธันวาคม) สามารถจองล่วงหน้าและลางานจริงรวมกันได้ไม่เกิน <strong>60 วันต่อปี</strong></p>
                        </div>
                    </div>

                    <div class="bg-amber-50 p-4 rounded-2xl border-2 border-amber-300 text-amber-950 space-y-2.5">
                        <div class="font-extrabold">⏰ กติกาหน้างานและระบบล็อคเวลา 12:00 น. ในโค้ดจริง v1.6.5</div>
                        <ul class="list-disc list-inside space-y-1.5 text-xs md:text-sm">
                            <li><strong>วันปิดรับจองอัตโนมัติ:</strong> ระบบบล็อกไม่ให้พนักงานทั่วไปกดจองใน <strong>วันอาทิตย์</strong> และ <strong>วันหยุดนักขัตฤกษ์</strong> (ช่องปฏิทินสีชมพู) และห้ามจองซ้ำในวันเดียวกัน (1 คนจองได้สูงสุด 1 รายการต่อวัน รวมไม่เกิน 1 วัน)</li>
                            <li><strong>กติกาวันลาครึ่งวัน (0.5 วัน):</strong>
                                <br><span class="ml-4 inline-block">• <strong>วันจันทร์–ศุกร์:</strong> เลือกได้ 1 วัน (เต็มวัน) หรือ <strong>0.5 (PM)</strong> (ครึ่งวันบ่าย)</span>
                                <br><span class="ml-4 inline-block">• <strong>วันเสาร์:</strong> ระบบล็อคตัวเลือกไว้เฉพาะ <strong>0.5 วัน (ครึ่งวันเช้า)</strong> โดยอัตโนมัติ</span>
                                <br><span class="ml-4 inline-block">• <strong>กรณีต้องการลาเต็มวันแบบหักผสม (0.5 D + 0.5 V):</strong> ให้จอง 1 ประเภทเต็มวันก่อน แล้วแจ้ง Admin ช่วยปรับโควต้าชดเชย</span>
                            </li>
                            <li><strong>ระบบล็อคเวลา 12:00 น. (นาฬิกาเซิร์ฟเวอร์ไทย UTC+7):</strong> ระบบซิงก์เวลาตรงจากเซิร์ฟเวอร์กลาง (สังเกตจุดสีเขียวข้างนาฬิกาด้านบน) และจะ <strong>ล็อคการจอง แก้ไข และลบอัตโนมัติตั้งแต่ 12:00:00 น. ของวันที่ลาเป็นต้นไป</strong> (ปุ่มจะเปลี่ยนเป็น <strong>🔒 ล็อคแล้ว</strong>) การปรับเวลาในมือถือถอยหลังไม่สามารถปลดล็อคได้ หากเลยเที่ยงวันแล้วต้องแจ้ง Admin</li>
                            <li><strong>แนวปฏิบัติเมื่อไม่ประสงค์จะลา:</strong> ควรรีบกดยกเลิกรายการจองล่วงหน้า <strong>ไม่น้อยกว่า 24 ชั่วโมงก่อนถึงวันลา</strong> เพื่อคืนเพดานโควต้าให้ตัวเองและเปิดโอกาสให้เพื่อนร่วมงานวางแผนลางานแทน</li>
                        </ul>
                    </div>
                </div>`
        },

        // ==================== บทที่ 3 ====================
        {
            title: 'ทำความเข้าใจให้ตรงกัน: “เพดานโควต้า” ≠ “สิทธิวันลา” & เกราะกันพักร้อนติดลบ',
            tag: 'เงื่อนไขที่ 1 – 2',
            color: 'amber',
            mockup: `
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs md:text-sm">
                    <div class="bg-white rounded-2xl p-3.5 border-2 border-amber-300 shadow-sm space-y-1.5">
                        <div class="font-extrabold text-amber-900">🚧 เพดานโควต้า (MQL / AQL)</div>
                        <p class="text-slate-600 text-xs leading-relaxed">คือ <strong>“กรอบจำกัดการจอง”</strong> (10 วัน/เดือน, 60 วัน/ปี) แสดงที่แถบใต้ชื่อเดือนบนปฏิทิน <strong>นับทันทีที่กดจอง (รออนุมัติ + อนุมัติแล้ว)</strong></p>
                        <div class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs">✕ ไม่ใช่สิทธิวันลา • ใช้ไม่ครบไม่ทบ</div>
                    </div>
                    <div class="bg-white rounded-2xl p-3.5 border-2 border-emerald-300 shadow-sm space-y-1.5">
                        <div class="font-extrabold text-emerald-900">💳 สิทธิวันลางานจริง (D / V)</div>
                        <p class="text-slate-600 text-xs leading-relaxed">คือ <strong>“การ์ดวันลาด้านบน”</strong> ได้แก่ วันบวกสะสม (D) และวันลาพักร้อน (V) <strong>หักจริงเมื่อ Admin กดอนุมัติแล้วเท่านั้น</strong></p>
                        <div class="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-bold text-xs">✓ แถบหลอดสีส้มเมื่อ ≤ 25% • สีแดงเมื่อ ≤ 0</div>
                    </div>
                </div>`,
            body: `
                <div class="space-y-4 text-sm md:text-base text-slate-700 leading-relaxed">
                    <p>จุดที่หลายคนมักสับสนมากที่สุดคือการนำ <strong>เพดานโควต้า (10 วัน/เดือน, 60 วัน/ปี)</strong> ไปปนกับ <strong>สิทธิวันลาส่วนตัว</strong> จึงขออธิบายเงื่อนไขสำคัญ 2 ข้อ ควบคู่กับจังหวะการหักยอดจริงในหน้าจอระบบ v1.6.5 ดังนี้:</p>

                    <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                        <div class="font-extrabold text-slate-900">🔹 เงื่อนไขที่ 1: เพดานโควต้าคือ “สิทธิในการลงคิว” ไม่ใช่การการันตีวันหยุด</div>
                        <p>ตัวเลข 10 วัน/เดือน (MQL) และ 60 วัน/ปี (AQL) เป็นเพียงข้อกำหนดร่วมกันว่าในหนึ่งช่วงเวลา บุคลากรหนึ่งคนสามารถแสดงความต้องการลางานได้สูงสุดกี่วัน เพื่อไม่ให้จองปิดกั้นโอกาสผู้อื่น <strong>แต่การลงคิวได้ไม่ได้การันตีว่าจะได้ลางานจริงทุกวัน</strong> (ยังต้องพิจารณาอัตรากำลัง ลำดับคิว และตารางเวรประกอบ)</p>
                    </div>

                    <div class="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                        <div class="font-extrabold text-amber-950">🔹 เงื่อนไขที่ 2: เพดานโควต้า ≠ สิทธิวันลา (วันบวกสะสม + พักร้อน)</div>
                        <ul class="list-disc list-inside space-y-1.5">
                            <li><strong>ไม่ได้บังคับให้ใช้ครบ:</strong> ทุกคนเลือกได้ว่าจะจองหรือไม่จอง หากเดือนไหนหรือปีไหนไม่ได้ใช้หรือใช้ไม่ครบ <strong>ไม่สามารถนำส่วนที่เหลือไปบวกเพิ่มเป็นวันบวกสะสมหรือวันลาพักร้อนได้</strong></li>
                            <li><strong>จังหวะการหักยอดแยก 2 ส่วนชัดเจน:</strong>
                                <br><span class="ml-4 inline-block">1) <em>ตอนกดจอง (รออนุมัติ):</em> แถบเพดานเดือน/ปีใต้ปฏิทินจะนับเพิ่มทันที แต่การ์ดวันบวกสะสม/พักร้อนด้านบนยังไม่ถูกหัก</span>
                                <br><span class="ml-4 inline-block">2) <em>ตอน Admin กดอนุมัติแล้ว:</em> การ์ดวันบวกสะสม/พักร้อนด้านบนจึงจะหักยอดลงจริง (และยอดเพดานไม่นับซ้ำ)</span>
                            </li>
                            <li><strong>วันที่มีผล (Effective Date):</strong> เมื่อ Admin เพิ่มสิทธิ์วันบวกสะสมหรือวันลาพักร้อนพร้อมระบุวันที่มีผล หากเป็นวันในอนาคต ยอดจะยังไม่บวกเข้าการ์ดจนกว่าจะถึงวันจริง (ตรวจสอบรายการ <em>[รอมีผล]</em> ได้ในหน้าประวัติโควต้า)</li>
                            <li><strong>กรณียอดวันบวกสะสมติดลบ (ตัวเลขสีแดง):</strong> เกิดจากการจองวันบวกสะสมล่วงหน้าและได้รับอนุมัติเกินยอดที่มีอยู่ (แต่ไม่เกินเพดานเดือน/ปี) สามารถรอรับยอดวันบวกเพิ่มจากการทำ OT มาหักกลบ หรือแจ้ง Admin ช่วยปรับรายการได้</li>
                        </ul>
                    </div>

                    <div class="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 space-y-2">
                        <div class="font-extrabold text-emerald-950">🛡️ เกราะป้องกันวันลาพักร้อนเกินสิทธิ์ 2 ชั้น (v1.6.5)</div>
                        <p><strong>วันลาพักร้อน (V)</strong> คิดเป็นรอบปี <strong>1 พฤษภาคม – 30 เมษายน</strong> ของทุกปี โดยทุกรอบใหม่จะเริ่มต้นที่ <strong>0 วันเสมอ</strong> (ไม่ทบข้ามรอบ) และรอรับสิทธิ์ตามวันที่มีผล หากพนักงานกดจองหรือแก้ไขวันลาพักร้อนเกินสิทธิ์คงเหลือในรอบนั้น ระบบจะทำงาน 2 ชั้น:</p>
                        <ul class="list-disc list-inside space-y-1 text-xs md:text-sm text-emerald-950/90">
                            <li><strong>กรณีวันลาพักร้อนหมดแล้ว (เหลือ 0 วัน):</strong> ระบบจะขึ้นหน้าต่างเตือนและเมื่อกดยืนยันจะ <strong>ปิดตัวเลือกวันลาพักร้อน</strong> พร้อมสลับเป็น <strong>“หักวันบวกสะสม (D)”</strong> ให้แทนโดยอัตโนมัติ</li>
                            <li><strong>กรณีวันลาพักร้อนเหลือ 0.5 วัน แต่กดจอง 1 วัน:</strong> ระบบจะแจ้งเตือนและแนะนำให้เลือกจองเป็น <strong>0.5 วัน (PM)</strong> หรือเก็บไว้ใช้ใน <strong>วันเสาร์</strong> แทน (หรือกดยืนยันเพื่อสลับไปหักวันบวกสะสม 1 วันเต็ม)</li>
                        </ul>
                    </div>
                </div>`
        },

        // ==================== บทที่ 4 ====================
        {
            title: 'วิธีการนับยอดสะสม (BL), ความหมายป้าย 3 สี & สูตรพนักงานใหม่',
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
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[11px] font-bold text-center">
                        <div class="p-2 rounded-xl bg-emerald-600 text-white">🟢 สีเขียว: จองสำเร็จ (ปิดอัตโนมัติ 3.5 วิ)</div>
                        <div class="p-2 rounded-xl bg-amber-400 text-slate-900">🟡 สีเหลือง: เตือนยอดเกิน (ต้องกดปิดเอง)</div>
                        <div class="p-2 rounded-xl bg-rose-600 text-white">🔴 สีแดง: ระงับการจอง (ต้องกดปิดเอง)</div>
                    </div>
                </div>`,
            body: `
                <div class="space-y-4 text-sm md:text-base text-slate-700 leading-relaxed">
                    <div class="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 space-y-2.5">
                        <div class="font-extrabold text-slate-900">📖 คำจำกัดความตัวย่อและสัญลักษณ์ทั้งหมดที่ใช้ในหลักเกณฑ์</div>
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
                                <p class="text-slate-600 mt-0.5">จำนวนวันจองลางานล่วงหน้า (รายการสถานะรออนุมัติ)</p>
                            </div>
                            <div class="p-2.5 rounded-xl bg-white border border-slate-200">
                                <span class="font-extrabold text-emerald-700">TL (Take Leave)</span>
                                <p class="text-slate-600 mt-0.5">จำนวนวันที่ได้ลางานจริงไปแล้ว หรือกำลังลางาน (สถานะอนุมัติแล้ว)</p>
                            </div>
                            <div class="p-2.5 rounded-xl bg-white border border-slate-200 sm:col-span-2">
                                <span class="font-extrabold text-indigo-700">BL (Booked Leave) = RL + TL</span>
                                <p class="text-slate-600 mt-0.5">ยอดสะสมรวมในช่วงเวลานั้น เมื่อรายการจอง RL ได้รับอนุมัติเป็น TL ระบบจะเปลี่ยนสถานะทันที <strong>ไม่มีการนับซ้ำ</strong> และหากกดลบรายการจองออก ยอด BL จะลดลงทันที</p>
                            </div>
                            <div class="p-2.5 rounded-xl bg-white border border-slate-200">
                                <span class="font-extrabold text-purple-700">C (Convert)</span>
                                <p class="text-slate-600 mt-0.5">จำนวนวันโควต้าที่ขอโอนหรือยืมมาชดเชยเพดานรายเดือน (จาก MQL อนาคต หรือหักจาก AQL)</p>
                            </div>
                            <div class="p-2.5 rounded-xl bg-white border border-slate-200">
                                <span class="font-extrabold text-slate-800">M (Months Remaining)</span>
                                <p class="text-slate-600 mt-0.5">จำนวนเดือนที่เหลือในปีปฏิทินนับตั้งแต่วันบรรจุ (ใช้คำนวณเพดานพนักงานใหม่)</p>
                            </div>
                            <div class="p-2.5 rounded-xl bg-blue-50/60 border border-blue-200">
                                <span class="font-extrabold text-blue-900">D- (วันบวกสะสม)</span>
                                <p class="text-slate-600 mt-0.5">ตัวย่อสีน้ำเงินบนปฏิทิน (เช่น <code>D-1</code>, <code>D-0.5 (PM)</code>) ทบยอดต่อเนื่องได้</p>
                            </div>
                            <div class="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-200">
                                <span class="font-extrabold text-emerald-900">V- (วันลาพักร้อน)</span>
                                <p class="text-slate-600 mt-0.5">ตัวย่อสีเขียวบนปฏิทิน (เช่น <code>V-1</code>) คิดรอบ <strong>1 พ.ค. – 30 เม.ย.</strong></p>
                            </div>
                        </div>
                    </div>

                    <div class="space-y-3">
                        <div class="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200 space-y-1.5">
                            <div class="font-extrabold text-teal-950">🔹 เงื่อนไขที่ 3 & 4: การคุมเพดานและระบบสัญญาณไฟ 3 สี (Toast Feedback)</div>
                            <p>• <strong>เงื่อนไขที่ 3 (รายเดือน):</strong> <code>BL(m) ≤ 10 วัน/เดือน</code> และ <strong>เงื่อนไขที่ 4 (รายปี):</strong> <code>∑BL(m1..m12) ≤ 60 วัน/ปี</code></p>
                            <p>• <strong>🟢 ป้ายสีเขียว (สำเร็จสมบูรณ์):</strong> ไม่เกินเพดานเดือน/ปี และยอดวันลาคงเหลือเพียงพอ ป้ายจะปิดอัตโนมัติใน 3.5 วินาที</p>
                            <p>• <strong>🟡 ป้ายสีเหลือง (สำเร็จพร้อมแจ้งเตือน):</strong> ไม่เกินเพดานเดือน/ปี แต่เกินยอดวันบวกสะสมรวมพักร้อนคงเหลือ หรือระบบแจ้งเตือนสลับประเภทวันลา <strong>ป้ายจะค้างจนกว่าผู้ใช้จะกดปุ่ม “รับทราบ / ปิด”</strong></p>
                            <p>• <strong>🔴 ป้ายสีแดง (ระงับการทำรายการ):</strong> เกินเพดานเดือน/ปี, จองซ้ำวันเดิม, ตรงวันอาทิตย์/วันหยุด หรือเลยเวลา 12:00 น. <strong>ป้ายจะค้างจนกว่าจะกดปิดเอง</strong></p>
                        </div>
                    </div>

                    <div class="bg-indigo-50/80 p-4 rounded-2xl border border-indigo-200 space-y-1.5">
                        <div class="font-extrabold text-indigo-950">🆕 สูตรคำนวณเพดานรายปีสำหรับพนักงานบรรจุใหม่</div>
                        <p>นับตั้งแต่วันที่บรรจุ โดยคำนวณตามสัดส่วนจำนวนเดือนที่เหลือในปีนั้น (<strong>M เดือน</strong>) ด้วยวิธีเทียบบัญญัติไตรยางศ์:</p>
                        <div class="bg-white p-2.5 rounded-xl border border-indigo-200 text-center font-extrabold text-indigo-900">
                            เพดานรายปี = (จำนวนเดือนที่เหลือ M × 60) ÷ 12
                        </div>
                        <p class="text-xs text-slate-600">ตัวอย่าง: บรรจุวันที่ 1 กรกฎาคม (เหลือ 6 เดือนในปีนั้น) → (6 × 60) ÷ 12 = ได้รับเพดานรายปี <strong>30 วัน</strong> (ส่วนเพดานรายเดือนยังคงเป็น 10 วัน/เดือนตามปกติ)</p>
                    </div>
                </div>`
        },

        // ==================== บทที่ 5 ====================
        {
            title: 'ความยืดหยุ่นกรณีจำเป็น: ระบบชดเชยเพดาน (Convert) เงื่อนไขที่ 5 – 7',
            tag: 'เงื่อนไขที่ 5 – 7',
            color: 'purple',
            mockup: `
                <div class="space-y-2.5 text-xs">
                    <div class="bg-white rounded-2xl p-3 border-2 border-emerald-200 shadow-sm">
                        <div class="font-extrabold text-emerald-900 mb-2">วิธีที่ 1 (เงื่อนไขที่ 5): ยืม MQL เดือนอนาคต → เติมเดือนเป้าหมาย</div>
                        <div class="grid grid-cols-3 gap-1.5 text-center font-bold">
                            <div class="p-2 rounded-xl bg-slate-100 text-slate-400 border border-slate-200">เดือนอดีต / ปัจจุบัน<br><span class="text-rose-600 text-[11px]">✕ ห้ามดึงไปอนาคต</span></div>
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
                            <p class="text-rose-800 mt-0.5">ห้ามโอน AQL ข้ามปี และระบบปิดการโอนเพดานข้ามบุคคล ✕</p>
                        </div>
                    </div>
                </div>`,
            body: `
                <div class="space-y-4 text-sm md:text-base text-slate-700 leading-relaxed">
                    <p>หากมีเหตุจำเป็นเร่งด่วนหรือแผนการเดินทางที่แน่นอน ทำให้ต้องลาในเดือนใดเดือนหนึ่งเกิน 10 วัน สามารถแจ้ง Admin เพื่อดำเนินการผ่านเมนู <strong>🔄 ชดเชยเพดานโควต้า (Convert)</strong> ของตนเองได้ 2 วิธี ภายใต้เงื่อนไขที่ 5, 6 และ 7 ดังนี้:</p>

                    <div class="space-y-3">
                        <div class="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1.5">
                            <div class="font-extrabold text-emerald-950">🔹 เงื่อนไขที่ 5: ยืมเพดานรายเดือน (MQL) จากเดือนอนาคต</div>
                            <p>• ดึงเพดานจาก <strong>เดือนอนาคตในปีปฏิทินเดียวกัน</strong> มาเพิ่มให้เดือนปัจจุบันหรือเดือนที่ต้องการได้ (ระบุเป็นทวีคูณของ 0.5 วัน และสูงสุดไม่เกิน 31 วันต่อครั้ง)</p>
                            <p>• <strong>ห้ามย้อนทิศ:</strong> ไม่สามารถนำเพดานของเดือนอดีต หรือเดือนปัจจุบัน ไปเพิ่มให้เดือนอนาคตได้</p>
                            <p>• <strong>ลิมิตที่ยืมได้สูงสุด (C):</strong> เท่ากับ <code>MQL เดือนอนาคต - BL เดือนอนาคต</code> (ห้ามติดลบ และหลังยืมแล้วเดือนอนาคตต้องมีเพดานเหลือไม่น้อยกว่ายอดที่จองไว้)</p>
                            <p class="text-rose-700 font-bold">⚠️ กฎเหล็ก: หากยืมมาเพิ่มแล้วแต่ถึงเวลาจริงใช้ไม่หมด จะไม่สามารถโอนส่วนที่เหลือกลับไปคืนเดือนอื่นในอนาคตได้</p>
                        </div>

                        <div class="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-1.5">
                            <div class="font-extrabold text-indigo-950">🔹 เงื่อนไขที่ 6: หักเพดานรายปี (AQL) มาเพิ่มเพดานรายเดือน (MQL)</div>
                            <p>• ลดเพดานรายปีของตนเองลง (เช่น หักออก 2.5 วัน จาก 60 เหลือ 57.5 วัน) เพื่อนำไปเพิ่มให้เดือนที่ต้องการ (จาก 10 เป็น 12.5 วัน)</p>
                            <p>• ทำได้เฉพาะเมื่อยอดจองรวมทั้งปียังน้อยกว่าเพดานรายปี และหลังหักแล้ว <strong>ยอดจองรวมทั้งปีต้องไม่เกินเพดานรายปีใหม่ (AQL - C)</strong></p>
                            <p>• <strong>ทิศทางเดียวเท่านั้น:</strong> นำเพดานรายเดือนไปเพิ่มเพดานรายปีไม่ได้</p>
                        </div>

                        <div class="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-1">
                            <div class="font-extrabold text-rose-950">🔹 เงื่อนไขที่ 7: ข้อห้ามข้ามปีและข้ามบุคคล</div>
                            <p>ไม่อนุญาตให้ดึงเพดานรายปีของปีถัดไปหรือปีก่อนหน้ามาใช้ทบสะสม และระบบ v1.6.5 <strong>ปิดสวิตช์การโอนเพดาน MQL / AQL ระหว่างบุคคลเป็นค่าเริ่มต้น (OFF)</strong> เพื่อความเป็นธรรมของทุกคน</p>
                        </div>

                        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                            <div class="font-extrabold text-slate-900">⚙️ กลไกความถูกต้องในโค้ดจริง v1.6.5 (Atomic Batch)</div>
                            <p>หน้าต่าง Convert ของระบบจะคำนวณ <strong>Live Preview</strong> ตรวจสอบเงื่อนไขทุกข้อก่อนกดยืนยัน และเมื่อบันทึก ระบบจะสร้างเอกสาร 2 ใบพร้อมกันในคำสั่งเดียวคือ <strong>[หักต้นทาง]</strong> และ <strong>[เพิ่มปลายทาง]</strong> แบบ Atomic Batch ทำให้ไม่มีทางเกิดเหตุการณ์หักยอดแล้วปลายทางไม่ได้รับ พร้อมล็อคไม่ให้แก้ไขรายบรรทัดเพื่อความโปร่งใสในการตรวจสอบย้อนหลัง</p>
                        </div>
                    </div>
                </div>`
        },

        // ==================== บทที่ 6 ====================
        {
            title: 'ลำดับคิว อัตรากำลัง ตารางเวร, ตาราง Assignment & ข้อยกเว้นพิเศษ',
            tag: 'การบริหารงาน',
            color: 'sky',
            mockup: `
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    <div class="bg-white rounded-2xl p-3 border border-sky-200 shadow-sm">
                        <div class="font-extrabold text-sky-900 mb-1">🥇 1. ลำดับคิวก่อน–หลัง</div>
                        <p class="text-slate-600">เรียงตามเวลาเซิร์ฟเวอร์ละเอียดระดับวินาที การกด <strong>✏️ แก้ไข</strong> ไม่ทำให้คิวหลุด</p>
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
                        <div class="font-extrabold text-slate-900">1. หลักการให้สิทธิการลางานและลำดับคิวในระบบ v1.6.5</div>
                        <ul class="list-disc list-inside space-y-1.5">
                            <li><strong>มาก่อนได้ก่อน (First-Come, First-Served):</strong> ระบบเรียงคิว 1, 2, 3 แยกตามกลุ่มตำแหน่งงานโดยอ้างอิงเวลาเซิร์ฟเวอร์ การกดปุ่ม <strong>✏️ แก้ไข</strong> (เปลี่ยนเป็นครึ่งวัน หรือสลับประเภท D/V) จะ <strong>ไม่ทำให้คิวหลุด</strong> เพราะระบบรักษาเวลาจองเดิมไว้ แต่หากกด <strong>🗑️ ลบแล้วจองใหม่</strong> คิวจะไปต่อท้ายสุดทันที</li>
                            <li><strong>การเน้นวันลาของตนเองบนปฏิทิน:</strong> วันลาที่กำลังจะมาถึงของเจ้าตัวจะแสดงดาว ⭐ พร้อม <strong>เอฟเฟกต์กรอบสีทองเรืองแสง</strong> ให้มองเห็นได้ชัดเจนทันที</li>
                            <li><strong>การอนุมัติตามวันจริง & หมายเหตุส่วนตัว:</strong> ระบบล็อคไม่ให้ Admin กดอนุมัติวันลาล่วงหน้าก่อนถึงวันจริง และหาก Admin บันทึกเหตุผลไว้ในใบลาจะแสดงด้วยไอคอน 📝 ซึ่ง <strong>มองเห็นได้เฉพาะ Admin และเจ้าของใบลาเท่านั้น</strong></li>
                        </ul>
                    </div>

                    <div class="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-1.5">
                        <div class="font-extrabold text-amber-950">2. ความสัมพันธ์ระหว่าง “การจองลา” กับ “ตารางปฏิบัติงาน”</div>
                        <p>จำนวนผู้ลาได้ในแต่ละวันจะคำนึงถึงอัตรากำลังเป็นสำคัญ การจองลาล่วงหน้าเป็นเพียงการแสดงความประสงค์และจัดลำดับสิทธิ <strong>ไม่ได้มีผลปรับเปลี่ยนตารางเวรหรือยกเว้นการปฏิบัติงานโดยอัตโนมัติ</strong> ดังนั้น หากตารางปฏิบัติงานออกประกาศแล้วพบว่าผู้ที่จองลายังคงมีชื่ออยู่ในตารางเวร และยังประสงค์จะลา <strong>ผู้จองจะต้องเป็นผู้รับผิดชอบในการแลกเปลี่ยนหรือหาผู้ปฏิบัติงานแทน</strong> ตามข้อตกลงของแผนก</p>
                    </div>

                    <div class="p-4 rounded-2xl bg-sky-50/80 border border-sky-200 space-y-1.5">
                        <div class="font-extrabold text-sky-950">3. กระดานตาราง Assignment ประจำวัน (5 กลุ่ม 13 จุดงาน)</div>
                        <p>เมื่อเข้าสู่ระบบ หน้าต่างตาราง Assignment ของวันนี้จะเด้งขึ้นมาใน <strong>โหมดดูอย่างเดียว</strong> เพื่อแจ้งจุดปฏิบัติงานทั้ง 5 กลุ่ม (CT/MRI/MG, SP/C-arm/Portable, Premium/BMD, ธุรการ/Ultrasound และกลุ่ม OFF/ลา/หมายเหตุ) สามารถกดปุ่ม <strong>Assign</strong> เพื่อดู/แก้ไขได้ในช่วง <strong>ย้อนหลัง 7 วัน ถึงล่วงหน้า 7 วัน</strong> (ล็อค 12:00 น. เช่นเดียวกับวันลา, ข้อมูลเก่าเกิน 7 วันลบอัตโนมัติ และ <strong>ไม่มีผลต่อยอดโควต้าวันลา</strong>)</p>
                    </div>

                    <div class="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-1.5">
                        <div class="font-extrabold text-indigo-950">4. การพิจารณากรณีพิเศษ (ข้อยกเว้น)</div>
                        <p>หากมีเหตุจำเป็นเร่งด่วนหรือเหตุสุดวิสัยที่ไม่สามารถอยู่ภายใต้กรอบเพดานรายเดือนปกติได้ สามารถนำเสนอให้ <strong>หัวหน้าแผนกพิจารณาเป็นรายกรณี</strong> อ้างอิงแนวทางเดียวกับ <strong>“เอกสารอัตรากำลังเวร DAY เทคที่ออกประกาศ”</strong> พร้อมลงบันทึกเหตุผล (Memo) ไว้ในระบบเป็นหลักฐาน</p>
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
                        <div class="font-extrabold text-slate-900">📅 ลำดับการบังคับใช้หลักเกณฑ์และช่วงเปลี่ยนผ่าน</div>
                        <ul class="list-disc list-inside space-y-2">
                            <li><strong>2 ธันวาคม 2569 เป็นต้นไป:</strong> เริ่มใช้กติกาจองล่วงหน้าไม่เกิน 1 ปี (เดือนชนเดือน) รายการที่จองไว้ก่อนวันเริ่มใช้ให้คงไว้ได้แต่ <strong>ห้ามแก้ไขเปลี่ยนแปลงไปในแนวโน้มที่เป็นการเพิ่มขึ้น</strong> และควรคัดเลือกลบรายการที่ไม่จำเป็นออก</li>
                            <li><strong>1 มกราคม 2570 เป็นต้นไป:</strong> เริ่มนับเพดานโควต้ารายเดือน (10 วัน) และรายปี (60 วัน) ทุกรายการที่มีผลในปี 2570 รวมถึงผู้ที่ได้ลางานจริงตั้งแต่ 1 ม.ค. 2570 (ก่อนเริ่มใช้ระบบออนไลน์จริง) จะถูกผูกเข้ากับการนับสะสมเพดานทันที</li>
                            <li><strong>ช่วงเปลี่ยนผ่านคู่ขนาน (Parallel Rollout):</strong> ระหว่างนี้จนกว่าผู้ช่วยจะเกษียณอายุงาน (ไม่เกิน 3–4 เดือน) ยังคงอ้างอิงแฟ้มลางานควบคู่ไปก่อน ขอความร่วมมือทุกคนทดลองเข้าใช้งานระบบออนไลน์เสมือนจริงเพื่อทดสอบ วิเคราะห์ และปรับปรุงให้พร้อม ก่อนเริ่มใช้งานจริงเต็มรูปแบบคาดว่า <strong>1 พฤษภาคม 2570</strong></li>
                        </ul>
                    </div>

                    <div class="bg-rose-50 p-4 rounded-2xl border-2 border-rose-300 text-rose-950 space-y-2">
                        <div class="font-extrabold">🚨 คำแนะนำสำคัญเพื่อรักษาผลประโยชน์ของท่าน (ก่อน 1 ม.ค. 2570)</div>
                        <p>ขอให้ท่านเข้าไปคัดเลือกรายการจองลาล่วงหน้าเดิมให้เหลือเฉพาะวันที่มีความจำเป็นเร่งด่วนหรือกำหนดการที่แน่นอนก่อนเริ่มนับเพดาน</p>
                        <p><strong>ผลกระทบหากไม่ดำเนินการ:</strong> ระบบจะจัดเรียงรายการเดิมของท่านตามลำดับเวลาที่จอง (เรียงจากบนลงล่าง และซ้ายไปขวา อ้างอิงหลักฐานเดิม) และ <strong>ตัดรายการส่วนที่เกินเพดานรายเดือนหรือรายปีออกทันที</strong> โดยถือว่าท่านไม่ได้ทำรายการจองในส่วนที่ถูกตัดออกนั้น และไม่อยู่ในความรับผิดชอบของระบบเพื่อรักษาความเป็นธรรมต่อเพื่อนร่วมงาน</p>
                    </div>
                </div>`
        },

        // ==================== บทที่ 8 ====================
        {
            title: 'ตารางจำลองการนับโควต้า, การรีเซ็ตครบรอบ & ประวัติ Statement รายเดือน',
            tag: 'ตัวอย่างและรอบข้อมูล',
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
                    <p>จากตารางจำลองด้านบน (สมมติวันนี้คือ <strong>1 พฤษภาคม 2570</strong>) จะเห็นการทำงานของเพดานทั้ง 2 ชั้นอย่างชัดเจน เมื่อขึ้นเดือนใหม่ MQL จะรีเซ็ตเป็น <strong>10 วัน/เดือน</strong> และเมื่อขึ้นปีปฏิทินใหม่ (1 ม.ค.) AQL จะรีเซ็ตเป็น <strong>60 วัน/ปี</strong> ทันที (เช่น หากปี 2570 ใช้ไป 59/60 วัน แล้วกดจองล่วงหน้าสำหรับเดือน ม.ค. 2571 จำนวน 10 วัน ระบบจะนับเป็น 10/60 ของปี 2571 แยกกันชัดเจน)</p>

                    <div class="bg-emerald-50/80 p-4 rounded-2xl border border-emerald-200 space-y-2">
                        <div class="font-extrabold text-emerald-950">📊 การตรวจสอบประวัติและการตัดรอบข้อมูลอัตโนมัติใน v1.6.5</div>
                        <ul class="list-disc list-inside space-y-1.5 text-xs md:text-sm text-slate-700">
                            <li><strong>แท็บ “รายการจองลาของฉัน”:</strong> เลือกดูเป็นรายเดือนได้ในช่วง <strong>ย้อนหลัง 3 เดือน ถึงล่วงหน้า 1 ปี</strong> แบ่งหน้าครั้งละ 20 รายการ พร้อมปุ่มแก้ไข/ลบสำหรับรายการที่ยังรออนุมัติและยังไม่เลย 12:00 น.</li>
                            <li><strong>แท็บ “ประวัติความเคลื่อนไหวโควต้า” (แตะการ์ด 4 ใบ):</strong>
                                <br><span class="ml-4 inline-block">• <strong>🔵 วันบวกสะสม:</strong> แสดงแบบ <strong>Statement รายเดือน</strong> (ยอดยกมาต้นเดือน / รับเพิ่ม / หักใช้ / คงเหลือสิ้นเดือน)</span>
                                <br><span class="ml-4 inline-block">• <strong>🟢 วันลาพักร้อน:</strong> แสดงแยกตามรอบ 1 พ.ค. – 30 เม.ย.</span>
                                <br><span class="ml-4 inline-block">• <strong>🟠 โควต้าต่อเดือน / 🟣 โควต้าต่อปี:</strong> แสดงประวัติการ Convert และการใช้สิทธิ์จองลา</span>
                            </li>
                            <li><strong>รอบเคลียร์ประวัติอัตโนมัติ (Cloud Housekeeping):</strong> ประวัติเพดานรายเดือนเก็บย้อนหลัง <strong>3 เดือน</strong>, ประวัติเพดานรายปีตัดรอบเคลียร์ปีเก่าทุกวันที่ <strong>16 มกราคม</strong>, ข้อความแชทกลุ่มเก็บย้อนหลัง <strong>15 วัน</strong>, System Logs เก็บย้อนหลัง <strong>30 วัน</strong> และใบลาเก่าเกิน <strong>3 ปี</strong> จะถูก Auto-Archive รวบยอดเก็บเข้าโควต้าตั้งต้นแล้วลบใบลาเก่าออกอัตโนมัติ</li>
                        </ul>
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
                        <p><strong>ระบบจะนับสะสมอัตโนมัติ!</strong> ทำให้กินเพดานรายเดือน (10 วัน) และรายปี (60 วัน) ไปฟรีๆ หากไม่ได้ลาจริงควรรีบกดลบทันที (ก่อน 12:00 น. ของวันลา) เพื่อคืนเพดานให้ตัวเอง</p>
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
            tag: 'สรุปหลักเกณฑ์',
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
        },

        // ==================== บทที่ 11 ====================
        {
            title: 'ความปลอดภัยระดับอุปกรณ์, ประสิทธิภาพ & แผนสำรองฉุกเฉิน (v1.6.5)',
            tag: 'ความมั่นใจในระบบ',
            color: 'teal',
            mockup: `
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    <div class="bg-white rounded-2xl p-3 border-2 border-indigo-200 shadow-sm">
                        <div class="font-extrabold text-indigo-900 mb-1">🛡️ ความปลอดภัย 4 ชั้น</div>
                        <p class="text-slate-600">Trusted Device + แป้นพิมพ์สุ่ม 4 หลัก + ล็อคผิด 5 ครั้ง 3 นาที & ตัดเซสชัน 10 นาที</p>
                    </div>
                    <div class="bg-white rounded-2xl p-3 border-2 border-amber-200 shadow-sm">
                        <div class="font-extrabold text-amber-900 mb-1">☁️ Dual-Cloud Failover</div>
                        <p class="text-slate-600">ระบบหลักขัดข้องสลับใช้ Cloud สำรองอัตโนมัติ ตรวจเช็กและซิงก์คืนทุก 20 วินาที</p>
                    </div>
                    <div class="bg-white rounded-2xl p-3 border-2 border-emerald-200 shadow-sm">
                        <div class="font-extrabold text-emerald-900 mb-1">🖨️ Offline & Back to Basic</div>
                        <p class="text-slate-600">ล็อกอินดูข้อมูลแคชในเครื่องได้แม้เน็ตหลุด + พิมพ์ตาราง Matrix A4 ลงแฟ้มฉุกเฉิน</p>
                    </div>
                </div>`,
            body: `
                <div class="space-y-4 text-sm md:text-base text-slate-700 leading-relaxed">
                    <p>นอกเหนือจากกติกาโควต้าที่เป็นธรรม ระบบ <strong>Advanced LMS v1.6.5</strong> ยังถูกออกแบบตามมาตรฐานความปลอดภัยและความพร้อมใช้งานสูง (High-Availability) เพื่อปกป้องบัญชีและข้อมูลของแผนกครบทุกสถานการณ์:</p>

                    <div class="space-y-3">
                        <div class="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-1.5">
                            <div class="font-extrabold text-indigo-950">1. ระบบความปลอดภัยบัญชีและอุปกรณ์ (4 ชั้น)</div>
                            <p>• <strong>Trusted Device (PWA):</strong> เมื่อติดตั้งเป็นแอปบนหน้าจอโฮม (iPhone / Android / Windows) จะยืนยันรหัสสุ่ม 4 หลัก <strong>เพียงครั้งเดียวจบ</strong> แต่หากกดเข้าผ่านลิงก์ใน LINE หรือเบราว์เซอร์ทั่วไป ระบบจะเข้าสู่โหมดชั่วคราว บังคับยืนยันรหัสบน <strong>แป้นพิมพ์สุ่มสลับตำแหน่งทุกครั้งที่ปลายนิ้วแตะ</strong> และส่งแจ้งเตือนไปที่ Admin ทันที</p>
                            <p>• <strong>ป้องกันการเดารหัสและเปิดจอทิ้งไว้:</strong> กรอกรหัสผ่านผิดครบ <strong>5 ครั้ง</strong> ระบบระงับการเข้าสู่ระบบ <strong>3 นาที</strong> พร้อมแจ้งเตือน Admin และหากไม่มีการใช้งานเกิน <strong>10 นาที</strong> ระบบจะออกจากระบบอัตโนมัติ (Idle Timeout)</p>
                        </div>

                        <div class="p-3.5 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-1.5">
                            <div class="font-extrabold text-sky-950">2. ความเร็วและประหยัดคลาวด์ด้วย Delta Sync</div>
                            <p>ระบบเก็บแคชข้อมูลไว้ในเครื่อง (IndexedDB) แล้วซิงก์เฉพาะรายการที่มีการแก้ไขใหม่เท่านั้น ช่วยลดปริมาณการอ่าน Cloud ลงถึง <strong>90–95%</strong> เปิดหน้าจอได้เร็วทันตาเห็น และหากอินเทอร์เน็ตหลุด พนักงานที่เคยล็อกอินบนเครื่องนั้นยังสามารถล็อกอินเข้าดูข้อมูลล่าสุดแบบออฟไลน์ได้</p>
                        </div>

                        <div class="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-1.5">
                            <div class="font-extrabold text-amber-950">3. สถาปัตยกรรมคลาวด์คู่ (Dual-Cloud Auto-Failover & Auto-Resync)</div>
                            <p>หาก Cloud หลัก (Firebase) ขัดข้อง ระบบจะสลับไปเขียนและอ่านข้อมูลบน Cloud สำรอง (Google Server) ให้อัตโนมัติพร้อมป้ายแจ้งเตือนสีเหลือง ทำให้จองลาและอนุมัติต่อได้ไม่สะดุด จากนั้นระบบจะตรวจสอบทุก 20 วินาที และซิงก์ข้อมูลช่วงฉุกเฉินกลับคืนเข้าสู่ระบบหลักอย่างแม่นยำด้วยสายโซ่รหัสลับ <strong>SHA-256 Hash Chain</strong> ทันทีที่ระบบหลักฟื้นตัว</p>
                        </div>

                        <div class="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1.5">
                            <div class="font-extrabold text-emerald-950">4. แผนสำรอง Back to Basic (กรณีเน็ตล่มทั้งโรงพยาบาล)</div>
                            <p>Admin สามารถกดปุ่ม <strong>🖨️ พิมพ์</strong> ในหน้าสถิติและรายงาน เพื่อสร้าง <strong>แบบฟอร์มตารางบันทึกการลาประจำเดือน (A4 แนวนอน 12 วัน/หน้า)</strong> ที่ดึงข้อมูลตรงจากแคชในเครื่องได้ 100% แม้ไร้สัญญาณอินเทอร์เน็ต แสดงชื่อพร้อมลำดับคิว ระบายสีวันอาทิตย์/วันหยุด และเว้นแถวว่าง 3 แถวสำหรับหยิบปากกาเขียนต่อคิวได้ทันที</p>
                        </div>
                    </div>
                </div>`
        },

        // ==================== บทที่ 12 ====================
        {
            title: 'ประวัติการพัฒนาและวิวัฒนาการระบบ (v1.0 – v1.6.5)',
            tag: 'History & Chronicle',
            color: 'purple',
            mockup: `
                <div class="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-4 text-white shadow-sm space-y-2">
                    <div class="flex items-center justify-between flex-wrap gap-2">
                        <span class="text-sm md:text-base font-extrabold text-amber-300">🚀 เส้นทางวิวัฒนาการ Advanced LMS</span>
                        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">v1.0 → v1.6.5</span>
                    </div>
                    <p class="text-xs md:text-sm text-slate-300 leading-relaxed">
                        พัฒนาขึ้นจากปัญหาหน้างานจริงของแผนกรังสีวิทยา จาก “แฟ้มลางานกระดาษ” สู่โครงสร้างพื้นฐานดิจิทัลที่มีความพร้อมใช้งานสูง (High-Availability)
                    </p>
                </div>`,
            body: `
                <div class="space-y-3 text-xs md:text-sm text-slate-700 leading-relaxed">
                    <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                        <div class="font-extrabold text-indigo-900">บทที่ 1 (v1.0) • ปฐมบทแห่งการเปลี่ยนผ่านสู่โลกเรียลไทม์</div>
                        <p class="mt-1">ย้ายแฟ้มกระดาษขึ้นสู่ระบบ Cloud Real-time แบบไฟล์เดียวจบ แบ่งกระเป๋าวันลา 2 มิติ (D- วันบวกสะสม / V- พักร้อน), แยกขอบเขตการมองเห็นคิวตามกลุ่มตำแหน่งงาน, ระบบแจ้งเตือนสัญญาณไฟ 3 สี และแผงควบคุม Admin 6 มิติ</p>
                    </div>

                    <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                        <div class="font-extrabold text-indigo-900">บทที่ 2 (v1.1) • สร้างรากฐานความเชื่อมั่นและมาตรฐานไทย</div>
                        <p class="mt-1">เข้ารหัสรหัสผ่านทางเดียว SHA-256 + Salt, ระบบล็อคการเข้าสู่ระบบเมื่อกรอกผิด 5 ครั้ง (3 นาที), เปิดลงทะเบียนด้วยตนเองแบบรออนุมัติ (Pending Activation), ปรับวันที่ทั้งระบบเป็นปี พ.ศ., ประกาศแบบ Rich Text Editor, กล่องข้อความถึง Admin และระบบแม่บ้านหลังบ้านอัตโนมัติ</p>
                    </div>

                    <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                        <div class="font-extrabold text-indigo-900">บทที่ 3 (v1.2) • ธรรมาภิบาลข้อมูลและความปลอดภัยระดับองค์กร</div>
                        <p class="mt-1">ย้ายการยืนยันตัวตนสู่ Firebase Authentication, เพิ่มรหัส Admin ชั้นที่ 2 (6 หลัก สูงสุด 2 ท่าน), นาฬิกาเซิร์ฟเวอร์ไทย (UTC+7) พร้อมล็อคเวลา 12:00 น., รอบวันลาพักร้อน 1 พ.ค.–30 เม.ย., เพดานโควต้ารายเดือน, บล็อกวันอาทิตย์และวันหยุด, แชทกลุ่มสไตล์ LINE, หน้าประวัติการลาของฉัน และระบบวิเคราะห์สถิติ Median/P80</p>
                    </div>

                    <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                        <div class="font-extrabold text-indigo-900">บทที่ 4 (v1.3 – v1.4) • พื้นที่ทำงานประจำวันและเพื่อนคู่คิด</div>
                        <p class="mt-1">รองรับการติดตั้งเป็นแอปมือถือ (PWA), ระบบจดจำอุปกรณ์ (Trusted Device) & แป้นพิมพ์สุ่ม 4 หลักสลับตำแหน่งทุกครั้งที่กด, ตัดเซสชันอัตโนมัติ, กระดานตาราง Assignment 5 กลุ่ม, ล็อควันเสาร์ 0.5 วัน / วันธรรมดา 0.5 (PM), หมายเหตุส่วนตัวจาก Admin และเปิดตัวผู้ช่วยอัจฉริยะ <strong>“น้อง Xray”</strong> พร้อมโหมดดูแลน้องและพื้นที่พักใจ</p>
                    </div>

                    <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                        <div class="font-extrabold text-indigo-900">บทที่ 5 (v1.5 – v1.5.3) • ปรับสรีระเพื่อสมาร์ทโฟนและเอกสารยุคใหม่</div>
                        <p class="mt-1">เพิ่มแถบนำทางด้านล่าง 6 ปุ่มสำหรับมือถือ (Mobile Bottom Nav) ซิงก์แจ้งเตือนอัตโนมัติ, แก้ปัญหา iOS Auto-Zoom, รองรับแนบลิงก์เอกสาร PDF / Google Drive ในประกาศ, เพิ่มสถานะ OFF ในตาราง Assignment เป็น 13 จุด และอัปเกรดสมองน้อง Xray</p>
                    </div>

                    <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                        <div class="font-extrabold text-indigo-900">บทที่ 6 (v1.6.1 – v1.6.3) • ธรรมาภิบาลขั้นสุดและปฏิวัติประสิทธิภาพด้วย Delta Sync</div>
                        <p class="mt-1">เปิดตัวระบบชดเชยเพดาน (Convert), เกราะกันพักร้อนเกินสิทธิ์ 2 ชั้น, รายงานสรุปหน้าเดียว 13 คอลัมน์, ประวัติ Statement รายเดือน, โมดูล QA & คู่มือ eBook, ปฏิวัติฐานข้อมูลด้วย <strong>Delta Sync</strong> ลดการอ่าน Cloud ลง 90–95%, ระบบลบแบบ Soft Delete, หลอด Progress Bar เดินหน้า/ถอยหลัง และระบบส่ง Backup + Logs + รายงาน PM เข้า Gmail อัตโนมัติรายสัปดาห์</p>
                    </div>

                    <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                        <div class="font-extrabold text-indigo-900">บทที่ 7 (v1.6.4) • ปิดจุดอ่อนสุดท้ายด้วย Dual-Cloud & Back to Basic</div>
                        <p class="mt-1">ติดตั้งระบบคลาวด์คู่ (Dual-Cloud Auto-Failover & Auto-Resync) พร้อมสมุดบัญชีสายโซ่รหัสลับ Hash Chain, ปุ่มพิมพ์ตารางบันทึกการลา A4 แนวนอนแบบออฟไลน์ 100%, ระบบ Auto-Archive สมุดบัญชีเมื่อเกิน 3,000 แถว และขันน็อตความปลอดภัยระดับเซิร์ฟเวอร์ (Firestore Security Rules)</p>
                    </div>

                    <div class="p-3.5 rounded-2xl bg-emerald-50/80 border-2 border-emerald-300">
                        <div class="font-extrabold text-emerald-950">บทที่ 8 (v1.6.5 ปัจจุบัน) • คลังเอกสาร Drive, ตารางเวร 3 เดือน & อัปโหลดภาพตรงจากแอป</div>
                        <p class="mt-1 text-emerald-900">อัปเกรดระบบประกาศเป็นคลังเอกสาร Google Drive 4 หมวดพร้อมหน้าต่างเปิดดูในตัว, ปรับตารางเวร/Assign เป็นมุมมอง 3 เดือน, เพิ่มระบบถ่ายรูปอัปเดตตารางเวรทับไฟล์ใน Drive โดยตรงผ่าน Apps Script (Drive API v3), แยกสิทธิ์จัดการ 4 ระดับ และอัปเกรดจุดแดงแจ้งเตือนอัปเดตตารางเวรพร้อม PWA App Badge</p>
                    </div>

                    <div class="pt-2 text-center text-xs text-slate-500">
                        พัฒนาโดย <strong>ศุภมิตร ผิวผาด</strong> • แผนกรังสีวิทยา โรงพยาบาลแมคคอร์มิค
                    </div>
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
                    <div class="text-xs md:text-sm font-extrabold text-slate-800">📑 สารบัญคู่มือหลักเกณฑ์และระบบ (${chapters.length} บท)</div>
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
                        <li><strong>• RL (Request Leave):</strong> จำนวนวันจองลางานล่วงหน้า (รออนุมัติ)</li>
                        <li><strong>• TL (Take Leave):</strong> จำนวนวันที่ได้ลางานจริงไปแล้ว (อนุมัติแล้ว)</li>
                        <li><strong>• BL (Booked Leave):</strong> ยอดสะสมรวม (<code>BL = RL + TL</code> ไม่นับซ้ำ)</li>
                        <li><strong>• C (Convert):</strong> จำนวนวันโควต้าที่ขอโอน/ยืมมาชดเชยเพดานรายเดือน</li>
                        <li><strong>• M:</strong> จำนวนเดือนที่เหลือในปีปฏิทินนับจากวันบรรจุงาน</li>
                        <li><strong>• D / V:</strong> <strong>D</strong> = วันบวกสะสม (ทบยอดได้) | <strong>V</strong> = วันลาพักร้อน (รอบ 1 พ.ค.–30 เม.ย.)</li>
                        <li><strong>• Effective Date:</strong> วันที่มีผลบังคับใช้ของยอดโควต้าที่ Admin เพิ่ม/หัก</li>
                        <li><strong>• Delta Sync:</strong> ระบบซิงก์เฉพาะข้อมูลส่วนต่างผ่าน IndexedDB ช่วยประหยัด Cloud 90–95%</li>
                        <li><strong>• Dual-Cloud:</strong> ระบบคลาวด์คู่สำรองอัตโนมัติยามระบบหลักขัดข้อง</li>
                    </ul>
                </div>
            ` : '';

            root.innerHTML = `
                <div class="space-y-3.5">
                    <!-- eBook Top Bar -->
                    <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                        <div class="flex items-center gap-2">
                            <span class="px-3 py-1 rounded-full text-xs font-extrabold border bg-indigo-100 text-indigo-800 border-indigo-200">📘 หลักเกณฑ์ & คู่มือ v1.6.5</span>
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