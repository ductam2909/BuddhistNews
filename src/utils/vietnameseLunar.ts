// Vietnamese Astronomical Lunar Calendar (UTC+7), Can Chi, Hoang Dao, Truc & Buddhist Observance Days

const PI = Math.PI;

export const THIEN_CAN = [
  'Giáp',
  'Ất',
  'Bính',
  'Đinh',
  'Mậu',
  'Kỷ',
  'Canh',
  'Tân',
  'Nhâm',
  'Quý',
] as const;

export const DIA_CHI = [
  'Tý',
  'Sửu',
  'Dần',
  'Mão',
  'Thìn',
  'Tỵ',
  'Ngọ',
  'Mùi',
  'Thân',
  'Dậu',
  'Tuất',
  'Hợi',
] as const;

const GIO_DIA_CHI_KHUNG = [
  '23:00–01:00',
  '01:00–03:00',
  '03:00–05:00',
  '05:00–07:00',
  '07:00–09:00',
  '09:00–11:00',
  '11:00–13:00',
  '13:00–15:00',
  '15:00–17:00',
  '17:00–19:00',
  '19:00–21:00',
  '21:00–23:00',
] as const;

const TIET_KHI_NAMES = [
  'Xuân Phân',
  'Thanh Minh',
  'Cốc Vũ',
  'Lập Hạ',
  'Tiểu Mãn',
  'Mang Chủng',
  'Hạ Chí',
  'Tiểu Thử',
  'Đại Thử',
  'Lập Thu',
  'Xử Thử',
  'Bạch Lộ',
  'Thu Phân',
  'Hàn Lộ',
  'Sương Giáng',
  'Lập Đông',
  'Tiểu Tuyết',
  'Đại Tuyết',
  'Đông Chí',
  'Tiểu Hàn',
  'Đại Hàn',
  'Lập Xuân',
  'Vũ Thủy',
  'Kinh Trập',
] as const;

const NAP_AM_60 = [
  'Hải Trung Kim',
  'Hải Trung Kim',
  'Lư Trung Hỏa',
  'Lư Trung Hỏa',
  'Đại Lâm Mộc',
  'Đại Lâm Mộc',
  'Lộ Bàng Thổ',
  'Lộ Bàng Thổ',
  'Kiếm Phong Kim',
  'Kiếm Phong Kim',
  'Sơn Đầu Hỏa',
  'Sơn Đầu Hỏa',
  'Giản Hạ Thủy',
  'Giản Hạ Thủy',
  'Thành Đầu Thổ',
  'Thành Đầu Thổ',
  'Bạch Lạp Kim',
  'Bạch Lạp Kim',
  'Dương Liễu Mộc',
  'Dương Liễu Mộc',
  'Tuyền Trung Thủy',
  'Tuyền Trung Thủy',
  'Ốc Thượng Thổ',
  'Ốc Thượng Thổ',
  'Tích Lịch Hỏa',
  'Tích Lịch Hỏa',
  'Tùng Bách Mộc',
  'Tùng Bách Mộc',
  'Trường Lưu Thủy',
  'Trường Lưu Thủy',
  'Sa Trung Kim',
  'Sa Trung Kim',
  'Sơn Hạ Hỏa',
  'Sơn Hạ Hỏa',
  'Bình Địa Mộc',
  'Bình Địa Mộc',
  'Bích Thượng Thổ',
  'Bích Thượng Thổ',
  'Kim Bạch Kim',
  'Kim Bạch Kim',
  'Phú Đăng Hỏa',
  'Phú Đăng Hỏa',
  'Thiên Hà Thủy',
  'Thiên Hà Thủy',
  'Đại Trạch Thổ',
  'Đại Trạch Thổ',
  'Thoa Xuyến Kim',
  'Thoa Xuyến Kim',
  'Tang Đố Mộc',
  'Tang Đố Mộc',
  'Đại Khê Thủy',
  'Đại Khê Thủy',
  'Sa Trung Thổ',
  'Sa Trung Thổ',
  'Thiên Thượng Hỏa',
  'Thiên Thượng Hỏa',
  'Thạch Lựu Mộc',
  'Thạch Lựu Mộc',
  'Đại Hải Thủy',
  'Đại Hải Thủy',
] as const;

