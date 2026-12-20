import { Router } from 'express';
import { upload, search } from '../controllers/documentController.js';
import { uploadPdfMiddleware } from '../middlewares/uploadPdfMiddleware.js';
import { authenticationMiddleware } from '../middlewares/authenticationMiddleware.js';
import { rateLimitMiddleware } from '../middlewares/rateLimitMiddleware.js';

const documentRouter = Router();

documentRouter.post(
    '/upload',
    authenticationMiddleware,
    rateLimitMiddleware,
    uploadPdfMiddleware,
    upload
);

documentRouter.get(
    '/search',
    authenticationMiddleware,
    rateLimitMiddleware,
    search
);

export default documentRouter;