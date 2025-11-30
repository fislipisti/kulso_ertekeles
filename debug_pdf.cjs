const fs = require('fs');
let pdfParse;
try {
    pdfParse = require('pdf-parse');
    console.log('Successfully required pdf-parse');
    console.log('Type:', typeof pdfParse);
    if (typeof pdfParse === 'object') {
        console.log('Keys:', Object.keys(pdfParse));
    }
    console.log('Export:', pdfParse);
} catch (e) {
    console.error('Error requiring pdf-parse:', e);
}

if (typeof pdfParse === 'function') {
    const dataBuffer = fs.readFileSync('c:/Users/fisli/OneDrive/Dokumentumok/kulso_ertekeles/manual.pdf');
    pdfParse(dataBuffer).then(function (data) {
        console.log('Text length:', data.text.length);
        console.log('First 500 chars:', data.text.substring(0, 500));

        // Search for "7. sz. táblázat" or "7. táblázat"
        const table7Index = data.text.indexOf('7. sz. táblázat');
        if (table7Index !== -1) {
            console.log('Found 7. sz. táblázat at:', table7Index);
            console.log('Context:', data.text.substring(table7Index, table7Index + 2000));
        } else {
            const table7IndexAlt = data.text.indexOf('7. táblázat');
            if (table7IndexAlt !== -1) {
                console.log('Found 7. táblázat at:', table7IndexAlt);
                console.log('Context:', data.text.substring(table7IndexAlt, table7IndexAlt + 2000));
            } else {
                console.log('7. sz. táblázat not found');
            }
        }

        // Search for "8. sz. melléklet"
        const annex8Index = data.text.indexOf('8. sz. melléklet');
        if (annex8Index !== -1) {
            console.log('Found 8. sz. melléklet at:', annex8Index);
            console.log('Context:', data.text.substring(annex8Index, annex8Index + 2000));
        } else {
            console.log('8. sz. melléklet not found');
        }

    }).catch(err => {
        console.error('Error parsing PDF:', err);
    });
} else {
    console.log('pdf-parse is not a function, cannot proceed with standard usage.');
}
