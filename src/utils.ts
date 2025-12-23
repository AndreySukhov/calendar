import { HOLIDAYS } from './constants';

export type VacationMode = 'longest_vacation' | 'cheapest_vacation'

export type VacationSegment = {
  start: Date
  end: Date
  dates: Date[]
}

export type VacationPlan = {
  segments: VacationSegment[]
  allDates: Date[]
}
// Вспомогательные функции для работы с датами
const toDateString = (date: Date) => date.toISOString().split('T')[0];
const addDays = (date: Date, days: number) => new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

// Функция для проверки, является ли день праздником
const isHoliday = (date: Date) => {
  const dateString = toDateString(date);
  return HOLIDAYS[dateString] && (HOLIDAYS[dateString].type === 'holiday' || HOLIDAYS[dateString].type === 'weekend');
};

// Функция для получения всех дат в диапазоне
const getDatesInRange = (startDate: Date, endDate: Date) => {
  const dates = [];
  let currentDate = new Date(startDate);
  while (currentDate <= endDate) {
    dates.push(new Date(currentDate));
    currentDate.setDate(currentDate.getDate() + 1);
  }
  return dates;
};

// Функция для проверки, что период не содержит праздников
const isPeriodWithoutHolidays = (startDate: Date, endDate: Date) => {
  const dates = getDatesInRange(startDate, endDate);
  return !dates.some(date => isHoliday(date));
};

// Функция для получения месяцев с праздниками
const getHolidayMonths = (): Set<string> => {
  const holidayMonths = new Set<string>();
  Object.keys(HOLIDAYS).forEach(dateStr => {
    if (HOLIDAYS[dateStr].type === 'holiday') {
      const month = dateStr.substring(0, 7); // YYYY-MM
      holidayMonths.add(month);
    }
  });
  return holidayMonths;
};

// Функция для проверки, попадает ли дата в месяц с праздниками
const isDateInHolidayMonth = (date: Date, holidayMonths: Set<string>) => {
  const monthKey = toDateString(date).substring(0, 7);
  return holidayMonths.has(monthKey);
};

// Функция для расчета "стоимости" отпускного периода
const calculateVacationScore = (startDate: Date, endDate: Date, calculationType: VacationMode, holidayMonths: Set<string>) => {
  const vacationDates = getDatesInRange(startDate, endDate);
  let score = 0;

  vacationDates.forEach(date => {
    const dateString = toDateString(date);
    
    if (calculationType === 'longest_vacation') {
      // Для самого длинного отпуска ценим соседство с праздниками (но не включаем их)
      
      // Проверяем дни вокруг отпуска
      const dayBefore = addDays(date, -1);
      const dayAfter = addDays(date, 1);
      
      // Бонус за соседство с праздниками
      if (isHoliday(dayBefore)) score += 3;
      if (isHoliday(dayAfter)) score += 3;
      if (isWeekend(dayBefore)) score += 1;
      if (isWeekend(dayAfter)) score += 1;
      
      // Небольшой бонус за рабочие дни, которые можно продлить
      if (!isHoliday(date) && !isWeekend(date)) {
        score += 1;
      }
    } else {
      // Для самого выгодного отпуска избегаем месяцев с праздниками
      if (isDateInHolidayMonth(date, holidayMonths)) {
        score -= 10; // Большой штраф за месяцы с праздниками
      } else {
        score += 2; // Бонус за месяцы без праздников
      }
      
      // Дополнительный бонус за удаленность от праздников
      const dayBefore = addDays(date, -1);
      const dayAfter = addDays(date, 1);
      
      if (!isHoliday(dayBefore) && !isWeekend(dayBefore)) score += 1;
      if (!isHoliday(dayAfter) && !isWeekend(dayAfter)) score += 1;
    }
  });

  return score;
};

// Функция для поиска следующей доступной даты после праздников
const findNextAvailableDate = (startDate: Date, periodLength: number): Date => {
  let currentDate = new Date(startDate);
  let consecutiveWorkDays = 0;
  
  while (consecutiveWorkDays < periodLength) {
    if (!isHoliday(currentDate)) {
      consecutiveWorkDays++;
    } else {
      consecutiveWorkDays = 0; // Сбрасываем счетчик при встрече праздника
    }
    
    if (consecutiveWorkDays < periodLength) {
      currentDate = addDays(currentDate, 1);
      
      // Защита от бесконечного цикла
      if (currentDate.getFullYear() > startDate.getFullYear() + 1) {
        throw new Error('Не удалось найти подходящие даты для отпуска');
      }
    }
  }
  
  return addDays(currentDate, -periodLength + 1);
};

