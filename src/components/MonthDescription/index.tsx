import styles from './styles.module.css'

type MonthDescriptionProps = {
  monthName: string
  description: string
}

export const MonthDescription = ({ monthName, description }: MonthDescriptionProps) => {
  return (
    <div className={styles['month-description']}>
      <h4 className={styles['month-name']}>{monthName}</h4>
      <div className={styles['month-text']} dangerouslySetInnerHTML={{__html: description}} />
    </div>
  )
}

