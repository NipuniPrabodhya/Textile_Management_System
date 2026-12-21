import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDatabase } from './config/database.js';
import {
    Employee, User, Payroll, Leave, Concern, Supplier, Material,
    Order, Task, Delivery, Feedback
} from './models/index.js';

// Only add demo records that do not exist; never drop or reset a database.
async function add(model, filter, data) {
    return await model.findOne(filter) || await model.create(data);
}

async function seed() {
    const password = process.env.SEED_PASSWORD || '';
    if (password.length < 12 || Buffer.byteLength(password) > 72) {
        throw new Error('Set SEED_PASSWORD in backend/.env (12 characters minimum, 72 bytes maximum).');
    }

    await connectDatabase();
    await Promise.all([Employee.init(), User.init(), Payroll.init(), Material.init(), Order.init()]);
    const month = new Date().toISOString().slice(0, 7);
    const today = new Date().toISOString().slice(0, 10);
    const employee = await add(Employee, { employeeId: 'EMP-001' }, {
        employeeId: 'EMP-001', name: 'Amaya Perera', email: 'amaya@example.test',
        phone: '0710000001', department: 'Production', designation: 'Textile Operator',
        joinedDate: '2024-06-01', basicSalary: 65000, status: 'Active'
    });
    const second = await add(Employee, { employeeId: 'EMP-002' }, {
        employeeId: 'EMP-002', name: 'Kavindu Silva', email: 'kavindu@example.test',
        phone: '0710000002', department: 'Quality Assurance', designation: 'Quality Inspector',
        joinedDate: '2024-08-01', basicSalary: 78000
    });
    const passwordHash = await bcrypt.hash(password, 12);
    await add(User, { email: 'admin@example.test' }, {
        name: 'Demo Administrator', email: 'admin@example.test', passwordHash, role: 'admin'
    });
    await add(User, { email: 'payroll@example.test' }, {
        name: 'Payroll Manager', email: 'payroll@example.test', passwordHash, role: 'payroll'
    });
    await add(User, { email: 'amaya@example.test' }, {
        name: employee.name, email: employee.email, passwordHash, role: 'employee', employee: employee.id
    });
    for (const person of [employee, second]) {
        await add(Payroll, { employee: person.id, month }, {
            employee: person.id, month, basicSalary: person.basicSalary,
            allowances: 5000, overtime: 3500, deductions: 2000, status: 'Draft'
        });
    }
    await add(Leave, { employee: employee.id, startDate: today, type: 'Medical' }, {
        employee: employee.id, type: 'Medical', startDate: today, endDate: today,
        reason: 'Demo medical leave request.'
    });
    await add(Concern, { employee: employee.id, subject: 'Overtime allowance' }, {
        employee: employee.id, subject: 'Overtime allowance', message: 'Please confirm overtime for this month.'
    });
    const supplier = await add(Supplier, { name: 'Demo Cotton Supply' }, {
        name: 'Demo Cotton Supply', contactPerson: 'Sample Contact', material: 'Cotton'
    });
    await add(Material, { code: 'MAT-001' }, {
        code: 'MAT-001', name: 'Cotton fabric', category: 'Fabric', supplier: supplier.id,
        quantity: 420, unit: 'Metres', reorderLevel: 100, unitCost: 550
    });
    await add(Material, { code: 'MAT-002' }, {
        code: 'MAT-002', name: 'Sewing thread', category: 'Accessories', supplier: supplier.id,
        quantity: 25, unit: 'Rolls', reorderLevel: 50, unitCost: 180
    });
    const order = await add(Order, { orderNumber: 'ORD-001' }, {
        orderNumber: 'ORD-001', customer: 'Demo Apparel Co.', product: 'Cotton shirts',
        quantity: 120, unitPrice: 1800, dueDate: today, status: 'In Production'
    });
    await add(Task, { title: 'Inspect fabric batch' }, {
        title: 'Inspect fabric batch', order: order.id, employee: second.id, dueDate: today,
        priority: 'High', status: 'In Progress'
    });
    await add(Delivery, { order: order.id }, {
        order: order.id, destination: 'Colombo (demo)', driver: 'Sample Driver',
        vehicle: 'DEMO-01', deliveryDate: today
    });
    await add(Feedback, { customer: 'Demo Apparel Co.' }, {
        customer: 'Demo Apparel Co.', message: 'Sample quality is good.', rating: 5
    });
    console.log('Demo records ready. Sign in using the emails in README.md and your SEED_PASSWORD.');
}

seed()
    .catch(error => {
    console.error('Seed failed:', error.name);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    process.exitCode = 1;
})
    .finally(() => mongoose.disconnect());
