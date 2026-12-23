import { Case, Era } from './types';

export interface CirculatingClaim {
  id: string;
  claim: string;
  category: 'viral' | 'orientalism' | 'andalus' | 'caliphate' | 'science' | 'ottoman' | 'popculture' | 'manuscripts';
  era: string;
  hotness: 'high' | 'trending' | 'evergreen';
  contextTag: string;
}

export const COMMUNITY_RUMORS_REGISTRY: CirculatingClaim[] = [
  // 1. شائعات متداولة بشدة والطبقة المشاعية (Viral / Pop-Culture)
  {
    id: 'tariq-burn-ships',
    claim: 'هل قام طارق بن زياد بإحراق سفن جيشه بعد عبور مضيق جبل طارق وقال خطبته الشهيرة "البحر من ورائكم"؟',
    category: 'viral',
    era: 'andalus',
    hotness: 'high',
    contextTag: 'شائعة متداولة في المناهج والدراما'
  },
  {
    id: 'alexandria-library',
    claim: 'هل أحرق عمرو بن العاص مكتبة الإسكندرية بأمر من الخليفة عمر بن الخطاب لاستعمال كتبها كوقود للحمامات؟',
    category: 'viral',
    era: 'rashidun',
    hotness: 'high',
    contextTag: 'فرية استشراقية شائعة'
  },
  {
    id: 'napoleon-muslim',
    claim: 'هل أعلن نابليون بونابرت إسلامه سراً أثناء الحملة الفرنسية على مصر وسمى نفسه "علي بونابرت"؟',
    category: 'popculture',
    era: 'hadith',
    hotness: 'trending',
    contextTag: 'جدل الحملة الفرنسية والوثائق'
  },
  {
    id: 'harun-al-rashid-harem',
    claim: 'هل كان الخليفة هارون الرشيد يقضي ليله بين آلاف الجواري ومجالس الطرب والخمور كما صورته "ألف ليلة وليلة"؟',
    category: 'viral',
    era: 'abbasi',
    hotness: 'high',
    contextTag: 'تأثير السرد الاستشراقي والخيالي'
  },
  {
    id: 'saladin-fatimid-genocide',
    claim: 'هل قام صلاح الدين الأيوبي بإبادة جماعية للفاطميين وإحراق دور كتبهم بالكامل في القاهرة؟',
    category: 'viral',
    era: 'abbasi',
    hotness: 'high',
    contextTag: 'جدل طائفي وتاريخي متجدد'
  },
  {
    id: 'andalus-guitar-fall',
    claim: 'هل سقطت الأندلس وانشغل أهلها بالغناء والموسيقى والقصور فقط دون إدراك الخطر القشتالي؟',
    category: 'andalus',
    era: 'andalus',
    hotness: 'trending',
    contextTag: 'اختزال سقوط الحضارات'
  },
  {
    id: 'mongol-tigris-ink',
    claim: 'هل اسودّ نهر دجلة من حبر الكتب التي ألقاها المغول عند سقوط بغداد سنة 656هـ أم الرواية مبالغ فيها؟',
    category: 'viral',
    era: 'abbasi',
    hotness: 'high',
    contextTag: 'تدقيق المبالغات التاريخية'
  },

  // 2. الاستشراق ونقد المرويات (Orientalism & Historiography)
  {
    id: 'quran-sana-palimpsest',
    claim: 'هل تثبت مخطوطات صنعاء وجود نسخ بديلة ومختلفة جوهرياً للقرآن الكريم كما ادعى بعض المستشرقين؟',
    category: 'orientalism',
    era: 'hadith',
    hotness: 'trending',
    contextTag: 'دراسات الفيلولوجيا والمخطوطات'
  },
  {
    id: 'hadith-goldziher-myth',
    claim: 'هل الحديث النبوي صُنع في القرنين الثاني والثالث الهجري لخدمة أهداف سياسية كما زعم إيغناتس غولدتسيهر؟',
    category: 'orientalism',
    era: 'hadith',
    hotness: 'high',
    contextTag: 'نقد المدرسة الألمانية والمجرية'
  },
  {
    id: 'schacht-jurisprudence',
    claim: 'هل القانون والفقه الإسلامي مقتبس مباشرة من القانون الروماني والبيزنطي في الشام ومصر؟',
    category: 'orientalism',
    era: 'hadith',
    hotness: 'evergreen',
    contextTag: 'أطروحات جوزيف شاخت'
  },
  {
    id: 'crusades-unprovoked',
    claim: 'هل كانت الحروب الصليبية رد فعل دفاعي خالص من الغرب لإنقاذ الشرق المسيحي أم مشروعاً استعمارياً؟',
    category: 'orientalism',
    era: 'hadith',
    hotness: 'trending',
    contextTag: 'المراجعات التاريخية الغربية الحديثة'
  },
  {
    id: 'sword-spread-islam',
    claim: 'هل انتشر الإسلام في جنوب شرق آسيا وإفريقيا بحد السيف والقوة العسكرية فقط؟',
    category: 'orientalism',
    era: 'hadith',
    hotness: 'high',
    contextTag: 'شبهة الفتوحات والتجارة'
  },

  // 3. العصر النبوي والخلافة الراشدة (Early Islam & Caliphate)
  {
    id: 'saqifah-dispute',
    claim: 'هل وقع اشتباك بالسلاح في سقيفة بني ساعدة وكان هناك إجبار قسري على البيعة لأبي بكر؟',
    category: 'caliphate',
    era: 'rashidun',
    hotness: 'high',
    contextTag: 'نقد روايات أبي مخنف والإخباريين'
  },
  {
    id: 'umar-house-burning',
    claim: 'هل هدد عمر بن الخطاب بحرق بيت فاطمة الزهراء لإجبار علي بن أبي طالب على البيعة؟',
    category: 'caliphate',
    era: 'rashidun',
    hotness: 'high',
    contextTag: 'دراسة أسانيد الروايات الطبرية'
  },
  {
    id: 'uthman-quran-burning',
    claim: 'هل أحرق عثمان بن عفان مصاحف الصحابة لطمس قراءات معارضة أم لتوحيد الرسم فقط؟',
    category: 'caliphate',
    era: 'rashidun',
    hotness: 'evergreen',
    contextTag: 'تاريخ جمع المصحف الشريف'
  },
  {
    id: 'siffin-arbitration-trick',
    claim: 'هل خُدع أبو موسى الأشعري من قِبل عمرو بن العاص في واقعة التحكيم بصفين بخطة سذاجة سياسية؟',
    category: 'caliphate',
    era: 'rashidun',
    hotness: 'high',
    contextTag: 'نقد السرديات المسرحية في التاريخ'
  },
  {
    id: 'ibn-sabah-conspiracy',
    claim: 'هل شخصية "عبد الله بن سبأ" كانت المحرك الأوحد للفتنة الكبرى أم شخصية أسطورية متضخمة؟',
    category: 'caliphate',
    era: 'rashidun',
    hotness: 'trending',
    contextTag: 'جدل التاريخ السياسي المبكر'
  },

  // 4. الأندلس والمغرب الإسلامي (Andalusia & Maghreb)
  {
    id: 'convivencia-utopia',
    claim: 'هل كانت الأندلس "الفردوس التعددي المطلق" (Convivencia) أم شهدت توترات طبقية وعرقية عنيفة؟',
    category: 'andalus',
    era: 'andalus',
    hotness: 'high',
    contextTag: 'جدل الفردوس المفقود المعاصر'
  },
  {
    id: 'zallaca-skulls-minarets',
    claim: 'هل بنى يوسف بن تاشفين مآذن من رؤوس القتلى الصليبيين بعد معركة الزلاقة سنة 479هـ؟',
    category: 'andalus',
    era: 'andalus',
    hotness: 'trending',
    contextTag: 'نقد روايات الاسترداد الإسباني (Reconquista)'
  },
  {
    id: 'moriscos-inquisition-tolls',
    claim: 'هل تم طرد نصف مليون موريسكي قسراً دون أن يتبقى أي أثر للمسلمين في إسبانيا بعد 1609م؟',
    category: 'andalus',
    era: 'andalus',
    hotness: 'trending',
    contextTag: 'وثائق محاكم التفتيش الإسبانية'
  },
  {
    id: 'averroes-exile-heresy',
    claim: 'هل كُفِّر ابن رشد وأُحرقت جميع كتبه في قرطبة ومات منبوذاً فقيراً بسبب الفلسفة؟',
    category: 'andalus',
    era: 'andalus',
    hotness: 'high',
    contextTag: 'سياق محنة ابن رشد والموحدين'
  },
  {
    id: 'abbas-ibn-firnas-flight',
    claim: 'هل نسي عباس بن فرناس تركيب ذيل لطائرته فسقط ومات فور تجربته الطيران في قرطبة؟',
    category: 'science',
    era: 'andalus',
    hotness: 'evergreen',
    contextTag: 'تصحيح وقائع وتراجم العلماء'
  },

  // 5. العلوم والحضارة (Science & Golden Age)
  {
    id: 'science-greek-copying',
    claim: 'هل اقتصرت العلوم الإسلامية في العصر الوسيط على ترجمة العلوم اليونانية دون أي إبداع أصيل؟',
    category: 'science',
    era: 'abbasi',
    hotness: 'high',
    contextTag: 'أطروحة بيير دوهيم وإرنست رينان'
  },
  {
    id: 'al-razi-atheism',
    claim: 'هل كان أبو بكر الرازي الطبيب ملحداً ينكر النبوات تماماً كما نسب إليه في كتاب "مخاريق الأنبياء"؟',
    category: 'science',
    era: 'abbasi',
    hotness: 'trending',
    contextTag: 'فحص نسبة الكتب المنحولة'
  },
  {
    id: 'ibn-al-haytham-madness',
    claim: 'هل ادعى الحسن بن الهيثم الجنون خوفاً من بطش الحاكم بأمر الله بعد فشل مشروع سد النيل؟',
    category: 'science',
    era: 'abbasi',
    hotness: 'trending',
    contextTag: 'تراجم العلماء بين الحقيقة والخيال'
  },
  {
    id: 'copernicus-arab-astronomy',
    claim: 'هل نقل نيكولاس كوبرنيكوس نظريته الفلكية مباشرة من مخطوطات ابن الشاطر الدمشقي ومدرسة مراغة؟',
    category: 'science',
    era: 'abbasi',
    hotness: 'high',
    contextTag: 'أبحاث جورج صليبا وروشدي راشد'
  },

  // 6. الخلافة العثمانية والمماليك (Ottomans & Mamluks)
  {
    id: 'ottoman-impaling-daily',
    claim: 'هل كان الخازوق عقوبة يومية منهجية طبقها العثمانيون على رعايا الولايات العربية؟',
    category: 'ottoman',
    era: 'uthmani',
    hotness: 'high',
    contextTag: 'الشائعات الدرامية والسينمائية'
  },
  {
    id: 'printing-press-ban',
    claim: 'هل حرّم شيوخ الإسلام في إسطنبول الطباعة بالمطلق واعتبروها كفراً لأكثر من قرنين؟',
    category: 'ottoman',
    era: 'uthmani',
    hotness: 'high',
    contextTag: 'تفكيك فرمان السلطان بايزيد وسياق الخط العربي'
  },
  {
    id: 'selim-caliphate-transfer',
    claim: 'هل تنازل آخر الخلفاء العباسيين في القاهرة للسلطان سليم الأول عن الخلافة طوعاً بالبردة والقضيب؟',
    category: 'ottoman',
    era: 'uthmani',
    hotness: 'evergreen',
    contextTag: 'وثائق انتقال السلطة سنة 1517م'
  },
  {
    id: 'devshirme-forced-slavery',
    claim: 'هل كان نظام الدوشيرمة (ضريبة الغلمان) مجرد خطف قسري وحشي للأطفال المسيحيين في البلقان؟',
    category: 'ottoman',
    era: 'uthmani',
    hotness: 'trending',
    contextTag: 'دراسات المؤرخ خليل إينالجيك'
  },
  {
    id: 'mamluk-intellectual-void',
    claim: 'هل كان عصر المماليك عصر ظلام ثقافي وتراجع فكري مطلق مقارنة بالعصر العباسي؟',
    category: 'caliphate',
    era: 'abbasi',
    hotness: 'evergreen',
    contextTag: 'عصر الموسوعات الكبرى وابن تيمية وابن خلدون'
  },

  // 7. الدولة الأموية والعباسية (Umayyads & Abbasids)
  {
    id: 'umayyad-arab-chauvinism',
    claim: 'هل كانت الدولة الأموية دولة "تعصب قبلي عربي خالص" حرمت الموالي من أي حقوق إنسانية؟',
    category: 'caliphate',
    era: 'umawi',
    hotness: 'high',
    contextTag: 'نقد السرديات الشعوبية والعباسية'
  },
  {
    id: 'al-khidr-yazid-wine',
    claim: 'هل كانت الخلافة الأموية تحكمها مجالس اللهو الدائم كما يروج في بعض المسلسلات المعاصرة؟',
    category: 'caliphate',
    era: 'umawi',
    hotness: 'trending',
    contextTag: 'نقد كتب الأدب والمجون كالأغاني للأصفهاني'
  },
  {
    id: 'barmakids-extermination',
    claim: 'هل أباد هارون الرشيد البرامكة بسبب قصة غرامية سرية بين جعفر البرمكي والعباسة أخت الرشيد؟',
    category: 'caliphate',
    era: 'abbasi',
    hotness: 'high',
    contextTag: 'تفكيك أسباب نكبة البرامكة السياسية والمالية'
  },
  {
    id: 'ibn-al-alqami-treason',
    claim: 'هل كان الوزير ابن العلقمي هو السبب الوحيد في سقوط بغداد واجتياح هولاكو للخلافة سنة 1258م؟',
    category: 'caliphate',
    era: 'abbasi',
    hotness: 'high',
    contextTag: 'تحليل الأسباب البنيوية والعسكرية لسقوط بغداد'
  }
];

