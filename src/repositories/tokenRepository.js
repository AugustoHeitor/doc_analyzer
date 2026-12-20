import { databaseMysql } from '../config/databases/mysql.js';
import {
    generateApiToken,
    hashApiToken
} from '../utils/token.js';

const saveToken = async (name) => {
    const token = generateApiToken();
    const tokenHash = hashApiToken(token);

    const [result] = await databaseMysql.execute(
        `INSERT INTO api_tokens (name, token_hash)
         VALUES (?, ?)`,
        [name, tokenHash]
    );

    return {
        id: result.insertId,
        name,
        token
    };
};

export { saveToken };