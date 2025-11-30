// LocalStorage utility functions for data persistence

const STORAGE_KEYS = {
    EVALUATIONS: 'evaluations',
    DOCUMENTS: 'documents',
    CURRENT_EVALUATION: 'currentEvaluation'
};

export const storage = {
    // Get item from localStorage
    get(key) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : null;
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return null;
        }
    },

    // Set item in localStorage
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Error writing to localStorage:', error);
            return false;
        }
    },

    // Remove item from localStorage
    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Error removing from localStorage:', error);
            return false;
        }
    },

    // Clear all localStorage
    clear() {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('Error clearing localStorage:', error);
            return false;
        }
    }
};

// Evaluation-specific storage functions
export const evaluationStorage = {
    getAll() {
        return storage.get(STORAGE_KEYS.EVALUATIONS) || [];
    },

    save(evaluation) {
        const evaluations = this.getAll();
        const existingIndex = evaluations.findIndex(e => e.id === evaluation.id);

        if (existingIndex >= 0) {
            evaluations[existingIndex] = evaluation;
        } else {
            evaluations.push(evaluation);
        }

        return storage.set(STORAGE_KEYS.EVALUATIONS, evaluations);
    },

    delete(id) {
        const evaluations = this.getAll();
        const filtered = evaluations.filter(e => e.id !== id);
        return storage.set(STORAGE_KEYS.EVALUATIONS, filtered);
    },

    getCurrent() {
        return storage.get(STORAGE_KEYS.CURRENT_EVALUATION);
    },

    setCurrent(evaluation) {
        return storage.set(STORAGE_KEYS.CURRENT_EVALUATION, evaluation);
    }
};

// Document-specific storage functions
export const documentStorage = {
    getAll() {
        return storage.get(STORAGE_KEYS.DOCUMENTS) || [];
    },

    // Get documents by category
    getByCategory(categoryId) {
        return this.getAll().filter(d => d.categoryId === categoryId);
    },

    // Get documents by subcategory
    getBySubcategory(subcategoryId) {
        return this.getAll().filter(d => d.subcategoryId === subcategoryId);
    },

    // Save document with version control (max 2 versions)
    save(document) {
        const documents = this.getAll();
        const existingDocs = documents.filter(d => d.subcategoryId === document.subcategoryId);

        // Version control: max 2 versions per subcategory
        if (existingDocs.length >= 2) {
            // Remove the oldest version
            const oldest = existingDocs.sort((a, b) => new Date(a.uploadDate) - new Date(b.uploadDate))[0];
            this.delete(oldest.id);
        }

        // Add version number
        document.version = existingDocs.length + 1;

        // Add document
        const updatedDocs = this.getAll();
        updatedDocs.push(document);
        return storage.set(STORAGE_KEYS.DOCUMENTS, updatedDocs);
    },

    // Update document (e.g., add extracted text)
    update(id, updates) {
        const documents = this.getAll();
        const index = documents.findIndex(d => d.id === id);

        if (index >= 0) {
            documents[index] = { ...documents[index], ...updates };
            return storage.set(STORAGE_KEYS.DOCUMENTS, documents);
        }
        return false;
    },

    delete(id) {
        const documents = this.getAll();
        const filtered = documents.filter(d => d.id !== id);
        return storage.set(STORAGE_KEYS.DOCUMENTS, filtered);
    },

    // Get document by ID
    getById(id) {
        return this.getAll().find(d => d.id === id);
    },

    // Get all versions of a document
    getVersions(subcategoryId) {
        return this.getAll()
            .filter(d => d.subcategoryId === subcategoryId)
            .sort((a, b) => b.version - a.version);
    },

    // Check if subcategory has documents
    hasDocument(subcategoryId) {
        return this.getAll().some(d => d.subcategoryId === subcategoryId);
    },

    // Get completion statistics
    getCompletionStats(requiredSubcategoryIds) {
        const uploaded = requiredSubcategoryIds.filter(id => this.hasDocument(id));
        return {
            total: requiredSubcategoryIds.length,
            completed: uploaded.length,
            percentage: Math.round((uploaded.length / requiredSubcategoryIds.length) * 100)
        };
    }
};

