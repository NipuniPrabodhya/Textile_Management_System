import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../api.js';
import { currency, referenceLabel } from '../modules.js';

export default function RecordForm({ resource, module, record, user, close, onSaved }) {
    const fields = user.role === 'employee'
        ? module.fields.filter(field => module.employeeFields.includes(field.key))
        : module.fields;

    const [values, setValues] = useState(() => Object.fromEntries(fields.map(field => {
        let value = record?.[field.key];
        if (typeof value === 'object' && value !== null) value = value._id;
        if (value === undefined || value === null) {
            value = field.type === 'number' ? 0 : field.options?.[0] || '';
        }
        return [field.key, value];
    })));
    const [references, setReferences] = useState({});
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        const sources = [...new Set(fields.filter(field => field.source).map(field => field.source))];
        Promise.all(sources.map(async source => [source, await api(source)]))
            .then(data => setReferences(Object.fromEntries(data)))
            .catch(error => setError(error.message));
    }, []);

    function change(field, value) {
        const next = { ...values, [field.key]: value };
        if (resource === 'payroll' && field.key === 'employee' && !record) {
            const employee = references.employees?.find(person => person._id === value);
            if (employee) next.basicSalary = employee.basicSalary;
        }
        setValues(next);
    }

    async function save(event) {
        event.preventDefault();
        setError('');
        setBusy(true);
        try {
            const data = Object.fromEntries(fields
                .filter(field => !(resource === 'users' && field.key === 'employee' && values.role !== 'employee'))
                .map(field => [field.key, field.type === 'number' ? Number(values[field.key]) : values[field.key]]));
            await api(resource + (record ? '/' + record._id : ''), record ? 'PUT' : 'POST', data);
            onSaved();
        } catch (error) {
            setError(error.message);
        } finally {
            setBusy(false);
        }
    }

    const gross = Number(values.basicSalary) + Number(values.allowances) + Number(values.overtime);
    const net = gross - Number(values.deductions);

    return (
        <div className="modal-backdrop" onClick={close}>
            <section className="modal" role="dialog" aria-modal="true" aria-labelledby="form-title"
                onClick={event => event.stopPropagation()}>
                <header className="modal-header">
                    <div><h2 id="form-title">{record ? 'Edit' : 'Add'} {module.singular}</h2>
                        <p>Complete the details below.</p></div>
                    <button className="icon-button" onClick={close} aria-label="Close"><X size={21} /></button>
                </header>
                <form onSubmit={save}>
                    <div className="form-grid">
                        {fields.filter(field => !(resource === 'users' && field.key === 'employee' &&
                            values.role !== 'employee')).map(field => (
                            <label key={field.key} className={field.type === 'textarea' ? 'full-field' : ''}>
                                {field.label}
                                {field.type === 'select' || field.type === 'reference' ? (
                                    <select value={values[field.key]} required={!field.optional}
                                        onChange={event => change(field, event.target.value)}>
                                        {field.type === 'reference' && <option value="">Select {field.label.toLowerCase()}</option>}
                                        {field.type === 'reference'
                                            ? (references[field.source] || []).map(item =>
                                                <option key={item._id} value={item._id}>{referenceLabel(item)}</option>)
                                            : field.options.map(option => <option key={option}>{option}</option>)}
                                    </select>
                                ) : field.type === 'textarea' ? (
                                    <textarea rows="3" value={values[field.key]} required={!field.optional}
                                        onChange={event => change(field, event.target.value)} />
                                ) : (
                                    <input type={field.type} value={values[field.key]} required={!field.optional}
                                        min={field.type === 'number' ? field.min ?? 0 : undefined}
                                        max={field.max} step={field.step || (field.type === 'number' ? '1' : undefined)}
                                        minLength={field.minLength}
                                        onChange={event => change(field, event.target.value)} />
                                )}
                            </label>
                        ))}
                    </div>
                    {resource === 'payroll' && <div className="salary-preview">
                        <div><span>Gross salary</span><strong>{currency(gross)}</strong></div>
                        <div><span>Net salary</span><strong>{currency(net)}</strong></div>
                    </div>}
                    {error && <div className="error" role="alert">{error}</div>}
                    <footer className="modal-footer">
                        <button type="button" className="button secondary" onClick={close}>Cancel</button>
                        <button className="button primary" disabled={busy}>{busy ? 'Saving…' : 'Save record'}</button>
                    </footer>
                </form>
            </section>
        </div>
    );
}
