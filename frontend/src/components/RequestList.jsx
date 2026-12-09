export default function RequestList({ requests, selectedId, onSelect }) {
  if (requests.length === 0) {
    return <p className="empty">Nothing matches this filter.</p>
  }
  return (
    <ul className="request-list">
      {requests.map((r) => (
        <li key={r.id}>
          <button
            className={`request-item ${r.id === selectedId ? 'selected' : ''}`}
            onClick={() => onSelect(r.id)}
          >
            <span className="item-title">{r.title}</span>
            <span className="item-meta">{r.site || 'No site'} · {r.category} · {r.priority}</span>
            <span className={`status status-${r.status.toLowerCase()}`}>{r.status}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