// Основная функция распределения отпуска
export const calculateVacationPlan = (
  startDate: Date,
  totalDays: number,
  minContinuousDays: number,
  periodsCount: number,
  calculationType: VacationMode
): VacationPlan => {
  const holidayMonths = getHolidayMonths();
  
  type PeriodResult = {
    startDate: string
    endDate: string
    days: number
    score: number
  }
  
  const results: PeriodResult[] = [];
  let remainingDays = totalDays;
  let remainingPeriods = periodsCount;

  // Первый период - минимальный непрерывный отпуск
  const firstPeriodDays = minContinuousDays;
  remainingDays -= firstPeriodDays;
  remainingPeriods -= 1;

  // Распределяем оставшиеся дни
  const otherPeriodsDays = remainingPeriods > 0 ? Math.floor(remainingDays / remainingPeriods) : 0;
  const extraDays = remainingPeriods > 0 ? remainingDays % remainingPeriods : 0;

  const periodLengths = [firstPeriodDays];
  for (let i = 0; i < remainingPeriods; i++) {
    periodLengths.push(otherPeriodsDays + (i < extraDays ? 1 : 0));
  }

  // Находим лучшие даты для каждого периода
  let currentDate = new Date(startDate);
  const endOfYear = new Date(currentDate.getFullYear(), 11, 31);

  for (const periodLength of periodLengths) {
    let bestStartDate: Date | null = null;
    let bestScore = calculationType === 'longest_vacation' ? -Infinity : Infinity;

    // Начинаем поиск с текущей даты
    let testDate = findNextAvailableDate(currentDate, periodLength);
    
    while (addDays(testDate, periodLength - 1) <= endOfYear) {
      const periodEnd = addDays(testDate, periodLength - 1);
      
      // Проверяем, что период не содержит праздников
      if (!isPeriodWithoutHolidays(testDate, periodEnd)) {
        testDate = addDays(testDate, 1);
        continue;
      }

      // Проверяем, что период не пересекается с существующими результатами
      const overlaps = results.some(result => {
        const resultStart = new Date(result.startDate);
        const resultEnd = new Date(result.endDate);
        return (testDate <= resultEnd && periodEnd >= resultStart);
      });

      if (!overlaps) {
        const score = calculateVacationScore(testDate, periodEnd, calculationType, holidayMonths);
        
        if (calculationType === 'longest_vacation') {
          if (score > bestScore) {
            bestScore = score;
            bestStartDate = new Date(testDate);
          }
        } else {
          if (score < bestScore) {
            bestScore = score;
            bestStartDate = new Date(testDate);
          }
        }
      }

      testDate = addDays(testDate, 1);
      
      // Защита от бесконечного цикла
      if (testDate.getFullYear() > currentDate.getFullYear() + 1) {
        break;
      }
    }

    if (bestStartDate) {
      const periodEnd = addDays(bestStartDate, periodLength - 1);
      results.push({
        startDate: toDateString(bestStartDate),
        endDate: toDateString(periodEnd),
        days: periodLength,
        score: bestScore
      });
      
      // Обновляем текущую дату для следующего поиска
      currentDate = addDays(periodEnd, 1);
    } else {
      // Если не нашли оптимальный период, используем первую доступную дату
      const availableStartDate = findNextAvailableDate(currentDate, periodLength);
      const periodEnd = addDays(availableStartDate, periodLength - 1);
      results.push({
        startDate: toDateString(availableStartDate),
        endDate: toDateString(periodEnd),
        days: periodLength,
        score: 0
      });
      currentDate = addDays(periodEnd, 1);
    }
  }

  const sortedResults = results.sort((a, b) => 
    new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
  );

  // Преобразуем результаты в формат VacationPlan
  const segments: VacationSegment[] = sortedResults.map(result => {
    const start = new Date(result.startDate);
    const end = new Date(result.endDate);
    const dates = getDatesInRange(start, end);
    
    return {
      start,
      end,
      dates
    };
  });

  const allDates = segments
    .flatMap(segment => segment.dates)
    .sort((a, b) => a.getTime() - b.getTime());

  return {
    segments,
    allDates
  };
};