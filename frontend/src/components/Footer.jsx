import React from 'react';
import { ArrowUp, Layers3 } from 'lucide-react';

export default function Footer({ publicPage = false }) {
    return (
        <footer className={
            publicPage
                ? 'login-footer professional-footer'
                : 'workspace-footer professional-footer'
        }>
            <div className="footer-brand">
                <span className="footer-brand-mark">
                    <Layers3 size={18} />
                </span>

                <div>
                    <strong>Loom &amp; Ledger</strong>
                    <span>
                        © {new Date().getFullYear()} Textile Management System
                    </span>
                </div>
            </div>

            {!publicPage && (
                <div className="footer-links">
                    <button
                        type="button"
                        onClick={() => window.scrollTo({
                            top: 0,
                            behavior: 'smooth'
                        })}
                    >
                        Back to top <ArrowUp size={15} />
                    </button>
                </div>
            )}
        </footer>
    );
}