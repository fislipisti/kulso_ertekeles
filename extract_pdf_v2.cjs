const fs = require('fs');
// Use standard import for pdfjs-dist in Node
const pdfjsLib = require('pdfjs-dist/legacy/build/pdf.js');

async function extractText() {
    try {
        const data = new Uint8Array(fs.readFileSync('manual.pdf'));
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

        console.log(fullText);
    } catch (error) {
        console.error('Error extracting text:', error);
    }
}

extractText();
