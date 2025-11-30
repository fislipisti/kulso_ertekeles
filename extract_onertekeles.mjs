import fs from 'fs';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';

async function extractText() {
    try {
        const data = new Uint8Array(fs.readFileSync('Önértékelési Kézikönyv.pdf'));
        const loadingTask = pdfjsLib.getDocument(data);
        const pdf = await loadingTask.promise;

        console.log(`PDF loaded. Number of pages: ${pdf.numPages}`);

        let fullText = '';

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            fullText += `--- Page ${i} ---\n${pageText}\n\n`;
        }

        fs.writeFileSync('onertekeles_text.txt', fullText);
        console.log('Text extracted to onertekeles_text.txt');
    } catch (error) {
        console.error('Error extracting text:', error);
    }
}

extractText();
