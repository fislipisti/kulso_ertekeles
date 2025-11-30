// Külső Értékelési Kézikönyv 9.1.1-9.1.4 alapján
// Dokumentumkategóriák és alkategóriák definíciója

export const FILE_SIZE_LIMITS = {
    OPTIMAL: 5 * 1024 * 1024, // 5 MB - optimális AI elemzéshez
    WARNING: 10 * 1024 * 1024, // 10 MB - figyelmeztetés
    MAX: 15 * 1024 * 1024 // 15 MB - maximum
};

export const DOCUMENT_CATEGORIES = [
    {
        id: '9.1.1',
        name: '9.1.1 - Intézményi Minőségügyi Dokumentumok',
        icon: '📋',
        description: 'Az intézményi külső értékelés keretében az előzetes dokumentumelemzés során vizsgálandó minőségügyi dokumentumok',
        subcategories: [
            {
                id: '9.1.1.1',
                name: 'Szakképző intézményi MIR leírás',
                required: true,
                description: 'Az önértékelési ciklus utolsó hatályos dokumentuma',
                acceptedFormats: ['.pdf', '.docx'],
                maxVersions: 2,
                relatedCriteria: ['T1', 'T2', 'T4', 'É1', 'É2', 'F1', 'F2'],
                aiEvaluationEnabled: true,
                evaluationPriority: 'high'
            },
            {
                id: '9.1.1.2',
                name: 'Működési gyakorlat leírások',
                required: true,
                description: 'Az erősségek és a fejlesztendő területek önértékelési szempontonként történő értékelése',
                acceptedFormats: ['.pdf', '.docx', '.xlsx'],
                maxVersions: 2,
                relatedCriteria: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'É1', 'É2', 'É3', 'É4', 'F1', 'F2', 'F3'],
                aiEvaluationEnabled: true,
                evaluationPriority: 'high'
            },
            {
                id: '9.1.1.3',
                name: 'Erősségek és fejlesztendő területek összesített listája',
                required: true,
                description: 'Intézményi szintű összesített lista',
                acceptedFormats: ['.pdf', '.docx', '.xlsx'],
                maxVersions: 2,
                relatedCriteria: ['É1', 'É2', 'F1', 'F2'],
                aiEvaluationEnabled: true,
                evaluationPriority: 'high'
            },
            {
                id: '9.1.1.4',
                name: 'Fejlesztendő területek rangsorolt listája',
                required: true,
                description: 'Priorizált fejlesztési területek',
                acceptedFormats: ['.pdf', '.docx', '.xlsx'],
                maxVersions: 2,
                relatedCriteria: ['F1', 'F2'],
                aiEvaluationEnabled: true,
                evaluationPriority: 'medium'
            },
            {
                id: '9.1.1.5',
                name: 'Oktatói testületi döntés dokumentuma',
                required: true,
                description: 'A kiválasztott fejlesztendő területekről az oktatói testület döntését tartalmazó dokumentum',
                acceptedFormats: ['.pdf', '.docx'],
                maxVersions: 2,
                relatedCriteria: ['T5', 'F1'],
                aiEvaluationEnabled: true,
                evaluationPriority: 'medium'
            },
            {
                id: '9.1.1.6',
                name: 'Intézményi cselekvési tervek',
                required: true,
                description: 'Intézményi önértékelés eredménye alapján készített – a fenntartói (szakképzési centrum) jóváhagyást dokumentáltan tartalmazó – cselekvési tervek',
                acceptedFormats: ['.pdf', '.docx'],
                maxVersions: 2,
                relatedCriteria: ['F1', 'F2', 'F3'],
                aiEvaluationEnabled: true,
                evaluationPriority: 'high'
            }
        ]
    },
    {
        id: '9.1.2',
        name: '9.1.2 - Intézményi Koherenciaelemzési Dokumentumok',
        icon: '🔍',
        description: 'Intézményi külső értékelés keretében az előzetes dokumentumelemzés során a koherenciaelemzésnél vizsgálandó dokumentumok',
        subcategories: [
            {
                id: '9.1.2.1',
                name: 'Szakmai program',
                required: true,
                description: 'Az önértékelési ciklus utolsó hatályos dokumentuma',
                acceptedFormats: ['.pdf', '.docx'],
                maxVersions: 2,
                relatedCriteria: ['T1', 'T2', 'T3', 'M1', 'M3', 'M5', 'M6'],
                aiEvaluationEnabled: true,
                evaluationPriority: 'high'
            },
            {
                id: '9.1.2.2',
                name: 'Szervezeti és Működési Szabályzat (SZMSZ)',
                required: true,
                description: 'Az önértékelési ciklus utolsó hatályos dokumentuma',
                acceptedFormats: ['.pdf', '.docx'],
                maxVersions: 2,
                relatedCriteria: ['T4', 'T5', 'T6', 'T7', 'M1'],
                aiEvaluationEnabled: true,
                evaluationPriority: 'high'
            },
            {
                id: '9.1.2.3',
                name: 'Intézményi tanévi munkatervek',
                required: true,
                description: 'Az önértékelési ciklus tanéveire vonatkozóan',
                acceptedFormats: ['.pdf', '.docx'],
                maxVersions: 2,
                relatedCriteria: ['T1', 'T2', 'M1'],
                aiEvaluationEnabled: true,
                evaluationPriority: 'medium'
            },
            {
                id: '9.1.2.4',
                name: 'Továbbképzési program',
                required: true,
                description: 'Az önértékelési ciklus utolsó hatályos dokumentuma',
                acceptedFormats: ['.pdf', '.docx'],
                maxVersions: 2,
                relatedCriteria: ['M4'],
                aiEvaluationEnabled: true,
                evaluationPriority: 'high'
            },
            {
                id: '9.1.2.5',
                name: 'Beiskolázási tervek',
                required: true,
                description: 'A Továbbképzési programhoz kapcsolódó, az önértékelési ciklus tanéveire vonatkozóan',
                acceptedFormats: ['.pdf', '.docx', '.xlsx'],
                maxVersions: 2,
                relatedCriteria: ['M4'],
                aiEvaluationEnabled: true,
                evaluationPriority: 'medium'
            },
            {
                id: '9.1.2.6',
                name: 'Összesített indikátortáblák',
                required: true,
                description: 'A MIR leírás indikátorlistájára vonatkozó évenkénti összesített adatok',
                acceptedFormats: ['.pdf', '.xlsx', '.docx'],
                maxVersions: 2,
                relatedCriteria: ['T2', 'É1', 'É2'],
                aiEvaluationEnabled: true,
                evaluationPriority: 'high'
            },
            {
                id: '9.1.2.7',
                name: 'Összesített partneri mérések adatai',
                required: true,
                description: 'Az adott önértékelési ciklusra vonatkozó partneri mérések',
                acceptedFormats: ['.pdf', '.xlsx', '.docx'],
                maxVersions: 2,
                relatedCriteria: ['T3', 'T6', 'É2'],
                aiEvaluationEnabled: true,
                evaluationPriority: 'high'
            },
            {
                id: '9.1.2.8',
                name: 'Oktatói teljesítményértékelés összesített eredménye',
                required: true,
                description: 'Az adott önértékelési ciklusban, vagy a legutolsó teljesítményértékelés során (10 értékelési területre vonatkozóan)',
                acceptedFormats: ['.pdf', '.xlsx', '.docx'],
                maxVersions: 2,
                relatedCriteria: ['M3', 'M4', 'É2'],
                aiEvaluationEnabled: true,
                evaluationPriority: 'high'
            },
            {
                id: '9.1.2.9',
                name: 'Cselekvési tervek száma dokumentum',
                required: true,
                description: 'Oktatói teljesítményértékeléshez kapcsolódóan az értékelési területenként készített cselekvési tervek számáról szóló dokumentum',
                acceptedFormats: ['.pdf', '.docx', '.xlsx'],
                maxVersions: 2,
                relatedCriteria: ['M4', 'F1'],
                aiEvaluationEnabled: true,
                evaluationPriority: 'medium'
            }
        ]
    },
    {
        id: '9.1.3',
        name: '9.1.3 - Intézményvezetői Minőségügyi Dokumentumok',
        icon: '👤',
        description: 'Intézményvezetői külső értékelés keretében az előzetes dokumentumelemzés során vizsgálandó minőségügyi dokumentumok',
        subcategories: [
            {
                id: '9.1.3.1',
                name: 'Intézményvezetői erősségek és fejlesztendő területek összesített listája',
                required: true,
                description: 'Az intézményve zetői önértékelés eredményeinek összesített listája',
                acceptedFormats: ['.pdf', '.docx', '.xlsx'],
                maxVersions: 2,
                relatedCriteria: ['É1', 'F1'],
                aiEvaluationEnabled: true,
                evaluationPriority: 'medium'
            },
            {
                id: '9.1.3.2',
                name: 'Intézményvezetői fejlesztendő területek rangsorolt listája',
                required: true,
                description: 'Az intézményvezetői önértékelés fejlesztendő területeinek rangsorolt listája',
                acceptedFormats: ['.pdf', '.docx', '.xlsx'],
                maxVersions: 2,
                relatedCriteria: ['F1', 'F2'],
                aiEvaluationEnabled: true,
                evaluationPriority: 'medium'
            },
            {
                id: '9.1.3.3',
                name: 'Intézményvezetői cselekvési tervek',
                required: true,
                description: 'Intézményvezetői önértékelés alapján készített – a fenntartói (szakképzési centrum) jóváhagyást dokumentáltan tartalmazó – cselekvési terv(ek)',
                acceptedFormats: ['.pdf', '.docx'],
                maxVersions: 2,
                relatedCriteria: ['F1', 'F2', 'F3'],
                aiEvaluationEnabled: true,
                evaluationPriority: 'medium'
            }
        ]
    },
    {
        id: '9.1.4',
        name: '9.1.4 - Intézményvezetői Koherenciaelemzési Dokumentumok',
        icon: '📄',
        description: 'Intézményvezetői külső értékelés keretében az előzetes dokumentumelemzés során a koherenciaelemzésnél vizsgálandó dokumentum',
        subcategories: [
            {
                id: '9.1.4.1',
                name: 'Igazgatói Vezetési program',
                required: false,
                description: 'Az adott önértékelési ciklusban, vagy az azt megelőzően elkészített legutolsó igazgatói Vezetési program',
                acceptedFormats: ['.pdf', '.docx'],
                maxVersions: 2,
                relatedCriteria: ['T1', 'T2', 'F2'],
                aiEvaluationEnabled: true,
                evaluationPriority: 'low'
            },
            {
                id: '9.1.4.2',
                name: 'Nyilatkozat Vezetési program hiányáról',
                required: false,
                description: 'Amennyiben az igazgatói munkakör betöltéséhez nem kellett Vezetési programot készíteni, az erről szóló nyilatkozat',
                acceptedFormats: ['.pdf', '.docx'],
                maxVersions: 1,
                relatedCriteria: [],
                aiEvaluationEnabled: false,
                evaluationPriority: 'low'
            }
        ]
    }
];

