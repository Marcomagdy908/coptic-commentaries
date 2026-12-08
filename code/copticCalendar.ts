import { CopticDateInfo, CopticFast, CopticMonth, CopticSeason } from '../types/calendar';

/**
 * In the Coptic Orthodox liturgical calendar (matching Ashfeer),
 * the new liturgical day begins at 6:00 PM (18:00) with Vespers.
 */
export const COPTIC_NEW_DAY_START_HOUR = 18;

let runtimeSunsetRolloverEnabled = true;
let runtimeSunsetRolloverHour = COPTIC_NEW_DAY_START_HOUR;

export function setLiturgicalSunsetConfig(options: {
  enabled?: boolean;
  startHour?: number;
}): void {
  if (typeof options.enabled === 'boolean') {
    runtimeSunsetRolloverEnabled = options.enabled;
  }
  if (typeof options.startHour === 'number' && Number.isFinite(options.startHour)) {
    runtimeSunsetRolloverHour = Math.max(0, Math.min(23, Math.floor(options.startHour)));
  }
}

export function getLiturgicalSunsetConfig(): { enabled: boolean; startHour: number } {
  return {
    enabled: runtimeSunsetRolloverEnabled,
    startHour: runtimeSunsetRolloverHour,
  };
}

/**
 * Returns a Date shifted to the next calendar day (at 12:00 local time)
 * when sunset rollover is enabled and the input date's local hour is at or after the configured Vespers hour.
 */
export function getLiturgicalEffectiveDate(date: Date = new Date()): Date {
  if (!runtimeSunsetRolloverEnabled) {
    return date;
  }
  if (date.getHours() >= runtimeSunsetRolloverHour) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1, 12, 0, 0, 0);
  }
  return date;
}

/**
 * Returns local YYYY-MM-DD string without UTC timezone offset skew
 */
export function formatLocalDateISO(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}


export const ARABIC_DAY_NAMES: readonly string[] = [
  'الأحد',
  'الإثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
];

export const ARABIC_GREGORIAN_MONTH_NAMES: readonly string[] = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

export const COPTIC_MONTH_NAMES = {
  [CopticMonth.THOUT]: { cop: 'Ⲑⲱⲟⲩⲧ', ar: 'توت', en: 'Thout' },
  [CopticMonth.PAOPI]: { cop: 'Ⲡⲁⲱⲡⲓ', ar: 'بابه', en: 'Paopi' },
  [CopticMonth.HATHOR]: { cop: 'Ϩⲁⲑⲱⲱⲣ', ar: 'هاتور', en: 'Hathor' },
  [CopticMonth.KIAHK]: { cop: 'Ⲭⲟⲓⲁⲕ', ar: 'كيهك', en: 'Kiahk' },
  [CopticMonth.TOBI]: { cop: 'Ⲧⲱⲃⲓ', ar: 'طوبة', en: 'Tobi' },
  [CopticMonth.MESHIR]: { cop: 'Ⲙⲉϣⲓⲣ', ar: 'أمشير', en: 'Meshir' },
  [CopticMonth.PAREMHAT]: { cop: 'Ⲡⲁⲣⲉⲙϩⲁⲧ', ar: 'برمهات', en: 'Paremhat' },
  [CopticMonth.PARMOUTI]: { cop: 'Ⲩⲁⲣⲙⲟⲩⲑⲓ', ar: 'برمودة', en: 'Parmouti' },
  [CopticMonth.PASHONS]: { cop: 'Ⲡⲁϣⲟⲛⲥ', ar: 'بشنس', en: 'Pashons' },
  [CopticMonth.PAONI]: { cop: 'Ⲡⲁⲱⲛⲓ', ar: 'بؤونة', en: 'Paoni' },
  [CopticMonth.EPIP]: { cop: 'Ⲉⲡⲏⲡ', ar: 'أبيب', en: 'Epip' },
  [CopticMonth.MESORI]: { cop: 'Ⲙⲉⲥⲱⲣⲏ', ar: 'مسرى', en: 'Mesori' },
  [CopticMonth.PI_KOGI_ENAVOT]: { cop: 'Ⲡⲓⲕⲟⲩϫⲓ ⲛⲁ̀ⲃⲟⲧ', ar: 'النسيء', en: 'Pi Kogi Enavot' },
};

