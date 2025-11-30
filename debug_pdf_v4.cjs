const fs = require('fs');
const pdfLib = require('pdf-parse');

const dataBuffer = fs.readFileSync('c:/Users/fisli/OneDrive/Dokumentumok/kulso_ertekeles/manual.pdf');

async function tryParse() {
    try {
        const PDFParse = pdfLib.PDFParse;

        console.log('--- Attempt 1: new PDFParse() ---');
        try {
            const parser = new PDFParse(dataBuffer);
            console.log('Parser created. Keys:', Object.keys(parser));
            // Ha van 'text' property, vagy 'then' metódus
            if (parser.text) console.log('Text found:', parser.text.substring(0, 100));
            if (parser.then) {
                const data = await parser;
                console.log('Promise resolved. Text:', data.text.substring(0, 100));
            }
        } catch (e) {
            console.log('Constructor failed:', e.message);
        }

        console.log('\n--- Attempt 2: require("pdf-parse/lib/pdf-parse.js") ---');
        try {
            const internalParse = require('pdf-parse/lib/pdf-parse.js');
            console.log('Internal require type:', typeof internalParse);
            if (typeof internalParse === 'function') {
                const data = await internalParse(dataBuffer);
                console.log('Success! Text length:', data.text.length);

                const table7Index = data.text.indexOf('7. sz. táblázat');
                if (table7Index !== -1) {
                    console.log('\nFOUND 7. sz. táblázat:\n', data.text.substring(table7Index, table7Index + 500));
                }
            }
        } catch (e) {
            console.log('Internal require failed:', e.message);
        }

    } catch (e) {
        console.error('Global error:', e);
    }
}

tryParse();
