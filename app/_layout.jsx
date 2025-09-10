import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { PaperProvider } from 'react-native-paper';
import 'react-native-reanimated';
import Toast from 'react-native-toast-message';
import { AuthProvider } from '../context/authcontext';
import { NotificationProvider } from '../context/notificationcontext';
import '../global.css';

export default function RootLayout() {
  const [loading, setLoading] = useState(false);
  const [initialRoute, setInitialRoute] = useState(null);

  useEffect(() => {
    const fetchToken = async () => {

      // setLoading(true);
      const savedToken = await AsyncStorage.getItem("token");
      const onBoarding = await AsyncStorage.getItem('onboarding');
      console.log('onboarding:', onBoarding);
      console.log('saved token', savedToken);
      if (onBoarding === null) {
        router.replace('/(onboarding)/screens');
      } else {
        if (savedToken) {
          router.replace("(tabs)");
        } else {
          router.replace("(auth)");
        }
      }
    };

    fetchToken();
  }, []);

  if (loading) return null;
  // console.log(token)

  return (
    <>
      <AuthProvider>
        <NotificationProvider>
          <PaperProvider>
            <Stack initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
              <Stack.Screen name='(onboarding)' />
              <Stack.Screen name='(auth)' />
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name='(settings)' />
              <Stack.Screen name='(others)' />
              <Stack.Screen name="+not-found" />
            </Stack>
          </PaperProvider>
        </NotificationProvider>
      </AuthProvider>
      <Toast position="bottom" />
    </>
  );
}
