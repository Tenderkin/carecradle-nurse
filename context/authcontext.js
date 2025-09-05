import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState } from "react";
import Toast from "react-native-toast-message";
import { AxiosServices } from "../services/api";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState('');
    const [loading, setLoading] = useState(true);
    const [phoneNumber, setPhoneNumber] = useState('');
    const [count, setCount] = useState(0);
    const [notifcationData, setNotificationData] = useState([])


    useEffect(() => {
        const loadToken = async () => {
            const savedToken = await AsyncStorage.getItem('token');
            // console.log(savedToken);
            const savedPhoneNumber = await AsyncStorage.getItem('userPhoneNumber');
            setPhoneNumber(savedPhoneNumber);
            if (savedToken) {
                setToken(savedToken)
                await getNotifications()
            }
            setLoading(false);
        };
        loadToken();
    }, [])
    useEffect(() => {
        if (!token) {
            return;
        }
        else {
            getNotifications();
        }
    }, [token]);

    const getNotifications = async () => {
        try {
            const res = await AxiosServices.request('/nurse/nurse-notifications', 'GET');
            if (res?.status === 200) {
                console.log("notification data", res)
                setCount(res?.data?.count)
                setNotificationData(res?.data?.notifications)
            }
        } catch (err) {
            Toast.show({ type: 'error', text1: err?.response?.data?.message })
        }
    }
    const nurseLogin = async (newToken, phoneNumber) => {
        await AsyncStorage.setItem("non-verified-token", newToken);
        await AsyncStorage.setItem('userPhoneNumber', phoneNumber);
    }

    const nurseVerify = async (newToken) => {
        await AsyncStorage.setItem("token", newToken);
        await AsyncStorage.removeItem('non-verified-token');
        setToken(newToken);
    }

    const nurseLogout = async () => {
        await AsyncStorage.removeItem("token");
        await AsyncStorage.removeItem('userPhoneNumber');
        setToken("");
    }

    return (
        <AuthContext.Provider value={{ token, count, loading, phoneNumber, notifcationData, nurseLogin, nurseLogout, nurseVerify, getNotifications }}>
            {children}
        </AuthContext.Provider>
    )
}