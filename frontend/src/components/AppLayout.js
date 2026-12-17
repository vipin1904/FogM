import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, LayoutDashboard, LogOut, PlusCircle, Settings, TrainFront, FlaskConical, } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
export function AppLayout({ children, unreadAlertsCount = 0 }) {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const navItems = [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/journeys/new', label: 'Plan Journey', icon: PlusCircle },
        {
            to: '/notifications',
            label: 'Alerts',
            icon: Bell,
            badge: unreadAlertsCount > 0 ? unreadAlertsCount : undefined,
        },
        { to: '/settings', label: 'Settings', icon: Settings },
    ];
    const handleLogout = () => {
        logout();
        navigate('/');
    };
    return (_jsxs("div", { className: "min-h-screen flex flex-col bg-slate-50", children: [_jsx("div", { className: "bg-navy-950 text-slate-200 text-xs py-1.5 px-4 border-b border-navy-800", children: _jsxs("div", { className: "max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(FlaskConical, { className: "w-3.5 h-3.5 text-amber-400 shrink-0" }), _jsxs("span", { children: [_jsx("strong", { className: "text-amber-300", children: "Demo Mode Active:" }), " Train statuses and alternatives use simulated Indian Railway data for evaluation \u2014 never presented as live IRCTC/NTES feeds."] })] }), _jsx("span", { className: "text-slate-400 hidden sm:inline", children: "FogM \u2014 Never Miss Your Connection" })] }) }), _jsxs("header", { className: "bg-navy-900 text-white shadow-sm sticky top-0 z-30", children: [_jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4", children: [_jsxs(Link, { to: "/dashboard", className: "flex items-center gap-2.5 font-semibold text-lg", children: [_jsx("div", { className: "w-9 h-9 rounded-lg bg-sky-500/20 border border-sky-400/30 flex items-center justify-center", children: _jsx(TrainFront, { className: "w-5 h-5 text-sky-400" }) }), _jsxs("div", { className: "leading-tight", children: [_jsx("span", { className: "tracking-tight", children: "FogM" }), _jsx("span", { className: "block text-[11px] font-normal text-slate-400", children: "Connection Intelligence" })] })] }), _jsx("nav", { className: "hidden md:flex items-center gap-1", children: navItems.map((item) => {
                                    const Icon = item.icon;
                                    const active = location.pathname === item.to;
                                    return (_jsxs(Link, { to: item.to, className: `flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${active
                                            ? 'bg-navy-700 text-white'
                                            : 'text-slate-300 hover:text-white hover:bg-navy-800'}`, children: [_jsx(Icon, { className: "w-4 h-4" }), _jsx("span", { children: item.label }), item.badge !== undefined && (_jsx("span", { className: "ml-1 px-1.5 py-0.5 text-[11px] font-semibold rounded-full bg-red-500 text-white", children: item.badge }))] }, item.to));
                                }) }), _jsxs("div", { className: "flex items-center gap-3", children: [user && (_jsxs("div", { className: "hidden sm:block text-right", children: [_jsx("div", { className: "text-sm font-medium text-white", children: user.name }), _jsx("div", { className: "text-xs text-slate-400", children: user.email })] })), _jsxs("button", { onClick: handleLogout, className: "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-navy-800 hover:bg-navy-700 text-slate-200 border border-navy-700 transition-colors", title: "Sign out", children: [_jsx(LogOut, { className: "w-3.5 h-3.5" }), _jsx("span", { className: "hidden sm:inline", children: "Logout" })] })] })] }), _jsx("div", { className: "md:hidden border-t border-navy-800 flex justify-around py-2 px-2 bg-navy-900", children: navItems.map((item) => {
                            const Icon = item.icon;
                            const active = location.pathname === item.to;
                            return (_jsxs(Link, { to: item.to, className: `relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-md text-xs ${active ? 'text-sky-400 font-medium' : 'text-slate-400'}`, children: [_jsx(Icon, { className: "w-4 h-4" }), _jsx("span", { children: item.label }), item.badge !== undefined && (_jsx("span", { className: "absolute -top-0.5 right-1 px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-red-500 text-white", children: item.badge }))] }, item.to));
                        }) })] }), _jsx("main", { className: "flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6", children: children })] }));
}