const TRUC_NAMES = [
  'Kiến',
  'Trừ',
  'Mãn',
  'Bình',
  'Định',
  'Chấp',
  'Phá',
  'Nguy',
  'Thành',
  'Thu',
  'Khai',
  'Bế',
] as const;

const TRUC_DETAILS: Record<
  string,
  { quality: 'Tốt' | 'Trung bình' | 'Xấu'; goodFor: string[]; avoidFor: string[] }
> = {
  Kiến: {
    quality: 'Trung bình',
    goodFor: ['Xuất hành', 'Cầu phúc', 'Lễ bái', 'Nhậm chức'],
    avoidFor: ['Động thổ', 'Đào giếng', 'An táng'],
  },
  Trừ: {
    quality: 'Tốt',
    goodFor: ['Cầu an', 'Giải trừ bệnh tật', 'Dọn dẹp ban thờ', 'Tắm gội tịnh tâm'],
    avoidFor: ['Khai trương lớn', 'Xuất hành xa', 'Cưới hỏi'],
  },
  Mãn: {
    quality: 'Tốt',
    goodFor: ['Cúng lễ', 'Cầu tài lộc', 'Khai trương', 'Lập khế ước'],
    avoidFor: ['Kiện tụng', 'Động thổ'],
  },
  Bình: {
    quality: 'Trung bình',
    goodFor: ['Sửa sang nhà cửa', 'Tu bổ chùa chiền', 'Giao dịch nhỏ'],
    avoidFor: ['Động thổ', 'Khởi công lớn'],
  },
  Định: {
    quality: 'Tốt',
    goodFor: ['Cưới hỏi', 'Nhập trạch', 'Khai trương', 'An vị tượng Phật'],
    avoidFor: ['Kiện tụng', 'Xuất hành đường thủy'],
  },
  Chấp: {
    quality: 'Trung bình',
    goodFor: ['Xây dựng', 'Tu sửa', 'Thu nạp tài vật'],
    avoidFor: ['Xuất hành xa', 'Khai trương'],
  },
  Phá: {
    quality: 'Xấu',
    goodFor: ['Phá dỡ công trình cũ', 'Chữa bệnh'],
    avoidFor: ['Cưới hỏi', 'Khai trương', 'Nhập trạch', 'Cầu tài'],
  },
  Nguy: {
    quality: 'Xấu',
    goodFor: ['Cầu an', 'Tụng kinh sám hối'],
    avoidFor: ['Leo núi', 'Đi thuyền', 'Khởi công', 'Cưới hỏi'],
  },
  Thành: {
    quality: 'Tốt',
    goodFor: ['Khai trương', 'Nhập trạch', 'Cưới hỏi', 'Cầu phúc', 'Học hành'],
    avoidFor: ['Kiện tụng', 'Tranh chấp'],
  },
  Thu: {
    quality: 'Trung bình',
    goodFor: ['Thu hoạch', 'Tích trữ', 'Học đạo', 'Cầu tài'],
    avoidFor: ['An táng', 'Xuất hành xa'],
  },
  Khai: {
    quality: 'Tốt',
    goodFor: ['Khai trương', 'Động thổ', 'Nhập trạch', 'Xuất hành', 'Cầu an'],
    avoidFor: ['An táng'],
  },
  Bế: {
    quality: 'Xấu',
    goodFor: ['Lấp hang', 'Đắp đê', 'Tu tập tĩnh tọa'],
    avoidFor: ['Khai trương', 'Cưới hỏi', 'Xuất hành', 'Động thổ'],
  },
};

// Hoang Dao day branches per lunar month (1..12)
// Thanh Long, Minh Duong, Kim Quy, Kim Duong, Ngoc Duong, Tu Menh
const HOANG_DAO_BY_MONTH: Record<number, number[]> = {
  1: [0, 1, 4, 5, 7, 10], // Tý, Sửu, Thìn, Tỵ, Mùi, Tuất
  7: [0, 1, 4, 5, 7, 10],
  2: [2, 3, 6, 7, 9, 0], // Dần, Mão, Ngọ, Mùi, Dậu, Tý
  8: [2, 3, 6, 7, 9, 0],
  3: [4, 5, 8, 9, 11, 2], // Thìn, Tỵ, Thân, Dậu, Hợi, Dần
  9: [4, 5, 8, 9, 11, 2],
  4: [6, 7, 10, 11, 1, 4], // Ngọ, Mùi, Tuất, Hợi, Sửu, Thìn
  10: [6, 7, 10, 11, 1, 4],
  5: [8, 9, 0, 1, 3, 6], // Thân, Dậu, Tý, Sửu, Mão, Ngọ
  11: [8, 9, 0, 1, 3, 6],
  6: [10, 11, 2, 3, 5, 8], // Tuất, Hợi, Dần, Mão, Tỵ, Thân
  12: [10, 11, 2, 3, 5, 8],
};

