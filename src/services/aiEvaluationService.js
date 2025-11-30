/**
 * AI Evaluation Service
 * 
 * Uses Gemini 1.5 Pro to evaluate documents against IKK evaluation criteria
 * Based on the Self-Assessment Manual (Önértékelési Kézikönyv) Table 6
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { IKK_CRITERIA, RATING_OPTIONS } from '../data/ikkCriteria';
import { extractTextFromFile, truncateText, extractRelevantSections } from './textExtractionService';
import { getDocumentById } from '../data/documentCategories';

// AI Configuration (based on user decisions)
const AI_CONFIG = {
    model: 'gemini-2.5-pro',
    temperature: 0.2,  // Low temperature for consistent, factual responses
    maxOutputTokens: 8000,  // Detailed evaluation responses
    topP: 0.95,
    topK: 40
};

// Initialize Gemini AI
let genAI = null;

function initializeAI() {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

    if (!apiKey) {
        throw new Error('VITE_GEMINI_API_KEY környezeti változó nincs beállítva');
    }

    if (!genAI) {
        genAI = new GoogleGenerativeAI(apiKey);
    }

    return genAI;
}

/**
 * Get the Gemini model instance
 */
function getModel() {
    const ai = initializeAI();
    return ai.getGenerativeModel({
        model: AI_CONFIG.model,
        generationConfig: {
            temperature: AI_CONFIG.temperature,
            maxOutputTokens: AI_CONFIG.maxOutputTokens,
            topP: AI_CONFIG.topP,
            topK: AI_CONFIG.topK
        }
    });
}

/**
 * Generate MIR description evaluation prompt (8. sz. melléklet 1. pont - 23 szempont)
 * @param {Object} criterion - IKK criterion object
 * @param {string} documentText - Extracted document text
 * @param {Object} documentInfo - Document metadata
 * @returns {string} Generated prompt for MIR description evaluation
 */
