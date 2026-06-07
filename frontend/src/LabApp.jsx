import { useState, useMemo } from "react";
import {
  LayoutDashboard, Package, AlertTriangle, ShoppingCart, Wrench,
  ClipboardCheck, FileBarChart, Bell, Settings, Search, Plus,
  ChevronDown, CheckCircle2, XCircle, Clock, TrendingUp, TrendingDown,
  Activity, Users, LogOut, Calendar, Eye, AlertCircle, Download,
  X, Thermometer, ShieldCheck, FlaskConical, ArrowUpRight, Filter,
  CircleDot, Camera, FileText, ChevronLeft, Droplet, Microscope,
  Beaker, ClipboardList, MapPin, Menu, Lock, Check, Trash2, UserCog,
  KeyRound, Database, Save, Pencil, Minus, History, ArrowDownLeft, Cpu
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, Legend, RadialBarChart, RadialBar
} from "recharts";

/* ============================================================
   نظام إدارة عمليات المختبر — مجمع الأمل الطبي
   ============================================================ */

const TODAY = new Date(); // تاريخ اليوم الفعلي
const daysLeft = (d) => Math.ceil((new Date(d) - TODAY) / 86400000);

const expiryTier = (n) => {
  if (n < 0) return { label: "منتهي", color: "#7F1D1D", bg: "#FEE2E2" };
  if (n <= 7) return { label: "حرج (≤7 أيام)", color: "#DC2626", bg: "#FEE2E2" };
  if (n <= 15) return { label: "خطر (≤15 يوم)", color: "#EA580C", bg: "#FFEDD5" };
  if (n <= 30) return { label: "تنبيه (≤30 يوم)", color: "#CA8A04", bg: "#FEF9C3" };
  if (n <= 60) return { label: "متابعة (≤60 يوم)", color: "#2563EB", bg: "#DBEAFE" };
  if (n <= 90) return { label: "مراقبة (≤90 يوم)", color: "#0891B2", bg: "#CFFAFE" };
  return { label: "سليم", color: "#059669", bg: "#D1FAE5" };
};

const stockTier = (qty, min) => {
  if (qty <= 0) return { label: "نافد", color: "#7F1D1D", bg: "#FEE2E2" };
  if (qty <= min) return { label: "منخفض", color: "#DC2626", bg: "#FEE2E2" };
  if (qty <= min * 1.5) return { label: "تحذير", color: "#CA8A04", bg: "#FEF9C3" };
  return { label: "كافٍ", color: "#059669", bg: "#D1FAE5" };
};

const CATS = {
  chemistry:   { name: "كيمياء حيوية (Humastar)", short: "كيمياء", color: "#3B82F6", icon: FlaskConical },
  rapid:       { name: "اختبارات سريعة ومصلية", short: "سريعة", color: "#F59E0B", icon: Activity },
  hormones:    { name: "هرمونات ومناعة (CLIA)", short: "هرمونات", color: "#8B5CF6", icon: Beaker },
  tubes:       { name: "أنابيب وأدوات سحب", short: "أنابيب", color: "#EF4444", icon: Droplet },
  microbiology:{ name: "ميكروبيولوجي وأوساط", short: "ميكرو", color: "#10B981", icon: Microscope },
  electrolyte: { name: "محلل الإلكتروليت (Humalyte)", short: "إلكتروليت", color: "#06B6D4", icon: Thermometer },
  hba1c:       { name: "السكر التراكمي HbA1c", short: "HbA1c", color: "#F97316", icon: Droplet },
  supplies:    { name: "مستلزمات عامة وسلامة", short: "مستلزمات", color: "#64748B", icon: Package },
};

const INV = [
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
].map((r, i) => ({ id: i + 1, name: r[0], ar: r[1], cat: r[2], brand: r[3], qty: r[4], min: r[5], unit: r[6], exp: r[7], loc: r[8] }));

const MAINT = [
  { id: 1, eq: "محلل الكيمياء Humastar 100", type: "وقائية", status: "مكتمل", date: "2026-06-01", next: "2026-09-01", tech: "م. محمد العمري", cost: 500 },
  { id: 2, eq: "محلل الإلكتروليت Humalyte +5", type: "تصحيحية", status: "تحت التنفيذ", date: "2026-06-03", next: "—", tech: "م. علي الشهري", cost: 800 },
  { id: 3, eq: "جهاز تحليل الدم CBC", type: "وقائية", status: "مجدول", date: "2026-06-12", next: "2026-09-12", tech: "—", cost: 0 },
  { id: 4, eq: "جهاز HbA1c BioHermes", type: "تصحيحية", status: "مؤجل", date: "2026-05-28", next: "2026-06-15", tech: "م. فيصل القحطاني", cost: 1200 },
  { id: 5, eq: "ثلاجة حفظ الكواشف (1)", type: "وقائية", status: "مكتمل", date: "2026-05-25", next: "2026-08-25", tech: "م. محمد العمري", cost: 300 },
  { id: 6, eq: "جهاز الطرد المركزي (8)", type: "وقائية", status: "مجدول", date: "2026-06-20", next: "2026-09-20", tech: "—", cost: 0 },
  { id: 7, eq: "كابينة السلامة الحيوية", type: "معايرة", status: "مكتمل", date: "2026-05-15", next: "2026-11-15", tech: "جهة خارجية معتمدة", cost: 1500 },
];

const ORDERS = [
  { id: "PO-2026-018", title: "طلب مواد السكر التراكمي HbA1c", items: 3, status: "معتمد", date: "2026-06-01", total: 2250, by: "ناصر قحل", appr: "مدير المختبر" },
  { id: "PO-2026-019", title: "طلب أنابيب وأدوات سحب", items: 5, status: "بانتظار الاعتماد", date: "2026-06-04", total: 890, by: "فني المختبر", appr: "—" },
  { id: "PO-2026-017", title: "طلب الهرمونات الشهري (CLIA)", items: 8, status: "معتمد", date: "2026-05-28", total: 9500, by: "ناصر قحل", appr: "مدير المختبر" },
  { id: "PO-2026-016", title: "طلب كواشف الكيمياء Humastar", items: 12, status: "تم الاستلام", date: "2026-05-20", total: 3400, by: "ناصر قحل", appr: "مدير المختبر" },
  { id: "PO-2026-015", title: "طلب مستلزمات سلامة (كمامات/قفازات)", items: 4, status: "مرفوض", date: "2026-05-12", total: 1200, by: "فني المختبر", appr: "مدير المختبر" },
];

const INSPECT_TEMPLATE = [
  { id: 1, item: "قياس وتسجيل حرارة ثلاجة الكواشف (2–8°م)", section: "الأجهزة والتبريد", deviceId: 1, val: "4.2°م", ok: true, reads: true },
  { id: 2, item: "قياس حرارة ثلاجة الأوساط الميكروبية", section: "الأجهزة والتبريد", deviceId: 2, val: "5.0°م", ok: true, reads: true },
  { id: 3, item: "تشغيل ومعايرة جهاز CBC اليومية", section: "الأجهزة", deviceId: 4, val: "ضمن الحدود", ok: true, reads: true },
  { id: 4, item: "تشغيل كنترول الكيمياء (Serodos)", section: "ضبط الجودة", deviceId: 3, val: "ضمن الحدود", ok: true, reads: true },
  { id: 5, item: "فحص الأصناف القريبة من الانتهاء", section: "المخزون", deviceId: null, val: "5 أصناف ≤30 يوم", ok: false, reads: false },
  { id: 6, item: "التأكد من مخزون أنابيب السحب", section: "المخزون", deviceId: null, val: "كافٍ", ok: true, reads: false },
  { id: 7, item: "نظافة وتعقيم مناطق العمل", section: "السلامة والنظافة", deviceId: null, val: "تم", ok: true, reads: false },
  { id: 8, item: "فحص مخزون مستلزمات الوقاية (PPE)", section: "السلامة", deviceId: null, val: "كمامات N95 منخفضة", ok: false, reads: false },
  { id: 9, item: "التأكد من جاهزية كابينة السلامة الحيوية", section: "السلامة", deviceId: 5, val: "جاهزة", ok: true, reads: false },
  { id: 10, item: "تفريغ وتنظيف حاويات النفايات الطبية", section: "السلامة والنظافة", deviceId: null, val: "تم", ok: true, reads: false },
];

const DEVICES_SEED = [
  { id: 1, name: "ثلاجة حفظ الكواشف (1)", loc: "مختبر الكيمياء", type: "تبريد" },
  { id: 2, name: "ثلاجة الأوساط الميكروبية", loc: "قسم الميكروبيولوجي", type: "تبريد" },
  { id: 3, name: "محلل الكيمياء Humastar 100", loc: "مختبر الكيمياء", type: "محلل" },
  { id: 4, name: "جهاز تحليل الدم CBC", loc: "مختبر أمراض الدم", type: "محلل" },
  { id: 5, name: "كابينة السلامة الحيوية", loc: "قسم الميكروبيولوجي", type: "سلامة" },
  { id: 6, name: "محلل الإلكتروليت Humalyte +5", loc: "مختبر الكيمياء", type: "محلل" },
  { id: 7, name: "جهاز السكر التراكمي HbA1c", loc: "مختبر الكيمياء", type: "محلل" },
];

const fmtSAR = (n) => new Intl.NumberFormat("ar-SA").format(n) + " ر.س";

/* ============================================================
   نموذج الصلاحيات (RBAC)
   ============================================================ */
const ROLES = [
  { id: "admin",   name: "مدير النظام",            color: "#7C3AED", icon: ShieldCheck,   locked: true,  desc: "صلاحية كاملة على كل الوحدات والإعدادات وإدارة المستخدمين" },
  { id: "manager", name: "مدير المختبر",            color: "#0891B2", icon: FlaskConical,  locked: false, desc: "إدارة العمليات واعتماد الطلبات والجولات وعرض التقارير" },
  { id: "tech",    name: "المستخدم العادي (فني)",   color: "#64748B", icon: Users,         locked: false, desc: "إدخال البيانات اليومية وتقديم الطلبات دون صلاحية اعتماد" },
];

