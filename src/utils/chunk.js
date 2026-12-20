import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';

const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 150,
});

const generateChunks = async (text) => {
    if (!text || typeof text !== 'string') {
        throw new Error('Texto inválido para divisão.');
    }

    const chunks = await splitter.splitText(text);

    return chunks.map((content, index) => ({
        index,
        content
    }));
}

export { generateChunks };