/**
 * Calculates Coptic Pascha (Resurrection Sunday) date for a Gregorian Year
 * using the Alexandrian Computus cycle.
 */
export function getCopticResurrectionDate(gregorianYear: number): Date {
  const a = gregorianYear % 19;
  const b = gregorianYear % 4;
  const c = gregorianYear % 7;
  const d = (19 * a + 15) % 30;
  const e = (2 * b + 4 * c + 6 * d + 6) % 7;
  const julianDay = 22 + d + e;

  let month = 4; // April
  let day = julianDay - 31;
  if (julianDay <= 31) {
    month = 3; // March
    day = julianDay;
  }

  // Convert Julian date to Gregorian (+13 days offset)
  const julianDateMs = Date.UTC(gregorianYear, month - 1, day);
  const gregorianPascha = new Date(julianDateMs + 13 * 24 * 60 * 60 * 1000);
  return gregorianPascha;
}

/**
 * Returns the signed integer number of days from Coptic Resurrection Sunday for the given date's year.
 * Compares calendar dates in UTC midnight so local timezone offsets never skew the day delta.
 */
export function getDaysFromCopticResurrection(date: Date = new Date()): number {
  const effectiveDate = getLiturgicalEffectiveDate(date);
  const resurrectionDate = getCopticResurrectionDate(effectiveDate.getFullYear());
  const dayMs = 24 * 60 * 60 * 1000;
  const localAsUtc = Date.UTC(
    effectiveDate.getFullYear(),
    effectiveDate.getMonth(),
    effectiveDate.getDate()
  );
  const resurrectionUtc = Date.UTC(
    resurrectionDate.getUTCFullYear(),
    resurrectionDate.getUTCMonth(),
    resurrectionDate.getUTCDate()
  );
  return Math.round((localAsUtc - resurrectionUtc) / dayMs);
}

/**
 * Returns true if the signed day delta from Coptic Resurrection falls in Jonah's Fast (Nineveh Fast):
 * Monday–Wednesday two weeks before Great Lent (-69 to -67).
 */
export function isJonahFastOffset(diffFromResurrection: number): boolean {
  return diffFromResurrection >= -69 && diffFromResurrection <= -67;
}

/**
 * Returns true if the signed day delta from Coptic Resurrection is Jonah's Passover (Thursday -66).
 */
export function isJonahPassoverOffset(diffFromResurrection: number): boolean {
  return diffFromResurrection === -66;
}

/**
 * Returns Nativity start day (28 in post-leap Coptic years where cYear % 4 === 0, else 29)
 * and Paramoun eve day (27 vs 28).
 */
export function getNativityBounds(copticYear: number): {
  nativityStartDay: number;
  paramounEveDay: number;
} {
  const isPostLeap = copticYear % 4 === 0;
  return {
    nativityStartDay: isPostLeap ? 28 : 29,
    paramounEveDay: isPostLeap ? 27 : 28,
  };
}

/**
 * Computes active fasting period or feast day dynamically relative to Coptic Paschal Cycle
 */
