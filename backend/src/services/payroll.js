export function calculatePayroll(basic, allowances = 0, overtime = 0, deductions = 0) {
    const amounts = [basic, allowances, overtime, deductions];

    if (amounts.some(value => typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1000000000)) {
        throw new Error('Enter valid non-negative payment amounts.');
    }

    const [base, extra, ot, deducted] = amounts.map(value => Math.round(value * 100));
    const gross = base + extra + ot;

    if (deducted > gross) {
        throw new Error('Deductions cannot exceed gross salary.');
    }

    return {
        grossSalary: gross / 100,
        netSalary: (gross - deducted) / 100
    };
}
