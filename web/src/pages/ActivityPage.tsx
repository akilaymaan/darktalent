import { useProgress } from '../components/ProgressProvider';

function formatWhen(at: number) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(at));
  } catch {
    return new Date(at).toLocaleString();
  }
}

export function ActivityPage() {
  const { state } = useProgress();

  return (
    <div className="page page--narrow">
      <h1 className="page-title">Activity</h1>
      <p className="page-lead">Your local talent log — nothing here is published on-chain.</p>

      {state.history.length === 0 ? (
        <p className="hint" style={{ marginTop: '3rem' }}>
          No events yet. Publish a credential or open the market to begin.
        </p>
      ) : (
        <ul className="activity-list">
          {state.history.map((event) => (
            <li key={event.id} className="activity-item">
              <div>
                <p className="activity-item__label">{event.label}</p>
                {event.detail ? <p className="hint">{event.detail}</p> : null}
              </div>
              <time className="mono hint">{formatWhen(event.at)}</time>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
