import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDatabase } from './config/database.js';
import {
    Employee, User, Payroll, Leave, Concern, Supplier, Material,
    Order, Task, Delivery, Feedback
} from './models/index.js';

// Fictional records for screenshots and local demonstrations.
// No existing documents are updated or deleted.
const staff = [
    ['Tharushi Jayasinghe', 'Production', 'Sewing Operator', 62500],
    ['Dineth Fernando', 'Production', 'Machine Technician', 83500],
    ['Sewmini Rajapaksha', 'Quality Assurance', 'Quality Inspector', 71500],
    ['Kasun Bandara', 'Warehouse', 'Inventory Assistant', 58000],
    ['Ruwani Karunaratne', 'Human Resources', 'HR Executive', 92500],
    ['Sahan Wijesinghe', 'Logistics', 'Dispatch Coordinator', 76500],
    ['Isuri Rathnayake', 'Production', 'Pattern Maker', 79000],
    ['Chamod Gunasekara', 'Maintenance', 'Maintenance Technician', 88000],
    ['Nethmi Abeysekara', 'Finance', 'Accounts Assistant', 67000],
    ['Kavishka Dissanayake', 'Production', 'Cutting Operator', 61000],
    ['Hiruni Madushani', 'Quality Assurance', 'Quality Supervisor', 96000],
    ['Pasindu Samarakoon', 'Warehouse', 'Stores Supervisor', 85000],
    ['Dilini Herath', 'Production', 'Line Supervisor', 99000],
    ['Yasiru Ekanayake', 'Logistics', 'Delivery Assistant', 57000],
    ['Sanduni Wickramasinghe', 'Design', 'Textile Designer', 105000],
    ['Avishka Peris', 'Production', 'Knitting Operator', 68000],
    ['Sachini Amarasinghe', 'Human Resources', 'HR Assistant', 65000],
    ['Dulaj Pathirana', 'Maintenance', 'Electrical Technician', 90500],
    ['Imasha Kumari', 'Quality Assurance', 'Lab Technician', 74000],
    ['Ravindu Senanayake', 'Warehouse', 'Stock Controller', 78000],
    ['Piyumi Weerasinghe', 'Finance', 'Payroll Assistant', 72000],
    ['Malith Ranasinghe', 'Production', 'Finishing Operator', 64000],
    ['Anuki Mendis', 'Design', 'Product Development Assistant', 76000],
    ['Shehan Jayawardena', 'Logistics', 'Transport Supervisor', 92000]
];

// Supplier, material, category, unit, purchase cost, opening stock, threshold.
const supplies = [
    ['Silverloom Fibres', 'Organic Cotton Jersey', 'Fabric', 'Metres', 680, 850, 200],
    ['Hillweave Textiles', 'Cotton Twill', 'Fabric', 'Metres', 740, 920, 250],
    ['Bluefern Mills', 'Denim Fabric', 'Fabric', 'Metres', 1250, 375, 150],
    ['Sunthread Supply', 'Polyester Sewing Thread', 'Accessories', 'Rolls', 285, 32, 75],
    ['Pearlwarp Materials', 'Linen Blend', 'Fabric', 'Metres', 960, 510, 100],
    ['Cedarstitch Traders', 'Elastic Tape', 'Accessories', 'Metres', 95, 45, 100],
    ['Moonweft Fabric Co.', 'Viscose Crepe', 'Fabric', 'Metres', 820, 630, 180],
    ['Oakloom Components', 'Metal Zippers', 'Accessories', 'Pieces', 85, 1200, 200],
    ['Indigofield Supply', 'Polyester Interlock', 'Fabric', 'Metres', 610, 790, 200],
    ['Amberneedle Goods', 'Plastic Buttons', 'Accessories', 'Pieces', 18, 1800, 300],
    ['Cloudweave Trading', 'Fleece Fabric', 'Fabric', 'Metres', 1050, 210, 100],
    ['Jadefiber Materials', 'Cotton Rib Knit', 'Fabric', 'Metres', 720, 80, 120],
    ['Riverwarp Fabrics', 'Poplin Cotton', 'Fabric', 'Metres', 650, 1350, 300],
    ['Honeythread Co.', 'Woven Labels', 'Packaging', 'Pieces', 24, 2400, 500],
    ['Asterloom Textiles', 'Brushed Flannel', 'Fabric', 'Metres', 890, 435, 120],
    ['Coralstitch Supply', 'Fusible Interlining', 'Fabric', 'Metres', 430, 95, 150],
    ['Mossweft Resources', 'Polyester Staple Fibre', 'Raw Fibre', 'Kg', 540, 420, 100],
    ['Dawnloom Yarns', 'Cotton Yarn', 'Yarn', 'Kg', 780, 280, 100],
    ['Everneedle Trading', 'Embroidery Thread', 'Accessories', 'Rolls', 320, 160, 60],
    ['Tealwarp Supply', 'Recycled Polyester Yarn', 'Yarn', 'Kg', 670, 75, 90],
    ['Ivoryloom Materials', 'Care Instruction Tags', 'Packaging', 'Pieces', 15, 950, 250],
    ['Pineweave Packaging', 'Carton Boxes', 'Packaging', 'Pieces', 195, 65, 100],
    ['Marigold Fabric Co.', 'Satin Fabric', 'Fabric', 'Metres', 1150, 525, 130],
    ['Lotusneedle Supplies', 'Drawstring Cord', 'Accessories', 'Metres', 110, 300, 80]
];

