import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { analyticsApi } from "../services/api";
import StatCard from "../components/StatCard";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    analyticsApi
      .get()
      .then((result) => setData(result.analytics))
      .catch((err) => setError(err.message));
  }, []);

  if (error)
    return (
      <div className="page">
        <div className="alert error">{error}</div>
      </div>
    );
  if (!data) return <div className="full-page-center">Loading...</div>;

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Overview</p>
          <h1>Dashboard</h1>
        </div>
        <Link className="button button-primary" to="/tasks?create=true">
          + New Task
        </Link>
      </div>

      <section className="stats-grid">
        <StatCard label="Total Tasks" value={data.total} />
        <StatCard label="Completed" value={data.completed} tone="success" />
        <StatCard label="Pending" value={data.pending} tone="warning" />
        <StatCard
          label="Completion"
          value={`${data.completionPercentage}%`}
          tone="info"
        />
      </section>

      <section className="stats-grid small">
        <StatCard label="Overdue" value={data.overdue} tone="danger" />
      </section>

      <div className="charts-grid">
        <div className="panel">
          <div className="panel-heading">
            <h2>Tasks by Status</h2>
          </div>
          <div className="chart priority-chart">
            {data.total === 0 ? (
              <div className="no-data">No tasks available</div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height="80%">
                  <BarChart data={data.statuses}>
                    <YAxis allowDecimals={false} />
                    <Tooltip
                      formatter={(value) => [value, "Tasks"]}
                      labelFormatter={(label) => ""}
                    />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                      {data.statuses.map((entry, index) => (
                        <Cell
                          key={index}
                          fill={
                            data.statuses[index].name === "TODO"
                              ? "#ef4444"
                              : data.statuses[index].name === "IN_PROGRESS"
                                ? "#f97316"
                                : "#22c55e"
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                <div className="priority-legend">
                  <div className="legend-item">
                    <span className="legend-color high"></span>
                    <span>Todo</span>
                  </div>

                  <div className="legend-item">
                    <span className="legend-color medium"></span>
                    <span>In Progress</span>
                  </div>

                  <div className="legend-item">
                    <span className="legend-color low"></span>
                    <span>Done</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <h2>Tasks by Priority</h2>
          </div>
          <div className="chart priority-chart">
            {data.total === 0 ? (
              <div className="no-data">No tasks available</div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.priorities}
                      dataKey="value"
                      nameKey="name"
                      outerRadius={100}
                      label
                    >
                      {data.priorities.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={
                            entry.name === "LOW"
                              ? "#22c55e"
                              : entry.name === "MEDIUM"
                                ? "#f97316"
                                : "#ef4444"
                          }
                          stroke=""
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="priority-legend">
                  <div className="legend-item">
                    <span className="legend-color high"></span>
                    <span>High</span>
                  </div>

                  <div className="legend-item">
                    <span className="legend-color medium"></span>
                    <span>Medium</span>
                  </div>

                  <div className="legend-item">
                    <span className="legend-color low"></span>
                    <span>Low</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
