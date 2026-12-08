// ==================== XRAY-NLP.JS v1.0 (XrayML + XrayNLG) ==================== //
window.XrayML = {
    _trained: false,
    _idf: {},
    _docs: [],
    _avgDocLen: 1,
    _nbStats: null,
    trainingData: [
        { intent: 'greeting', samples: ['สวัสดี', 'หวัดดี', 'ดีครับ', 'ดีค่ะ', 'ทักทาย', 'ขอบคุณ', 'ขอบใจ', 'เก่งมาก', 'น่ารัก'] },
        { intent: 'emotion_tired', samples: ['เหนื่อยจัง', 'เหนื่อยมาก', 'ท้อจัง', 'งานหนักมาก', 'เคสเยอะ', 'อยากพักแล้ว', 'อยู่เวรเหนื่อย', 'ขอกำลังใจ', 'หมดแรง'] },
        { intent: 'fun_food', samples: ['กินอะไรดี', 'เที่ยงนี้กินอะไร', 'เย็นนี้กินอะไร', 'หิวจัง', 'สุ่มเมนู', 'แนะนำอาหาร', 'มื้อนี้กินไรดี'] },
        { intent: 'date_queue', samples: ['วันนี้ใครลาบ้าง', 'พรุ่งนี้ใครลา', 'สถานการณ์วันนี้', 'คิววันลา', 'วันที่ 15 ว่างไหม', 'วันนั้นมีคนลาไหม', 'เช็กคิววันพรุ่งนี้'] },
        { intent: 'best_days', samples: ['วันน่าจองลา', 'วันไหนทีมว่างที่สุด', 'เดือนนี้วันไหนว่าง', 'เดือนหน้าว่างวันไหน', 'แนะนำวันลา', 'ลาวันไหนดี', 'คนลาน้อยสุด'] },
        { intent: 'long_weekend', samples: ['หาวันหยุดยาว', 'สะพานวันหยุด', 'ลาติดวันหยุด', 'หยุดยาว 3 วัน', 'หยุดยาว 4 วัน', 'วางแผนหยุดยาว'] },
        { intent: 'book_leave', samples: ['จองวันลา', 'ขอลาพรุ่งนี้', 'จองลาพักร้อน', 'จองหักวันบวก', 'งั้นจองเลย', 'ลงคิวลาให้หน่อย', 'ลาวันที่ 10 ถึง 12', 'จองครึ่งวัน'] },
        { intent: 'cancel_leave', samples: ['ยกเลิกวันลา', 'ลบคิวลา', 'ขอลบวันลาพรุ่งนี้', 'ไม่ลาแล้ว', 'ยกเลิกที่จองไว้'] },
        { intent: 'advise_type', samples: ['ใช้พักร้อนหรือวันบวกดี', 'ควรหักอะไรดี', 'เลือกประเภทลาไหนดี', 'ใช้วันไหนก่อนดี'] },
        { intent: 'my_leaves', samples: ['ฉันลาวันไหนบ้าง', 'ผมจองอะไรไว้', 'คิวลาของฉัน', 'รายการที่จองไว้', 'วันลาล่วงหน้าของฉัน'] },
        { intent: 'quota', samples: ['เช็กยอดวันลา', 'เหลือวันลากี่วัน', 'โควต้าเหลือเท่าไหร่', 'ยอดรออนุมัติ', 'ถ้าลา 3 วันพอไหม', 'พักร้อนเหลือไหม', 'วันบวกเหลือเท่าไหร่'] },
        { intent: 'holidays', samples: ['วันหยุดนักขัตฤกษ์', 'วันหยุดถัดไป', 'หยุดวันไหนบ้าง', 'ปฏิทินวันหยุด'] },
        { intent: 'diagnose', samples: ['ทำไมจองไม่ได้', 'ทำไมลบไม่ได้', 'ทำไมแก้ไม่ได้', 'ติดล็อค 12:00', 'เลยเที่ยงแล้ว', 'ทำไมยอดไม่ลด', 'ไม่หักวันลา'] },
        { intent: 'rule_annual', samples: ['รอบวันลาพักร้อน', 'พักร้อนตัดรอบวันไหน', '1 พ.ค. 30 เม.ย.', 'กติกาพักร้อน'] },
        { intent: 'rule_colors', samples: ['ความหมายสีป้าย', 'ป้ายสีเหลืองคืออะไร', 'ป้ายสีแดงคืออะไร', 'สัญลักษณ์ D- V-'] },
        { intent: 'rule_account', samples: ['ลืมรหัสผ่าน', 'เปลี่ยนรหัสผ่าน', 'เปลี่ยน username', 'กรอกผิด 5 ครั้ง', 'รอ activate'] },
        { intent: 'rule_chat', samples: ['ห้องแชทกลุ่ม', 'ส่งรูปในแชทได้ไหม', 'ประกาศระบบ', 'ข้อความหายใน 15 วัน'] },
        { intent: 'rule_visibility', samples: ['ทำไมไม่เห็นวันลาคนอื่น', 'ใครเห็นวันลาฉันบ้าง', 'เห็นเฉพาะตำแหน่งเดียวกัน', 'มองไม่เห็นคิวธุรการ', 'มองไม่เห็นคิวนักรังสี'] },
        { intent: 'rule_calendar_range', samples: ['ดูปฏิทินล่วงหน้าได้กี่ปี', 'ดูย้อนหลังได้กี่ปี', 'เลื่อนปฏิทินไม่ได้', 'จองล่วงหน้าได้ถึงปีไหน'] },
        { intent: 'rule_duplicate_mix', samples: ['จองซ้ำวันเดิมได้ไหม', 'ลาครึ่งวันผสมกันได้ไหม', 'เช้าพักร้อนบ่ายวันบวก', 'จอง 2 รอบในวันเดียว'] },
        { intent: 'rule_history_retention', samples: ['ดูประวัติย้อนหลังได้กี่เดือน', 'ข้อมูลเก็บไว้กี่ปี', 'ประวัติหายไปไหน', 'ใบลาเก่า 3 ปี'] },
        { intent: 'rule_clock_sync', samples: ['ปรับเวลาในมือถือได้ไหม', 'นาฬิกาบนเว็บคืออะไร', 'จุดสีเขียวบนนาฬิกา', 'เวลาเซิร์ฟเวอร์'] },
        { intent: 'rule_profile_edit', samples: ['เปลี่ยนชื่อสกุลยังไง', 'แก้ตำแหน่งงานยังไง', 'เปลี่ยนชื่อในระบบ', 'ย้ายตำแหน่ง'] },
        { intent: 'rule_deduct_timing', samples: ['หักวันลาตอนไหน', 'โควต้าเดือนหักตอนไหน', 'จองแล้วหักเลยไหม', 'อนุมัติแล้วค่อยหัก'] },
        { intent: 'def_general', samples: ['วันบวกสะสมคืออะไร', 'วันบวกคืออะไร', 'ความหมายวันบวกสะสม', 'หักวันบวกสะสมคืออะไร', 'วันบวกสะสมต่างจากพักร้อนยังไง'] },
        { intent: 'def_annual', samples: ['วันลาพักร้อนคืออะไร', 'พักร้อนคืออะไร', 'ความหมายวันลาพักร้อน', 'หักวันลาพักร้อนคืออะไร'] },
        { intent: 'def_quota_limit', samples: ['โควต้าต่อปีคืออะไร', 'โควต้าต่อเดือนคืออะไร', 'สิทธิการลาต่อปีคืออะไร', 'สิทธิการลาต่อเดือนคืออะไร', 'โควต้ารายปีรายเดือนต่างกันยังไง', 'เพดานการลาคืออะไร'] },
        { intent: 'rule_queue_order', samples: ['ลำดับคิวคืออะไร', 'คิวที่ 1 ได้ลาแน่นอนไหม', 'แก้ไขวันลาคิวหลุดไหม', 'แก้เป็นครึ่งวันคิวเปลี่ยนไหม', 'ลบแล้วจองใหม่คิวหลุดไหม'] },
        { intent: 'rule_negative_balance', samples: ['ทำไมวันลาติดลบ', 'ยอดติดลบสีแดง', 'ติดลบจะเป็นอะไรไหม', 'จองเกินยอดได้ไหม'] },
        { intent: 'rule_ledger_transfer', samples: ['ยอดวันลาไม่ตรง', 'วันบวกหายไปไหน', 'โอนวันลาให้เพื่อนได้ไหม', 'โอนโควต้าข้ามตำแหน่งได้ไหม', 'ดูประวัติโควต้าตรงไหน'] },
        { intent: 'rule_install_app', samples: ['โหลดแอปยังไง', 'ติดตั้งลงมือถือ', 'เพิ่มลงหน้าจอโฮม', 'ทำเป็นแอปบนมือถือ', 'ขอลิงก์เข้าเว็บ'] },
        { intent: 'rule_contact_admin', samples: ['ติดต่อ admin ยังไง', 'แจ้ง admin แก้วันลา', 'ต้องบอกข้อมูลอะไร admin บ้าง', 'ทักหาแอดมิน'] },
        { intent: 'rule_system_status', samples: ['ปิดปรับปรุงระบบ', 'เด้งให้อัปเดตเวอร์ชัน', 'ทำไมต้องกดรีเฟรช', 'เน็ตหลุดบันทึกไม่ได้', 'หมดเวลาการเชื่อมต่อ'] },
        { intent: 'edit_leave', samples: ['แก้วันลาพรุ่งนี้', 'เปลี่ยนเป็นครึ่งวัน', 'เปลี่ยนเป็นเต็มวัน', 'สลับเป็นลาพักร้อน', 'เปลี่ยนวันที่ 15 เป็นหักวันบวก', 'ขอแก้ไขคิวลา'] },
        { intent: 'personal_stats', samples: ['ปีนี้ใช้พักร้อนไปกี่วันแล้ว', 'ปีนี้ฉันลากี่วันแล้ว', 'สรุปสถิติการลาของฉัน', 'เดือนหน้าฉันจองวันไหนไว้บ้าง', 'เดือนนี้ฉันลากี่วัน'] },
        { intent: 'faq_menu', samples: ['รวมคำถามที่พบบ่อย', 'เมนูคำถาม', 'faq', 'ถามอะไรได้บ้าง', 'คู่มือการใช้งาน', 'มีหัวข้ออะไรบ้าง'] },
        { intent: 'rule_effective_date', samples: ['วันที่มีผลคืออะไร', 'effective date คืออะไร', 'แอดมินเพิ่มโควต้าแล้วทำไมยอดไม่ขึ้น', 'เพิ่มพักร้อนล่วงหน้าไม่แสดงยอด'] },
        { intent: 'rule_new_account_zero', samples: ['สมัครใหม่โควต้าเป็น 0', 'ทำไมสมัครเสร็จแล้วจองไม่ได้', 'pending activation คืออะไร', 'รอแอดมินเปิดสิทธิ์'] },
        { intent: 'admin_backup_reset', samples: ['backup ข้อมูลยังไง', 'import ไฟล์ json', 'สำรองข้อมูลระบบ', 'factory reset คืออะไร', 'ล้างระบบทั้งหมด'] },
        { intent: 'admin_logs', samples: ['system logs เก็บกี่วัน', 'ดูประวัติการใช้งานระบบ', 'log เก็บกี่รายการ', 'บันทึกกิจกรรมระบบ'] },
        { intent: 'admin_manage_users', samples: ['วิธีอนุมัติวันลา', 'วิธี activate บัญชีใหม่', 'ตั้งค่าโควต้าล่วงหน้าให้พนักงาน', 'คู่มือแอดมิน', 'จัดการผู้ใช้'] },
        { intent: 'rule_xray_guide', samples: ['น้อง xray ทำอะไรได้บ้าง', 'คำสั่งลัดผ่านแชท', 'วิธีใช้น้อง xray', 'สั่งจองผ่านแชทยังไง'] },
        { intent: 'rule_sunday_holiday', samples: ['กติกาวันอาทิตย์', 'วันหยุดนักขัตฤกษ์จองได้ไหม', 'ทำไมวันอาทิตย์จองไม่ได้', 'วันหยุดพิเศษ'] },
        { intent: 'rule_xray_alerts', samples: ['จุดสีแดงบนตัวน้อง xray คืออะไร', 'ป้ายคำพูดเตือนอะไรบ้าง', 'ปิดแจ้งเตือนน้อง xray ยังไง', 'ลากย้ายน้อง xray ได้ไหม'] },
        { intent: 'chat_vent', samples: ['หงุดหงิด', 'เครียดจัง', 'ปวดหัวมาก', 'คนไข้ดุ', 'โดนดุมา', 'เครื่องเสีย', 'เครื่องค้าง', 'ระบบล่ม', 'วันนี้นอยด์', 'เศร้าจัง', 'อยากร้องไห้', 'ไม่ไหวแล้ว', 'งานล้นมือ', 'เคสพัง'] },
        { intent: 'chat_happy', samples: ['ดีใจจัง', 'อารมณ์ดี', 'เลิกเวรแล้ว', 'สบายใจ', 'วันนี้ชิลมาก', 'เคสเบา', 'ถูกหวย', 'เย้', 'มีความสุข', 'โล่งใจ', 'ผ่านไปด้วยดี'] },
        { intent: 'chat_sleepy', samples: ['ง่วงมาก', 'ง่วงนอน', 'ตาจะปิด', 'อยู่เวรดึก', 'นอนไม่หลับ', 'อดนอน', 'หาวแล้ว', 'อยากนอน'] },
        { intent: 'chat_joke', samples: ['เบื่อจัง', 'ขอมุกตลก', 'เล่าเรื่องตลก', 'เหงาจัง', 'ชวนคุยหน่อย', 'ไม่มีอะไรทำ', 'ขำๆ'] },
        { intent: 'chat_drink', samples: ['กินกาแฟยัง', 'อยากกินกาแฟ', 'อยากกินชานม', 'หิวน้ำ', 'สุ่มเครื่องดื่ม', 'กินน้ำอะไรดี', 'อยากกินของหวาน', 'ชาเขียว'] },
        { intent: 'chat_about_pet', samples: ['ทำอะไรอยู่', 'สบายดีไหม', 'กินข้าวยัง', 'รักนะ', 'คิดถึงนะ', 'ชื่ออะไร', 'เป็นตัวอะไร', 'เก่งจังเลย'] },
        { intent: 'psych_burnout', samples: ['หมดไฟ', 'เบิร์นเอาท์', 'ไม่อยากทำงานแล้ว', 'อยากลาออก', 'เหนื่อยใจมาก', 'ล้าไปหมด', 'หมดพลังใจ', 'ทำงานไม่มีความสุข'] },
        { intent: 'psych_anxious', samples: ['กังวลจัง', 'เครียดเรื่องงาน', 'กดดันมาก', 'กลัวทำพลาด', 'คิดมากนอนไม่หลับ', 'ใจสั่น', 'กลัวโดนว่า', 'ไม่สบายใจเลย'] },
        { intent: 'psych_self_doubt', samples: ['รู้สึกไม่เก่งเลย', 'ทำพลาดอีกแล้ว', 'โทษตัวเอง', 'รู้สึกผิดมาก', 'ฉันไม่ดีพอ', 'ทำไมทำไม่ได้สักที', 'แย่จังเลย'] },
        { intent: 'psych_breathe', samples: ['พักหายใจ', 'ฝึกหายใจ', 'คลายเครียดหน่อย', 'ฮีลใจหน่อย', 'อยากสงบใจ', 'ขอวิธีลดความเครียด', 'ใจเย็นลงหน่อย'] },
        { intent: 'chat_fortune', samples: ['ดูดวง', 'เสี่ยงเซียมซี', 'ดวงวันนี้', 'ขอเลขเด็ด', 'สุ่มดวง', 'วันนี้ดวงดีไหม', 'สีมงคล'] },
        { intent: 'chat_weather', samples: ['ร้อนจัง', 'แดดแรงมาก', 'ฝนตกอีกแล้ว', 'อากาศหนาวจัง', 'แอร์เย็นมาก', 'แอร์หนาว', 'อากาศดีจัง'] },
        { intent: 'chat_money', samples: ['เงินเดือนออกยัง', 'สิ้นเดือนแล้ว', 'กระเป๋าแบน', 'ช็อตแล้ว', 'อยากรวย', 'ถังแตก', 'เงินหมด'] },
        { intent: 'chat_weekend', samples: ['วันศุกร์แล้ว', 'อยากให้ถึงวันหยุด', 'พรุ่งนี้วันจันทร์', 'เกลียดวันจันทร์', 'เมื่อไหร่จะวันหยุด', 'วันพุธแล้ว'] },
        { intent: 'chat_compliment', samples: ['น่ารักจัง', 'เก่งมากเลย', 'ฉลาดจัง', 'สุดยอด', 'รักน้องที่สุด', 'ดีจังเลยมีน้อง', 'ชอบน้องจัง'] }
    ],
    stopwords: ['น้อง', 'xray', 'เอ็กซเรย์', 'ช่วย', 'หน่อย', 'ครับ', 'ค่ะ', 'คะ', 'นะ', 'นะครับ', 'นะคะ', 'อยาก', 'จะ', 'ให้', 'ได้ไหม', 'ได้มั้ย', 'ไหม', 'มั้ย', 'หรือ', 'เปล่า', 'จัง', 'เลย', 'มาก', 'ด้วย', 'ที', 'สิ', 'ขอ'],
    intentLabels: {
        greeting: 'ทักทาย / ดูสถานการณ์วันนี้',
        emotion_tired: 'บ่นเหนื่อย / ขอกำลังใจ',
        fun_food: 'สุ่มเมนูอาหาร',
        date_queue: 'เช็กคิววันลาตามวันที่',
        best_days: 'แนะนำวันน่าจองลา (คนลาน้อยสุด)',
        long_weekend: 'หาสะพานวันหยุดยาว',
        book_leave: 'จองวันลาผ่านแชท',
        cancel_leave: 'ยกเลิก / ลบคิวลา',
        advise_type: 'แนะนำประเภทการลา (พักร้อน vs วันบวก)',
        my_leaves: 'ดูคิวลาล่วงหน้าของฉัน',
        quota: 'เช็กยอดวันลาและโควต้าคงเหลือ',
        holidays: 'ดูวันหยุดนักขัตฤกษ์ถัดไป',
        diagnose: 'วิเคราะห์ปัญหา (จอง/ลบไม่ได้, ยอดไม่ลด)',
        rule_annual: 'กติการอบวันลาพักร้อน',
        rule_colors: 'ความหมายสีป้ายแจ้งเตือน',
        rule_account: 'การเปลี่ยนรหัสผ่าน / บัญชี',
        rule_chat: 'กติกาห้องแชทกลุ่ม / ประกาศ',
        rule_visibility: 'สิทธิ์การมองเห็นคิววันลาในปฏิทิน',
        rule_calendar_range: 'ระยะเวลาดูและจองปฏิทินย้อนหลัง/ล่วงหน้า',
        rule_duplicate_mix: 'การจองซ้ำวันเดิม หรือลาผสม 2 ประเภท',
        rule_history_retention: 'ระยะเวลาเก็บประวัติการลาและโควต้า',
        rule_clock_sync: 'ระบบเวลาเซิร์ฟเวอร์และการล็อค 12:00 น.',
        rule_profile_edit: 'การแก้ไขชื่อ-สกุล หรือตำแหน่งงาน',
        rule_deduct_timing: 'จังหวะการหักยอดวันลาและโควต้าเดือน/ปี',
        def_general: 'ความหมายของ "วันบวกสะสม"',
        def_annual: 'ความหมายของ "วันลาพักร้อน"',
        def_quota_limit: 'ความหมายของ "โควต้าต่อปี และโควต้าต่อเดือน"',
        rule_queue_order: 'กติกาลำดับคิว และการแก้ไขวันลา (คิวหลุดไหม)',
        rule_negative_balance: 'สาเหตุที่ยอดวันลาติดลบ (ตัวเลขสีแดง)',
        rule_ledger_transfer: 'ตรวจสอบยอดไม่ตรง และกติกาการโอนสิทธิ์ให้เพื่อน',
        rule_install_app: 'วิธีติดตั้งเว็บเป็นแอปบนหน้าจอมือถือ',
        rule_contact_admin: 'วิธีแจ้งข้อมูลให้ Admin ช่วยแก้ไขรายการ',
        rule_system_status: 'อาการปิดปรับปรุงระบบ / อัปเดตเวอร์ชัน / เน็ตหลุด',
        edit_leave: 'แก้ไขวันลาผ่านแชท (คิวเดิมไม่หลุด)',
        personal_stats: 'สรุปสถิติการลาส่วนตัว (รายเดือน/รายปี)',
        faq_menu: 'เปิดเมนูรวมคำถามที่พบบ่อย (FAQ)',
        rule_effective_date: 'วันที่มีผล (Effective Date) ของโควต้าที่เพิ่มล่วงหน้า',
        rule_new_account_zero: 'บัญชีสมัครใหม่โควต้า 0 วัน และการรอ Activate',
        admin_backup_reset: '[Admin] ระบบสำรอง/นำเข้าข้อมูล (JSON) และ Factory Reset',
        admin_logs: '[Admin] ระบบเก็บประวัติ System Logs (200 รายการ / 30 วัน)',
        admin_manage_users: '[Admin] การอนุมัติคิว, ตั้งโควต้าล่วงหน้า และ Activate ผู้ใช้',
        rule_xray_guide: 'คู่มือคำสั่งลัด: น้อง Xray ทำอะไรได้บ้าง?',
        rule_sunday_holiday: 'กติกาวันอาทิตย์และวันหยุดนักขัตฤกษ์',
        rule_xray_alerts: 'ความหมายจุดสีแดงและป้ายแจ้งเตือนบนตัวน้อง Xray',
        chat_vent: 'ระบายความเครียด / หงุดหงิด',
        chat_happy: 'แชร์เรื่องดีใจ / อารมณ์ดี',
        chat_sleepy: 'บ่นง่วง / อยู่เวรดึก',
        chat_joke: 'ขอมุกตลก / แก้เบื่อ',
        chat_drink: 'สุ่มเครื่องดื่ม / ของหวานฮีลใจ',
        chat_about_pet: 'คุยเล่นกับน้องโดยตรง',
        psych_burnout: 'โหมดพักใจ: หมดไฟ / เหนื่อยล้าทางใจ',
        psych_anxious: 'โหมดพักใจ: กังวล / กดดัน / คิดมาก',
        psych_self_doubt: 'โหมดพักใจ: โทษตัวเอง / รู้สึกไม่ดีพอ',
        psych_breathe: 'กิจกรรมฝึกหายใจคลายเครียด (Box Breathing)',
        chat_fortune: 'เสี่ยงเซียมซี / เช็กดวงประจำวัน',
        chat_weather: 'คุยเล่นเรื่องอากาศ / แอร์ห้องตรวจ',
        chat_money: 'บ่นเรื่องเงิน / รอวันเงินเดือนออก',
        chat_weekend: 'นับถอยหลังวันหยุด / บ่นวันจันทร์',
        chat_compliment: 'ชมน้อง / หยอดคำหวาน'
    },
    SYNONYM_MAP: [
        [/(ไม่อยาก|ไม่เอา|ไม่ขอ|ไม่จอง|เปลี่ยนใจไม่)(จอง)?(วัน)?ลา/g, 'ลบการลา ยกเลิกการลา'],
        [/(เอา|ถอน)(วัน)?ลาออก/g, 'ลบการลา ยกเลิกการลา'],
        [/(วันชดเชย|วันสะสม|โอที|ot|วันเก็บ)/gi, 'วันบวก'],
        [/(ลาเที่ยว|ลาพักผ่อน|ลาหยุดยาว)/g, 'พักร้อน'],
        [/(เหลือสิทธิ์|สิทธิ์ลา|วันลาคงเหลือ|ยอดคงเหลือ)/g, 'โควต้าคงเหลือ'],
        [/(ล็อคเวลา|เลยเที่ยง|หลังเที่ยง|หมดเวลาจอง)/g, '12:00'],
        [/burnout/gi, 'หมดไฟ'],
        [/(ท้อแท้|เหนื่อยล้า)/gi, 'เหนื่อย'],
        [/(โดนเหวี่ยง|โดนวีน|คนไข้วีน|คนไข้เรื่องมาก)/g, 'คนไข้ดุ หงุดหงิด'],
        [/(ตาปรือ|สัปหงก|เพลียมาก|ง่วงสุดๆ)/g, 'ง่วงมาก'],
        [/(เครื่องแฮงค์|เครื่องเอ๋อ|คอมค้าง|ระบบช้า)/g, 'เครื่องค้าง']
    ],
    FUZZY_LEXICON: ['ง่วง', 'ง่วงมาก', 'เครียด', 'เหนื่อย', 'พักร้อน', 'วันบวก', 'โควต้า', 'ยกเลิก', 'ลบคิว', 'จองลา', 'หมดไฟ', 'กังวล', 'ปวดหัว', 'หงุดหงิด', 'หายใจ'],
    _levenshtein(a, b) {
        const m = a.length, n = b.length;
        const dp = Array.from({ length: m + 1 }, (_, i) => [i]);
        for (let j = 1; j <= n; j++) dp[0][j] = j;
        for (let i = 1; i <= m; i++) {
            for (let j = 1; j <= n; j++) {
                dp[i][j] = a[i - 1] === b[j - 1]
                    ? dp[i - 1][j - 1]
                    : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
            }
        }
        return dp[m][n];
    },
    fuzzyCorrect(text) {
        let s = String(text || '');
        s = s.split(/\s+/).map(word => {
            if (word.length < 3 || word.length > 9 || this.FUZZY_LEXICON.includes(word)) return word;
            for (const target of this.FUZZY_LEXICON) {
                if (Math.abs(word.length - target.length) <= 1 && this._levenshtein(word, target) === 1) {
                    return target;
                }
            }
            return word;
        }).join(' ');
        const longTargets = this.FUZZY_LEXICON.filter(t => t.length >= 5);
        for (const target of longTargets) {
            if (s.includes(target)) continue;
            const tLen = target.length;
            let replaced = false;
            for (let win = tLen - 1; win <= tLen + 1 && !replaced; win++) {
                if (win < 5 || win > s.length) continue;
                for (let i = 0; i <= s.length - win; i++) {
                    const chunk = s.slice(i, i + win);
                    if (/\s/.test(chunk)) continue;
                    if (this._levenshtein(chunk, target) === 1) {
                        s = s.slice(0, i) + target + s.slice(i + win);
                        replaced = true;
                        break;
                    }
                }
            }
        }
        return s;
    },
    SENTIMENT_LEXICON: {
        pos: { 'ดีใจ': 2, 'สบายใจ': 2, 'โล่งใจ': 2, 'ภูมิใจ': 2, 'มีความสุข': 3, 'สำเร็จ': 2, 'ดีขึ้น': 2, 'ขอบคุณ': 1, 'ขอบใจ': 1, 'เย้': 2, 'ชิล': 1, 'โอเค': 1 },
        neg: { 'เหนื่อย': -2, 'เครียด': -2, 'หงุดหงิด': -2, 'หมดไฟ': -3, 'ไม่ไหว': -3, 'ท้อ': -2, 'เศร้า': -2, 'ร้องไห้': -3, 'กังวล': -2, 'กดดัน': -2, 'ปวดหัว': -2, 'นอยด์': -2, 'โทษตัวเอง': -3, 'แย่': -2, 'เหงา': -1, 'ง่วง': -1 },
        intensifiers: ['มาก', 'สุดๆ', 'โคตร', 'เกินไป', 'หนักมาก', 'ไม่ไหวแล้ว'],
        negators: ['ไม่', 'ไม่ค่อย', 'หาย', 'เลิก']
    },
    analyzeSentiment(text) {
        const s = String(text || '').toLowerCase();
        let score = 0;
        const hasIntensifier = this.SENTIMENT_LEXICON.intensifiers.some(w => s.includes(w));
        const mult = hasIntensifier ? 1.5 : 1;

        Object.entries(this.SENTIMENT_LEXICON.pos).forEach(([word, val]) => {
            const idx = s.indexOf(word);
            if (idx !== -1) {
                const prefix = s.slice(Math.max(0, idx - 6), idx);
                const negated = this.SENTIMENT_LEXICON.negators.some(n => prefix.includes(n));
                score += negated ? -(val * 0.8) : (val * mult);
            }
        });
        Object.entries(this.SENTIMENT_LEXICON.neg).forEach(([word, val]) => {
            const idx = s.indexOf(word);
            if (idx !== -1) {
                const prefix = s.slice(Math.max(0, idx - 6), idx);
                const negated = this.SENTIMENT_LEXICON.negators.some(n => prefix.includes(n));
                score += negated ? Math.abs(val) * 0.7 : (val * mult);
            }
        });
        const clamped = Math.max(-5, Math.min(5, Number(score.toFixed(1))));
        const level = clamped <= -3 ? 'heavy_neg' : (clamped < 0 ? 'mild_neg' : (clamped >= 2 ? 'strong_pos' : (clamped > 0 ? 'mild_pos' : 'neutral')));
        return { score: clamped, level };
    },
    normalizeText(text) {
        let s = String(text || '').toLowerCase().trim();
        s = this.fuzzyCorrect(s);
        for (const [pattern, replacement] of this.SYNONYM_MAP) {
            s = s.replace(pattern, ` ${replacement} `);
        }
        return s.replace(/\s+/g, ' ').trim();
    },
    tokenize(text) {
        const norm = this.normalizeText(text);
        const stripped = norm.replace(/(นะครับ|นะคะ|ครับ|ค่ะ|หน่อย|ได้ไหม|ได้มั้ย)/g, '');
        const clean = (stripped.replace(/[^ก-๙a-z0-9]/g, '').length >= 2 ? stripped : norm).replace(/[^ก-๙a-z0-9]/g, '');
        const tokens = [];
        for (let n = 2; n <= 3; n++) {
            for (let i = 0; i <= clean.length - n; i++) {
                tokens.push(clean.slice(i, i + n));
            }
        }
        return tokens;
    },
    train() {
        if (this._trained) return;
        this.loadLearned();
        const df = {};
        const rawDocs = [];
        const nbCounts = {};
        const nbTotals = {};
        let totalLen = 0;

        this.trainingData.forEach(group => {
            if (!nbCounts[group.intent]) {
                nbCounts[group.intent] = {};
                nbTotals[group.intent] = 0;
            }
            group.samples.forEach(sample => {
                const toks = this.tokenize(sample);
                if (toks.length === 0) return;
                const tf = {};
                toks.forEach(t => {
                    tf[t] = (tf[t] || 0) + 1;
                    nbCounts[group.intent][t] = (nbCounts[group.intent][t] || 0) + 1;
                    nbTotals[group.intent] += 1;
                });
                Object.keys(tf).forEach(t => df[t] = (df[t] || 0) + 1);
                totalLen += toks.length;
                rawDocs.push({ intent: group.intent, tf, len: toks.length });
            });
        });

        const totalDocs = rawDocs.length || 1;
        this._avgDocLen = totalLen / totalDocs || 1;
        this._idf = {};
        Object.keys(df).forEach(t => {
            this._idf[t] = Math.log((totalDocs + 1) / (df[t] + 1)) + 1;
        });

        this._docs = rawDocs.map(d => {
            const vec = {};
            let norm = 0;
            Object.keys(d.tf).forEach(t => {
                const w = (d.tf[t] / d.len) * (this._idf[t] || 1);
                vec[t] = w;
                norm += w * w;
            });
            return { intent: d.intent, tf: d.tf, len: d.len, vec, norm: Math.sqrt(norm) || 1 };
        });

        this._nbStats = {
            counts: nbCounts,
            totals: nbTotals,
            vocabSize: Object.keys(this._idf).length || 1
        };
        this._trained = true;
    },
    predictTop(text) {
        this.train();
        const toks = this.tokenize(text);
        if (toks.length === 0) return [];

        const sentiment = this.analyzeSentiment(text);
        const qTf = {};
        toks.forEach(t => qTf[t] = (qTf[t] || 0) + 1);
        const qLen = toks.length;
        const qVec = {};
        let qNorm = 0;
        let matchedInVocab = 0;

        const k1 = 1.5, b = 0.75;
        let qMaxBM25 = 0;

        Object.keys(qTf).forEach(t => {
            if (this._idf[t]) {
                matchedInVocab += qTf[t];
                const w = (qTf[t] / qLen) * this._idf[t];
                qVec[t] = w;
                qNorm += w * w;
                qMaxBM25 += this._idf[t] * ((qTf[t] * (k1 + 1)) / (qTf[t] + k1 * (1 - b + b * (qLen / this._avgDocLen))));
            }
        });

        qNorm = Math.sqrt(qNorm);
        if (qNorm === 0) return [];

        const bestTfidf = {};
        const bestBm25 = {};

        this._docs.forEach(d => {
            let dot = 0;
            let bm25Raw = 0;
            Object.keys(qVec).forEach(t => {
                if (d.vec[t]) dot += qVec[t] * d.vec[t];
                if (d.tf[t]) {
                    const f = d.tf[t];
                    bm25Raw += this._idf[t] * ((f * (k1 + 1)) / (f + k1 * (1 - b + b * (d.len / this._avgDocLen))));
                }
            });
            const cos = dot / (qNorm * d.norm);
            const bm25Norm = Math.min(1, bm25Raw / (qMaxBM25 || 1));

            if (!bestTfidf[d.intent] || cos > bestTfidf[d.intent]) bestTfidf[d.intent] = cos;
            if (!bestBm25[d.intent] || bm25Norm > bestBm25[d.intent]) bestBm25[d.intent] = bm25Norm;
        });

        const nbLog = {};
        let maxLog = -Infinity;
        const vocabRatio = matchedInVocab / qLen;

        Object.keys(this._nbStats.totals).forEach(intent => {
            const counts = this._nbStats.counts[intent];
            const denom = this._nbStats.totals[intent] + this._nbStats.vocabSize;
            let logP = 0;
            toks.forEach(t => {
                if (this._idf[t]) {
                    logP += Math.log(((counts[t] || 0) + 1) / denom);
                }
            });
            nbLog[intent] = logP;
            if (logP > maxLog) maxLog = logP;
        });

        let sumExp = 0;
        const nbExp = {};
        Object.keys(nbLog).forEach(intent => {
            nbExp[intent] = Math.exp(nbLog[intent] - maxLog);
            sumExp += nbExp[intent];
        });

        const allIntents = Object.keys(this._nbStats.totals);
        return allIntents.map(intent => {
            const bm25 = bestBm25[intent] || 0;
            const tfidf = bestTfidf[intent] || 0;
            const nb = ((nbExp[intent] || 0) / (sumExp || 1)) * vocabRatio;
            const confidence = Number(((0.45 * bm25) + (0.30 * tfidf) + (0.25 * nb)).toFixed(4));
            return { intent, confidence, sentiment };
        })
        .filter(item => item.confidence > 0)
        .sort((a, b) => b.confidence - a.confidence)
        .slice(0, 2);
    },
    _learnedLoaded: false,
    _baseSamples: null,
    _storageKey() {
        return `lms_xray_learned_${typeof currentUser !== 'undefined' && currentUser ? currentUser.id : 'guest'}`;
    },
    loadLearned() {
        if (!this._baseSamples) {
            this._baseSamples = this.trainingData.map(g => [...g.samples]);
        }
        if (this._learnedLoaded) return;
        this._learnedLoaded = true;
        try {
            const saved = JSON.parse(localStorage.getItem(this._storageKey()) || '[]');
            if (Array.isArray(saved)) {
                saved.forEach(item => {
                    const group = this.trainingData.find(g => g.intent === item.intent);
                    if (group && item.phrase && !group.samples.includes(item.phrase)) {
                        group.samples.push(item.phrase);
                    }
                });
            }
        } catch (_) {}
    },
    resetUserModel() {
        if (this._baseSamples) {
            this.trainingData.forEach((g, idx) => {
                g.samples = [...this._baseSamples[idx]];
            });
        }
        this._learnedLoaded = false;
        this._trained = false;
        if (window.XrayNLG && typeof XrayNLG.resetContext === 'function') {
            XrayNLG.resetContext();
        }
    },
    learn(intent, rawPhrase) {
        const phrase = String(rawPhrase || '').trim();
        if (!intent || phrase.length < 2) return false;
        const group = this.trainingData.find(g => g.intent === intent);
        if (!group) return false;

        if (!group.samples.includes(phrase)) {
            group.samples.push(phrase);
            let trimmed = [];
            try {
                const saved = JSON.parse(localStorage.getItem(this._storageKey()) || '[]');
                const filtered = Array.isArray(saved)
                    ? saved.filter(item => !(item.intent === intent && item.phrase === phrase))
                    : [];
                filtered.push({ intent, phrase });
                trimmed = filtered.slice(-80);
                localStorage.setItem(this._storageKey(), JSON.stringify(trimmed));
            } catch (_) {}

            if (window.XrayAssistant && typeof XrayAssistant.getPetState === 'function') {
                const st = XrayAssistant.getPetState();
                st.learnedSamples = trimmed;
                XrayAssistant.savePetState(st);
            }

            this._trained = false;
            this.train();
            return true;
        }
        return false;
    },
    mergeCloudSamples(cloudSamples) {
        if (!Array.isArray(cloudSamples) || cloudSamples.length === 0) return;
        this.loadLearned();
        let local = [];
        try { local = JSON.parse(localStorage.getItem(this._storageKey()) || '[]'); } catch (_) { local = []; }

        const map = new Map();
        [...(Array.isArray(local) ? local : []), ...cloudSamples].forEach(item => {
            if (item && item.intent && item.phrase) {
                map.set(`${item.intent}::${item.phrase}`, { intent: item.intent, phrase: item.phrase });
            }
        });

        const merged = Array.from(map.values()).slice(-80);
        try {
            localStorage.setItem(this._storageKey(), JSON.stringify(merged));
        } catch (_) {}

        let changed = false;
        merged.forEach(item => {
            const group = this.trainingData.find(g => g.intent === item.intent);
            if (group && !group.samples.includes(item.phrase)) {
                group.samples.push(item.phrase);
                changed = true;
            }
        });

        if (changed) {
            this._trained = false;
            this.train();
        }
    }
};

