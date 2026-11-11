import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import User from '../models/user.model.js';
import { JWT_SECRET, JWT_EXPIRES_IN } from '../config/env.js';

export const signUpService = async ({ name, email, password }) => {
    const session = await mongoose.startSession();

    try {
        session.startTransaction();

        // Check if user already exists
        const existingUser = await User.findOne({ email }).session(session);

        if (existingUser) {
            const error = new Error('User already exists');
            error.status = 400;
            throw error;
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user inside transaction
        const [newUser] = await User.create(
            [{
                name,
                email,
                password: hashedPassword
            }],
            { session }
        );

        // Generate JWT
        const token = jwt.sign(
            { UserId: newUser._id },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
        );

        const safeUser = newUser.toObject();
        delete safeUser.password;

        await session.commitTransaction();

        return {
            token,
            user: safeUser
        };

    } catch (error) {
        if (session.inTransaction()) {
            await session.abortTransaction();
        }
        throw error;

    } finally {
        await session.endSession();
    }
};

export const signInService = async ({ email, password }) => {
    // Find user
    const user = await User.findOne({ email });

    if (!user) {
        const error = new Error('Invalid credentials');
        error.status = 401;
        throw error;
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordValid) {
        const error = new Error('Invalid credentials');
        error.status = 401;
        throw error;
    }

    // Generate JWT
    const token = jwt.sign(
        { UserId: user._id },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
    );

    const safeUser = user.toObject();
    delete safeUser.password;

    return {
        token,
        user: safeUser
    };
};