function generateMIRDescriptionPrompt(criterion, documentText, documentInfo) {
    // Map criterion ID to relevant MIR evaluation criteria
    const mirCriteriaMap = {
        'T1': [1, 2, 3, 4, 5, 6],
        'T2': [7],
        'T3': [15, 16, 17],
        'É1': [8, 9],
        'É2': [10, 11, 12, 18, 19, 20, 21, 22]
    };

    const relevantCriteria = mirCriteriaMap[criterion.id] || [];

    return `Te egy szakértő külső értékelő vagy, aki a Külső Értékelési Kézikönyv 8. sz. melléklet 1. pontja alapján értékeled az intézményi MIR leírást.

# ÉRTÉKELENDŐ DOKUMENTUM
Dokumentum neve: ${documentInfo.name}
Dokumentum típusa: ${documentInfo.categoryName}
Fájl méret: ${(documentInfo.size / 1024).toFixed(2)} KB

# ÉRTÉKELÉSI SZEMPONT
Kód: ${criterion.id}
Kategória: ${criterion.category}
Cím: ${criterion.title}

# MIR LEÍRÁS ÉRTÉKELÉSI SZEMPONTOK (8. sz. melléklet 1. pont)
A MIR leírást az alábbi szempontok alapján kell értékelned (a ${criterion.id} szemponthoz kapcsolódó szempontok):

${relevantCriteria.length > 0 ? `Releváns szempontok száma: ${relevantCriteria.join(', ')}` : 'Általános MIR leírás értékelés'}

**Főbb értékelési szempontok:**
1. A MIR leírás tartalmazza-e a minőségirányítási rendszerének (azon belül kiemelten a minőségpolitikájának és az intézményi célrendszerének) kialakítását és működtetése szempontjából fontos, releváns szempontokat?
2. A MIR leírás egyértelműen rendelkezik-e a minőségirányítási rendszer személy i és szervezeti hatályáról?
3. A MIR elfogadás, felülvizsgálat, módosítás témakörében az intézmény eleget tesz-e a szabályozás szintjén az Szkr. 47. § (3) bekezdés előírásainak?
4. A minőségpolitika tartalmazza-e a szakképző intézmény küldetését, jövőképét, stratégiai-, minőség-, és fejlesztési céljait és biztosított-e a célok egymásra épülése, a célok hierarchiája, összhangja?
5. Az intézmény minőségpolitikájában (jövőkép, küldetés, célrendszer) megjelennek-e az európai, országos, regionális és helyi szakképzés-politikai célok?
6. A célrendszerben megfogalmazott minőségcélokra jellemzők-e az alábbi szempontok?
7. Az intézményi célrendszerben meghatározott valamennyi cél kielégíti-e a jól megfogalmazott cél kritériumait?
8. A MIR leírás tartalmazza-e a minőségirányítási rendszer működtetésének szervezeti kereteit, intézményi feltételeit?
9. A MIR leírás tartalmazza-e a célokhoz kapcsolt indikátorok célértékeit?
10. Az oktatók teljesítményértékelésének eljárásrendje egyértelműen meghatározza-e a feladatokat, felelősségi köröket, munkamegosztást?
11. A MIR leírás tartalmazza-e az intézményi vezetők teljesítményértékelésének eljárásrendjét?
12. Az intézményi vezetők teljesítményértékelésének eljárásrendje egyértelműen meghatározza-e a feladatokat, felelősségi köröket, munkamegosztást?
13. A MIR leírás tartalmazza-e az intézményi indikátorrendszer valamennyi indikátorának felsorolását (kötelező és saját intézményi indikátorokat egyaránt)?
14. Az indikátorok értelmezési és számítási útmutatója tartalmazza-e a saját intézményi indikátorok számítási módját, értelmezését (célhoz rendelését), adatforrását?
15. A MIR leírás tartalmazza-e a partner kör és azon belül az egyes partnercsoportok meghatározását, azonosítását?
16. A MIR leírásban egyértelműen meghatározott-e a mérendő partnerek köre?
17. A MIR leírás egyértelműen tartalmazza-e a mérendő partnerekkel kapcsolatban az alkalmazott mérési eszköz fajtáját?
18. A MIR leírás tartalmazza-e a vezetői és az oktatói teljesítményértékelés folyamatának szakmai-képzési, támogató és erőforrás folyamatlistáját, az intézményi folyamatmodellt?
19. A MIR leírás tartalmazza-e a folyamatok felülvizsgálatára és módosítására vonatkozó eljárásrendi információkat?
20. A MIR leírás tartalmazza-e az intézményvezető önértékelés folyamatával kapcsolatos eljárásrendi információkat és az intézményi önértékelés folyamatszabályozását (eljárásrendi információkat)?
21. A MIR leírás kitér-e az intézményi önértékelés szervezeti hátterével kapcsolatban a MICS vezetőjének, tagjainak feladataira?
22. A MIR leírás kitér-e az intézményvezetői önértékeléssel kapcsolatban a MICS vezetőjének, tagjainak feladataira?

# ÉRTÉKELÉSI KATEGÓRIÁK
Minden szemponthoz válassz egy kategóriát:
- "Jól megjelenik" (4 pont): Teljeskörűen, részletesen tartalmazza az elvárásokat
- "Megfelelő módon jelenik meg" (3 pont): Megfelel, de kevésbé részletes
- "Fejlesztendő módon jelenik meg" (2 pont): Hiányos, általános (KÖTELEZŐ szakértői indoklás!)
- "Nem jelenik meg" (1 pont): Egyáltalán nem található meg

# DOKUMENTUM TARTALMA
${truncateText(documentText, 100000)}

# FELADATOD
Értékeld a MIR leírást a fenti szempontok alapján. Add meg a választ JSON formátumban:

{
  "criterionId": "${criterion.id}",
  "criterionTitle": "${criterion.title}",
  "overallAssessment": "Jól megjelenik | Megfelelő módon jelenik meg | Fejlesztendő módon jelenik meg | Nem jelenik meg",
  "score": 1-4,
  "strengths": ["Erősség 1", "Erősség 2", ...],
  "weaknesses": ["Fejlesztendő terület 1", "Fejlesztendő terület 2", ...],
  "recommendations": ["Javaslat 1", "Javaslat 2", ...],
  "detailedFindings": "Részletes megállapítások a MIR leírás tartalmáról és minőségéről",
  "questions": ["Tisztázandó kérdés 1", "Tisztázandó kérdés 2", ...]
}`;
}


