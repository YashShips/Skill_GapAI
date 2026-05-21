import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

async function test() {
    console.log('Starting...');
    // Create a very minimal dummy PDF buffer
    const minimalPdf = Buffer.from(
        '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj 3 0 obj<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R/Resources<<>>/Contents 4 0 R>>endobj 4 0 obj<</Length 21>>stream\nBT /F1 24 Tf 100 100 Td (Test) Tj ET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f \n0000000009 00000 n \n0000000052 00000 n \n0000000109 00000 n \n0000000204 00000 n \ntrailer\n<</Size 5/Root 1 0 R>>\nstartxref\n274\n%%EOF',
        'utf-8'
    );
    try {
        console.log('Instantiating parser...');
        const parser = new pdfParse.PDFParse({ data: minimalPdf });
        console.log('Calling getText()...');
        const textResult = await parser.getText();
        console.log('Done:', textResult.text);
    } catch (e) {
        console.error('Error:', e);
    }
}
test();
