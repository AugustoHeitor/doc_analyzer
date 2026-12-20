import { databaseMysql } from '../config/databases/mysql.js';

const saveDocument = async (metadata, totalPages, apiTokenId) => {

    const [result] = await databaseMysql.execute(
        `INSERT INTO documents (
            name,
            original_name,
            file_path,
            file_size,
            total_pages,
            status,
            api_token_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
            metadata.originalName,
            metadata.originalName,
            metadata.path,
            metadata.size,
            totalPages,
            'PROCESSING',
            apiTokenId
        ]
    );

    return result.insertId;
}

const updateDocumentStatus = async (
    documentId,
    status,
    errorMessage = null,
    totalChunks = null
) => {

    await databaseMysql.execute(
        `UPDATE documents
         SET status = ?,
             error_message = ?,
             total_chunks = COALESCE(?, total_chunks)
         WHERE id = ?`,
        [status, errorMessage, totalChunks, documentId]
    );
}


export { saveDocument, updateDocumentStatus };