window.XrayNLG = {
    _recent: [],
    _ctx: {
        lastTopicTag: null,
        topicTTL: 0,
        lastScore: null,
        negStreak: 0,
        turnCount: 0
    },
    resetContext() {
        this._recent = [];
        this._ctx = { lastTopicTag: null, topicTTL: 0, lastScore: null, negStreak: 0, turnCount: 0 };
    },
    pick(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    },
    pickFresh(arr) {
        if (!Array.isArray(arr) || arr.length === 0) return '';
        const fresh = arr.filter(x => !this._recent.includes(x));
        const chosen = this.pick(fresh.length ? fresh : arr);
        this._recent.push(chosen);
        if (this._recent.length > 10) this._recent.shift();
        return chosen;
    },
    getTimeMood() {
        const hour = Number(new Intl.DateTimeFormat('en-US', {
            timeZone: 'Asia/Bangkok', hour: '2-digit', hour12: false
        }).format(new Date(getSystemNow())));
        if (hour >= 5 && hour < 12) return { greet: this.pick(['อรุณสวัสดิ์ครับ', 'สวัสดีตอนเช้าครับ', 'เช้านี้สดใสนะครับ']), shiftHint: 'ลุยเคสเช้านี้สู้ๆ นะครับ ☀️', period: 'morning' };
        if (hour >= 12 && hour < 17) return { greet: this.pick(['สวัสดีตอนบ่ายครับ', 'ทานข้าวเที่ยงหรือยังครับ']), shiftHint: 'ช่วงบ่ายอย่าลืมพักสายตาบ้างนะครับ 🌤️', period: 'afternoon' };
        if (hour >= 17 && hour < 22) return { greet: this.pick(['สวัสดีตอนเย็นครับ', 'เหนื่อยไหมครับวันนี้']), shiftHint: 'ถ้าอยู่เวรบ่ายก็สู้ๆ นะครับ 🌆', period: 'evening' };
        return { greet: this.pick(['สวัสดีครับคนเก่งเวรดึก', 'ดึกแล้วยังไม่นอนเหรอครับ']), shiftHint: 'อยู่เวรดึกดูแลสุขภาพด้วยนะครับ 🌙', period: 'night' };
    },
    extractDynamicPhrase(rawText) {
        const raw = String(rawText || '').trim();
        const patterns = [
            { re: /(เคส\s*(?:ct|mri|ultrasound|us|x-?ray|portable|ด่วน|ฉุกเฉิน|er|icu|opd)[^\s,]{0,8})/i, tpl: m => `เจอ <strong>${escapeHTML(m)}</strong> แบบนี้มันใช้สมาธิและกินพลังเยอะมากเลยนะครับ` },
            { re: /(เวร(?:เช้า|บ่าย|ดึก|ควบ|ควง)[^\s,]{0,6})/i, tpl: m => `การลุย <strong>${escapeHTML(m)}</strong> ต่อเนื่องแบบนี้มันล้าทั้งกายทั้งใจเลยนะครับ` },
            { re: /(ระบบ\s*(?:his|pacs|ris|เน็ต|คอม)[^\s,]{0,8})/i, tpl: m => `จังหวะงานเร่งแล้ว <strong>${escapeHTML(m)}</strong> มารวนนี่มันชวนเหนื่อยใจจริงๆ ครับ` },
            { re: /(ปวด(?:ไมเกรน|หัว|หลัง|ไหล่|คอ|ขา|ตา)[^\s,]{0,6})/i, tpl: m => `อาการ <strong>${escapeHTML(m)}</strong> เป็นสัญญาณว่าร่างกายกำลังขอพักแล้วนะครับ` }
        ];
        for (const p of patterns) {
            const match = raw.match(p.re);
            if (match && match[1]) return p.tpl(match[1].trim());
        }
        return '';
    },
    extractMirror(rawText) {
        const dynamicEcho = this.extractDynamicPhrase(rawText);
        if (dynamicEcho) return dynamicEcho;
        const q = String(rawText || '').toLowerCase();
        const rules = [
            {
                tag: 'shift',
                pattern: /(เวรดึก|อยู่เวร|ควงเวร|อดนอน)/,
                first: 'การอยู่เวรต่อเนื่องแบบนี้มันกินพลังทั้งกายทั้งใจเลยนะครับ',
                follow: 'เรื่องอยู่เวรต่อเนื่องเมื่อกี้คงยังทำให้ล้าอยู่ไม่น้อยเลยนะครับ'
            },
            {
                tag: 'patient',
                pattern: /(คนไข้|ญาติ|เหวี่ยง|วีน|ดุ)/,
                first: 'การต้องรับมือกับอารมณ์คนอื่นหน้างานมันเหนื่อยใจกว่างานปกติเยอะเลย',
                follow: 'เรื่องรับมือคนไข้เมื่อกี้คงทำให้เสียพลังใจไปเยอะเลยนะครับ'
            },
            {
                tag: 'workload',
                pattern: /(เคสเยอะ|งานล้น|งานหนัก|คิวแน่น|ไม่ทัน)/,
                first: 'พอเคสเข้ามาพร้อมกันแบบไม่พัก ใจเรามันก็ตึงตามเป็นธรรมดาครับ',
                follow: 'พอเคสแน่นติดๆ กันแบบนี้ เป็นใครก็ต้องมีล้าบ้างครับ'
            },
            {
                tag: 'colleague',
                pattern: /(หัวหน้า|เพื่อนร่วมงาน|ทะเลาะ|นินทา|น้อยใจ)/,
                first: 'เรื่องความสัมพันธ์ในที่ทำงานมันบั่นทอนใจได้ง่ายกว่าตัวงานอีกนะครับ',
                follow: 'เรื่องคนรอบข้างที่คุยกันเมื่อกี้คงยังกวนใจอยู่ใช่ไหมครับ'
            },
            {
                tag: 'machine',
                pattern: /(เครื่องเสีย|เครื่องค้าง|ระบบล่ม|คอมค้าง)/,
                first: 'จังหวะรีบๆ แล้วเครื่องมามีปัญหานี่มันชวนหัวร้อนจริงๆ ครับ',
                follow: 'หวังว่าระบบกับเครื่องมือจะกลับมาลื่นขึ้นแล้วนะครับ'
            },
            {
                tag: 'body',
                pattern: /(ปวดหลัง|ปวดไหล่|ปวดคอ|ปวดหัว|เมื่อย)/,
                first: 'ร่างกายกำลังส่งสัญญาณเตือนว่าล้าเต็มที่แล้วนะครับ',
                follow: 'อย่าลืมขยับยืดเส้นยืดสายคลายอาการปวดเมื่อยด้วยนะครับ'
            }
        ];

        for (const r of rules) {
            if (r.pattern.test(q)) {
                this._ctx.lastTopicTag = r.tag;
                this._ctx.topicTTL = 3;
                return r.first;
            }
        }

        if (this._ctx.lastTopicTag && this._ctx.topicTTL > 0) {
            this._ctx.topicTTL -= 1;
            const remembered = rules.find(r => r.tag === this._ctx.lastTopicTag);
            if (this._ctx.topicTTL === 0) this._ctx.lastTopicTag = null;
            return remembered ? remembered.follow : '';
        }
        return '';
    },
    evaluateTrajectory(score) {
        const prev = this._ctx.lastScore;
        let status = 'steady';

        if (prev !== null && prev <= -2 && score >= prev + 2) {
            status = 'improving';
        }
        if (score < 0) {
            this._ctx.negStreak += 1;
        } else {
            this._ctx.negStreak = 0;
        }
        this._ctx.lastScore = score;
        this._ctx.turnCount += 1;

        if (status === 'improving') {
            return {
                status,
                negStreak: this._ctx.negStreak,
                hint: this.pickFresh([
                    'ฟังดูเหมือนใจเริ่มเบาลงจากเมื่อกี้บ้างแล้วนะครับ 🌤️',
                    'ดีใจจังเลยครับที่เหมือนอารมณ์เริ่มคลี่คลายลงบ้างแล้ว 💛'
                ])
            };
        }
        return { status, negStreak: this._ctx.negStreak, hint: '' };
    },
    getTimeEmpathy(period, level) {
        if (level !== 'heavy_neg' && level !== 'mild_neg') return '';
        const map = {
            morning: ['เพิ่งเริ่มวันแท้ๆ ก็เจอเรื่องหนักซะแล้ว ค่อยๆ ตั้งหลักนะครับ ☀️', 'ช่วงเช้าถ้ามันตึงมาก พักจิบน้ำสักอึกก่อนลุยต่อนะครับ ☀️'],
            afternoon: ['ช่วงบ่ายแบบนี้พลังมักจะเริ่มตก แวะพักสายตาสักแป๊บนะครับ 🌤️', 'บ่ายๆ ล้าหน่อยเป็นเรื่องธรรมดาเลยครับ ค่อยๆ ไปทีละเคสนะ 🌤️'],
            evening: ['ลุยงานมาทั้งวันแล้ว เย็นนี้ได้เวลาค่อยๆ วางเรื่องงานลงนะครับ 🌆', 'เหนื่อยมาทั้งวันแล้วนะ กลับไปพักให้เต็มที่เลยครับ 🌆'],
            night: ['ดึกป่านนี้แล้วยังต้องสู้กับงานอยู่เลย เหนื่อยหน่อยนะครับ 🌙', 'อยู่เวรดึกแบบนี้ร่างกายล้าคูณสองเลย ดูแลตัวเองด้วยนะครับ 🌙']
        };
        return this.pickFresh(map[period] || []);
    },
    getOpenPrompt(level, period, negStreak) {
        if (negStreak >= 3) return '';
        if (this._ctx.turnCount % 2 === 0) return '';

        if (level === 'heavy_neg' || level === 'mild_neg') {
            const pool = [
                'ตอนนี้มีส่วนไหนที่กวนใจที่สุด เล่าให้ฟังเพิ่มได้นะครับ',
                'อยากให้ช่วยรับฟังเฉยๆ หรืออยากลองพักหายใจสักรอบไหมครับ'
            ];
            if (period === 'evening' || period === 'night') {
                pool.push('เลิกเวรรอบนี้มีแพลนหาอะไรอร่อยๆ ฮีลใจไหมครับ');
            }
            return `<div class="text-[11px] text-slate-500 mt-1">💬 ${this.pickFresh(pool)}</div>`;
        }
        if (level === 'strong_pos' || level === 'mild_pos') {
            return `<div class="text-[11px] text-slate-500 mt-1">💬 ${this.pickFresh([
                'มีเรื่องไหนที่ทำให้ยิ้มได้มากที่สุดในวันนี้ครับ',
                'เก็บโมเมนต์ดีๆ นี้ไว้เล่าให้ฟังอีกได้เสมอนะครับ'
            ])}</div>`;
        }
        return '';
    },
    getPetFlavor(species) {
        const alias = { 'แมว': 'cat', 'ชิบะ': 'shiba', 'กระต่าย': 'rabbit', 'หมี': 'bear', 'เพนกวิน': 'penguin' };
        const key = alias[species] || species;
        const map = {
            cat: ['นั่งคลอเคลียอยู่ข้างๆ นะครับ 🐱', 'เอาอุ้งเท้านุ่มๆ ตบไหล่เบาๆ นะครับ 🐾'],
            shiba: ['กระดิกหางส่งกำลังใจให้สุดแรงเลยครับ 🐕', 'ยืนเฝ้าเป็นเพื่อนอยู่ตรงนี้ไม่ไปไหนนะครับ 🦴'],
            rabbit: ['ยื่นหูนุ่มๆ รอฟังเงียบๆ ตรงนี้นะครับ 🐰', 'อยู่เป็นเพื่อนเบาๆ ตรงนี้เสมอนะครับ 🥕'],
            bear: ['ขอกอดอุ่นๆ แน่นๆ ทีนึงนะครับ 🐻', 'พิงไหล่พักสักแป๊บได้เลยนะครับ 🍯'],
            penguin: ['เดินเตาะแตะมาอยู่เป็นเพื่อนตรงนี้นะครับ 🐧', 'ส่งลมเย็นๆ ให้ใจสบายขึ้นนะครับ ❄️']
        };
        return this.pickFresh(map[species] || ['อยู่เป็นเพื่อนตรงนี้เสมอนะครับ ✨']);
    },
    detectStyle(rawText) {
        const raw = String(rawText || '').trim();
        const isShort = raw.length > 0 && raw.length < 15;
        const isPlayful = /(555+|ฮ่าๆ|อิอิ|ง่า|ง่ะ|อ่ะ|แง|เย้|ชิล|จ้า|ค้าบ)/i.test(raw);
        return { isShort, isPlayful };
    },
    getDayVibe() {
        const dow = getSystemDateObj().getDay();
        const vibes = {
            0: 'วันอาทิตย์พักผ่อนให้เต็มที่เลยนะครับ ☀️',
            1: 'วันจันทร์อาจจะหนืดๆ หน่อย ค่อยๆ วอร์มเครื่องนะครับ 🔋',
            2: 'วันอังคารแล้ว ผ่านด่านวันจันทร์มาได้เก่งมาก! 💪',
            3: 'กลางสัปดาห์แล้ว อีกนิดเดียวก็ใกล้สุดสัปดาห์แล้วครับ 🌿',
            4: 'วันพฤหัสแล้ว อดทนอีกวันเดียวก็วันศุกร์แล้วนะ ✨',
            5: 'วันศุกร์แห่งชาติ! ลุยอีกนิดก็ได้พักแล้วครับ 🎉',
            6: 'วันเสาร์แล้ว สู้ๆ ครึ่งวันเช้า/เวรวันหยุดนะครับ 🌤️'
        };
        return vibes[dow] || '';
    },
    composeEmpathyReply(rawText, sentiment, pet) {
        const score = typeof sentiment?.score === 'number' ? sentiment.score : 0;
        const level = sentiment?.level || 'neutral';
        const period = this.getTimeMood().period;
        const style = this.detectStyle(rawText);
        const mirror = this.extractMirror(rawText);
        const traj = this.evaluateTrajectory(score);
        const timeHint = (mirror || style.isShort) ? '' : this.getTimeEmpathy(period, level);
        const flavor = this.getPetFlavor(pet?.species || pet?.speciesName);
        const openPrompt = style.isShort ? '' : this.getOpenPrompt(level, period, traj.negStreak);
        const petName = escapeHTML(pet?.name || 'น้อง Xray');

        if (style.isPlayful && score >= 0) {
            const funOpen = this.pickFresh([
                '5555 อารมณ์ดีแบบนี้ค่อยหายห่วงหน่อยครับ! 😄',
                'งุ้ยยย พลังบวกมาเต็มเลยนะครับเนี่ย ✨',
                `ฟังแล้ว ${petName} ยิ้มตามเลยครับ ฮ่าๆ 💛`
            ]);
            return this.compose([funOpen, ` ${flavor}`]);
        }

        if (traj.status === 'improving') {
            const core = this.pickFresh([
                'ค่อยๆ พักใจแบบนี้ต่อไปนะครับ ไม่ต้องรีบเลย',
                `แค่เห็นคุณเบาใจขึ้น ${petName} ก็อุ่นใจตามแล้วครับ`
            ]);
            return this.compose([traj.hint, ` ${core} ${flavor}`, openPrompt]);
        }

        if (traj.negStreak >= 3 && (level === 'heavy_neg' || level === 'mild_neg')) {
            const quiet = this.pickFresh([
                `ไม่ต้องอธิบายอะไรเพิ่มก็ได้นะครับ 🫂 ตอนนี้ ${petName} แค่นั่งอยู่เป็นเพื่อนเงียบๆ ตรงนี้ก็พอแล้ว`,
                `พักวางทุกอย่างไว้ตรงนี้ก่อนนะ 🤍 ไม่ต้องพยายามโอเคในทันทีก็ได้ครับ`
            ]);
            return this.compose([quiet, `<br>${timeHint || mirror || 'ค่อยๆ หายใจช้าๆ ไปด้วยกันนะ'} ${flavor}`]);
        }

        if (level === 'heavy_neg') {
            const open = this.pickFresh([
                'รับรู้ได้เลยครับว่าตอนนี้ข้างในมันหนักมากจริงๆ 🫂',
                'กอดแน่นๆ เลยนะครับ 🤍 เจอหนักขนาดนี้คุณอดทนเก่งมากแล้ว',
                'วางทุกอย่างลงตรงนี้ก่อนนะครับ 🌿 ไม่ต้องฝืนเข้มแข็งตลอดเวลาก็ได้'
            ]);
            const core = this.pickFresh([
                'ความรู้สึกนี้มันมีเหตุผลทั้งหมดเลยนะ ไม่ต้องรีบหายก็ได้ ค่อยๆ หายใจไปด้วยกันครับ',
                'วันนี้แค่ประคองตัวให้ผ่านไปได้ก็เก่งมากแล้วครับ อย่าใจร้ายกับตัวเองเลยนะ',
                'ถ้าตอนนี้มันตื้อไปหมด แวะพักวางหน้าจอสัก 1 นาทีแล้วจิบน้ำอุ่นๆ ก่อนไหมครับ'
            ]);
            const ctxLine = mirror || timeHint;
            return this.compose([open, ctxLine ? ` ${ctxLine}` : '', `<br>${core} ${flavor}`, openPrompt]);
        }

        if (level === 'mild_neg') {
            const open = this.pickFresh([
                'อื้อๆ เข้าใจเลยครับ 🫧',
                'ฟังแล้วรับรู้ได้เลยครับว่าวันนี้อาจจะหน่วงๆ หน่อย 🤍',
                `ขอบคุณที่เล่าให้ ${petName} ฟังนะครับ 🌿`
            ]);
            const core = this.pickFresh([
                'ระบายออกมาให้หมดได้เลยนะ ไม่ต้องเก็บไว้คนเดียวครับ',
                'ค่อยๆ จัดการทีละอย่างนะ อะไรที่ยังแก้ตอนนี้ไม่ได้ พักวางไว้ก่อนครับ',
                'อย่างน้อยตอนนี้ก็มีพื้นที่ปลอดภัยให้คุณได้พักใจแล้วนะ'
            ]);
            const ctxLine = mirror || timeHint;
            return this.compose([open, ctxLine ? ` ${ctxLine}` : '', ` ${core} ${flavor}`, openPrompt]);
        }

        if (level === 'strong_pos' || level === 'mild_pos') {
            const open = this.pickFresh([
                'ดีใจจังเลยครับที่ได้ยินแบบนั้น! 💛',
                'อบอุ่นใจตามเลยครับ ☀️',
                'ยอดเยี่ยมมากเลยครับ! ✨'
            ]);
            const core = this.pickFresh([
                'อย่าลืมขอบคุณตัวเองด้วยนะ คุณเก่งกว่าที่คิดเยอะเลย',
                'เก็บความรู้สึกดีๆ ตรงนี้ไว้เป็นพลังใจสำหรับวันต่อๆ ไปนะครับ',
                `แค่เห็นคุณสบายใจขึ้น ${petName} ก็แฮปปี้สุดๆ แล้วครับ`
            ]);
            return this.compose([open, ` ${core} ${flavor}`, openPrompt]);
        }

        const open = this.pickFresh([
            `อื้อๆ ${petName} ฟังอยู่ครับ!`,
            'จริงเหรอครับเนี่ย เล่าต่อได้เลยนะ 😊',
            `${petName} ตั้งใจฟังอยู่ตรงนี้ครับ`
        ]);
        return this.compose([open, mirror ? ` ${mirror}` : '', ` ${flavor}`]);
    },
    compose(parts) {
        return parts.filter(Boolean).join('');
    }
};