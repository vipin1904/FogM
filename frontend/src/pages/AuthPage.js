import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FlaskConical, TrainFront } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api';
export function AuthPage() {
    const [searchParams] = useSearchParams();
    const [isRegister, setIsRegister] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const { user, loginWithToken } = useAuth();
    const navigate = useNavigate();
    useEffect(() => {
        if (user) {
            navigate('/dashboard');
        }
    }, [user, navigate]);
    const handleDemoLogin = async () => {
        setError(null);
        setSubmitting(true);
        try {
            const res = await api.demoLogin();
            loginWithToken(res.token, res.user);
            navigate('/dashboard');
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Demo login failed');
        }
        finally {
            setSubmitting(false);
        }
    };
    useEffect(() => {
        if (searchParams.get('mode') === 'demo') {
            void handleDemoLogin();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSubmitting(true);
        try {
            const res = isRegister
                ? await api.register({ name, email, password })
                : await api.login({ email, password });
            loginWithToken(res.token, res.user);
            navigate('/dashboard');
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Authentication failed');
        }
        finally {
            setSubmitting(false);
        }
    };
    return (_jsx("div", { className: "min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6", children: _jsxs("div", { className: "max-w-md w-full mx-auto", children: [_jsxs(Link, { to: "/", className: "flex items-center justify-center gap-2.5 mb-6", children: [_jsx("div", { className: "w-10 h-10 rounded-xl bg-navy-900 text-sky-400 flex items-center justify-center", children: _jsx(TrainFront, { className: "w-6 h-6" }) }), _jsx("span", { className: "text-2xl font-bold text-navy-900", children: "FogM" })] }), _jsxs("div", { className: "bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8", children: [_jsx("h1", { className: "text-xl font-bold text-slate-900 mb-1", children: isRegister ? 'Create Passenger Account' : 'Sign in to FogM' }), _jsx("p", { className: "text-sm text-slate-500 mb-6", children: "Monitor connecting trains and receive actionable transfer alerts." }), _jsxs("button", { type: "button", disabled: submitting, onClick: () => void handleDemoLogin(), className: "w-full mb-5 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-semibold text-sm transition-colors disabled:opacity-50", children: [_jsx(FlaskConical, { className: "w-4 h-4 text-amber-600" }), "1-Click Demo Passenger Login (Delhi \u2192 Dehradun)"] }), _jsxs("div", { className: "relative flex py-2 items-center mb-4", children: [_jsx("div", { className: "flex-grow border-t border-slate-200" }), _jsx("span", { className: "flex-shrink mx-3 text-xs text-slate-400 uppercase", children: "or with email" }), _jsx("div", { className: "flex-grow border-t border-slate-200" })] }), error && (_jsx("div", { className: "mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700", children: error })), _jsxs("form", { onSubmit: (e) => void handleSubmit(e), className: "space-y-4", children: [isRegister && (_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-700 mb-1", children: "Full Name" }), _jsx("input", { type: "text", required: true, value: name, onChange: (e) => setName(e.target.value), placeholder: "Aarav Sharma", className: "w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500" })] })), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-700 mb-1", children: "Email" }), _jsx("input", { type: "email", required: true, value: email, onChange: (e) => setEmail(e.target.value), placeholder: "passenger@example.com", className: "w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-700 mb-1", children: "Password" }), _jsx("input", { type: "password", required: true, minLength: 6, value: password, onChange: (e) => setPassword(e.target.value), placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", className: "w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500" })] }), _jsx("button", { type: "submit", disabled: submitting, className: "w-full py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm transition-colors disabled:opacity-50", children: submitting ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In' })] }), _jsxs("div", { className: "mt-5 text-center text-xs text-slate-500", children: [isRegister ? 'Already have an account?' : 'New to FogM?', ' ', _jsx("button", { type: "button", onClick: () => setIsRegister(!isRegister), className: "text-sky-600 font-semibold hover:underline", children: isRegister ? 'Sign In' : 'Register' })] })] })] }) }));
}
