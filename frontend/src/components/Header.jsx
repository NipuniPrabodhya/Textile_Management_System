import React, { useEffect, useRef, useState } from 'react';
import {
    ArrowUpRight, Check, ChevronDown, ChevronRight, Home,
    Layers3, LogOut, Menu, Search, ShieldCheck, X
} from 'lucide-react';

const roleLabels = {
    admin: 'Administrator',
    payroll: 'Payroll manager',
    employee: 'Employee'
};

export function LoginHeader() {
    return (
        <header className="login-header">
            <div className="header-brand">
                <span className="header-brand-mark"><Layers3 size={23} /></span>
                <div>
                    <strong>Loom &amp; Ledger</strong>
                    <span>Textile Management System</span>
                </div>
            </div>
            <div className="login-access-label">
                <ShieldCheck size={18} />
                <span>Authorized access</span>
            </div>
        </header>
    );
}

export default function Header({ user, available, selected, onNavigate, onOpenMenu, onLogout }) {
    const [panel, setPanel] = useState(null);
    const [query, setQuery] = useState('');
    const container = useRef(null);
    const searchInput = useRef(null);
    const searchButton = useRef(null);
    const accountButton = useRef(null);

    const initials = user.name.split(' ').filter(Boolean).slice(0, 2)
        .map(word => word[0]).join('').toUpperCase();

    const current = available.find(([key]) => key === selected)?.[1];
    const pages = [
        { key: 'dashboard', title: 'Overview', group: 'Workspace', icon: Home },
        ...available.map(([key, module]) => ({
            key, title: module.title, group: module.group, icon: module.icon
        }))
    ];

    const matches = pages.filter(page =>
        (page.title + ' ' + page.group).toLowerCase().includes(query.trim().toLowerCase())
    );

    function goTo(key) {
        setPanel(null);
        setQuery('');
        onNavigate(key);
    }

    function togglePanel(next) {
        setPanel(previous => previous === next ? null : next);
        setQuery('');
    }

    useEffect(() => {
        if (panel === 'search') {
            searchInput.current?.focus();
        }

        function closeOutside(event) {
            if (!container.current?.contains(event.target)) {
                setPanel(null);
            }
        }

        function closeOnEscape(event) {
            if (event.key === 'Escape' && panel) {
                setPanel(null);
                (panel === 'search' ? searchButton : accountButton).current?.focus();
            }
        }

        document.addEventListener('pointerdown', closeOutside);
        document.addEventListener('keydown', closeOnEscape);
        return () => {
            document.removeEventListener('pointerdown', closeOutside);
            document.removeEventListener('keydown', closeOnEscape);
        };
    }, [panel]);

    return (
        <header className="topbar workspace-header">
            <div className="header-location">
                <button className="icon-button mobile-menu" type="button"
                    aria-label="Open navigation" onClick={onOpenMenu}>
                    <Menu size={22} />
                </button>
                <div className="header-breadcrumb" aria-label="Current location">
                    <button className="header-home" type="button" title="Go to overview"
                        aria-label="Go to overview" onClick={() => goTo('dashboard')}>
                        <Home size={18} />
                    </button>
                    <ChevronRight className="breadcrumb-chevron" size={15} />
                    {current && (
                        <>
                            <span className="breadcrumb-group">{current.group}</span>
                            <ChevronRight className="breadcrumb-chevron group-chevron" size={15} />
                        </>
                    )}
                    <strong>{current?.title || 'Overview'}</strong>
                </div>
            </div>

            <div className="header-actions" ref={container}>
                <div className="header-control">
                    <button className="module-search-button" type="button" ref={searchButton}
                        aria-label="Find a module" aria-expanded={panel === 'search'}
                        onClick={() => togglePanel('search')}>
                        <Search size={18} />
                        <span>Find a module</span>
                    </button>

                    {panel === 'search' && (
                        <section className="header-popover module-popover" aria-label="Module navigation">
                            <div className="popover-search">
                                <Search size={18} />
                                <input
                                    ref={searchInput}
                                    value={query}
                                    placeholder="Search your workspace"
                                    aria-label="Search modules"
                                    onChange={event => setQuery(event.target.value)}
                                    onKeyDown={event => {
                                        if (event.key === 'Enter' && matches.length) {
                                            goTo(matches[0].key);
                                        }
                                    }}
                                />
                                {query && (
                                    <button className="icon-button clear-search" type="button"
                                        aria-label="Clear search" onClick={() => setQuery('')}>
                                        <X size={16} />
                                    </button>
                                )}
                            </div>
                            <div className="module-results">
                                {matches.map(page => (
                                    <button type="button" key={page.key}
                                        className="module-result" onClick={() => goTo(page.key)}>
                                        <span className="module-result-icon"><page.icon size={18} /></span>
                                        <span className="module-result-text">
                                            <strong>{page.title}</strong>
                                            <small>{page.group}</small>
                                        </span>
                                        {selected === page.key ? <Check size={17} /> : <ArrowUpRight size={15} />}
                                    </button>
                                ))}
                                {!matches.length && <p className="header-no-results">No matching modules.</p>}
                            </div>
                        </section>
                    )}
                </div>

                <span className="header-separator" />

                <div className="header-control">
                    <button className="account-trigger" type="button" ref={accountButton}
                        aria-label="Account options" aria-expanded={panel === 'account'}
                        onClick={() => togglePanel('account')}>
                        <span className="header-avatar">{initials}</span>
                        <span className="account-trigger-info">
                            <strong>{user.name}</strong>
                            <small>{roleLabels[user.role] || user.role}</small>
                        </span>
                        <ChevronDown className="account-chevron" size={16} />
                    </button>

                    {panel === 'account' && (
                        <section className="header-popover account-popover" aria-label="Your account">
                            <div className="account-summary">
                                <span className="header-avatar">{initials}</span>
                                <div>
                                    <strong>{user.name}</strong>
                                    <span>{user.email}</span>
                                </div>
                            </div>
                            <div className="account-role">
                                <ShieldCheck size={16} /> {roleLabels[user.role] || user.role}
                            </div>
                            <button className="account-signout" type="button" onClick={() => {
                                setPanel(null);
                                onLogout();
                            }}>
                                <LogOut size={17} /> Sign out
                            </button>
                        </section>
                    )}
                </div>
            </div>
        </header>
    );
}
