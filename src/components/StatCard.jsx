
function StatCard({ title, value, icon: Icon, color, description }) {
  return (
    <div className="stat-card">

      <div className="stat-card-content">
        <div>
          <p className="stat-title">{title}</p>
          <h2 className="stat-value">{value}</h2>
          <small className="stat-description">
            {description}
          </small>
        </div>

        <div
          className="stat-icon"
          style={{ backgroundColor: color }}
        >
          <Icon size={25} color="#ffffff" />
        </div>
      </div>

    </div>
  );
}

export default StatCard;

