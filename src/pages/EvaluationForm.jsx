import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ChecklistSection from '../components/ChecklistSection';
import ProgressBar from '../components/ProgressBar';
import { evaluationCriteria, getOverallScore } from '../data/evaluationCriteria';
import { evaluationStorage, evaluationResultsStorage } from '../utils/storage';
import './EvaluationForm.css';

const EvaluationForm = () => {
    const navigate = useNavigate();
    const [evaluation, setEvaluation] = useState({
        id: Date.now().toString(),
        organizationName: '',
        evaluatorName: '',
        date: new Date().toISOString().split('T')[0],
        responses: {},
        generalNotes: '',
        status: 'in-progress'
    });
    const [aiEvaluations, setAiEvaluations] = useState([]);

    useEffect(() => {
        // Load current evaluation if exists
        const current = evaluationStorage.getCurrent();
        if (current) {
            setEvaluation(current);
        }

        // Load AI evaluations
        const results = evaluationResultsStorage.getAll();
        console.log('Loaded AI Evaluations:', results);
        setAiEvaluations(results);
    }, []);

    useEffect(() => {
        // Auto-save on changes
        const timeoutId = setTimeout(() => {
            evaluationStorage.setCurrent(evaluation);
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [evaluation]);

    const handleResponseChange = (itemId, response) => {
        setEvaluation(prev => ({
            ...prev,
            responses: {
                ...prev.responses,
                [itemId]: response
            }
        }));
    };

    const handleFieldChange = (field, value) => {
        setEvaluation(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSave = () => {
        evaluationStorage.save(evaluation);
        evaluationStorage.setCurrent(evaluation);
        alert('Értékelés mentve!');
    };

    const handleComplete = () => {
        const completedEvaluation = {
            ...evaluation,
            status: 'completed',
            completedDate: new Date().toISOString()
        };

        evaluationStorage.save(completedEvaluation);
        evaluationStorage.setCurrent(null);
        alert('Értékelés lezárva!');
        navigate('/reports');
    };

    const overallScore = getOverallScore(evaluation.responses);

    return (
        <div className="evaluation-page">
            <div className="container">
                <header className="page-header">
                    <div>
                        <h1 className="page-title">Külső Értékelés</h1>
                        <p className="page-subtitle">
                            Töltse ki az értékelési kritériumokat
                        </p>
                    </div>
                    <div className="header-actions">
                        <button onClick={() => {
                            evaluationResultsStorage.deleteByDocument(evaluation.id); // This might not be enough if IDs don't match, let's clear all for now or add a specific clear function
                            localStorage.removeItem('evaluationResults');
                            window.location.reload();
                        }} className="btn btn-danger" style={{ marginRight: '10px' }}>
                            🗑️ AI Adatok Törlése (Debug)
                        </button>
                        <button onClick={handleSave} className="btn btn-secondary">
                            💾 Mentés
                        </button>
                        <button onClick={handleComplete} className="btn btn-success">
                            ✓ Lezárás
                        </button>
                    </div>
                </header>

                {/* Basic Information */}
                <section className="basic-info card">
                    <h2 className="section-title">Alapadatok</h2>
                    <div className="form-grid">
                        <div className="form-group">
                            <label htmlFor="organizationName" className="form-label">
                                Szervezet neve *
                            </label>
                            <input
                                id="organizationName"
                                type="text"
                                className="input"
                                value={evaluation.organizationName}
                                onChange={(e) => handleFieldChange('organizationName', e.target.value)}
                                placeholder="Pl. Példa Nonprofit Szervezet"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="evaluatorName" className="form-label">
                                Értékelő neve *
                            </label>
                            <input
                                id="evaluatorName"
                                type="text"
                                className="input"
                                value={evaluation.evaluatorName}
                                onChange={(e) => handleFieldChange('evaluatorName', e.target.value)}
                                placeholder="Pl. Nagy János"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="date" className="form-label">
                                Értékelés dátuma *
                            </label>
                            <input
                                id="date"
                                type="date"
                                className="input"
                                value={evaluation.date}
                                onChange={(e) => handleFieldChange('date', e.target.value)}
                                required
                            />
                        </div>
                    </div>
                </section>

                {/* Overall Progress */}
                <section className="overall-progress card">
                    <h2 className="section-title">Összesített Haladás</h2>
                    <div className="progress-display">
                        <ProgressBar
                            current={overallScore.current}
                            total={overallScore.possible}
                            label="Teljes értékelés"
                        />
                        <div className="progress-stats-large">
                            <div className="stat-item">
                                <span className="stat-label">Elért pontszám</span>
                                <span className="stat-value">{overallScore.current}</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-label">Maximális pontszám</span>
                                <span className="stat-value">{overallScore.possible}</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-label">Teljesítmény</span>
                                <span className="stat-value highlight">{overallScore.percentage}%</span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Evaluation Categories */}
                <section className="evaluation-categories">
                    <h2 className="section-title">Értékelési Kritériumok</h2>
                    {evaluationCriteria.categories.map((categoryName) => {
                        const categoryCriteria = evaluationCriteria.criteria.filter(c => c.category === categoryName);
                        return (
                            <ChecklistSection
                                key={categoryName}
                                categoryName={categoryName}
                                criteria={categoryCriteria}
                                responses={evaluation.responses}
                                onResponseChange={handleResponseChange}
                                aiEvaluations={aiEvaluations}
                            />
                        );
                    })}
                </section>

                {/* General Notes */}
                <section className="general-notes card">
                    <h2 className="section-title">Általános Megjegyzések</h2>
                    <textarea
                        className="textarea"
                        rows="6"
                        value={evaluation.generalNotes}
                        onChange={(e) => handleFieldChange('generalNotes', e.target.value)}
                        placeholder="Ide írhatja az általános megjegyzéseit, észrevételeit az értékelésről..."
                    />
                </section>

                {/* Action Buttons */}
                <div className="form-actions">
                    <button onClick={() => navigate('/')} className="btn btn-secondary">
                        ← Vissza
                    </button>
                    <div className="action-group">
                        <button onClick={handleSave} className="btn btn-secondary">
                            💾 Mentés
                        </button>
                        <button onClick={handleComplete} className="btn btn-success">
                            ✓ Értékelés Lezárása
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EvaluationForm;