/**
 * Generate evaluation prompt for a specific criterion
 * @param {Object} criterion - IKK criterion object
 * @param {string} documentText - Extracted document text
 * @param {Object} documentInfo - Document metadata
 * @returns {string} Generated prompt
 */
function generateEvaluationPrompt(criterion, documentText, documentInfo) {
    // Check if this is a MIR description document based on subcategoryId
    const isMIRDescription = documentInfo.subcategoryId === '9.1.1.1';

    console.log('🔍 Document Type Detection:', {
        name: documentInfo.name,
        categoryName: documentInfo.categoryName,
        subcategoryId: documentInfo.subcategoryId,
        isMIRDescription
    });

    if (isMIRDescription) {
        console.log('✅ Using MIR Description Evaluation (23 criteria from Annex 8, Section 1)');
        // Use MIR description evaluation criteria (8. sz. melléklet 1. pont - 23 szempont)
        return generateMIRDescriptionPrompt(criterion, documentText, documentInfo);
    }

    console.log('📋 Using Operational Practice Evaluation (7 question groups from Annex 8, Section 2.2.2)');
    // Default: Use operational practice evaluation (8. sz. melléklet 2.2.2. pont - 7 kérdéscsoport)
    return `Te egy szakértő külső értékelő vagy, aki az Önértékelési Kézikönyv alapján értékeled a szakképző intézmények dokumentumait.

# ÉRTÉKELENDŐ DOKUMENTUM
Dokumentum neve: ${documentInfo.name}
Dokumentum típusa: ${documentInfo.categoryName}
Fájl méret: ${(documentInfo.size / 1024).toFixed(2)} KB

# ÉRTÉKELÉSI SZEMPONT
Kód: ${criterion.id}
Kategória: ${criterion.category}
Cím: ${criterion.title}
Leírás: ${criterion.description}

# ÉRTÉKELÉSI KÉRDÉSEK (8. sz. melléklet 2.2.2. pont - Működési gyakorlat értékelése)
A dokumentumot az alábbi 7 kérdéscsoport alapján kell értékelned:

${criterion.subQuestions.map((q, idx) => `${idx + 1}. ${q.text}`).join('\n')}

# FELADAT: MŰKÖDÉSI GYAKORLAT ÉRTÉKELÉSE
FONTOS: A dokumentum XLSX formátumú, több munkalapot tartalmaz. 
Keresd meg a "${criterion.id}" kódú munkalapot vagy azt a munkalapot, amelynek neve tartalmazza a "${criterion.id}" kódot.
A munkalap fejlécében látható: "MUNKALAP X: [név]" formátumban.

Az adott értékelési szemponthoz (${criterion.id} - ${criterion.title}) tartozó "Működési gyakorlat bemutatása" részt EBBEN A MUNKALAPBAN kell keresned.

Ha nem találod a "${criterion.id}" munkalapot, vagy az üres, akkor a "Nem jelenik meg" vagy "Nem megítélhető" kategóriát válaszd.

# ÉRTÉKELÉSI ÚTMUTATÓ ÉS KATEGÓRIÁK (7. sz. táblázat alapján)
Minden kérdéshez válassz egy kategóriát az alábbiak közül. A választásodat szakértői indoklással kell alátámasztanod.

1. KÉRDÉSHEZ (Értelmezés):
   - "Jól értelmezte" (4 pont): Az intézmény jól értelmezte az elvárásokat.
   - "Megfelelő módon értelmezte" (3 pont): Az intézmény megfelelően értelmezte az elvárásokat.
   - "Fejlesztendő módon értelmezte" (2 pont): Az intézmény hiányosan értelmezte az elvárásokat.
   - "Nem értelmezte jól" (1 pont): Az intézmény egyáltalán nem értelmezte jól az elvárásokat.

2-4. KÉRDÉSEKHEZ (Megjelenés - Standard skála):
   - "Jól megjelenik" (4 pont): Teljeskörűen, részletesen tartalmazza az elvárásokat.
   - "Megfelelő módon jelenik meg" (3 pont): Rendelkezésre áll, de kevésbé részletes.
   - "Fejlesztendő módon jelenik meg" (2 pont): Hiányos, túl általános. (KÖTELEZŐ kérdés!)
   - "Nem jelenik meg" (1 pont): Egyáltalán nem található meg. (KÖTELEZŐ kérdés!)
   - "Nem értékelhető" (0 pont): Ha logikailag nincs értelme (pl. 1. kérdés miatt).
   - "Nem megítélhető" (0 pont): Nincs információ.

5. KÉRDÉSHEZ (Megjelenés - Szűkített skála):
   - "Jól megjelenik" (4 pont): Teljeskörűen alátámasztott.
   - "Fejlesztendő módon jelenik meg" (2 pont): Hiányosan alátámasztott. (KÖTELEZŐ kérdés!)
   - "Nem jelenik meg" (1 pont): Nincs alátámasztva. (KÖTELEZŐ kérdés!)
   - "Nem megítélhető" (0 pont): Nincs információ.
   (FIGYELEM: Ennél a kérdésnél NINCS "Megfelelő módon jelenik meg" kategória!)

7. KÉRDÉSHEZ (Intézményvezető értékelése):
   - "Jól megjelenik" (4 pont): Az intézményvezető jól megfelel az elvárásoknak.
   - "Megfelelő módon jelenik meg" (3 pont): Az intézményvezető megfelel az elvárásoknak.
   - "Fejlesztendő módon jelenik meg" (2 pont): Az intézményvezető hiányosan felel meg.
   - "Nem jelenik meg" (1 pont): Az intézményvezető egyáltalán nem felel meg.
   - "Nem megítélhető" (0 pont): Nincs információ.
   (FIGYELEM: Ennél a kérdésnél NINCS "Nem értékelhető" kategória!)

# DOKUMENTUM TARTALMA
${truncateText(documentText, 100000)}

# FELADATOD
Értékeld a dokumentumot a fenti szempontok és a 7. sz. táblázat logikája alapján. Add meg a választ JSON formátumban:

{
  "criterionId": "${criterion.id}",
  "criterionTitle": "${criterion.title}",
  "ratings": {
    "q1": "Kategória szövege",
    "q2": "Kategória szövege",
    "q3": "Kategória szövege",
    "q4": "Kategória szövege",
    "q5": "Kategória szövege",
    "q6": "Szöveges összefoglaló",
    "q7": "Kategória szövege"
  },
  "detailedAssessment": {
    "q1": {
      "category": "Kategória szövege",
      "justification": "Szakértői indoklás...",
      "question": "Generált kérdés (ha kategória < 'Megfelelő', egyébként null)"
    },
    "q2": { ... },
    "q3": { ... },
    "q4": { ... },
    "q5": { ... },
    "q6": { "justification": "Összegző megállapítások..." },
    "q7": { ... }
  },
  "overallScore": <0-100>,
  "strengths": [
    "Erősség 1 - konkrét hivatkozással",
    "Erősség 2 - konkrét hivatkozással"
  ],
  "areasForImprovement": [
    "Fejlesztendő terület 1",
    "Fejlesztendő terület 2"
  ],
  "summary": "Rövid összefoglaló (2-3 mondat)",
  "confidence": <0.0-1.0>
}

FONTOS:
- A "ratings" és "detailedAssessment" mezőkben a PONTOS kategória szövegét add meg (pl. "Jól megjelenik").
- A "detailedAssessment" minden kérdéshez (q1-q7) tartalmazzon értékelést.
- Ha a pontszám 1 vagy 2, KÖTELEZŐ kérdést generálni a "question" mezőbe.
- Ha a pontszám 3 vagy 4, a "question" mező lehet null, kivéve ha pontosítás szükséges.
- Magyar nyelven válaszolj.`;
}

