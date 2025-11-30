import { IKK_CRITERIA, RATING_OPTIONS, RATING_SCALES, getRatingScaleForQuestion } from './ikkCriteria';

export const evaluationCriteria = {
    criteria: IKK_CRITERIA,
    ratingOptions: RATING_OPTIONS,
    ratingScales: RATING_SCALES,
    getRatingScaleForQuestion,
    categories: ['Tervezés', 'Megvalósítás', 'Értékelés', 'Felülvizsgálat']
};

export { getRatingScaleForQuestion };

// Helper to get max possible score for a single criterion
// 7 sub-questions, max 4 points each = 28 points
export const getMaxCriterionScore = (criterion) => {
    return criterion.subQuestions.reduce((total, q) => {
        // Only count rating type questions for the score
        if (q.type === 'rating' || q.type === 'rating_with_text') {
            return total + 4;
        }
        return total;
    }, 0);
};

// Calculate score for a single criterion based on responses
export const getCriterionScore = (criterionId, responses) => {
    const criterion = IKK_CRITERIA.find(c => c.id === criterionId);
    if (!criterion) return { current: 0, possible: 0, percentage: 0 };

    const possible = getMaxCriterionScore(criterion);

    // Calculate current score
    const current = criterion.subQuestions.reduce((sum, q) => {
        const responseKey = `${criterionId}-${q.id}`;
        const responseValue = responses[responseKey]?.value;

        // Check if response exists
        if (responseValue !== undefined) {
            if (typeof responseValue === 'number') {
                return sum + responseValue;
            } else if (typeof responseValue === 'string') {
                // Use specific scale for this question
                const scale = getRatingScaleForQuestion(q.id - 1);
                const option = scale.find(o => o.value === responseValue);
                return sum + (option ? option.score : 0);
            }
        }
        return sum;
    }, 0);

    return {
        current,
        possible,
        percentage: possible > 0 ? Math.round((current / possible) * 100) : 0
    };
};

// Calculate scores grouped by category (Tervezés, Megvalósítás, etc.)
export const getCategoryScores = (responses) => {
    const scores = {};

    evaluationCriteria.categories.forEach(category => {
        const categoryCriteria = IKK_CRITERIA.filter(c => c.category === category);

        let catCurrent = 0;
        let catPossible = 0;

        categoryCriteria.forEach(c => {
            const { current, possible } = getCriterionScore(c.id, responses);
            catCurrent += current;
            catPossible += possible;
        });

        scores[category] = {
            current: catCurrent,
            possible: catPossible,
            percentage: catPossible > 0 ? Math.round((catCurrent / catPossible) * 100) : 0
        };
    });

    return scores;
};

// Calculate overall total score
export const getOverallScore = (responses) => {
    let totalCurrent = 0;
    let totalPossible = 0;

    IKK_CRITERIA.forEach(c => {
        const { current, possible } = getCriterionScore(c.id, responses);
        totalCurrent += current;
        totalPossible += possible;
    });

    return {
        current: totalCurrent,
        possible: totalPossible,
        percentage: totalPossible > 0 ? Math.round((totalCurrent / totalPossible) * 100) : 0
    };
};
