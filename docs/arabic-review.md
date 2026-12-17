# Arabic strings that still need a fluent reader

No Arabic string in Baqi has been signed off by a fluent reader yet (brand book, chapter 14). This file lists every Arabic string in the app, priority first. The source of truth is `src/lib/i18n.tsx` (the `ar` dictionary); a few strings sit in components, listed at the end.

How to review: read each line aloud as a Liwa family would say it to a customer. Mark it **OK**, or write the better line beside it. Arabic uses Western digits for data on purpose (brand rule), so `050 123 4567` and `350 درهمًا` are intended.

## Priority 1: WhatsApp templates

These go out under the family's name, so they matter most.

| Key | Arabic |
|---|---|
| `waMsg` | "السلام عليكم {name}، وجدتكم عبر باقي. أرغب في طلب:" |
| `boardMsg` | "*بطاقتكم على باقي جاهزة يا {name}.*\nرابط لوحتكم الخاصة: {link}\nاحتفظوا بهذا الرابط لأنفسكم، ففيه قائمتكم وورقة الطباعة.\n_صنعتم بطاقة على باقي اليوم، وهذه الرسالة الوحيدة التي نرسلها لكم._" |
| `readyKind` | { dates: "التمور الجديدة جاهزة", honey: "العسل الجديد جاهز", perfume: "العود والبخور الجديد جاهز", sadu: "قطع السدو الجديدة جاهزة", food: "الأكل البيتي جاهز للطلب", other: "منتجات الموسم الجديد جاهزة" } |
| `readyTpl` | "السلام عليكم،\n*{name}: {ready}.*\n{extra}للطلب ردّوا على هذه الرسالة.\n_وصلتكم هذه الرسالة لأنكم طلبتم أن نخبركم عند الجاهزية، ولن نرسل غيرها._" |

