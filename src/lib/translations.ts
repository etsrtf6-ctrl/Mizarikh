export type Language = 'ar' | 'darija' | 'en';

export interface Translations {
  appName: string;
  appSubtitle: string;
  diwanButton: string;
  themeDark: string;
  themeLight: string;
  themeDesert: string;
  themeEmerald: string;
  textareaPlaceholder: string;
  weighButton: string;
  weighing: string;
  filterEra: string;
  footerText: string;
  close: string;
  factLabel: string;
  partialLabel: string;
  mythLabel: string;
  debateLabel: string;
  save: string;
  saved: string;
  copy: string;
  copied: string;
  playAudio: string;
  stopAudio: string;
  voiceLoading: string;
  confidenceLabel: string;
  confidenceIndicator: string;
  historyTitle: string;
  savedTitle: string;
  settingsTitle: string;
  historyTab: string;
  savedTab: string;
  settingsTab: string;
  clearData: string;
  clearDataConfirm: string;
  modelLabel: string;
  detailLevelLabel: string;
  nadimToneLabel: string;
  languageLabel: string;
  autoSpeechLabel: string;
  modelLoading: string;
  noHistory: string;
  noSaved: string;
  detailStandard: string;
  detailAcademic: string;
  detailBrief: string;
  toneClassical: string;
  toneAcademic: string;
  toneSimplified: string;
  toneCritical: string;
  tonePoetic: string;
  toneSage: string;
  toneChronicler: string;
  eraAll: string;
  eraProphetic: string;
  eraUmayyad: string;
  eraAndalusian: string;
  eraModern: string;
  backToTop: string;
  nadimTitle: string;
  nadimSubtitle: string;
  nadimPlaceholder: string;
  nadimSend: string;
  nadimError: string;
  nadimInitMessage: string;
  nadimSuggestionsHeader: string;
  scaleTitle: string;
  scaleWeightBalancing: string;
  scaleFactStatus: string;
  scaleFactDesc: string;
  scaleMythStatus: string;
  scaleMythDesc: string;
  scalePartialStatus: string;
  scalePartialDesc: string;
  scaleDebateStatus: string;
  scaleDebateDesc: string;
  scaleClaimPan: string;
  scaleEvidencePan: string;
  scaleIndicator: string;
  tabAnalysis: string;
  tabWebVerify: string;
  tabDeepResearch: string;
  webVerifyTitle: string;
  webVerifyDesc: string;
  webVerifyButton: string;
  deepResearchTitle: string;
  deepResearchDesc: string;
  deepResearchButton: string;
  webReportTitle: string;
  deepResearchReportTitle: string;
  thinkingProcess: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  ar: {
    appName: "ميزان التاريخ",
    appSubtitle: "دعاوى شائعة عن التاريخ الإسلامي، تُوزَن مقابل ما توثّقه المصادر — بميزان علمي، لا بميزان الهوى.",
    diwanButton: "ديوان الموازنات",
    themeDark: "كوني غامق",
    themeLight: "مخطوطة فاتح",
    themeDesert: "صحراوي دافئ",
    themeEmerald: "زمردي أصيل",
    textareaPlaceholder: "اكتب دعوى تاريخية تريد وزنها… مثال: هل أحرق المسلمون مكتبة الإسكندرية؟",
    weighButton: "زِن الدعوى",
    weighing: "يُوزَن…",
    filterEra: "تصفية حسب العصر",
    footerText: "الميزان أداة توثيقية تعليمية؛ كل قضية تُشفَع بمرجع للمراجعة والتحقّق المستقل.",
    close: "إغلاق",
    factLabel: "حقيقة موثقة",
    partialLabel: "دقة جزئية مع مبالغات",
    mythLabel: "خرافة / مبالغة لا أصل لها",
    debateLabel: "محل خلاف أكاديمي وسجال",
    save: "حفظ في السجل",
    saved: "محفوظ في السجل",
    copy: "نسخ التحقيق",
    copied: "تم نسخ النص",
    playAudio: "استمع للنديم",
    stopAudio: "إيقاف القراءة",
    voiceLoading: "تجهيز تلاوة النديم...",
    confidenceLabel: "مؤشر الثقة واليقين التاريخي",
    confidenceIndicator: "مؤشر الثقة التاريخي",
    historyTitle: "سجل الموازنات السابقة",
    savedTitle: "الموازنات التاريخية المحفوظة",
    settingsTitle: "إعدادات ديوان ميزان التاريخ",
    historyTab: "سجل البحث",
    savedTab: "المحفوظات",
    settingsTab: "خيارات المنصة",
    clearData: "مسح جميع بيانات الديوان",
    clearDataConfirm: "هل أنت متأكد من مسح جميع السجلات والإعدادات المحفوظة؟ لا يمكن التراجع عن هذا الإجراء.",
    modelLabel: "نموذج الذكاء الاصطناعي",
    detailLevelLabel: "عمق التحليل والتحقيق",
    nadimToneLabel: "نبرة النديم المساعد",
    languageLabel: "لغة الواجهة ومخرجات البحث",
    autoSpeechLabel: "تشغيل القراءة الصوتية تلقائياً",
    modelLoading: "يتم تحديث النماذج...",
    noHistory: "لا توجد أي موازنات تاريخية في سجل بحثك حالياً.",
    noSaved: "لم تقم بحفظ أي موازنة في هذا السجل بعد.",
    detailStandard: "متزن وشامل الإحاطة",
    detailAcademic: "أكاديمي صارم (نقد المصادر والأسانيد)",
    detailBrief: "موجز ومباشر بأهم الخلاصات",
    toneClassical: "وقور رصين (بلاغة منمقة تليق بعلماء السلف)",
    toneAcademic: "أكاديمي محايد وصارم علمياً",
    toneSimplified: "مبسط وودود ومناسب لغير المتخصصين",
    toneCritical: "ناقد تاريخي محقق (يفكك الروايات بصرامة)",
    tonePoetic: "شاعر أندلسي (بلاغة أدبية وجمال أدبي)",
    toneSage: "حكيم ذو بصيرة (يجمع بين العقل والنقل)",
    toneChronicler: "مؤرخ متبحر في السير (يستعرض التفاصيل بدقة)",
    eraAll: "كافة العصور",
    eraProphetic: "النبوي والراشدي",
    eraUmayyad: "الأموي والعباسي",
    eraAndalusian: "الأندلسي والعثماني",
    eraModern: "الاستشراق والتاريخ الحديث",
    backToTop: "العودة للأعلى",
    nadimTitle: "النديم المؤرخ",
    nadimSubtitle: "مساعدك الخاص في تتبع الأسانيد وتدقيق السير والمصادر التاريخية",
    nadimPlaceholder: "اسأل النديم عن أي تفصيل تاريخي أو مراجع إضافية...",
    nadimSend: "أرسل",
    nadimError: "تعذّر الحصول على رد من النديم. يرجى المحاولة لاحقاً.",
    nadimInitMessage: "مرحباً بك يا رعاك الله. أنا النديم، مؤرخك ومساعدك الشخصي في رحلتك عبر أروقة التاريخ الإسلامي الموثق. يمكنك سؤالي عن الأسانيد والمصادر، أو طلب تدقيق في أي رواية تشغل بالك.",
    nadimSuggestionsHeader: "أسئلة مقترحة للنديم:",
    scaleTitle: "مؤشر ميزان الأثر",
    scaleWeightBalancing: "وزن الأدلة قيد الموازنة...",
    scaleFactStatus: "رجحان كفة اليقين التاريخي",
    scaleFactDesc: "الأدلة والقرائن التاريخية المتواترة تدعم صحة هذه القضية بوزن تاريخي راجح.",
    scaleMythStatus: "سقوط الادعاء تاريخياً",
    scaleMythDesc: "وزن التحقيق يبين خلو الادعاء من السند، وصنف كخرافة أو مبالغة مخترعة.",
    scalePartialStatus: "دقة جزئية مع مبالغات",
    scalePartialDesc: "نواة القضية صحيحة تاريخياً، لكن التفاصيل المتداولة شعبياً تعرضت لزيادات ومبالغات.",
    scaleDebateStatus: "تعادل الأدلة والسجال مستمر",
    scaleDebateDesc: "تقف كفتا الميزان بالتساوي لتعارض القرائن وتعدد القراءات بين المدارس التاريخية.",
    scaleClaimPan: "كفة الادعاء",
    scaleEvidencePan: "كفة التوثيق",
    scaleIndicator: "مؤشر ميزان الأثر",
    tabAnalysis: "ميزان التحقيق",
    tabWebVerify: "التدقيق الرقمي",
    tabDeepResearch: "البحث الأكاديمي",
    webVerifyTitle: "تحقق مباشر عبر ويب غوغل",
    webVerifyDesc: "تقصي المصادر الحالية والمواقع الرقمية للتأكد من صحة الدعوى أو نفيها باستخدام تقنية غوغل غراوندينغ الحديثة.",
    webVerifyButton: "ابدأ التدقيق اللحظي",
    deepResearchTitle: "البحث الأكاديمي العميق",
    deepResearchDesc: "إطلاق وكيل بحث مستقل لبناء دراسة تاريخية شاملة في عدة فصول مع تحليل معمق للمصادر والمخطوطات.",
    deepResearchButton: "أطلق وكيل البحث العميق",
    webReportTitle: "تقرير التدقيق المباشر من الويب",
    deepResearchReportTitle: "نتائج البحث والدراسة المعمقة",
    thinkingProcess: "عملية تفكير وتقصي الوكيل الحالية:"
  },
  darija: {
    appName: "ميزان التاريخ بالدارجة",
    appSubtitle: "شائعات وأقوال دايرة على التاريخ الإسلامي، كنزنوها بالصح مع المصادر التاريخية المعتمدة — بميزان العلم والحياد، بلا عاطفة.",
    diwanButton: "ديوان الموازنات",
    themeDark: "كوني كحل (مظلم)",
    themeLight: "مخطوطة تقليدية فاتحة",
    themeDesert: "صحراوي دافي",
    themeEmerald: "زمردي أصيل",
    textareaPlaceholder: "اكتب شي فكرة ولا قصة تاريخية بغيتي نوزنوها… مثال: واش بالصح المسلمين حرقو مكتبة الإسكندرية؟",
    weighButton: "وزن القصة",
    weighing: "كنوزنوها...",
    filterEra: "عزل على حساب العصر",
    footerText: "الميزان أداة تعليمية وتوثيقية؛ كل قضية كنعطيو عليها المراجع الحقيقية باش تبحث وتأكد براسك بكل حرية.",
    close: "سد الصفحة",
    factLabel: "حقيقة تاريخية تابتة بالصح",
    partialLabel: "فيه شوية د الصحة مع زيادات ومبالغات",
    mythLabel: "خرافة وما كاين منها والو ف التاريخ",
    debateLabel: "قضية فيها خلاف كبير وسجال بين المؤرخين",
    save: "حفظ ف السجل",
    saved: "محفوظ ف السجل دياولك",
    copy: "نسخ التحقيق",
    copied: "تنسخ النص بنجاح",
    playAudio: "سمع للنديم بالصوت",
    stopAudio: "حبس الصوت",
    voiceLoading: "كيوجد الصوت د النديم...",
    confidenceLabel: "مؤشر الثقة واليقين التاريخي",
    confidenceIndicator: "ثقة تاريخية",
    historyTitle: "الموازنات اللي درتي قبل",
    savedTitle: "الموازنات اللي حفظتي عندك",
    settingsTitle: "إعدادات منصة ميزان التاريخ",
    historyTab: "تاريخ البحث",
    savedTab: "المحفوظات",
    settingsTab: "إعدادات المنصة",
    clearData: "مسح كاع البيانات والديوان",
    clearDataConfirm: "واش بالصح متأكد بغيتي تمسح كاع الموازنات اللي حفظتي والإعدادات؟ هاد الشي ما يمكنش ترجع فيه من بعد.",
    modelLabel: "نموذج الذكاء الاصطناعي (الموديل)",
    detailLevelLabel: "شحال بغيتي د التفصيل ف التحقيق",
    nadimToneLabel: "طريقة هضرة النديم المساعد",
    languageLabel: "اللغة ديال الواجهة والتحقيق",
    autoSpeechLabel: "خدم الصوت نيشان ملي يسالي التحقيق",
    modelLoading: "كنجيبو الموديلات...",
    noHistory: "ما عندك حتى شي بحث قديم هنا دابا.",
    noSaved: "مازال ما حفظتي حتى شي موازنة تاريخية عندك.",
    detailStandard: "مفصل ومتزن وواضح",
    detailAcademic: "أكاديمي واعر ودقيق بزاف (نقد الأسانيد والمصادر بالصح)",
    detailBrief: "ملخص ومباشر دغيا دغيا",
    toneClassical: "وقور وكلاسيكي بالبلاغة د الفصحى",
    toneAcademic: "أكاديمي محايد وصارم بلاما يزوق الهضرة",
    toneSimplified: "ساهل وبسيط ومفهوم لأي واحد",
    toneCritical: "ناقد تاريخي حقيقي (كيحلل الهضرة بالصحيح)",
    tonePoetic: "شاعر أندلسي (كلام زوين وبليغ)",
    toneSage: "حكيم بعقلو (كيجمع بين العقل والتاريخ)",
    toneChronicler: "مؤرخ حراي في السير (كيجيب التفاصيل الصغيرة)",
    eraAll: "كاع العصور",
    eraProphetic: "الزمن النبوي والخلافة الراشدة",
    eraUmayyad: "الدولة الأموية والعباسية",
    eraAndalusian: "الأندلس والعهد العثماني",
    eraModern: "الاستشراق والتاريخ الحديث",
    backToTop: "رجع للفوق",
    nadimTitle: "النديم المؤرخ",
    nadimSubtitle: "مساعدك الخاص باش تتبع الأسانيد وتدقق ف الروايات التاريخية بالصح",
    nadimPlaceholder: "سول النديم على أي تفصيل تاريخي ولا مراجع بغيتي...",
    nadimSend: "صيفط",
    nadimError: "وقع مشكل مع النديم. عاود جرب من بعد عافاك.",
    nadimInitMessage: "أهلاً وسهلاً بيك أ الشريف. أنا النديم، المساعد التاريخي ديالك فهاد السفر عبر تاريخنا الموثق. سولني على المصادر والأسانيد ولا أي رواية باغي تفهمها مزيان بالصح.",
    nadimSuggestionsHeader: "أسئلة مقترحة للنديم:",
    scaleTitle: "ميزان الأثر",
    scaleWeightBalancing: "كنوزنو ف الأدلة والقرائن...",
    scaleFactStatus: "رجحان كفة اليقين التاريخي بالصح",
    scaleFactDesc: "الأدلة والقرائن التاريخية المتواترة كتبين بلي هاد القضية صحيحة وتابتة مزيان.",
    scaleMythStatus: "سقوط الادعاء تاريخياً وبان بلي خرافة",
    scaleMythDesc: "ملي حققنا بان بلي هاد القصة ما كاين منها والو وما عندها حتى سند تاريخي.",
    scalePartialStatus: "فيه شوية د الصح ولكن مع مبالغات بزاف",
    scalePartialDesc: "الأصل د القصة صحيح كاين منو، ولكن الناس زادوا فيه بزاف د المبالغات والزيادات.",
    scaleDebateStatus: "كفات الميزان مقادين والخلاف باقي داير",
    scaleDebateDesc: "الأدلة متساوية من الجهتين، وكاين نقاش وسجال حامي بين كبار المؤرخين.",
    scaleClaimPan: "كفة الإشاعة",
    scaleEvidencePan: "كفة التوثيق والتحقيق",
    scaleIndicator: "مؤشر ميزان الأثر",
    tabAnalysis: "الميزان",
    tabWebVerify: "تدقيق الويب",
    tabDeepResearch: "بحث معمق",
    webVerifyTitle: "تحقق مباشر ف الويب دابا",
    webVerifyDesc: "كنقلبو ف المواقع والمراجع الرقمية باش نتأكدوا واش هاد الهضرة صحيحة ولا لا بخدمة غوغل غراوندينغ.",
    webVerifyButton: "ابدأ التدقيق دابا",
    deepResearchTitle: "البحث الأكاديمي المجهد",
    deepResearchDesc: "خدم وكيل ذكي باش يدير بحث طويل ومفصل فيه بزاف د الأجزاء على هاد الموضوع من المصادر الأصلية.",
    deepResearchButton: "خدم وكيل البحث المعمق",
    webReportTitle: "تقرير التدقيق المباشر د الويب",
    deepResearchReportTitle: "نتائج البحث والدراسة الطويلة",
    thinkingProcess: "الوكيل دابا كيفكر وتيقلب ف:"
  },
  en: {
    appName: "Mizan Al-Tariq",
    appSubtitle: "Common claims about Islamic history, weighed against primary documented sources — with an academic, objective scale.",
    diwanButton: "Archives",
    themeDark: "Cosmic Dark",
    themeLight: "Parchment Light",
    themeDesert: "Warm Desert",
    themeEmerald: "Imperial Emerald",
    textareaPlaceholder: "Enter a historical claim to weigh... e.g., Did Muslims burn the Library of Alexandria?",
    weighButton: "Weigh Claim",
    weighing: "Weighing...",
    filterEra: "Filter by Era",
    footerText: "Mizan is an educational and documentary tool; every analyzed claim is supported by references for independent verification.",
    close: "Close",
    factLabel: "Documented Fact",
    partialLabel: "Partial Accuracy with Exaggerations",
    mythLabel: "Unfounded Myth / Exaggeration",
    debateLabel: "Academic Debate & Controversy",
    save: "Save to Records",
    saved: "Saved in Records",
    copy: "Copy Analysis",
    copied: "Copied to clipboard",
    playAudio: "Listen to Nadim",
    stopAudio: "Stop Reading",
    voiceLoading: "Preparing Nadim's narration...",
    confidenceLabel: "Historical Confidence & Certainty Index",
    confidenceIndicator: "Confidence Index",
    historyTitle: "History of Past Balances",
    savedTitle: "Saved Historical Balances",
    settingsTitle: "Mizan Al-Tariq Settings",
    historyTab: "History",
    savedTab: "Saved",
    settingsTab: "Settings",
    clearData: "Clear All Data",
    clearDataConfirm: "Are you sure you want to clear all history, saved records, and settings? This action cannot be undone.",
    modelLabel: "AI Model",
    detailLevelLabel: "Analysis Depth & Detail",
    nadimToneLabel: "Nadim's Conversational Tone",
    languageLabel: "Interface & Investigation Language",
    autoSpeechLabel: "Auto-play Speech Analysis",
    modelLoading: "Updating models...",
    noHistory: "No past investigations in your search history yet.",
    noSaved: "You haven't saved any investigations yet.",
    detailStandard: "Balanced & Comprehensive",
    detailAcademic: "Strict Academic (Critique of Sources & Chains)",
    detailBrief: "Brief & Direct Summary",
    toneClassical: "Dignified Classical (Eloquent and respectful)",
    toneAcademic: "Strict Academic (Neutral and scientific)",
    toneSimplified: "Simplified Friendly (Easy to understand)",
    toneCritical: "Critical Historian (Strictly deconstructs narratives)",
    tonePoetic: "Andalusian Poet (Eloquent literary beauty)",
    toneSage: "Insightful Sage (Balances reason and tradition)",
    toneChronicler: "Deep Chronicler (Detailed biographical precision)",
    eraAll: "All Eras",
    eraProphetic: "Prophetic & Rashidun",
    eraUmayyad: "Umayyad & Abbasid",
    eraAndalusian: "Andalusian & Ottoman",
    eraModern: "Orientalism & Modern History",
    backToTop: "Back to Top",
    nadimTitle: "Nadim the Historian",
    nadimSubtitle: "Your personal assistant for checking chains of narration, biographies, and historical sources",
    nadimPlaceholder: "Ask Nadim for any historical details, primary sources, or reference validation...",
    nadimSend: "Send",
    nadimError: "Could not receive a response from Nadim. Please try again later.",
    nadimInitMessage: "Welcome, my fellow seeker of truth. I am Nadim, your personal historian and guide through the annals of documented Islamic history. Feel free to ask me about chains of narration, source verification, or any story you wish to examine.",
    nadimSuggestionsHeader: "Suggested questions for Nadim:",
    scaleTitle: "Evidence Balance Scale",
    scaleWeightBalancing: "Weighing historical evidence...",
    scaleFactStatus: "Preponderance of Historical Fact",
    scaleFactDesc: "Mutawatir and highly reliable historical evidence supports the truth of this claim with solid historical weight.",
    scaleMythStatus: "Claim Fails Under Historical Scrutiny",
    scaleMythDesc: "Rigorous critique reveals a total lack of historical foundation, classifying this claim as a myth or sheer exaggeration.",
    scalePartialStatus: "Partial Accuracy with Folkloric Inflation",
    scalePartialDesc: "The core of the claim has a true historical basis, but the popular retellings have accumulated massive additions.",
    scaleDebateStatus: "Pans are Balanced; Debate is Ongoing",
    scaleDebateDesc: "Historical evidence stands balanced; conflicting records and different readings divide top academic schools.",
    scaleClaimPan: "Claim Pan",
    scaleEvidencePan: "Verification Pan",
    scaleIndicator: "Evidence Weight Indicator",
    tabAnalysis: "Investigation",
    tabWebVerify: "Digital Verify",
    tabDeepResearch: "Deep Study",
    webVerifyTitle: "Real-Time Google Web Search",
    webVerifyDesc: "Investigate current web sources and digital references to confirm or debunk this claim using Google Grounding technology.",
    webVerifyButton: "Start Web Verification",
    deepResearchTitle: "Intensive Academic Research",
    deepResearchDesc: "Launch an autonomous agent to build an exhaustive multi-step historical study with deep source analysis.",
    deepResearchButton: "Launch Research Agent",
    webReportTitle: "Live Web Search Report",
    deepResearchReportTitle: "Comprehensive Study Findings",
    thinkingProcess: "Current Agent Thinking Process:"
  }
};
