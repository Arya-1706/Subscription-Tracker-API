import {
    getUsersService,
    getUserService
} from '../services/user.service.js';

export const getUsers = async (req, res, next) => {
    try {
        const users = await getUsersService();

        res.status(200).json({
            success: true,
            data: users
        });

    } catch (error) {
        next(error);
    }
};

export const getUser = async (req, res, next) => {
    try {
        const user = await getUserService(req.params.id);

        res.status(200).json({
            success: true,
            data: user
        });

    } catch (error) {
        next(error);
    }
};