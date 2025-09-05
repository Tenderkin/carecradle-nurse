import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true
    })
});

export async function registerForPushNotificationsAsync() {
    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync("default", {
            name: 'default',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: "#FF231F7C"
        });
    }

    if (Device.isDevice) {
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        if (finalStatus !== 'granted') throw new Error('Permissions not granted for push notifications');

        const projectId = Constants?.easConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;

        if (!projectId) throw new Error('Project ID not found');

        try {
            const pushTokenString = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
            const token = (await Notifications.getDevicePushTokenAsync()).data;
            // console.log("token", pushTokenString);
            // console.log("fcm token", token);
            return token;
        } catch (err) {
            throw new Error(`${e}`);
        }
    } else throw new Error('Must be a physical device');
}