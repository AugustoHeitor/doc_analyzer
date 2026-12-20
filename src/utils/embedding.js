import ollama from 'ollama';

const MODEL = process.env.MODEL_EMBEDDING_NAME || 'bge-m3';

const generateEmbeddings = async (chunks) => {

    if (!Array.isArray(chunks) || chunks.length === 0) {
        throw new Error('Nenhum chunk informado.');
    }
    
    const texts = chunks.map(chunk => chunk.content);

    const response = await ollama.embed({
        model: MODEL,
        input: texts
    });

    return chunks.map((chunk, index) => ({
        ...chunk,
        embedding: response.embeddings[index]
    }));
}

export { generateEmbeddings };