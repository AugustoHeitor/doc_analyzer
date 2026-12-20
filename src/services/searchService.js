import { generateEmbeddings } from '../utils/embedding.js';
import { databaseMysql } from '../config/databases/mysql.js';
import {
    databaseQdrant,
    COLLECTION_NAME_QDRANT
} from '../config/databases/qdrant.js';


const searchDocuments = async ({
    question,
    documentId = null,
    limit = 5
}) => {

    if (!question || typeof question !== 'string') {
        throw new Error('Pergunta inválida.');
    }

    const embedded = await generateEmbeddings([
        {
            index: 0,
            content: question
        }
    ]);

    const queryVector = embedded[0].embedding;

    const filter = documentId
        ? {
            must: [
                {
                    key: 'document_id',
                    match: {
                        value: Number(documentId)
                    }
                }
            ]
        }
        : undefined;

    const result = await databaseQdrant.query(COLLECTION_NAME_QDRANT, {
        query: queryVector,
        limit,
        filter,
        with_payload: true
    });

    const chunkIds = result.points
        .map(point => point.payload.chunk_id);

    if (chunkIds.length === 0) {
        return [];
    }

    const placeholders = chunkIds.map(() => '?').join(',');

    const [rows] = await databaseMysql.execute(
        `SELECT
            dc.id,
            dc.document_id,
            dc.chunk_index,
            dc.content,
            d.name AS document_name
         FROM document_chunks dc
         INNER JOIN documents d
            ON d.id = dc.document_id
         WHERE dc.id IN (${placeholders})`,
        chunkIds
    );

    const chunksMap = new Map(
        rows.map(row => [Number(row.id), row])
    );

    return result.points
        .map(point => {
            const chunk = chunksMap.get(
                Number(point.payload.chunk_id)
            );

            if (!chunk) return null;

            return {
                ...chunk,
                score: point.score
            };
        })
        .filter(Boolean);
}

export { searchDocuments };