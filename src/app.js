import express from 'express';
import documentRouter from './routes/documentRouter.js';
import tokenRouter from './routes/tokenRouter.js';

const app = express();

app.use(express.json());

app.use('/documents', documentRouter);
app.use('/tokens', tokenRouter);

export default app;