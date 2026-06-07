const db     = require("./index");
const bcrypt = require("bcryptjs");

async function seed() {
  // ── Users ──────────────────────────────────────────────────
  await db.asyncExec(`
    INSERT OR IGNORE INTO users (name, username, password, role, active) VALUES
    ('ناصر قحل',                  'nasser',  '${bcrypt.hashSync("pass1234",10)}', 'admin',   1),
    ('د. مدير المختبر',           'manager', '${bcrypt.hashSync("pass1234",10)}', 'manager', 1),
    ('فني المختبر — وردية صباحية','tech1',   '${bcrypt.hashSync("pass1234",10)}', 'tech',    1),
    ('فني المختبر — وردية مسائية','tech2',   '${bcrypt.hashSync("pass1234",10)}', 'tech',    0)
  `);
  console.log("✓ Users seeded");

  // ── Inventory ───────────────────────────────────────────────
  const invCount = await db.asyncGet("SELECT COUNT(*) as n FROM inventory");
  if (invCount.n === 0) {
    const items = [
      ["Glucose Liquicolor","جلوكوز","chemistry","Human",8,3,"كيت","2026-09-15","ثلاجة الكواشف"],
      ["Uric acid Liquicolor","حمض اليوريك","chemistry","Human",2,3,"كيت","2026-07-10","ثلاجة الكواشف"],
      ["Auto-Bilirubin T","بيليروبين كلي","chemistry","Human",5,2,"كيت","2026-10-20","ثلاجة الكواشف"],
      ["Auto-Bilirubin D","بيليروبين مباشر","chemistry","Human",4,2,"كيت","2026-08-25","ثلاجة الكواشف"],
      ["Urea LiquiUV","يوريا","chemistry","Human",6,3,"كيت","2026-11-01","ثلاجة الكواشف"],
      ["GOT IFCC MOD (AST)","إنزيم AST","chemistry","Human",3,2,"كيت","2026-09-30","ثلاجة الكواشف"],
      ["GPT IFCC MOD (ALT)","إنزيم ALT","chemistry","Human",3,2,"كيت","2026-09-30","ثلاجة الكواشف"],
      ["Alkaline phosphatase","فوسفاتاز قلوي","chemistry","Human",4,2,"كيت","2026-10-15","ثلاجة الكواشف"],
      ["Cholesterol Liquicolor","كوليسترول","chemistry","Human",7,3,"كيت","2026-12-01","ثلاجة الكواشف"],
      ["Triglyceride Liquicolor","دهون ثلاثية","chemistry","Human",6,3,"كيت","2026-11-15","ثلاجة الكواشف"],
      ["HDL Liquicolor","كوليسترول HDL","chemistry","Human",5,2,"كيت","2026-10-01","ثلاجة الكواشف"],
      ["a.Amylase Liquicolor","أميليز","chemistry","Human",3,2,"كيت","2026-08-10","ثلاجة الكواشف"],
      ["Total protein Liquicolor","بروتين كلي","chemistry","Human",4,2,"كيت","2026-09-20","ثلاجة الكواشف"],
      ["Calcium Liquicolor","كالسيوم","chemistry","Human",5,2,"كيت","2026-11-10","ثلاجة الكواشف"],
      ["Iron Liquicolor","حديد","chemistry","Human",2,2,"كيت","2026-07-25","ثلاجة الكواشف"],
      ["Albumin Liquicolor","ألبومين","chemistry","Human",4,2,"كيت","2026-10-05","ثلاجة الكواشف"],
      ["Auto-Creatinine","كرياتينين","chemistry","Human",6,3,"كيت","2026-11-20","ثلاجة الكواشف"],
      ["Creatinine enzyme","كرياتينين إنزيمي","chemistry","Human",3,2,"كيت","2026-10-10","ثلاجة الكواشف"],
      ["Serodos for Humastar","معاير سيرودوس","chemistry","Human",4,2,"علبة","2027-01-01","المخزن"],
      ["Serodos Plus Humastar","سيرودوس بلس","chemistry","Human",3,2,"علبة","2027-01-15","المخزن"],
      ["Autocal for Humastar","معاير أوتوكال","chemistry","Human",3,2,"علبة","2027-02-01","المخزن"],
      ["Special wash solution","محلول غسيل خاص","chemistry","Human",5,2,"كيس","2027-06-01","المخزن"],
      ["Wash additive Humastar","مضاف غسيل","chemistry","Human",4,2,"زجاجة","2027-04-01","المخزن"],
      ["Cuvette clean Humastar","منظف خلايا","chemistry","Human",3,1,"زجاجة","2027-03-01","المخزن"],
      ["Diluent (CBC)","مخفّف CBC","chemistry","Human",6,2,"جالون","2027-05-01","المخزن"],
      ["Lyse (CBC)","مُحلِّل CBC","chemistry","Human",4,2,"زجاجة","2027-02-01","المخزن"],
      ["Cleaner (CBC)","منظّف CBC","chemistry","Human",5,2,"زجاجة","2027-03-01","المخزن"],
      ["Control for CBC","كنترول CBC","chemistry","Human",3,2,"علبة","2026-08-01","ثلاجة الكواشف"],
      ["Comber 10","كومبر 10","chemistry","-",2,1,"علبة","2026-09-01","المخزن"],
      ["Semen diluting fluid","سائل تخفيف للسائل المنوي","chemistry","-",3,2,"زجاجة","2027-01-01","المخزن"],
      ["H.Pylori (ABON)","هيليكوباكتر ABON","rapid","ABON",50,20,"اختبار","2026-08-01","درج الكواشف"],
      ["H.Pylori (OnSite)","هيليكوباكتر OnSite","rapid","OnSite",30,15,"اختبار","2026-09-15","درج الكواشف"],
      ["H.Pylori in stool","هيليكوباكتر براز","rapid","-",25,10,"اختبار","2026-07-20","درج الكواشف"],
      ["Malaria","ملاريا","rapid","-",20,10,"اختبار","2026-07-15","درج الكواشف"],
      ["RPR / Syphilis","زهري RPR","rapid","-",5,3,"علبة","2026-10-01","ثلاجة 2"],
      ["Dengue Ag","حمى الضنك Ag","rapid","-",15,8,"اختبار","2026-09-01","درج الكواشف"],
      ["Dengue Ab","حمى الضنك Ab","rapid","-",12,8,"اختبار","2026-10-01","درج الكواشف"],
      ["Dengue Ag/Ab combo","ضنك مركّب","rapid","-",10,8,"اختبار","2026-11-01","درج الكواشف"],
      ["Pregnancy (ABON)","حمل ABON","rapid","ABON",100,30,"اختبار","2026-12-01","درج 2"],
      ["Pregnancy (OnSite)","حمل OnSite","rapid","OnSite",80,30,"اختبار","2027-01-01","درج 2"],
      ["Troponin I","تروبونين I","rapid","-",20,10,"اختبار","2026-11-01","ثلاجة 2"],
      ["Occult Blood","دم خفي","rapid","-",25,10,"اختبار","2026-09-15","درج 2"],
      ["HCV/HBsAg/HIV (Elisa)","فيروسات Elisa","rapid","Wantai",3,2,"كيت","2026-08-20","ثلاجة 2"],
      ["HCV/HIV/HBsAg (rapid)","فيروسات سريع","rapid","-",40,20,"اختبار","2026-10-15","درج 2"],
      ["CRP","بروتين تفاعلي C","rapid","-",8,4,"علبة","2026-07-20","ثلاجة 2"],
      ["ASOT","أسوت ASOT","rapid","-",6,4,"علبة","2026-08-30","ثلاجة 2"],
      ["RF (Rheumatoid)","عامل روماتويدي","rapid","-",5,3,"علبة","2026-09-01","ثلاجة 2"],
      ["Blood group A/B/D","فصائل الدم","rapid","-",4,3,"علبة","2027-01-01","ثلاجة 2"],
      ["Anti Human Globulin","أضداد جلوبيولين","rapid","-",3,2,"علبة","2026-12-01","ثلاجة 2"],
      ["Brucella M+A","بروسيلا M+A","rapid","-",5,3,"علبة","2026-10-20","ثلاجة 2"],
      ["Widal paratyphi","وايدل","rapid","-",4,2,"علبة","2026-11-01","ثلاجة 2"],
      ["TSH Kit","TSH","hormones","CLIA",1,1,"كيت","2026-07-05","ثلاجة الهرمونات"],
      ["FT3 Kit","FT3","hormones","CLIA",2,1,"كيت","2026-09-10","ثلاجة الهرمونات"],
      ["FT4 Kit","FT4","hormones","CLIA",2,1,"كيت","2026-09-15","ثلاجة الهرمونات"],
      ["VitD Kit","فيتامين د","hormones","CLIA",3,1,"كيت","2026-10-01","ثلاجة الهرمونات"],
      ["HCG Kit","HCG","hormones","CLIA",2,1,"كيت","2026-12-01","ثلاجة الهرمونات"],
      ["VitB12 Kit","فيتامين ب12","hormones","CLIA",2,1,"كيت","2026-08-20","ثلاجة الهرمونات"],
      ["Prolactin Kit","برولاكتين","hormones","CLIA",2,1,"كيت","2026-11-01","ثلاجة الهرمونات"],
      ["LH Kit","هرمون LH","hormones","CLIA",2,1,"كيت","2026-12-01","ثلاجة الهرمونات"],
      ["FSH Kit","هرمون FSH","hormones","CLIA",2,1,"كيت","2026-12-15","ثلاجة الهرمونات"],
      ["Ferritin Kit","فيريتين","hormones","CLIA",1,1,"كيت","2026-07-30","ثلاجة الهرمونات"],
      ["F. Testosterone","تستوستيرون حر","hormones","CLIA",1,1,"كيت","2026-08-15","ثلاجة الهرمونات"],
      ["T. Testosterone","تستوستيرون كلي","hormones","CLIA",2,1,"كيت","2026-09-01","ثلاجة الهرمونات"],
      ["Estradiol (E2)","استراديول E2","hormones","CLIA",1,1,"كيت","2026-08-10","ثلاجة الهرمونات"],
      ["Progesterone","بروجستيرون","hormones","CLIA",2,1,"كيت","2026-10-15","ثلاجة الهرمونات"],
      ["Cuvette (X3)","كيوفيت X3","hormones","-",5,2,"علبة","2028-01-01","المخزن"],
      ["Starter solution","محلول ستارتر","hormones","-",3,1,"زجاجة","2027-06-01","ثلاجة الهرمونات"],
      ["Cuvette (800)","كيوفيت 800","hormones","-",4,2,"علبة","2028-01-01","المخزن"],
      ["EDTA tube child 3ml","EDTA أطفال 3مل","tubes","-",200,100,"أنبوب","2027-06-01","المخزن"],
      ["EDTA vacutainer 4ml","EDTA 4مل","tubes","-",150,100,"أنبوب","2027-08-01","المخزن"],
      ["Heparin vacutainer 4ml","هيبارين 4مل","tubes","-",80,50,"أنبوب","2027-05-01","المخزن"],
      ["Gel yellow 4.5ml","جل أصفر 4.5مل","tubes","-",120,100,"أنبوب","2027-07-01","المخزن"],
      ["Plain red cap","سادة غطاء أحمر","tubes","-",100,60,"أنبوب","2027-06-01","المخزن"],
      ["Citrate vacutainer","سيترات","tubes","-",50,30,"أنبوب","2027-04-01","المخزن"],
      ["ESR tubes (blue)","أنابيب ترسيب","tubes","-",60,30,"أنبوب","2027-03-01","المخزن"],
      ["Green needle","إبرة خضراء","tubes","-",8,4,"علبة","2028-01-01","المخزن"],
      ["Scalp vein set (green)","فراشة خضراء","tubes","-",5,3,"علبة","2028-01-01","المخزن"],
      ["Holder (one use)","حامل أنبوب","tubes","-",200,100,"قطعة","2030-01-01","المخزن"],
      ["Blood Agar","وسط دم","microbiology","-",20,10,"طبق","2026-08-01","ثلاجة الأوساط"],
      ["Chocolate Agar","وسط شوكولاتة","microbiology","-",15,10,"طبق","2026-08-01","ثلاجة الأوساط"],
      ["CLED Agar","وسط CLED","microbiology","-",20,10,"طبق","2026-08-15","ثلاجة الأوساط"],
      ["XLD Agar","وسط XLD","microbiology","-",10,8,"طبق","2026-09-01","ثلاجة الأوساط"],
      ["Nutrient Agar","وسط مغذٍّ","microbiology","-",15,8,"طبق","2026-09-01","ثلاجة الأوساط"],
      ["Mueller Hinton Agar","مولر هينتون","microbiology","-",25,15,"طبق","2026-09-15","ثلاجة الأوساط"],
      ["MacConkey Agar","ماكونكي","microbiology","-",18,10,"طبق","2026-10-01","ثلاجة الأوساط"],
      ["SS Agar","وسط SS","microbiology","-",12,8,"طبق","2026-10-01","ثلاجة الأوساط"],
      ["Antibiotic discs set","أقراص مضادات حيوية","microbiology","-",5,3,"صندوق","2026-10-15","ثلاجة الأوساط"],
      ["Giemsa stain","صبغة جيمسا","microbiology","-",3,2,"زجاجة","2027-01-01","المخزن"],
      ["Gram stain set","صبغة جرام","microbiology","-",2,2,"طقم","2027-03-01","المخزن"],
      ["Reagent Pack Humalyte+5","ريجنت باك هيوماليت","electrolyte","Human",3,1,"كيت","2026-09-01","ثلاجة الكواشف"],
      ["QC solution Humalyte","محلول ضبط جودة","electrolyte","Human",2,1,"علبة","2026-08-01","ثلاجة الكواشف"],
      ["Weekly cleaning Humalyte","تنظيف أسبوعي","electrolyte","Human",2,1,"زجاجة","2027-01-01","المخزن"],
      ["K-filling solution","محلول تعبئة K","electrolyte","Human",1,1,"زجاجة","2026-10-01","المخزن"],
      ["Glycohemoglobin Kit 100t","كيت HbA1c (100 فحص)","hba1c","BioHermes",4.5,2,"كيت","2026-08-15","ثلاجة 5"],
      ["HbA1c Control Low+High","كنترول HbA1c","hba1c","BioHermes",2,1,"BOX/10","2026-07-20","ثلاجة 5"],
      ["Yellow Tips","رؤوس صفراء","supplies","-",5,3,"علبة","2029-01-01","المخزن"],
      ["Blue Tips","رؤوس زرقاء","supplies","-",4,3,"علبة","2029-01-01","المخزن"],
      ["Vinyl Gloves","قفازات فينيل","supplies","-",3,5,"علبة","2028-01-01","المخزن"],
      ["Polyethylene Gloves","قفازات بولي","supplies","-",6,4,"علبة","2028-01-01","المخزن"],
      ["Inoculation loops","حلقات زرع","supplies","-",4,3,"علبة","2029-01-01","المخزن"],
      ["Glass Slides","شرائح زجاجية","supplies","-",6,3,"علبة","2030-01-01","المخزن"],
      ["Cover glass","غطاء شرائح","supplies","-",4,2,"علبة","2030-01-01","المخزن"],
      ["ICare Lancet","لانست ICare","supplies","ICare",8,4,"علبة","2028-06-01","درج 3"],
      ["Eppendorf tubes","أنابيب أبندورف","supplies","-",8,3,"علبة","2030-01-01","المخزن"],
      ["Urine container","حاوية بول","supplies","-",200,100,"قطعة","2028-01-01","المخزن"],
      ["Sterile urine container","حاوية بول معقّمة","supplies","-",100,50,"قطعة","2028-01-01","المخزن"],
      ["Distilled water","ماء مقطر","supplies","-",10,5,"لتر","2028-01-01","المخزن"],
      ["Mask N95","كمامة N95","supplies","-",2,5,"علبة","2027-06-01","المخزن"],
      ["Spill Kit","طقم احتواء انسكاب","supplies","-",3,2,"طقم","2027-01-01","المخزن"],
      ["Tourniquet","رباط ضاغط","supplies","-",10,5,"قطعة","2028-01-01","درج 3"],
      ["Urine bags pediatric","أكياس بول أطفال","supplies","-",50,20,"قطعة","2027-06-01","المخزن"],
    ];
    for (const r of items) {
      await db.asyncRun(
        "INSERT INTO inventory (name,ar,cat,brand,qty,min,unit,exp,loc) VALUES (?,?,?,?,?,?,?,?,?)",
        r[0],r[1],r[2],r[3],r[4],r[5],r[6],r[7],r[8]
      );
    }
    console.log("✓ Inventory seeded");
  }

  // ── Devices ─────────────────────────────────────────────────
  await db.asyncExec(`
    INSERT OR IGNORE INTO devices (id,name,loc,type) VALUES
    (1,'ثلاجة حفظ الكواشف (1)',    'مختبر الكيمياء',      'تبريد'),
    (2,'ثلاجة الأوساط الميكروبية', 'قسم الميكروبيولوجي',  'تبريد'),
    (3,'محلل الكيمياء Humastar 100','مختبر الكيمياء',      'محلل'),
    (4,'جهاز تحليل الدم CBC',       'مختبر أمراض الدم',    'محلل'),
    (5,'كابينة السلامة الحيوية',    'قسم الميكروبيولوجي',  'سلامة'),
    (6,'محلل الإلكتروليت Humalyte +5','مختبر الكيمياء',    'محلل'),
    (7,'جهاز السكر التراكمي HbA1c', 'مختبر الكيمياء',      'محلل')
  `);
  console.log("✓ Devices seeded");

  // ── Inspection items ─────────────────────────────────────────
  await db.asyncExec(`
    INSERT OR IGNORE INTO inspection_items (id,item,section,device_id,reads) VALUES
    (1,'قياس وتسجيل حرارة ثلاجة الكواشف (2–8°م)','الأجهزة والتبريد',1,1),
    (2,'قياس حرارة ثلاجة الأوساط الميكروبية','الأجهزة والتبريد',2,1),
    (3,'تشغيل ومعايرة جهاز CBC اليومية','الأجهزة',4,1),
    (4,'تشغيل كنترول الكيمياء (Serodos)','ضبط الجودة',3,1),
    (5,'فحص الأصناف القريبة من الانتهاء','المخزون',NULL,0),
    (6,'التأكد من مخزون أنابيب السحب','المخزون',NULL,0),
    (7,'نظافة وتعقيم مناطق العمل','السلامة والنظافة',NULL,0),
    (8,'فحص مخزون مستلزمات الوقاية (PPE)','السلامة',NULL,0),
    (9,'التأكد من جاهزية كابينة السلامة الحيوية','السلامة',5,0),
    (10,'تفريغ وتنظيف حاويات النفايات الطبية','السلامة والنظافة',NULL,0)
  `);
  console.log("✓ Inspection items seeded");

  // ── Maintenance ──────────────────────────────────────────────
  await db.asyncExec(`
    INSERT OR IGNORE INTO maintenance (id,eq,type,status,date,next,tech,cost) VALUES
    (1,'محلل الكيمياء Humastar 100','وقائية','مكتمل','2026-06-01','2026-09-01','م. محمد العمري',500),
    (2,'محلل الإلكتروليت Humalyte +5','تصحيحية','تحت التنفيذ','2026-06-03',NULL,'م. علي الشهري',800),
    (3,'جهاز تحليل الدم CBC','وقائية','مجدول','2026-06-12','2026-09-12',NULL,0),
    (4,'جهاز HbA1c BioHermes','تصحيحية','مؤجل','2026-05-28','2026-06-15','م. فيصل القحطاني',1200),
    (5,'ثلاجة حفظ الكواشف (1)','وقائية','مكتمل','2026-05-25','2026-08-25','م. محمد العمري',300),
    (6,'جهاز الطرد المركزي (8)','وقائية','مجدول','2026-06-20','2026-09-20',NULL,0),
    (7,'كابينة السلامة الحيوية','معايرة','مكتمل','2026-05-15','2026-11-15','جهة خارجية معتمدة',1500)
  `);
  console.log("✓ Maintenance seeded");

  // ── Orders ───────────────────────────────────────────────────
  const admin = await db.asyncGet("SELECT id FROM users WHERE username='nasser'");
  const adminId = admin?.id;
  await db.asyncExec(`
    INSERT OR IGNORE INTO orders (order_num,title,items_count,status,total,by_user,created_at) VALUES
    ('PO-2026-018','طلب مواد السكر التراكمي HbA1c',3,'معتمد',2250,${adminId},'2026-06-01'),
    ('PO-2026-019','طلب أنابيب وأدوات سحب',5,'بانتظار الاعتماد',890,${adminId},'2026-06-04'),
    ('PO-2026-017','طلب الهرمونات الشهري (CLIA)',8,'معتمد',9500,${adminId},'2026-05-28'),
    ('PO-2026-016','طلب كواشف الكيمياء Humastar',12,'تم الاستلام',3400,${adminId},'2026-05-20'),
    ('PO-2026-015','طلب مستلزمات سلامة (كمامات/قفازات)',4,'مرفوض',1200,${adminId},'2026-05-12')
  `);
  console.log("✓ Orders seeded");

  console.log("\n✅ Database ready! Default password: pass1234");
}

seed().catch((err) => { console.error("Seed failed:", err.message); process.exit(1); });
