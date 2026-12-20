import * as z from 'zod/v4';
import { searchDocuments } from '../../services/searchService.js';

const registerDocumentTools = (server) => {

    server.registerTool(
        'search_documents',
        {
            description: 'Pesquisa documentos utilizando busca vetorial.',
            inputSchema: {
                query: z.string().describe('Texto que deseja pesquisar'),
                limit: z.number().int().min(1).max(20).default(5)
            }
        },
        async ({ query, limit }) => {
            try {
                const results = await searchDocuments(query, limit);

                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(results)
                        }
                    ]
                };

            } catch (error) {
                return {
                    isError: true,
                    content: [
                        {
                            type: 'text',
                            text: 'Erro ao pesquisar documentos.'
                        }
                    ]
                };
            }
        }
    );

};

export { registerDocumentTools };