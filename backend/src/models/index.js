import mongoose from 'mongoose';
import { calculatePayroll } from '../services/payroll.js';

const { Schema, model } = mongoose;
const options = { timestamps: true };
const requiredText = { type: String, required: true, trim: true, maxlength: 180 };
const optionalText = { type: String, trim: true, maxlength: 2000, default: '' };
const amount = { type: Number, min: 0, max: 1000000000, default: 0 };
const integer = {
    type: Number, required: true, min: 0, max: 1000000000,
    validate: Number.isInteger
};
const ref = name => ({ type: Schema.Types.ObjectId, ref: name, required: true });
const status = (values, defaultValue = values[0]) => ({
    type: String, enum: values, default: defaultValue, required: true
});
const date = {
    type: String, required: true,
    validate: {
        validator: value => /^\d{4}-\d{2}-\d{2}$/.test(value) &&
            Number.isFinite(Date.parse(value)) &&
            new Date(value).toISOString().slice(0, 10) === value,
        message: 'Enter a valid date.'
    }
};

const employeeSchema = new Schema({
    employeeId: { ...requiredText, unique: true, uppercase: true },
    name: requiredText,
    email: {
        ...requiredText, unique: true, lowercase: true,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    phone: optionalText,
    department: requiredText,
    designation: requiredText,
    joinedDate: date,
    basicSalary: { ...amount, required: true },
    status: status(['Active', 'Inactive'])
}, options);

const userSchema = new Schema({
    name: requiredText,
    email: {
        ...requiredText, unique: true, lowercase: true,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    passwordHash: { type: String, required: true, select: false },
    role: status(['admin', 'payroll', 'employee'], 'employee'),
    employee: { type: Schema.Types.ObjectId, ref: 'Employee', default: null }
}, options);
userSchema.index({ employee: 1 }, {
    unique: true,
    partialFilterExpression: { employee: { $type: 'objectId' } }
});

const payrollSchema = new Schema({
    employee: ref('Employee'),
    month: { type: String, required: true, match: /^\d{4}-(0[1-9]|1[0-2])$/ },
    basicSalary: { ...amount, required: true },
    allowances: amount,
    overtime: amount,
    deductions: amount,
    grossSalary: amount,
    netSalary: amount,
    status: status(['Draft', 'Paid'])
}, options);

payrollSchema.index({ employee: 1, month: 1 }, { unique: true });
payrollSchema.pre('validate', function () {
    try {
        Object.assign(this, calculatePayroll(
            this.basicSalary, this.allowances, this.overtime, this.deductions
        ));
    } catch (error) {
        this.invalidate('netSalary', error.message);
    }
});

const leaveSchema = new Schema({
    employee: ref('Employee'),
    type: status(['Medical', 'Annual', 'Other']),
    startDate: date,
    endDate: date,
    reason: requiredText,
    status: status(['Pending', 'Approved', 'Rejected'])
}, options);
leaveSchema.pre('validate', function () {
    if (this.endDate < this.startDate) {
        this.invalidate('endDate', 'End date cannot be before start date.');
    }
});

const concernSchema = new Schema({
    employee: ref('Employee'),
    subject: requiredText,
    message: { ...requiredText, maxlength: 2000 },
    response: optionalText,
    status: status(['Open', 'Resolved'])
}, options);

const supplierSchema = new Schema({
    name: requiredText,
    contactPerson: requiredText,
    email: optionalText,
    phone: optionalText,
    material: requiredText,
    status: status(['Active', 'Inactive'])
}, options);

const materialSchema = new Schema({
    code: { ...requiredText, unique: true, uppercase: true },
    name: requiredText,
    category: requiredText,
    supplier: ref('Supplier'),
    quantity: integer,
    unit: status(['Metres', 'Kg', 'Pieces', 'Rolls']),
    reorderLevel: integer,
    unitCost: amount
}, options);

const orderSchema = new Schema({
    orderNumber: { ...requiredText, unique: true, uppercase: true },
    customer: requiredText,
    product: requiredText,
    quantity: { ...integer, min: 1 },
    unitPrice: { ...amount, required: true },
    total: amount,
    dueDate: date,
    status: status(['Pending', 'In Production', 'Ready', 'Completed', 'Cancelled'])
}, options);
orderSchema.pre('validate', function () {
    this.total = Math.round(this.unitPrice * 100) * this.quantity / 100;
});

const taskSchema = new Schema({
    title: requiredText,
    employee: ref('Employee'),
    order: ref('Order'),
    dueDate: date,
    priority: status(['Normal', 'High', 'Urgent']),
    status: status(['Pending', 'In Progress', 'Completed'])
}, options);

const deliverySchema = new Schema({
    order: ref('Order'),
    destination: optionalText,
    driver: requiredText,
    vehicle: requiredText,
    deliveryDate: date,
    status: status(['Scheduled', 'Dispatched', 'Delivered'])
}, options);

const feedbackSchema = new Schema({
    customer: requiredText,
    email: optionalText,
    message: { ...requiredText, maxlength: 2000 },
    rating: { ...integer, min: 1, max: 5 },
    status: status(['New', 'Reviewed'])
}, options);

export const Employee = model('Employee', employeeSchema);
export const User = model('User', userSchema);
export const Payroll = model('Payroll', payrollSchema);
export const Leave = model('Leave', leaveSchema);
export const Concern = model('Concern', concernSchema);
export const Supplier = model('Supplier', supplierSchema);
export const Material = model('Material', materialSchema);
export const Order = model('Order', orderSchema);
export const Task = model('Task', taskSchema);
export const Delivery = model('Delivery', deliverySchema);
export const Feedback = model('Feedback', feedbackSchema);
