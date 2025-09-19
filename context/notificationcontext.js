import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { createContext, useContext, useEffect, useRef } from "react";
import { Platform } from "react-native";
import { useAuth } from './authcontext';

const NotificationContext = createContext(undefined);

export const useNotification = () => {
    const context = useContext(NotificationContext);
    if (context === undefined) throw new Error('useNotification must be within/wrapped by Notification Provider');
    return context;
}

export const NotificationProvider = ({ children }) => {
    const notificationListener = useRef();
    const responseListener = useRef();
    const { getNotifications } = useAuth();
    const { token } = useAuth();


    useEffect(() => {
        notificationListener.current = Notifications.addNotificationReceivedListener((notification) => {
            console.log("🔔 Notification Received: ", notification);
            console.log("badge for testing", notification.request.content.badge);
        });
        if (token) getNotifications();
        responseListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
            console.log(
                "🔔 Notification Response: ",
                JSON.stringify(response, null, 2),
                JSON.stringify(response.notification.request.content.data, null, 2)
            );

            if (Platform.OS === 'android') {
                const data = response?.notification?.request?.content?.data;
                if (data?.type === "slotReminder") {
                    router.replace('/slots');
                }
                else {
                    router.replace('/attendance');
                }
            }
        });

        return () => {
            if (notificationListener.current) Notifications.removeNotificationSubscription(notificationListener.current);
            if (responseListener.current) Notifications.removeNotificationSubscription(responseListener.current)
        };
    }, []);

    return (
        <NotificationContext.Provider value={{}}>
            {children}
        </NotificationContext.Provider>
    )
}