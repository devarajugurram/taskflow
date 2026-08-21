export default function StatCard({ label, value, icon, tone = "" }) {
  return (
    <div className={`stat-card ${tone}`}>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
      </div>
    </div>
  );
}
