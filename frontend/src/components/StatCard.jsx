
function StatCard({ icon: Icon, title, value, description, color }) {
  return (
    <div className="modern-stat-card">

      <div className={`modern-stat-icon ${color}`}>
        <Icon size={21} strokeWidth={2} />
      </div>

      <div className="modern-stat-content">
        <p>{title}</p>
        <h2>{value}</h2>
        <span>{description}</span>
      </div>

    </div>
  );
}

export default StatCard;