// Hoang Dao hours per day branch (0=Tý..11=Hợi)
const HOANG_DAO_HOURS_BY_DAY_CHI: Record<number, number[]> = {
  0: [0, 1, 3, 6, 8, 9], // Tý, Ngọ
  6: [0, 1, 3, 6, 8, 9],
  1: [2, 3, 5, 8, 10, 11], // Sửu, Mùi
  7: [2, 3, 5, 8, 10, 11],
  2: [0, 1, 4, 5, 7, 10], // Dần, Thân
  8: [0, 1, 4, 5, 7, 10],
  3: [0, 2, 3, 6, 7, 9], // Mão, Dậu
  9: [0, 2, 3, 6, 7, 9],
  4: [2, 4, 5, 8, 9, 11], // Thìn, Tuất
  10: [2, 4, 5, 8, 9, 11],
  5: [1, 4, 6, 7, 10, 11], // Tỵ, Hợi
  11: [1, 4, 6, 7, 10, 11],
};

const HOANG_DAO_STAR_NAMES = [
  'Thanh Long',
  'Minh Đường',
  'Kim Quỹ',
  'Kim Đường',
  'Ngọc Đường',
  'Tư Mệnh',
] as const;

const BUDDHIST_OBSERVANCES: Record<string, string> = {
  '1-1': 'Ngày Vía Đức Phật Di Lặc · Mùng 1 Tết Nguyên Đán',
  '1-8': 'Ngày Vía Đức Phật Thích Ca xuất gia (Nam truyền / Bắc truyền)',
  '1-15': 'Rằm tháng Giêng · Thượng Nguyên · Lễ Cầu An đầu năm',
  '2-8': 'Ngày Đức Phật Thích Ca xuất gia',
  '2-15': 'Ngày Đức Phật Thích Ca nhập Niết-bàn',
  '2-19': 'Ngày Vía Bồ-tát Quán Thế Âm đản sanh',
  '2-21': 'Ngày Vía Bồ-tát Phổ Hiền',
  '3-16': 'Ngày Vía Chuẩn Đề Bồ-tát',
  '4-4': 'Ngày Vía Bồ-tát Văn Thù Sư Lợi',
  '4-8': 'Ngày Khánh đản Đức Phật Thích Ca (truyền thống)',
  '4-15': 'Đại lễ Phật Đản (Vesak)',
  '6-19': 'Ngày Vía Bồ-tát Quán Thế Âm thành đạo',
  '7-13': 'Ngày Vía Bồ-tát Đại Thế Chí',
  '7-15': 'Đại lễ Vu Lan Báo Hiếu · Rằm tháng Bảy',
  '7-30': 'Ngày Vía Bồ-tát Địa Tạng Vương',
  '8-15': 'Tết Trung Thu · Rằm tháng Tám',
  '8-22': 'Ngày Vía Đức Nhiên Đăng Cổ Phật',
  '9-19': 'Ngày Vía Bồ-tát Quán Thế Âm xuất gia',
  '9-30': 'Ngày Vía Đức Phật Dược Sư',
  '10-15': 'Rằm tháng Mười · Lễ Hạ Nguyên',
  '11-17': 'Ngày Vía Đức Phật A Di Đà',
  '12-8': 'Ngày Đức Phật Thích Ca thành đạo (Lễ Thành Đạo)',
  '12-29': 'Ngày Vía Bồ-tát Hoa Nghiêm',
};

const THAP_TRAI_DAYS = new Set([1, 8, 14, 15, 18, 23, 24, 28, 29, 30]);

export type AuspiciousPurpose =
  | 'all'
  | 'cung-le'
  | 'khai-truong'
  | 'dong-tho'
  | 'xuat-hanh'
  | 'cuoi-hoi';

