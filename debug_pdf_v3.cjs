const fs = require('fs');
const pdfLib = require('pdf-parse');

const dataBuffer = fs.readFileSync('c:/Users/fisli/OneDrive/Dokumentumok/kulso_ertekeles/manual.pdf');

async function tryParse() {
    try {
        console.log('pdfLib keys:', Object.keys(pdfLib));

        const PDFParse = pdfLib.PDFParse;
        console.log('PDFParse type:', typeof PDFParse);

        if (typeof PDFParse === 'function') {
            console.log('Calling PDFParse(dataBuffer)...');
            try {
                const result = PDFParse(dataBuffer);
                if (result && typeof result.then === 'function') {
                    console.log('Result is a Promise, waiting...');
                    const data = await result;
                    console.log('Success! Text length:', data.text.length);

                    // Search for content
                    const table7Index = data.text.indexOf('7. sz. táblázat');
                    if (table7Index !== -1) {
                        console.log('\nFOUND 7. sz. táblázat:\n', data.text.substring(table7Index, table7Index + 500));
                    }

                    const annex8Index = data.text.indexOf('8. sz. melléklet');
                    if (annex8Index !== -1) {
                        console.log('\nFOUND 8. sz. melléklet:\n', data.text.substring(annex8Index, annex8Index + 500));
                    }

                } else {
                    console.log('Result is not a Promise:', result);
                }
            } catch (e) {
                console.log('Function call failed:', e);
            }
        }

    } catch (e) {
        console.error('Global error:', e);
    }
}

tryParse();
