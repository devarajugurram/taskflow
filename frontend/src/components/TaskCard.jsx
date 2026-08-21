const statusLabel = {
  TODO: "Todo",
  IN_PROGRESS: "In Progress",
  DONE: "Done"
};

function formatDate(value) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(value));
}

export default function TaskCard({ task, onEdit, onDelete, onStatus }) {
  const overdue = new Date(task.dueDate) < new Date() && task.status !== "DONE";

  return (
    <article className={`task-card ${task.status === "DONE" ? "completed" : ""}`}>
      <div className="task-card-main">
        <div className="task-title-row">
          <h3>{task.title}</h3>
          <span className={`badge priority-${task.priority.toLowerCase()}`}>
            {task.priority}
          </span>
        </div>

        {task.description && <p className="task-description">{task.description}</p>}

        <div className="task-meta">
          <span className={`status status-${task.status.toLowerCase()}`}>
            {statusLabel[task.status]}
          </span>
          <span className={overdue ? "overdue" : ""}>
            Due {formatDate(task.dueDate)}
          </span>
        </div>
      </div>

      <div className="task-actions">
        {task.status !== "DONE" && (
          <button className="button button-success" onClick={() => onStatus(task, "DONE")}>
            Complete
          </button>
        )}
        <button className="button button-secondary" onClick={() => onEdit(task)}>
          Edit
        </button>
        <button className="button button-danger" onClick={() => onDelete(task)}>
          Delete
        </button>
      </div>
    </article>
  );
}
