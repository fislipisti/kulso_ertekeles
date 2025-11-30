import { createRequire } from "module";
const require = createRequire(import.meta.url);
const fs = require('fs');
// Try standard import first, fallback to legacy if needed, but standard usually works if configured right.
// However, in this environment, let's try to find where pdfjs-dist is.
const pdfjsLib = require('pdfjs-dist/legacy/build/pdf.js');

const pdfPath = 'c:/Users/fisli/OneDrive/Dokumentumok/kulso_ertekeles/manual.pdf';
const data = new Uint8Array(fs.readFileSync(pdfPath));

const loadingTask = pdfjsLib.getDocument(data);

loadingTask.promise.then(function (pdf) {
    console.log('PDF loaded, pages:', pdf.numPages);
    let countPromises = [];

    for (let i = 1; i <= pdf.numPages; i++) {
        const pagePromise = pdf.getPage(i).then(function (page) {
            return page.getTextContent().then(function (text) {
                return text.items.map(function (s) { return s.str; }).join(' ');
            });
        });
        countPromises.push(pagePromise);
    }

    Promise.all(countPromises).then(function (texts) {
        console.log(texts.join('\n\n'));
    });
}).catch(function (reason) {
    console.error('Error:', reason);
});
