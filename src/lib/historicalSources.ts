export interface HistoricalSource {
  id: string;
  name: string;
  author: string;
  period: string;
  description: string;
  category: 'history' | 'biography' | 'geography' | 'hadith' | 'other';
}

export const HISTORICAL_SOURCES: Record<string, HistoricalSource> = {
  'الكامل في التاريخ': {
    id: 'alkamil',
    name: 'الكامل في التاريخ',
    author: 'عز الدين ابن الأثير',
    period: 'القرن السابع الهجري',
    description: 'كتاب تاريخي ضخم، يعد من أمهات كتب التاريخ، يبدأ من أول الزمان حتى سنة 628 هـ. تميز بموضوعيته وترتيبه للأحداث حسب السنين.',
    category: 'history'
  },
  'تاريخ الطبري': {
    id: 'tabari',
    name: 'تاريخ الرسل والملوك',
    author: 'محمد بن جرير الطبري',
    period: 'القرن الثالث/الرابع الهجري',
    description: 'يُعرف بتارِيخ الطبري، وهو من أهم المصادر في التاريخ الإسلامي. يعتمد منهج الرواية بالإسناد ويغطي تاريخ العالم منذ الخليقة حتى سنة 302 هـ.',
    category: 'history'
  },
  'البداية والنهاية': {
    id: 'bidayah',
    name: 'البداية والنهاية',
    author: 'إسماعيل بن كثير (ابن كثير)',
    period: 'القرن الثامن الهجري',
    description: 'موسوعة تاريخية كبرى، تبدأ من خلق الكون والأنبياء وصولاً إلى التاريخ الإسلامي ونهاية الزمان (الفتن والملاحم).',
    category: 'history'
  },
  'مروج الذهب': {
    id: 'murooj',
    name: 'مروج الذهب ومعادن الجوهر',
    author: 'علي بن الحسين المسعودي',
    period: 'القرن الرابع الهجري',
    description: 'كتاب يجمع بين التاريخ والجغرافيا، ويُعتبر المسعودي فيه "هيرودوت العرب". يركز على أخبار الملوك والأمم وحضاراتهم.',
    category: 'history'
  },
  'مقدمة ابن خلدون': {
    id: 'muqaddimah',
    name: 'مقدمة ابن خلدون',
    author: 'عبد الرحمن بن خلدون',
    period: 'القرن الثامن الهجري',
    description: 'تعد المؤسس لعلم الاجتماع (العمران البشري). ناقش فيها قوانين قيام وسقوط الدول والعصبيات ومنهج النقد التاريخي.',
    category: 'history'
  },
  'فتوح البلدان': {
    id: 'futuh',
    name: 'فتوح البلدان',
    author: 'أحمد بن يحيى البلاذري',
    period: 'القرن الثالث الهجري',
    description: 'من أوائل الكتب التي أرخت للفتوحات الإسلامية منذ عصر النبي ﷺ حتى زمن المؤلف، مع التركيز على الجوانب الإدارية والمالية.',
    category: 'history'
  },
  'أسد الغابة': {
    id: 'asad',
    name: 'أسد الغابة في معرفة الصحابة',
    author: 'عز الدين ابن الأثير',
    period: 'القرن السابع الهجري',
    description: 'مرجع شامل في تراجم صحابة النبي ﷺ، يحتوي على أكثر من سبعة آلاف ترجمة.',
    category: 'biography'
  },
  'سير أعلام النبلاء': {
    id: 'siyar',
    name: 'سير أعلام النبلاء',
    author: 'شمس الدين الذهبي',
    period: 'القرن الثامن الهجري',
    description: 'موسوعة في تراجم الأعلام والعلماء والملوك، تتميز بنقد الذهبي للروايات والرجال بإنصاف ودقة.',
    category: 'biography'
  },
  'تاريخ الخلفاء': {
    id: 'khulafa',
    name: 'تاريخ الخلفاء',
    author: 'جلال الدين السيوطي',
    period: 'القرن التاسع الهجري',
    description: 'يؤرخ للخلفاء منذ عهد أبي بكر الصديق رضي الله عنه حتى عهد السيوطي في العصر المملوكي، مع ذكر النوادر والأشعار.',
    category: 'history'
  },
  'صحيح البخاري': {
    id: 'bukhari',
    name: 'الجامع المسند الصحيح المختصر (صحيح البخاري)',
    author: 'محمد بن إسماعيل البخاري',
    period: 'القرن الثالث الهجري',
    description: 'أصح كتاب بعد القرآن الكريم عند أهل السنة والجماعة، جمع فيه المؤلف الأحاديث النبوية الصحيحة المسندة.',
    category: 'hadith'
  },
  'صحيح مسلم': {
    id: 'muslim',
    name: 'المسند الصحيح (صحيح مسلم)',
    author: 'مسلم بن الحجاج النيسابوري',
    period: 'القرن الثالث الهجري',
    description: 'ثاني أصح كتب الحديث بعد صحيح البخاري، اشتهر بدقة ترتيبه وسياقه للأحاديث.',
    category: 'hadith'
  },
  'طبقات ابن سعد': {
    id: 'saad',
    name: 'الطبقات الكبرى',
    author: 'محمد بن سعد بن منيع',
    period: 'القرن الثالث الهجري',
    description: 'من أهم المصادر في السيرة النبوية وتراجم الصحابة والتابعين، رتبهم المؤلف على حسب الطبقات.',
    category: 'biography'
  },
  'الأغاني': {
    id: 'aghani',
    name: 'كتاب الأغاني',
    author: 'أبو الفرج الأصفهاني',
    period: 'القرن الرابع الهجري',
    description: 'موسوعة أدبية وتاريخية ضخمة، تؤرخ للأغاني العربية وأخبار الشعراء والملوك في العصر الجاهلي والإسلامي والأموي والعباسي.',
    category: 'other'
  }
};

export const findSourceByName = (name: string): HistoricalSource | undefined => {
  // Try exact match
  if (HISTORICAL_SOURCES[name]) return HISTORICAL_SOURCES[name];
  
  // Try partial match
  const entries = Object.entries(HISTORICAL_SOURCES);
  for (const [key, value] of entries) {
    if (name.includes(key) || key.includes(name)) {
      return value;
    }
  }
  return undefined;
};