export function computeCopticSeasonAndFasts(
  date: Date,
  cMonth: CopticMonth,
  cDay: number,
  cYear?: number
): { fast: CopticFast; fastDesc: string; isFeast: boolean; feastTitle?: string } {
  const effectiveDate = getLiturgicalEffectiveDate(date);
  const diffFromResurrection = getDaysFromCopticResurrection(effectiveDate);
  const resolvedYear =
    typeof cYear === 'number'
      ? cYear
      : effectiveDate.getFullYear() - (effectiveDate.getMonth() < 8 ? 284 : 283);
  const { nativityStartDay, paramounEveDay } = getNativityBounds(resolvedYear);

  // 1. Resurrection Feast & Holy 50 Days (ⲡⲓⲡⲉⲛⲧⲏⲕⲟⲥⲧⲁⲣⲓⲟⲛ)
  if (diffFromResurrection >= 0 && diffFromResurrection <= 49) {
    if (diffFromResurrection === 0) {
      return {
        fast: 'HOLY_FIFTY_DAYS',
        fastDesc: 'عيد القيامة المجيد (فترة فرح - لا صوم فيها)',
        isFeast: true,
        feastTitle: 'عيد القيامة المجيد (ⲡⲓⲁ̀ⲛⲁⲥⲧⲁⲥⲓⲥ)',
      };
    }
    if (diffFromResurrection === 7) {
      return {
        fast: 'HOLY_FIFTY_DAYS',
        fastDesc: 'أحد توما — الخماسين المقدسة (فترة فرح)',
        isFeast: true,
        feastTitle: 'أحد توما الرسول',
      };
    }
    if (diffFromResurrection === 39) {
      return {
        fast: 'HOLY_FIFTY_DAYS',
        fastDesc: 'عيد الصعود المجيد — الخماسين المقدسة',
        isFeast: true,
        feastTitle: 'عيد الصعود المجيد',
      };
    }
    if (diffFromResurrection === 49) {
      return {
        fast: 'HOLY_FIFTY_DAYS',
        fastDesc: 'عيد العنصرة المجيد (حلول الروح القدس)',
        isFeast: true,
        feastTitle: 'عيد العنصرة المجيد',
      };
    }
    if (cMonth === CopticMonth.PASHONS && cDay === 24) {
      return {
        fast: 'HOLY_FIFTY_DAYS',
        fastDesc: 'عيد دخول السيد المسيح أرض مصر — الخماسين المقدسة',
        isFeast: true,
        feastTitle: 'عيد دخول السيد المسيح أرض مصر',
      };
    }
    return {
      fast: 'HOLY_FIFTY_DAYS',
      fastDesc: 'فترة الخماسين المقدسة (فترة فرح كنسي - لا صوم فيها)',
      isFeast: true,
      feastTitle: 'فترة الخماسين المقدسة',
    };
  }

  // 2. Great Fast & Holy Pascha Week (ⲧⲛⲏⲥⲧⲓⲁ ⲉⲑⲟⲩⲁⲃ)
  if (diffFromResurrection >= -55 && diffFromResurrection < 0) {
    if (diffFromResurrection === -7) {
      return {
        fast: 'HOLY_PASCHA',
        fastDesc: 'أحد الشعانين المبارك — بداية أسبوع الآلام المقدس',
        isFeast: true,
        feastTitle: 'أحد الشعانين المبارك',
      };
    }
    if (diffFromResurrection >= -6) {
      const holyWeekLabel =
        diffFromResurrection === -3
          ? 'خميس العهد المقدس (أسبوع الآلام)'
          : diffFromResurrection === -2
          ? 'الجمعة العظيمة (جمعة الآلام)'
          : diffFromResurrection === -1
          ? 'سبت الفرح (أبو غالمسيس)'
          : 'أسبوع الآلام المقدسة (البصخة المقدسة)';
      return {
        fast: 'HOLY_PASCHA',
        fastDesc: holyWeekLabel,
        isFeast: false,
      };
    }
    if (cMonth === CopticMonth.PAREMHAT && cDay === 29 && diffFromResurrection < -7) {
      return {
        fast: 'GREAT_FAST',
        fastDesc: 'عيد البشارة المجيد — الصوم الكبير المقدس',
        isFeast: true,
        feastTitle: 'عيد البشارة المجيد',
      };
    }
    if (cMonth === CopticMonth.PAREMHAT && cDay === 10 && diffFromResurrection < -7) {
      return {
        fast: 'GREAT_FAST',
        fastDesc: 'عيد الصليب المجيد — الصوم الكبير المقدس',
        isFeast: true,
        feastTitle: 'عيد الصليب المجيد',
      };
    }
    if (diffFromResurrection === -9) {
      return { fast: 'GREAT_FAST', fastDesc: 'جمعة ختام الصوم الكبير', isFeast: false };
    }
    if (diffFromResurrection === -8) {
      return { fast: 'GREAT_FAST', fastDesc: 'سبت لعازر (الصوم الكبير المقدس)', isFeast: false };
    }
    return { fast: 'GREAT_FAST', fastDesc: 'الصوم الكبير المقدس (الأربعين المقدسة وأسبوع الاستعداد)', isFeast: false };
  }

  // 3. Jonah's Fast (ⲛⲏⲥⲧⲓⲁ ⲛ̀ⲓⲱⲛⲁⲥ) - 69 to 67 days before Resurrection, and Jonah's Passover (-66)
  if (isJonahFastOffset(diffFromResurrection)) {
    return { fast: 'JONAH_FAST', fastDesc: 'صوم يونان النبي (صوم نينوى - ٣ أيام)', isFeast: false };
  }
  if (isJonahPassoverOffset(diffFromResurrection)) {
    return { fast: 'NONE', fastDesc: 'فصح يونان النبي (عيد سيدي مصغر)', isFeast: true, feastTitle: 'فصح يونان النبي' };
  }

  // 4. Apostles Fast (ⲛⲏⲥⲧⲓⲁ ⲛ̀ⲛⲓⲁ̀ⲡⲟⲥⲧⲟⲗⲟⲥ)
  // Starts Pentecost + 1 day (day 50 after Resurrection) until 5 Epip (July 12)
  if (
    diffFromResurrection >= 50 &&
    (cMonth === CopticMonth.PASHONS || cMonth === CopticMonth.PAONI || cMonth === CopticMonth.EPIP)
  ) {
    const isBeforeFeastOfApostles = cMonth < CopticMonth.EPIP || (cMonth === CopticMonth.EPIP && cDay < 5);
    if (isBeforeFeastOfApostles) {
      if (cMonth === CopticMonth.PASHONS && cDay === 24) {
        return {
          fast: 'APOSTLES_FAST',
          fastDesc: 'عيد دخول السيد المسيح أرض مصر — صوم الرسل الأطهار',
          isFeast: true,
          feastTitle: 'عيد دخول السيد المسيح أرض مصر',
        };
      }
      if (cDay === 29) {
        return {
          fast: 'APOSTLES_FAST',
          fastDesc: 'تذكار البشارة والميلاد والقيامة — صوم الرسل الأطهار',
          isFeast: true,
          feastTitle: 'تذكار البشارة والميلاد والقيامة',
        };
      }
      return { fast: 'APOSTLES_FAST', fastDesc: 'صوم الرسل الأطهار', isFeast: false };
    }
  }

  // Feast of the Apostles (5 Epip)
  if (cMonth === CopticMonth.EPIP && cDay === 5) {
    return { fast: 'NONE', fastDesc: 'عيد استشهاد القديسين بطرس وبولس (عيد الرسل)', isFeast: true, feastTitle: 'عيد الرسل الأطهار' };
  }

  // 5. St. Mary Fast (1 Mesori - 15 Mesori)
  if (cMonth === CopticMonth.MESORI && cDay >= 1 && cDay <= 15) {
    if (cDay === 13) {
      return {
        fast: 'ST_MARY_FAST',
        fastDesc: 'عيد التجلي المجيد — صوم السيدة العذراء مريم',
        isFeast: true,
        feastTitle: 'عيد التجلي المجيد',
      };
    }
    return { fast: 'ST_MARY_FAST', fastDesc: 'صوم السيدة العذراء مريم (١٥ يوماً)', isFeast: false };
  }
  if (cMonth === CopticMonth.MESORI && cDay === 16) {
    return { fast: 'NONE', fastDesc: 'عيد صعود جسد السيدة العذراء مريم', isFeast: true, feastTitle: 'عيد صعود جسد السيدة العذراء' };
  }

  // 6. Feast of Nayrouz (1 Thout)
  if (cMonth === CopticMonth.THOUT && cDay === 1) {
    return { fast: 'NONE', fastDesc: 'عيد النيروز المبارك (رأس السنة القبطية)', isFeast: true, feastTitle: 'عيد النيروز (رأس السنة القبطية)' };
  }

  // Feast of the Holy Cross (17 - 19 Thout, 10 Paremhat)
  if ((cMonth === CopticMonth.THOUT && cDay >= 17 && cDay <= 19) || (cMonth === CopticMonth.PAREMHAT && cDay === 10)) {
    return { fast: 'NONE', fastDesc: 'عيد الصليب المجيد (طقس فرايحي)', isFeast: true, feastTitle: 'عيد الصليب المجيد' };
  }

  // 7. Nativity Feast & Period (28/29 Kiahk through 5 Tobi; no fasting during Nativity period)
  if (
    (cMonth === CopticMonth.KIAHK && cDay >= nativityStartDay) ||
    (cMonth === CopticMonth.TOBI && cDay <= 5)
  ) {
    const isMainNativityDay = cMonth === CopticMonth.KIAHK && (cDay === 29 || cDay === nativityStartDay);
    return {
      fast: 'NONE',
      fastDesc: isMainNativityDay ? 'عيد الميلاد المجيد' : 'أيام عيد الميلاد المجيد (لا صوم فيها)',
      isFeast: true,
      feastTitle: isMainNativityDay ? 'عيد الميلاد المجيد' : 'أيام عيد الميلاد المجيد',
    };
  }

  // Nativity Fast (16 Hathor to 27/28 Kiahk, including Paramoun)
  const isNativityFastMonth =
    (cMonth === CopticMonth.HATHOR && cDay >= 16) ||
    (cMonth === CopticMonth.KIAHK && cDay < nativityStartDay);
  if (isNativityFastMonth) {
    const isNatParamoun = isParamounDate(cMonth, cDay, effectiveDate.getDay(), CopticMonth.KIAHK, paramounEveDay);
    return {
      fast: 'NATIVITY_FAST',
      fastDesc: isNatParamoun ? 'برامون عيد الميلاد المجيد (صوم انقطاعي)' : 'صوم الميلاد المجيد المبارك (٤٣ يوماً)',
      isFeast: false,
    };
  }

  // Minor Lordly Feasts & Theophany Period in Tobi & Meshir
  if (cMonth === CopticMonth.TOBI && cDay === 6) {
    return { fast: 'NONE', fastDesc: 'عيد الختان المجيد', isFeast: true, feastTitle: 'عيد الختان المجيد' };
  }
  if (cMonth === CopticMonth.TOBI && cDay === 11) {
    return { fast: 'NONE', fastDesc: 'عيد الغطاس المجيد (الثيؤفانيا)', isFeast: true, feastTitle: 'عيد الغطاس المجيد' };
  }
  if (cMonth === CopticMonth.TOBI && cDay === 12) {
    return { fast: 'NONE', fastDesc: 'ثاني أيام عيد الغطاس المجيد (لا صوم فيه)', isFeast: true, feastTitle: 'ثاني أيام عيد الغطاس' };
  }
  if (cMonth === CopticMonth.TOBI && cDay === 13) {
    return { fast: 'NONE', fastDesc: 'عيد عرس قانا الجليل', isFeast: true, feastTitle: 'عيد عرس قانا الجليل' };
  }
  if (cMonth === CopticMonth.MESHIR && cDay === 8) {
    return { fast: 'NONE', fastDesc: 'عيد دخول السيد المسيح الهيكل', isFeast: true, feastTitle: 'عيد دخول السيد المسيح الهيكل' };
  }
  if (cMonth === CopticMonth.PAREMHAT && cDay === 29) {
    return { fast: 'NONE', fastDesc: 'عيد البشارة المجيد', isFeast: true, feastTitle: 'عيد البشارة المجيد' };
  }
  if (cMonth === CopticMonth.PASHONS && cDay === 24) {
    return { fast: 'NONE', fastDesc: 'عيد دخول السيد المسيح أرض مصر', isFeast: true, feastTitle: 'عيد دخول السيد المسيح أرض مصر' };
  }

  // Monthly Commemoration of the 29th (Annunciation, Nativity, Resurrection — Paremhat to Mesori outside Holy Week)
  if (
    cDay === 29 &&
    cMonth >= CopticMonth.PAREMHAT &&
    cMonth <= CopticMonth.MESORI &&
    (diffFromResurrection < -7 || diffFromResurrection > 0)
  ) {
    return {
      fast: 'NONE',
      fastDesc: 'تذكار البشارة والميلاد والقيامة (٢٩ من الشهر القبطي - طقس فرايحي)',
      isFeast: true,
      feastTitle: 'تذكار البشارة والميلاد والقيامة',
    };
  }

  // 8. Regular Wednesday & Friday Fasting (unless during Holy 50 Days or major joyous feast)
  const dayOfWeek = effectiveDate.getDay(); // 0 = Sun, 3 = Wed, 5 = Fri
  if (dayOfWeek === 3 || dayOfWeek === 5) {
    return { fast: 'WEDNESDAY_FRIDAY', fastDesc: 'صوم يومي الأربعاء والجمعة (صوم أسبوعي)', isFeast: false };
  }

  return { fast: 'NONE', fastDesc: 'أيام غير صوم (فطاري)', isFeast: false };
}

