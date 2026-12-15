"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

const en = {
  app: "Baqi",
  lang: "عربي",
  night: "Night",
  day: "Day",
  back: "Back",
  place: "Al Dhafra · after the festival",
  tagline: "Keep buying from the families you met in Liwa.",
  homeLede: "Scan a maker's card at their kiosk, keep them, and order again on WhatsApp when their season comes round.",
  makersCount: "makers on Baqi",
  keepsCount: "times visitors kept a maker",
  browse: "Makers",
  noMakers: "No makers yet. Be the first.",
  sell: "I sell at the festival",
  sellSub: "Make your free page and kiosk QR in two minutes.",
  myKept: "My kept makers",
  keptShort: "Kept",
  kinds: { dates: "Dates", honey: "Honey", perfume: "Perfume & oud", sadu: "Sadu & crafts", food: "Home food", other: "Other" },
  towns: { liwa: "Liwa", "madinat-zayed": "Madinat Zayed", ghayathi: "Ghayathi", ruwais: "Ruwais", mirfa: "Mirfa", sila: "Sila", delma: "Delma", other: "Al Dhafra" },
  months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  monthsLong: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  // shop
  season: "In season",
  inSeason: "In season now",
  nextReady: "Next ready: {m}",
  allYear: "Available all year",
  noSeason: "Ask for availability",
  keep: "Keep this maker",
  kept: "Kept ✓",
  keptHint: "Saved on this phone. No account.",
  order: "Order on WhatsApp",
  waMsg: "Salam {name}, I found you on Baqi (Liwa festival). I would like to order:",
  waMsgAr: "السلام عليكم {name}، وجدتكم عبر باقي (مهرجان ليوا). أرغب في طلب:",
  notify: "Tell me when it's in season",
  notifyHint: "The maker gets your number and sends you one WhatsApp message when it's ready.",
  yourPhone: "Your WhatsApp number",
  phonePh: "05X XXX XXXX",
  consent: "I agree to share my number with this maker for this message.",
  join: "Notify me",
  joined: "Done. {name} will message you when it's in season.",
  badPhone: "Enter a UAE mobile like 050 123 4567, or +country code.",
  failed: "Could not send. Check your signal and try again.",
  keeps: "kept by {n} visitors",
  notFound: "This maker page does not exist.",
  // kept
  keptTitle: "Kept makers",
  keptEmpty: "Nothing kept yet. Scan a maker's QR at the festival and tap Keep.",
  remove: "Remove",
  // new / edit
  newTitle: "Your Baqi page",
  newLede: "Free. Visitors scan your QR at the kiosk and can order from you after the festival.",
  name: "Business name",
  nameAr: "Name in Arabic (optional)",
  what: "What do you sell?",
  town: "Where are you?",
  phone: "WhatsApp number for orders",
  line: "One line about you",
  linePh: "e.g. Khalas and Khenaizi from our family farm in Liwa since 1985",
  photo: "Photo (optional)",
  photoHint: "Your stall, your hands, your product.",
  pickPhoto: "Choose photo",
  removePhoto: "Remove photo",
  seasonQ: "When is your product ready?",
  seasonHint: "Tap the months. Visitors waiting for you get told.",
  create: "Create my page",
  creating: "Creating…",
  save: "Save changes",
  saved: "Saved",
  createdTitle: "Your page is ready",
  keepLink: "This private link lets you edit your page and see who is waiting. Save it now; it is not shown again.",
  copy: "Copy link",
  copied: "Copied",
  openBoard: "Open my board",
  errors: { name: "Enter a name (2+ letters).", phone: "Enter a UAE mobile like 050 123 4567, or +country code.", kind: "Choose what you sell.", photo: "Photo is too large. Try another.", body: "Something went wrong." } as Record<string, string>,
  // board
  board: "Your board",
  scans: "scans",
  keptN: "keeps",
  waTaps: "WhatsApp taps",
  waiting: "waiting",
  waitList: "Waiting for your season",
  waitEmpty: "No one waiting yet. Visitors join from your page.",
  sendMsg: "Message",
  readyMsg: "Salam, this is {name} from Baqi. Our {kind} is ready now. Would you like to order?",
  readyMsgAr: "السلام عليكم، معكم {name} عبر باقي. منتجاتنا من {kind} جاهزة الآن. هل ترغب في الطلب؟",
  markDone: "Mark sent",
  undo: "Undo",
  sent: "sent",
  editTitle: "Edit page",
  viewPage: "View my page",
  kiosk: "Kiosk card",
  print: "Print",
  cardLine1: "Keep us after the festival",
  cardLine2: "Scan · Keep · Order on WhatsApp",
  badKey: "This edit link is not valid.",
  ago: { m: "min ago", h: "h ago", d: "d ago", now: "just now" },
};
export type Dict = typeof en;

