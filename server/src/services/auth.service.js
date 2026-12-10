import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import User from '../models/user.model.js';
import AppError from '../utils/AppError.js';
import { JWT_SECRET, JWT_EXPIRES_IN } from '../config/env.js';

export const signUpService = async ({ name, email, password }) => {
    // Hash password.
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user.
    const newUser = await User.create({
        name,
        email,
        password: hashedPassword,
    });

    // Generate JWT.
    const token = jwt.sign(
        { UserId: newUser._id },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
    );

    return {
        token,
        user: newUser.toJSON(),
    };
};

export const signInService = async ({ email, password }) => {
    // Explicitly select password because schema has select: false.
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
        throw new AppError('Invalid credentials', 401);
    }

    // Verify password.
    const isPasswordValid = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordValid) {
        throw new AppError('Invalid credentials', 401);
    }

    // Generate JWT.
    const token = jwt.sign(
        { UserId: user._id },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
    );

    return {
        token,
        user: user.toJSON(),
    };
};