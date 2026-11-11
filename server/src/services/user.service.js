import User from '../models/user.model.js';

export const getUsersService = async () => {
    const users = await User.find().select('-password');
    return users;
};

export const getUserService = async (userId) => {
    const user = await User.findById(userId).select('-password');

    if (!user) {
        const error = new Error('User not found');
        error.status = 404;
        throw error;
    }

    return user;
};