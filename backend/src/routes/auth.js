import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { User } from '../models/index.js';
import { authenticate, asyncHandler } from '../middleware/auth.js';

const router = express.Router();
const cookieOptions = {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/'
};

const loginLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    message: { message: 'Too many login attempts. Try again later.' }
});

router.post('/login', loginLimit, asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    if (typeof email !== 'string' || typeof password !== 'string' || password.length > 72) {
        return res.status(400).json({ message: 'Enter your email and password.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() })
        .select('+passwordHash');

    if (!user || !await bcrypt.compare(password, user.passwordHash)) {
        return res.status(401).json({ message: 'Incorrect email or password.' });
    }

    const token = jwt.sign({}, process.env.JWT_SECRET, {
        subject: user.id, expiresIn: '8h', algorithm: 'HS256'
    });

    res.cookie('textile_session', token, {
        ...cookieOptions, maxAge: 8 * 60 * 60 * 1000
    });

    res.json({
        _id: user.id, name: user.name, email: user.email,
        role: user.role, employee: user.employee
    });
}));

router.get('/me', authenticate, (req, res) => {
    res.json(req.user);
});

router.post('/logout', (req, res) => {
    res.clearCookie('textile_session', cookieOptions);
    res.json({ message: 'Signed out.' });
});

export default router;