const customers = [
    ['Cove Apparel Studio', 'Cotton polo shirts', 420, 1850, 'Colombo'],
    ['Luma Retail House', 'Women’s linen blouses', 280, 2350, 'Kandy'],
    ['Bayside Outfitters', 'Denim jackets', 160, 5200, 'Galle'],
    ['Fernway Uniforms', 'School uniforms', 560, 2100, 'Kurunegala'],
    ['Northstar Activewear', 'Performance T-shirts', 720, 1450, 'Negombo'],
    ['Meadow Clothing Co.', 'Cotton shorts', 340, 1650, 'Matara'],
    ['Vista Wear Studio', 'Office shirts', 310, 2450, 'Colombo'],
    ['Solace Home Goods', 'Cotton pillowcases', 480, 950, 'Dambulla'],
    ['Harborline Fashion', 'Linen trousers', 210, 3200, 'Kalutara'],
    ['Saffron Retail', 'Casual dresses', 180, 3650, 'Ratnapura'],
    ['Mistral Workwear', 'Factory coveralls', 370, 4200, 'Biyagama'],
    ['Juniper Kidswear', 'Children’s T-shirts', 650, 1100, 'Kegalle'],
    ['Mosaic Basics', 'Plain cotton tees', 850, 1200, 'Moratuwa'],
    ['Arclight Sports', 'Training shorts', 440, 1800, 'Panadura'],
    ['Stillwater Apparel', 'Fleece hoodies', 250, 3250, 'Nuwara Eliya'],
    ['Willow Uniforms', 'Hospital uniforms', 320, 2900, 'Anuradhapura'],
    ['Petal & Pine Fashion', 'Viscose skirts', 190, 2500, 'Badulla'],
    ['Trailhead Clothing', 'Outdoor vests', 230, 2750, 'Ella'],
    ['Cloudline Interiors', 'Curtain panels', 145, 3900, 'Gampaha'],
    ['Orchid Retail Studio', 'Satin blouses', 260, 2950, 'Jaffna'],
    ['Maple Apparel House', 'Cotton joggers', 390, 2600, 'Wattala'],
    ['Bridgeway Workwear', 'Warehouse uniforms', 360, 2200, 'Piliyandala'],
    ['Nova Kids Studio', 'Kids’ pajama sets', 310, 1950, 'Homagama'],
    ['Seabreeze Resort Wear', 'Linen beach shirts', 275, 2850, 'Bentota']
];

const leaveReasons = [
    ['Medical', 'Medical appointment and recovery.'],
    ['Annual', 'Personal family commitments.'],
    ['Medical', 'Rest advised following a medical consultation.'],
    ['Other', 'Attend a scheduled personal appointment.'],
    ['Annual', 'Planned family holiday.'],
    ['Medical', 'Short recovery period requested.'],
    ['Annual', 'Attend a family event.'],
    ['Other', 'Personal administrative appointment.']
];

const salaryConcerns = [
    ['Overtime allowance', 'Please verify the recorded overtime hours.', 'Overtime entries checked against the approved schedule.'],
    ['Monthly salary breakdown', 'Please clarify the components of this month’s salary.', 'The salary breakdown has been reviewed and explained.'],
    ['Transport allowance', 'Please confirm the applicable transport allowance.', 'The transport allowance has been verified.'],
    ['Salary payment status', 'Could you confirm whether the payment record is updated?', 'The payment status has been reviewed.'],
    ['Attendance deduction', 'Please review the deduction recorded for attendance.', 'Attendance records were checked and the deduction explained.'],
    ['Shift allowance', 'Please confirm the allowance for the additional shift.', 'Shift records have been reviewed.'],
    ['Payslip information', 'Please clarify the amount shown on my salary record.', 'The salary record has been checked.'],
    ['Allowance review', 'Could you review the allowance for my current assignment?', 'The allowance for the assignment has been reviewed.']
];

