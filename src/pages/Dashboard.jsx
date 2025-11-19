import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import StatCard from '../components/StatCard';
import ProgressBar from '../components/ProgressBar';
import { evaluationStorage } from '../utils/storage';
import { getOverallScore } from '../data/evaluationCriteria';
import './Dashboard.css';

const Dashboard = () => {
    const [evaluations, setEvaluations] = useState([]);
    const [currentEvaluation, setCurrentEvaluation] = useState(null);

    useEffect(() => {
        const allEvaluations = evaluationStorage.getAll();
        setEvaluations(allEvaluations);

        const current = evaluationStorage.getCurrent();
        setCurrentEvaluation(current);
    }, []);

    const stats = {
        total: evaluations.length,
        completed: evaluations.filter(e => e.status === 'completed').length,
        inProgress: evaluations.filter(e => e.status === 'in-progress').length
    };

    const currentScore = currentEvaluation
        ? getOverallScore(currentEvaluation.responses || {})
        : null;

    return (
        <div className="dashboard-page">
            <div className="container">
                <header className="page-header">
                    <div>
                        <h1 className="page-title">Külső Értékelési Rendszer</h1>
                        <p className="page-subtitle">
                            Üdvözöljük a külső értékelési támogató alkalmazásban
                        </p>
                    </div>
                    <Link to="/evaluation" className="btn btn-primary">
                        ➕ Új Értékelés
                    </Link>
                </header>

                {/* Statistics Cards */}
                <div className="stats-grid grid grid-3">
                    <StatCard
                        icon="📊"
                        title="Összes Értékelés"
                        value={stats.total}
                        subtitle="Eddig létrehozott értékelések"
                        color="primary"
                    />
                    <StatCard
                        icon="✅"
                        title="Befejezett"
                        value={stats.completed}
                        subtitle="Lezárt értékelések"
                        color="success"
                    />
                    <StatCard
                        icon="⏳"
                        title="Folyamatban"
                        value={stats.inProgress}
                        subtitle="Aktív értékelések"
                        color="warning"
                    />
                </div>

                {/* Current Evaluation */}
                {currentEvaluation && (
                    <section className="current-evaluation card">
                        <h2 className="section-title">Aktuális Értékelés</h2>
                        <div className="evaluation-info">
                            <div className="info-row">
                                <span className="info-label">Szervezet:</span>
                                <span className="info-value">{currentEvaluation.organizationName || 'N/A'}</span>
                            </div>
                            <div className="info-row">
                                <span className="info-label">Értékelő:</span>
                                <span className="info-value">{currentEvaluation.evaluatorName || 'N/A'}</span>
                            </div>
                            <div className="info-row">
                                <span className="info-label">Dátum:</span>
                                <span className="info-value">
                                    {new Date(currentEvaluation.date).toLocaleDateString('hu-HU')}
                                </span>
                            </div>
                        </div>

                        {currentScore && (
                            <div className="score-section">
                                <ProgressBar
                                    current={currentScore.current}
                                    total={currentScore.possible}
                                    label="Teljesítmény"
                                />
                                <div className="score-details">
                                    <span className="score-text">
                                        {currentScore.current} / {currentScore.possible} pont
                                    </span>
                                    <span className="score-badge badge badge-info">
                                        {currentScore.percentage}%
                                    </span>
                                </div>
                            </div>
                        )}

                        <div className="evaluation-actions">
                            <Link to="/evaluation" className="btn btn-primary">
                                Folytatás
                            </Link>
                            <Link to="/reports" className="btn btn-secondary">
                                Jelentés Készítése
                            </Link>
                        </div>
                    </section>
                )}

                {/* Recent Evaluations */}
                {evaluations.length > 0 && (
                    <section className="recent-evaluations">
                        <h2 className="section-title">Legutóbbi Értékelések</h2>
                        <div className="evaluations-list">
                            {evaluations.slice(0, 5).map((evaluation) => {
                                const score = getOverallScore(evaluation.responses || {});
                                return (
                                    <div key={evaluation.id} className="evaluation-item card-glass">
                                        <div className="evaluation-header">
                                            <h3 className="evaluation-name">{evaluation.organizationName}</h3>
                                            <span className={`badge badge-${evaluation.status === 'completed' ? 'success' : 'warning'}`}>
                                                {evaluation.status === 'completed' ? 'Befejezett' : 'Folyamatban'}
                                            </span>
                                        </div>
                                        <div className="evaluation-meta">
                                            <span>📅 {new Date(evaluation.date).toLocaleDateString('hu-HU')}</span>
                                            <span>👤 {evaluation.evaluatorName}</span>
                                        </div>
                                        <ProgressBar
                                            current={score.current}
                                            total={score.possible}
                                            showPercentage={true}
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}

                {/* Quick Actions */}
                <section className="quick-actions">
                    <h2 className="section-title">Gyors Műveletek</h2>
                    <div className="actions-grid grid grid-2">
                        <Link to="/evaluation" className="action-card card-glass">
                            <div className="action-icon">📋</div>
                            <h3 className="action-title">Értékelés Indítása</h3>
                            <p className="action-description">
                                Új külső értékelési folyamat kezdeményezése
                            </p>
                        </Link>
                        <Link to="/documents" className="action-card card-glass">
                            <div className="action-icon">📁</div>
                            <h3 className="action-title">Dokumentumok</h3>
                            <p className="action-description">
                                Dokumentumok feltöltése és kezelése
                            </p>
                        </Link>
                        <Link to="/reports" className="action-card card-glass">
                            <div className="action-icon">📊</div>
                            <h3 className="action-title">Jelentések</h3>
                            <p className="action-description">
                                Értékelési jelentések generálása és exportálása
                            </p>
                        </Link>
                        <div className="action-card card-glass">
                            <div className="action-icon">💡</div>
                            <h3 className="action-title">Súgó</h3>
                            <p className="action-description">
                                Útmutató és támogatás az alkalmazás használatához
                            </p>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default Dashboard;
