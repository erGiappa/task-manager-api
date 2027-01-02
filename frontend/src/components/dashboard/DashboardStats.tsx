import { useId } from 'react'
import type { TaskStats } from '../../lib/tasks/taskStats'
import './DashboardStats.css'

type DashboardStatsProps = {
  stats: TaskStats
  status: 'loading' | 'error' | 'ready'
}

export function DashboardStats({ stats, status }: DashboardStatsProps) {
  const headingId = useId()
  const progressHeadingId = useId()

  return (
    <section
      className="dashboard-stats"
      aria-labelledby={headingId}
      aria-busy={status === 'loading'}
    >
      <h2 id={headingId} className="dashboard-stats__heading">
        Statistiche attività
      </h2>

      {status === 'loading' ? (
        <>
          <div className="dashboard-stats__skeleton-grid" aria-hidden="true">
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="dashboard-stats__skeleton-card"
              />
            ))}
          </div>
          <div
            className="dashboard-stats__skeleton-progress"
            aria-hidden="true"
          />
          <p className="dashboard-stats__state" role="status">
            Caricamento statistiche...
          </p>
        </>
      ) : status === 'error' ? (
        <p className="dashboard-stats__state">
          Statistiche non disponibili.
        </p>
      ) : (
        <>
          <ul className="dashboard-stats__grid">
            <li className="dashboard-stats__card">
              <h3 className="dashboard-stats__label">Totale attività</h3>
              <p className="dashboard-stats__value">{stats.total}</p>
              <p className="dashboard-stats__detail">attività nell’elenco</p>
            </li>
            <li className="dashboard-stats__card">
              <h3 className="dashboard-stats__label">Completate</h3>
              <p className="dashboard-stats__value">{stats.completed}</p>
              <p className="dashboard-stats__detail">
                attività completate
              </p>
            </li>
            <li className="dashboard-stats__card">
              <h3 className="dashboard-stats__label">Da completare</h3>
              <p className="dashboard-stats__value">{stats.pending}</p>
              <p className="dashboard-stats__detail">
                attività ancora aperte
              </p>
            </li>
            <li className="dashboard-stats__card">
              <h3 className="dashboard-stats__label">
                Percentuale completamento
              </h3>
              <p className="dashboard-stats__value">
                {stats.completionPercentage}%
              </p>
              <p className="dashboard-stats__detail">
                delle attività completate
              </p>
            </li>
          </ul>

          <div className="dashboard-stats__progress">
            <div className="dashboard-stats__progress-heading">
              <h3
                id={progressHeadingId}
                className="dashboard-stats__progress-title"
              >
                Avanzamento complessivo
              </h3>
              <p className="dashboard-stats__progress-value">
                {stats.completionPercentage}%
              </p>
            </div>
            <progress
              className="dashboard-stats__progress-bar"
              aria-labelledby={progressHeadingId}
              max={100}
              value={stats.completionPercentage}
            />
            <p className="dashboard-stats__detail">
              {stats.completed} di {stats.total} attività completate
            </p>
          </div>

          {stats.total === 0 && (
            <p className="dashboard-stats__state" role="status">
              Non ci sono ancora attività da riepilogare.
            </p>
          )}
        </>
      )}
    </section>
  )
}