/**
 * Parse AI response to extract JSON
 * @param {string} responseText - Raw AI response
 * @returns {Object} Parsed evaluation result
 */
function parseAIResponse(responseText) {
    try {
        console.log('Raw AI Response:', responseText); // DEBUG LOG
        // Try to find JSON in the response
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            throw new Error('Nem található JSON a válaszban');
        }

        const parsed = JSON.parse(jsonMatch[0]);

        // Validate required fields
        const required = ['criterionId', 'ratings', 'detailedAssessment', 'overallScore', 'strengths', 'areasForImprovement'];
        for (const field of required) {
            if (!(field in parsed)) {
                throw new Error(`Hiányzó mező: ${field}`);
            }
        }

        // Map categories to scores in detailedAssessment
        if (parsed.detailedAssessment) {
            for (const key in parsed.detailedAssessment) {
                const item = parsed.detailedAssessment[key];
                if (item.category) {
                    const option = RATING_OPTIONS.find(o => o.value === item.category);
                    if (option) {
                        item.score = option.score;
                    } else {
                        item.score = 0; // Fallback
                    }
                }
            }
        }

        return parsed;
    } catch (error) {
        console.error('AI response parsing error:', error);
        console.error('Response text:', responseText);
        throw new Error(`AI válasz feldolgozási hiba: ${error.message}`);
    }
}

