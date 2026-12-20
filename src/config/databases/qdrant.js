import { QdrantClient } from '@qdrant/js-client-rest';

const databaseQdrant = new QdrantClient({
    url: process.env.QDRANT_URL || 'http://localhost:6333'
});

const COLLECTION_NAME_QDRANT =
    process.env.COLLECTION_NAME_QDRANT || 'documents';

export { databaseQdrant, COLLECTION_NAME_QDRANT };