export const SUGGESTED_CLAIMS = COMMUNITY_RUMORS_REGISTRY.map(r => r.claim);

export const ERAS: Era[] = [
  { id: 'all', label: 'كل العصور' },
  { id: 'nabawi', label: 'العهد النبوي' },
  { id: 'rashidun', label: 'الخلافة الراشدة' },
  { id: 'umawi', label: 'العصر الأموي' },
  { id: 'abbasi', label: 'العصر العباسي' },
  { id: 'andalus', label: 'الأندلس والمغرب' },
  { id: 'uthmani', label: 'الخلافة العثمانية' },
  { id: 'hadith', label: 'الاستشراق والعصر الحديث' },
];

export const RUMOR_CATEGORIES = [
  { id: 'all', label: '⚡ كل الشائعات الرائجة', icon: 'Flame' },
  { id: 'viral', label: '🔥 الأكثر تداولاً في السوشيال ميديا', icon: 'TrendingUp' },
  { id: 'orientalism', label: '📚 شبهات الاستشراق والمخطوطات', icon: 'BookOpen' },
  { id: 'andalus', label: '🏰 أساطير الأندلس وسقوط الممالك', icon: 'Castle' },
  { id: 'caliphate', label: '⚔️ جدليات الخلافة والفتوحات', icon: 'Shield' },
  { id: 'science', label: '🔭 تاريخ العلوم والعصر الذهبي', icon: 'Compass' },
  { id: 'ottoman', label: '🕌 قضايا العهد العثماني والمماليك', icon: 'Landmark' },
  { id: 'popculture', label: '🎬 مغالطات الدراما والروايات', icon: 'Tv' },
];

