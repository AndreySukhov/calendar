import { useState } from 'react'
import type { FormEvent } from 'react'
import { CURRENT_YEAR } from '../../constants'
import { calculateVacationPlan, type VacationMode, type VacationPlan } from '../../utils'
import styles from './styles.module.css'

type FiltersProps = {
  onVacationPlanChange: (plan: VacationPlan | null) => void
}

export const Filters = ({ onVacationPlanChange }: FiltersProps) => {
  const [totalDays, setTotalDays] = useState<number | string>(28)
  const [minContinuousDays, setMinContinuousDays] = useState<number | string>(14)
  const [vacationPeriods, setVacationPeriods] = useState<number | string>(2)
  const [preference, setPreference] = useState<VacationMode>('longest_vacation')

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    
    // Очищаем старые данные перед расчетом
    onVacationPlanChange(null)
    
    const now = new Date()
    const startDate = now.getFullYear() === CURRENT_YEAR 
      ? now 
      : new Date(CURRENT_YEAR, 0, 1)
    
    const plan = calculateVacationPlan(
      startDate,
      Number(totalDays),
      Number(minContinuousDays),
      Number(vacationPeriods),
      preference
    )
    
    onVacationPlanChange(plan)
  }

  return (
    <div className={styles['filters']}>
      <h2 className={styles['filters-title']}>Фильтры</h2>
      <form className={styles['filters-content']} onSubmit={handleSubmit}>
        <div className={styles['form-group']}>
          <label htmlFor="total-days" className={styles['label']}>
            Полное количество дней отпуска
          </label>
          <input
            id="total-days"
            type="number"
            value={totalDays}
            onChange={(e) => setTotalDays(e.target.value)}
            className={styles['input']}
          />
        </div>

        <div className={styles['form-group']}>
          <label htmlFor="min-continuous-days" className={styles['label']}>
            Минимальная неприрывная часть
          </label>
          <input
            id="min-continuous-days"
            type="number"
            value={minContinuousDays}
            onChange={(e) => setMinContinuousDays(e.target.value)}
            className={styles['input']}
          />
        </div>

        <div className={styles['form-group']}>
          <label htmlFor="vacation-periods" className={styles['label']}>
            Количество периодов отпусков
          </label>
          <input
            id="vacation-periods"
            type="number"
            value={vacationPeriods}
            onChange={(e) => setVacationPeriods(e.target.value)}
            className={styles['input']}
          />
        </div>

        <div className={styles['form-group']}>
          <fieldset className={styles['radio-group']}>
            <legend className={styles['legend']}>Хочу</legend>
            <div className={styles['radio-options']}>
              <label className={styles['radio-label']}>
                <input
                  type="radio"
                  name="preference"
                  value="longest_vacation"
                  checked={preference === 'longest_vacation'}
                  onChange={() => setPreference('longest_vacation')}
                  className={styles['radio']}
                />
                <div className={styles['radio-marker']} />
                <span className={styles['radio-text']}>Отдохнуть подольше</span>
              </label>
              <label className={styles['radio-label']}>
                <input
                  type="radio"
                  name="preference"
                  value="cheapest_vacation"
                  checked={preference === 'cheapest_vacation'}
                  onChange={() => setPreference('cheapest_vacation')}
                  className={styles['radio']}
                />
                                <div className={styles['radio-marker']} />
                <span className={styles['radio-text']}>Заработать побольше</span>
              </label>
            </div>
          </fieldset>
        </div>

<div className={styles['submit-button-wrap']}>
<button type="submit" className={styles['submit-button']}>
          Рассчитать отпуск
        </button>
</div>
  
      </form>
    </div>
  )
}