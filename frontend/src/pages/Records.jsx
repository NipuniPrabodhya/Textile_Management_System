import React, { useEffect, useMemo, useState } from 'react';
import { Search, Plus, Download, Pencil, Trash2, RefreshCw, Printer } from 'lucide-react';
import { api } from '../api.js';
import { displayValue, columnLabel, currency } from '../modules.js';
import RecordForm from '../components/RecordForm.jsx';

function exportCsv(module, records) {
    // Prefix spreadsheet formula-like text so it cannot execute as a formula.
    const quote = value => {
        let result = String(value);
        if (/^[\s]*[=+@-]/.test(result)) result = "'" + result;
        return '"' + result.replaceAll('"', '""') + '"';
    };
    const lines = [
        module.columns.map(key => quote(columnLabel(module, key))).join(','),
        ...records.map(record => module.columns.map(key =>
            quote(typeof record[key] === 'number' ? record[key] : displayValue(key, record[key]))).join(','))
    ];
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    link.download = module.title.toLowerCase().replaceAll(' ', '-') + '.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export default function Records({ resource, module, user }) {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [query, setQuery] = useState('');
    const [month, setMonth] = useState('');
    const [status, setStatus] = useState('');
    const [form, setForm] = useState(null);
    const [deletion, setDeletion] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const canWrite = (module.writers || ['admin']).includes(user.role);
    const canCreate = canWrite || (module.employeeCreate && user.role === 'employee');
    const statusOptions = module.fields.find(field => field.key === 'status')?.options;
    const filtered = useMemo(() => records.filter(record => {
        const content = module.columns.map(key => displayValue(key, record[key])).join(' ').toLowerCase();
        return content.includes(query.toLowerCase()) &&
            (!month || record.month === month) && (!status || record.status === status);
    }), [records, query, month, status, module]);

    async function load() {
        setLoading(true);
        try {
            setRecords(await api(resource));
            setError('');
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }
    useEffect(() => { load(); }, []);

    async function remove() {
        setDeleting(true);
        try {
            await api(resource + '/' + deletion._id, 'DELETE');
            setDeletion(null);
            setNotice('Record deleted.');
            await load();
        } catch (error) {
            setDeletion(null);
            setError(error.message);
        } finally {
            setDeleting(false);
        }
    }

    return (
        <>
            <div className="page-heading">
                <div><h1>{module.title}</h1><p>{module.description}</p></div>
                {canCreate && <button className="button primary" onClick={() => setForm({})}>
                    <Plus size={18} /> Add {module.singular}
                </button>}
            </div>
            {resource === 'payroll' && <div className="stats-grid payroll-stats">
                <div className="stat-card"><span>Salary records</span><strong>{filtered.length}</strong><small>In the selected view</small></div>
                <div className="stat-card"><span>Gross salary</span><strong>{currency(filtered.reduce((sum, item) => sum + item.grossSalary, 0))}</strong></div>
                <div className="stat-card"><span>Net salary</span><strong>{currency(filtered.reduce((sum, item) => sum + item.netSalary, 0))}</strong></div>
                <div className="stat-card"><span>Paid salary</span><strong>{currency(filtered.filter(item => item.status === 'Paid').reduce((sum, item) => sum + item.netSalary, 0))}</strong></div>
            </div>}
            {error && <div className="error" role="alert">{error}</div>}
            {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice('')}>Dismiss</button></div>}
            <section className="panel">
                <div className="table-toolbar">
                    <div className="search-box"><Search size={19} /><input placeholder={resource === 'payroll' ? 'Search employee name or ID' : 'Search records…'}
                        aria-label="Search records" value={query} onChange={event => setQuery(event.target.value)} /></div>
                    {resource === 'payroll' && <input className="filter" type="month" aria-label="Filter month" value={month} onChange={event => setMonth(event.target.value)} />}
                    {statusOptions && <select className="filter" aria-label="Filter status" value={status} onChange={event => setStatus(event.target.value)}>
                        <option value="">All statuses</option>
                        {statusOptions.map(option => <option key={option}>{option}</option>)}
                    </select>}
                    <div className="toolbar-actions">
                        <button className="button secondary" onClick={load} title="Refresh"><RefreshCw size={16} /></button>
                        <button className="button secondary" onClick={() => exportCsv(module, filtered)}><Download size={16} /> CSV</button>
                        {resource === 'payroll' && <button className="button secondary" onClick={() => window.print()}><Printer size={16} /> Print</button>}
                    </div>
                </div>
                <div className="table-scroll">
                    <table>
                        <thead><tr>{module.columns.map(key => <th key={key}>{columnLabel(module, key)}</th>)}{canWrite && <th className="actions-column">Actions</th>}</tr></thead>
                        <tbody>
                            {filtered.map(record => <tr key={record._id}>
                                {module.columns.map(key => <td key={key}>
                                    {key === 'status' ? <span className={'status ' + String(record[key]).toLowerCase().replaceAll(' ', '-')}>{record[key]}</span>
                                        : <span title={displayValue(key, record[key])}>{displayValue(key, record[key])}</span>}
                                </td>)}
                                {canWrite && <td className="actions-column"><div className="row-actions">
                                    {!module.noEdit && <button className="icon-button" aria-label="Edit record" title="Edit" onClick={() => setForm({ record })}><Pencil size={17} /></button>}
                                    {record._id !== user._id && <button className="icon-button danger" aria-label="Delete record" title="Delete" onClick={() => setDeletion(record)}><Trash2 size={17} /></button>}
                                </div></td>}
                            </tr>)}
                        </tbody>
                    </table>
                    {loading ? <div className="empty">Loading records…</div> : !filtered.length && <div className="empty">
                        <module.icon size={34} /><h3>No records found</h3>
                        <p>{query || month || status ? 'Try changing your filters.' : 'Records will appear here once added.'}</p>
                    </div>}
                </div>
                <div className="table-footer">{filtered.length} of {records.length} records</div>
            </section>
            {form && <RecordForm resource={resource} module={module} user={user} record={form.record}
                close={() => setForm(null)} onSaved={() => { setForm(null); setNotice('Record saved successfully.'); load(); }} />}
            {deletion && <div className="modal-backdrop"><section className="modal small-modal" role="dialog" aria-modal="true">
                <h2>Delete {module.singular}?</h2><p>This action removes the record permanently.</p>
                <div className="modal-footer"><button className="button secondary" onClick={() => setDeletion(null)}>Cancel</button>
                    <button className="button destructive" disabled={deleting} onClick={remove}>{deleting ? 'Deleting…' : 'Delete'}</button></div>
            </section></div>}
        </>
    );
}