// Endless Non-Repeating Generation Engine
export function getNextUniqueSuggestions(
  count: number = 3,
  excludeClaims: string[] = [],
  category: string = 'all',
  era: string = 'all'
): string[] {
  let pool = COMMUNITY_RUMORS_REGISTRY.filter(item => {
    const matchCategory = category === 'all' || item.category === category;
    const matchEra = era === 'all' || item.era === era;
    const isExcluded = excludeClaims.includes(item.claim);
    return matchCategory && matchEra && !isExcluded;
  });

  // If pool exhausted for current category/era without duplicates, fallback to entire unexcluded registry
  if (pool.length < count) {
    const globalUnseen = COMMUNITY_RUMORS_REGISTRY.filter(item => !excludeClaims.includes(item.claim));
    if (globalUnseen.length >= count) {
      pool = globalUnseen;
    } else {
      // If user literally clicked through all 30+ items, re-shuffle randomly so they never hit empty
      pool = [...COMMUNITY_RUMORS_REGISTRY];
    }
  }

  // Shuffle pool with high entropy
  const shuffled = [...pool].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count).map(i => i.claim);
}

export const CASES: Case[] = [
  {
    id: 'bayt-al-hikma',
    era: 'abbasi',
    title: 'بيت الحكمة: أسطورة الحرق أم مؤسسة علمية حقيقية؟',
    claim: 'يشيع في بعض الكتابات الشعبية أن "بيت الحكمة" في بغداد كان مجرد مكتبة أسطورية مبالغ في وصفها، أو أن دوره في حركة الترجمة مبالغ فيه إلى حدّ الاختلاق.',
    reality: 'تؤكد مصادر عباسية معاصرة، ومنها ابن النديم في "الفهرست"، وجود مؤسسة فعلية جمعت الترجمة والفلك والنسخ في عهد المأمون، وإن كان حجم أنشطتها ونطاقها الدقيق موضع نقاش أكاديمي مستمر بين المؤرخين مثل ديمتري غوتاس. المبالغة الشعبية تكمن في تصويرها كـ"جامعة" بالمعنى الحديث، لا في إنكار وجودها أو أثرها في حركة الترجمة اليونانية-العربية.',
    note: 'انظر: Dimitri Gutas, Greek Thought, Arabic Culture (1998) لمراجعة أكاديمية متوازنة للجدل حول حجم المؤسسة ودورها.',
    verdict: 'partial',
    confidenceRating: 4,
    confidenceExplanation: 'وجودها حقيقي وثابت تاريخياً في مصادر معاصرة كابن النديم، لكن التفاصيل والمبالغات الشعبية حول حجمها ونطاقها موضع نقاش مستمر.'
  },
  {
    id: 'ahl-dhimma-andalus',
    era: 'andalus',
    title: '"التعايش الذهبي" في الأندلس: فردوس مطلق أم صورة مثالية؟',
    claim: 'يتردد في الخطاب الشعبي المعاصر وصف الأندلس بأنها كانت "فردوسًا" للتسامح الديني المطلق بين المسلمين واليهود والنصارى، بلا أي توتر يُذكر طوال ثمانية قرون.',
    reality: 'الوثائق التاريخية تُظهر صورة أكثر تعقيدًا: فترات ازدهار ثقافي وتعاون علمي حقيقي في قرطبة وطليطلة، إلى جانب فترات توتر وتمييز قانوني بموجب أحكام "أهل الذمة"، وأحداث عنف متفرقة كمجزرة غرناطة 1066م. لا الصورة "الفردوسية" التي رسمتها بعض الكتابات في القرن العشرين دقيقة، ولا الصورة المضادة التي تُنكر التعايش بالكامل.',
    note: 'يُنصح بمراجعة María Rosa Menocal (المؤيدة نسبيًا لصورة التعايش) إلى جانب Darío Fernández-Morera (الناقد لها) لرؤية طرفي الجدل الأكاديمي.',
    verdict: 'debate',
    confidenceRating: 3,
    confidenceExplanation: 'رغم تضافر القرائن والنصوص الأدبية، فإن طبيعة التعايش وحدوده تختلف بشدة بين الحقب والمناطق الأندلسية مما يجعله حقلاً للجدال المنهجي.'
  },
  {
    id: 'women-early-islam',
    era: 'nabawi',
    title: 'خديجة وعائشة: أدوار نساء العهد النبوي في السيرة',
    claim: 'يُطرح أحيانًا أن دور النساء في المصادر المبكرة "مُهمَّش" أو أُعيدت كتابته لاحقًا لتقليص حضورهنّ الفعلي في الأحداث المؤسِّسة.',
    reality: 'المصادر المبكرة كالسيرة النبوية لابن إسحاق (عبر ابن هشام) وكتب الحديث توثّق أدوارًا محورية لخديجة بنت خويلد في الدعم الاقتصادي والمعنوي، ولعائشة بنت أبي بكر في نقل الحديث والفقه لاحقًا. المؤرخون يشيرون إلى أن نسبة الروايات عن النساء تراجعت في الطبقات المتأخرة من التدوين مقارنة بالطبقة الأولى، وهي ملاحظة إسنادية توثّقها الدراسات دون أن تعني إنكار الأدوار المبكرة نفسها.',
    note: '',
    verdict: 'fact',
    confidenceRating: 5,
    confidenceExplanation: 'الأدوار والوقائع مسندة بأصح الروايات المتواترة والمدونات التاريخية الأولى التي تلقت الأمة قبولها بالإجماع.'
  },
  {
    id: 'crusades-framing',
    era: 'uthmani',
    title: 'الحروب الصليبية: من بدأ الصراع؟',
    claim: 'يتكرر في الخطاب الشعبي على الجانبين تصوير الحروب الصليبية كاعتداء أحادي الجانب: إما "غزو أوروبي غير مُستفَزّ" أو "ردّ فعل دفاعي بحت".',
    reality: 'يُجمع المؤرخون (من رانسيمان إلى المؤرخين المعاصرين مثل توماس أسبريدج) على أن الحملة الأولى (1096م) انطلقت بدعوة من البابا أوربان الثاني استجابةً لطلب استغاثة بيزنطي، لكنها تحوّلت سريعًا إلى مشروع توسّع وضمّ أراضٍ يتجاوز الدفاع عن القسطنطينية. الصراع امتدّ قرنين تخلّلته تحالفات عابرة للأديان (كصلاح الدين مع بعض الأمراء الصليبيين) لا تدعم السرديات الأحادية لأي طرف.',
    note: 'مرجع متوازن: Thomas Asbridge, The Crusades: The Authoritative History of the War for the Holy Land (2010).',
    verdict: 'partial',
    confidenceRating: 5,
    confidenceExplanation: 'التوافق بين السجلات الإسلامية والبيزنطية واللاتينية المعاصرة يعطي توثيقاً متواتراً راسخاً للوقائع والأحداث الرئيسية.'
  },
  {
    id: 'science-golden-age',
    era: 'abbasi',
    title: '"العصر الذهبي" العلمي: أصالة أم نقل عن اليونان فقط؟',
    claim: 'يُطرح أحيانًا أن إسهامات العلماء المسلمين في الرياضيات والفلك والطب كانت مجرد "حفظ ونقل" لتراث يوناني، دون إضافة أصيلة تُذكر.',
    reality: 'يوثّق مؤرخو العلم كجورج صليبا وروشدي راشد إسهامات أصيلة تتجاوز النقل: كتطوير الجبر كحقل مستقل على يد الخوارزمي، ونقد بطليموس فلكيًا في مدرسة مراغة (ابن الشاطر، الطوسي) بما أثّر لاحقًا في نموذج كوبرنيكوس، وإسهامات ابن الهيثم في البصريات المنهجية. النقل عن اليونان كان نقطة انطلاق موثّقة، لا الحدّ النهائي للإنتاج العلمي.',
    note: 'انظر: George Saliba, Islamic Science and the Making of the European Renaissance (2007).',
    verdict: 'myth',
    confidenceRating: 5,
    confidenceExplanation: 'البحوث الحديثة في مخطوطات الفلك والرياضيات والطب تثبت يقيناً وعبر أدلة نصية ملموسة وجود إضافات أصيلة ونقد علمي جاد غير مسبوق.'
  },
  {
    id: 'orientalist-lens',
    era: 'hadith',
    title: 'الاستشراق: مدرسة موحّدة أم تيارات متعددة؟',
    claim: 'يُختزل أحيانًا "الاستشراق" بوصفه مؤامرة موحّدة الهدف لتشويه التاريخ الإسلامي، وكأن كل من كتب من الغربيين عن الإسلام ينطلق من نيّة واحدة.',
    reality: 'نقد إدوارد سعيد في كتابه "الاستشراق" (1978) استهدف أنماطًا خطابية متكررة مرتبطة بالسياق الاستعماري، لكن الحقل نفسه يضمّ تيارات متباينة: من مستشرقين ذوي نزعة استعلائية موثّقة، إلى باحثين قدّموا أعمالًا تحقيقية دقيقة لا تزال مرجعية (كتحقيقات النصوص وفهرسة المخطوطات). التعميم في أي الاتجاهين يُفوّت هذا التباين.',
    note: 'انظر أيضًا ردود منهجية على سعيد نفسه، مثل Robert Irwin, Dangerous Knowledge (2006)، لرؤية الجدل من زاوية نقدية مضادة.',
    verdict: 'debate',
    confidenceRating: 4,
    confidenceExplanation: 'الأدلة والتحاليل المنهجية التي طرحها النقاد أو المدافعون متوافرة بكثرة، مما يثبت وجاهة تصنيف الحقل كنشاط معرفي متباين المشارب والأغراض.'
  },
];
