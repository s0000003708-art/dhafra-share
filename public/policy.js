// Policy pages: /policies (hub), /terms, /privacy, /rules, /refunds.
// One topic per page. Each page is a tiny HTML shell with <main data-page="...">; this file holds
// the words (English and Arabic) and draws the page. Links inside a string use [text](/path).
// Written for home makers to read, not as legalese. These pages do not promise legal compliance.
(function () {
  const UPDATED = '2026-12-18';
  DS.add({
    pol_ey: { en: 'Policies', ar: 'السياسات' },
    pol_updated: { en: 'Last updated {d}', ar: 'آخر تحديث {d}' },
    pol_contact: { en: 'Contact: through the [Report form](/report).', ar: 'للتواصل: عبر [نموذج الإبلاغ](/report).' },
    pol_others: { en: 'Other policies', ar: 'سياسات أخرى' },
    pol_pilotH: { en: 'A student pilot', ar: 'تجربة طلابية' },
    pol_pilot: { en: 'Dhafra Share is a student pilot for the Tatweer Hackathon. It is not a licensed marketplace operator. The app lists home makers and passes orders and messages to them. Each maker sells in their own name and is responsible for their goods and for any licence the law requires.', ar: 'حصة الظفرة تجربة طلابية لهاكاثون تطوير، وليست جهة مرخّصة لتشغيل سوق إلكتروني. يعرض التطبيق الأسر المنتجة وينقل إليها الطلبات والرسائل فقط. يبيع كل متجر باسمه، ويتحمّل مسؤولية منتجاته وأي ترخيص يتطلبه القانون.' },
    pol_pilotShort: { en: 'Student pilot for the Tatweer Hackathon. Not a licensed marketplace operator. [What this means](/policies).', ar: 'تجربة طلابية لهاكاثون تطوير، وليست جهة مرخّصة لتشغيل سوق إلكتروني. [ماذا يعني ذلك](/policies).' },

    // ---------- hub ----------
    hub_h: { en: 'The rules, in plain words', ar: 'القواعد بكلمات واضحة' },
    hub_lede: { en: 'What you agree to, what we keep, what can be sold, and what to do when an order goes wrong.', ar: 'ما توافق عليه، وما نحتفظ به، وما يمكن بيعه، وما العمل عند وجود مشكلة في طلب.' },
    hub_terms: { en: 'Terms of use', ar: 'شروط الاستخدام' },
    hub_termsD: { en: 'Who can sell and buy, and what each side agrees to.', ar: 'من يمكنه البيع والشراء، والتزامات كل طرف.' },
    hub_privacy: { en: 'Privacy', ar: 'الخصوصية' },
    hub_privacyD: { en: 'What we keep, where it is stored, and how to delete it.', ar: 'ما نحتفظ به، وأين يُخزَّن، وطريقة حذفه.' },
    hub_rules: { en: 'Selling rules', ar: 'قواعد البيع' },
    hub_rulesD: { en: 'What can and cannot be sold, and how to list goods honestly.', ar: 'ما يجوز بيعه وما لا يجوز، وطريقة العرض الصادق للمنتجات.' },
    hub_refunds: { en: 'Orders and refunds', ar: 'الطلبات والاسترداد' },
    hub_refundsD: { en: 'Cancelling, and what to do when something goes wrong.', ar: 'إلغاء الطلب، وما العمل عند وجود مشكلة.' },
    hub_report: { en: 'Report a problem', ar: 'الإبلاغ عن مشكلة' },
    hub_reportD: { en: 'Tell the pilot team about a shop, a product or your data.', ar: 'إبلاغ فريق التجربة عن متجر أو منتج أو عن بياناتك.' },

    // ---------- terms ----------
    t_h: { en: 'Terms of use', ar: 'شروط الاستخدام' },
    t_lede: { en: 'The agreement between you, the makers and the pilot team. Using the site means you accept it.', ar: 'الاتفاق بينك وبين الأسر المنتجة وفريق التجربة. استخدام الموقع يعني قبوله.' },
    t_s1: { en: 'What Dhafra Share is', ar: 'ما هي حصة الظفرة' },
    t_s1p: { en: 'Dhafra Share is a free site where home makers and family businesses in Al Dhafra list their goods and receive orders. The app does not sell anything itself. It shows shops, and passes orders and messages between buyers and makers. If you do not agree to these terms, please do not use the site.', ar: 'حصة الظفرة موقع مجاني تعرض فيه الأسر المنتجة والمشاريع العائلية في الظفرة منتجاتها وتستقبل الطلبات. لا يبيع التطبيق شيئاً بنفسه، بل يعرض المتاجر وينقل الطلبات والرسائل بين المشترين والمتاجر. عند عدم الموافقة على هذه الشروط، يُرجى عدم استخدام الموقع.' },
    t_s2: { en: 'Who can sell', ar: 'من يمكنه البيع' },
    t_s2a: { en: 'A person aged 18 or over.', ar: 'شخص بلغ ١٨ عاماً أو أكثر.' },
    t_s2b: { en: 'The maker of the goods, or a person with the maker’s permission.', ar: 'صانع المنتجات، أو شخص لديه إذن منه.' },
    t_s2c: { en: 'Selling only goods that the [Selling rules](/rules) allow.', ar: 'بيع المنتجات التي تسمح بها [قواعد البيع](/rules) فقط.' },
    t_s2d: { en: 'Using a real shop name and a working WhatsApp number.', ar: 'استخدام اسم حقيقي للمتجر ورقم واتساب فعّال.' },
    t_s3: { en: 'What each maker is responsible for', ar: 'مسؤوليات كل متجر' },
    t_s3a: { en: 'Holding any licence the law requires for the goods and for selling them, for example a home business licence from the Abu Dhabi authorities. The pilot team does not check licences.', ar: 'الحصول على أي ترخيص يتطلبه القانون للمنتجات ولبيعها، مثل رخصة العمل من المنزل من الجهات المختصة في أبوظبي. لا يتحقق فريق التجربة من التراخيص.' },
    t_s3b: { en: 'Food safety and hygiene, and following the rules that apply to home-made food.', ar: 'سلامة الغذاء والنظافة، والالتزام بالقواعد التي تنطبق على الأغذية المنزلية.' },
    t_s3c: { en: 'True prices, real photos and honest descriptions, with ingredients and allergens for food.', ar: 'أسعار صحيحة، وصور حقيقية، ووصف صادق، مع المكوّنات ومسبّبات الحساسية للأغذية.' },
    t_s3d: { en: 'Making and handing over what was accepted, or telling the buyer quickly when that is not possible.', ar: 'تجهيز ما قُبل من طلبات وتسليمه، أو إبلاغ المشتري سريعاً عند تعذّر ذلك.' },
    t_s3e: { en: 'Payment, receipts, returns and refunds, as the seller of the goods.', ar: 'الدفع والإيصالات والإرجاع والاسترداد، بصفة المتجر بائعاً للمنتجات.' },
    t_s3f: { en: 'Using a buyer’s number only for that order or question. Messages to followers are about the shop only, and stop when a follower asks.', ar: 'استخدام رقم المشتري لذلك الطلب أو السؤال فقط. الرسائل إلى المتابعين تكون عن المتجر فقط، وتتوقف عند طلب المتابع.' },
    t_s4: { en: 'Who can buy', ar: 'من يمكنه الشراء' },
    t_s4p: { en: 'Buyers must be 18 or over. A younger person can buy only through a parent or guardian. A buyer gives a real name and number, pays the maker as agreed, collects or receives the order, and keeps messages polite.', ar: 'يجب أن يكون المشتري قد بلغ ١٨ عاماً أو أكثر، ومن هو أصغر يشتري عن طريق أحد الوالدين أو ولي الأمر فقط. يقدّم المشتري اسماً ورقماً حقيقيين، ويدفع للمتجر كما اتُّفق، ويستلم الطلب، ويلتزم بالأدب في الرسائل.' },
    t_s5: { en: 'Payments', ar: 'الدفع' },
    t_s5p: { en: 'Buyers pay makers directly, by the maker’s own pay link or in cash. Dhafra Share never collects, holds or moves money, and charges no fee or commission during the pilot. Delivery and handling amounts are pilot estimates, shown before ordering. Any payment question is between the buyer and the maker. See [Orders and refunds](/refunds).', ar: 'يدفع المشترون للمتاجر مباشرة، عبر رابط الدفع الخاص بالمتجر أو نقداً. لا تجمع حصة الظفرة المال ولا تحتفظ به ولا تحوّله، ولا تأخذ رسوماً أو عمولة خلال التجربة. مبالغ التوصيل والمناولة تقديرات للتجربة، وتظهر قبل الطلب. أي مسألة تخص الدفع تكون بين المشتري والمتجر. للتفاصيل: [الطلبات والاسترداد](/refunds).' },
    t_s6: { en: 'No promises beyond the pilot', ar: 'لا ضمانات خارج نطاق التجربة' },
    t_s6p: { en: 'The site is offered as it is, during a pilot. We work to keep it running and honest, but we cannot check every shop, product or licence. The “Met in person at their stall” mark means a pilot team member met the maker. It does not certify a licence, food safety or quality. Nothing in these terms removes rights that buyers have under UAE consumer law.', ar: 'يُقدَّم الموقع كما هو خلال فترة التجربة. نعمل على إبقائه عاملاً وصادقاً، لكن لا يمكننا فحص كل متجر أو منتج أو ترخيص. علامة «تم التحقق في الكشك» تعني أن أحد أفراد فريق التجربة التقى المتجر شخصياً، ولا تعني شهادة بترخيص أو بسلامة الغذاء أو بالجودة. لا شيء في هذه الشروط يُسقط حقوق المشترين بموجب قانون حماية المستهلك في الدولة.' },
    t_s7: { en: 'Hiding and removing listings', ar: 'إخفاء المنتجات والمتاجر وإزالتها' },
    t_s7p: { en: 'The pilot team may hide a product or a shop, or remove content, when it breaks these terms or the [Selling rules](/rules), when a report shows it may be unsafe or unlawful, or when the law requires it. A maker can close the shop at any time from the studio.', ar: 'يجوز لفريق التجربة إخفاء منتج أو متجر أو إزالة محتوى إذا خالف هذه الشروط أو [قواعد البيع](/rules)، أو إذا أظهر بلاغ أنه قد يكون غير آمن أو مخالفاً للقانون، أو إذا تطلّب القانون ذلك. ويمكن لأي متجر الإغلاق في أي وقت من الاستوديو.' },
    t_s8: { en: 'Changes', ar: 'التعديلات' },
    t_s8p: { en: 'These terms may change during the pilot. The date at the top shows the latest change.', ar: 'قد تتغير هذه الشروط خلال التجربة. التاريخ في أعلى الصفحة يبيّن آخر تعديل.' },

    // ---------- privacy ----------
    pv_h: { en: 'Privacy', ar: 'الخصوصية' },
    pv_lede: { en: 'We keep only what an order needs, show your number to one maker, and let you delete your details.', ar: 'نحتفظ فقط بما يحتاجه الطلب، ونُظهر رقمك لمتجر واحد، ونتيح لك حذف بياناتك.' },
    pv_s1: { en: 'Who runs the site', ar: 'من يدير الموقع' },
    pv_s1p: { en: 'A student team runs Dhafra Share as a pilot for the Tatweer Hackathon. Contact: through the [Report form](/report).', ar: 'يدير فريق طلابي حصة الظفرة بوصفها تجربة لهاكاثون تطوير. للتواصل: عبر [نموذج الإبلاغ](/report).' },
    pv_s2: { en: 'What we collect', ar: 'ما نجمعه' },
    pv_s2a: { en: 'From makers: shop name, town, story, WhatsApp number, pay link if given, photos, products, and the time of agreement to these policies.', ar: 'من المتاجر: اسم المتجر، والمدينة، والقصة، ورقم واتساب، ورابط الدفع إن وُجد، والصور، والمنتجات، ووقت الموافقة على هذه السياسات.' },
    pv_s2b: { en: 'From buyers: name, WhatsApp number, city and delivery choice, order notes, messages with makers, reviews, and the time of agreement.', ar: 'من المشترين: الاسم، ورقم واتساب، والمدينة وطريقة التوصيل، وملاحظات الطلب، والرسائل مع المتاجر، والتقييمات، ووقت الموافقة.' },
    pv_s2c: { en: 'From visitors: a random device code kept in the browser, used only to count views. Views are saved as daily counts with a one-way code, never with a name or number.', ar: 'من الزوار: رمز عشوائي للجهاز يُحفظ في المتصفح، ويُستخدم لعدّ المشاهدات فقط. تُحفظ المشاهدات أعداداً يومية برمز لا يمكن عكسه، دون اسم أو رقم.' },
    pv_s2d: { en: 'From reports: the reason, the note and any contact detail you choose to give.', ar: 'من البلاغات: السبب، والملاحظة، وأي وسيلة تواصل تختار تقديمها.' },
    pv_s3: { en: 'Why we use it', ar: 'لماذا نستخدمها' },
    pv_s3p: { en: 'To pass an order or a question to the right maker, to let buyer and maker reach each other, to show shops, to give makers anonymous view counts, and to handle reports. We do not sell data, show adverts or send marketing messages. The app sends no messages on its own.', ar: 'لإيصال الطلب أو السؤال إلى المتجر الصحيح، وتمكين المشتري والمتجر من التواصل، وعرض المتاجر، وتزويد المتاجر بأعداد مشاهدات دون هوية، ومعالجة البلاغات. لا نبيع البيانات، ولا نعرض إعلانات، ولا نرسل رسائل تسويقية. التطبيق لا يرسل أي رسالة من تلقاء نفسه.' },
    pv_s4: { en: 'Who sees it', ar: 'من يرى البيانات' },
    pv_s4a: { en: 'Everyone: a shop’s name, town, story, products and photos, and reviews with the buyer’s first name only.', ar: 'الجميع: اسم المتجر ومدينته وقصته ومنتجاته وصوره، والتقييمات مع الاسم الأول للمشتري فقط.' },
    pv_s4b: { en: 'One maker: a buyer’s name and number go only to the maker of that order, question or follow.', ar: 'متجر واحد: اسم المشتري ورقمه يصلان فقط إلى متجر ذلك الطلب أو السؤال أو المتابعة.' },
    pv_s4c: { en: 'Buyers: a maker’s number is shown only to buyers who order or ask.', ar: 'المشترون: رقم المتجر يظهر فقط لمن يطلب أو يسأل.' },
    pv_s4d: { en: 'The pilot team: orders, to plan shared deliveries, and reports, to deal with problems.', ar: 'فريق التجربة: الطلبات لتنظيم التوصيل المشترك، والبلاغات لمعالجة المشكلات.' },
    pv_s5: { en: 'Where it is stored', ar: 'أين تُخزَّن' },
    pv_s5p: { en: 'The site runs on Vercel. Data and photos are stored in Vercel’s Mumbai region, in India, which is outside the UAE. Ticking the agreement box means you accept this. If you do not want your details stored outside the UAE, please do not order or join during the pilot.', ar: 'يعمل الموقع على خدمة Vercel، وتُخزَّن البيانات والصور في منطقة مومباي التابعة لها في الهند، أي خارج دولة الإمارات. وضع علامة الموافقة يعني قبول ذلك. عند عدم الرغبة في تخزين بياناتك خارج الدولة، يُرجى عدم الطلب أو الانضمام خلال التجربة.' },
    pv_s6: { en: 'How long we keep it', ar: 'مدة الاحتفاظ' },
    pv_s6p: { en: 'Orders and messages are kept for the pilot, so both sides can look back at an order. Daily view counts are kept for 120 days. When the pilot ends, we delete personal details or make them anonymous.', ar: 'تُحفظ الطلبات والرسائل طوال فترة التجربة، ليتمكن الطرفان من الرجوع إلى الطلب. تُحفظ أعداد المشاهدات اليومية ١٢٠ يوماً. عند انتهاء التجربة، نحذف البيانات الشخصية أو نجعلها دون هوية.' },
    pv_s7: { en: 'Deleting your details', ar: 'حذف بياناتك' },
    pv_s7a: { en: 'Buyers: open the order page and tap “Delete my details”. Your name, number and note are removed from that order. Messages already sent stay in the chat, without your name.', ar: 'المشترون: من صفحة الطلب، اضغط «احذف بياناتي». يُحذف اسمك ورقمك وملاحظتك من ذلك الطلب. تبقى الرسائل المرسلة سابقاً في المحادثة دون اسمك.' },
    pv_s7b: { en: 'Followers: tap “Following” on the shop to stop following and remove the request.', ar: 'المتابعون: إلغاء المتابعة من صفحة المتجر يوقفها ويزيل الطلب.' },
    pv_s7c: { en: 'Makers: close the shop from the studio to take it off the site. To remove the shop and its data completely, send a request through the [Report form](/report).', ar: 'المتاجر: إغلاق المتجر من الاستوديو يخفيه من الموقع. لحذف المتجر وبياناته بالكامل، يُرسل طلب عبر [نموذج الإبلاغ](/report).' },
    pv_s7d: { en: 'Anyone can ask to see, correct or delete their details, or withdraw agreement, through the [Report form](/report). Withdrawing stops future use. It does not undo what already happened.', ar: 'يحق لأي شخص طلب الاطلاع على بياناته أو تصحيحها أو حذفها، أو سحب موافقته، عبر [نموذج الإبلاغ](/report). سحب الموافقة يوقف الاستخدام لاحقاً، ولا يلغي ما تم قبله.' },
    pv_s8: { en: 'Cookies and browser storage', ar: 'ملفات تعريف الارتباط وتخزين المتصفح' },
    pv_s8p: { en: 'The site uses no advertising or tracking cookies. It keeps a few items in your browser: your language, your bag, your recent orders and follows, a saved name and number for a faster checkout, a maker’s studio link, and the random device code for view counts. Clearing the site data in your browser removes them.', ar: 'لا يستخدم الموقع ملفات تعريف ارتباط للإعلانات أو التتبع. يحفظ في متصفحك بعض العناصر: اللغة، والسلة، والطلبات والمتابعات الأخيرة، والاسم والرقم المحفوظين لتسريع الطلب، ورابط الاستوديو للمتجر، والرمز العشوائي للجهاز لعدّ المشاهدات. مسح بيانات الموقع من المتصفح يزيلها.' },

    // ---------- rules ----------
    r_h: { en: 'Selling rules', ar: 'قواعد البيع' },
    r_lede: { en: 'What can be sold, what cannot, and how to show goods honestly.', ar: 'ما يجوز بيعه، وما لا يجوز، وطريقة عرض المنتجات بصدق.' },
    r_s1: { en: 'What can be sold', ar: 'ما يجوز بيعه' },
    r_s1p: { en: 'Goods made at home or by a family business, such as:', ar: 'منتجات تُصنع في المنزل أو لدى مشروع عائلي، مثل:' },
    r_s1a: { en: 'Dates and date products.', ar: 'التمور ومنتجاتها.' },
    r_s1b: { en: 'Sweets and baked goods.', ar: 'الحلويات والمخبوزات.' },
    r_s1c: { en: 'Spices, home food and preserves.', ar: 'البهارات والأطعمة المنزلية والمحفوظات.' },
    r_s1d: { en: 'Honey, and dairy made from pasteurised milk.', ar: 'العسل، والألبان المصنوعة من حليب مبستر.' },
    r_s1e: { en: 'Bukhoor, oud wood and perfume oils.', ar: 'البخور وخشب العود ودهن العطور.' },
    r_s1f: { en: 'Crafts such as sadu weaving, palm-leaf work, embroidery and pottery.', ar: 'الحِرف مثل السدو، والسعفيات، والتطريز، والفخار.' },
    r_s2: { en: 'What cannot be sold', ar: 'ما لا يجوز بيعه' },
    r_s2a: { en: 'Alcohol, and food or drink that contains alcohol.', ar: 'الكحول، والأطعمة أو المشروبات التي تحتوي عليه.' },
    r_s2b: { en: 'Pork, and anything made from pork, such as pork gelatin.', ar: 'لحم الخنزير وكل ما يُصنع منه، مثل الجيلاتين الحيواني من الخنزير.' },
    r_s2c: { en: 'Tobacco of any kind, including dokha, medwakh and shisha tobacco, and vapes or e-cigarettes.', ar: 'التبغ بكل أنواعه، ومنه الدوخة وتبغ المدواخ والشيشة، والسجائر الإلكترونية.' },
    r_s2d: { en: 'Medicines, supplements and herbal remedies.', ar: 'الأدوية والمكمّلات الغذائية والعلاجات العشبية.' },
    r_s2e: { en: 'Raw (unpasteurised) milk and cheese.', ar: 'الحليب والجبن غير المبستر.' },
    r_s2f: { en: 'Creams, soaps, hair oils and other cosmetics, and perfume sprays, during the pilot.', ar: 'الكريمات والصابون وزيوت الشعر وغيرها من مستحضرات التجميل، وبخاخات العطور، خلال فترة التجربة.' },
    r_s2g: { en: 'Weapons, imitation guns, fireworks, and knives sold as weapons.', ar: 'الأسلحة، والأسلحة المقلّدة، والألعاب النارية، والسكاكين المعروضة بوصفها أسلحة.' },
    r_s2h: { en: 'Live animals, including falcons and livestock, and products from protected wildlife.', ar: 'الحيوانات الحية، ومنها الصقور والمواشي، ومنتجات الحيوانات البرية المحمية.' },
    r_s2i: { en: 'Copies of brands, including perfume sold as “inspired by” a brand.', ar: 'تقليد العلامات التجارية، ومنه العطور المعروضة على أنها «مستوحاة من» علامة تجارية.' },
    r_s2j: { en: 'Anything against UAE law, public morals or religion.', ar: 'كل ما يخالف قوانين الدولة أو الآداب العامة أو الدين.' },
    r_s3: { en: 'Honest listings', ar: 'العرض الصادق' },
    r_s3a: { en: 'Real photos of the goods themselves. No stock photos and no pictures from other shops. With no photo yet, the product shows “Photo coming”.', ar: 'صور حقيقية للمنتجات نفسها، دون صور جاهزة من الإنترنت ودون صور من متاجر أخرى. عند عدم توفر صورة بعد، تظهر عبارة «الصورة قريباً».' },
    r_s3b: { en: 'True prices, with the unit, for example per kg or per jar. “Ready now” only for goods really in stock.', ar: 'أسعار صحيحة مع الوحدة، مثل لكل كيلوغرام أو لكل برطمان. وعبارة «جاهز الآن» فقط للمنتجات المتوفرة فعلاً.' },
    r_s3c: { en: 'For food: list the ingredients and allergens, such as nuts, sesame, milk, eggs and wheat.', ar: 'للأغذية: ذكر المكوّنات ومسبّبات الحساسية، مثل المكسرات والسمسم والحليب والبيض والقمح.' },
    r_s3d: { en: 'No health claims. Do not say a product cures, treats or prevents illness, or that it is safe for a medical condition.', ar: 'لا ادعاءات صحية. لا يُذكر أن المنتج يشفي أو يعالج أو يقي من مرض، أو أنه مناسب لحالة مرضية.' },
    r_s3e: { en: 'People appear in photos only with their permission. No photos of children.', ar: 'لا يظهر أي شخص في الصور إلا بإذنه. ولا تُنشر صور للأطفال.' },
    r_s4: { en: 'Home food', ar: 'الأغذية المنزلية' },
    r_s4p: { en: 'Make food in a clean kitchen, pack it sealed, and say on the label or in the description when it was made and how to keep it. Home-made food may need approval from the Abu Dhabi food safety authority (ADAFSA). If unsure whether a food may be sold from home, ask the authority before listing it.', ar: 'يُحضَّر الطعام في مطبخ نظيف، ويُغلَّف بإحكام، ويُذكر على الملصق أو في الوصف تاريخ التحضير وطريقة الحفظ. قد تحتاج الأغذية المنزلية إلى موافقة هيئة أبوظبي للزراعة والسلامة الغذائية. عند الشك في جواز بيع طعام من المنزل، يُسأل عنه لدى الهيئة قبل عرضه.' },
    r_s5: { en: 'When a rule is broken', ar: 'عند مخالفة القواعد' },
    r_s5p: { en: 'Anyone can report a shop or product with the “Report” link on its page. The pilot team reads every report and may hide the product or the shop. Repeated or serious breaks lead to removal.', ar: 'يمكن لأي شخص الإبلاغ عن متجر أو منتج عبر رابط «إبلاغ» في صفحته. يطّلع فريق التجربة على كل بلاغ، وقد يُخفي المنتج أو المتجر. المخالفات المتكررة أو الجسيمة تؤدي إلى الإزالة.' },

    // ---------- refunds ----------
    f_h: { en: 'Orders and refunds', ar: 'الطلبات والاسترداد' },
    f_lede: { en: 'The maker is the seller. Problems are sorted out with the maker first.', ar: 'المتجر هو البائع، وتُحلّ المشكلات معه أولاً.' },
    f_s1: { en: 'Who handles refunds', ar: 'من يتولى الاسترداد' },
    f_s1p: { en: 'You pay the maker directly, so any refund comes from the maker. Dhafra Share never holds money, so it cannot pay a refund itself.', ar: 'الدفع يتم للمتجر مباشرة، لذا يكون أي استرداد من المتجر. حصة الظفرة لا تحتفظ بالمال، فلا يمكنها دفع أي مبلغ مسترد بنفسها.' },
    f_s2: { en: 'Cancelling an order', ar: 'إلغاء الطلب' },
    f_s2p: { en: 'Before the maker accepts, cancel from the order page. After that, message the maker from the order page. A standing order can be changed or skipped for each occasion until it closes.', ar: 'قبل أن يقبل المتجر الطلب، يمكن إلغاؤه من صفحة الطلب. بعد القبول، تُرسل رسالة إلى المتجر من صفحة الطلب. ويمكن تعديل الطلب الدائم أو تخطّي أي مناسبة فيه حتى موعد إغلاقها.' },
    f_s3: { en: 'When something is wrong', ar: 'عند وجود مشكلة' },
    f_s3a: { en: 'Message the maker from the order page soon, on the day it arrives if possible. Say what is wrong and add a photo if you can.', ar: 'راسل المتجر من صفحة الطلب سريعاً، ويُفضَّل في يوم الاستلام. اذكر المشكلة وأرفق صورة إن أمكن.' },
    f_s3b: { en: 'Agree a fix with the maker: a replacement, a full refund or a part refund.', ar: 'اتفق مع المتجر على حل: استبدال، أو استرداد كامل، أو استرداد جزئي.' },
    f_s3c: { en: 'If the maker does not answer within 3 days, or you cannot agree, use the [Report form](/report). The pilot team can contact the maker and hide the shop, but cannot pay or force a refund.', ar: 'إذا لم يرد المتجر خلال ٣ أيام، أو تعذّر الاتفاق، استخدم [نموذج الإبلاغ](/report). يمكن لفريق التجربة التواصل مع المتجر وإخفاء المتجر، لكنه لا يستطيع دفع المبلغ أو فرض الاسترداد.' },
    f_s4: { en: 'Food and made-to-order goods', ar: 'الأغذية والمنتجات المصنوعة حسب الطلب' },
    f_s4p: { en: 'Food, and goods made to your request, usually cannot be returned once made or handed over, unless they are faulty, unsafe or not as described. Each maker may say more in the shop or the product description.', ar: 'الأغذية والمنتجات المصنوعة حسب طلبك لا تُرجع عادةً بعد تجهيزها أو تسليمها، إلا إذا كانت معيبة أو غير آمنة أو مختلفة عن الوصف. وقد يوضّح كل متجر المزيد في صفحته أو في وصف المنتج.' },
    f_s5: { en: 'Delivery', ar: 'التوصيل' },
    f_s5p: { en: 'Delivery and handling amounts are pilot estimates shown before ordering, never added later. If an order does not arrive because of the maker, the maker refunds what was paid for it.', ar: 'مبالغ التوصيل والمناولة تقديرات للتجربة تظهر قبل الطلب، ولا تُضاف لاحقاً. إذا لم يصل الطلب بسبب المتجر، يردّ المتجر ما دُفع مقابله.' },
    f_s6: { en: 'Your rights', ar: 'حقوقك' },
    f_s6p: { en: 'These steps do not remove any right you have under UAE consumer protection law. You can also contact the consumer protection service of the Abu Dhabi Department of Economic Development.', ar: 'هذه الخطوات لا تُسقط أي حق لك بموجب قانون حماية المستهلك في الدولة. ويمكنك أيضاً التواصل مع خدمة حماية المستهلك في دائرة التنمية الاقتصادية بأبوظبي.' },
  });

  const PAGES = {
    terms: { h: 't_h', lede: 't_lede', s: [['t_s1', ['t_s1p']], ['t_s2', null, ['t_s2a', 't_s2b', 't_s2c', 't_s2d']], ['t_s3', null, ['t_s3a', 't_s3b', 't_s3c', 't_s3d', 't_s3e', 't_s3f']], ['t_s4', ['t_s4p']], ['t_s5', ['t_s5p']], ['t_s6', ['t_s6p']], ['t_s7', ['t_s7p']], ['t_s8', ['t_s8p']]] },
    privacy: { h: 'pv_h', lede: 'pv_lede', s: [['pv_s1', ['pv_s1p']], ['pv_s2', null, ['pv_s2a', 'pv_s2b', 'pv_s2c', 'pv_s2d']], ['pv_s3', ['pv_s3p']], ['pv_s4', null, ['pv_s4a', 'pv_s4b', 'pv_s4c', 'pv_s4d']], ['pv_s5', ['pv_s5p']], ['pv_s6', ['pv_s6p']], ['pv_s7', null, ['pv_s7a', 'pv_s7b', 'pv_s7c', 'pv_s7d']], ['pv_s8', ['pv_s8p']]] },
    rules: { h: 'r_h', lede: 'r_lede', s: [['r_s1', ['r_s1p'], ['r_s1a', 'r_s1b', 'r_s1c', 'r_s1d', 'r_s1e', 'r_s1f'], 'ok'], ['r_s2', null, ['r_s2a', 'r_s2b', 'r_s2c', 'r_s2d', 'r_s2e', 'r_s2f', 'r_s2g', 'r_s2h', 'r_s2i', 'r_s2j'], 'no'], ['r_s3', null, ['r_s3a', 'r_s3b', 'r_s3c', 'r_s3d', 'r_s3e']], ['r_s4', ['r_s4p']], ['r_s5', ['r_s5p']]] },
    refunds: { h: 'f_h', lede: 'f_lede', s: [['f_s1', ['f_s1p']], ['f_s2', ['f_s2p']], ['f_s3', null, ['f_s3a', 'f_s3b', 'f_s3c'], 'steps'], ['f_s4', ['f_s4p']], ['f_s5', ['f_s5p']], ['f_s6', ['f_s6p']]] },
  };
  const HUB = [['/terms', 'hub_terms', 'tick'], ['/privacy', 'hub_privacy', 'eye'], ['/rules', 'hub_rules', 'box'], ['/refunds', 'hub_refunds', 'chat'], ['/report', 'hub_report', 'seal']];

  // escape, then turn [text](/path) into a local link
  const rich = (key) => DS.esc(DS.t(key)).replace(/\[([^\]]+)\]\((\/[a-z]*)\)/g, '<a href="$2">$1</a>');
  const main = document.querySelector('main[data-page]');
  const page = main.dataset.page;

  function render() {
    const P = PAGES[page];
    const updated = `<p class="small upd">${DS.esc(DS.t('pol_updated', { d: DS.date(UPDATED, { day: 'numeric', month: 'long', year: 'numeric' }) }))}</p>`;
    let html;
    if (!P) {
      document.title = DS.t('pol_ey') + ' · ' + DS.t('brand');
      html = `<header class="ph"><p class="eyebrow">${DS.t('pol_ey')}</p><h1>${DS.t('hub_h')}</h1><p class="lede">${DS.t('hub_lede')}</p>${updated}</header>
        <aside class="pilot" role="note"><b>${DS.t('pol_pilotH')}</b><p>${DS.esc(DS.t('pol_pilot'))}</p></aside>
        <ul class="hub">${HUB.map(([href, k, ic]) => `<li><a href="${href}"><span class="i">${DS.ICON[ic] || ''}</span><span class="grow"><b>${DS.t(k)}</b><span class="small">${DS.t(k + 'D')}</span></span><span class="go">${DS.ICON.next || ''}</span></a></li>`).join('')}</ul>`;
    } else {
      document.title = DS.t(P.h) + ' · ' + DS.t('brand');
      html = `<header class="ph"><p class="eyebrow"><a href="/policies">${DS.t('pol_ey')}</a></p><h1>${DS.t(P.h)}</h1><p class="lede">${DS.t(P.lede)}</p>${updated}</header>
        <p class="pilot small">${rich('pol_pilotShort')}</p>
        ${P.s.map(([h, ps, li, style]) => `<section class="ps"><h2>${DS.t(h)}</h2>${(ps || []).map((k) => `<p>${rich(k)}</p>`).join('')}${li ? `<${style === 'steps' ? 'ol' : 'ul'} class="pl ${style || ''}">${li.map((k) => `<li>${rich(k)}</li>`).join('')}</${style === 'steps' ? 'ol' : 'ul'}>` : ''}</section>`).join('')}
        <nav class="others" aria-label="${DS.esc(DS.t('pol_others'))}"><p class="small">${DS.t('pol_others')}</p><div>${HUB.filter(([href]) => href !== '/' + page).map(([href, k]) => `<a class="chip" href="${href}">${DS.t(k)}</a>`).join('')}</div></nav>`;
    }
    main.innerHTML = html + `<p class="small contact">${rich('pol_contact')}</p>`;
  }
  render();
  document.addEventListener('lang', render);
})();
