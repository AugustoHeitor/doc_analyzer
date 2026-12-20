import { generateChunks } from '../utils/chunk.js';
import { generateEmbeddings} from '../utils/embedding.js';
import { searchDocuments } from '../services/searchService.js';
import {extractPdfMetadata, extractPdfText} from '../utils/pdf.js';
import { normalizeText } from '../utils/normalizeText.js';
import { saveDocument, updateDocumentStatus } from '../repositories/documentRepository.js';
import { saveChunks } from '../repositories/chunkRepository.js';
import { saveEmbeddings } from '../repositories/embeddingRepository.js';

const upload = async (req, res, next) => {

    let documentId = null;

    try {

        if (!req.file) {
            return res.status(400).json({
                status: 'error',
                message: 'Nenhum arquivo foi enviado.'
            });
        }

        const apiTokenId = req.apiToken.id;

        const metadata = extractPdfMetadata(req.file);
        const pdfTextData = await extractPdfText(req.file.path);

        documentId = await saveDocument(
            metadata,
            pdfTextData.totalPages,
            apiTokenId
        );

        const normalizedText = normalizeText(pdfTextData.text);

        const chunks = await generateChunks(normalizedText);
        const embeddedChunks = await generateEmbeddings(chunks);

        const savedChunks = await saveChunks(
            documentId,
            embeddedChunks,
            apiTokenId
        );

        const qdrantResult = await saveEmbeddings(
            savedChunks,
            documentId,
            apiTokenId
        );

        await updateDocumentStatus(
            documentId,
            'COMPLETED',
            null,
            savedChunks.length
        );

        return res.status(201).json({
            status: 'success',
            message: 'Documento processado com sucesso.',
            data: {
                documentId,
                apiTokenId,
                totalPages: pdfTextData.totalPages,
                totalChunks: savedChunks.length,
                totalVectors: qdrantResult.totalPoints
            }
        });

    } catch (error) {

        if (documentId) {
            await updateDocumentStatus(
                documentId,
                'FAILED',
                error.message
            ).catch(console.error);
        }

        next(error);
    }
}

const search = async (req, res, next) => {
    try {
        const { question, documentId, limit } = req.body;

        const apiTokenId = req.apiToken.id;

        const results = await searchDocuments({
            question,
            documentId: documentId || null,
            apiTokenId,
            limit: Number(limit) || 5
        });

        return res.json({
            status: 'success',
            data: {
                question,
                totalResults: results.length,
                results
            }
        });

    } catch (error) {
        next(error);
    }
}

export { upload, search }