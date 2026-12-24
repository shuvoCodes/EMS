export default function EmptyState({ title, description }) {
  return <div className="empty-state"><span>◇</span><strong>{title}</strong><p>{description}</p></div>
}