import { toArabicNumerals } from './textUtils';

/**
 * Converts Coptic Date to a human readable string format
 */
export function formatCopticDate(info: CopticDateInfo, lang: 'cop' | 'ar' | 'en' = 'en'): string {
  if (lang === 'cop') {
    return `${info.copticDay} ${info.copticMonthNameCop} ${info.copticYear} ⲁ̀.ⲙ̀.`;
  }
  if (lang === 'ar') {
    return `${toArabicNumerals(info.copticDay)} ${info.copticMonthNameAr} ${toArabicNumerals(info.copticYear)} للشهداء`;
  }
  return `${info.copticDay} ${info.copticMonthNameEn} ${info.copticYear} A.M.`;
}

/**
 * Converts a Gregorian Date object into accurate Coptic DateInfo
 * (taking into account the 6:00 PM / 18:00 liturgical new-day boundary).
 */
export function getCopticDate(date: Date = new Date()): CopticDateInfo {
  const effectiveDate = getLiturgicalEffectiveDate(date);
  const gYear = effectiveDate.getFullYear();
  const gMonth = effectiveDate.getMonth(); // 0-indexed (0 = Jan, 8 = Sept)
  const gDay = effectiveDate.getDate();

  // In 1900-2099, 1 Thout is Sept 12 if the previous Coptic year had 6 leap days (i.e. startGYear % 4 === 3)
  // Otherwise Sept 11.
  const thisYearSeptDay = (gYear % 4 === 3) ? 12 : 11;
  const isBeforeNewYear = gMonth < 8 || (gMonth === 8 && gDay < thisYearSeptDay);
  const startGYear = isBeforeNewYear ? gYear - 1 : gYear;
  const startSeptDay = (startGYear % 4 === 3) ? 12 : 11;

  // Use pure UTC midnight timestamps to avoid DST / timezone offsets
  const targetUtc = Date.UTC(gYear, gMonth, gDay);
  const nyUtc = Date.UTC(startGYear, 8, startSeptDay);
  const diffDays = Math.round((targetUtc - nyUtc) / 86400000);

  const cYear = startGYear - 283;
  let cMonth: CopticMonth;
  let cDay: number;

  if (diffDays < 360) {
    cMonth = (Math.floor(diffDays / 30) + 1) as CopticMonth;
    cDay = (diffDays % 30) + 1;
  } else {
    cMonth = CopticMonth.PI_KOGI_ENAVOT;
    cDay = (diffDays - 360) + 1;
  }

  let season: CopticSeason = 'INUNDATION';
  if (cMonth >= 5 && cMonth <= 8) {
    season = 'SOWING';
  } else if (cMonth >= 9 && cMonth <= 13) {
    season = 'HARVEST';
  }

  const { fast, fastDesc, isFeast, feastTitle } = computeCopticSeasonAndFasts(effectiveDate, cMonth, cDay, cYear);

  const monthNames = COPTIC_MONTH_NAMES[cMonth];

  return {
    copticYear: cYear,
    copticMonth: cMonth,
    copticMonthNameCop: monthNames.cop,
    copticMonthNameAr: monthNames.ar,
    copticMonthNameEn: monthNames.en,
    copticDay: cDay,
    season,
    gregorianDate: date,
    isLeapYear: (cYear % 4 === 3),
    activeFast: fast,
    fastDescription: fastDesc,
    isFeast,
    feastTitle,
  };
}

