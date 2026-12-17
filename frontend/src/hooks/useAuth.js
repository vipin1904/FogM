import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const refreshUser = async () => {
        const token = localStorage.getItem('fogm_token');
        if (!token) {
            setUser(null);
            setLoading(false);
            return;
        }
        try {
            const res = await api.getMe();
            setUser(res.user);
        }
        catch {
            localStorage.removeItem('fogm_token');
            setUser(null);
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        void refreshUser();
    }, []);
    const loginWithToken = (token, nextUser) => {
        localStorage.setItem('fogm_token', token);
        setUser(nextUser);
    };
    const logout = () => {
        localStorage.removeItem('fogm_token');
        setUser(null);
    };
    return (_jsx(AuthContext.Provider, { value: { user, loading, loginWithToken, refreshUser, logout }, children: children }));
}
export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx)
        throw new Error('useAuth must be used inside AuthProvider');
    return ctx;
}
