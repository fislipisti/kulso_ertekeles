import { createRequire } from "module";
const require = createRequire(import.meta.url);
const fs = require('fs');
const pdfParse = require('pdf-parse');

console.log('Type of pdfParse:', typeof pdfParse);
console.log('pdfParse keys:', Object.keys(pdfParse));

const dataBuffer = fs.readFileSync('c:/Users/fisli/OneDrive/Dokumentumok/kulso_ertekeles/manual.pdf');

try {
    const pdf = pdfParse.default || pdfParse;
    if (typeof pdf !== 'function') {
        console.error('PDF parse function not found');
        process.exit(1);
    }

    pdf(dataBuffer).then(function (data) {
        console.log(data.text);
    }).catch(err => {
        console.error("Error parsing PDF:", err);
    });
} catch (e) {
    console.error("Error:", e);
}
