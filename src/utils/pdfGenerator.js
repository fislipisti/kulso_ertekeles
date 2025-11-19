import jsPDF from 'jspdf';
import { format } from 'date-fns';
import { hu } from 'date-fns/locale';
import { evaluationCriteria, getOverallScore, getCategoryScores, getCriterionScore } from '../data/evaluationCriteria';

export const generatePDFReport = (evaluation) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let yPosition = 20;

    // Helper function to add new page if needed
    const checkPageBreak = (requiredSpace = 20) => {
        if (yPosition + requiredSpace > pageHeight - 20) {
            doc.addPage();
            yPosition = 20;
            return true;
        }
        return false;
    };

    // Helper to add text with word wrap
    const addWrappedText = (text, x, y, maxWidth, fontSize = 10, fontStyle = 'normal') => {
        doc.setFontSize(fontSize);
        doc.setFont(undefined, fontStyle);
        const splitText = doc.splitTextToSize(text || '', maxWidth);
        doc.text(splitText, x, y);
        return splitText.length * (fontSize * 0.5); // Approximate height
    };

    // Title
    doc.setFontSize(18);
    doc.setFont(undefined, 'bold');
    doc.text('Külső Értékelési Összegző Jelentés', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 15;

    // Basic Info
    doc.setFontSize(12);
    doc.setFont(undefined, 'normal');
    doc.text(`Szervezet: ${evaluation.organizationName || 'N/A'}`, 20, yPosition);
    yPosition += 7;
    doc.text(`Értékelés dátuma: ${format(new Date(evaluation.date), 'yyyy. MMMM dd.', { locale: hu })}`, 20, yPosition);
    yPosition += 7;
    doc.text(`Értékelő: ${evaluation.evaluatorName || 'N/A'}`, 20, yPosition);
    yPosition += 15;

    // Overall Score
    const overallScore = getOverallScore(evaluation.responses || {});
    const categoryScores = getCategoryScores(evaluation.responses || {});

    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Összesített Eredmény', 20, yPosition);
    yPosition += 10;

    doc.setFontSize(12);
    doc.setFont(undefined, 'normal');
    doc.text(`Összpontszám: ${overallScore.current} / ${overallScore.possible} (${overallScore.percentage}%)`, 25, yPosition);
    yPosition += 10;

    // Category Summary
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Eredmények értékelési területenként:', 20, yPosition);
    yPosition += 8;

    Object.entries(categoryScores).forEach(([category, score]) => {
        doc.setFont(undefined, 'normal');
        doc.text(`${category}: ${score.current} / ${score.possible} (${score.percentage}%)`, 25, yPosition);
        yPosition += 7;
    });
    yPosition += 10;

    // Detailed Evaluation
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Részletes Értékelés', 20, yPosition);
    yPosition += 10;

    evaluationCriteria.categories.forEach(categoryName => {
        checkPageBreak(30);

        // Category Header
        doc.setFillColor(240, 240, 240);
        doc.rect(20, yPosition - 5, pageWidth - 40, 10, 'F');
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text(categoryName, 25, yPosition + 2);
        yPosition += 15;

        const categoryCriteria = evaluationCriteria.criteria.filter(c => c.category === categoryName);

        categoryCriteria.forEach(criterion => {
            checkPageBreak(40);
            const { current, possible, percentage } = getCriterionScore(criterion.id, evaluation.responses || {});

            // Criterion Title
            doc.setFontSize(11);
            doc.setFont(undefined, 'bold');
            doc.text(`${criterion.id} - ${criterion.title}`, 20, yPosition);
            doc.setFont(undefined, 'normal');
            doc.text(`${current}/${possible} pont (${percentage}%)`, pageWidth - 50, yPosition);
            yPosition += 7;

            // Sub-questions
            criterion.subQuestions.forEach(q => {
                checkPageBreak(20);
                const responseKey = `${criterion.id}-${q.id}`;
                const response = evaluation.responses?.[responseKey];

                // Question text
                yPosition += addWrappedText(`${q.id}. ${q.text}`, 25, yPosition, pageWidth - 50, 10, 'italic') + 2;

                // Response value
                if (q.type === 'rating' || q.type === 'rating_with_text') {
                    const val = response?.value;
                    const valText = val ? `${val} pont` : 'Nincs értékelve';
                    doc.setFont(undefined, 'bold');
                    doc.text(`Értékelés: ${valText}`, 30, yPosition);
                    yPosition += 5;
                }

                // Response text
                if ((q.type === 'text' || q.type === 'rating_with_text') && response?.text) {
                    yPosition += addWrappedText(`Megjegyzés: ${response.text}`, 30, yPosition, pageWidth - 60, 10, 'normal') + 3;
                }

                yPosition += 3;
            });

            yPosition += 5;
        });
    });

    // General Notes
    if (evaluation.generalNotes) {
        checkPageBreak(40);
        doc.setFontSize(14);
        doc.setFont(undefined, 'bold');
        doc.text('Általános Megjegyzések', 20, yPosition);
        yPosition += 10;

        addWrappedText(evaluation.generalNotes, 20, yPosition, pageWidth - 40, 11);
    }

    // Save
    const fileName = `ertekeles_${evaluation.organizationName?.replace(/\s+/g, '_') || 'jelentes'}_${format(new Date(), 'yyyyMMdd')}.pdf`;
    doc.save(fileName);
};
