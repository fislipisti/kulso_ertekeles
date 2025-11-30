import fs from 'fs';

// Polyfill DOMMatrix
if (!global.DOMMatrix) {
    global.DOMMatrix = class DOMMatrix {
        constructor() {
            this.a = 1; this.b = 0; this.c = 0; this.d = 1; this.e = 0; this.f = 0;
        }
    };
}

import * as pdfjsLib from 'pdfjs-dist';

const pdfPath = 'c:/Users/fisli/OneDrive/Dokumentumok/kulso_ertekeles/manual.pdf';

async function extract() {
    try {
        const dataBuffer = fs.readFileSync(pdfPath);
        const uint8Array = new Uint8Array(dataBuffer);

        const loadingTask = pdfjsLib.getDocument({ data: uint8Array });
        const pdf = await loadingTask.promise;
        console.log('PDF loaded, pages:', pdf.numPages);

        let fullText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const text = textContent.items.map(s => s.str).join(' ');
            fullText += text + '\n';
        }

        console.log('Total text length:', fullText.length);

        // Search for "7. sz. táblázat"
        const table7Index = fullText.indexOf('7. sz. táblázat');
        if (table7Index !== -1) {
            console.log('\nFOUND 7. sz. táblázat:\n', fullText.substring(table7Index, table7Index + 1000));
        } else {
            const table7IndexAlt = fullText.indexOf('7. táblázat');
            if (table7IndexAlt !== -1) {
                console.log('\nFOUND 7. táblázat:\n', fullText.substring(table7IndexAlt, table7IndexAlt + 1000));
            } else {
                console.log('7. sz. táblázat not found');
            }
        }

        // Search for "8. sz. melléklet"
        const annex8Index = fullText.indexOf('8. sz. melléklet');
        if (annex8Index !== -1) {
            console.log('\nFOUND 8. sz. melléklet:\n', fullText.substring(annex8Index, annex8Index + 1000));
        } else {
            console.log('8. sz. melléklet not found');
        }

    } catch (e) {
        console.error('Error:', e);
    }
}

extract();
