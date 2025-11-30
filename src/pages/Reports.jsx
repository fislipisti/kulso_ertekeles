import { useState, useEffect } from 'react';
import { evaluationStorage } from '../utils/storage';
import { generatePDFReport } from '../utils/pdfGenerator';
import { getOverallScore, evaluationCriteria } from '../data/evaluationCriteria';
import ProgressBar from '../components/ProgressBar';
import './Reports.css';

const Reports = () => {
    const [evaluations, setEvaluations] = useState([]);
    const [selectedEvaluation, setSelectedEvaluation] = useState(null);

    useEffect(() => {
        loadEvaluations();
    }, []);

    const loadEvaluations = () => {
        const allEvaluations = evaluationStorage.getAll();
        setEvaluations(allEvaluations);

        if (allEvaluations.length > 0 && !selectedEvaluation) {
            setSelectedEvaluation(allEvaluations[0]);
        }
    };

    const handleGeneratePDF = (evaluation) => {
        generatePDFReport(evaluation);
    };

    const handleExportJSON = (evaluation) => {
        const dataStr = JSON.stringify(evaluation, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `ertekeles_${evaluation.organizationName?.replace(/\s+/g, '_') || 'export'}.json`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const handleDeleteEvaluation = (id) => {
        if (confirm('Biztosan törli ezt az értékelést?')) {
            evaluationStorage.delete(id);
            loadEvaluations();
            if (selectedEvaluation?.id === id) {
                setSelectedEvaluation(null);
            }
        }
    };

    return (
        <div className="reports-page">
            <div className="container">
                <header className="page-header">
                    <div>
                        <h1 className="page-title">Jelentések és Exportálás</h1>
                        <p className="page-subtitle">
                            Értékelési jelentések generálása és adatok exportálása
                        </p>
                    </div>
                </header>

                {evaluations.length === 0 ? (
                    <div className="empty-state card-glass">
                        <div className="empty-icon">📊</div>
                        <h3>Nincsenek értékelések</h3>
                        <p>Kezdjen el egy új értékelést a jelentések generálásához</p>
                    </div>
                ) : (
                    <div className="reports-layout">
                        {/* Evaluations List */}
                        <aside className="evaluations-sidebar">
                            <h2 className="sidebar-title">Értékelések</h2>
                            <div className="evaluations-list">
                                {evaluations.map(evaluation => {
                                    const score = getOverallScore(evaluation.responses || {});
                                    const isSelected = selectedEvaluation?.id === evaluation.id;

                                    return (
                                        <div
                                            key={evaluation.id}
                                            className={`evaluation-item ${isSelected ? 'selected' : ''}`}
                                            onClick={() => setSelectedEvaluation(evaluation)}
                                        >
                                            <div className="item-header">
                                                <h3 className="item-name">{evaluation.organizationName}</h3>
                                                <span className={`badge badge-${evaluation.status === 'completed' ? 'success' : 'warning'}`}>
                                                    {evaluation.status === 'completed' ? 'Kész' : 'Folyamatban'}
                                                </span>
                                            </div>
                                            <div className="item-date">
                                                📅 {new Date(evaluation.date).toLocaleDateString('hu-HU')}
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
                        </aside>

                        {/* Report Details */}
                        <main className="report-details">
                            {selectedEvaluation ? (
                                <>
                                    <div className="report-header card">
                                        <div className="report-info">
                                            <h2 className="report-title">{selectedEvaluation.organizationName}</h2>
                                            <div className="report-meta">
                                                <div className="meta-item">
                                                    <span className="meta-label">Értékelő:</span>
                                                    <span className="meta-value">{selectedEvaluation.evaluatorName}</span>
                                                </div>
                                                <div className="meta-item">
                                                    <span className="meta-label">Dátum:</span>
                                                    <span className="meta-value">
                                                        {new Date(selectedEvaluation.date).toLocaleDateString('hu-HU')}
                                                    </span>
                                                </div>
                                                <div className="meta-item">
                                                    <span className="meta-label">Státusz:</span>
                                                    <span className={`badge badge-${selectedEvaluation.status === 'completed' ? 'success' : 'warning'}`}>
                                                        {selectedEvaluation.status === 'completed' ? 'Befejezett' : 'Folyamatban'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="report-score card">
                                        <h3 className="section-title">Összesített Eredmény</h3>
                                        {(() => {
                                            const score = getOverallScore(selectedEvaluation.responses || {});
                                            return (
                                                <>
                                                    <div className="score-display">
                                                        <div className="score-circle">
                                                            <div className="score-number">{score.percentage}%</div>
                                                            <div className="score-label">Teljesítmény</div>
                                                        </div>
                                                        <div className="score-breakdown">
                                                            <div className="breakdown-item">
                                                                <span className="breakdown-label">Elért pontszám</span>
                                                                <span className="breakdown-value">{score.current}</span>
                                                            </div>
                                                            <div className="breakdown-item">
                                                                <span className="breakdown-label">Maximális pontszám</span>
                                                                <span className="breakdown-value">{score.possible}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <ProgressBar
                                                        current={score.current}
                                                        total={score.possible}
                                                        label="Összesített haladás"
                                                    />
                                                </>
                                            );
                                        })()}
                                    </div>

                                    {/* Detailed Results */}
                                    <div className="report-details-list">
                                        {evaluationCriteria.categories.map(categoryName => {
                                            const categoryCriteria = evaluationCriteria.criteria.filter(c => c.category === categoryName);
                                            return (
                                                <div key={categoryName} className="category-report card">
                                                    <h3 className="category-title">{categoryName}</h3>
                                                    <div className="criteria-report-list">
                                                        {categoryCriteria.map(criterion => {
                                                            // Calculate score for this criterion
                                                            let currentScore = 0;
                                                            let maxScore = 0;

                                                            criterion.subQuestions.forEach(q => {
                                                                if (q.type === 'rating' || q.type === 'rating_with_text') {
                                                                    maxScore += 4;
                                                                    const val = selectedEvaluation.responses[`${criterion.id}-${q.id}`]?.value;
                                                                    if (typeof val === 'number') currentScore += val;
                                                                }
                                                            });

                                                            const percentage = maxScore > 0 ? Math.round((currentScore / maxScore) * 100) : 0;

                                                            return (
                                                                <div key={criterion.id} className="criterion-report-item">
                                                                    <div className="criterion-report-header">
                                                                        <span className="criterion-id-badge">{criterion.id}</span>
                                                                        <span className="criterion-name">{criterion.title}</span>
                                                                        <span className="criterion-score-badge">{percentage}%</span>
                                                                    </div>
                                                                    {/* Optional: Show detailed responses if needed, for now just summary */}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <div className="report-actions card">
                                        <h3 className="section-title">Műveletek</h3>
                                        <div className="actions-grid grid grid-2">
                                            <button
                                                className="action-btn btn btn-primary"
                                                onClick={() => handleGeneratePDF(selectedEvaluation)}
                                            >
                                                <span className="action-icon">📄</span>
                                                <div className="action-content">
                                                    <div className="action-title">PDF Jelentés</div>
                                                    <div className="action-desc">Részletes jelentés generálása</div>
                                                </div>
                                            </button>
                                            <button
                                                className="action-btn btn btn-secondary"
                                                onClick={() => handleExportJSON(selectedEvaluation)}
                                            >
                                                <span className="action-icon">💾</span>
                                                <div className="action-content">
                                                    <div className="action-title">JSON Export</div>
                                                    <div className="action-desc">Adatok exportálása JSON formátumban</div>
                                                </div>
                                            </button>
                                            <button
                                                className="action-btn btn btn-secondary"
                                                onClick={() => {
                                                    navigator.clipboard.writeText(JSON.stringify(selectedEvaluation, null, 2));
                                                    alert('Adatok vágólapra másolva!');
                                                }}
                                            >
                                                <span className="action-icon">📋</span>
                                                <div className="action-content">
                                                    <div className="action-title">Vágólapra</div>
                                                    <div className="action-desc">Adatok másolása</div>
                                                </div>
                                            </button>
                                            <button
                                                className="action-btn btn btn-secondary"
                                                onClick={() => handleDeleteEvaluation(selectedEvaluation.id)}
                                                style={{ borderColor: 'rgba(239, 68, 68, 0.3)' }}
                                            >
                                                <span className="action-icon">🗑️</span>
                                                <div className="action-content">
                                                    <div className="action-title">Törlés</div>
                                                    <div className="action-desc">Értékelés törlése</div>
                                                </div>
                                            </button>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="no-selection card-glass">
                                    <div className="empty-icon">👈</div>
                                    <h3>Válasszon egy értékelést</h3>
                                    <p>Kattintson egy értékelésre a bal oldali listából</p>
                                </div>
                            )}
                        </main>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Reports;
