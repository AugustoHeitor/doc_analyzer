import { rateLimit, ipKeyGenerator } from 'express-rate-limit';

const rateLimitMiddleware = rateLimit({
    windowMs: 60 * 1000,
    limit: 5,

    keyGenerator: (req) => {
        const tokenId = req.apiToken?.id;

        const key = tokenId
            ? `token:${tokenId}`
            : ipKeyGenerator(req.ip, 56);
            
        return key;
    },

    handler: (req, res) => {
        return res.status(429).json({
            status: 'error',
            message: 'Você ultrapassou o limite de 5 requisições por minuto.'
        });
    },

    standardHeaders: 'draft-8',
    legacyHeaders: false
});

export { rateLimitMiddleware };