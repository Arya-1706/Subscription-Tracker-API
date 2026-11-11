import {
    signUpService,
    signInService
} from '../services/auth.service.js';

export const signUp = async (req, res, next) => {
    try {
        const result = await signUpService(req.body);

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: {
                token: result.token,
                user: result.user
            }
        });

    } catch (error) {
        next(error);
    }
};

export const signIn = async (req, res, next) => {
    try {
        const result = await signInService(req.body);

        res.status(200).json({
            success: true,
            message: 'User signed in successfully',
            data: {
                token: result.token,
                user: result.user
            }
        });

    } catch (error) {
        next(error);
    }
};

export const signOut = async (req, res, next) => {};