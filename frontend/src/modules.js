import {
    Users, Wallet, CalendarDays, MessageSquare, Truck, PackageSearch,
    Boxes, ClipboardList, ListChecks, MessageCircle, ShieldCheck
} from 'lucide-react';

const field = (key, label, type = 'text', extra = {}) => ({ key, label, type, ...extra });
const choice = (key, label, options) => field(key, label, 'select', { options });
const reference = (key, label, source) => field(key, label, 'reference', { source });
const money = (key, label) => field(key, label, 'number', { step: '0.01', money: true });
const date = (key, label) => field(key, label, 'date');
const status = options => choice('status', 'Status', options);
const workforce = ['admin', 'payroll'];
const employeeAccess = [...workforce, 'employee'];

export const modules = {
    employees: {
        title: 'Employees', singular: 'employee', icon: Users, group: 'Workforce',
        description: 'Manage employee profiles, departments and salary information.',
        roles: workforce, writers: ['admin'],
        fields: [
            field('employeeId', 'Employee ID'), field('name', 'Full name'),
            field('email', 'Email address', 'email'), field('phone', 'Phone', 'tel', { optional: true }),
            field('department', 'Department'), field('designation', 'Designation'),
            date('joinedDate', 'Joining date'), money('basicSalary', 'Basic salary'),
            status(['Active', 'Inactive'])
        ],
        columns: ['employeeId', 'name', 'department', 'designation', 'basicSalary', 'status']
    },
    payroll: {
        title: 'Payroll', singular: 'salary record', icon: Wallet, group: 'Workforce',
        description: 'Calculate monthly salaries, review payments and export payroll reports.',
        roles: employeeAccess, writers: workforce,
        fields: [
            reference('employee', 'Employee', 'employees'), field('month', 'Salary month', 'month'),
            money('basicSalary', 'Basic salary'), money('allowances', 'Allowances'),
            money('overtime', 'Overtime pay'), money('deductions', 'Deductions'),
            status(['Draft', 'Paid'])
        ],
        columns: ['employee', 'month', 'basicSalary', 'allowances', 'overtime',
            'deductions', 'grossSalary', 'netSalary', 'status'],
        labels: { grossSalary: 'Gross salary', netSalary: 'Net salary' }
    },
    leaves: {
        title: 'Leave requests', singular: 'leave request', icon: CalendarDays, group: 'Workforce',
        description: 'Submit medical or annual leave and track approval decisions.',
        roles: employeeAccess, writers: workforce, employeeCreate: true,
        fields: [
            reference('employee', 'Employee', 'employees'), choice('type', 'Leave type', ['Medical', 'Annual', 'Other']),
            date('startDate', 'Start date'), date('endDate', 'End date'),
            field('reason', 'Reason', 'textarea'), status(['Pending', 'Approved', 'Rejected'])
        ],
        employeeFields: ['type', 'startDate', 'endDate', 'reason'],
        columns: ['employee', 'type', 'startDate', 'endDate', 'reason', 'status']
    },
    concerns: {
        title: 'Salary concerns', singular: 'salary concern', icon: MessageSquare, group: 'Workforce',
        description: 'Track employee salary questions and payroll responses.',
        roles: employeeAccess, writers: workforce, employeeCreate: true,
        fields: [
            reference('employee', 'Employee', 'employees'), field('subject', 'Subject'),
            field('message', 'Message', 'textarea'), field('response', 'Response', 'textarea', { optional: true }),
            status(['Open', 'Resolved'])
        ],
        employeeFields: ['subject', 'message'],
        columns: ['employee', 'subject', 'message', 'response', 'status']
    },
    suppliers: {
        title: 'Suppliers', singular: 'supplier', icon: Truck, group: 'Operations',
        description: 'Keep supplier and material sourcing information up to date.',
        fields: [
            field('name', 'Supplier name'), field('contactPerson', 'Contact person'),
            field('email', 'Email', 'email', { optional: true }), field('phone', 'Phone', 'tel', { optional: true }),
            field('material', 'Supplied material'), status(['Active', 'Inactive'])
        ],
        columns: ['name', 'contactPerson', 'email', 'phone', 'material', 'status']
    },
    materials: {
        title: 'Inventory', singular: 'material', icon: Boxes, group: 'Operations',
        description: 'Track raw materials, stock quantities and reorder thresholds.',
        fields: [
            field('code', 'Material code'), field('name', 'Material name'), field('category', 'Category'),
            reference('supplier', 'Supplier', 'suppliers'), field('quantity', 'In stock', 'number'),
            choice('unit', 'Unit', ['Metres', 'Kg', 'Pieces', 'Rolls']),
            field('reorderLevel', 'Reorder level', 'number'), money('unitCost', 'Unit cost')
        ],
        columns: ['code', 'name', 'supplier', 'quantity', 'unit', 'reorderLevel', 'unitCost']
    },
    orders: {
        title: 'Orders', singular: 'order', icon: ClipboardList, group: 'Operations',
        description: 'Manage customer orders and monitor production deadlines.',
        fields: [
            field('orderNumber', 'Order number'), field('customer', 'Customer'),
            field('product', 'Product'), field('quantity', 'Quantity', 'number', { min: 1 }),
            money('unitPrice', 'Unit price'), date('dueDate', 'Due date'),
            status(['Pending', 'In Production', 'Ready', 'Completed', 'Cancelled'])
        ],
        columns: ['orderNumber', 'customer', 'product', 'quantity', 'total', 'dueDate', 'status'],
        labels: { total: 'Order total' }
    },
    tasks: {
        title: 'Production tasks', singular: 'task', icon: ListChecks, group: 'Operations',
        description: 'Assign production work to employees and track progress.',
        fields: [
            field('title', 'Task title'), reference('employee', 'Assigned employee', 'employees'),
            reference('order', 'Order', 'orders'), date('dueDate', 'Due date'),
            choice('priority', 'Priority', ['Normal', 'High', 'Urgent']),
            status(['Pending', 'In Progress', 'Completed'])
        ],
        columns: ['title', 'employee', 'order', 'dueDate', 'priority', 'status']
    },
    deliveries: {
        title: 'Deliveries', singular: 'delivery', icon: PackageSearch, group: 'Operations',
        description: 'Schedule dispatches and follow customer delivery progress.',
        fields: [
            reference('order', 'Order', 'orders'), field('destination', 'Destination', 'textarea', { optional: true }),
            field('driver', 'Driver'), field('vehicle', 'Vehicle number'),
            date('deliveryDate', 'Delivery date'), status(['Scheduled', 'Dispatched', 'Delivered'])
        ],
        columns: ['order', 'destination', 'driver', 'vehicle', 'deliveryDate', 'status']
    },
    feedback: {
        title: 'Customer feedback', singular: 'feedback record', icon: MessageCircle, group: 'Operations',
        description: 'Record customer feedback and review service quality.',
        fields: [
            field('customer', 'Customer'), field('email', 'Email', 'email', { optional: true }),
            field('message', 'Feedback', 'textarea'), field('rating', 'Rating (1–5)', 'number', { min: 1, max: 5 }),
            status(['New', 'Reviewed'])
        ],
        columns: ['customer', 'email', 'message', 'rating', 'status']
    },
    users: {
        title: 'User accounts', singular: 'user account', icon: ShieldCheck, group: 'Administration',
        noEdit: true,
        description: 'Create role-based accounts for administrators, payroll managers and employees.',
        fields: [
            field('name', 'Full name'), field('email', 'Email address', 'email'),
            field('password', 'Password', 'password', { minLength: 12 }),
            choice('role', 'Role', ['employee', 'payroll', 'admin']),
            reference('employee', 'Employee', 'employees')
        ],
        columns: ['name', 'email', 'role', 'employee']
    }
};

export function visibleModules(role) {
    return Object.entries(modules).filter(([, module]) =>
        (module.roles || ['admin']).includes(role)
    );
}

export function referenceLabel(value) {
    if (!value || typeof value !== 'object') return '';
    return [value.employeeId || value.orderNumber, value.name || value.product].filter(Boolean).join(' · ');
}

export function currency(value) {
    return new Intl.NumberFormat('en-LK', {
        style: 'currency', currency: 'LKR', minimumFractionDigits: 2
    }).format(Number(value) || 0);
}

export function displayValue(key, value) {
    if (value === null || value === undefined || value === '') return '—';
    if (typeof value === 'object') return referenceLabel(value) || '—';
    if (['basicSalary', 'allowances', 'overtime', 'deductions', 'grossSalary',
        'netSalary', 'unitPrice', 'unitCost', 'total'].includes(key)) return currency(value);
    return String(value);
}

export function columnLabel(module, key) {
    return module.labels?.[key] || module.fields.find(field => field.key === key)?.label || key;
}
