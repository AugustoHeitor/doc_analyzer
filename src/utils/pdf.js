import fs from 'node:fs/promises';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { createWorker } from 'tesseract.js';
import { createCanvas } from '@napi-rs/canvas';

const extractPdfText = async (filePath) => {

    const fileBuffer = await fs.readFile(filePath);

    const loadingTask = pdfjsLib.getDocument({
        data: new Uint8Array(fileBuffer)
    });

    const pdf = await loadingTask.promise;

    let fullText = '';
    let worker = null;

    try {
        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {

            const page = await pdf.getPage(pageNumber);

            const content = await page.getTextContent();

            let pageText = content.items
                .map(item => item.str)
                .join(' ')
                .trim();

            if (!pageText) {

                if (!worker) {
                    worker = await createWorker('por');
                }

                const viewport = page.getViewport({ scale: 2 });

                const canvas = createCanvas(
                    Math.ceil(viewport.width),
                    Math.ceil(viewport.height)
                );

                const context = canvas.getContext('2d');

                await page.render({
                    canvasContext: context,
                    viewport
                }).promise;

                const imageBuffer = canvas.toBuffer('image/png');

                const result = await worker.recognize(imageBuffer);

                pageText = result.data.text.trim();
            }

            fullText += `\n\nPágina ${pageNumber}\n${pageText}`;
        }

        return {
            totalPages: pdf.numPages,
            text: fullText.trim()
        };

    } finally {
        if (worker) {
            await worker.terminate();
        }

        await loadingTask.destroy();
    }
}

const extractPdfMetadata = (pdfFile) => {
    try {

        if(!pdfFile){
            return;
        }

        return {
            fieldName: pdfFile.fieldname,
            originalName: pdfFile.originalname,
            mimeType: pdfFile.mimetype,
            size: pdfFile.size,
            filename: pdfFile.filename,
            path: pdfFile.path
        }


    } catch (error) {
        return;
    }
}

export { extractPdfText, extractPdfMetadata };