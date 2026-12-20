import { saveToken } from '../repositories/tokenRepository.js';

const createToken = async (req, res, next) => {
    try {
        const { name } = req.body;

        if (!name || typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({
                status: 'error',
                message: 'O nome do token é obrigatório.'
            });
        }

        const token = await saveToken(name.trim());

        return res.status(201).json({
            status: 'success',
            message: 'Token criado com sucesso.',
            data: token
        });

    } catch (error) {
        next(error);
    }
};

export { createToken };