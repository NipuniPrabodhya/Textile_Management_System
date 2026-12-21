import test from 'node:test';
import assert from 'node:assert/strict';
import { Payroll, Leave, Order } from '../src/models/index.js';

const id = '507f1f77bcf86cd799439011';

test('payroll validation calculates salary and ignores supplied totals', async () => {
    const payroll = new Payroll({
        employee: id, month: '2026-12', basicSalary: 65000,
        allowances: 5000, overtime: 3500, deductions: 2000, netSalary: 1
    });
    await payroll.validate();
    assert.equal(payroll.grossSalary, 73500);
    assert.equal(payroll.netSalary, 71500);
});

test('invalid deductions and invalid month are rejected', async () => {
    await assert.rejects(new Payroll({
        employee: id, month: '2026-13', basicSalary: 1, deductions: 2
    }).validate(), /Deductions cannot exceed gross salary/);
});

test('leave date range and calendar date are validated', async () => {
    await assert.rejects(new Leave({
        employee: id, startDate: '2026-12-10', endDate: '2026-12-09', reason: 'Medical'
    }).validate(), /End date cannot be before/);
    await assert.rejects(new Leave({
        employee: id, startDate: '2026-02-29', endDate: '2026-03-01', reason: 'Medical'
    }).validate(), /valid date/);
});

test('order total is calculated from quantity and price', async () => {
    const order = new Order({
        orderNumber: 'ORD-X', customer: 'Demo', product: 'Cotton',
        quantity: 3, unitPrice: 20.25, dueDate: '2026-12-30'
    });
    await order.validate();
    assert.equal(order.total, 60.75);
});