const MODULES = [
  { id: "dashboard",   name: "لوحة التحكم",                  icon: LayoutDashboard, actions: [["view", "عرض اللوحة"]] },
  { id: "inventory",   name: "المخزون والمواد",              icon: Package,         actions: [["view","عرض الأصناف"],["add","إضافة صنف"],["edit","تعديل صنف"],["delete","حذف صنف"],["issue","صرف/إضافة كمية"],["export","تصدير"]] },
  { id: "expiry",      name: "تواريخ الانتهاء",              icon: Clock,           actions: [["view","عرض اللوحة"],["export","تصدير تقرير"]] },
  { id: "orders",      name: "الطلبات والمشتريات",           icon: ShoppingCart,    actions: [["view","عرض الطلبات"],["create","إنشاء طلب"],["approve","اعتماد/رفض"],["export","تصدير"]] },
  { id: "maintenance", name: "الصيانة",                      icon: Wrench,          actions: [["view","عرض السجل"],["create","إنشاء أمر صيانة"],["edit","تعديل/إغلاق"]] },
  { id: "inspect",     name: "التشيك اليومي",                icon: ClipboardCheck,  actions: [["view","عرض الجولات"],["fill","تسجيل جولة"],["approve","اعتماد الجولة"]] },
  { id: "reports",     name: "التقارير",                     icon: FileBarChart,    actions: [["view","عرض التقارير"],["export","تصدير PDF/Excel"]] },
  { id: "users",       name: "المستخدمون والصلاحيات",        icon: Users,           actions: [["view","عرض المستخدمين"],["manage","إدارة كاملة للصلاحيات"]] },
  { id: "settings",    name: "إعدادات النظام والنسخ الاحتياطي", icon: Settings,     actions: [["view","عرض الإعدادات"],["manage","التحكم والنسخ الاحتياطي"]] },
];

// منح افتراضية لكل دور (مدير النظام دائماً كل الصلاحيات)
const DEFAULT_GRANTS = {
  manager: {
    dashboard: ["view"],
    inventory: ["view", "add", "edit", "issue", "export"],
    expiry: ["view", "export"],
    orders: ["view", "create", "approve", "export"],
    maintenance: ["view", "create", "edit"],
    inspect: ["view", "fill", "approve"],
    reports: ["view", "export"],
    users: ["view"],
    settings: [],
  },
  tech: {
    dashboard: ["view"],
    inventory: ["view", "issue"],
    expiry: ["view"],
    orders: ["view", "create"],
    maintenance: ["view"],
    inspect: ["view", "fill"],
    reports: [],
    users: [],
    settings: [],
  },
};

function buildPerms() {
  const p = {};
  ROLES.forEach((r) => {
    p[r.id] = {};
    MODULES.forEach((m) => {
      p[r.id][m.id] = {};
      m.actions.forEach(([a]) => {
        p[r.id][m.id][a] = r.id === "admin" ? true : (DEFAULT_GRANTS[r.id]?.[m.id] || []).includes(a);
      });
    });
  });
  return p;
}

/* ============================================================
   مكونات مساعدة
   ============================================================ */
function Badge({ color, bg, children, dot }) {
  return (
    <span style={{ background: bg, color }} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap">
      {dot && <span style={{ background: color }} className="w-1.5 h-1.5 rounded-full" />}
      {children}
    </span>
  );
}

function Toggle({ on, onClick, disabled, color = "#0891B2" }) {
  return (
    <button onClick={onClick} disabled={disabled}
      style={{ background: on ? color : "#CBD5E1", opacity: disabled ? 0.65 : 1, cursor: disabled ? "not-allowed" : "pointer" }}
      className="relative w-11 h-6 rounded-full transition shrink-0">
      <span style={{ right: on ? 2 : 22, top: 2 }} className="absolute w-5 h-5 rounded-full bg-white shadow transition-all grid place-items-center">
        {disabled && on && <Lock size={10} className="text-slate-400" />}
      </span>
    </button>
  );
}

