import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Users, Wallet, CalendarDays, Boxes, ClipboardList, MessageSquare } from 'lucide-react';
import { api } from '../api.js';
import { currency, visibleModules, displayValue } from '../modules.js';

export default function Dashboard({ user, navigate }) {
    const [data, setData] = useState({});
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const month = new Date().toISOString().slice(0, 7);
    const monthLabel = new Date().toLocaleString('en-GB', { month: 'long', year: 'numeric' });

    useEffect(() => {
        const keys = visibleModules(user.role).map(([key]) => key).filter(key =>
            ['employees', 'payroll', 'leaves', 'concerns', 'materials', 'orders'].includes(key)
        );
        Promise.all(keys.map(async key => [key, await api(key)]))
            .then(results => setData(Object.fromEntries(results)))
            .catch(error => setError(error.message))
            .finally(() => setLoading(false));
    }, [user.role]);

    const payroll = (data.payroll || []).filter(item => item.month === month);
    const net = payroll.reduce((sum, item) => sum + item.netSalary, 0);
    const paid = payroll.filter(item => item.status === 'Paid').reduce((sum, item) => sum + item.netSalary, 0);
    const pending = (data.leaves || []).filter(item => item.status === 'Pending').length;
    const concerns = (data.concerns || []).filter(item => item.status === 'Open').length;
    const stats = [
        ...(user.role !== 'employee' ? [{ label: 'Active employees', value: (data.employees || []).filter(item => item.status === 'Active').length, icon: Users, page: 'employees' }] : []),
        { label: 'Net salary this month', value: currency(net), icon: Wallet, page: 'payroll' },
        { label: 'Pending leave requests', value: pending, icon: CalendarDays, page: 'leaves' },
        { label: 'Open salary concerns', value: concerns, icon: MessageSquare, page: 'concerns' },
        ...(user.role === 'admin' ? [
            { label: 'Low stock materials', value: (data.materials || []).filter(item => item.quantity <= item.reorderLevel).length, icon: Boxes, page: 'materials' },
            { label: 'Open orders', value: (data.orders || []).filter(item => !['Completed', 'Cancelled'].includes(item.status)).length, icon: ClipboardList, page: 'orders' }
        ] : [])
    ];

    return (
        <>
            <div className="page-heading"><div><h1>Overview</h1><p>Welcome back, {user.name.split(' ')[0]}. Here's your workspace overview.</p></div>
                <span className="date-label"><CalendarDays size={18} /> {monthLabel}</span></div>
            <section className="hero">
                <div><span className="hero-label">Payroll management</span><h2>Manage your workforce<br />with confidence.</h2>
                    <p>Access salary records, leave approvals and employee concerns in one place.</p>
                    <button className="button hero-button" onClick={() => navigate('payroll')}>Open payroll <ArrowUpRight size={18} /></button>
                </div>
                <div className="hero-decoration" aria-hidden="true"><div /><div /><div /></div>
            </section>
            {error && <div className="error">{error}</div>}
            <div className="stats-grid">
                {stats.map(item => <button className="stat-card stat-link" key={item.page} onClick={() => navigate(item.page)}>
                    <div className="stat-top"><span className="stat-icon"><item.icon size={20} /></span><ArrowUpRight size={17} /></div>
                    <span>{item.label}</span><strong>{loading || error ? '—' : item.value}</strong>
                </button>)}
            </div>
            <div className="dashboard-grid">
                <section className="panel">
                    <div className="panel-heading"><div><h2>Payroll overview</h2><p>{monthLabel}</p></div><Wallet size={21} /></div>
                    <div className="payroll-chart">
                        <div className="chart-ring" style={{ '--paid': net ? Math.min(100, paid / net * 100) + '%' : '0%' }}>
                            <div><span>Net salary</span><strong>{loading || error ? '—' : currency(net)}</strong></div>
                        </div>
                        <div className="chart-legend"><div><i className="dot paid-dot" />Paid <strong>{currency(paid)}</strong></div>
                            <div><i className="dot pending-dot" />Draft <strong>{currency(net - paid)}</strong></div></div>
                    </div>
                    <button className="text-button" onClick={() => navigate('payroll')}>View payroll records <ArrowUpRight size={16} /></button>
                </section>
                <section className="panel">
                    <div className="panel-heading"><div><h2>Recent leave requests</h2><p>Latest submissions</p></div><CalendarDays size={21} /></div>
                    {(data.leaves || []).slice(0, 5).map(item => <div className="activity" key={item._id}>
                        <div className="activity-icon"><CalendarDays size={18} /></div><div><strong>{displayValue('employee', item.employee)}</strong><span>{item.type} leave · {item.startDate}</span></div>
                        <span className={'status ' + item.status.toLowerCase()}>{item.status}</span>
                    </div>)}
                    {!data.leaves?.length && <p className="empty">{loading ? 'Loading…' : 'No leave requests found.'}</p>}
                    <button className="text-button" onClick={() => navigate('leaves')}>View leave requests <ArrowUpRight size={16} /></button>
                </section>
            </div>
        </>
    );
}
