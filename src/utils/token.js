import crypto from 'node:crypto';

const generateApiToken = () => {
    return `doc_${crypto.randomBytes(32).toString('hex')}`;
};

const hashApiToken = (token) => {
    return crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');
};

export { generateApiToken, hashApiToken };