function KPI({ icon: Icon, label, value, sub, accent, trend }) {
  return (
    <div className="kpi">
      <div className="flex items-start justify-between">
        <div style={{ background: accent + "1A", color: accent }} className="w-11 h-11 rounded-xl grid place-items-center"><Icon size={22} strokeWidth={2.2} /></div>
        {trend !== undefined && (
          <span className={`text-xs font-bold flex items-center gap-0.5 ${trend >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
            {trend >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}{Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="mt-3 text-3xl font-black text-slate-800 tabular-nums">{value}</div>
      <div className="text-sm font-bold text-slate-600 mt-0.5">{label}</div>
      {sub && <div className="text-xs text-slate-400 mt-1">{sub}</div>}
    </div>
  );
}

function SectionTitle({ icon: Icon, title, desc, action }) {
  return (
    <div className="flex items-end justify-between mb-6 flex-wrap gap-3">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-600 grid place-items-center"><Icon size={22} /></div>
        <div>
          <h1 className="text-2xl font-black text-slate-800">{title}</h1>
          {desc && <p className="text-sm text-slate-500 mt-0.5">{desc}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

/* ============================================================
   الشاشات
   ============================================================ */
function Dashboard({ go, can, inv }) {
  const enriched = inv.map((x) => ({ ...x, dl: daysLeft(x.exp) }));
  const expiring90 = enriched.filter((x) => x.dl >= 0 && x.dl <= 90);
  const expiring30 = enriched.filter((x) => x.dl >= 0 && x.dl <= 30);
  const lowStock = inv.filter((x) => x.qty <= x.min);
  const openMaint = MAINT.filter((m) => m.status !== "مكتمل");
  const pendingOrders = ORDERS.filter((o) => o.status === "بانتظار الاعتماد");
  const openFindings = INSPECT_TEMPLATE.filter((i) => !i.ok);
  const consumption = [
    { m: "يناير", كيمياء: 45, سريعة: 120, هرمونات: 28 }, { m: "فبراير", كيمياء: 52, سريعة: 98, هرمونات: 31 },
    { m: "مارس", كيمياء: 48, سريعة: 135, هرمونات: 36 }, { m: "أبريل", كيمياء: 60, سريعة: 145, هرمونات: 33 },
    { m: "مايو", كيمياء: 55, سريعة: 110, هرمونات: 41 }, { m: "يونيو", كيمياء: 38, سريعة: 72, هرمونات: 24 },
  ];
  const catCount = Object.keys(CATS).map((k) => ({ name: CATS[k].short, value: inv.filter((x) => x.cat === k).length, color: CATS[k].color }));
  const readiness = Math.round(((INSPECT_TEMPLATE.length - openFindings.length) / INSPECT_TEMPLATE.length) * 100);

  return (
    <>
      <SectionTitle icon={LayoutDashboard} title="لوحة التحكم" desc="نظرة شاملة على الجاهزية التشغيلية للمختبر — مجمع الأمل الطبي" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <KPI icon={Package} label="إجمالي الأصناف" value={inv.length} sub={`موزّعة على ${Object.keys(CATS).length} أقسام`} accent="#3B82F6" trend={4} />
        <KPI icon={AlertTriangle} label="أصناف منخفضة المخزون" value={lowStock.length} sub="تحتاج إعادة طلب" accent="#EF4444" trend={-8} />
        <KPI icon={Clock} label="قريبة من الانتهاء (≤90 يوم)" value={expiring90.length} sub={`منها ${expiring30.length} خلال 30 يوم`} accent="#F59E0B" trend={6} />
        <KPI icon={Wrench} label="صيانة مفتوحة" value={openMaint.length} sub={`${pendingOrders.length} طلب بانتظار الاعتماد`} accent="#8B5CF6" />
      </div>
      <div className="grid lg:grid-cols-3 gap-5 mb-5">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4"><h3 className="font-black text-slate-700">معدل الاستهلاك الشهري حسب القسم</h3><Badge color="#0891B2" bg="#CFFAFE">آخر 6 أشهر</Badge></div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={consumption} margin={{ right: 10, left: -15 }}>
              <defs>{["#3B82F6", "#F59E0B", "#8B5CF6"].map((c, i) => (<linearGradient key={i} id={`g${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={c} stopOpacity={0.35} /><stop offset="100%" stopColor={c} stopOpacity={0.02} /></linearGradient>))}</defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
              <XAxis dataKey="m" tick={{ fontSize: 12, fontFamily: "Cairo" }} stroke="#94A3B8" /><YAxis tick={{ fontSize: 11 }} stroke="#94A3B8" />
              <Tooltip contentStyle={{ fontFamily: "Cairo", borderRadius: 12, border: "1px solid #E2E8F0", fontSize: 13 }} /><Legend wrapperStyle={{ fontFamily: "Cairo", fontSize: 12 }} />
              <Area type="monotone" dataKey="كيمياء" stroke="#3B82F6" fill="url(#g0)" strokeWidth={2.5} /><Area type="monotone" dataKey="سريعة" stroke="#F59E0B" fill="url(#g1)" strokeWidth={2.5} /><Area type="monotone" dataKey="هرمونات" stroke="#8B5CF6" fill="url(#g2)" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="card p-5 flex flex-col">
          <h3 className="font-black text-slate-700 mb-1">الجاهزية التشغيلية اليوم</h3><p className="text-xs text-slate-400 mb-2">نسبة بنود التشيك المنجزة دون ملاحظات</p>
          <div className="flex-1 grid place-items-center relative">
            <ResponsiveContainer width="100%" height={180}><RadialBarChart innerRadius="72%" outerRadius="100%" data={[{ value: readiness, fill: readiness >= 80 ? "#10B981" : readiness >= 60 ? "#F59E0B" : "#EF4444" }]} startAngle={90} endAngle={-270}><RadialBar background={{ fill: "#F1F5F9" }} dataKey="value" cornerRadius={20} /></RadialBarChart></ResponsiveContainer>
            <div className="absolute text-center"><div className="text-4xl font-black text-slate-800">{readiness}%</div><div className="text-xs text-slate-400 mt-1">{openFindings.length} ملاحظة مفتوحة</div></div>
          </div>
          {can("inspect", "view") && <button onClick={() => go("inspect")} className="btn-ghost mt-2 w-full justify-center">عرض جولة التشيك <ChevronLeft size={16} /></button>}
        </div>
      </div>
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4"><h3 className="font-black text-slate-700 flex items-center gap-2"><Bell size={18} className="text-amber-500" /> التنبيهات النشطة</h3><Badge color="#DC2626" bg="#FEE2E2" dot>{lowStock.length + expiring30.length + openFindings.length} تنبيه</Badge></div>
          <div className="space-y-2.5 max-h-[300px] overflow-auto pl-1">
            {expiring30.slice(0, 4).map((x) => { const t = expiryTier(x.dl); return (
              <div key={"e" + x.id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition">
                <div style={{ background: t.bg, color: t.color }} className="w-9 h-9 rounded-lg grid place-items-center shrink-0"><Clock size={17} /></div>
                <div className="flex-1 min-w-0"><div className="font-bold text-sm text-slate-700 truncate">{x.ar} — <span className="text-slate-400 font-medium">{x.name}</span></div><div className="text-xs text-slate-400">ينتهي خلال {x.dl} يوم · {x.loc}</div></div>
                <Badge color={t.color} bg={t.bg}>{x.dl} يوم</Badge>
              </div>); })}
            {lowStock.slice(0, 3).map((x) => { const s = stockTier(x.qty, x.min); return (
              <div key={"s" + x.id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition">
                <div style={{ background: s.bg, color: s.color }} className="w-9 h-9 rounded-lg grid place-items-center shrink-0"><AlertTriangle size={17} /></div>
                <div className="flex-1 min-w-0"><div className="font-bold text-sm text-slate-700 truncate">{x.ar} — <span className="text-slate-400 font-medium">{x.name}</span></div><div className="text-xs text-slate-400">المتوفر {x.qty} {x.unit} · الحد الأدنى {x.min}</div></div>
                <Badge color={s.color} bg={s.bg}>{s.label}</Badge>
              </div>); })}
          </div>
        </div>
        <div className="card p-5">
          <h3 className="font-black text-slate-700 mb-2">توزيع الأصناف على الأقسام</h3>
          <ResponsiveContainer width="100%" height={180}><PieChart><Pie data={catCount} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={2}>{catCount.map((c, i) => <Cell key={i} fill={c.color} />)}</Pie><Tooltip contentStyle={{ fontFamily: "Cairo", borderRadius: 12, fontSize: 13 }} /></PieChart></ResponsiveContainer>
          <div className="grid grid-cols-2 gap-1.5 mt-2">{catCount.map((c) => (<div key={c.name} className="flex items-center gap-1.5 text-xs text-slate-600"><span style={{ background: c.color }} className="w-2.5 h-2.5 rounded-full" /> {c.name} <span className="text-slate-400 font-bold mr-auto">{c.value}</span></div>))}</div>
        </div>
      </div>
    </>
  );
}

function Inventory({ can, inv, setInv, moves, setMoves }) {
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [view, setView] = useState("items"); // items | log
  const [edit, setEdit] = useState(null);      // الصنف قيد التعديل
  const [move, setMove] = useState(null);       // الصنف قيد حركة المخزون
  const list = useMemo(() => inv.filter((x) => (cat === "all" || x.cat === cat) && (!q || x.name.toLowerCase().includes(q.toLowerCase()) || x.ar.includes(q))), [inv, cat, q]);

  const saveEdit = (form) => {
    setInv((p) => p.map((x) => x.id === form.id ? { ...x, ar: form.ar, name: form.name, brand: form.brand, qty: Number(form.qty), min: Number(form.min), unit: form.unit, loc: form.loc, exp: form.exp } : x));
    setEdit(null);
  };
  const applyMove = (item, type, amount, note) => {
    const amt = Number(amount);
    const before = item.qty;
    const after = type === "issue" ? Math.max(0, before - amt) : before + amt;
    setInv((p) => p.map((x) => x.id === item.id ? { ...x, qty: after } : x));
    setMoves((p) => [{ id: Date.now(), itemId: item.id, item: item.ar, name: item.name, type, amount: amt, before, after, unit: item.unit, note: note || (type === "issue" ? "صرف" : "إضافة/استلام"), by: currentUser?.name || "مستخدم", date: new Date().toISOString().slice(0, 10) }, ...p]);
    setMove(null);
  };

  return (
    <>
      <SectionTitle icon={Package} title="إدارة المواد والمخزون" desc={`${inv.length} صنف مُدار · تعديل ودخول وخروج موثّق`}
        action={can("inventory", "add") && <button onClick={() => setEdit({ id: 0, ar: "", name: "", brand: "-", qty: 0, min: 1, unit: "كيت", loc: "المخزن", exp: "2027-01-01", cat: "chemistry", isNew: true })} className="btn-primary"><Plus size={17} /> إضافة صنف</button>} />

      {/* تبويبات الأصناف / سجل الحركات */}
      <div className="flex gap-2 mb-4">
        {[["items", "الأصناف", Package], ["log", "سجل الحركات", History]].map(([id, label, Icon]) => (
          <button key={id} onClick={() => setView(id)} style={view === id ? { background: "#0891B2", color: "#fff" } : {}} className="px-4 py-2 rounded-xl text-sm font-bold border border-slate-200 bg-white text-slate-600 hover:border-slate-300 transition flex items-center gap-2">
            <Icon size={16} /> {label}{id === "log" && moves.length > 0 && <span className="bg-cyan-100 text-cyan-700 text-[10px] font-black px-1.5 py-0.5 rounded-full">{moves.length}</span>}
          </button>
        ))}
      </div>

      {view === "items" ? (
        <>
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <div className="relative"><Search size={17} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="بحث بالاسم العربي أو الإنجليزي…" className="search" /></div>
            <div className="flex flex-wrap gap-1.5">{[{ id: "all", short: "الكل", color: "#334155" }, ...Object.keys(CATS).map((k) => ({ id: k, ...CATS[k] }))].map((c) => (<button key={c.id} onClick={() => setCat(c.id)} style={cat === c.id ? { background: c.color, color: "#fff", borderColor: c.color } : {}} className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 text-slate-600 bg-white hover:border-slate-300 transition">{c.short}</button>))}</div>
          </div>
          <div className="card overflow-hidden"><div className="overflow-x-auto"><table className="w-full text-sm">
            <thead><tr className="bg-slate-50 text-slate-500 text-xs">{["الصنف", "القسم", "العلامة", "المتوفر", "الحد الأدنى", "حالة المخزون", "الانتهاء", "الموقع", can("inventory", "edit") || can("inventory", "issue") ? "إجراءات" : ""].filter(Boolean).map((h) => (<th key={h} className="text-right font-bold px-4 py-3 whitespace-nowrap">{h}</th>))}</tr></thead>
            <tbody>{list.map((x) => { const s = stockTier(x.qty, x.min); const t = expiryTier(daysLeft(x.exp)); const C = CATS[x.cat]; return (
              <tr key={x.id} className="border-t border-slate-100 hover:bg-cyan-50/30 transition">
                <td className="px-4 py-3"><div className="font-bold text-slate-700">{x.ar}</div><div className="text-xs text-slate-400">{x.name}</div></td>
                <td className="px-4 py-3"><Badge color={C.color} bg={C.color + "1A"}>{C.short}</Badge></td>
                <td className="px-4 py-3 text-slate-500 text-xs">{x.brand}</td>
                <td className="px-4 py-3 font-black text-slate-700 tabular-nums">{x.qty} <span className="text-xs font-normal text-slate-400">{x.unit}</span></td>
                <td className="px-4 py-3 text-slate-500 tabular-nums">{x.min}</td>
                <td className="px-4 py-3"><Badge color={s.color} bg={s.bg} dot>{s.label}</Badge></td>
                <td className="px-4 py-3"><div className="flex flex-col"><span className="text-xs text-slate-600 tabular-nums">{x.exp}</span><span style={{ color: t.color }} className="text-[11px] font-bold">{t.label}</span></div></td>
                <td className="px-4 py-3 text-xs text-slate-500"><span className="flex items-center gap-1"><MapPin size={12} /> {x.loc}</span></td>
                {(can("inventory", "edit") || can("inventory", "issue")) && <td className="px-4 py-3"><div className="flex items-center gap-1.5">
                  {can("inventory", "issue") && <button onClick={() => setMove(x)} title="صرف / إضافة كمية" className="flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-lg bg-cyan-50 text-cyan-700 hover:bg-cyan-100 transition"><ArrowDownLeft size={14} /> صرف/إضافة</button>}
                  {can("inventory", "edit") && <button onClick={() => setEdit({ ...x })} title="تعديل" className="text-slate-400 hover:text-cyan-600 p-1"><Pencil size={16} /></button>}
                  {can("inventory", "delete") && <button onClick={() => { if (confirm(`حذف «${x.ar}»؟`)) setInv((p) => p.filter((i) => i.id !== x.id)); }} title="حذف" className="text-rose-400 hover:text-rose-600 p-1"><Trash2 size={15} /></button>}
                </div></td>}
              </tr>); })}</tbody>
          </table></div>{list.length === 0 && <div className="text-center py-10 text-slate-400">لا توجد أصناف مطابقة</div>}</div>
        </>
      ) : (
        <div className="card overflow-hidden">
          {moves.length === 0 ? (
            <div className="text-center py-12 text-slate-400"><History size={36} className="mx-auto mb-2 opacity-40" />لا توجد حركات بعد — جرّب «صرف/إضافة» على أي صنف.</div>
          ) : (
            <div className="overflow-x-auto"><table className="w-full text-sm">
              <thead><tr className="bg-slate-50 text-slate-500 text-xs">{["التاريخ", "الصنف", "نوع الحركة", "الكمية", "الرصيد قبل", "الرصيد بعد", "السبب", "بواسطة"].map((h) => (<th key={h} className="text-right font-bold px-4 py-3 whitespace-nowrap">{h}</th>))}</tr></thead>
              <tbody>{moves.map((m) => (
                <tr key={m.id} className="border-t border-slate-100 hover:bg-slate-50/50 transition">
                  <td className="px-4 py-3 text-slate-500 text-xs tabular-nums">{m.date}</td>
                  <td className="px-4 py-3"><div className="font-bold text-slate-700">{m.item}</div><div className="text-xs text-slate-400">{m.name}</div></td>
                  <td className="px-4 py-3">{m.type === "issue" ? <Badge color="#DC2626" bg="#FEE2E2" dot>صرف (خروج)</Badge> : <Badge color="#059669" bg="#D1FAE5" dot>إضافة (دخول)</Badge>}</td>
                  <td className="px-4 py-3 font-black tabular-nums" style={{ color: m.type === "issue" ? "#DC2626" : "#059669" }}>{m.type === "issue" ? "−" : "+"}{m.amount} <span className="text-xs font-normal text-slate-400">{m.unit}</span></td>
                  <td className="px-4 py-3 text-slate-400 tabular-nums">{m.before}</td>
                  <td className="px-4 py-3 font-bold text-slate-700 tabular-nums">{m.after}</td>
                  <td className="px-4 py-3 text-slate-600 text-xs">{m.note}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{m.by}</td>
                </tr>))}</tbody>
            </table></div>
          )}
        </div>
      )}

      {edit && <EditItemModal data={edit} onClose={() => setEdit(null)} onSave={saveEdit} />}
      {move && <MoveStockModal item={move} onClose={() => setMove(null)} onApply={applyMove} />}
    </>
  );
}

function EditItemModal({ data, onClose, onSave }) {
  const [f, setF] = useState(data);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const field = (label, k, type = "text") => (
    <div><label className="text-xs font-bold text-slate-600">{label}</label><input type={type} value={f[k]} onChange={(e) => set(k, e.target.value)} className="w-full mt-1 border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-cyan-500" style={{ fontFamily: "Cairo" }} /></div>
  );
  return (
    <div className="fixed inset-0 bg-black/40 z-50 grid place-items-center p-4 overflow-auto" onClick={onClose}>
      <div className="bg-white rounded-2xl p-6 w-full max-w-lg my-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4"><h3 className="font-black text-slate-800 text-lg flex items-center gap-2"><Pencil size={18} className="text-cyan-600" /> {f.isNew ? "إضافة صنف جديد" : "تعديل بيانات الصنف"}</h3><button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={20} /></button></div>
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">{field("الاسم بالعربي", "ar")}</div>
          <div className="col-span-2">{field("الاسم بالإنجليزي", "name")}</div>
          {field("العلامة التجارية", "brand")}
          <div><label className="text-xs font-bold text-slate-600">القسم</label><select value={f.cat} onChange={(e) => set("cat", e.target.value)} className="w-full mt-1 border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-cyan-500 font-bold text-slate-600" style={{ fontFamily: "Cairo" }}>{Object.keys(CATS).map((k) => <option key={k} value={k}>{CATS[k].short}</option>)}</select></div>
          {field("الكمية المتوفرة", "qty", "number")}
          {field("الحد الأدنى", "min", "number")}
          {field("الوحدة", "unit")}
          {field("الموقع", "loc")}
          <div className="col-span-2">{field("تاريخ الانتهاء", "exp", "date")}</div>
        </div>
        <div className="flex gap-2 justify-end mt-5"><button onClick={onClose} className="btn-ghost">إلغاء</button><button onClick={() => f.ar.trim() && onSave(f)} className="btn-primary"><Save size={16} /> حفظ</button></div>
      </div>
    </div>
  );
}

function MoveStockModal({ item, onClose, onApply }) {
  const [type, setType] = useState("issue");
  const [amount, setAmount] = useState(1);
  const [note, setNote] = useState("");
  const amt = Number(amount) || 0;
  const after = type === "issue" ? item.qty - amt : item.qty + amt;
  const invalid = amt <= 0 || (type === "issue" && amt > item.qty);
  return (
    <div className="fixed inset-0 bg-black/40 z-50 grid place-items-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-1"><h3 className="font-black text-slate-800 text-lg flex items-center gap-2"><ArrowDownLeft size={18} className="text-cyan-600" /> حركة مخزون</h3><button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={20} /></button></div>
        <p className="text-sm text-slate-500 mb-4">{item.ar} <span className="text-slate-400">· {item.name}</span></p>

        <div className="grid grid-cols-2 gap-2 mb-4">
          <button onClick={() => setType("issue")} style={type === "issue" ? { borderColor: "#DC2626", background: "#FEF2F2", color: "#DC2626" } : {}} className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl border-2 border-slate-200 text-slate-500 font-bold text-sm transition"><Minus size={16} /> صرف (خروج)</button>
          <button onClick={() => setType("add")} style={type === "add" ? { borderColor: "#059669", background: "#F0FDF4", color: "#059669" } : {}} className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl border-2 border-slate-200 text-slate-500 font-bold text-sm transition"><Plus size={16} /> إضافة (دخول)</button>
        </div>

        <div className="bg-slate-50 rounded-xl p-3 mb-4 flex items-center justify-around text-center">
          <div><div className="text-xs text-slate-400">المتوفر حالياً</div><div className="text-xl font-black text-slate-700 tabular-nums">{item.qty}</div></div>
          <ChevronLeft size={18} className="text-slate-300" />
          <div><div className="text-xs text-slate-400">الرصيد بعد الحركة</div><div className="text-xl font-black tabular-nums" style={{ color: invalid ? "#DC2626" : after <= item.min ? "#CA8A04" : "#059669" }}>{invalid ? "—" : after}</div></div>
        </div>

        <label className="text-xs font-bold text-slate-600">الكمية ({item.unit})</label>
        <input type="number" min="0" step="0.5" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full mt-1 mb-1 border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-cyan-500 tabular-nums" style={{ fontFamily: "Cairo" }} />
        {type === "issue" && amt > item.qty && <p className="text-xs text-rose-600 mb-2">الكمية المطلوب صرفها أكبر من المتوفر.</p>}

        <label className="text-xs font-bold text-slate-600 mt-2 block">السبب / ملاحظة</label>
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder={type === "issue" ? "مثال: سحب كت لتشغيل دفعة فحوصات" : "مثال: استلام طلب شراء PO-2026-018"} className="w-full mt-1 mb-5 border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-cyan-500" style={{ fontFamily: "Cairo" }} />

        <div className="flex gap-2 justify-end"><button onClick={onClose} className="btn-ghost">إلغاء</button><button disabled={invalid} onClick={() => onApply(item, type, amt, note)} style={invalid ? { opacity: 0.5, cursor: "not-allowed" } : {}} className="btn-primary"><Check size={16} /> تأكيد الحركة</button></div>
      </div>
    </div>
  );
}

function Expiry({ can, inv }) {
  const enriched = inv.map((x) => ({ ...x, dl: daysLeft(x.exp) })).filter((x) => x.dl <= 90).sort((a, b) => a.dl - b.dl);
  const tiers = [
    { key: "d7", label: "حرج — خلال 7 أيام", color: "#DC2626", bg: "#FEF2F2", test: (n) => n <= 7 },
    { key: "d15", label: "خطر — خلال 15 يوم", color: "#EA580C", bg: "#FFF7ED", test: (n) => n > 7 && n <= 15 },
    { key: "d30", label: "تنبيه — خلال 30 يوم", color: "#CA8A04", bg: "#FEFCE8", test: (n) => n > 15 && n <= 30 },
    { key: "d60", label: "متابعة — خلال 60 يوم", color: "#2563EB", bg: "#EFF6FF", test: (n) => n > 30 && n <= 60 },
    { key: "d90", label: "مراقبة — خلال 90 يوم", color: "#0891B2", bg: "#ECFEFF", test: (n) => n > 60 && n <= 90 },
  ];
  return (
    <>
      <SectionTitle icon={Clock} title="متابعة تواريخ الانتهاء" desc="تنبيهات تلقائية متدرجة قبل 90 / 60 / 30 / 15 / 7 يوم"
        action={can("expiry", "export") && <button className="btn-ghost"><Download size={16} /> تصدير تقرير</button>} />
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">{tiers.map((t) => { const n = enriched.filter((x) => t.test(x.dl)).length; return (<div key={t.key} style={{ background: t.bg, borderColor: t.color + "33" }} className="rounded-2xl border-2 p-4"><div className="text-3xl font-black tabular-nums" style={{ color: t.color }}>{n}</div><div className="text-xs font-bold text-slate-600 mt-1 leading-tight">{t.label}</div></div>); })}</div>
      <div className="space-y-6">{tiers.map((t) => { const items = enriched.filter((x) => t.test(x.dl)); if (!items.length) return null; return (
        <div key={t.key}>
          <div className="flex items-center gap-2 mb-3"><span style={{ background: t.color }} className="w-3 h-3 rounded-full" /><h3 className="font-black text-slate-700">{t.label}</h3><span style={{ background: t.color + "1A", color: t.color }} className="text-xs font-bold px-2 py-0.5 rounded-full">{items.length} صنف</span></div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{items.map((x) => { const C = CATS[x.cat]; return (
            <div key={x.id} style={{ borderRightColor: t.color }} className="card border-r-4 p-4 flex items-center gap-3">
              <div style={{ background: C.color + "1A", color: C.color }} className="w-10 h-10 rounded-xl grid place-items-center shrink-0"><C.icon size={20} /></div>
              <div className="flex-1 min-w-0"><div className="font-bold text-sm text-slate-700 truncate">{x.ar}</div><div className="text-xs text-slate-400 truncate">{x.name} · {x.loc}</div><div className="text-xs text-slate-500 mt-0.5 tabular-nums">ينتهي: {x.exp}</div></div>
              <div className="text-center shrink-0"><div style={{ color: t.color }} className="text-2xl font-black tabular-nums">{x.dl}</div><div className="text-[10px] text-slate-400 font-bold">يوم</div></div>
            </div>); })}</div>
        </div>); })}</div>
    </>
  );
}

function Orders({ can }) {
  const statusStyle = { "معتمد": { color: "#059669", bg: "#D1FAE5" }, "بانتظار الاعتماد": { color: "#CA8A04", bg: "#FEF9C3" }, "تم الاستلام": { color: "#2563EB", bg: "#DBEAFE" }, "مرفوض": { color: "#DC2626", bg: "#FEE2E2" } };
  return (
    <>
      <SectionTitle icon={ShoppingCart} title="الطلبات والمشتريات" desc="طلبات إلكترونية مع مسار اعتماد حسب الصلاحيات"
        action={can("orders", "create") && <button className="btn-primary"><Plus size={17} /> طلب جديد</button>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <KPI icon={ClipboardList} label="إجمالي الطلبات (الشهر)" value={ORDERS.length} accent="#3B82F6" />
        <KPI icon={Clock} label="بانتظار الاعتماد" value={ORDERS.filter((o) => o.status === "بانتظار الاعتماد").length} accent="#F59E0B" />
        <KPI icon={CheckCircle2} label="معتمدة" value={ORDERS.filter((o) => o.status === "معتمد").length} accent="#10B981" />
        <KPI icon={FileBarChart} label="قيمة المعتمد" value={fmtSAR(ORDERS.filter((o) => o.status === "معتمد").reduce((s, o) => s + o.total, 0))} accent="#8B5CF6" />
      </div>
      <div className="card overflow-hidden"><div className="overflow-x-auto"><table className="w-full text-sm">
        <thead><tr className="bg-slate-50 text-slate-500 text-xs">{["رقم الطلب", "الوصف", "الأصناف", "مقدّم الطلب", "التاريخ", "القيمة", "الحالة", "إجراءات"].map((h) => (<th key={h} className="text-right font-bold px-4 py-3 whitespace-nowrap">{h}</th>))}</tr></thead>
        <tbody>{ORDERS.map((o) => { const st = statusStyle[o.status]; const pending = o.status === "بانتظار الاعتماد"; return (
          <tr key={o.id} className="border-t border-slate-100 hover:bg-cyan-50/30 transition">
            <td className="px-4 py-3 font-mono font-bold text-cyan-700 text-xs">{o.id}</td>
            <td className="px-4 py-3 font-bold text-slate-700">{o.title}</td>
            <td className="px-4 py-3 text-slate-500 tabular-nums">{o.items}</td>
            <td className="px-4 py-3 text-slate-600 text-xs">{o.by}</td>
            <td className="px-4 py-3 text-slate-500 text-xs tabular-nums">{o.date}</td>
            <td className="px-4 py-3 font-black text-slate-700 tabular-nums whitespace-nowrap">{fmtSAR(o.total)}</td>
            <td className="px-4 py-3"><Badge color={st.color} bg={st.bg} dot>{o.status}</Badge></td>
            <td className="px-4 py-3">{pending && can("orders", "approve") ? (<div className="flex items-center gap-1.5"><button className="text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100">اعتماد</button><button className="text-xs font-bold px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100">رفض</button></div>) : (<button className="text-slate-400 hover:text-cyan-600"><Eye size={17} /></button>)}</td>
          </tr>); })}</tbody>
      </table></div></div>
    </>
  );
}

function Maintenance({ can }) {
  const statusStyle = { "مكتمل": { color: "#059669", bg: "#D1FAE5" }, "تحت التنفيذ": { color: "#2563EB", bg: "#DBEAFE" }, "مجدول": { color: "#7C3AED", bg: "#EDE9FE" }, "مؤجل": { color: "#DC2626", bg: "#FEE2E2" } };
  const upcoming = MAINT.filter((m) => m.next !== "—" && m.next !== "" && daysLeft(m.next) <= 30 && daysLeft(m.next) >= 0);
  return (
    <>
      <SectionTitle icon={Wrench} title="إدارة الصيانة" desc="صيانة وقائية وتصحيحية ومعايرة للأجهزة المخبرية"
        action={can("maintenance", "create") && <button className="btn-primary"><Plus size={17} /> أمر صيانة</button>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <KPI icon={Wrench} label="أوامر مفتوحة" value={MAINT.filter((m) => m.status !== "مكتمل").length} accent="#8B5CF6" />
        <KPI icon={CheckCircle2} label="مكتملة" value={MAINT.filter((m) => m.status === "مكتمل").length} accent="#10B981" />
        <KPI icon={Calendar} label="صيانة قادمة (≤30 يوم)" value={upcoming.length} accent="#F59E0B" />
        <KPI icon={FileBarChart} label="تكلفة الصيانة (الفترة)" value={fmtSAR(MAINT.reduce((s, m) => s + m.cost, 0))} accent="#3B82F6" />
      </div>
      <div className="card overflow-hidden"><div className="overflow-x-auto"><table className="w-full text-sm">
        <thead><tr className="bg-slate-50 text-slate-500 text-xs">{["الجهاز", "النوع", "الفني المسؤول", "تاريخ التنفيذ", "الصيانة القادمة", "التكلفة", "الحالة", can("maintenance", "edit") ? "إجراءات" : ""].filter(Boolean).map((h) => (<th key={h} className="text-right font-bold px-4 py-3 whitespace-nowrap">{h}</th>))}</tr></thead>
        <tbody>{MAINT.map((m) => { const st = statusStyle[m.status]; return (
          <tr key={m.id} className="border-t border-slate-100 hover:bg-cyan-50/30 transition">
            <td className="px-4 py-3 font-bold text-slate-700">{m.eq}</td>
            <td className="px-4 py-3"><Badge color="#475569" bg="#F1F5F9">{m.type}</Badge></td>
            <td className="px-4 py-3 text-slate-600 text-xs">{m.tech}</td>
            <td className="px-4 py-3 text-slate-500 text-xs tabular-nums">{m.date}</td>
            <td className="px-4 py-3 text-slate-500 text-xs tabular-nums">{m.next}</td>
            <td className="px-4 py-3 font-bold text-slate-700 tabular-nums whitespace-nowrap">{m.cost ? fmtSAR(m.cost) : "—"}</td>
            <td className="px-4 py-3"><Badge color={st.color} bg={st.bg} dot>{m.status}</Badge></td>
            {can("maintenance", "edit") && <td className="px-4 py-3"><button className="text-slate-400 hover:text-cyan-600"><Pencil size={15} /></button></td>}
          </tr>); })}</tbody>
      </table></div></div>
    </>
  );
}

function Inspection({ can }) {
  const editable = can("inspect", "fill");
  const [tab, setTab] = useState("round");
  const [checks, setChecks] = useState(INSPECT_TEMPLATE.map((i) => ({ ...i, done: true })));
  const [devices, setDevices] = useState(DEVICES_SEED);
  const [itemModal, setItemModal] = useState(null);
  const [devModal, setDevModal] = useState(null);

  const done = checks.filter((c) => c.done).length;
  const findings = checks.filter((c) => c.done && !c.ok).length;
  const pct = checks.length ? Math.round((done / checks.length) * 100) : 0;
  const sections = [...new Set(checks.map((c) => c.section))];
  const devName = (id) => devices.find((d) => d.id === id);

  const setReading = (id, v) => setChecks((p) => p.map((x) => x.id === id ? { ...x, val: v } : x));
  const setStatus = (id, ok) => setChecks((p) => p.map((x) => x.id === id ? { ...x, ok, done: true } : x));
  const toggleDone = (id) => setChecks((p) => p.map((x) => x.id === id ? { ...x, done: !x.done } : x));
  const delItem = (id) => setChecks((p) => p.filter((x) => x.id !== id));
  const saveItem = (f) => {
    if (f.id) setChecks((p) => p.map((x) => x.id === f.id ? { ...x, ...f } : x));
    else setChecks((p) => [...p, { ...f, id: Date.now(), done: false, ok: true }]);
    setItemModal(null);
  };
  const saveDev = (f) => {
    if (f.id) setDevices((p) => p.map((x) => x.id === f.id ? { ...x, ...f } : x));
    else setDevices((p) => [...p, { ...f, id: Date.now() }]);
    setDevModal(null);
  };
  const delDev = (id) => { setDevices((p) => p.filter((x) => x.id !== id)); setChecks((p) => p.map((x) => x.deviceId === id ? { ...x, deviceId: null } : x)); };

  return (
    <>
      <SectionTitle icon={ClipboardCheck} title="التشيك اليومي والجولات" desc={`جولة ${TODAY.toLocaleDateString("ar-SA")} · ${done}/${checks.length} بند منجز`}
        action={<div className="flex gap-2">
          {editable && tab === "round" && <button onClick={() => setItemModal({ id: 0, item: "", section: sections[0] || "عام", deviceId: null, val: "", reads: true, isNew: true })} className="btn-ghost"><Plus size={16} /> بند تشيك</button>}
          {editable && tab === "devices" && <button onClick={() => setDevModal({ id: 0, name: "", loc: "", type: "محلل", isNew: true })} className="btn-ghost"><Plus size={16} /> جهاز</button>}
          {can("inspect", "approve") && <button className="btn-primary"><CheckCircle2 size={17} /> اعتماد الجولة</button>}
        </div>} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <KPI icon={ClipboardCheck} label="نسبة إنجاز الجولة" value={pct + "%"} accent="#10B981" />
        <KPI icon={AlertCircle} label="ملاحظات مفتوحة" value={findings} sub="تحتاج إجراء تصحيحي" accent="#EF4444" />
        <KPI icon={CheckCircle2} label="بنود التشيك" value={checks.length} accent="#3B82F6" />
        <KPI icon={Cpu} label="الأجهزة المسجّلة" value={devices.length} accent="#8B5CF6" />
      </div>

      <div className="flex gap-2 mb-4">
        {[["round", "جولة اليوم", ClipboardCheck], ["devices", "الأجهزة ومواقعها", Cpu]].map(([id, label, Icon]) => (
          <button key={id} onClick={() => setTab(id)} style={tab === id ? { background: "#0891B2", color: "#fff" } : {}} className="px-4 py-2 rounded-xl text-sm font-bold border border-slate-200 bg-white text-slate-600 hover:border-slate-300 transition flex items-center gap-2"><Icon size={16} /> {label}</button>
        ))}
      </div>

      {!editable && <div className="mb-4 text-sm bg-slate-100 text-slate-500 rounded-xl px-4 py-3 flex items-center gap-2"><Eye size={16} /> أنت في وضع العرض فقط — لا تملك صلاحية التعديل بهذا الدور.</div>}

      {tab === "round" ? (
        sections.map((sec) => (
          <div key={sec} className="mb-5">
            <h3 className="font-black text-slate-700 mb-2 flex items-center gap-2"><CircleDot size={16} className="text-cyan-500" /> {sec}</h3>
            <div className="card divide-y divide-slate-100">{checks.filter((c) => c.section === sec).map((c) => {
              const dev = devName(c.deviceId);
              return (
                <div key={c.id} className="flex items-start gap-3 p-4 flex-wrap sm:flex-nowrap">
                  <button disabled={!editable} onClick={() => editable && toggleDone(c.id)} className={`w-6 h-6 rounded-lg grid place-items-center shrink-0 transition mt-0.5 ${c.done ? "bg-emerald-500 text-white" : "border-2 border-slate-300"} ${!editable ? "opacity-60 cursor-not-allowed" : ""}`}>{c.done && <CheckCircle2 size={16} />}</button>
                  <div className="flex-1 min-w-0">
                    <div className={`font-bold text-sm ${c.done ? "text-slate-700" : "text-slate-400"}`}>{c.item}</div>
                    {dev && <div className="text-xs text-slate-400 mt-1 flex items-center gap-2 flex-wrap"><span className="inline-flex items-center gap-1 bg-slate-100 rounded-full px-2 py-0.5"><Cpu size={11} /> {dev.name}</span><span className="inline-flex items-center gap-1 text-slate-500"><MapPin size={11} /> {dev.loc}</span></div>}
                    {c.reads && (
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-xs text-slate-400">القراءة:</span>
                        {editable
                          ? <input value={c.val} onChange={(e) => setReading(c.id, e.target.value)} placeholder="أدخل القراءة…" className="text-sm border border-slate-200 rounded-lg px-2.5 py-1 outline-none focus:border-cyan-500 w-40 tabular-nums" style={{ fontFamily: "Cairo" }} />
                          : <span className="text-sm font-bold text-slate-600">{c.val || "—"}</span>}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {editable ? (
                      <div className="flex rounded-lg overflow-hidden border border-slate-200">
                        <button onClick={() => setStatus(c.id, true)} style={c.ok && c.done ? { background: "#059669", color: "#fff" } : {}} className="text-xs font-bold px-2.5 py-1.5 text-slate-500 transition">مطابق</button>
                        <button onClick={() => setStatus(c.id, false)} style={!c.ok && c.done ? { background: "#DC2626", color: "#fff" } : {}} className="text-xs font-bold px-2.5 py-1.5 text-slate-500 border-r border-slate-200 transition">ملاحظة</button>
                      </div>
                    ) : (c.ok ? <Badge color="#059669" bg="#D1FAE5" dot>مطابق</Badge> : <Badge color="#DC2626" bg="#FEE2E2" dot>ملاحظة</Badge>)}
                    {editable && <button onClick={() => setItemModal({ ...c })} title="تعديل البند" className="text-slate-300 hover:text-cyan-600 p-1"><Pencil size={16} /></button>}
                    {editable && <button title="مرفق صورة" className="text-slate-300 hover:text-cyan-600 p-1"><Camera size={17} /></button>}
                    {editable && <button onClick={() => delItem(c.id)} title="حذف البند" className="text-rose-300 hover:text-rose-600 p-1"><Trash2 size={15} /></button>}
                  </div>
                </div>
              );
            })}</div>
          </div>
        ))
      ) : (
        <div className="card overflow-hidden"><div className="overflow-x-auto"><table className="w-full text-sm">
          <thead><tr className="bg-slate-50 text-slate-500 text-xs">{["الجهاز", "الموقع", "النوع", "بنود مرتبطة", editable ? "إجراءات" : ""].filter(Boolean).map((h) => <th key={h} className="text-right font-bold px-4 py-3 whitespace-nowrap">{h}</th>)}</tr></thead>
          <tbody>{devices.map((d) => {
            const linked = checks.filter((c) => c.deviceId === d.id).length;
            return (
              <tr key={d.id} className="border-t border-slate-100 hover:bg-cyan-50/30 transition">
                <td className="px-4 py-3"><div className="flex items-center gap-2"><div className="w-9 h-9 rounded-lg bg-violet-50 text-violet-600 grid place-items-center"><Cpu size={17} /></div><span className="font-bold text-slate-700">{d.name}</span></div></td>
                <td className="px-4 py-3 text-slate-600"><span className="inline-flex items-center gap-1"><MapPin size={13} className="text-slate-400" /> {d.loc}</span></td>
                <td className="px-4 py-3"><Badge color="#475569" bg="#F1F5F9">{d.type}</Badge></td>
                <td className="px-4 py-3 text-slate-500 tabular-nums">{linked} بند</td>
                {editable && <td className="px-4 py-3"><div className="flex items-center gap-1.5"><button onClick={() => setDevModal({ ...d })} className="text-slate-400 hover:text-cyan-600 p-1"><Pencil size={15} /></button><button onClick={() => { if (confirm(`حذف جهاز «${d.name}»؟`)) delDev(d.id); }} className="text-rose-300 hover:text-rose-600 p-1"><Trash2 size={15} /></button></div></td>}
              </tr>
            );
          })}</tbody>
        </table></div>{devices.length === 0 && <div className="text-center py-10 text-slate-400">لا توجد أجهزة مسجّلة</div>}</div>
      )}

      {itemModal && <InspectItemModal data={itemModal} sections={sections} devices={devices} onClose={() => setItemModal(null)} onSave={saveItem} />}
      {devModal && <DeviceModal data={devModal} onClose={() => setDevModal(null)} onSave={saveDev} />}
    </>
  );
}

function InspectItemModal({ data, sections, devices, onClose, onSave }) {
  const [f, setF] = useState(data);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  return (
    <div className="fixed inset-0 bg-black/40 z-50 grid place-items-center p-4 overflow-auto" onClick={onClose}>
      <div className="bg-white rounded-2xl p-6 w-full max-w-lg my-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4"><h3 className="font-black text-slate-800 text-lg flex items-center gap-2"><ClipboardCheck size={18} className="text-cyan-600" /> {f.isNew ? "إضافة بند تشيك" : "تعديل بند التشيك"}</h3><button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={20} /></button></div>
        <label className="text-xs font-bold text-slate-600">نص البند</label>
        <textarea value={f.item} onChange={(e) => set("item", e.target.value)} rows={2} placeholder="مثال: قياس وتسجيل حرارة ثلاجة الكواشف (2–8°م)" className="w-full mt-1 mb-3 border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-cyan-500 resize-none" style={{ fontFamily: "Cairo" }} />
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-slate-600">القسم / المجموعة</label>
            <input list="secList" value={f.section} onChange={(e) => set("section", e.target.value)} placeholder="اكتب أو اختر" className="w-full mt-1 border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-cyan-500" style={{ fontFamily: "Cairo" }} />
            <datalist id="secList">{sections.map((s) => <option key={s} value={s} />)}</datalist>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600">الجهاز المرتبط (اختياري)</label>
            <select value={f.deviceId || ""} onChange={(e) => set("deviceId", e.target.value ? Number(e.target.value) : null)} className="w-full mt-1 border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-cyan-500 font-bold text-slate-600" style={{ fontFamily: "Cairo" }}>
              <option value="">— بدون جهاز —</option>
              {devices.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
        </div>
        <label className="flex items-center gap-2 mt-4 cursor-pointer select-none">
          <input type="checkbox" checked={f.reads} onChange={(e) => set("reads", e.target.checked)} className="w-4 h-4 accent-cyan-600" />
          <span className="text-sm font-bold text-slate-600">هذا البند يتطلّب تسجيل قراءة (مثل درجة حرارة أو نتيجة)</span>
        </label>
        <div className="flex gap-2 justify-end mt-5"><button onClick={onClose} className="btn-ghost">إلغاء</button><button onClick={() => f.item.trim() && onSave(f)} className="btn-primary"><Save size={16} /> حفظ</button></div>
      </div>
    </div>
  );
}

function DeviceModal({ data, onClose, onSave }) {
  const [f, setF] = useState(data);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  return (
    <div className="fixed inset-0 bg-black/40 z-50 grid place-items-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4"><h3 className="font-black text-slate-800 text-lg flex items-center gap-2"><Cpu size={18} className="text-violet-600" /> {f.isNew ? "إضافة جهاز جديد" : "تعديل بيانات الجهاز"}</h3><button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={20} /></button></div>
        <label className="text-xs font-bold text-slate-600">اسم الجهاز</label>
        <input value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="مثال: محلل الكيمياء Humastar 100" className="w-full mt-1 mb-3 border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-cyan-500" style={{ fontFamily: "Cairo" }} />
        <label className="text-xs font-bold text-slate-600">موقع الجهاز</label>
        <input value={f.loc} onChange={(e) => set("loc", e.target.value)} placeholder="مثال: مختبر الكيمياء" className="w-full mt-1 mb-3 border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-cyan-500" style={{ fontFamily: "Cairo" }} />
        <label className="text-xs font-bold text-slate-600">نوع الجهاز</label>
        <select value={f.type} onChange={(e) => set("type", e.target.value)} className="w-full mt-1 mb-5 border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-cyan-500 font-bold text-slate-600" style={{ fontFamily: "Cairo" }}>
          {["محلل", "تبريد", "طرد مركزي", "سلامة", "قياس", "أخرى"].map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <div className="flex gap-2 justify-end"><button onClick={onClose} className="btn-ghost">إلغاء</button><button onClick={() => f.name.trim() && onSave(f)} className="btn-primary"><Save size={16} /> حفظ</button></div>
      </div>
    </div>
  );
}

function Reports({ can, inv }) {
  const enriched = inv.map((x) => ({ ...x, dl: daysLeft(x.exp) }));
  const cards = [
    { icon: Package, t: "تقرير المخزون الشامل", d: "حالة جميع الأصناف والكميات", color: "#3B82F6" },
    { icon: Clock, t: "تقرير الأصناف المنتهية", d: `${enriched.filter((x) => x.dl <= 30 && x.dl >= 0).length} صنف خلال 30 يوم`, color: "#F59E0B" },
    { icon: AlertTriangle, t: "تقرير النواقص", d: `${inv.filter((x) => x.qty <= x.min).length} صنف بحاجة لإعادة طلب`, color: "#EF4444" },
    { icon: Wrench, t: "سجل الصيانة الكامل", d: "أوامر العمل والتكاليف", color: "#8B5CF6" },
    { icon: ShoppingCart, t: "تقرير المشتريات", d: "الطلبات والقيم المعتمدة", color: "#10B981" },
    { icon: ClipboardCheck, t: "تقرير الجولات اليومية", d: "الالتزام والملاحظات", color: "#06B6D4" },
  ];
  const monthly = [{ m: "يناير", انتهت: 4, طُلبت: 12 }, { m: "فبراير", انتهت: 6, طُلبت: 9 }, { m: "مارس", انتهت: 3, طُلبت: 15 }, { m: "أبريل", انتهت: 7, طُلبت: 11 }, { m: "مايو", انتهت: 5, طُلبت: 14 }, { m: "يونيو", انتهت: 2, طُلبت: 8 }];
  return (
    <>
      <SectionTitle icon={FileBarChart} title="التقارير والتحليلات" desc="تقارير يومية وأسبوعية وشهرية وسنوية قابلة للتصدير" />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">{cards.map((c) => (
        <div key={c.t} className="card p-5 hover:shadow-lg transition cursor-pointer group">
          <div className="flex items-start justify-between"><div style={{ background: c.color + "1A", color: c.color }} className="w-11 h-11 rounded-xl grid place-items-center"><c.icon size={22} /></div><ArrowUpRight size={18} className="text-slate-300 group-hover:text-cyan-500 transition" /></div>
          <h3 className="font-black text-slate-700 mt-3">{c.t}</h3><p className="text-sm text-slate-400 mt-0.5">{c.d}</p>
          {can("reports", "export") && <div className="flex gap-2 mt-4"><button className="text-xs font-bold px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition flex items-center gap-1"><FileText size={13} /> PDF</button><button className="text-xs font-bold px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition flex items-center gap-1"><Download size={13} /> Excel</button></div>}
        </div>))}</div>
      <div className="card p-5">
        <h3 className="font-black text-slate-700 mb-4">المواد المنتهية مقابل المطلوبة — اتجاه شهري</h3>
        <ResponsiveContainer width="100%" height={260}><BarChart data={monthly} margin={{ right: 10, left: -15 }}><CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" /><XAxis dataKey="m" tick={{ fontSize: 12, fontFamily: "Cairo" }} stroke="#94A3B8" /><YAxis tick={{ fontSize: 11 }} stroke="#94A3B8" /><Tooltip contentStyle={{ fontFamily: "Cairo", borderRadius: 12, fontSize: 13 }} /><Legend wrapperStyle={{ fontFamily: "Cairo", fontSize: 12 }} /><Bar dataKey="طُلبت" fill="#06B6D4" radius={[6, 6, 0, 0]} /><Bar dataKey="انتهت" fill="#F59E0B" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer>
      </div>
    </>
  );
}

/* ===================== شاشة الصلاحيات (تفاعلية) ===================== */
function Permissions({ perms, setPerms, viewRole, setViewRole, canManage }) {
  const [tab, setTab] = useState("matrix");
  const [users, setUsers] = useState([
    { id: 1, name: "ناصر قحل", role: "admin", active: true },
    { id: 2, name: "د. مدير المختبر", role: "manager", active: true },
    { id: 3, name: "فني المختبر — وردية صباحية", role: "tech", active: true },
    { id: 4, name: "فني المختبر — وردية مسائية", role: "tech", active: false },
  ]);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState("tech");

  const toggle = (roleId, modId, action) => {
    if (!canManage || roleId === "admin") return;
    setPerms((p) => ({ ...p, [roleId]: { ...p[roleId], [modId]: { ...p[roleId][modId], [action]: !p[roleId][modId][action] } } }));
  };
  const countGrants = (roleId) => MODULES.reduce((s, m) => s + m.actions.filter(([a]) => perms[roleId][m.id][a]).length, 0);
  const totalActions = MODULES.reduce((s, m) => s + m.actions.length, 0);
  const roleMeta = (id) => ROLES.find((r) => r.id === id);

  return (
    <>
      <SectionTitle icon={KeyRound} title="الصلاحيات والمستخدمون" desc="نظام صلاحيات متدرّج — تحكّم كامل في من يفعل ماذا"
        action={tab === "users" && canManage && <button onClick={() => setShowAdd(true)} className="btn-primary"><Plus size={17} /> مستخدم جديد</button>} />

      {!canManage && <div className="mb-4 text-sm bg-amber-50 text-amber-700 rounded-xl px-4 py-3 flex items-center gap-2 border border-amber-200"><Lock size={16} /> أنت تعرض هذه الصفحة بصلاحيات «{roleMeta(viewRole).name}» — التعديل متاح فقط لمدير النظام.</div>}

      {/* بطاقات الأدوار */}
      <div className="grid md:grid-cols-3 gap-4 mb-5">
        {ROLES.map((r) => {
          const g = countGrants(r.id);
          return (
            <div key={r.id} style={{ borderTopColor: r.color }} className="card border-t-4 p-5">
              <div className="flex items-start justify-between">
                <div style={{ background: r.color + "1A", color: r.color }} className="w-12 h-12 rounded-xl grid place-items-center"><r.icon size={24} /></div>
                {r.locked && <Badge color="#7C3AED" bg="#EDE9FE" dot>محمي</Badge>}
              </div>
              <h3 className="font-black text-slate-800 mt-3">{r.name}</h3>
              <p className="text-xs text-slate-400 mt-1 h-8">{r.desc}</p>
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
                <span className="text-xs text-slate-500">الصلاحيات الممنوحة</span>
                <span style={{ color: r.color }} className="font-black tabular-nums">{g}<span className="text-slate-300 font-normal">/{totalActions}</span></span>
              </div>
              <button onClick={() => setViewRole(r.id)} style={viewRole === r.id ? { background: r.color, color: "#fff" } : {}} className="mt-3 w-full text-xs font-bold py-2 rounded-lg border border-slate-200 text-slate-600 hover:border-slate-300 transition flex items-center justify-center gap-1.5">
                <Eye size={14} /> {viewRole === r.id ? "تعاينه الآن" : "عاين النظام بهذا الدور"}
              </button>
            </div>
          );
        })}
      </div>

      {/* تبويبات */}
      <div className="flex gap-2 mb-4">
        {[["matrix", "مصفوفة الصلاحيات", KeyRound], ["users", "حسابات المستخدمين", UserCog]].map(([id, label, Icon]) => (
          <button key={id} onClick={() => setTab(id)} style={tab === id ? { background: "#0891B2", color: "#fff" } : {}} className="px-4 py-2 rounded-xl text-sm font-bold border border-slate-200 bg-white text-slate-600 hover:border-slate-300 transition flex items-center gap-2"><Icon size={16} /> {label}</button>
        ))}
      </div>

      {tab === "matrix" ? (
        <div className="space-y-4">
          {MODULES.map((m) => (
            <div key={m.id} className="card overflow-hidden">
              <div className="bg-slate-50 px-5 py-3 flex items-center gap-2 border-b border-slate-100">
                <m.icon size={18} className="text-cyan-600" /><h3 className="font-black text-slate-700">{m.name}</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="text-slate-400 text-xs"><th className="text-right font-bold px-5 py-2.5 w-1/2">الصلاحية / الإجراء</th>{ROLES.map((r) => (<th key={r.id} className="font-bold px-3 py-2.5 text-center whitespace-nowrap"><span style={{ color: r.color }}>{r.name}</span></th>))}</tr></thead>
                  <tbody>{m.actions.map(([a, label]) => (
                    <tr key={a} className="border-t border-slate-100">
                      <td className="px-5 py-3 text-slate-600 font-medium">{label}</td>
                      {ROLES.map((r) => (
                        <td key={r.id} className="px-3 py-3"><div className="flex justify-center"><Toggle on={perms[r.id][m.id][a]} disabled={!canManage || r.locked} color={r.color} onClick={() => toggle(r.id, m.id, a)} /></div></td>
                      ))}
                    </tr>))}</tbody>
                </table>
              </div>
            </div>
          ))}
          {canManage && <div className="flex justify-end"><button className="btn-primary"><Save size={16} /> حفظ تعديلات الصلاحيات</button></div>}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="bg-slate-50 text-slate-500 text-xs">{["المستخدم", "الدور", "الحالة", canManage ? "إجراءات" : ""].filter(Boolean).map((h) => (<th key={h} className="text-right font-bold px-5 py-3">{h}</th>))}</tr></thead>
            <tbody>{users.map((u) => { const r = roleMeta(u.role); return (
              <tr key={u.id} className="border-t border-slate-100">
                <td className="px-5 py-3.5"><div className="flex items-center gap-3"><div style={{ background: `linear-gradient(135deg, ${r.color}, ${r.color}99)` }} className="w-9 h-9 rounded-full text-white grid place-items-center font-black text-sm">{u.name[0]}</div><span className="font-bold text-slate-700">{u.name}</span></div></td>
                <td className="px-5 py-3.5">{canManage ? (
                  <select value={u.role} onChange={(e) => setUsers((p) => p.map((x) => x.id === u.id ? { ...x, role: e.target.value } : x))} className="border border-slate-200 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-600 outline-none focus:border-cyan-500" style={{ fontFamily: "Cairo" }}>{ROLES.map((rr) => <option key={rr.id} value={rr.id}>{rr.name}</option>)}</select>
                ) : <Badge color={r.color} bg={r.color + "1A"}>{r.name}</Badge>}</td>
                <td className="px-5 py-3.5"><div className="flex items-center gap-2"><Toggle on={u.active} disabled={!canManage} onClick={() => setUsers((p) => p.map((x) => x.id === u.id ? { ...x, active: !x.active } : x))} /><span className={`text-xs font-bold ${u.active ? "text-emerald-600" : "text-slate-400"}`}>{u.active ? "نشط" : "معطّل"}</span></div></td>
                {canManage && <td className="px-5 py-3.5"><button onClick={() => setUsers((p) => p.filter((x) => x.id !== u.id))} className="text-rose-400 hover:text-rose-600"><Trash2 size={16} /></button></td>}
              </tr>); })}</tbody>
          </table>
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 bg-black/40 z-50 grid place-items-center p-4" onClick={() => setShowAdd(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4"><h3 className="font-black text-slate-800 text-lg">إضافة مستخدم</h3><button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button></div>
            <label className="text-sm font-bold text-slate-600">اسم المستخدم</label>
            <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="مثال: فني المختبر — وردية ثالثة" className="w-full mt-1 mb-3 border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-cyan-500" style={{ fontFamily: "Cairo" }} />
            <label className="text-sm font-bold text-slate-600">الدور</label>
            <select value={newRole} onChange={(e) => setNewRole(e.target.value)} className="w-full mt-1 mb-5 border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-cyan-500 font-bold text-slate-600" style={{ fontFamily: "Cairo" }}>{ROLES.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
            <div className="flex gap-2 justify-end"><button onClick={() => setShowAdd(false)} className="btn-ghost">إلغاء</button><button onClick={() => { if (newName.trim()) { setUsers((p) => [...p, { id: Date.now(), name: newName.trim(), role: newRole, active: true }]); setNewName(""); setNewRole("tech"); setShowAdd(false); } }} className="btn-primary"><Check size={16} /> إضافة</button></div>
          </div>
        </div>
      )}
    </>
  );
}

/* ============================================================
   التطبيق الرئيسي + التنقّل + الصلاحيات
   ============================================================ */
export default function App({ currentUser, onLogout }) {
  const [tab, setTab] = useState("dashboard");
  const [open, setOpen] = useState(false);
  // الدور يُحدَّد من المستخدم الحقيقي، مع إمكانية المعاينة للمدير
  const [role, setRole] = useState(currentUser?.role || "tech");
  const [perms, setPerms] = useState(buildPerms);
  const [roleMenu, setRoleMenu] = useState(false);
  const [inventory, setInventory] = useState(INV);
  const [moves, setMoves] = useState([
    { id: 1, itemId: 115, item: "كيت HbA1c (100 فحص)", name: "Glycohemoglobin Kit 100t", type: "add", amount: 10, before: 0, after: 10, unit: "كيت", note: "استلام طلب شراء PO-2026-018", by: currentUser?.name || "مستخدم", date: new Date().toISOString().slice(0,10) },
  ]);

  const realRole = currentUser?.role || "tech";
  // المدير فقط يمكنه تغيير وضع المعاينة
  const canPreview = realRole === "admin";

  const can = (modId, action) => !!perms[role]?.[modId]?.[action];
  const activeTab = can(tab, "view") ? tab : "dashboard";
  const roleMeta = ROLES.find((r) => r.id === role);

  const NAV = MODULES.map((m) => ({ id: m.id, label: m.name, icon: m.icon }));
  const visibleNav = NAV.filter((n) => n.id === "settings" ? false : can(n.id, "view")); // settings له شاشته لاحقاً
  const badges = { expiry: "5", orders: "1" };

  const screenProps = { can };
  const screen = {
    dashboard: <Dashboard go={setTab} can={can} inv={inventory} />,
    inventory: <Inventory can={can} inv={inventory} setInv={setInventory} moves={moves} setMoves={setMoves} />,
    expiry: <Expiry can={can} inv={inventory} />,
    orders: <Orders {...screenProps} />,
    maintenance: <Maintenance {...screenProps} />,
    inspect: <Inspection {...screenProps} />,
    reports: <Reports can={can} inv={inventory} />,
    users: <Permissions perms={perms} setPerms={setPerms} viewRole={role} setViewRole={setRole} canManage={can("users", "manage")} />,
  }[activeTab];

  return (
    <div dir="rtl" className="min-h-screen flex bg-slate-50" style={{ fontFamily: "Cairo, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800;900&display=swap');
        *{font-family:'Cairo',sans-serif;box-sizing:border-box}
        body{margin:0}
        .card{background:#fff;border-radius:16px;box-shadow:0 1px 3px rgba(15,23,42,.06),0 1px 2px rgba(15,23,42,.04)}
        .kpi{background:#fff;border-radius:18px;padding:20px;box-shadow:0 1px 3px rgba(15,23,42,.06),0 1px 2px rgba(15,23,42,.04);transition:transform .2s,box-shadow .2s}
        .kpi:hover{transform:translateY(-2px);box-shadow:0 10px 25px rgba(15,23,42,.08)}
        .btn-primary{background:#0891B2;color:#fff;padding:9px 18px;border-radius:11px;border:none;cursor:pointer;font-weight:700;font-size:14px;display:inline-flex;align-items:center;gap:7px;transition:.2s;font-family:'Cairo'}
        .btn-primary:hover{background:#0E7490;transform:translateY(-1px);box-shadow:0 6px 16px rgba(8,145,178,.3)}
        .btn-ghost{background:#fff;color:#475569;padding:8px 16px;border-radius:11px;border:1px solid #E2E8F0;cursor:pointer;font-weight:700;font-size:13px;display:inline-flex;align-items:center;gap:6px;transition:.2s;font-family:'Cairo'}
        .btn-ghost:hover{border-color:#0891B2;color:#0891B2}
        .search{background:#fff;border:1px solid #E2E8F0;border-radius:11px;padding:9px 38px 9px 14px;width:300px;font-size:14px;outline:none;font-family:'Cairo';transition:.2s}
        .search:focus{border-color:#0891B2;box-shadow:0 0 0 3px rgba(8,145,178,.1)}
        table{border-collapse:collapse}
        .tabular-nums{font-variant-numeric:tabular-nums}
        ::-webkit-scrollbar{width:8px;height:8px}
        ::-webkit-scrollbar-thumb{background:#CBD5E1;border-radius:8px}
      `}</style>

      <aside className={`fixed lg:sticky top-0 h-screen w-[260px] shrink-0 z-40 transition-transform ${open ? "translate-x-0" : "translate-x-full lg:translate-x-0"}`} style={{ background: "linear-gradient(180deg,#06182B 0%,#0A2240 100%)" }}>
        <div className="p-5 flex items-center gap-3 border-b border-white/10">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-500 grid place-items-center shrink-0"><FlaskConical size={24} className="text-white" /></div>
          <div><div className="text-white font-black text-[15px] leading-tight">نظام عمليات المختبر</div><div className="text-cyan-300/70 text-xs">مجمع الأمل الطبي</div></div>
        </div>
        <nav className="p-3 space-y-1 overflow-y-auto" style={{ maxHeight: "calc(100vh - 230px)" }}>
          {visibleNav.map((n) => {
            const active = activeTab === n.id;
            return (
              <button key={n.id} onClick={() => { setTab(n.id); setOpen(false); }} className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold transition relative"
                style={active ? { background: "rgba(8,145,178,.25)", color: "#fff" } : { color: "#9FB3C8" }}
                onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = "rgba(255,255,255,.05)"; }}
                onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = "transparent"; }}>
                {active && <span className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-7 rounded-l-full bg-cyan-400" />}
                <n.icon size={20} className="shrink-0" /><span className="flex-1 text-right">{n.label}</span>
                {badges[n.id] && <span className="bg-rose-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full min-w-[18px] text-center">{badges[n.id]}</span>}
              </button>
            );
          })}
        </nav>
        <div className="absolute bottom-0 inset-x-0 p-4 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div style={{ background: `linear-gradient(135deg, ${roleMeta.color}, ${roleMeta.color}99)` }} className="w-9 h-9 rounded-full grid place-items-center text-white font-black text-sm">{(currentUser?.name || "م")[0]}</div>
            <div className="min-w-0"><div className="text-white font-bold text-sm truncate">{currentUser?.name || "مستخدم"}</div><div className="text-cyan-300/60 text-xs">{roleMeta.name}</div></div>
          </div>
          <button onClick={onLogout} className="w-full flex items-center justify-center gap-2 text-xs font-bold text-slate-300 hover:text-white py-2 rounded-lg hover:bg-white/5 transition"><LogOut size={15} /> تسجيل الخروج</button>
        </div>
      </aside>

      {open && <div onClick={() => setOpen(false)} className="fixed inset-0 bg-black/40 z-30 lg:hidden" />}

      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200 px-5 py-3 flex items-center gap-3">
          <button onClick={() => setOpen(true)} className="lg:hidden text-slate-600"><Menu size={24} /></button>
          <div className="flex-1 relative max-w-xs hidden sm:block"><Search size={17} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" /><input placeholder="بحث سريع…" className="w-full bg-slate-100 border-0 rounded-xl py-2.5 pr-10 pl-4 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-cyan-500/20 transition" style={{ paddingRight: 38, fontFamily: "Cairo" }} /></div>

          {/* مبدّل معاينة الدور — للمدير فقط */}
          <div className="relative mr-auto">
            <button onClick={() => canPreview && setRoleMenu((v) => !v)} style={{ opacity: canPreview ? 1 : 0.5, cursor: canPreview ? "pointer" : "default" }} className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 rounded-xl px-3 py-2 transition">
              <Eye size={16} style={{ color: roleMeta.color }} />
              <span className="text-xs font-bold text-slate-600 hidden sm:inline">معاينة كـ:</span>
              <span style={{ color: roleMeta.color }} className="text-xs font-black">{roleMeta.name}</span>
              <ChevronDown size={15} className="text-slate-400" />
            </button>
            {roleMenu && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setRoleMenu(false)} />
                <div className="absolute left-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-40">
                  <div className="text-[11px] text-slate-400 font-bold px-3 py-1.5">اعرض النظام بصلاحيات:</div>
                  {ROLES.map((r) => (
                    <button key={r.id} onClick={() => { setRole(r.id); setRoleMenu(false); }} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-bold transition hover:bg-slate-50" style={role === r.id ? { background: r.color + "12" } : {}}>
                      <span style={{ background: r.color + "1A", color: r.color }} className="w-8 h-8 rounded-lg grid place-items-center"><r.icon size={16} /></span>
                      <span className="flex-1 text-right text-slate-700">{r.name}</span>
                      {role === r.id && <Check size={16} style={{ color: r.color }} />}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <button className="relative w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 grid place-items-center text-slate-600 transition"><Bell size={19} /><span className="absolute top-1.5 left-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" /></button>
        </header>

        {/* شريط معاينة الدور */}
        {role !== "admin" && (
          <div style={{ background: roleMeta.color + "12", borderColor: roleMeta.color + "33" }} className="border-b px-5 py-2.5 flex items-center gap-2 flex-wrap">
            <Eye size={16} style={{ color: roleMeta.color }} />
            <span className="text-sm font-bold" style={{ color: roleMeta.color }}>أنت تعاين النظام بعين «{roleMeta.name}»</span>
            <span className="text-xs text-slate-500">— الأقسام والأزرار غير المتاحة لهذا الدور مخفية تلقائياً.</span>
            <button onClick={() => setRole("admin")} className="mr-auto text-xs font-bold bg-white border border-slate-200 rounded-lg px-3 py-1.5 hover:border-slate-300 transition">العودة لوضع مدير النظام</button>
          </div>
        )}

        <main className="p-5 lg:p-7 max-w-[1500px]">{screen}</main>
      </div>
    </div>
  );
}
