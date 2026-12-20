import {
    databaseQdrant,
    COLLECTION_NAME_QDRANT
} from '../config/databases/qdrant.js';

const saveEmbeddings = async (chunks, documentId, apiTokenId) => {

    if (!Array.isArray(chunks) || chunks.length === 0) {
        throw new Error('Nenhum embedding informado.');
    }

    const expectedDimensions = 1024;

    const points = chunks.map(chunk => {

        if (
            !Array.isArray(chunk.embedding) ||
            chunk.embedding.length !== expectedDimensions
        ) {
            throw new Error(
                `Embedding inválido no chunk ${chunk.index}.`
            );
        }

        return {
            id: chunk.pointId,
            vector: chunk.embedding,

            payload: {
                document_id: documentId,
                api_token_id: apiTokenId,
                chunk_id: chunk.id,
                chunk_index: chunk.index
            }
        };
    });

    await databaseQdrant.upsert(COLLECTION_NAME_QDRANT, {
        wait: true,
        points
    });

    return {
        totalPoints: points.length
    };
}

export { saveEmbeddings };