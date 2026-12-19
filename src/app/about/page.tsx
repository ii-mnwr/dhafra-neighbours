"use client";
import Link from "next/link";
import { TopBar } from "@/components/TopBar";
import { useI18n } from "@/lib/i18n";

// Who runs Baqi, what it keeps and how to be removed: the page a careful visitor looks for before giving a number.
const COPY = {
  en: {
    title: "About Baqi and your number",
    what: "Baqi keeps family cards from the Al Dhafra festivals on visitors' phones. This page says who runs it and what happens to your number.",
    who: ["Who runs it", "Baqi is a project for the Tatweer Hackathon (Edition 2, Al Dhafra), built by one person. It is not run by any company or government entity, and it has no advertising. The code is public:"],
    keeps: ["What it keeps", "A family's card: their name, craft, town, months and WhatsApp number, shown on the card so visitors can order. A visitor's kept cards stay on the visitor's own phone; Baqi has no visitor accounts."],
    number: ["Your number, if you join a list", "Only that family sees it, on their private board, so they can send you one WhatsApp message when the season is back. Baqi never messages you, sells or shares numbers. The family may also save the list in their own phone contacts; ask them to delete you there too."],
    leave: ["How to leave a list", "On the family's card, tap “Leave the list” on the phone you joined with. From another phone, message the family on WhatsApp and they can remove you from their board in one tap."],
    family: ["For families", "You can change or delete your card at any time from your board. Deleting it removes the card and the list."],
    back: "Back",
  },
  ar: {
    title: "عن باقي وعن رقمك",
    what: "باقي يحفظ بطاقات الأسر من مهرجانات الظفرة على هواتف الزوار. هذه الصفحة تبيّن من يديره وماذا يحدث لرقمك.",
    who: ["من يديره", "باقي مشروع في هاكاثون تطوير (النسخة الثانية، الظفرة)، بناه شخص واحد. لا تديره شركة ولا جهة حكومية، ولا إعلانات فيه. الشيفرة البرمجية منشورة للجميع:"],
    keeps: ["ما يحفظه", "بطاقة الأسرة: اسمها وحرفتها وبلدتها وأشهر موسمها ورقم واتساب، ويظهر الرقم على البطاقة ليطلب منها الزوار. أما البطاقات التي يحفظها الزائر فتبقى على هاتفه هو، ولا حسابات للزوار في باقي."],
    number: ["رقمك إن انضممت إلى قائمة", "لا تراه إلا تلك الأسرة، في لوحتها الخاصة، لترسل لك رسالة واتساب واحدة حين يعود الموسم. باقي لا يراسلك ولا يبيع الأرقام ولا يشاركها. وقد تحفظ الأسرة القائمة في جهات اتصال هاتفها، فاطلب منها أن تحذفك هناك أيضًا."],
    leave: ["كيف تخرج من القائمة", "في بطاقة الأسرة، اضغط «أزلني من القائمة» من الهاتف الذي انضممت به. ومن هاتف آخر، راسل الأسرة على واتساب لتحذفك من لوحتها بلمسة واحدة."],
    family: ["للأسر", "يمكنكم تعديل البطاقة أو حذفها في أي وقت من لوحتكم. والحذف يزيل البطاقة والقائمة معًا."],
    back: "رجوع",
  },
};

export default function About() {
  const { lang } = useI18n();
  const c = COPY[lang];
  const sec = ([h, p]: string[], extra?: React.ReactNode) => (
    <section className="mt24">
      <h2 className="t16 b6">{h}</h2>
      <p className="t16 tx2 mt4">{p} {extra}</p>
    </section>
  );
  return (
    <>
      <TopBar />
      <main className="wrap page">
        <h1 className="d32 mt24">{c.title}</h1>
        <p className="t16 tx2 mt8" data-testid="about-what">{c.what}</p>
        {sec(c.who, <a href="https://github.com/ii-mnwr/dhafra-neighbours" target="_blank" rel="noopener" dir="ltr">github.com/ii-mnwr/dhafra-neighbours</a>)}
        {sec(c.keeps)}
        {sec(c.number)}
        {sec(c.leave)}
        {sec(c.family)}
        <Link className="btn q w mt24" href="/">{c.back}</Link>
      </main>
    </>
  );
}
