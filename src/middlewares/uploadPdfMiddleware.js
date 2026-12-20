import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { randomUUID } from 'node:crypto';

const uploadDirectory = path.resolve('storage/documents');
fs.mkdirSync(uploadDirectory, { recursive: true });

const uploadPdfMiddleware = multer({
    storage: multer.diskStorage({
        destination: (req, file, cb) => {
            cb(null, uploadDirectory);
        },

        filename: (req, file, cb) => {
            cb(null, `${randomUUID()}.pdf`);
        }
    }),
    fileFilter: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();

        if (file.mimetype !== 'application/pdf' || extension !== '.pdf') {
            return cb(new Error('Apenas arquivos PDF são permitidos.'));
        }
        
        cb(null, true);
    },
    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1
    }
}).single('document');

export { uploadPdfMiddleware };