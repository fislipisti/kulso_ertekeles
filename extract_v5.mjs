import * as pdfjsLib from 'pdfjs-dist';
import fs from 'fs';

const pdfPath = 'c:/Users/fisli/OneDrive/Dokumentumok/kulso_ertekeles/manual.pdf';

async function extract() {
    try {
        const dataBuffer = fs.readFileSync(pdfPath);
        const uint8Array = new Uint8Array(dataBuffer);

        // Suppress worker warning
        // pdfjsLib.GlobalWorkerOptions.workerSrc = '...'; 

        const loadingTask = pdfjsLib.getDocument({ data: uint8Array });
        const pdf = await loadingTask.promise;
        console.log('PDF loaded, pages:', pdf.numPages);

        let fullText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const text = textContent.items.map(s => s.str).join(' ');
            fullText += `\n--- Page ${i} ---\n${text}`;
        }

        console.log(fullText);

        // Search for specific content
        const table7Index = fullText.indexOf('7. sz. táblázat');
        if (table7Index !== -1) {
            console.log('\n\nFOUND 7. sz. táblázat:\n');
            console.log(fullText.substring(table7Index, table7Index + 2000));
        } else {
            const table7IndexAlt = fullText.indexOf('7. táblázat');
            if (table7IndexAlt !== -1) {
                console.log('\n\nFOUND 7. táblázat:\n');
                console.log(fullText.substring(table7IndexAlt, table7IndexAlt + 2000));
            }
        }

        const annex8Index = fullText.indexOf('8. sz. melléklet');
        if (annex8Index !== -1) {
            console.log('\n\nFOUND 8. sz. melléklet:\n');
            console.log(fullText.substring(annex8Index, annex8Index + 2000));
        }

    } catch (e) {
        console.error('Error:', e);
    }
}

extract();