/**
 * Evaluate a document against a specific criterion
 * @param {Object} document - Document object with file data
 * @param {string} criterionId - IKK criterion ID (e.g., 'T1', 'M3')
 * @param {Function} onProgress - Progress callback
 * @returns {Promise<Object>} Evaluation result
 */
export async function evaluateDocument(document, criterionId, onProgress = null) {
    try {
        // Find criterion
        const criterion = IKK_CRITERIA.find(c => c.id === criterionId);
        if (!criterion) {
            throw new Error(`Értékelési szempont nem található: ${criterionId}`);
        }

        // Get document metadata
        const documentInfo = getDocumentById(document.subcategoryId);

        // Report progress
        if (onProgress) {
            onProgress({ stage: 'extracting', message: 'Szöveg kinyerése...' });
        }

        // Extract text from document
        const file = await fetch(document.data).then(r => r.blob());
        const blob = new File([file], document.name, { type: document.type });
        const extraction = await extractTextFromFile(blob);

        if (onProgress) {
            onProgress({
                stage: 'extracted',
                message: `Szöveg kinyerve: ${extraction.wordCount} szó`,
                wordCount: extraction.wordCount
            });
        }

        // Generate prompt
        if (onProgress) {
            onProgress({ stage: 'generating', message: 'AI értékelés generálása...' });
        }

        const prompt = generateEvaluationPrompt(criterion, extraction.text, {
            name: document.name,
            categoryName: documentInfo?.categoryName || 'Ismeretlen',
            subcategoryId: document.subcategoryId,  // Add subcategoryId for MIR detection
            size: document.size
        });

        // Call Gemini API
        const model = getModel();
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const responseText = response.text();

        if (onProgress) {
            onProgress({ stage: 'parsing', message: 'Eredmények feldolgozása...' });
        }

        // Parse response
        const evaluation = parseAIResponse(responseText);

        // Add metadata
        const finalResult = {
            ...evaluation,
            criterionId: criterionId, // Ensure correct ID from request
            documentId: document.id,
            documentName: document.name,
            documentCategory: document.subcategoryId,
            extractedWordCount: extraction.wordCount,
            extractedPageCount: extraction.pageCount,
            evaluatedAt: new Date().toISOString(),
            model: AI_CONFIG.model,
            rawResponse: responseText
        };

        if (onProgress) {
            onProgress({
                stage: 'complete',
                message: 'Értékelés kész!',
                result: finalResult
            });
        }

        return finalResult;

    } catch (error) {
        console.error('Document evaluation error:', error);

        if (onProgress) {
            onProgress({
                stage: 'error',
                message: error.message,
                error
            });
        }

        throw error;
    }
}

/**
 * Evaluate a document against multiple criteria
 * @param {Object} document - Document object
 * @param {string[]} criteriaIds - Array of criterion IDs
 * @param {Function} onProgress - Progress callback
 * @returns {Promise<Object[]>} Array of evaluation results
 */
