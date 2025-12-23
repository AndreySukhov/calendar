import { useState } from 'react'
import { MONTH_NAMES, SEASONS, MONTH_DESCRIPTIONS } from '../../constants'
import { MonthDescription } from '../MonthDescription'
import styles from './styles.module.css'

const getMonthDescriptions = (monthIndex: number): string => {
  return MONTH_DESCRIPTIONS[monthIndex] || 'Описание месяца'
}

export const Reference = () => {
  const [openSeasons, setOpenSeasons] = useState<Set<number>>(new Set())

  const toggleSeason = (index: number) => {
    const newOpenSeasons = new Set(openSeasons)
    if (newOpenSeasons.has(index)) {
      newOpenSeasons.delete(index)
    } else {
      newOpenSeasons.add(index)
    }
    setOpenSeasons(newOpenSeasons)
  }

  return (
    <div className={styles['reference']}>
      <h2 className={styles['reference-title']}>Справка</h2>
      <div className={styles['seasons']}>
        {SEASONS.map((season, seasonIndex) => {

          const isActive = openSeasons.has(seasonIndex)
          return (
            <div key={season.name} className={styles['season']}>
              <button
                className={styles['season-header']}
                onClick={() => toggleSeason(seasonIndex)}
                aria-expanded={isActive}
              >
                <span className={styles['season-title']}>
                  {season.emoji} {season.name}
                </span>
                <span className={`${styles['season-arrow']} ${isActive ? styles['season-arrow--active'] : ''}`}></span>
              </button>
              {isActive && (
                <div className={styles['season-content']}>
                  {season.monthIndices.map((monthIndex) => (
                    <MonthDescription
                      key={monthIndex}
                      monthName={MONTH_NAMES[monthIndex]}
                      description={getMonthDescriptions(monthIndex)}
                    />
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
      <div className={styles['vacation-card']}>
        <h3 className={styles['vacation-title']}>Как начисляется отпуск</h3>
        <div className={styles['vacation-content']}>
          <p>
            Отпуск начисляется в соответствии с трудовым законодательством. 
            Каждый работник имеет право на ежегодный оплачиваемый отпуск продолжительностью 
            не менее 28 календарных дней.
          </p>
          <p>
            Право на использование отпуска за первый год работы возникает у работника по истечении 
            шести месяцев его непрерывной работы у данного работодателя. По соглашению сторон 
            оплачиваемый отпуск работнику может быть предоставлен и до истечения шести месяцев.
          </p>
          <p>
            Отпуск за второй и последующие годы работы может предоставляться в любое время 
            рабочего года в соответствии с очередностью предоставления ежегодных оплачиваемых 
            отпусков, установленной у данного работодателя.
          </p>
          <p>
          Отпускные выплаты рассчитываются исходя из среднего дневного заработка работника и предоставленного количества дней отпуска.
          </p>
          <p>
          В отличие от заработной платы, которая начисляется за фактически отработанные дни, оплата отпуска производится за календарные дни. В связи с этим наиболее выгодным с финансовой точки зрения является использование отпуска в те месяцы, которые содержат наименьшее количество праздничных и выходных дней.
          </p>
        </div>
      </div>
    </div>
  )
}

