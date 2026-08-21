export default function EmptyState({ onCreate }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">✓</div>
      <h3>No tasks found</h3>
      <p>Create a task or change your search and filters.</p>
      <button className="button button-primary" onClick={onCreate}>
        Create your first task
      </button>
    </div>
  );
}
