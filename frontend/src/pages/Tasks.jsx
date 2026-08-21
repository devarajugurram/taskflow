import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { taskApi } from "../services/api";
import TaskCard from "../components/TaskCard";
import TaskForm from "../components/TaskForm";
import Modal from "../components/Modal";
import EmptyState from "../components/EmptyState";

const initialFilters = {
  search: "",
  status: "ALL",
  priority: "ALL",
  sortBy: "createdAt",
  sortOrder: "desc",
  page: 1,
  limit: 8
};

export default function Tasks() {
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState(initialFilters);
  const [result, setResult] = useState({ tasks: [], pagination: { page: 1, totalPages: 1, total: 0 } });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(searchParams.get("create") === "true");
  const [editingTask, setEditingTask] = useState(null);
  const [saving, setSaving] = useState(false);

  const query = useMemo(() => filters, [filters]);

  async function loadTasks() {
    setLoading(true);
    setError("");

    try {
      const data = await taskApi.list(query);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(loadTasks, 250);
    return () => clearTimeout(timer);
  }, [query.search, query.status, query.priority, query.sortBy, query.sortOrder, query.page]);

  function updateFilter(field, value) {
    setFilters((current) => ({
      ...current,
      [field]: value,
      ...(field !== "page" ? { page: 1 } : {})
    }));
  }

  function openCreate() {
    setEditingTask(null);
    setModalOpen(true);
  }

  function openEdit(task) {
    setEditingTask(task);
    setModalOpen(true);
  }

  async function saveTask(payload) {
    setSaving(true);
    try {
      if (editingTask) {
        await taskApi.update(editingTask._id, payload);
      } else {
        await taskApi.create(payload);
      }
      setModalOpen(false);
      setEditingTask(null);
      await loadTasks();
    } finally {
      setSaving(false);
    }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"?`)) return;

    try {
      await taskApi.remove(task._id);
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function changeStatus(task, status) {
    try {
      await taskApi.status(task._id, status);
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  function clearFilters() {
    setFilters(initialFilters);
  }

  const totalPages = result.pagination.totalPages || 1;

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Manage work</p>
          <h1>My Tasks</h1>
        </div>
        <button className="button button-primary" onClick={openCreate}>
          + Create Task
        </button>
      </div>

      <section className="filter-panel">
        <input
          className="search-input"
          value={filters.search}
          onChange={(e) => updateFilter("search", e.target.value)}
          placeholder="Search"
        />

        <select value={filters.status} onChange={(e) => updateFilter("status", e.target.value)}>
          <option value="ALL">All statuses</option>
          <option value="TODO">Todo</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
        </select>

        <select value={filters.priority} onChange={(e) => updateFilter("priority", e.target.value)}>
          <option value="ALL">All priorities</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
        </select>

        <select value={filters.sortBy} onChange={(e) => updateFilter("sortBy", e.target.value)}>
          <option value="createdAt">Created date</option>
          <option value="dueDate">Due date</option>
          <option value="priority">Priority</option>
        </select>

        <button
          className="button button-secondary"
          onClick={() => updateFilter("sortOrder", filters.sortOrder === "asc" ? "desc" : "asc")}
        >
          {filters.sortOrder === "asc" ? "↑ Asc" : "↓ Desc"}
        </button>

        <button className="button button-ghost" onClick={clearFilters}>
          Reset
        </button>
      </section>

      {error && <div className="alert error">{error}</div>}

      {loading ? (
        <div className="loading-card">Loading...</div>
      ) : result.tasks.length === 0 ? (
        <EmptyState onCreate={openCreate} />
      ) : (
        <section className="task-list">
          {result.tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onEdit={openEdit}
              onDelete={deleteTask}
              onStatus={changeStatus}
            />
          ))}
        </section>
      )}

      {result.tasks.length > 0 && (
        <div className="pagination">
          <button
            className="button button-secondary"
            disabled={filters.page <= 1}
            onClick={() => updateFilter("page", filters.page - 1)}
          >
            ← Previous
          </button>

          <span>
            Page <strong>{filters.page}</strong> of <strong>{totalPages}</strong>
          </span>

          <button
            className="button button-secondary"
            disabled={filters.page >= totalPages}
            onClick={() => updateFilter("page", filters.page + 1)}
          >
            Next →
          </button>
        </div>
      )}

      {modalOpen && (
        <Modal
          title={editingTask ? "Edit Task" : "Create Task"}
          onClose={() => {
            if (!saving) {
              setModalOpen(false);
              setEditingTask(null);
            }
          }}
        >
          <TaskForm
            task={editingTask}
            onSubmit={saveTask}
            onCancel={() => {
              setModalOpen(false);
              setEditingTask(null);
            }}
            saving={saving}
          />
        </Modal>
      )}
    </div>
  );
}