// Evaluation Results Storage
export const evaluationResultsStorage = {
    STORAGE_KEY: 'evaluationResults',

    // Get all evaluation results
    getAll() {
        return storage.get(this.STORAGE_KEY) || [];
    },

    // Save a new evaluation result
    save(result) {
        const results = this.getAll();
        const newResult = {
            id: `eval_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            timestamp: new Date().toISOString(),
            ...result
        };
        results.push(newResult);
        storage.set(this.STORAGE_KEY, results);
        return newResult;
    },

    // Save multiple evaluation results
    saveMultiple(results) {
        const existing = this.getAll();
        const newResults = results.map(result => ({
            id: `eval_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            timestamp: new Date().toISOString(),
            ...result
        }));
        storage.set(this.STORAGE_KEY, [...existing, ...newResults]);
        return newResults;
    },

    // Get evaluations for a specific document
    getByDocument(documentId) {
        return this.getAll().filter(r => r.documentId === documentId);
    },

    // Get evaluations for a specific criterion
    getByCriterion(criterionId) {
        return this.getAll().filter(r => r.criterionId === criterionId);
    },

    // Get evaluation by ID
    getById(id) {
        return this.getAll().find(r => r.id === id);
    },

    // Delete evaluation by ID
    delete(id) {
        const results = this.getAll().filter(r => r.id !== id);
        return storage.set(this.STORAGE_KEY, results);
    },

    // Delete all evaluations for a document
    deleteByDocument(documentId) {
        const results = this.getAll().filter(r => r.documentId !== documentId);
        return storage.set(this.STORAGE_KEY, results);
    },

    // Get summary statistics
    getSummary() {
        const results = this.getAll();
        const validResults = results.filter(r => !r.error && r.overallScore !== undefined);

        if (validResults.length === 0) {
            return {
                totalEvaluations: 0,
                averageScore: 0,
                totalStrengths: 0,
                totalImprovements: 0,
                byCategory: {},
                byCriterion: {}
            };
        }

        // Calculate overall statistics
        const totalScore = validResults.reduce((sum, r) => sum + r.overallScore, 0);
        const totalStrengths = validResults.reduce((sum, r) => sum + (r.strengths?.length || 0), 0);
        const totalImprovements = validResults.reduce((sum, r) => sum + (r.areasForImprovement?.length || 0), 0);

        // Group by category
        const byCategory = {};
        const byCriterion = {};

        validResults.forEach(result => {
            // By criterion
            if (!byCriterion[result.criterionId]) {
                byCriterion[result.criterionId] = {
                    count: 0,
                    totalScore: 0,
                    evaluations: []
                };
            }
            byCriterion[result.criterionId].count++;
            byCriterion[result.criterionId].totalScore += result.overallScore;
            byCriterion[result.criterionId].evaluations.push(result);

            // Extract category from criterion ID (T1 -> Tervezés, M1 -> Megvalósítás, etc.)
            const categoryCode = result.criterionId.charAt(0);
            const categoryMap = {
                'T': 'Tervezés',
                'M': 'Megvalósítás',
                'É': 'Értékelés',
                'F': 'Felülvizsgálat'
            };
            const category = categoryMap[categoryCode] || 'Egyéb';

            if (!byCategory[category]) {
                byCategory[category] = {
                    count: 0,
                    totalScore: 0
                };
            }
            byCategory[category].count++;
            byCategory[category].totalScore += result.overallScore;
        });

        // Calculate averages
        Object.keys(byCategory).forEach(category => {
            byCategory[category].averageScore = Math.round(
                byCategory[category].totalScore / byCategory[category].count
            );
        });

        Object.keys(byCriterion).forEach(criterion => {
            byCriterion[criterion].averageScore = Math.round(
                byCriterion[criterion].totalScore / byCriterion[criterion].count
            );
        });

        return {
            totalEvaluations: validResults.length,
            averageScore: Math.round(totalScore / validResults.length),
            totalStrengths,
            totalImprovements,
            byCategory,
            byCriterion,
            lastEvaluated: validResults[validResults.length - 1]?.timestamp
        };
    },

    // Get document evaluation status
    getDocumentStatus(documentId, relatedCriteria) {
        const evaluations = this.getByDocument(documentId);
        const evaluatedCriteria = evaluations.map(e => e.criterionId);
        const pendingCriteria = relatedCriteria.filter(c => !evaluatedCriteria.includes(c));

        return {
            documentId,
            totalCriteria: relatedCriteria.length,
            evaluatedCount: evaluatedCriteria.length,
            pendingCount: pendingCriteria.length,
            evaluatedCriteria,
            pendingCriteria,
            isComplete: pendingCriteria.length === 0,
            percentage: relatedCriteria.length > 0
                ? Math.round((evaluatedCriteria.length / relatedCriteria.length) * 100)
                : 0
        };
    },

    // Clear all evaluation results
    clear() {
        return storage.set(this.STORAGE_KEY, []);
    }
};