const ar: Dict = {
  app: "باقي",
  lang: "English",
  night: "ليل",
  day: "نهار",
  back: "رجوع",
  place: "الظفرة · بعد المهرجان",
  tagline: "واصل الشراء من الأسر التي قابلتها في ليوا.",
  homeLede: "امسح رمز البائع في كشكه، واحفظه، واطلب منه مجدداً عبر واتساب عندما يحين موسمه.",
  makersCount: "بائعاً على باقي",
  keepsCount: "مرة حفظ فيها الزوار بائعاً",
  browse: "البائعون",
  noMakers: "لا يوجد بائعون بعد. كن الأول.",
  sell: "أبيع في المهرجان",
  sellSub: "أنشئ صفحتك المجانية ورمز كشكك في دقيقتين.",
  myKept: "بائعيّ المحفوظون",
  keptShort: "محفوظاتي",
  kinds: { dates: "تمور", honey: "عسل", perfume: "عطور وعود", sadu: "سدو وحِرف", food: "أكل بيتي", other: "أخرى" },
  towns: { liwa: "ليوا", "madinat-zayed": "مدينة زايد", ghayathi: "غياثي", ruwais: "الرويس", mirfa: "المرفأ", sila: "السلع", delma: "دلما", other: "الظفرة" },
  months: ["ينا", "فبر", "مار", "أبر", "مايو", "يون", "يول", "أغس", "سبت", "أكت", "نوف", "ديس"],
  monthsLong: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
  season: "الموسم",
  inSeason: "في موسمه الآن",
  nextReady: "الموسم القادم: {m}",
  allYear: "متوفر طوال العام",
  noSeason: "اسأل عن التوفر",
  keep: "احفظ هذا البائع",
  kept: "محفوظ ✓",
  keptHint: "محفوظ على هذا الهاتف. بلا حساب.",
  order: "اطلب عبر واتساب",
  waMsg: "Salam {name}, I found you on Baqi (Liwa festival). I would like to order:",
  waMsgAr: "السلام عليكم {name}، وجدتكم عبر باقي (مهرجان ليوا). أرغب في طلب:",
  notify: "أبلغني عندما يحين الموسم",
  notifyHint: "يصل رقمك إلى البائع، ويرسل لك رسالة واتساب واحدة عندما يجهز المنتج.",
  yourPhone: "رقم واتساب الخاص بك",
  phonePh: "05X XXX XXXX",
  consent: "أوافق على مشاركة رقمي مع هذا البائع لهذه الرسالة.",
  join: "أبلغني",
  joined: "تم. سيراسلك {name} عندما يحين الموسم.",
  badPhone: "أدخل رقماً إماراتياً مثل 050 123 4567، أو رقماً مع مفتاح الدولة.",
  failed: "تعذّر الإرسال. تحقق من الإشارة وحاول مجدداً.",
  keeps: "حفظه {n} من الزوار",
  notFound: "صفحة هذا البائع غير موجودة.",
  keptTitle: "البائعون المحفوظون",
  keptEmpty: "لم تحفظ أحداً بعد. امسح رمز البائع في المهرجان واضغط احفظ.",
  remove: "إزالة",
  newTitle: "صفحتك على باقي",
  newLede: "مجاناً. يمسح الزوار رمزك في الكشك ويطلبون منك بعد المهرجان.",
  name: "اسم النشاط",
  nameAr: "الاسم بالعربية (اختياري)",
  what: "ماذا تبيع؟",
  town: "أين أنت؟",
  phone: "رقم واتساب للطلبات",
  line: "سطر واحد عنك",
  linePh: "مثلاً: خلاص وخنيزي من مزرعة العائلة في ليوا منذ 1985",
  photo: "صورة (اختياري)",
  photoHint: "كشكك، يداك، منتجك.",
  pickPhoto: "اختر صورة",
  removePhoto: "احذف الصورة",
  seasonQ: "متى يكون منتجك جاهزاً؟",
  seasonHint: "اختر الأشهر. يُبلَّغ الزوار المنتظرون.",
  create: "أنشئ صفحتي",
  creating: "جارٍ الإنشاء…",
  save: "احفظ التغييرات",
  saved: "تم الحفظ",
  createdTitle: "صفحتك جاهزة",
  keepLink: "هذا الرابط الخاص يتيح لك تعديل صفحتك ومعرفة من ينتظرك. احفظه الآن؛ لن يظهر مرة أخرى.",
  copy: "انسخ الرابط",
  copied: "تم النسخ",
  openBoard: "افتح لوحتي",
  errors: { name: "أدخل اسماً (حرفان على الأقل).", phone: "أدخل رقماً إماراتياً مثل 050 123 4567، أو رقماً مع مفتاح الدولة.", kind: "اختر ما تبيعه.", photo: "الصورة كبيرة جداً. جرّب غيرها.", body: "حدث خطأ ما." },
  board: "لوحتك",
  scans: "مسح",
  keptN: "حفظ",
  waTaps: "نقرات واتساب",
  waiting: "بالانتظار",
  waitList: "ينتظرون موسمك",
  waitEmpty: "لا أحد بالانتظار بعد. ينضم الزوار من صفحتك.",
  sendMsg: "راسل",
  readyMsg: "Salam, this is {name} from Baqi. Our {kind} is ready now. Would you like to order?",
  readyMsgAr: "السلام عليكم، معكم {name} عبر باقي. منتجاتنا من {kind} جاهزة الآن. هل ترغب في الطلب؟",
  markDone: "تم الإرسال",
  undo: "تراجع",
  sent: "أُرسلت",
  editTitle: "عدّل الصفحة",
  viewPage: "اعرض صفحتي",
  kiosk: "بطاقة الكشك",
  print: "طباعة",
  cardLine1: "احتفظ بنا بعد المهرجان",
  cardLine2: "امسح · احفظ · اطلب عبر واتساب",
  badKey: "رابط التعديل غير صالح.",
  ago: { m: "دقيقة", h: "ساعة", d: "يوم", now: "الآن" },
};

