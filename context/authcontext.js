import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import Toast from "react-native-toast-message";
import { AxiosServices } from "../services/api";
import { forgetCradlewell, forgetPhone } from "../services/cradlewell";
import { stopTracking } from "../services/livelocation";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState('');
    const [loading, setLoading] = useState(true);
    const [phoneNumber, setPhoneNumber] = useState('');
    const [count, setCount] = useState(0);
    const [notifcationData, setNotificationData] = useState([]);


    // Stable (useCallback), so screens can list it as an effect dependency without loading again on every render.
    const getNotifications = useCallback(async () => {
        try {
            const res = await AxiosServices.request('/nurse/nurse-notifications', 'GET');
            if (res?.status === 200) {
                setCount(res?.data?.unreadCount)
                setNotificationData(res?.data?.notifications)
            }
        } catch (err) {
            Toast.show({ type: 'error', text1: err?.response?.data?.message || "Network Error" })
        }
    }, []);

    useEffect(() => {
        const loadToken = async () => {
            const savedToken = await AsyncStorage.getItem('token');
            const savedPhoneNumber = await AsyncStorage.getItem('userPhoneNumber');
            if (savedToken) {
                setPhoneNumber(savedPhoneNumber);
                setToken(savedToken)
                await getNotifications();
            }
            setLoading(false);
        };
        loadToken();
    }, [token, getNotifications])


    const nurseLogin = async (newToken, phoneNumber) => {
        await AsyncStorage.setItem("non-verified-token", newToken);
        await AsyncStorage.setItem('userPhoneNumber', phoneNumber);
        setPhoneNumber(phoneNumber);
    }

    const nurseVerify = async (newToken) => {
        await AsyncStorage.setItem("token", newToken);
        await AsyncStorage.removeItem('non-verified-token');
        await forgetCradlewell(); // a new sign-in: Cradlewell links again
        setToken(newToken);
    }

    const nurseLogout = async () => {
        await stopTracking().catch(() => {}); // her location is no longer shared
        await forgetPhone(); // before the Cradlewell sign-in is forgotten: it is needed to ask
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