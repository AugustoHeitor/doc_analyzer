import { databaseMysql } from '../config/databases/mysql.js';

const saveChunks = async (documentId, chunks, apiTokenId) => {

    const connection = await databaseMysql.getConnection();

    try {   
        await connection.beginTransaction();

        const savedChunks = [];

        for (const chunk of chunks) {

            const pointId = randomUUID();

            const [result] = await connection.execute(
                `INSERT INTO document_chunks (
                    document_id,
                    api_token_id,
                    chunk_index,
                    content,
                    qdrant_point_id,
                    character_count
                ) VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    documentId,
                    apiTokenId,
                    chunk.index,
                    chunk.content,
                    pointId,
                    chunk.content.length
                ]
            );

            savedChunks.push({
                id: result.insertId,
                pointId,
                index: chunk.index,
                content: chunk.content,
                embedding: chunk.embedding
            });
        }

        await connection.commit();

        return savedChunks;

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
}

export { saveChunks };