type Ctx = { t: Dict; lang: "en" | "ar"; toggleLang: () => void; night: boolean; toggleNight: () => void };
const I18n = createContext<Ctx | null>(null);

export function Providers({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<"en" | "ar">("en");
  const [night, setNight] = useState(false);
  useEffect(() => {
    const l = localStorage.getItem("bq-lang");
    setLang(l === "ar" || l === "en" ? l : navigator.language.startsWith("ar") ? "ar" : "en");
    const n = localStorage.getItem("bq-night");
    const h = new Date().getHours();
    setNight(n ? n === "1" : h >= 18 || h < 6);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  useEffect(() => {
    document.documentElement.dataset.theme = night ? "night" : "day";
  }, [night]);
  const value: Ctx = {
    t: lang === "ar" ? ar : en,
    lang,
    toggleLang: () => setLang((l) => { const n = l === "ar" ? "en" : "ar"; localStorage.setItem("bq-lang", n); return n; }),
    night,
    toggleNight: () => setNight((v) => { localStorage.setItem("bq-night", v ? "0" : "1"); return !v; }),
  };
  return <I18n.Provider value={value}>{children}</I18n.Provider>;
}

export function useI18n() {
  const c = useContext(I18n);
  if (!c) throw new Error("no i18n");
  return c;
}

export function fill(s: string, vars: Record<string, string | number>) {
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}