export interface LunarDayInfo {
  solarDay: number;
  solarMonth: number;
  solarYear: number;
  dayOfWeek: number;
  dayOfWeekLabel: string;
  lunarDay: number;
  lunarMonth: number;
  lunarYear: number;
  lunarLeap: boolean;
  jd: number;
  canChiYear: string;
  canChiMonth: string;
  canChiDay: string;
  napAm: string;
  tietKhi: string;
  hoangDao: boolean;
  hoangDaoStar: string;
  truc: string;
  trucQuality: 'Tốt' | 'Trung bình' | 'Xấu';
  goodFor: string[];
  avoidFor: string[];
  auspiciousHours: Array<{ chi: string; range: string }>;
  buddhistNote: string | null;
  isFastingDay: boolean;
  isMoonPhase: 'mung-1' | 'ram' | null;
  auspiciousScore: number;
  dayRating: 'Ngày rất tốt' | 'Ngày tốt' | 'Ngày bình hòa' | 'Ngày nên thận trọng';
}

function jdFromDate(dd: number, mm: number, yy: number): number {
  const a = Math.floor((14 - mm) / 12);
  const y = yy + 4800 - a;
  const m = mm + 12 * a - 3;
  let jd =
    dd +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045;
  if (jd < 2299161) {
    jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
  }
  return jd;
}

function getNewMoonDay(k: number, timeZone: number): number {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const dr = PI / 180;
  let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  Jd1 = Jd1 + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
  C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
  C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
  C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
  C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
  C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
  C1 = C1 + 0.001 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
  const deltat =
    T < -11
      ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
      : -0.000278 + 0.000265 * T + 0.000262 * T2;
  const JdNew = Jd1 + C1 - deltat;
  return Math.floor(JdNew + 0.5 + timeZone / 24);
}

function getSunLongitudeRaw(jdn: number, timeZone: number): number {
  const T = (jdn - 2451545.5 - timeZone / 24) / 36525;
  const T2 = T * T;
  const dr = PI / 180;
  const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  let DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
  DL =
    DL +
    (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) +
    0.00029 * Math.sin(dr * 3 * M);
  let L = L0 + DL;
  L = L * dr;
  L = L - PI * 2 * Math.floor(L / (PI * 2));
  return L;
}

function getSunLongitude(dayNumber: number, timeZone: number): number {
  return Math.floor((getSunLongitudeRaw(dayNumber, timeZone) / PI) * 6);
}

function getSunLongitude24(dayNumber: number, timeZone: number): number {
  return Math.floor((getSunLongitudeRaw(dayNumber + 0.5, timeZone) / PI) * 12) % 24;
}

function getLunarMonth11(yy: number, timeZone: number): number {
  const off = jdFromDate(31, 12, yy) - 2415021;
  const k = Math.floor(off / 29.530588853);
  let nm = getNewMoonDay(k, timeZone);
  const sunLong = getSunLongitude(nm, timeZone);
  if (sunLong >= 9) {
    nm = getNewMoonDay(k - 1, timeZone);
  }
  return nm;
}

function getLeapMonthOffset(a11: number, timeZone: number): number {
  const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last = 0;
  let i = 1;
  let arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  do {
    last = arc;
    i++;
    arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  } while (arc !== last && i < 14);
  return i - 1;
}

export function convertSolar2Lunar(
  dd: number,
  mm: number,
  yy: number,
  timeZone = 7
): { day: number; month: number; year: number; leap: boolean; jd: number } {
  const dayNumber = jdFromDate(dd, mm, yy);
  const k = Math.floor((dayNumber - 2415021.076998695) / 29.530588853);
  let monthStart = getNewMoonDay(k + 1, timeZone);
  if (monthStart > dayNumber) {
    monthStart = getNewMoonDay(k, timeZone);
  }
  let a11 = getLunarMonth11(yy, timeZone);
  let b11 = a11;
  let lunarYear: number;
  if (a11 >= monthStart) {
    lunarYear = yy;
    a11 = getLunarMonth11(yy - 1, timeZone);
  } else {
    lunarYear = yy + 1;
    b11 = getLunarMonth11(yy + 1, timeZone);
  }
  const lunarDay = dayNumber - monthStart + 1;
  const diff = Math.floor((monthStart - a11) / 29);
  let lunarLeap = false;
  let lunarMonth = diff + 11;
  if (b11 - a11 > 365) {
    const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
    if (diff >= leapMonthDiff) {
      lunarMonth = diff + 10;
      if (diff === leapMonthDiff) {
        lunarLeap = true;
      }
    }
  }
  if (lunarMonth > 12) {
    lunarMonth = lunarMonth - 12;
  }
  if (lunarMonth >= 11 && diff < 4) {
    lunarYear -= 1;
  }
  return {
    day: lunarDay,
    month: lunarMonth,
    year: lunarYear,
    leap: lunarLeap,
    jd: dayNumber,
  };
}

