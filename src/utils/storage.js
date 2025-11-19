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

    save(document) {
        const documents = this.getAll();
        documents.push(document);
        return storage.set(STORAGE_KEYS.DOCUMENTS, documents);
    },

    delete(id) {
        const documents = this.getAll();
        const filtered = documents.filter(d => d.id !== id);
        return storage.set(STORAGE_KEYS.DOCUMENTS, filtered);
    }
};
