import './StatCard.css';

const StatCard = ({ icon, title, value, subtitle, trend, color = 'primary' }) => {
    return (
        <div className={`stat-card card-glass ${color}`}>
            <div className="stat-icon">
                {icon}
            </div>
            <div className="stat-content">
                <h3 className="stat-title">{title}</h3>
                <div className="stat-value">{value}</div>
                {subtitle && <p className="stat-subtitle">{subtitle}</p>}
                {trend && (
                    <div className={`stat-trend ${trend > 0 ? 'positive' : 'negative'}`}>
                        {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
                    </div>
                )}
            </div>
        </div>
    );
};

export default StatCard;
