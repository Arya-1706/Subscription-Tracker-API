import { getUserService } from '../services/user.service.js';

export const getUser = async (req, res, next) => {
    try {
        const user = await getUserService(req.user._id);

        res.status(200).json({
            success: true,
            data: user,
        });
    } catch (error) {
        next(error);
    }
};