const taskTitles = [
    'Prepare fabric cutting schedule', 'Inspect incoming fabric rolls',
    'Complete sewing batch', 'Review stitching quality',
    'Prepare pattern and markers', 'Check finishing measurements',
    'Sort and label garment pieces', 'Prepare packed garments for dispatch'
];

const feedbackMessages = [
    'Fabric quality meets our expectations. The stitching is consistent.',
    'Order arrived in good condition. Please maintain the same quality.',
    'Good workmanship and neat finishing.',
    'Packaging was organized and the product matched the sample.',
    'Please improve the response time for order updates.',
    'Sizing and material were accurate. Thank you.',
    'A few labels needed adjustment, but overall quality was good.',
    'The fabric colour and finish were as requested.'
];

const drivers = [
    'Nimal Jayasuriya', 'Pradeep Silva', 'Roshan Perera', 'Lahiru Fernando',
    'Madura Bandara', 'Suranga Weerakoon'
];

const counts = new Map();
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const expectedDb = args.find(arg => arg.startsWith('--confirm-db='))?.split('=').slice(1).join('=');

function number(index) {
    return String(index + 101).padStart(3, '0');
}

function dateFromToday(offset) {
    const day = new Date();
    day.setUTCDate(day.getUTCDate() + offset);
    return day.toISOString().slice(0, 10);
}

function monthFromToday(offset) {
    const day = new Date();
    day.setUTCDate(1);
    day.setUTCMonth(day.getUTCMonth() + offset);
    return day.toISOString().slice(0, 7);
}

async function add(model, filter, data) {
    const counter = counts.get(model.modelName) || { added: 0, skipped: 0 };

    if (!dryRun) {
        const current = await model.findOne(filter);
        if (current) {
            counter.skipped++;
            counts.set(model.modelName, counter);
            return current;
        }
    }

    const record = new model(data);
    await record.validate();
    if (!dryRun) {
        await record.save();
    }

    counter.added++;
    counts.set(model.modelName, counter);
    return record;
}

