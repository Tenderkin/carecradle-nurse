import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState('');
    const [loading, setLoading] = useState(true);
    const [phoneNumber, setPhoneNumber] = useState('');

    useEffect(() => {
        const loadToken = async () => {
            const savedToken = await AsyncStorage.getItem('token');
            // console.log(savedToken)
            const savedPhoneNumber = await AsyncStorage.getItem('userPhoneNumber');
            setPhoneNumber(savedPhoneNumber);
            if (savedToken) setToken(savedToken);
            setLoading(false);
        };
        loadToken();
    }, [])

    const nurseLogin = async (newToken) => {
        await AsyncStorage.setItem("non-verified-token", newToken);
    }

    const nurseVerify = async (newToken) => {
        await AsyncStorage.setItem("token", newToken);
        await AsyncStorage.removeItem('non-verified-token');
        setToken(newToken);
    }

    const nurseLogout = async () => {
        await AsyncStorage.removeItem("token");
        setToken("");
    }

    return (
        <AuthContext.Provider value={{ token, loading, phoneNumber, nurseLogin, nurseLogout, nurseVerify }}>
            {children}
        </AuthContext.Provider>
    )
}