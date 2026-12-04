import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import {
  convertLunar2Solar,
  convertSolar2Lunar,
  getLunarDayInfo,
  getMonthCalendarDays,
  matchesAuspiciousPurpose,
} from '../utils/vietnameseLunar';
import type { AuspiciousPurpose, LunarDayInfo } from '../utils/vietnameseLunar';

const WEEKDAY_HEADERS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const;

const PURPOSE_OPTIONS: Array<{ id: AuspiciousPurpose; label: string }> = [
  { id: 'all', label: 'Tất cả ngày tốt' },
  { id: 'cung-le', label: 'Cúng lễ · Cầu an' },
  { id: 'khai-truong', label: 'Khai trương · Cầu tài' },
  { id: 'dong-tho', label: 'Động thổ · Nhập trạch' },
  { id: 'xuat-hanh', label: 'Xuất hành' },
  { id: 'cuoi-hoi', label: 'Cưới hỏi' },
];

export function LunarCalendarSection() {
  const today = useMemo(() => new Date(), []);
  const todaySolar = useMemo(
    () => ({
      day: today.getDate(),
      month: today.getMonth() + 1,
      year: today.getFullYear(),
    }),
    [today]
  );

  const [viewYear, setViewYear] = useState<number>(todaySolar.year);
  const [viewMonth, setViewMonth] = useState<number>(todaySolar.month);
  const [selectedSolar, setSelectedSolar] = useState<{ day: number; month: number; year: number }>(
    todaySolar
  );
  const [purposeFilter, setPurposeFilter] = useState<AuspiciousPurpose>('all');

  // Solar -> Lunar converter inputs
  const [convSolarDay, setConvSolarDay] = useState<string>(String(todaySolar.day));
  const [convSolarMonth, setConvSolarMonth] = useState<string>(String(todaySolar.month));
  const [convSolarYear, setConvSolarYear] = useState<string>(String(todaySolar.year));
  const [solarConvResult, setSolarConvResult] = useState<LunarDayInfo | null>(() =>
    getLunarDayInfo(todaySolar.day, todaySolar.month, todaySolar.year)
  );
  const [solarConvError, setSolarConvError] = useState<string | null>(null);

  // Lunar -> Solar converter inputs
  const initialLunar = useMemo(
    () => convertSolar2Lunar(todaySolar.day, todaySolar.month, todaySolar.year),
    [todaySolar]
  );
  const [convLunarDay, setConvLunarDay] = useState<string>(String(initialLunar.day));
  const [convLunarMonth, setConvLunarMonth] = useState<string>(String(initialLunar.month));
  const [convLunarYear, setConvLunarYear] = useState<string>(String(initialLunar.year));
  const [convLunarLeap, setConvLunarLeap] = useState<boolean>(initialLunar.leap);
  const [lunarConvResult, setLunarConvResult] = useState<LunarDayInfo | null>(() =>
    getLunarDayInfo(todaySolar.day, todaySolar.month, todaySolar.year)
  );
  const [lunarConvError, setLunarConvError] = useState<string | null>(null);

  const monthDays = useMemo(
    () => getMonthCalendarDays(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const leadingEmptyCells = useMemo(() => {
    if (monthDays.length === 0) return 0;
    // Convert Sunday=0..Saturday=6 into Monday-first index (0=T2 .. 6=CN)
    return (monthDays[0].dayOfWeek + 6) % 7;
  }, [monthDays]);

  const selectedDayInfo = useMemo(
    () => getLunarDayInfo(selectedSolar.day, selectedSolar.month, selectedSolar.year),
    [selectedSolar]
  );

  const auspiciousDaysInMonth = useMemo(
    () => monthDays.filter((day) => matchesAuspiciousPurpose(day, purposeFilter)),
    [monthDays, purposeFilter]
  );

  const lunarMonthSpanLabel = useMemo(() => {
    if (monthDays.length === 0) return '';
    const first = monthDays[0];
    const last = monthDays[monthDays.length - 1];
    if (first.lunarMonth === last.lunarMonth && first.lunarLeap === last.lunarLeap) {
      return `Tháng ${first.lunarMonth}${first.lunarLeap ? ' nhuận' : ''} Âm lịch · ${first.canChiYear}`;
    }
    return `Tháng ${first.lunarMonth} – ${last.lunarMonth}${last.lunarLeap ? ' nhuận' : ''} Âm lịch · ${last.canChiYear}`;
  }, [monthDays]);

  const handlePrevMonth = () => {
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleJumpToSolar = (day: number, month: number, year: number) => {
    setViewYear(year);
    setViewMonth(month);
    setSelectedSolar({ day, month, year });
  };

  const handleConvertSolarToLunar = (e: React.FormEvent) => {
    e.preventDefault();
    setSolarConvError(null);
    const d = Number(convSolarDay);
    const m = Number(convSolarMonth);
    const y = Number(convSolarYear);
    if (!Number.isInteger(d) || !Number.isInteger(m) || !Number.isInteger(y) || y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) {
      setSolarConvError('Vui lòng nhập ngày Dương lịch hợp lệ (năm 1900–2100).');
      return;
    }
    const probe = new Date(y, m - 1, d);
    if (probe.getFullYear() !== y || probe.getMonth() !== m - 1 || probe.getDate() !== d) {
      setSolarConvError('Ngày Dương lịch không tồn tại trong tháng đã chọn.');
      return;
    }
    const info = getLunarDayInfo(d, m, y);
    setSolarConvResult(info);
  };

  const handleConvertLunarToSolar = (e: React.FormEvent) => {
    e.preventDefault();
    setLunarConvError(null);
    const d = Number(convLunarDay);
    const m = Number(convLunarMonth);
    const y = Number(convLunarYear);
    if (!Number.isInteger(d) || !Number.isInteger(m) || !Number.isInteger(y) || y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 30) {
      setLunarConvError('Vui lòng nhập ngày Âm lịch hợp lệ (ngày 1–30, tháng 1–12).');
      return;
    }
    const solar = convertLunar2Solar(d, m, y, convLunarLeap);
    if (!solar) {
      setLunarConvError(`Năm ${y} không có tháng ${m} nhuận Âm lịch.`);
      setLunarConvResult(null);
      return;
    }
    const verify = convertSolar2Lunar(solar.day, solar.month, solar.year);
    if (verify.day !== d || verify.month !== m || verify.year !== y || verify.leap !== convLunarLeap) {
      setLunarConvError('Ngày Âm lịch này không có trong tháng đã chọn (tháng thiếu chỉ có 29 ngày).');
      setLunarConvResult(null);
      return;
    }
    setLunarConvResult(getLunarDayInfo(solar.day, solar.month, solar.year));
  };

  const ratingAccentClass =
    selectedDayInfo.dayRating === 'Ngày rất tốt' || selectedDayInfo.dayRating === 'Ngày tốt'
      ? 'text-[#14532D]'
      : selectedDayInfo.dayRating === 'Ngày bình hòa'
        ? 'text-[#9A3412]'
        : 'text-stone-600';

  return (
    <div className="space-y-10">
      {/* Masthead */}
      <section className="border-b border-[#DFD7C8] pb-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A3412]">
              Lịch Vạn Niên & Lịch Phật Sự Việt Nam
            </p>
            <h1 className="mt-2 font-[var(--font-display)] text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
              Âm Lịch & Xem Ngày Tốt
            </h1>
            <p className="mt-2 font-[var(--font-serif)] text-base leading-relaxed text-stone-600">
              Tra cứu lịch Âm – Dương chuẩn múi giờ Việt Nam, Can Chi, Ngũ Hành Nạp Âm, ngày giờ Hoàng Đạo và các ngày Trai kỳ, Vía Phật.
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleJumpToSolar(todaySolar.day, todaySolar.month, todaySolar.year)}
            className="inline-flex min-h-[40px] items-center gap-2 border border-[#1C1917] bg-[#1C1917] px-4 py-2 text-xs font-semibold text-[#FBF9F5] transition-colors hover:bg-[#9A3412] hover:border-[#9A3412] whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <CalendarDays className="h-3.5 w-3.5" />
            <span>Về ngày hôm nay</span>
          </button>
        </div>
      </section>

      {/* Main Split: Calendar Grid (7 cols) + Selected Day Detail (5 cols) */}
      <section className="grid items-start gap-8 lg:grid-cols-12" aria-label="Lịch tháng âm dương">
        {/* Left: Monthly Calendar */}
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-4 border border-b-0 border-[#DFD7C8] bg-[#F4EFE6] px-4 py-3.5 sm:px-5">
            <div>
              <h2 className="font-[var(--font-display)] text-xl font-semibold text-stone-900 tabular-nums">
                Tháng {viewMonth} năm {viewYear}
              </h2>
              <p className="mt-0.5 text-xs text-stone-600">{lunarMonthSpanLabel}</p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Tháng trước"
                className="inline-flex h-9 w-9 items-center justify-center border border-[#D8CEBE] bg-[#FBF9F5] text-stone-700 transition-colors hover:border-[#9A3412] hover:text-[#9A3412]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Tháng sau"
                className="inline-flex h-9 w-9 items-center justify-center border border-[#D8CEBE] bg-[#FBF9F5] text-stone-700 transition-colors hover:border-[#9A3412] hover:text-[#9A3412]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Weekday header + grid cells */}
          <div className="border border-[#DFD7C8] bg-[#E5DEC9]">
            <div className="grid grid-cols-7 gap-px bg-[#DFD7C8] border-b border-[#DFD7C8]">
              {WEEKDAY_HEADERS.map((wd, idx) => (
                <div
                  key={wd}
                  className={`bg-[#F4EFE6] py-2.5 text-center text-[11px] font-semibold uppercase tracking-wider ${
                    idx === 6 ? 'text-[#9A3412]' : 'text-stone-600'
                  }`}
                >
                  {wd}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-px bg-[#E5DEC9]">
              {Array.from({ length: leadingEmptyCells }).map((_, idx) => (
                <div key={`empty-${idx}`} className="min-h-[68px] sm:min-h-[78px] bg-[#F8F4EC]" />
              ))}

              {monthDays.map((day) => {
                const isSelected =
                  selectedSolar.day === day.solarDay &&
                  selectedSolar.month === day.solarMonth &&
                  selectedSolar.year === day.solarYear;
                const isToday =
                  todaySolar.day === day.solarDay &&
                  todaySolar.month === day.solarMonth &&
                  todaySolar.year === day.solarYear;
                const isSunday = day.dayOfWeek === 6 || day.dayOfWeek === 0 ? day.dayOfWeek === 0 : false;
                const lunarLabel =
                  day.lunarDay === 1
                    ? `1/${day.lunarMonth}${day.lunarLeap ? 'N' : ''}`
                    : String(day.lunarDay);

                return (
                  <button
                    key={`${day.solarYear}-${day.solarMonth}-${day.solarDay}`}
                    type="button"
                    onClick={() =>
                      setSelectedSolar({
                        day: day.solarDay,
                        month: day.solarMonth,
                        year: day.solarYear,
                      })
                    }
                    className={`group relative flex min-h-[68px] sm:min-h-[78px] flex-col justify-between p-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#9A3412] ${
                      isSelected
                        ? 'bg-[#1C1917] text-[#FBF9F5]'
                        : isToday
                          ? 'bg-[#F4EFE6] ring-1 ring-inset ring-[#9A3412]'
                          : 'bg-[#FBF9F5] hover:bg-[#F4EFE6]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <span
                        className={`font-[var(--font-display)] text-base sm:text-lg font-semibold leading-none tabular-nums ${
                          isSelected
                            ? 'text-[#FBF9F5]'
                            : isSunday
                              ? 'text-[#9A3412]'
                              : 'text-stone-900'
                        }`}
                      >
                        {day.solarDay}
                      </span>

                      {day.hoangDao && (
                        <span
                          title={`Ngày Hoàng Đạo (${day.hoangDaoStar})`}
                          className={`text-[10px] font-semibold leading-none ${
                            isSelected ? 'text-[#E7D8C3]' : 'text-[#14532D]'
                          }`}
                        >
                          HĐ
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex items-end justify-between gap-1">
                      <span
                        className={`font-[var(--font-mono)] text-[11px] leading-none tabular-nums ${
                          isSelected
                            ? 'text-[#E5DEC9]'
                            : day.lunarDay === 1 || day.lunarDay === 15
                              ? 'font-semibold text-[#9A3412]'
                              : 'text-stone-500'
                        }`}
                      >
                        {lunarLabel}
                      </span>

                      {(day.buddhistNote || day.isMoonPhase) && (
                        <span
                          className={`hidden sm:inline text-[10px] leading-none truncate ${
                            isSelected ? 'text-[#E7D8C3]' : 'text-[#9A3412]'
                          }`}
                        >
                          {day.buddhistNote ? 'Vía' : day.lunarDay === 15 ? 'Rằm' : 'M1'}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-stone-600">
            <span>
              <strong className="font-semibold text-[#14532D]">HĐ</strong>: Ngày Hoàng Đạo
            </span>
            <span>
              <strong className="font-semibold text-[#9A3412]">1/MM · 15</strong>: Mùng 1 &amp; Ngày Rằm
            </span>
            <span>
              <strong className="font-semibold text-[#9A3412]">Vía</strong>: Ngày Vía chư Phật, Bồ-tát
            </span>
          </div>
        </div>

        {/* Right: Selected Day Detail */}
        <aside
          className="border border-[#DFD7C8] bg-[#F4EFE6] p-6 lg:col-span-5"
          aria-label="Thông tin chi tiết ngày"
        >
          <div className="flex items-start justify-between gap-4 border-b border-[#DFD7C8] pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A3412]">
                {selectedDayInfo.dayOfWeekLabel}
              </p>
              <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold text-stone-900 tabular-nums">
                {selectedDayInfo.solarDay} tháng {selectedDayInfo.solarMonth}, {selectedDayInfo.solarYear}
              </h2>
              <p className="mt-1 font-[var(--font-serif)] text-sm text-stone-700 tabular-nums">
                Âm lịch: Ngày <strong>{selectedDayInfo.lunarDay}</strong> tháng{' '}
                <strong>
                  {selectedDayInfo.lunarMonth}
                  {selectedDayInfo.lunarLeap ? ' (nhuận)' : ''}
                </strong>{' '}
                năm {selectedDayInfo.canChiYear}
              </p>
            </div>

            <div className="text-right shrink-0">
              <span className={`block text-xs font-semibold ${ratingAccentClass}`}>
                {selectedDayInfo.dayRating}
              </span>
              <span className="mt-1 block font-[var(--font-mono)] text-[11px] text-stone-500 tabular-nums">
                {selectedDayInfo.hoangDao ? `Hoàng Đạo · ${selectedDayInfo.hoangDaoStar}` : 'Hắc Đạo'}
              </span>
            </div>
          </div>

          {(selectedDayInfo.buddhistNote || selectedDayInfo.isFastingDay || selectedDayInfo.isMoonPhase) && (
            <div className="mt-4 border border-[#DFD7C8] bg-[#FBF9F5] px-4 py-3 text-xs leading-relaxed text-stone-800">
              {selectedDayInfo.buddhistNote && (
                <p className="font-semibold text-[#9A3412]">{selectedDayInfo.buddhistNote}</p>
              )}
              {(selectedDayInfo.isFastingDay || selectedDayInfo.isMoonPhase) && (
                <p className={selectedDayInfo.buddhistNote ? 'mt-1 text-stone-600' : 'font-medium text-stone-800'}>
                  {selectedDayInfo.isMoonPhase === 'ram'
                    ? 'Ngày Rằm Âm lịch · '
                    : selectedDayInfo.isMoonPhase === 'mung-1'
                      ? 'Ngày Mùng 1 Âm lịch · '
                      : ''}
                  {selectedDayInfo.isFastingDay
                    ? 'Thuộc kỳ Thập Trai — thuận duyên ăn chay, tụng kinh, niệm Phật và phóng sanh hộ mạng.'
                    : ''}
                </p>
              )}
            </div>
          )}

          {/* Metadata rows */}
          <dl className="mt-4 divide-y divide-[#DFD7C8] border-y border-[#DFD7C8] text-xs">
            <div className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="text-stone-500">Can Chi</dt>
              <dd className="text-right font-medium text-stone-900">
                Ngày {selectedDayInfo.canChiDay} · Tháng {selectedDayInfo.canChiMonth} · Năm {selectedDayInfo.canChiYear}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="text-stone-500">Ngũ hành Nạp Âm</dt>
              <dd className="text-right font-medium text-stone-900">{selectedDayInfo.napAm}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="text-stone-500">Tiết khí</dt>
              <dd className="text-right font-medium text-stone-900">{selectedDayInfo.tietKhi}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="text-stone-500">Thập nhị Kiến Trừ</dt>
              <dd className="text-right font-medium text-stone-900">
                Trực {selectedDayInfo.truc} ({selectedDayInfo.trucQuality})
              </dd>
            </div>
          </dl>

          {/* Giờ Hoàng Đạo */}
          <div className="mt-5">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-700">
              <Clock className="h-3.5 w-3.5 text-[#9A3412]" />
              <span>Giờ Hoàng Đạo trong ngày</span>
            </h3>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              {selectedDayInfo.auspiciousHours.map((slot) => (
                <div
                  key={slot.chi}
                  className="flex items-center justify-between border border-[#DFD7C8] bg-[#FBF9F5] px-2.5 py-1.5 text-xs"
                >
                  <span className="font-semibold text-stone-900">Giờ {slot.chi}</span>
                  <span className="font-[var(--font-mono)] text-[11px] text-stone-600 tabular-nums">
                    {slot.range}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Việc nên làm / nên tránh */}
          <div className="mt-5 grid gap-4 border-t border-[#DFD7C8] pt-4 sm:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#14532D]">
                Việc nên làm
              </h3>
              <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-stone-700">
                {selectedDayInfo.goodFor.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9A3412]">
                Việc nên tránh
              </h3>
              <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-stone-700">
                {selectedDayInfo.avoidFor.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </section>

      {/* Bottom Split: Auspicious Day Finder + Solar/Lunar Converter */}
      <section className="grid gap-10 border-t border-[#DFD7C8] pt-8 lg:grid-cols-12">
        {/* Left: Xem Ngày Tốt Trong Tháng */}
        <div className="lg:col-span-7">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <h2 className="flex items-center gap-2 font-[var(--font-display)] text-2xl font-semibold text-stone-900">
                <Sparkles className="h-5 w-5 text-[#9A3412]" />
                <span>Xem Ngày Tốt Tháng {viewMonth}/{viewYear}</span>
              </h2>
              <p className="mt-1 text-xs text-stone-600">
                Chọn mục đích công việc để lọc các ngày Hoàng Đạo và Trực tốt thuận lợi nhất trong tháng.
              </p>
            </div>
            <span className="text-xs text-stone-500 tabular-nums shrink-0">
              {auspiciousDaysInMonth.length} ngày phù hợp
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {PURPOSE_OPTIONS.map((opt) => {
              const active = purposeFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPurposeFilter(opt.id)}
                  className={`min-h-[36px] border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#1C1917] bg-[#1C1917] text-[#FBF9F5]'
                      : 'border-[#DFD7C8] bg-[#F4EFE6] text-stone-700 hover:border-stone-400'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {auspiciousDaysInMonth.length === 0 ? (
            <div className="mt-4 border border-[#DFD7C8] bg-[#F4EFE6] p-6 text-sm text-stone-600">
              Tháng {viewMonth}/{viewYear} không có ngày nào đáp ứng tiêu chí lọc này. Bạn có thể chuyển sang tháng tiếp theo hoặc chọn "Tất cả ngày tốt".
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#E5DEC9] border-y border-[#DFD7C8]">
              {auspiciousDaysInMonth.map((day) => {
                const isSelected =
                  selectedSolar.day === day.solarDay &&
                  selectedSolar.month === day.solarMonth &&
                  selectedSolar.year === day.solarYear;

                return (
                  <button
                    key={`${day.solarYear}-${day.solarMonth}-${day.solarDay}-ausp`}
                    type="button"
                    onClick={() =>
                      setSelectedSolar({
                        day: day.solarDay,
                        month: day.solarMonth,
                        year: day.solarYear,
                      })
                    }
                    className={`flex w-full flex-col gap-2 px-3 py-3.5 text-left transition-colors sm:flex-row sm:items-center sm:justify-between ${
                      isSelected ? 'bg-[#F4EFE6]' : 'hover:bg-[#F4EFE6]/60'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-[var(--font-display)] font-semibold text-stone-900 tabular-nums">
                          {day.dayOfWeekLabel}, {day.solarDay}/{day.solarMonth}/{day.solarYear}
                        </span>
                        <span aria-hidden="true" className="text-stone-400">·</span>
                        <span className="font-[var(--font-mono)] text-xs text-[#9A3412] tabular-nums">
                          Âm lịch {day.lunarDay}/{day.lunarMonth} ({day.canChiDay})
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-stone-600 truncate">
                        Trực {day.truc} · {day.goodFor.join(', ')}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 text-xs shrink-0">
                      <span className="font-semibold text-[#14532D]">{day.hoangDaoStar}</span>
                      <span className="text-stone-500 underline underline-offset-4">Xem chi tiết</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Đổi Ngày Dương <-> Âm */}
        <div className="space-y-6 lg:col-span-5">
          <div>
            <h2 className="flex items-center gap-2 font-[var(--font-display)] text-2xl font-semibold text-stone-900">
              <ArrowLeftRight className="h-5 w-5 text-[#9A3412]" />
              <span>Đổi Ngày Dương – Âm</span>
            </h2>
            <p className="mt-1 text-xs text-stone-600">
              Quy đổi nhanh bất kỳ ngày nào từ năm 1900 đến 2100.
            </p>
          </div>

          {/* Solar -> Lunar */}
          <form
            onSubmit={handleConvertSolarToLunar}
            className="border border-[#DFD7C8] bg-[#F4EFE6] p-5"
          >
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-800">
              Đổi Dương lịch sang Âm lịch
            </h3>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <label className="text-[11px] text-stone-600">
                Ngày
                <input
                  type="number"
                  min={1}
                  max={31}
                  value={convSolarDay}
                  onChange={(e) => setConvSolarDay(e.target.value)}
                  className="mt-1 h-10 w-full border border-[#D8CEBE] bg-white px-2.5 text-sm text-stone-900 tabular-nums focus:border-[#9A3412] focus:outline-none"
                />
              </label>
              <label className="text-[11px] text-stone-600">
                Tháng
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={convSolarMonth}
                  onChange={(e) => setConvSolarMonth(e.target.value)}
                  className="mt-1 h-10 w-full border border-[#D8CEBE] bg-white px-2.5 text-sm text-stone-900 tabular-nums focus:border-[#9A3412] focus:outline-none"
                />
              </label>
              <label className="text-[11px] text-stone-600">
                Năm
                <input
                  type="number"
                  min={1900}
                  max={2100}
                  value={convSolarYear}
                  onChange={(e) => setConvSolarYear(e.target.value)}
                  className="mt-1 h-10 w-full border border-[#D8CEBE] bg-white px-2.5 text-sm text-stone-900 tabular-nums focus:border-[#9A3412] focus:outline-none"
                />
              </label>
            </div>

            <button
              type="submit"
              className="mt-3 h-10 w-full bg-[#1C1917] text-xs font-semibold text-[#FBF9F5] transition-colors hover:bg-[#9A3412]"
            >
              Tra cứu ngày Âm lịch
            </button>

            {solarConvError && (
              <p className="mt-2.5 text-xs text-[#9A3412]">{solarConvError}</p>
            )}

            {solarConvResult && !solarConvError && (
              <div className="mt-3 border-t border-[#DFD7C8] pt-3 text-xs text-stone-800">
                <p className="font-semibold tabular-nums">
                  Âm lịch: Ngày {solarConvResult.lunarDay} tháng {solarConvResult.lunarMonth}
                  {solarConvResult.lunarLeap ? ' (nhuận)' : ''} năm {solarConvResult.canChiYear}
                </p>
                <p className="mt-1 text-stone-600">
                  Ngày {solarConvResult.canChiDay} · {solarConvResult.hoangDao ? `Hoàng Đạo (${solarConvResult.hoangDaoStar})` : 'Hắc Đạo'} · Trực {solarConvResult.truc}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    handleJumpToSolar(
                      solarConvResult.solarDay,
                      solarConvResult.solarMonth,
                      solarConvResult.solarYear
                    )
                  }
                  className="mt-2 font-semibold text-[#9A3412] underline underline-offset-4 hover:text-[#7C2D12]"
                >
                  Mở ngày này trên lịch tháng →
                </button>
              </div>
            )}
          </form>

          {/* Lunar -> Solar */}
          <form
            onSubmit={handleConvertLunarToSolar}
            className="border border-[#DFD7C8] bg-[#F4EFE6] p-5"
          >
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-800">
              Đổi Âm lịch sang Dương lịch
            </h3>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <label className="text-[11px] text-stone-600">
                Ngày âm
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={convLunarDay}
                  onChange={(e) => setConvLunarDay(e.target.value)}
                  className="mt-1 h-10 w-full border border-[#D8CEBE] bg-white px-2.5 text-sm text-stone-900 tabular-nums focus:border-[#9A3412] focus:outline-none"
                />
              </label>
              <label className="text-[11px] text-stone-600">
                Tháng âm
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={convLunarMonth}
                  onChange={(e) => setConvLunarMonth(e.target.value)}
                  className="mt-1 h-10 w-full border border-[#D8CEBE] bg-white px-2.5 text-sm text-stone-900 tabular-nums focus:border-[#9A3412] focus:outline-none"
                />
              </label>
              <label className="text-[11px] text-stone-600">
                Năm âm
                <input
                  type="number"
                  min={1900}
                  max={2100}
                  value={convLunarYear}
                  onChange={(e) => setConvLunarYear(e.target.value)}
                  className="mt-1 h-10 w-full border border-[#D8CEBE] bg-white px-2.5 text-sm text-stone-900 tabular-nums focus:border-[#9A3412] focus:outline-none"
                />
              </label>
            </div>

            <label className="mt-2.5 inline-flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={convLunarLeap}
                onChange={(e) => setConvLunarLeap(e.target.checked)}
                className="h-4 w-4 accent-[#9A3412]"
              />
              <span>Tháng nhuận</span>
            </label>

            <button
              type="submit"
              className="mt-3 h-10 w-full bg-[#1C1917] text-xs font-semibold text-[#FBF9F5] transition-colors hover:bg-[#9A3412]"
            >
              Quy đổi sang Dương lịch
            </button>

            {lunarConvError && (
              <p className="mt-2.5 text-xs text-[#9A3412]">{lunarConvError}</p>
            )}

            {lunarConvResult && !lunarConvError && (
              <div className="mt-3 border-t border-[#DFD7C8] pt-3 text-xs text-stone-800">
                <p className="font-semibold tabular-nums">
                  Dương lịch: {lunarConvResult.dayOfWeekLabel}, {lunarConvResult.solarDay}/{lunarConvResult.solarMonth}/{lunarConvResult.solarYear}
                </p>
                <p className="mt-1 text-stone-600">
                  Ngày {lunarConvResult.canChiDay} · {lunarConvResult.hoangDao ? `Hoàng Đạo (${lunarConvResult.hoangDaoStar})` : 'Hắc Đạo'} · Trực {lunarConvResult.truc}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    handleJumpToSolar(
                      lunarConvResult.solarDay,
                      lunarConvResult.solarMonth,
                      lunarConvResult.solarYear
                    )
                  }
                  className="mt-2 font-semibold text-[#9A3412] underline underline-offset-4 hover:text-[#7C2D12]"
                >
                  Mở ngày này trên lịch tháng →
                </button>
              </div>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
