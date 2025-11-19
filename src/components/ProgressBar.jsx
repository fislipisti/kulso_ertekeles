import './ProgressBar.css';

const ProgressBar = ({ current, total, label, showPercentage = true }) => {
    const percentage = total > 0 ? Math.round((current / total) * 100) : 0;

    return (
        <div className="progress-wrapper">
            {label && (
                <div className="progress-header">
                    <span className="progress-label">{label}</span>
                    {showPercentage && (
                        <span className="progress-percentage">{percentage}%</span>
                    )}
                </div>
            )}
            <div className="progress-container">
                <div
                    className="progress-bar"
                    style={{ width: `${percentage}%` }}
                    role="progressbar"
                    aria-valuenow={current}
                    aria-valuemin="0"
                    aria-valuemax={total}
                >
                </div>
            </div>
            {!label && showPercentage && (
                <div className="progress-stats">
                    <span>{current} / {total}</span>
                    <span>{percentage}%</span>
                </div>
            )}
        </div>
    );
};

export default ProgressBar;
