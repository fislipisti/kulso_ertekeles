import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { documentStorage, evaluationResultsStorage } from '../utils/storage';
import { getDocumentById } from '../data/documentCategories';
import { IKK_CRITERIA } from '../data/ikkCriteria';
import { evaluateDocument, evaluateDocumentMultipleCriteria, evaluateMIRDescription, isAIConfigured } from '../services/aiEvaluationService';
import './Evaluation.css';

const Evaluation = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const documentId = searchParams.get('documentId');

    const [document, setDocument] = useState(null);
    const [documentInfo, setDocumentInfo] = useState(null);
    const [relatedCriteria, setRelatedCriteria] = useState([]);
    const [evaluations, setEvaluations] = useState([]);
    const [selectedCriterion, setSelectedCriterion] = useState(null);
    const [isEvaluating, setIsEvaluating] = useState(false);
    const [progress, setProgress] = useState(null);
    const [view, setView] = useState('overview'); // overview, evaluate, results
    const [aiConfigured, setAiConfigured] = useState(false);

    useEffect(() => {
        // Check AI configuration
        setAiConfigured(isAIConfigured());

        if (documentId) {
            loadDocument();
        }
    }, [documentId]);

    const loadDocument = () => {
        const doc = documentStorage.getById(documentId);
        if (!doc) {
            alert('Dokumentum nem található');
            navigate('/documents');
            return;
        }

        setDocument(doc);

        // Get document metadata
        const info = getDocumentById(doc.subcategoryId);
        setDocumentInfo(info);

        // Check if this is a MIR description (9.1.1.1)
        const isMIRDescription = doc.subcategoryId === '9.1.1.1';

        if (isMIRDescription) {
            console.log('🔍 MIR leírás dokumentum felismerve - 23 szempont szerinti értékelés');
            // For MIR descriptions, we don't use IKK criteria
            // Instead, we'll use the evaluateMIRDescription function
            setRelatedCriteria([]);
        } else {
            // Get related criteria for other documents
            if (info && info.relatedCriteria) {
                const criteria = IKK_CRITERIA.filter(c =>
                    info.relatedCriteria.includes(c.id)
                );
                setRelatedCriteria(criteria);
            }
        }

        // Load existing evaluations
        loadEvaluations();
    };

    const loadEvaluations = () => {
        const evals = evaluationResultsStorage.getByDocument(documentId);
        setEvaluations(evals);
    };

    const handleEvaluateSingle = async (criterionId) => {
        if (!aiConfigured) {
            alert('AI szolgáltatás nincs konfigurálva. Állítsd be a VITE_GEMINI_API_KEY környezeti változót.');
            return;
        }

        setIsEvaluating(true);
        setProgress({ stage: 'starting', message: 'Értékelés indítása...' });

        try {
            const result = await evaluateDocument(document, criterionId, (prog) => {
                setProgress(prog);
            });

            // Save result
            evaluationResultsStorage.save(result);
            loadEvaluations();

            setProgress({ stage: 'complete', message: 'Értékelés sikeresen mentve!' });
            setTimeout(() => {
                setIsEvaluating(false);
                setProgress(null);
                setView('results');
            }, 2000);

        } catch (error) {
            console.error('Evaluation error:', error);
            setProgress({ stage: 'error', message: error.message });
            setTimeout(() => {
                setIsEvaluating(false);
                setProgress(null);
            }, 3000);
        }
    };

    const handleEvaluateAll = async () => {
        if (!aiConfigured) {
            alert('AI szolgáltatás nincs konfigurálva.');
            return;
        }

        // Get unevaluated criteria
        const evaluatedCriteriaIds = evaluations.map(e => e.criterionId);
        const unevaluatedCriteria = relatedCriteria
            .filter(c => !evaluatedCriteriaIds.includes(c.id))
            .map(c => c.id);

        if (unevaluatedCriteria.length === 0) {
            alert('Minden szempont már értékelve van!');
            return;
        }

        const confirmed = confirm(
            `${unevaluatedCriteria.length} szempont értékelése indul. Ez több percet is igénybe vehet. Folytatod?`
        );

        if (!confirmed) return;

        setIsEvaluating(true);
        setProgress({ stage: 'starting', message: 'Batch értékelés indítása...' });

        try {
            const results = await evaluateDocumentMultipleCriteria(
                document,
                unevaluatedCriteria,
                (prog) => setProgress(prog)
            );

            // Save results
            const validResults = results.filter(r => !r.error);
            console.log('Batch Evaluation Results:', validResults);
            evaluationResultsStorage.saveMultiple(validResults);
            loadEvaluations();

            setProgress({
                stage: 'complete',
                message: `${results.filter(r => !r.error).length} értékelés sikeresen mentve!`
            });

            setTimeout(() => {
                setIsEvaluating(false);
                setProgress(null);
                setView('results');
            }, 2000);

        } catch (error) {
            console.error('Batch evaluation error:', error);
            setProgress({ stage: 'error', message: error.message });
            setTimeout(() => {
                setIsEvaluating(false);
                setProgress(null);
            }, 3000);
        }
    };

    const getEvaluationStatus = () => {
        const evaluatedCriteriaIds = evaluations.map(e => e.criterionId);
        const totalCriteria = relatedCriteria.length;
        const evaluatedCount = evaluatedCriteriaIds.length;
        const percentage = totalCriteria > 0 ? Math.round((evaluatedCount / totalCriteria) * 100) : 0;

        return {
            total: totalCriteria,
            evaluated: evaluatedCount,
            pending: totalCriteria - evaluatedCount,
            percentage,
            isComplete: evaluatedCount === totalCriteria
        };
    };

    const renderOverview = () => {
        const status = getEvaluationStatus();

        return (
            <div className="evaluation-overview">
                <div className="document-info-card">
                    <h3>📄 Dokumentum Információk</h3>
                    <div className="info-grid">
                        <div className="info-item">
                            <span className="label">Név:</span>
                            <span className="value">{document.name}</span>
                        </div>
                        <div className="info-item">
                            <span className="label">Kategória:</span>
                            <span className="value">{documentInfo?.categoryName}</span>
                        </div>
                        <div className="info-item">
                            <span className="label">Méret:</span>
                            <span className="value">{(document.size / 1024).toFixed(2)} KB</span>
                        </div>
                        <div className="info-item">
                            <span className="label">Feltöltve:</span>
                            <span className="value">{new Date(document.uploadDate).toLocaleDateString('hu-HU')}</span>
                        </div>
                    </div>
                </div>

                <div className="evaluation-status-card">
                    <h3>📊 Értékelési Státusz</h3>
                    <div className="status-summary">
                        <div className="status-circle" style={{
                            background: `conic-gradient(#10b981 ${status.percentage * 3.6}deg, #e5e7eb ${status.percentage * 3.6}deg)`
                        }}>
                            <div className="status-inner">
                                <div className="status-percentage">{status.percentage}%</div>
                                <div className="status-label">Kész</div>
                            </div>
                        </div>
                        <div className="status-details">
                            <div className="status-item">
                                <span className="status-number">{status.evaluated}</span>
                                <span className="status-text">Értékelve</span>
                            </div>
                            <div className="status-item">
                                <span className="status-number">{status.pending}</span>
                                <span className="status-text">Hátralevő</span>
                            </div>
                            <div className="status-item">
                                <span className="status-number">{status.total}</span>
                                <span className="status-text">Összesen</span>
                            </div>
                        </div>
                    </div>

                    {!aiConfigured && (
                        <div className="warning-box">
                            ⚠️ AI szolgáltatás nincs konfigurálva. Állítsd be a VITE_GEMINI_API_KEY környezeti változót.
                        </div>
                    )}

                    <div className="action-buttons">
                        {status.pending > 0 && (
                            <button
                                className="btn btn-primary"
                                onClick={handleEvaluateAll}
                                disabled={isEvaluating || !aiConfigured}
                            >
                                🚀 Összes Értékelése ({status.pending} szempont)
                            </button>
                        )}
                        <button
                            className="btn btn-secondary"
                            onClick={() => setView('evaluate')}
                        >
                            📝 Egyedi Értékelés
                        </button>
                        {status.evaluated > 0 && (
                            <button
                                className="btn btn-success"
                                onClick={() => setView('results')}
                            >
                                📈 Eredmények Megtekintése
                            </button>
                        )}
                    </div>
                </div>

                <div className="criteria-list-card">
                    {document?.subcategoryId === '9.1.1.1' ? (
                        // MIR Description specific UI
                        <>
                            <h3>📋 MIR Leírás Értékelése</h3>
                            <div className="mir-evaluation-info">
                                <p><strong>Ez egy MIR leírás dokumentum.</strong></p>
                                <p>Az értékelés a <strong>Külső Értékelési Kézikönyv 8. sz. melléklet 1. pontja</strong> alapján történik, <strong>23 konkrét szempont</strong> szerint:</p>
                                <ul>
                                    <li>1-6. Minőségpolitika és célrendszer</li>
                                    <li>7. Célok megfogalmazása (SMART)</li>
                                    <li>8-9. Szervezeti keretek és indikátorok</li>
                                    <li>10-14. Teljesítményértékelés és indikátorrendszer</li>
                                    <li>15-17. Partnerkör meghatározása</li>
                                    <li>18-22. Folyamatmodell és MICS feladatok</li>
                                </ul>
                                <button
                                    className="btn btn-primary"
                                    onClick={handleEvaluateMIR}
                                    disabled={isEvaluating}
                                >
                                    🚀 MIR Leírás Értékelése (23 szempont)
                                </button>
                            </div>
                        </>
                    ) : (
                        // Standard IKK criteria UI
                        <>
                            <h3>🎯 Kapcsolódó Értékelési Szempontok</h3>
                            <div className="criteria-grid">
                                {relatedCriteria.map(criterion => {
                                    const isEvaluated = evaluations.some(e => e.criterionId === criterion.id);
                                    return (
                                        <div key={criterion.id} className={`criterion-card ${isEvaluated ? 'evaluated' : ''}`}>
                                            <div className="criterion-header">
                                                <span className="criterion-code">{criterion.id}</span>
                                                {isEvaluated && <span className="evaluated-badge">✓ Értékelve</span>}
                                            </div>
                                            <div className="criterion-title">{criterion.title}</div>
                                            <div className="criterion-category">{criterion.category}</div>
                                        </div>
                                    );
                                })}
                            </div>
                        </>
                    )}
                </div>
            </div>
        );
    };

    const renderEvaluate = () => {
        const evaluatedCriteriaIds = evaluations.map(e => e.criterionId);

        return (
            <div className="evaluation-form">
                <h3>📝 Egyedi Értékelés Indítása</h3>
                <p>Válassz egy értékelési szempontot az AI-alapú értékelés indításához:</p>

                <div className="criteria-selection">
                    {relatedCriteria.map(criterion => {
                        const isEvaluated = evaluatedCriteriaIds.includes(criterion.id);

                        return (
                            <div
                                key={criterion.id}
                                className={`criterion-select-card ${selectedCriterion?.id === criterion.id ? 'selected' : ''} ${isEvaluated ? 'evaluated' : ''}`}
                                onClick={() => !isEvaluated && setSelectedCriterion(criterion)}
                            >
                                <div className="criterion-select-header">
                                    <span className="criterion-code">{criterion.id}</span>
                                    {isEvaluated && <span className="evaluated-badge">✓ Már értékelve</span>}
                                </div>
                                <div className="criterion-title">{criterion.title}</div>
                                <div className="criterion-description">{criterion.description}</div>
                                <div className="criterion-category-badge">{criterion.category}</div>
                            </div>
                        );
                    })}
                </div>

                {selectedCriterion && (
                    <div className="evaluation-actions">
                        <button
                            className="btn btn-primary btn-large"
                            onClick={() => handleEvaluateSingle(selectedCriterion.id)}
                            disabled={isEvaluating || !aiConfigured}
                        >
                            🤖 Értékelés Indítása - {selectedCriterion.id}
                        </button>
                        <button
                            className="btn btn-secondary"
                            onClick={() => setSelectedCriterion(null)}
                        >
                            Mégse
                        </button>
                    </div>
                )}
            </div>
        );
    };

    const renderResults = () => {
        if (evaluations.length === 0) {
            return (
                <div className="no-results">
                    <p>📭 Még nincs értékelés ehhez a dokumentumhoz.</p>
                    <button className="btn btn-primary" onClick={() => setView('evaluate')}>
                        Értékelés Indítása
                    </button>
                </div>
            );
        }

        // Calculate summary
        const validEvaluations = evaluations.filter(e => !e.error && e.overallScore !== undefined);
        const avgScore = validEvaluations.length > 0
            ? Math.round(validEvaluations.reduce((sum, e) => sum + e.overallScore, 0) / validEvaluations.length)
            : 0;

        return (
            <div className="evaluation-results">
                <div className="results-summary">
                    <h3>📊 Értékelési Összefoglaló</h3>
                    <div className="summary-stats">
                        <div className="stat-card">
                            <div className="stat-value">{avgScore}%</div>
                            <div className="stat-label">Átlagos Pontszám</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-value">{validEvaluations.length}</div>
                            <div className="stat-label">Értékelések Száma</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-value">
                                {validEvaluations.reduce((sum, e) => sum + (e.strengths?.length || 0), 0)}
                            </div>
                            <div className="stat-label">Erősségek</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-value">
                                {validEvaluations.reduce((sum, e) => sum + (e.areasForImprovement?.length || 0), 0)}
                            </div>
                            <div className="stat-label">Fejlesztendők</div>
                        </div>
                    </div>
                </div>

                <div className="results-list">
                    {evaluations.map((evaluation, index) => (
                        <div key={index} className="evaluation-result-card">
                            <div className="result-header">
                                <div className="result-title">
                                    <span className="criterion-code">{evaluation.criterionId}</span>
                                    <span className="criterion-title">{evaluation.criterionTitle}</span>
                                </div>
                                <div className="result-score">
                                    <span className="score-value">{evaluation.overallScore}%</span>
                                </div>
                            </div>

                            {evaluation.summary && (
                                <div className="result-summary">
                                    <strong>Összefoglaló:</strong> {evaluation.summary}
                                </div>
                            )}

                            {evaluation.detailedAssessment ? (
                                <div className="result-ratings">
                                    <h4>Részletes Értékelés (7. sz. táblázat alapján):</h4>
                                    <div className="detailed-assessment-list">
                                        {Object.entries(evaluation.detailedAssessment).map(([key, detail]) => (
                                            <div key={key} className={`assessment-item score-${detail.score}`}>
                                                <div className="assessment-header">
                                                    <span className="question-label">Kérdés {key.replace('q', '')}:</span>
                                                    <span className="assessment-score-badge">{detail.category || `${detail.score}/4`}</span>
                                                </div>
                                                <div className="assessment-body">
                                                    <div className="assessment-justification">
                                                        <strong>Szakértői indoklás:</strong> {detail.justification}
                                                    </div>
                                                    {detail.question && (
                                                        <div className="assessment-generated-question">
                                                            <strong>❓ Tisztázó kérdés:</strong> {detail.question}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                evaluation.ratings && (
                                    <div className="result-ratings">
                                        <h4>Értékelési Pontok:</h4>
                                        <div className="ratings-grid">
                                            {Object.entries(evaluation.ratings).map(([key, value]) => (
                                                <div key={key} className="rating-item">
                                                    <span className="rating-label">Kérdés {key.replace('q', '')}:</span>
                                                    <span className="rating-value">{typeof value === 'string' ? value : `${value}/4`}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )
                            )}

                            {evaluation.strengths && evaluation.strengths.length > 0 && (
                                <div className="result-section strengths">
                                    <h4>✅ Erősségek:</h4>
                                    <ul>
                                        {evaluation.strengths.map((strength, i) => (
                                            <li key={i}>{strength}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {evaluation.areasForImprovement && evaluation.areasForImprovement.length > 0 && (
                                <div className="result-section improvements">
                                    <h4>🔧 Fejlesztendő Területek:</h4>
                                    <ul>
                                        {evaluation.areasForImprovement.map((area, i) => (
                                            <li key={i}>{area}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

    const renderEvaluate = () => {
        const evaluatedCriteriaIds = evaluations.map(e => e.criterionId);

                            return (
                            <div className="evaluation-form">
                                <h3>📝 Egyedi Értékelés Indítása</h3>
                                <p>Válassz egy értékelési szempontot az AI-alapú értékelés indításához:</p>

                                <div className="criteria-selection">
                                    {relatedCriteria.map(criterion => {
                                        const isEvaluated = evaluatedCriteriaIds.includes(criterion.id);

                                        return (
                                            <div
                                                key={criterion.id}
                                                className={`criterion-select-card ${selectedCriterion?.id === criterion.id ? 'selected' : ''} ${isEvaluated ? 'evaluated' : ''}`}
                                                onClick={() => !isEvaluated && setSelectedCriterion(criterion)}
                                            >
                                                <div className="criterion-select-header">
                                                    <span className="criterion-code">{criterion.id}</span>
                                                    {isEvaluated && <span className="evaluated-badge">✓ Már értékelve</span>}
                                                </div>
                                                <div className="criterion-title">{criterion.title}</div>
                                                <div className="criterion-description">{criterion.description}</div>
                                                <div className="criterion-category-badge">{criterion.category}</div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {selectedCriterion && (
                                    <div className="evaluation-actions">
                                        <button
                                            className="btn btn-primary btn-large"
                                            onClick={() => handleEvaluateSingle(selectedCriterion.id)}
                                            disabled={isEvaluating || !aiConfigured}
                                        >
                                            🤖 Értékelés Indítása - {selectedCriterion.id}
                                        </button>
                                        <button
                                            className="btn btn-secondary"
                                            onClick={() => setSelectedCriterion(null)}
                                        >
                                            Mégse
                                        </button>
                                    </div>
                                )}
                            </div>
                            );
    };

    const renderResults = () => {
        if (evaluations.length === 0) {
            return (
                            <div className="no-results">
                                <p>📭 Még nincs értékelés ehhez a dokumentumhoz.</p>
                                <button className="btn btn-primary" onClick={() => setView('evaluate')}>
                                    Értékelés Indítása
                                </button>
                            </div>
                            );
        }

        // Calculate summary
        const validEvaluations = evaluations.filter(e => !e.error && e.overallScore !== undefined);
        const avgScore = validEvaluations.length > 0
            ? Math.round(validEvaluations.reduce((sum, e) => sum + e.overallScore, 0) / validEvaluations.length)
                            : 0;

                            return (
                            <div className="evaluation-results">
                                <div className="results-summary">
                                    <h3>📊 Értékelési Összefoglaló</h3>
                                    <div className="summary-stats">
                                        <div className="stat-card">
                                            <div className="stat-value">{avgScore}%</div>
                                            <div className="stat-label">Átlagos Pontszám</div>
                                        </div>
                                        <div className="stat-card">
                                            <div className="stat-value">{validEvaluations.length}</div>
                                            <div className="stat-label">Értékelések Száma</div>
                                        </div>
                                        <div className="stat-card">
                                            <div className="stat-value">
                                                {validEvaluations.reduce((sum, e) => sum + (e.strengths?.length || 0), 0)}
                                            </div>
                                            <div className="stat-label">Erősségek</div>
                                        </div>
                                        <div className="stat-card">
                                            <div className="stat-value">
                                                {validEvaluations.reduce((sum, e) => sum + (e.areasForImprovement?.length || 0), 0)}
                                            </div>
                                            <div className="stat-label">Fejlesztendők</div>
                                        </div>
                                    </div>
                                </div>

                                <div className="results-list">
                                    {evaluations.map((evaluation, index) => (
                                        <div key={index} className="evaluation-result-card">
                                            <div className="result-header">
                                                <div className="result-title">
                                                    <span className="criterion-code">{evaluation.criterionId}</span>
                                                    <span className="criterion-title">{evaluation.criterionTitle}</span>
                                                </div>
                                                <div className="result-score">
                                                    <span className="score-value">{evaluation.overallScore}%</span>
                                                </div>
                                            </div>

                                            {evaluation.summary && (
                                                <div className="result-summary">
                                                    <strong>Összefoglaló:</strong> {evaluation.summary}
                                                </div>
                                            )}

                                            {evaluation.detailedAssessment ? (
                                                <div className="result-ratings">
                                                    <h4>Részletes Értékelés (7. sz. táblázat alapján):</h4>
                                                    <div className="detailed-assessment-list">
                                                        {Object.entries(evaluation.detailedAssessment).map(([key, detail]) => (
                                                            <div key={key} className={`assessment-item score-${detail.score}`}>
                                                                <div className="assessment-header">
                                                                    <span className="question-label">Kérdés {key.replace('q', '')}:</span>
                                                                    <span className="assessment-score-badge">{detail.category || `${detail.score}/4`}</span>
                                                                </div>
                                                                <div className="assessment-body">
                                                                    <div className="assessment-justification">
                                                                        <strong>Szakértői indoklás:</strong> {detail.justification}
                                                                    </div>
                                                                    {detail.question && (
                                                                        <div className="assessment-generated-question">
                                                                            <strong>❓ Tisztázó kérdés:</strong> {detail.question}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            ) : (
                                                evaluation.ratings && (
                                                    <div className="result-ratings">
                                                        <h4>Értékelési Pontok:</h4>
                                                        <div className="ratings-grid">
                                                            {Object.entries(evaluation.ratings).map(([key, value]) => (
                                                                <div key={key} className="rating-item">
                                                                    <span className="rating-label">Kérdés {key.replace('q', '')}:</span>
                                                                    <span className="rating-value">{typeof value === 'string' ? value : `${value}/4`}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )
                                            )}

                                            {evaluation.strengths && evaluation.strengths.length > 0 && (
                                                <div className="result-section strengths">
                                                    <h4>✅ Erősségek:</h4>
                                                    <ul>
                                                        {evaluation.strengths.map((strength, i) => (
                                                            <li key={i}>{strength}</li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}

                                            {evaluation.areasForImprovement && evaluation.areasForImprovement.length > 0 && (
                                                <div className="result-section improvements">
                                                    <h4>🔧 Fejlesztendő Területek:</h4>
                                                    <ul>
                                                        {evaluation.areasForImprovement.map((area, i) => (
                                                            <li key={i}>{area}</li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}

                                            {evaluation.recommendations && evaluation.recommendations.length > 0 && (
                                                <div className="result-section recommendations">
                                                    <h4>💡 Javaslatok:</h4>
                                                    <ul>
                                                        {evaluation.recommendations.map((rec, i) => (
                                                            <li key={i}>{rec}</li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}

                                            <div className="result-meta">
                                                <span>Értékelve: {new Date(evaluation.evaluatedAt).toLocaleString('hu-HU')}</span>
                                                {evaluation.confidence && (
                                                    <span>Megbízhatóság: {(evaluation.confidence * 100).toFixed(0)}%</span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            );
    };

                            if (!document) {
        return (
                            <div className="evaluation-page">
                                <div className="loading">Dokumentum betöltése...</div>
                            </div>
                            );
    }

                            return (
                            <div className="evaluation-page">
                                <div className="evaluation-header">
                                    <button className="btn-back" onClick={() => navigate('/documents')}>
                                        ← Vissza a Dokumentumokhoz
                                    </button>
                                    <h1>🤖 AI Dokumentum Értékelés</h1>
                                </div>

                                <div className="view-tabs">
                                    <button
                                        className={`tab ${view === 'overview' ? 'active' : ''}`}
                                        onClick={() => setView('overview')}
                                    >
                                        📋 Áttekintés
                                    </button>
                                    <button
                                        className={`tab ${view === 'evaluate' ? 'active' : ''}`}
                                        onClick={() => setView('evaluate')}
                                    >
                                        📝 Értékelés
                                    </button>
                                    <button
                                        className={`tab ${view === 'results' ? 'active' : ''}`}
                                        onClick={() => setView('results')}
                                    >
                                        📈 Eredmények ({evaluations.length})
                                    </button>
                                </div>

                                <div className="evaluation-content">
                                    {view === 'overview' && renderOverview()}
                                    {view === 'evaluate' && renderEvaluate()}
                                    {view === 'results' && renderResults()}
                                </div>

                                {isEvaluating && progress && (
                                    <div className="progress-overlay">
                                        <div className="progress-modal">
                                            <h3>⏳ Értékelés Folyamatban</h3>
                                            <div className="progress-info">
                                                <div className="progress-stage">{progress.stage}</div>
                                                <div className="progress-message">{progress.message}</div>
                                                {progress.current && progress.total && (
                                                    <div className="progress-counter">
                                                        {progress.current} / {progress.total}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="progress-bar">
                                                <div
                                                    className="progress-fill"
                                                    style={{
                                                        width: progress.current && progress.total
                                                            ? `${(progress.current / progress.total) * 100}%`
                                                            : '50%'
                                                    }}
                                                ></div>
                                            </div>
                                            {progress.stage === 'error' && (
                                                <div className="progress-error">❌ {progress.message}</div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                            );
};

                            export default Evaluation;
