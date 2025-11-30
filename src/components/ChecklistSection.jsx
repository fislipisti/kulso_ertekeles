import { useState } from 'react';
import { getCriterionScore, getRatingScaleForQuestion } from '../data/evaluationCriteria';
import './ChecklistSection.css';

const ChecklistSection = ({ categoryName, criteria, responses, onResponseChange, aiEvaluations = [] }) => {
    const [expandedCriteria, setExpandedCriteria] = useState({});

    const toggleExpanded = (criterionId) => {
        setExpandedCriteria(prev => ({
            ...prev,
            [criterionId]: !prev[criterionId]
        }));
    };

    const handleRatingChange = (criterionId, questionId, value) => {
        const key = `${criterionId}-${questionId}`;
        onResponseChange(key, { ...responses[key], value });
    };

    const handleTextChange = (criterionId, questionId, text) => {
        const key = `${criterionId}-${questionId}`;
        onResponseChange(key, { ...responses[key], text });
    };

    // Calculate category progress
    let categoryCurrent = 0;
    let categoryPossible = 0;
    criteria.forEach(c => {
        const { current, possible } = getCriterionScore(c.id, responses);
        categoryCurrent += current;
        categoryPossible += possible;
    });
    const percentage = categoryPossible > 0 ? Math.round((categoryCurrent / categoryPossible) * 100) : 0;

    return (
        <div className="checklist-section card">
            <div className="section-header">
                <div className="section-title-wrapper">
                    <h3 className="section-title">{categoryName}</h3>
                    <p className="section-description">
                        {criteria.length} értékelési szempont
                    </p>
                </div>
                <div className="section-score">
                    <div className="score-value">{categoryCurrent} / {categoryPossible}</div>
                    <div className="score-percentage">{percentage}%</div>
                </div>
            </div>

            <div className="criteria-list">
                {criteria.map((criterion) => {
                    const isExpanded = expandedCriteria[criterion.id];
                    const { current, possible, percentage: critPercentage } = getCriterionScore(criterion.id, responses);

                    // Find AI evaluation for this criterion
                    const aiEval = aiEvaluations.find(e => e.criterionId === criterion.id);
                    // console.log(`Matching for ${criterion.id}:`, aiEval ? 'Found' : 'Not Found', aiEvaluations);

                    return (
                        <div key={criterion.id} className={`criterion-item ${isExpanded ? 'expanded' : ''}`}>
                            <div className="criterion-header" onClick={() => toggleExpanded(criterion.id)}>
                                <div className="criterion-info">
                                    <span className="criterion-id">{criterion.id}</span>
                                    <h4 className="criterion-title">{criterion.title}</h4>
                                </div>
                                <div className="criterion-stats">
                                    <span className="criterion-score">{current}/{possible}</span>
                                    <span className={`criterion-percentage ${critPercentage === 100 ? 'complete' : ''}`}>
                                        {critPercentage}%
                                    </span>
                                    <span className="expand-icon">{isExpanded ? '▼' : '▶'}</span>
                                </div>
                            </div>

                            {isExpanded && (
                                <div className="criterion-content">
                                    <p className="criterion-description">{criterion.description}</p>

                                    <div className="sub-questions">
                                        {criterion.subQuestions.map((q, idx) => {
                                            const responseKey = `${criterion.id}-${q.id}`;
                                            const response = responses[responseKey] || {};
                                            const ratingOptions = getRatingScaleForQuestion(idx);

                                            // Get AI suggestion for this question
                                            const aiSuggestion = aiEval?.detailedAssessment?.[`q${idx + 1}`];

                                            return (
                                                <div key={q.id} className="sub-question">
                                                    <div className="question-text">
                                                        <span className="question-number">{q.id}.</span>
                                                        {q.text}
                                                    </div>

                                                    {aiSuggestion && (
                                                        <div className="ai-suggestion">
                                                            <div className="ai-suggestion-header">
                                                                <strong>🤖 AI Javaslat:</strong>
                                                                <span className="ai-category-badge">{aiSuggestion.category}</span>
                                                            </div>
                                                            <p className="ai-justification">{aiSuggestion.justification}</p>
                                                        </div>
                                                    )}

                                                    <div className="question-inputs">
                                                        {(q.type === 'rating' || q.type === 'rating_with_text') && (
                                                            <select
                                                                className="rating-select"
                                                                value={response.value || ''}
                                                                onChange={(e) => handleRatingChange(criterion.id, q.id, e.target.value)}
                                                            >
                                                                <option value="">Válasszon...</option>
                                                                {ratingOptions.map(opt => (
                                                                    <option key={opt.value} value={opt.value}>
                                                                        {opt.label}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        )}

                                                        {(q.type === 'text' || q.type === 'rating_with_text') && (
                                                            <textarea
                                                                className="text-input"
                                                                placeholder="Szöveges értékelés / megjegyzés..."
                                                                value={response.text || ''}
                                                                onChange={(e) => handleTextChange(criterion.id, q.id, e.target.value)}
                                                                rows="3"
                                                            />
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ChecklistSection;