export async function evaluateDocumentMultipleCriteria(document, criteriaIds, onProgress = null) {
    const results = [];
    const total = criteriaIds.length;

    for (let i = 0; i < criteriaIds.length; i++) {
        const criterionId = criteriaIds[i];

        if (onProgress) {
            onProgress({
                stage: 'evaluating',
                message: `Értékelés ${i + 1}/${total}: ${criterionId}`,
                current: i + 1,
                total
            });
        }

        try {
            const result = await evaluateDocument(document, criterionId, (progress) => {
                if (onProgress) {
                    onProgress({
                        ...progress,
                        criterionId,
                        current: i + 1,
                        total
                    });
                }
            });

            results.push(result);

            // Small delay between requests to avoid rate limiting
            if (i < criteriaIds.length - 1) {
                await new Promise(resolve => setTimeout(resolve, 1000));
            }

        } catch (error) {
            console.error(`Error evaluating ${criterionId}:`, error);
            results.push({
                criterionId,
                error: error.message,
                documentId: document.id,
                evaluatedAt: new Date().toISOString()
            });
        }
    }

    return results;
}

/**
 * Get evaluation summary statistics
 * @param {Object[]} evaluations - Array of evaluation results
 * @returns {Object} Summary statistics
 */
export function getEvaluationSummary(evaluations) {
    const validEvaluations = evaluations.filter(e => !e.error && e.overallScore !== undefined);

    if (validEvaluations.length === 0) {
        return {
            count: 0,
            averageScore: 0,
            totalStrengths: 0,
            totalImprovements: 0,
            averageConfidence: 0
        };
    }

    const totalScore = validEvaluations.reduce((sum, e) => sum + e.overallScore, 0);
    const totalStrengths = validEvaluations.reduce((sum, e) => sum + (e.strengths?.length || 0), 0);
    const totalImprovements = validEvaluations.reduce((sum, e) => sum + (e.areasForImprovement?.length || 0), 0);
    const totalConfidence = validEvaluations.reduce((sum, e) => sum + (e.confidence || 0), 0);

    return {
        count: validEvaluations.length,
        averageScore: Math.round(totalScore / validEvaluations.length),
        totalStrengths,
        totalImprovements,
        averageConfidence: (totalConfidence / validEvaluations.length).toFixed(2),
        byCategory: groupByCategory(validEvaluations)
    };
}

/**
 * Group evaluations by category
 * @param {Object[]} evaluations - Array of evaluation results
 * @returns {Object} Grouped evaluations
 */
function groupByCategory(evaluations) {
    const grouped = {};

    evaluations.forEach(evaluation => {
        const criterion = IKK_CRITERIA.find(c => c.id === evaluation.criterionId);
        if (!criterion) return;

        const category = criterion.category;
        if (!grouped[category]) {
            grouped[category] = {
                count: 0,
                totalScore: 0,
                evaluations: []
            };
        }

        grouped[category].count++;
        grouped[category].totalScore += evaluation.overallScore;
        grouped[category].evaluations.push(evaluation);
    });

    // Calculate averages
    Object.keys(grouped).forEach(category => {
        grouped[category].averageScore = Math.round(
            grouped[category].totalScore / grouped[category].count
        );
    });

    return grouped;
}

/**
 * Check if AI service is configured
 * @returns {boolean} True if API key is set
 */
export function isAIConfigured() {
    return !!import.meta.env.VITE_GEMINI_API_KEY;
}

/**
 * Test AI connection
 * @returns {Promise<boolean>} True if connection successful
 */
export async function testAIConnection() {
    try {
        const model = getModel();
        const result = await model.generateContent('Teszt: válaszolj "OK"-val');
        const response = await result.response;
        const text = response.text();
        return text.includes('OK');
    } catch (error) {
        console.error('AI connection test failed:', error);
        return false;
    }
}

/**
 * Evaluate MIR description document using all 23 criteria from Annex 8, Section 1
 * @param {Object} document - Document object with file data
 * @param {Function} onProgress - Progress callback
 * @returns {Promise<Object>} Complete MIR evaluation result
 */
