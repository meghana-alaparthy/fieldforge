import { STAGES } from '../data/seed.js'

function formatTime(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleString(undefined, {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

export default function RequestDetail({ request }) {
  const timeline = request.timeline ?? []
  return (
    <div className="card detail">
      <div className="detail-head">
        <div>
          <h2>{request.title}</h2>
          <p className="item-meta">
            {request.site || 'No site'} · {request.category} · {request.priority} · by {request.requester || 'unknown'}
          </p>
          <p className="description">{request.description}</p>
        </div>
        <span className={`status status-${request.status.toLowerCase()}`}>{request.status}</span>
      </div>

      <h3>Status timeline</h3>
      <ol className="timeline">
        {STAGES.map((stage) => {
          const event = timeline.find((t) => t.stage === stage)
          return (
            <li key={stage} className={event ? 'done' : 'pending'}>
              <span className="dot" />
              <div>
                <strong>{stage}</strong>
                <span>{event ? `${event.note} — ${formatTime(event.at)}` : 'Not reached yet'}</span>
              </div>
            </li>
          )
        })}
        {request.status === 'FAILED' && (
          <li className="done failed-step">
            <span className="dot" />
            <div>
              <strong>FAILED</strong>
              <span>Processing failed after 3 attempts. The event is on the dead-letter list — resubmit to try again.</span>
            </div>
          </li>
        )}
      </ol>

      <h3>Assistant plan</h3>
      {request.plan ? (
        <>
          <pre className="plan">{request.plan}</pre>
          {request.sources?.length > 0 && (
            <p className="sources">Sources: {request.sources.join(', ')}</p>
          )}
        </>
      ) : (
        <p className="empty">No plan yet — it appears once the request reaches PLAN_READY.</p>
      )}
    </div>
  )
}
