import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { api } from '../api.js';
import { LoginHeader } from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';

export default function Login({ onLogin, initialError }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [visible, setVisible] = useState(false);
    const [error, setError] = useState(initialError || '');
    const [busy, setBusy] = useState(false);

    async function submit(event) {
        event.preventDefault();
        setBusy(true);
        setError('');
        try {
            onLogin(await api('auth/login', 'POST', { email, password }));
        } catch (error) {
            setError(error.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="login-shell">
            <LoginHeader />
            <main className="login-layout">
                <section className="login-visual">
                    <div className="login-message"><h1>Built for the<br />business of textiles.</h1>
                        <p>Manage people, salaries, materials, orders and production from a single workspace.</p></div>
                    <div className="login-pattern" aria-hidden="true" />
                </section>
                <section className="login-content">
                    <form className="login-form" onSubmit={submit}>
                        <h1>Welcome back</h1><p>Sign in to your textile management workspace.</p>
                        <label>Email address<input type="email" value={email} required autoComplete="username" placeholder="you@example.com" onChange={event => setEmail(event.target.value)} /></label>
                        <label>Password<div className="password-input"><input type={visible ? 'text' : 'password'} autoComplete="current-password"
                            value={password} required placeholder="Enter your password" onChange={event => setPassword(event.target.value)} />
                            <button type="button" className="icon-button" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
                        {error && <div className="error" role="alert">{error}</div>}
                        <button className="button primary login-button" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={18} /></button>
                        <p className="login-help">Need an account? Contact your system administrator.</p>
                    </form>
                </section>
            </main>
            <Footer publicPage />
        </div>
    );
}