export async function evaluateMIRDescription(document, onProgress = null) {
    try {
        // Get document metadata
        const documentInfo = getDocumentById(document.subcategoryId);

        // Verify this is a MIR description
        if (document.subcategoryId !== '9.1.1.1') {
            throw new Error('Ez a funkció csak MIR leírás dokumentumokhoz használható');
        }

        // Report progress
        if (onProgress) {
            onProgress({ stage: 'extracting', message: 'Szöveg kinyerése...' });
        }

        // Extract text from document
        const file = await fetch(document.data).then(r => r.blob());
        const blob = new File([file], document.name, { type: document.type });
        const extraction = await extractTextFromFile(blob);

        if (onProgress) {
            onProgress({
                stage: 'extracted',
                message: `Szöveg kinyerve: ${extraction.wordCount} szó`,
                wordCount: extraction.wordCount
            });
        }

        // Generate comprehensive MIR evaluation prompt
        if (onProgress) {
            onProgress({ stage: 'generating', message: 'MIR értékelés generálása (23 szempont)...' });
        }

        const prompt = `Te egy szakértő külső értékelő vagy, aki a Külső Értékelési Kézikönyv 8. sz. melléklet 1. pontja alapján értékeled az intézményi MIR leírást.

# ÉRTÉKELENDŐ DOKUMENTUM
Dokumentum neve: ${document.name}
Dokumentum típusa: ${documentInfo?.name || 'MIR leírás'}
Fájl méret: ${(document.size / 1024).toFixed(2)} KB

# FELADAT: TELJES MIR LEÍRÁS ÉRTÉKELÉSE

Értékeld a MIR leírást az alábbi **23 szempont** alapján (8. sz. melléklet 1. pont):

## 1-6. SZEMPONT: Minőségpolitika és célrendszer
1. A MIR leírás tartalmazza-e a minőségirányítási rendszerének (azon belül kiemelten a minőségpolitikájának és az intézményi célrendszerének) kialakítását és működtetése szempontjából fontos, releváns szempontokat?
2. A MIR leírás egyértelműen rendelkezik-e a minőségirányítási rendszer személyi és szervezeti hatályáról?
3. A MIR elfogadás, felülvizsgálat, módosítás témakörében az intézmény eleget tesz-e a szabályozás szintjén az Szkr. 47. § (3) bekezdés előírásainak?
4. A minőségpolitika tartalmazza-e a szakképző intézmény küldetését, jövőképét, stratégiai-, minőség-, és fejlesztési céljait és biztosított-e a célok egymásra épülése, a célok hierarchiája, összhangja?
5. Az intézmény minőségpolitikájában (jövőkép, küldetés, célrendszer) megjelennek-e az európai, országos, regionális és helyi szakképzés-politikai célok?
6. A célrendszerben megfogalmazott minőségcélokra jellemzők-e az alábbi szempontok?

## 7. SZEMPONT: Célok megfogalmazása
7. Az intézményi célrendszerben meghatározott valamennyi cél kielégíti-e a jól megfogalmazott cél kritériumait (SMART)?

## 8-9. SZEMPONT: Szervezeti keretek és indikátorok
8. A MIR leírás tartalmazza-e a minőségirányítási rendszer működtetésének szervezeti kereteit, intézményi feltételeit?
9. A MIR leírás tartalmazza-e a célokhoz kapcsolt indikátorok célértékeit?

## 10-14. SZEMPONT: Teljesítményértékelés és indikátorrendszer
10. Az oktatók teljesítményértékelésének eljárásrendje egyértelműen meghatározza-e a feladatokat, felelősségi köröket, munkamegosztást?
11. A MIR leírás tartalmazza-e az intézményi vezetők teljesítményértékelésének eljárásrendjét?
12. Az intézményi vezetők teljesítményértékelésének eljárásrendje egyértelműen meghatározza-e a feladatokat, felelősségi köröket, munkamegosztást?
13. A MIR leírás tartalmazza-e az intézményi indikátorrendszer valamennyi indikátorának felsorolását (kötelező és saját intézményi indikátorokat egyaránt)?
14. Az indikátorok értelmezési és számítási útmutatója tartalmazza-e a saját intézményi indikátorok számítási módját, értelmezését (célhoz rendelését), adatforrását?

## 15-17. SZEMPONT: Partnerkör meghatározása
15. A MIR leírás tartalmazza-e a partner kör és azon belül az egyes partnercsoportok meghatározását, azonosítását?
16. A MIR leírásban egyértelműen meghatározott-e a mérendő partnerek köre?
17. A MIR leírás egyértelműen tartalmazza-e a mérendő partnerekkel kapcsolatban az alkalmazott mérési eszköz fajtáját?

## 18-22. SZEMPONT: Folyamatmodell és MICS feladatok
18. A MIR leírás tartalmazza-e a vezetői és az oktatói teljesítményértékelés folyamatának szakmai-képzési, támogató és erőforrás folyamatlistáját, az intézményi folyamatmodellt?
19. A MIR leírás tartalmazza-e a folyamatok felülvizsgálatára és módosítására vonatkozó eljárásrendi információkat?
20. A MIR leírás tartalmazza-e az intézményvezető önértékelés folyamatával kapcsolatos eljárásrendi információkat és az intézményi önértékelés folyamatszabályozását (eljárásrendi információkat)?
21. A MIR leírás kitér-e az intézményi önértékelés szervezeti hátterével kapcsolatban a MICS vezetőjének, tagjainak feladataira?
22. A MIR leírás kitér-e az intézményvezetői önértékeléssel kapcsolatban a MICS vezetőjének, tagjainak feladataira?

# ÉRTÉKELÉSI KATEGÓRIÁK
Minden szemponthoz válassz egy kategóriát:
- "Jól megjelenik" (4 pont)
- "Megfelelő módon jelenik meg" (3 pont)
- "Fejlesztendő módon jelenik meg" (2 pont)
- "Nem jelenik meg" (1 pont)

# DOKUMENTUM TARTALMA
${truncateText(extraction.text, 100000)}

# VÁLASZ FORMÁTUM
Add meg a választ JSON formátumban:

{
  "documentName": "${document.name}",
  "evaluationType": "MIR Description - 23 Criteria",
  "criteria": [
    {
      "id": 1,
      "question": "A MIR leírás tartalmazza-e...",
      "assessment": "Jól megjelenik | Megfelelő módon jelenik meg | Fejlesztendő módon jelenik meg | Nem jelenik meg",
      "score": 1-4,
      "justification": "Szakértői indoklás...",
      "evidence": "Konkrét hivatkozás a dokumentumból"
    }
  ],
  "overallScore": <0-100>,
  "strengths": ["Erősség 1", "Erősség 2"],
  "weaknesses": ["Fejlesztendő terület 1", "Fejlesztendő terület 2"],
  "recommendations": ["Javaslat 1", "Javaslat 2"],
  "summary": "Átfogó összefoglaló a MIR leírás minőségéről (3-5 mondat)",
  "confidence": <0.0-1.0>
}

FONTOS:
- Minden szempontot értékelj külön-külön
- Add meg a pontos kategóriát és indoklást
- Hivatkozz konkrét részekre a dokumentumból
- Magyar nyelven válaszolj`;

        // Call Gemini API
        const model = getModel();
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const responseText = response.text();

        if (onProgress) {
            onProgress({ stage: 'parsing', message: 'Eredmények feldolgozása...' });
        }

        // Parse response
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            throw new Error('Nem található JSON a válaszban');
        }

        const evaluation = JSON.parse(jsonMatch[0]);

        // Add metadata
        const finalResult = {
            ...evaluation,
            documentId: document.id,
            documentName: document.name,
            documentCategory: document.subcategoryId,
            extractedWordCount: extraction.wordCount,
            extractedPageCount: extraction.pageCount,
            evaluatedAt: new Date().toISOString(),
            model: AI_CONFIG.model,
            rawResponse: responseText
        };

        if (onProgress) {
            onProgress({
                stage: 'complete',
                message: 'MIR értékelés kész!',
                result: finalResult
            });
        }

        return finalResult;

    } catch (error) {
        console.error('MIR evaluation error:', error);

        if (onProgress) {
            onProgress({
                stage: 'error',
                message: error.message,
                error
            });
        }

        throw error;
    }
}