Questions for the reader:
- **Feminine address.** The brand book's *Your card is ready* template addresses Umm Saeed in the feminine singular (بطاقتكِ، احتفظي، صنعتِ). The app cannot know whether a family's contact is a woman or a man, so `boardMsg` uses the respectful plural (بطاقتكم، احتفظوا، صنعتم). Is the plural natural here, or should the family choose a form of address at onboarding?
- `readyTpl`: changed جاهزيته to الجاهزية (17 Dec), so no pronoun has to agree with a plural product (التمور الجديدة، قطع السدو). Is "عند الجاهزية" natural?
- `readyKind`: should these say الجديد/الجديدة, or name the season (موسم الرطب، قطفة العسل)?
- `waMsg` (the visitor's order message to the family): السلام عليكم {name}، وجدتكم عبر باقي. Is there a comma after the greeting, and is وجدتكم عبر right?

### Added in round 2 (also priority 1)
The board composer now has a second visitor message, *Season soon* (brand book type 2). It does not mark anyone as sent.

| Key | Arabic |
|---|---|
| `soonTpl` | "السلام عليكم،\n*{name}*: {soon}.\n{extra}إن رغبتم في نصيبكم من أول دفعة، ردّوا بكلمة *نعم* ونحجزه لكم.\n_أنتم في قائمتنا لهذا الموسم، وسنرسل رسالة واحدة أخرى عند الجاهزية._" |
| `soonKind` | { dates: "نتوقع أن يجهز أول الرطب بعد أسبوع تقريبًا", honey: "نتوقع أن يجهز العسل الجديد بعد أسبوع تقريبًا", perfume: "نتوقع أن يجهز العود والبخور الجديد بعد أسبوع تقريبًا", sadu: "نتوقع أن تجهز قطع السدو الجديدة بعد أسبوع تقريبًا", food: "نعود لاستقبال الطلبات بعد أسبوع تقريبًا", other: "يبدأ الموسم الجديد بعد أسبوع تقريبًا" } |

Question: in `soonTpl`, is "نصيبكم من أول دفعة" natural for every craft (dates, honey, oud, sadu, food)?

### Added in round 5 (also priority 1)
When a family gave only an English name, the Arabic half of each message is sent without a name (the English name in Latin letters would sit in the Arabic text). The same holds the other way for the English half. The board header also counts sent people after a send. And a new town.

| Key | Arabic |
|---|---|
| `waMsgNoName` | "السلام عليكم، وجدتكم عبر باقي. أرغب في طلب:" |
| `readyTplNoName` | "السلام عليكم،\n*{ready}.*\n{extra}للطلب ردّوا على هذه الرسالة.\n_وصلتكم هذه الرسالة لأنكم طلبتم أن نخبركم عند الجاهزية، ولن نرسل غيرها._" |
| `soonTplNoName` | "السلام عليكم،\n{soon}.\n{extra}إن رغبتم في نصيبكم من أول دفعة، ردّوا بكلمة *نعم* ونحجزه لكم.\n_أنتم في قائمتنا لهذا الموسم، وسنرسل رسالة واحدة أخرى عند الجاهزية._" |
| `giftMsgNoName` | "*{kind} من أسرة في {town}*.\nاحفظ بطاقتهم لتعرف متى يعود الموسم.\n_وصلتك هذه البطاقة من صديق._" (e.g. «عسل من أسرة في مدينة زايد») |
| `waitHeadSent` | "{n} في قائمتك · {w} في الانتظار، و{s} أُرسلت لهم" (e.g. «4 في قائمتك · 3 في الانتظار، و1 أُرسلت لهم») |
| `towns.mezairaa` | "مزيرعة" |

Questions: is «و1 أُرسلت لهم» natural, or better «راسلت 1»? Is the spelling مزيرعة the one Liwa people use on signs?

## Priority 2: Onboarding labels

| Key | Arabic |
|---|---|
| `newTitle` | "بطاقتك في دقيقتين" |
| `newLede` | "مجانًا. يمسح الزوار بطاقتك عند البسطة، ويطلبون منك بعد المهرجان." |
| `nameAr` | "اسم المشروع بالعربية" |
| `name` | "الاسم بالإنجليزية" |
| `oneNameHint` | "يكفي اسم واحد، بالعربية أو بالإنجليزية." |
| `stillNeeded` + `needName` / `needCraft` / `needPhone` / `needPin` | "بقي لإكمال البطاقة:" اسم أسرتك، الحرفة، رقم واتساب، رمز من 4 أرقام على الأقل |
| `craft` | "الحرفة" |
| `monthsQ` | "أشهر الموسم" |
| `monthsHint` | "اختر الأشهر. اختر الأشهر الاثني عشر إن كان متوفرًا طوال العام، واتركها فارغة إن لم تكن متأكدًا." |
| `town` | "البلدة" |
| `phone` | "رقم واتساب للطلبات" |
| `line` | "سطر واحد عمّا تصنع (اختياري)" |
| `linePh` | "خلاص وخنيزي من مزرعتنا في ليوا" |
| `photo` | "صورة لصفحتك (اختياري)" |
| `photoHint` | "الأيدي والمنتج. لا وجوه دون إذن. لا تظهر على البطاقة." |
| `pickPhoto` | "اختر صورة" |
| `removePhoto` | "احذف الصورة" |
| `pin` | "رمز الاسترجاع، من 4 إلى 6 أرقام" |
| `pinHint` | "مع رقم واتساب، يعيد لك هذا الرمز لوحتك إن فقدت الرابط." |
| `pinNew` | "رمز استرجاع جديد (اختياري)" |
| `make` | "اصنع بطاقتي" |
| `making` | "نصنع بطاقتك…" |
| `previewNameAr` | "اسم أسرتك" |
| `dupWarn` | "توجد بطاقة باسم {name} في {town}. هل هي لك؟" |
| `recoverIt` | "استرجعها" |
| `doneTitle` | "بطاقتك جاهزة" |
| `doneBody` | "هذا الرابط الخاص يفتح لوحتك: قائمتك وأرقامك وورقة الطباعة. احفظه الآن، فلن يظهر مرة أخرى." |
| `copyBoard` | "انسخ رابط لوحتي" |
| `sendBoard` | "أرسل الرابط إلى واتساب الخاص بي" |
| `openBoard` | "افتح لوحتي" |

Question: الحرفة for "what you make" (from the v3 concept). Is it right for honey and dates, which are produce, not crafts?

## Priority 3: Wallet sort labels

| Key | Arabic |
|---|---|
| `walletSub` | "محفوظة على هذا الهاتف، بلا حساب." |
| `sortLabel` | "ترتيب البطاقات" |
| `sortSeason` | "الأقرب موسمًا" |
| `sortRecent` | "آخر ما حفظت" |
| `walletHint` | "اضغط على بطاقة لتقدّمها. اضغط على البطاقة الأمامية لتقلبها." |

Question: الأقرب موسمًا ("soonest season") and آخر ما حفظت ("recently kept") come from v3. Are they clear as two halves of one switch?

## Everything else in the app

| Key | Arabic |
|---|---|
| `app` | "باقي" |
| `sundown` | "مغيب" |
| `day` | "نهار" |
| `groundAria` | "لون الخلفية: نهار (السبخة) أو مغيب (طين الحصون)" |
| `back` | "رجوع" |
| `myCards` | "بطاقاتي" |
| `kinds` | { honey: "عسل", dates: "تمور", sadu: "سدو", perfume: "عود وبخور", food: "أكل بيت", other: "حرفة أخرى" } |
| `towns` | { liwa: "ليوا", mezairaa: "مزيرعة", "madinat-zayed": "مدينة زايد", ghayathi: "غياثي", ruwais: "الرويس", mirfa: "المرفأ", sila: "السلع", delma: "دلما", other: "الظفرة" } |
| `region` | "الظفرة" |
| `months` | ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"] |
| `monthsLong` | ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"] |
| `rangeSep` | "، " |
| `allYear` | "طوال العام" |
| `askMe` | "اسألوني" |
| `seasonLbl` | "الموسم" |
| `inSeason` | "في الموسم" |
| `inSeasonNow` | "في موسمه الآن" |
| `allYearNow` | "متوفر طوال العام" |
| `backIn` | "يعود في {m}" |
| `onListChip` | "في القائمة · {m}" |
| `onListNow` | "في القائمة" |
| `noMonths` | "اسألوا عن الموسم" |
| `ringNow` | "الآن" |
| `ringNowSub` | "في موسمه" |
| `ringBack` | "يعود في" |
| `ringAll` | "دائمًا" |
| `ringAllSub` | "طوال العام" |
| `ringNone` | "اسألوا" |
| `ringNoneSub` | "لا أشهر محددة" |
| `ringRangeSub` | "الموسم" |
| `ringAria` | "حلقة الموسم: {r}" |
| `cardAria` | "بطاقة {name}. اضغط لقلبها" |
| `forwardAria` | "بطاقة {name}. اضغط لتقديمها" |
| `orderShort` | "اطلب عبر واتساب" |
| `remindMe` | "نبّهني بالموسم" |
| `onTheList` | "في القائمة" |
| `scanHint` | "امسح الرمز لتحتفظ بالبطاقة" |
| `turnHint` | "اضغط على البطاقة لتقلبها" |
| `navHow` | "كيف يعمل" |
| `navFamilies` | "للأسر" |
| `makeCard` | "اصنع بطاقتي" |
| `h1` | "خذ البطاقة، واحتفظ بالأسرة." |
| `lede` | "كل أسرة في مهرجانات الظفرة تعطي زوارها بطاقة، وبعد المهرجان تضيع البطاقة. في باقي، البطاقة المطبوعة والبطاقة على هاتفك بطاقة واحدة، وتخبرك متى يعود موسم الأسرة." |
| `step1` | "امسح البطاقة عند البسطة، فتصل البطاقة نفسها إلى محفظتك." |
| `step2` | "اقلبها: الموسم، والطلب عبر واتساب، ومكانك في القائمة." |
| `step3` | "عندما يعود الموسم، تراسل الأسرة كل من في القائمة." |
| `exampleTag` | "أسر للتوضيح، لا بيانات حقيقية" |
| `onStall` | "على البسطة في المهرجان" |
| `takeOne` | "خذ واحدة" |
| `samePhone` | "البطاقة نفسها، محفوظة على الهاتف" |
| `mockTitle` | "لوحة للتوضيح" |
| `mockSub` | "هكذا تبدو لوحة الأسرة الخاصة" |
| `mockWaiting` | "ينتظرون الأغطية الجديدة" |
| `mockSend` | "جاهز: راسل {n}" |
| `mockSent` | "أُرسلت إلى {n} · تراجع" |
| `mockNote` | "يفتح واتساب الخاص بك، رسالة لكل شخص." |
| `mockLedger` | "تُعدّ في هذه اللوحة مرات المسح والحفظ ونقرات واتساب، للأسرة وحدها." |
| `comingBack` | "مواسم قادمة" |
| `comingBackSub` | "تضع المحفظة الأسرة الأقرب موسمًا في المقدمة." |
| `comingBackReal` | "أسر على باقي الآن، الأقرب موسمًا أولًا." |
| `ringCaption` | "حلقة الموسم على ظهر كل بطاقة" |
| `oneNumberLbl` | "بطاقة محفوظة على هواتف الزوار حتى الآن" |
| `oneNumberSub` | "يُحسب مباشرة من التطبيق. يُحسب كل هاتف مرة واحدة لكل أسرة." |
| `oneNumberEmpty` | "لم تُحفظ أي بطاقة بعد." |
| `oneNumberEmptySub` | "يبدأ العدّ مع أول بطاقة تُحفظ عند بسطة، ويظهر هنا عندما يكون حقيقيًا." |
| `lostLink` | "فقدت رابط لوحتك؟" |
| `brandBook` | "دليل الهوية" |
| `keep` | "احتفظ بالبطاقة" |
| `kept` | "محفوظة" |
| `keptChip` | "محفوظة على هذا الهاتف" |
| `keepHint` | "بلا تطبيق ولا حساب. تعمل دون إنترنت." |
| `unkeepHint` | "اضغط «محفوظة» مرة أخرى لإخراجها من بطاقاتك." |
| `order` | "اطلب عبر واتساب" |
| `remindTitle` | "نبّهني عندما يجهز" |
| `remindHint` | "يصل رقمك إلى {name}، وتصلك رسالة واتساب واحدة عندما يجهز المنتج." |
| `yourPhone` | "رقم واتساب الخاص بك" |
| `consent` | "أوافق على مشاركة رقمي مع هذه الأسرة لهذه الرسالة الواحدة." |
| `join` | "نبّهني" |
| `badPhone` | "أدخل رقمًا إماراتيًا مثل 050 123 4567، أو رقمًا يبدأ بـ + ومفتاح الدولة." |
| `failed` | "تعذّر الإرسال. تحقق من الإشارة وحاول مجددًا." |
| `onListTitle` | "أنت في قائمة الانتظار لدى {name}." |
| `onListBody` | "عندما يجهز المنتج، تصل رسالة واتساب واحدة من {name} إلى كل من في القائمة، ولن تصلك غيرها." |
| `whoSees` | "من يرى رقمك" |
| `whoSeesBody` | "{name} وحدهم، في لوحتهم الخاصة. باقي لا يراسلك." |
| `leaveList` | "اخرج من القائمة" |
| `leftList` | "خرجت من القائمة" |
| `notFound` | "هذه البطاقة غير موجودة، أو أغلقتها الأسرة." |
| `photoAlt` | "صورة من الأسرة" |
| `walletEmpty` | "لا بطاقات بعد. امسح بطاقة أسرة عند بسطتها واضغط «احتفظ بالبطاقة»." |
| `closedChip` | "مغلقة" |
| `closed` | "أغلقت هذه الأسرة صفحتها. تبقى البطاقة هنا حتى تزيلها." |
| `removeCard` | "أزل هذه البطاقة" |
| `removed` | "أُزيلت {name}" |
| `undo` | "تراجع" |
| `openPage` | "افتح صفحة البطاقة" |
| `keptCount` | "{n} بطاقات محفوظة" |
| `errors` | { pin: "اختر رمزًا من 4 إلى 6 أرقام.", name: "أدخل الاسم بالإنجليزية (حرفان على الأقل).", phone: "أدخل رقمًا إماراتيًا مثل 050 123 4567، أو رقمًا يبدأ بـ + ومفتاح الدولة.", kind: "اختر حرفتك.", photo: "الصورة كبيرة جدًا. جرّب غيرها.", body: "حدث خطأ. حاول مجددًا." } |
| `copied` | "تم النسخ" |
| `board` | "لوحتك · رابط خاص" |
| `scans` | "مرات المسح" |
| `keptN` | "بطاقات محفوظة" |
| `waTaps` | "نقرات واتساب" |
| `waitingN` | "في الانتظار" |
| `waitTitle` | "ينتظرون موسمك" |
| `waitEmpty` | "لا أحد في الانتظار بعد. ينضم الزوار من صفحة بطاقتك." |
| `joined` | "انضمّ {d}" (was "انضم الآن", which read as the imperative "Join now!"; now "انضمّ قبل لحظات") |
| `waiting` | "في الانتظار" |
| `sent` | "أُرسلت" |
| `ready` | "جاهز: راسل {n}" |
| `readyNone` | "وصلت الرسالة إلى كل من في القائمة." |
| `composeTitle` | "الرسالة" |
| `composeHint` | "رسالة واحدة لكل شخص من واتساب الخاص بك، وتذكر سبب وصولها." |
| `extraLine` | "أضف سطرًا واحدًا (اختياري)" |
| `extraPh` | "قطفنا العسل الجديد هذا الأسبوع. الكيلو بـ 350 درهمًا." |
| `sendNext` | "أرسل إلى {p}" |
| `sendProgress` | "{i} من {n}" |
| `sendAll` | "يفتح واتساب ويسجّلها مرسلة. ارجع إلى هنا للتالي." |
| `closeCompose` | "إغلاق" |
| `markSent` | "تم الإرسال" |
| `sendOne` | "أرسل" |
| `remove` | "إزالة" |
| `removedPhone` | "أُزيل {p}" |
| `printTitle` | "بطاقات البسطة" |
| `printBody` | "ورقة A4 فيها 10 بطاقات، وجه وظهر. تقصّها أي مطبعة." |
| `printOpen` | "افتح ورقة الطباعة" |
| `editTitle` | "عدّل بطاقتي" |
| `viewPage` | "اعرض صفحة بطاقتي" |
| `save` | "احفظ التغييرات" |
| `saved` | "تم الحفظ" |
| `cancel` | "إلغاء" |
| `badKey` | "رابط اللوحة غير صالح." |
| `pageMissing` | "هذه البطاقة غير موجودة." |
| `deletePage` | "احذف بطاقتي" |
| `deleteConfirm` | "اكتب اسم بطاقتك، {name}، لحذفها. تُحذف قائمة الانتظار أيضًا." |
| `deleteBtn` | "احذف نهائيًا" |
| `deleted` | "حُذفت بطاقتك." |
| `ago` | now "قبل لحظات"; minutes: قبل دقيقة / قبل دقيقتين / قبل 3–10 دقائق / قبل 11+ دقيقة; hours: قبل ساعة / قبل ساعتين / ساعات / ساعة; days: قبل يوم / قبل يومين / أيام / يومًا (11–99) / يوم (100+) |
| `printSheetTitle` | "ورقة الطباعة · A4 · 10 بطاقات" |
| `printSteps` | ["ورق مقوّى غير لامع، من 300 إلى 350 غرامًا. اطبع الوجهين، والقلب على الحافة الطويلة.", "قصّ عند علامات القص. دوّر الزوايا 3 مم، أو اتركها مربعة.", "جرّب أولًا على ناسخة بالأبيض والأسود. إن قُرئت الأسماء، اطبع بالألوان."] |
| `printBtn` | "اطبع" |
| `printFront` | "الوجه · {name} × 10" |
| `printBack` | "الظهر · الأعمدة مبدّلة للطباعة على الوجهين" |
| `recoverTitle` | "استرجع لوحتي" |
| `recoverLede` | "أدخل رقم واتساب المسجّل على بطاقتك ورمز الاسترجاع." |
| `recoverBtn` | "استرجع لوحتي" |
| `recoverNoMatch` | "لا توجد بطاقة بهذا الرقم والرمز." |
| `recoverLocked` | "محاولات كثيرة. حاول مجددًا بعد 15 دقيقة." |
| `recoverBad` | "أدخل رقمك ورمزًا من 4 إلى 6 أرقام." |

## Strings outside the dictionary

| Where | Arabic |
|---|---|
| Wordmark, `TopBar.tsx` | باقي |
| Print back, `FamilyCard.tsx` | واتساب · امسح الرمز لتحتفظ بالبطاقة · باقي |
| Example families, `src/lib/examples.ts` (judge page only, labelled as examples) | عسل سدر أم سعيد · عود أم حمد · لقيمات مريم · سدو حصة · مزرعة بو خالد للتمور |
| Default preview name, onboarding | اسم أسرتك |
| Headline, judge page (from v3) | خذ البطاقة، واحتفظ بالأسرة. |

## Other strings added or changed in round 2

| Key | Arabic |
|---|---|
| `msgReady` | "جاهز" |
| `msgSoon` | "الموسم قريب" |
| `msgType` | "نوع الرسالة" |
| `sendSoon` | "أرسل إلى {p}" |
| `soonNote` | "إرسال هذه الرسالة لا يسجّل أحدًا كمُرسَل إليه. أرسل «جاهز» عندما يجهز." |
| `kindRange` | "{k}، {r}." |
| `rangeTo` | "من {a} إلى {b}" |
| `rangeAnd` | " و" |
| `done` | "تم" |
| `remindOpen` | "نبّهني عندما يجهز" |
| `printLink` | "اطبع بطاقات البسطة (A4، 10 بطاقات)" |
| `waitHead` | "ينتظرون موسمك · {n}" |
| `mockTitle` | "لوحة أسرة · رابط خاص" |
| `onListTitle` | "أنت في قائمة الانتظار لدى {name}." |
| `extraLine` | "أضف سطرًا واحدًا، بالعربية أو الإنجليزية (اختياري)" |
| `tiltOn` | "دع البطاقة تلتقط الضوء" |
| `tiltOff` | "ثبّت البطاقة" |

## Added in round 3

Counts now use Arabic number agreement through `Intl.PluralRules` (zero / one / two / few 3–10 / many 11–99 / other 100+). Please check each form, and whether zero should read differently (for example «لا مسحات» instead of «0 مسحة»).

| Key | Forms (zero · one · two · few · many · other) |
|---|---|
| `scans` | مسحة · مسحة · مسحتان · مسحات · مسحة · مسحة |
| `keptN` | بطاقة محفوظة · بطاقة محفوظة · بطاقتان محفوظتان · بطاقات محفوظة · بطاقة محفوظة · بطاقة محفوظة |
| `waTaps` | نقرة واتساب · نقرة واتساب · نقرتا واتساب · نقرات واتساب · نقرة واتساب · نقرة واتساب |
| `keptCount` | لا بطاقات محفوظة · بطاقة واحدة محفوظة · بطاقتان محفوظتان · {n} بطاقات محفوظة · {n} بطاقة محفوظة · {n} بطاقة محفوظة |
| `oneNumberLbl` | the same pattern, with «على هواتف الزوار حتى الآن» (one: «على هاتف زائر») |
| `mockSend` / `mockSent` | جاهز: راسل الجميع / أُرسلت · تراجع |
| `groundAuto` | تلقائي |
| `groundAria` | لون الخلفية: {state}. اضغط للتغيير. |
| `groundStates` | يتبع الشمس في ليوا، الآن {g} · نهار دائمًا (السبخة) · مغيب دائمًا (طين الحصون) |

## Added for the upgrades (17 Dec 2026, branch `upgrades`)

| Key | Arabic | Where |
|---|---|---|
| `liveNow` | في موسمه الآن · اطلب عبر واتساب | the live line on a kept card, in season |
| `liveAll` | طوال العام · اطلب عبر واتساب | the live line, all-year family |
| `liveListed` | أنت في القائمة · ترتيبك {n} | the visitor's own place on the list (Western digit). Is «ترتيبك» natural, or «دورك»? |
| `liveSent` | وصلتك رسالتهم · افتح واتساب | the family has messaged this visitor |
| `stamp` | حُفظت · {town} · {date} | the "Kept" stamp on the card front, e.g. «حُفظت · ليوا · ديسمبر 2026». Western digits per the brand book (the brief's example used ٢٠٢٦). |
| `gift` | أرسلها لصديق | card view and wallet |
| `giftMsg` | *{name}* · {kind}، {town}. / احفظ بطاقتهم لتعرف متى يعود الموسم. / _وصلتك هذه البطاقة من صديق._ | WhatsApp message with no number; English half and the link follow |
| `ordersQ` | كم طلبًا وصلك؟ | the board, after someone has had the message |
| `ordersHint` | من قائمتك، في هذا الموسم. لا يرى هذا العدد غيرك. | under the stepper |
| `ordersN` | طلب · طلب · طلبان · طلبات · طلبًا · طلب + «عبر باقي هذا الموسم» | ledger line, plural forms (zero · one · two · few · many · other) |
| `ordersRound` | موسم {m} {y} | which season round the count is for |
| `ordersLess` / `ordersMore` | طلب أقل / طلب آخر | stepper button labels (screen readers) |
| `ordersNow` | طلبات هذا الموسم | stepper group label |
| `saveContacts` | احفظ القائمة في جهات الاتصال | the board |
| `contactsHint` | افتح الملف لتُضاف الأرقام إلى هاتفك، ثم أرسل رسالة جماعية واحدة من واتساب للأعمال. | under the button |
| `contactName` | باقي · {name} · {n} | contact name inside the .vcf when the board is in Arabic |
| `keepHint` (changed 17 Dec) | البطاقات الورقية تضيع. هذه البطاقة تخبرك متى يعود الموسم. بلا تطبيق ولا حساب. | under Keep this card |
| `saveFamilyH` (18 Dec) | احفظ رقمهم | on-list screen |
| `saveFamilyBody` (18 Dec) | لتصلك رسالة {name} حتى لو كانت رسالة جماعية. يُحفظ الرقم في جهات اتصال هاتفك فقط. | on-list screen |
| `saveFamily` (18 Dec) | احفظ {name} في جهات الاتصال | button |
| `groundAuto` (changed) | حسب الشمس | theme button |
| `h1` (changed) | خذ البطاقة، وابقَ على صلة بالأسرة. | landing headline |
| `contactsHint` (changed) | افتح الملف لتُضاف الأرقام إلى هاتفك. الرسالة الجماعية في واتساب للأعمال لا تصل إلا لمن حفظ رقمك (والبطاقة تطلب ذلك منهم)، وراسل الباقين واحداً واحداً من الأعلى. | board |
