import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePayroll } from '../src/services/payroll.js';

test('computes gross and net salary', () => {
    assert.deepEqual(calculatePayroll(65000, 5000, 3500, 2000), {
        grossSalary: 73500, netSalary: 71500
    });
});

test('uses integer cents to avoid floating point errors', () => {
    assert.deepEqual(calculatePayroll(0.1, 0.2, 0, 0.1), {
        grossSalary: 0.3, netSalary: 0.2
    });
});

test('rejects negative, missing and excessive deductions', () => {
    assert.throws(() => calculatePayroll(-1));
    assert.throws(() => calculatePayroll(undefined));
    assert.throws(() => calculatePayroll(100, 0, 0, 101));
    assert.throws(() => calculatePayroll(100, NaN));
});
