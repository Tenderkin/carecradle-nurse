import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState } from "react";
import Toast from "react-native-toast-message";
import { AxiosServices } from "../services/api";
import { forgetCradlewell } from "../services/cradlewell";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState('');
    const [loading, setLoading] = useState(true);
    const [phoneNumber, setPhoneNumber] = useState('');
    const [count, setCount] = useState(0);
    const [notifcationData, setNotificationData] = useState([]);


    useEffect(() => {
        const loadToken = async () => {
            const savedToken = await AsyncStorage.getItem('token');
            console.log(savedToken);
            const savedPhoneNumber = await AsyncStorage.getItem('userPhoneNumber');
            if (savedToken) {
                setPhoneNumber(savedPhoneNumber);
                setToken(savedToken)
                await getNotifications();
            }
            setLoading(false);
        };
        loadToken();
    }, [token])


    const getNotifications = async () => {
        try {
            const res = await AxiosServices.request('/nurse/nurse-notifications', 'GET');
            if (res?.status === 200) {
                // console.log("notification data", res.data.count)
                setCount(res?.data?.unreadCount)
                setNotificationData(res?.data?.notifications)
            }
        } catch (err) {
            console.log("jaggu", err?.response?.data?.message)
            Toast.show({ type: 'error', text1: err?.response?.data?.message || "Network Error" })
        }
    }
    const nurseLogin = async (newToken, phoneNumber) => {
        console.log(newToken)
        await AsyncStorage.setItem("non-verified-token", newToken);
        await AsyncStorage.setItem('userPhoneNumber', phoneNumber);
        setPhoneNumber(phoneNumber);
    }

    const nurseVerify = async (newToken) => {
        // console.log("veerori", newToken)
        await AsyncStorage.setItem("token", newToken);
        await AsyncStorage.removeItem('non-verified-token');
        await forgetCradlewell(); // a new sign-in: Cradlewell links again
        setToken(newToken);
    }

    const nurseLogout = async () => {
        await AsyncStorage.removeItem("token");
        await AsyncStorage.removeItem('userPhoneNumber');
        await forgetCradlewell();
        setToken("");
        setPhoneNumber("");
    }

    return (
        <AuthContext.Provider value={{ token, count, loading, phoneNumber, notifcationData, nurseLogin, nurseLogout, nurseVerify, getNotifications }}>
            {children}
        </AuthContext.Provider>
    )
}