export function convertLunar2Solar(
  lunarDay: number,
  lunarMonth: number,
  lunarYear: number,
  lunarLeap: boolean,
  timeZone = 7
): { day: number; month: number; year: number } | null {
  let a11: number;
  let b11: number;
  if (lunarMonth < 11) {
    a11 = getLunarMonth11(lunarYear - 1, timeZone);
    b11 = getLunarMonth11(lunarYear, timeZone);
  } else {
    a11 = getLunarMonth11(lunarYear, timeZone);
    b11 = getLunarMonth11(lunarYear + 1, timeZone);
  }
  let off = lunarMonth - 11;
  if (off < 0) {
    off += 12;
  }
  if (b11 - a11 > 365) {
    const leapOff = getLeapMonthOffset(a11, timeZone);
    let leapMonth = leapOff - 2;
    if (leapMonth < 0) {
      leapMonth += 12;
    }
    if (lunarLeap && lunarMonth !== leapMonth) {
      return null;
    } else if (lunarLeap || off >= leapOff) {
      off += 1;
    }
  }
  const k = Math.floor(0.5 + (a11 - 2415021.076998695) / 29.530588853);
  const monthStart = getNewMoonDay(k + off, timeZone);
  const jd = monthStart + lunarDay - 1;
  return jdToDate(jd);
}

function jdToDate(jd: number): { day: number; month: number; year: number } {
  let a: number;
  let b: number;
  let c: number;
  if (jd > 2299160) {
    a = jd + 32044;
    b = Math.floor((4 * a + 3) / 146097);
    c = a - Math.floor((b * 146097) / 4);
  } else {
    b = 0;
    c = jd + 32082;
  }
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = b * 100 + d - 4800 + Math.floor(m / 10);
  return { day, month, year };
}

const WEEKDAY_LABELS = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
] as const;

