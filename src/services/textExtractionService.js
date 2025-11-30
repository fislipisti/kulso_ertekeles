/**
 * Text Extraction Service
 * 
 * Extracts text content from PDF, DOCX, and XLSX files
 * for AI-based document evaluation
 */

import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';
import * as XLSX from 'xlsx';

// Configure PDF.js worker - use local worker file
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.mjs',
    import.meta.url
).toString();

/**
 * Extract text from PDF file
 * @param {ArrayBuffer} arrayBuffer - PDF file as ArrayBuffer
 * @returns {Promise<string>} Extracted text
 */
export async function extractTextFromPDF(arrayBuffer) {
    try {
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const pdf = await loadingTask.promise;

        let fullText = '';

        // Extract text from each page
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            const page = await pdf.getPage(pageNum);
            const textContent = await page.getTextContent();

            // Combine text items with spaces
            const pageText = textContent.items
                .map(item => item.str)
                .join(' ');

            fullText += `\n\n--- Oldal ${pageNum} ---\n\n${pageText}`;
        }

        return fullText.trim();
    } catch (error) {
        console.error('PDF text extraction error:', error);
        throw new Error(`PDF szöveg kinyerési hiba: ${error.message}`);
    }
}

/**
 * Extract text from DOCX file
 * @param {ArrayBuffer} arrayBuffer - DOCX file as ArrayBuffer
 * @returns {Promise<string>} Extracted text
 */
export async function extractTextFromDOCX(arrayBuffer) {
    try {
        const result = await mammoth.extractRawText({ arrayBuffer });
        return result.value.trim();
    } catch (error) {
        console.error('DOCX text extraction error:', error);
        throw new Error(`DOCX szöveg kinyerési hiba: ${error.message}`);
    }
}

/**
 * Extract text from XLSX file
 * @param {ArrayBuffer} arrayBuffer - XLSX file as ArrayBuffer
 * @returns {Promise<string>} Extracted text
 */
export async function extractTextFromXLSX(arrayBuffer) {
    try {
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });
        let fullText = '';

        console.log(`XLSX munkalapok száma: ${workbook.SheetNames.length}`);
        console.log(`Munkalapok nevei: ${workbook.SheetNames.join(', ')}`);

        // Process each sheet with detailed extraction
        workbook.SheetNames.forEach((sheetName, index) => {
            const sheet = workbook.Sheets[sheetName];

            // Get sheet range info
            const range = XLSX.utils.decode_range(sheet['!ref'] || 'A1');
            const rowCount = range.e.r - range.s.r + 1;
            const colCount = range.e.c - range.s.c + 1;

            fullText += `\n\n========================================\n`;
            fullText += `MUNKALAP ${index + 1}: ${sheetName}\n`;
            fullText += `Sorok: ${rowCount}, Oszlopok: ${colCount}\n`;
            fullText += `========================================\n\n`;

            // Try JSON format first (preserves structure better)
            try {
                const jsonData = XLSX.utils.sheet_to_json(sheet, {
                    header: 1,  // Use array format
                    defval: '',  // Default value for empty cells
                    blankrows: true  // Include blank rows
                });

                // Convert to formatted text
                jsonData.forEach((row, rowIndex) => {
                    if (Array.isArray(row) && row.length > 0) {
                        const rowText = row.map(cell =>
                            cell !== null && cell !== undefined ? String(cell) : ''
                        ).join(' | ');

                        if (rowText.trim()) {
                            fullText += `Sor ${rowIndex + 1}: ${rowText}\n`;
                        }
                    }
                });
            } catch (jsonError) {
                // Fallback to text format
                console.warn(`JSON extraction failed for ${sheetName}, using text format`);
                const sheetText = XLSX.utils.sheet_to_txt(sheet, { FS: '\t', RS: '\n' });
                fullText += sheetText;
            }
        });

        console.log(`XLSX teljes szöveg hossza: ${fullText.length} karakter`);
        return fullText.trim();
    } catch (error) {
        console.error('XLSX text extraction error:', error);
        throw new Error(`XLSX szöveg kinyerési hiba: ${error.message}`);
    }
}

/**
 * Extract text from file based on file type
 * @param {File|Blob} file - File to extract text from
 * @returns {Promise<{text: string, pageCount?: number, wordCount: number}>} Extraction result
 */
export async function extractTextFromFile(file) {
    const fileName = file.name.toLowerCase();
    const fileExtension = '.' + fileName.split('.').pop();

    // Read file as ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();

    let extractedText = '';
    let pageCount = null;

    try {
        if (fileExtension === '.pdf') {
            extractedText = await extractTextFromPDF(arrayBuffer);
            // Count pages from text
            const pageMatches = extractedText.match(/--- Oldal \d+ ---/g);
            pageCount = pageMatches ? pageMatches.length : 0;
        } else if (fileExtension === '.docx') {
            extractedText = await extractTextFromDOCX(arrayBuffer);
        } else if (fileExtension === '.xlsx') {
            extractedText = await extractTextFromXLSX(arrayBuffer);
        } else {
            throw new Error(`Nem támogatott fájl formátum: ${fileExtension}`);
        }

        // Calculate word count
        const wordCount = extractedText
            .split(/\s+/)
            .filter(word => word.length > 0).length;

        return {
            text: extractedText,
            pageCount,
            wordCount,
            extractedAt: new Date().toISOString()
        };
    } catch (error) {
        console.error('Text extraction error:', error);
        throw error;
    }
}

/**
 * Truncate text to a maximum length for AI processing
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length in characters
 * @returns {string} Truncated text
 */
export function truncateText(text, maxLength = 50000) {
    if (text.length <= maxLength) {
        return text;
    }

    // Truncate and add indicator
    return text.substring(0, maxLength) + '\n\n[... Szöveg csonkolva, túl hosszú ...]';
}

/**
 * Extract key sections from text based on keywords
 * @param {string} text - Full text
 * @param {string[]} keywords - Keywords to search for
 * @param {number} contextLength - Characters before/after keyword
 * @returns {string[]} Extracted sections
 */
export function extractRelevantSections(text, keywords, contextLength = 500) {
    const sections = [];
    const lowerText = text.toLowerCase();

    keywords.forEach(keyword => {
        const lowerKeyword = keyword.toLowerCase();
        let index = lowerText.indexOf(lowerKeyword);

        while (index !== -1) {
            const start = Math.max(0, index - contextLength);
            const end = Math.min(text.length, index + keyword.length + contextLength);
            const section = text.substring(start, end);

            sections.push({
                keyword,
                text: (start > 0 ? '...' : '') + section + (end < text.length ? '...' : ''),
                position: index
            });

            // Find next occurrence
            index = lowerText.indexOf(lowerKeyword, index + 1);
        }
    });

    return sections;
}

/**
 * Check if file is suitable for text extraction
 * @param {File} file - File to check
 * @returns {{suitable: boolean, reason?: string}} Check result
 */
export function checkFileForExtraction(file) {
    const fileName = file.name.toLowerCase();
    const fileExtension = '.' + fileName.split('.').pop();
    const supportedFormats = ['.pdf', '.docx', '.xlsx'];

    if (!supportedFormats.includes(fileExtension)) {
        return {
            suitable: false,
            reason: `Nem támogatott formátum. Támogatott: ${supportedFormats.join(', ')}`
        };
    }

    // Check file size (max 15MB for extraction)
    const maxSize = 15 * 1024 * 1024;
    if (file.size > maxSize) {
        return {
            suitable: false,
            reason: 'A fájl túl nagy a szöveg kinyeréshez (max 15MB)'
        };
    }

    return { suitable: true };
}