// Helper funkciók

export const getAllSubcategories = () => {
    return DOCUMENT_CATEGORIES.flatMap(cat =>
        cat.subcategories.map(sub => ({
            ...sub,
            categoryId: cat.id,
            categoryName: cat.name,
            categoryIcon: cat.icon
        }))
    );
};

export const getRequiredDocuments = () => {
    return getAllSubcategories().filter(doc => doc.required);
};

export const getDocumentById = (id) => {
    for (const category of DOCUMENT_CATEGORIES) {
        const doc = category.subcategories.find(sub => sub.id === id);
        if (doc) {
            return {
                ...doc,
                categoryId: category.id,
                categoryName: category.name,
                categoryIcon: category.icon
            };
        }
    }
    return null;
};

export const getCategoryById = (id) => {
    return DOCUMENT_CATEGORIES.find(cat => cat.id === id);
};

export const getFileSizeStatus = (bytes) => {
    if (bytes < FILE_SIZE_LIMITS.OPTIMAL) {
        return { status: 'optimal', color: 'success', message: 'Optimális méret AI elemzéshez' };
    } else if (bytes < FILE_SIZE_LIMITS.WARNING) {
        return { status: 'warning', color: 'warning', message: 'Nagy méret, de feldolgozható' };
    } else if (bytes < FILE_SIZE_LIMITS.MAX) {
        return { status: 'danger', color: 'danger', message: 'Túl nagy, tömörítés ajánlott' };
    } else {
        return { status: 'error', color: 'error', message: 'Túl nagy, feltöltés nem lehetséges' };
    }
};

export const isFileAccepted = (fileName, subcategoryId) => {
    const doc = getDocumentById(subcategoryId);
    if (!doc) return false;

    const extension = '.' + fileName.split('.').pop().toLowerCase();
    return doc.acceptedFormats.includes(extension);
};

export const getDocumentCompletionStats = (uploadedDocuments) => {
    const required = getRequiredDocuments();
    const uploaded = required.filter(doc =>
        uploadedDocuments.some(uploaded => uploaded.subcategoryId === doc.id)
    );

    return {
        total: required.length,
        completed: uploaded.length,
        percentage: Math.round((uploaded.length / required.length) * 100)
    };
};