export function getLunarDayInfo(solarDay: number, solarMonth: number, solarYear: number): LunarDayInfo {
  const lunar = convertSolar2Lunar(solarDay, solarMonth, solarYear, 7);
  const jd = lunar.jd;
  const dateObj = new Date(solarYear, solarMonth - 1, solarDay);
  const dayOfWeek = dateObj.getDay();

  const yearCanIndex = (lunar.year + 6) % 10;
  const yearChiIndex = (lunar.year + 8) % 12;
  const canChiYear = `${THIEN_CAN[yearCanIndex]} ${DIA_CHI[yearChiIndex]}`;

  const monthCanIndex = (lunar.year * 12 + lunar.month + 3) % 10;
  const monthChiIndex = (lunar.month + 1) % 12;
  const canChiMonth = `${THIEN_CAN[monthCanIndex]} ${DIA_CHI[monthChiIndex]}`;

  const dayCanIndex = (jd + 9) % 10;
  const dayChiIndex = (jd + 1) % 12;
  const canChiDay = `${THIEN_CAN[dayCanIndex]} ${DIA_CHI[dayChiIndex]}`;

  // 60 Jiazi index for Nap Am
  let sexagenaryIndex = 0;
  for (let i = 0; i < 60; i++) {
    if (i % 10 === dayCanIndex && i % 12 === dayChiIndex) {
      sexagenaryIndex = i;
      break;
    }
  }
  const napAm = NAP_AM_60[sexagenaryIndex];

  const tietKhiIndex = getSunLongitude24(jd, 7);
  const tietKhi = TIET_KHI_NAMES[tietKhiIndex];

  const hoangDaoChis = HOANG_DAO_BY_MONTH[lunar.month] || HOANG_DAO_BY_MONTH[1];
  const hoangDaoPos = hoangDaoChis.indexOf(dayChiIndex);
  const hoangDao = hoangDaoPos !== -1;
  const hoangDaoStar = hoangDao ? HOANG_DAO_STAR_NAMES[hoangDaoPos] : 'Hắc Đạo';

  // 12 Truc based on difference between day chi and month chi
  const trucIndex = (dayChiIndex - monthChiIndex + 12) % 12;
  const truc = TRUC_NAMES[trucIndex];
  const trucMeta = TRUC_DETAILS[truc];

  const hourChis = HOANG_DAO_HOURS_BY_DAY_CHI[dayChiIndex] || [];
  const auspiciousHours = hourChis.map((chiIdx) => ({
    chi: DIA_CHI[chiIdx],
    range: GIO_DIA_CHI_KHUNG[chiIdx],
  }));

  const observanceKey = `${lunar.month}-${lunar.day}`;
  const buddhistNote = !lunar.leap ? BUDDHIST_OBSERVANCES[observanceKey] || null : null;
  const isFastingDay = THAP_TRAI_DAYS.has(lunar.day);
  const isMoonPhase = lunar.day === 1 ? 'mung-1' : lunar.day === 15 ? 'ram' : null;

  let score = 55;
  if (hoangDao) score += 25;
  else score -= 12;
  if (trucMeta.quality === 'Tốt') score += 18;
  else if (trucMeta.quality === 'Xấu') score -= 22;
  if (buddhistNote || isMoonPhase) score += 5;

  const auspiciousScore = Math.max(20, Math.min(98, score));
  const dayRating =
    auspiciousScore >= 85
      ? 'Ngày rất tốt'
      : auspiciousScore >= 68
        ? 'Ngày tốt'
        : auspiciousScore >= 50
          ? 'Ngày bình hòa'
          : 'Ngày nên thận trọng';

  return {
    solarDay,
    solarMonth,
    solarYear,
    dayOfWeek,
    dayOfWeekLabel: WEEKDAY_LABELS[dayOfWeek],
    lunarDay: lunar.day,
    lunarMonth: lunar.month,
    lunarYear: lunar.year,
    lunarLeap: lunar.leap,
    jd,
    canChiYear,
    canChiMonth,
    canChiDay,
    napAm,
    tietKhi,
    hoangDao,
    hoangDaoStar,
    truc,
    trucQuality: trucMeta.quality,
    goodFor: trucMeta.goodFor,
    avoidFor: trucMeta.avoidFor,
    auspiciousHours,
    buddhistNote,
    isFastingDay,
    isMoonPhase,
    auspiciousScore,
    dayRating,
  };
}

export function getMonthCalendarDays(year: number, month: number): LunarDayInfo[] {
  const daysInMonth = new Date(year, month, 0).getDate();
  const list: LunarDayInfo[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    list.push(getLunarDayInfo(d, month, year));
  }
  return list;
}

export function matchesAuspiciousPurpose(day: LunarDayInfo, purpose: AuspiciousPurpose): boolean {
  if (purpose === 'all') {
    return day.hoangDao && day.trucQuality !== 'Xấu';
  }
  if (!day.hoangDao && day.trucQuality === 'Xấu') return false;

  const joined = day.goodFor.join(' ').toLowerCase();
  if (purpose === 'cung-le') {
    return (
      day.hoangDao ||
      day.isMoonPhase !== null ||
      Boolean(day.buddhistNote) ||
      joined.includes('cúng') ||
      joined.includes('cầu an') ||
      joined.includes('cầu phúc')
    );
  }
  if (purpose === 'khai-truong') {
    return day.hoangDao && (joined.includes('khai trương') || joined.includes('cầu tài'));
  }
  if (purpose === 'dong-tho') {
    return day.hoangDao && (joined.includes('nhập trạch') || joined.includes('động thổ') || joined.includes('xây dựng'));
  }
  if (purpose === 'xuat-hanh') {
    return day.hoangDao && (joined.includes('xuất hành') || day.trucQuality === 'Tốt');
  }
  if (purpose === 'cuoi-hoi') {
    return day.hoangDao && joined.includes('cưới hỏi');
  }
  return day.hoangDao;
}
