import Calendar from 'react-calendar'

import { type Holidays } from '../../constants'
import type { VacationPlan } from '../../utils'
import styles from './styles.module.css'

type ValuePiece = Date | null
type Value = ValuePiece | [ValuePiece, ValuePiece]

type CalendarItemProps = {
  monthName: string
  handleDateChange: (date: Value) => void
  value: Value
  activeStartDate: Date
  minDate: Date
  maxDate: Date
  holidays: Holidays
  vacationPlan: VacationPlan | null
}

const formatDateKey = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const isSameDate = (date1: Date, date2: Date): boolean => {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  )
}

const isVacationDate = (date: Date, vacationPlan: VacationPlan | null): boolean => {
  if (!vacationPlan) return false
  return vacationPlan.allDates.some(vacationDate => isSameDate(date, vacationDate))
}

export const CalendarItem = ({
  monthName,
  handleDateChange,
  value,
  activeStartDate,
  minDate,
  maxDate,
  holidays,
  vacationPlan,
}: CalendarItemProps) => {
  const getTileClassName = ({ date }: { date: Date }) => {
    const classes: string[] = []
    const dateKey = formatDateKey(date)
    const holiday = holidays[dateKey]
    const isVacation = isVacationDate(date, vacationPlan)
    
    if (isVacation) {
      classes.push(styles['vacation-tile'])
    }
    
    if (holiday) {
      classes.push(styles['holiday-tile'])
      
      if (holiday.type === 'holiday') {
        classes.push(styles['holiday-tile--holiday'])
      } else if (holiday.type === 'weekend') {
        classes.push(styles['holiday-tile--weekend'])
      } else if (holiday.type === 'short') {
        classes.push(styles['holiday-tile--short'])
      }
    }
    
    return classes.join(' ')
  }

  const getTileContent = ({ date }: { date: Date }) => {
    const dateKey = formatDateKey(date)
    const holiday = holidays[dateKey]
    
    if (!holiday) return null
    
    return (
      <div className={styles['tooltip-wrapper']}>
        <div className={styles['tooltip']}>{holiday.name}</div>
      </div>
    )
  }

  return (
    <div key={monthName} className={styles['month-calendar']}>
      <h3 className={styles['month-title']}>{monthName}</h3>
      <Calendar
        onChange={handleDateChange}
        value={value}
        activeStartDate={activeStartDate}
        view="month"
        showNavigation={false}
        showNeighboringMonth={false}
        minDate={minDate}
        maxDate={maxDate}
        calendarType="iso8601"
        tileClassName={getTileClassName}
        tileContent={getTileContent}
        locale='ru'
      />
    </div>
  )
}
