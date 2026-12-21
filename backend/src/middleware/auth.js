import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

export async function authenticate(req, res, next) {
    try {
        const token = req.cookies.textile_session;
        if (!token) {
            return res.status(401).json({ message: 'Please sign in.' });
        }

        const payload = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ['HS256']
        });
        const user = await User.findById(payload.sub);

        if (!user) {
            return res.status(401).json({ message: 'Account no longer exists.' });
        }

        req.user = user;
        next();
    } catch {
        res.status(401).json({ message: 'Your session has expired. Please sign in again.' });
    }
}

export function allowRoles(...roles) {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: 'You do not have access to this action.' });
        }
        next();
    };
}

export function asyncHandler(handler) {
    return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}
