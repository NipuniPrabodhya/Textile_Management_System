import express from 'express';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import {
    Employee, User, Payroll, Leave, Concern, Supplier, Material,
    Order, Task, Delivery, Feedback
} from '../models/index.js';
import { authenticate, allowRoles, asyncHandler } from '../middleware/auth.js';

const router = express.Router();
const management = ['admin', 'payroll'];

// Each module defines its own permitted fields, roles and relationships.
// Client-supplied fields outside these lists are never written.
const modules = {
    employees: {
        model: Employee, read: management, write: ['admin'],
        fields: ['employeeId', 'name', 'email', 'phone', 'department',
            'designation', 'joinedDate', 'basicSalary', 'status']
    },
    payroll: {
        model: Payroll, read: [...management, 'employee'], write: management,
        fields: ['employee', 'month', 'basicSalary', 'allowances', 'overtime',
            'deductions', 'status'],
        relations: { employee: Employee },
        populate: [{ path: 'employee', select: 'employeeId name department' }]
    },
    leaves: {
        model: Leave, read: [...management, 'employee'], write: management,
        fields: ['employee', 'type', 'startDate', 'endDate', 'reason', 'status'],
        relations: { employee: Employee },
        populate: [{ path: 'employee', select: 'employeeId name' }]
    },
    concerns: {
        model: Concern, read: [...management, 'employee'], write: management,
        fields: ['employee', 'subject', 'message', 'response', 'status'],
        relations: { employee: Employee },
        populate: [{ path: 'employee', select: 'employeeId name' }]
    },
    suppliers: {
        model: Supplier, fields: ['name', 'contactPerson', 'email', 'phone', 'material', 'status']
    },
    materials: {
        model: Material, fields: ['code', 'name', 'category', 'supplier', 'quantity',
            'unit', 'reorderLevel', 'unitCost'],
        relations: { supplier: Supplier },
        populate: [{ path: 'supplier', select: 'name' }]
    },
    orders: {
        model: Order, fields: ['orderNumber', 'customer', 'product', 'quantity',
            'unitPrice', 'dueDate', 'status']
    },
    tasks: {
        model: Task, fields: ['title', 'employee', 'order', 'dueDate', 'priority', 'status'],
        relations: { employee: Employee, order: Order },
        populate: [{ path: 'employee', select: 'employeeId name' },
            { path: 'order', select: 'orderNumber product' }]
    },
    deliveries: {
        model: Delivery, fields: ['order', 'destination', 'driver', 'vehicle',
            'deliveryDate', 'status'],
        relations: { order: Order },
        populate: [{ path: 'order', select: 'orderNumber product' }]
    },
    feedback: {
        model: Feedback, fields: ['customer', 'email', 'message', 'rating', 'status']
    }
};

function fail(message, status = 400) {
    const error = new Error(message);
    error.status = status;
    throw error;
}

function pick(body, fields) {
    return Object.fromEntries(fields
        .filter(field => Object.hasOwn(body, field))
        .map(field => [field, body[field]]));
}

async function validateRelations(data, relations = {}) {
    for (const [field, model] of Object.entries(relations)) {
        if (!mongoose.isValidObjectId(data[field]) || !await model.exists({ _id: data[field] })) {
            fail('Please select a valid ' + field + '.');
        }
    }
}

async function getRecord(model, id) {
    if (!mongoose.isValidObjectId(id)) fail('Invalid record ID.');
    const record = await model.findById(id);
    if (!record) fail('Record not found.', 404);
    return record;
}

async function checkReferences(model, id) {
    // Prevent removal of records still referenced by another module.
    for (const config of Object.values(modules)) {
        for (const [field, referenced] of Object.entries(config.relations || {})) {
            if (referenced === model && await config.model.exists({ [field]: id })) {
                fail('This record is used by another module. Remove the related records first.', 409);
            }
        }
    }

    if (model === Employee && await User.exists({ employee: id })) {
        fail('This employee has a linked login account.', 409);
    }
}

router.use(authenticate);

for (const [name, config] of Object.entries(modules)) {
    const readRoles = config.read || ['admin'];
    const writeRoles = config.write || ['admin'];
    const collection = '/' + name;
    const employeeSubmissions = ['leaves', 'concerns'].includes(name);

    router.get(collection, allowRoles(...readRoles), asyncHandler(async (req, res) => {
        let filter = {};
        if (req.user.role === 'employee') {
            if (!req.user.employee) return res.json([]);
            filter = { employee: req.user.employee };
        }

        const records = await config.model.find(filter)
            .populate(config.populate || [])
            .sort({ createdAt: -1 })
            .lean();

        res.json(records);
    }));

    router.post(collection, allowRoles(...writeRoles, ...(employeeSubmissions ? ['employee'] : [])),
        asyncHandler(async (req, res) => {
            let data = pick(req.body, config.fields);

            if (req.user.role === 'employee') {
                if (!req.user.employee) fail('Your account is not linked to an employee.', 403);
                data = name === 'leaves'
                    ? pick(req.body, ['type', 'startDate', 'endDate', 'reason'])
                    : pick(req.body, ['subject', 'message']);
                data.employee = req.user.employee;
            }

            await validateRelations(data, config.relations);
            const record = await config.model.create(data);
            res.status(201).json(record);
        }));

    router.put(collection + '/:id', allowRoles(...writeRoles),
        asyncHandler(async (req, res) => {
            const record = await getRecord(config.model, req.params.id);
            record.set(pick(req.body, config.fields));
            await validateRelations(record, config.relations);
            await record.save();
            res.json(record);
        }));

    router.delete(collection + '/:id', allowRoles(...writeRoles),
        asyncHandler(async (req, res) => {
            const record = await getRecord(config.model, req.params.id);
            await checkReferences(config.model, record._id);
            await record.deleteOne();
            res.json({ message: 'Record deleted.' });
        }));
}

// Separate account administration. Password hashes are excluded from queries.
router.get('/users', allowRoles('admin'), asyncHandler(async (req, res) => {
    res.json(await User.find().populate('employee', 'employeeId name').sort({ createdAt: -1 }));
}));

router.post('/users', allowRoles('admin'), asyncHandler(async (req, res) => {
    const { name, email, password, role, employee } = req.body;
    if (typeof password !== 'string' || password.length < 12 || Buffer.byteLength(password) > 72) {
        fail('Password must be at least 12 characters and at most 72 bytes.');
    }

    if (!['admin', 'payroll', 'employee'].includes(role)) fail('Select a valid role.');
    if (role === 'employee') await validateRelations({ employee }, { employee: Employee });
    const user = await User.create({
        name, email, role,
        employee: role === 'employee' ? employee : null,
        passwordHash: await bcrypt.hash(password, 12)
    });

    res.status(201).json({ _id: user.id, name: user.name, email: user.email, role: user.role });
}));

router.delete('/users/:id', allowRoles('admin'), asyncHandler(async (req, res) => {
    if (req.user.id === req.params.id) fail('You cannot remove your own account.', 409);
    const user = await getRecord(User, req.params.id);
    await user.deleteOne();
    res.json({ message: 'Account removed.' });
}));

export default router;
