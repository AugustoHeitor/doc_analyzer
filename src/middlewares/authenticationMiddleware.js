import { databaseMysql } from '../config/databases/mysql.js';
import { hashApiToken } from '../utils/token.js';

const authenticationMiddleware = async (req, res, next) => {
    try {

        const authorization = req.headers.authorization;

        if (!authorization || !authorization.startsWith('Bearer ')) {
            return res.status(401).json({
                status: 'error',
                message: 'Token de autenticação não informado.'
            });
        }

        const token = authorization.substring(7);

        if (!token) {
            return res.status(401).json({
                status: 'error',
                message: 'Token inválido.'
            });
        }

        const tokenHash = hashApiToken(token);

        const [rows] = await databaseMysql.execute(
            `SELECT id, name
             FROM api_tokens
             WHERE token_hash = ?
             AND is_active = TRUE
             LIMIT 1`,
            [tokenHash]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                status: 'error',
                message: 'Token inválido ou inativo.'
            });
        }

        req.apiToken = rows[0];
        
        next();

    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: 'Erro interno na autenticação.'
        });
    }
};

export { authenticationMiddleware };