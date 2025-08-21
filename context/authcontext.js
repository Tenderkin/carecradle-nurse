import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadToken = async () => {
            const savedToken = await AsyncStorage.getItem('token');
            if (savedToken) setToken(savedToken);
            setLoading(false);
        };
        loadToken();
    }, [])

    const nurseLogin = async (newToken) => {
        await AsyncStorage.setItem("token", newToken);
        setToken(newToken);
    }

    const nurseLogout = async () => {
        await AsyncStorage.removeItem("token");
        setToken("");
    }

    return (
        <AuthContext.Provider value={{ token, loading, nurseLogin, nurseLogout }}>
            {children}
        </AuthContext.Provider>
    )
}