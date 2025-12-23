import { CURRENT_YEAR } from '../../constants'
import styles from './styles.module.css'

export const Header = () => {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>Календарь {CURRENT_YEAR}</h1>
      <p className={styles.description}>
        Помощник в планировании отпуска на {CURRENT_YEAR}
      </p>
    </header>
  )
}