/**
 * Checks whether a Coptic date is Paramoun of Nativity (29 Kiahk -> eveDay 28) or Theophany (11 Tobi -> eveDay 10),
 * including Fri/Sat shifts when the feast falls on Sunday or Monday.
 */
export function isParamounDate(
  cMonth: number,
  cDay: number,
  dow: number,
  feastMonth: number,
  eveDay: number
): boolean {
  if (cMonth !== feastMonth) return false;
  if (cDay === eveDay) return true;
  if (cDay === eveDay - 1 && (dow === 5 || dow === 6)) return true;
  if (cDay === eveDay - 2 && dow === 5) return true;
  return false;
}

/**
 * Formats a 24-hour (hour, minute) pair into localized Arabic 12-hour time with ص/م and Eastern Arabic numerals.
 */
export function formatTimeArabic(hour: number, minute: number): string {
  const period = hour >= 12 ? 'م' : 'ص';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const mPadded = String(minute).padStart(2, '0');
  return `${toArabicNumerals(h12)}:${toArabicNumerals(mPadded)} ${period}`;
}

export interface ArabicGregorianDateOptions {
  includeWeekday?: boolean;
  includeYear?: boolean;
  shortMonth?: boolean;
}

/**
 * Pure-JS Arabic Gregorian date formatter (avoids broken/missing ICU `toLocaleDateString('ar-EG')`
 * on older Android 7-10 devices and renders consistent Eastern Arabic numerals).
 */
