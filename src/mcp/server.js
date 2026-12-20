import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { registerDocumentTools } from './tools/documentTools.js';

const handle = serveStdio(() => {

    const server = new McpServer({
        name: 'doc-analyzer',
        version: '1.0.0'
    });
    
    registerDocumentTools(server);

    return server;
});

process.on('SIGINT', () => {
    void handle.close();
});