async function seed() {
    let passwordHash = 'dry-run-placeholder-not-a-real-password';

    if (!dryRun) {
        if (!expectedDb) {
            throw new Error('Use --confirm-db=YOUR_DEMO_DATABASE_NAME to confirm the destination.');
        }
        if (process.env.NODE_ENV === 'production') {
            throw new Error('Demo seeding is disabled in production.');
        }
        const password = process.env.SEED_PASSWORD || '';
        if (password.length < 12 || Buffer.byteLength(password) > 72) {
            throw new Error('Set SEED_PASSWORD in .env (at least 12 characters, at most 72 bytes).');
        }

        await connectDatabase();
        if (mongoose.connection.name !== expectedDb) {
            throw new Error('Database name does not match the confirmed demo database. No records were added.');
        }
        await Promise.all([Employee.init(), User.init(), Payroll.init(), Material.init(), Order.init()]);
        passwordHash = await bcrypt.hash(password, 12);
    }

    // Workforce: 24 employees, 24 logins, 24 leaves, 24 concerns,
    // and three months of salary history for each employee.
    const employees = [];
    for (let i = 0; i < staff.length; i++) {
        const [name, department, designation, basicSalary] = staff[i];
        const id = number(i);
        const email = 'demo.employee.' + id + '@example.test';
        const employee = await add(Employee, { employeeId: 'DEMO-EMP-' + id }, {
            employeeId: 'DEMO-EMP-' + id,
            name, email, phone: '',
            department, designation,
            joinedDate: dateFromToday(-365 - i * 21),
            basicSalary,
            status: i === 20 || i === 23 ? 'Inactive' : 'Active'
        });
        employees.push(employee);

        // Do not overwrite accounts or create an additional privileged user.
        await add(User, { $or: [{ email }, { employee: employee._id }] }, {
            name: employee.name, email, passwordHash,
            role: 'employee', employee: employee._id
        });

        for (let offset = -2; offset <= 0; offset++) {
            const month = monthFromToday(offset);
            const overtime = 1800 + (i % 7) * 850;
            const allowances = 3500 + (i % 5) * 1000;
            const deductions = 1250 + (i % 4) * 450;
            await add(Payroll, { employee: employee._id, month }, {
                employee: employee._id, month,
                basicSalary: employee.basicSalary,
                allowances, overtime, deductions,
                status: offset < 0 || i % 4 === 0 ? 'Paid' : 'Draft'
            });
        }

        const [type, reason] = leaveReasons[i % leaveReasons.length];
        const leaveStart = dateFromToday(-14 + i);
        const leaveEnd = dateFromToday(-14 + i + (type === 'Annual' ? 2 : 0));
        const leaveReason = reason + ' [Demo ' + id + ']';
        const leaveStatus = ['Pending', 'Approved', 'Approved', 'Rejected'][i % 4];
        await add(Leave, { employee: employee._id, reason: leaveReason }, {
            employee: employee._id, type, startDate: leaveStart, endDate: leaveEnd,
            reason: leaveReason, status: leaveStatus
        });

        const [subject, message, response] = salaryConcerns[i % salaryConcerns.length];
        const concernStatus = i % 3 === 0 ? 'Open' : 'Resolved';
        await add(Concern, { employee: employee._id, subject }, {
            employee: employee._id, subject, message,
            response: concernStatus === 'Resolved' ? response : '',
            status: concernStatus
        });
    }

    // Procurement: each material points to its supplier.
    for (let i = 0; i < supplies.length; i++) {
        const [name, material, category, unit, unitCost, quantity, reorderLevel] = supplies[i];
        const id = number(i);
        const supplierName = name + ' (Demo)';
        const supplier = await add(Supplier, { name: supplierName }, {
            name: supplierName, contactPerson: staff[(i + 5) % staff.length][0],
            email: 'demo.supplier.' + id + '@example.test', phone: '',
            material, status: i === 20 || i === 23 ? 'Inactive' : 'Active'
        });

        await add(Material, { code: 'DEMO-MAT-' + id }, {
            code: 'DEMO-MAT-' + id, name: material, category,
            supplier: supplier._id, quantity, unit, reorderLevel, unitCost
        });
    }

    // Orders, tasks, delivery records and feedback share customer/order references.
    // Statuses are deliberately varied but consistent across related records.
    const orderStages = [
        { order: 'Pending', task: 'Pending', delivery: 'Scheduled' },
        { order: 'In Production', task: 'In Progress', delivery: 'Scheduled' },
        { order: 'Ready', task: 'Completed', delivery: 'Dispatched' },
        { order: 'Completed', task: 'Completed', delivery: 'Delivered' }
    ];

    for (let i = 0; i < customers.length; i++) {
        const [name, product, quantity, unitPrice, city] = customers[i];
        const id = number(i);
        const customer = name + ' (Demo)';
        const stage = orderStages[i % orderStages.length];
        const dueDate = dateFromToday(stage.order === 'Completed' ? -i - 1 : i + 2);
        const order = await add(Order, { orderNumber: 'DEMO-ORD-' + id }, {
            orderNumber: 'DEMO-ORD-' + id, customer, product, quantity, unitPrice,
            dueDate, status: stage.order
        });

        const title = taskTitles[i % taskTitles.length] + ' — ' + order.orderNumber;
        await add(Task, { title, order: order._id }, {
            title, employee: employees[i % 20]._id, order: order._id,
            dueDate, priority: ['Normal', 'High', 'Urgent', 'Normal'][i % 4],
            status: stage.task
        });

        await add(Delivery, { order: order._id }, {
            order: order._id, destination: city + ' (Demo)',
            driver: drivers[i % drivers.length], vehicle: 'DEMO-V-' + id,
            deliveryDate: dueDate, status: stage.delivery
        });

        const message = feedbackMessages[i % feedbackMessages.length];
        await add(Feedback, { customer, message }, {
            customer, email: 'demo.customer.' + id + '@example.test',
            message, rating: [5, 4, 5, 4, 3, 5, 4, 5][i % 8],
            status: i % 3 === 0 ? 'New' : 'Reviewed'
        });
    }

    console.log(dryRun ? 'Dry run: all fictional records passed schema validation.' : 'Demo seeding completed.');
    console.table(Array.from(counts, ([section, count]) => ({ section, ...count })));
    console.log(dryRun ? 'No database connection or writes were made.' : 'Existing records were not modified or deleted.');
}

seed()
    .catch(error => {
        console.error('Demo seed failed:', error.name, error.code || '');
        if (error.name === 'Error' && !error.message.includes('mongodb')) {
            console.error(error.message);
        }
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
