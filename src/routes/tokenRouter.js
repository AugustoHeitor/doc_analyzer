import { Router } from 'express';
import { createToken } from '../controllers/tokenController.js';
import { rateLimitMiddleware } from '../middlewares/rateLimitMiddleware.js';

const tokenRouter = Router();

tokenRouter.post('/', rateLimitMiddleware, createToken);

export default tokenRouter;