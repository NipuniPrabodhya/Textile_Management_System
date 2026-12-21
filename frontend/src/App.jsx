import React, { useEffect, useState } from 'react';
import { LayoutDashboard, Layers3, LogOut, Menu, X, ChevronRight } from 'lucide-react';
import { api } from './api.js';
import { modules, visibleModules } from './modules.js';
import Dashboard from './pages/Dashboard.jsx';
import Login from './pages/Login.jsx';
import Records from './pages/Records.jsx';

export default function App() {
    const [user, setUser] = useState(null);
    const [checking, setChecking] = useState(true);
    const [page, setPage] = useState('dashboard');
    const [mobileOpen, setMobileOpen] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        api('auth/me').then(setUser).catch(error => {
            if (error.status !== 401) setError(error.message);
        }).finally(() => setChecking(false));
    }, []);

    function navigate(next) {
        setPage(next);
        setMobileOpen(false);
    }

    async function logout() {
        try {
            await api('auth/logout', 'POST');
            setUser(null);
            setPage('dashboard');
            setError('');
        } catch (error) {
            setError(error.message);
        }
    }

    if (checking) return <div className="loading-screen"><Layers3 size={32} /> Loading workspace…</div>;
    if (!user) return <Login initialError={error} onLogin={person => { setUser(person); setError(''); }} />;

    const available = visibleModules(user.role);
    const selected = available.some(([key]) => key === page) ? page : 'dashboard';
    const groups = [...new Set(available.map(([, module]) => module.group))];
    const initials = user.name.split(' ').slice(0, 2).map(word => word.charAt(0)).join('').toUpperCase();

    return <div className="app-layout">
        {mobileOpen && <div className="sidebar-overlay" onClick={() => setMobileOpen(false)} />}
        <aside className={'sidebar ' + (mobileOpen ? 'open' : '')}>
            <div className="brand"><span className="brand-icon"><Layers3 size={24} /></span><div>Loom & Ledger<small>TEXTILE MANAGEMENT</small></div>
                <button className="mobile-close icon-button" aria-label="Close menu" onClick={() => setMobileOpen(false)}><X /></button></div>
            <nav>
                <button className={'nav-link ' + (selected === 'dashboard' ? 'active' : '')} onClick={() => navigate('dashboard')}><LayoutDashboard size={19} /> Overview</button>
                {groups.map(group => <div className="nav-group" key={group}>
                    <span>{group}</span>
                    {available.filter(([, module]) => module.group === group).map(([key, module]) => (
                        <button key={key} className={'nav-link ' + (selected === key ? 'active' : '')} onClick={() => navigate(key)}><module.icon size={18} /> {module.title}</button>
                    ))}
                </div>)}
            </nav>
            <div className="sidebar-bottom"><div className="sidebar-account"><span className="avatar">{initials}</span><div><strong>{user.name}</strong><small>{user.role === 'admin' ? 'Administrator' : user.role === 'payroll' ? 'Payroll manager' : 'Employee'}</small></div></div>
                <button className="nav-link" onClick={logout}><LogOut size={18} /> Sign out</button></div>
        </aside>
        <div className="workspace">
            <header className="topbar">
                <div className="breadcrumb"><button className="icon-button mobile-menu" aria-label="Open menu" onClick={() => setMobileOpen(true)}><Menu /></button>
                    Workspace <ChevronRight size={15} /> <strong>{selected === 'dashboard' ? 'Overview' : modules[selected].title}</strong></div>
                <span className="topbar-user"><span className="avatar">{initials}</span>{user.name}</span>
            </header>
            <main className="main-content">
                {error && <div className="error">{error}</div>}
                {selected === 'dashboard' ? <Dashboard user={user} navigate={navigate} /> :
                    <Records key={selected} resource={selected} module={modules[selected]} user={user} />}
            </main>
            <footer className="workspace-footer">Loom & Ledger <span>Textile Management System</span></footer>
        </div>
    </div>;
}
