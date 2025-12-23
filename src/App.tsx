import { useState } from 'react'
import 'react-calendar/dist/Calendar.css'

import { Header } from './components/Header'
import { Filters } from './components/Filters'
import { Reference } from './components/Reference'
import { MONTH_NAMES, CURRENT_YEAR, HOLIDAYS } from './constants'
import { CalendarItem } from './components/CalendarItem'
import type { VacationPlan } from './utils'
import './App.css'
import styles from './styles.module.css'

type ValuePiece = Date | null
type Value = ValuePiece | [ValuePiece, ValuePiece]


export const App = () => {
  const [value, onChange] = useState<Value>(new Date(CURRENT_YEAR, 0, 1))
  const [vacationPlan, setVacationPlan] = useState<VacationPlan | null>(null)

  const handleDateChange = (date: Value) => {
    onChange(date)
  }

  const handleVacationPlanChange = (plan: VacationPlan | null) => {
    setVacationPlan(plan)
  }

  return (
    <div className={styles['app']}>
      <div className={styles['container']}>
      <Header />  
      <Filters onVacationPlanChange={handleVacationPlanChange} />
      <Reference />
        <div className={styles['calendar-wrapper']}>
          <div className={styles['year-calendar']}>
            {MONTH_NAMES.map((monthName, index) => (
              <CalendarItem  
                key={index}
                monthName={monthName}
                handleDateChange={handleDateChange}
                value={value}
                activeStartDate={new Date(CURRENT_YEAR, index, 1)}
                minDate={new Date(CURRENT_YEAR, index, 1)}
                maxDate={new Date(CURRENT_YEAR, index, new Date(CURRENT_YEAR, index + 1, 0).getDate())}
                holidays={HOLIDAYS}
                vacationPlan={vacationPlan}
              />
    
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