export function formatArabicGregorianDate(
  date: Date,
  options: ArabicGregorianDateOptions = {}
): string {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return '';
  }
  const { includeWeekday = false, includeYear = false } = options;
  const weekday = includeWeekday ? `${ARABIC_DAY_NAMES[date.getDay()]}، ` : '';
  const day = toArabicNumerals(date.getDate());
  const month = ARABIC_GREGORIAN_MONTH_NAMES[date.getMonth()] || '';
  const year = includeYear ? ` ${toArabicNumerals(date.getFullYear())}` : '';
  return `${weekday}${day} ${month}${year}`;
}

export function getFastNameAr(fast: CopticFast): string {
  switch (fast) {
    case 'GREAT_FAST':
      return 'الصوم الكبير المقدس';
    case 'HOLY_PASCHA':
      return 'أسبوع الآلام المقدسة';
    case 'APOSTLES_FAST':
      return 'صوم الرسل الأطهار';
    case 'ST_MARY_FAST':
      return 'صوم السيدة العذراء مريم';
    case 'NATIVITY_FAST':
      return 'صوم الميلاد المجيد';
    case 'JONAH_FAST':
      return 'صوم يونان النبي';
    case 'WEDNESDAY_FRIDAY':
      return 'صوم الأربعاء والجمعة';
    case 'HOLY_FIFTY_DAYS':
      return 'فترة الخماسين المقدسة (عدم صوم)';
    default:
      return 'أيام غير صوم (فطاري)';
  }
}
