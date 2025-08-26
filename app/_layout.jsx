import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { PaperProvider } from 'react-native-paper';
import 'react-native-reanimated';
import Toast from 'react-native-toast-message';
import { AuthProvider } from '../context/authcontext';
import '../global.css';

export default function RootLayout() {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchToken = async () => {
      try {
        setLoading(true);
        const savedToken = AsyncStorage.getItem("token");
        const onBoarding = await AsyncStorage.getItem('onboarding');
        if (onBoarding !== "DONE") {
          router.push('/screenone')
        }
        else if (savedToken) router.push('/(tabs)')
        else router.push('/(auth)')
      } catch (err) {
        console.error("Error fetching token:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchToken();
  }, []);

  // if (loading) return <LoadingModal loadingModalVisible={loading} />
  // console.log(token)

  return (
    <>
      <AuthProvider>
        <PaperProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name='(auth)' />
            <Stack.Screen name='(onboarding)' />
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
