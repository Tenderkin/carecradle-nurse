import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { PaperProvider } from 'react-native-paper';
import 'react-native-reanimated';
import Toast from 'react-native-toast-message';
import { AuthProvider } from '../context/authcontext';
import '../global.css';

export default function RootLayout() {
  const [loading, setLoading] = useState(true);
  const [initialRoute, setInitialRoute] = useState(null);

  useEffect(() => {
    const fetchToken = async () => {
      try {
        // setLoading(true);
        const savedToken = await AsyncStorage.getItem("token");
        const onBoarding = await AsyncStorage.getItem('onboarding');
        console.log('onboarding:', onBoarding);
        if (onBoarding === null) {
          setInitialRoute('(onboarding)');
        } else {
          if (savedToken) {
            setInitialRoute("(tabs)");
          } else {
            setInitialRoute("(auth)");
          }
        }

      } catch (err) {
        console.error("Error fetching token:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchToken();
  }, []);

  if (loading) return null;
  // console.log(token)

  return (
    <>
      <AuthProvider>
        <PaperProvider>
          <Stack initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
            <Stack.Screen name='(auth)' />
            <Stack.Screen name='(onboarding)' />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name='(settings)' />
            <Stack.Screen name='(others)' />
            <Stack.Screen name="+not-found" />
          </Stack>
        </PaperProvider>
      </AuthProvider>
      <Toast position="bottom" />
    </>
  );
}
