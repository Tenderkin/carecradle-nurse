import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import { useEffect } from 'react';
import Toast from 'react-native-toast-message';

import { LinearGradient } from 'expo-linear-gradient';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { Dimensions, Image } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AuthProvider } from '../context/authcontext';
import { NetworkProvider } from '../context/networkcontext';
import { NotificationProvider } from '../context/notificationcontext';

import NetworkModal from './../components/modals/network';

import 'react-native-reanimated';
import '../global.css';

export default function RootLayout() {
  const [loaded] = useFonts({
    // Plus Jakarta Sans (the design spec), used through the font-jakarta classes.
    jakarta: require('@expo-google-fonts/plus-jakarta-sans/400Regular/PlusJakartaSans_400Regular.ttf'),
    jakartaMedium: require('@expo-google-fonts/plus-jakarta-sans/500Medium/PlusJakartaSans_500Medium.ttf'),
    jakartaSemiBold: require('@expo-google-fonts/plus-jakarta-sans/600SemiBold/PlusJakartaSans_600SemiBold.ttf'),
    jakartaBold: require('@expo-google-fonts/plus-jakarta-sans/700Bold/PlusJakartaSans_700Bold.ttf'),
    fira: require('../assets/fonts/FiraCode-Regular.ttf'),
    arvo: require('../assets/fonts/Arvo-Regular.ttf')

  })
  const insets = useSafeAreaInsets();
  const { width } = Dimensions.get('window');

  useEffect(() => {
    const fetchToken = async () => {

      // setLoading(true);
      const savedToken = await AsyncStorage.getItem("token");
      const onBoarding = await AsyncStorage.getItem('onboarding');
      console.log('onboarding:', onBoarding);
      // console.log('saved token', savedToken);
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

  if (!loaded) {
    return (
      <LinearGradient colors={["#6488FF", "#5E49FE"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Image source={require('../assets/images/cradle.png')} style={{ height: width * 0.4, width: width * 0.4 }} resizeMode="cover" />

        {/* <Image style={{ height: width * 0.5, width: width * 0.5 }} contentFit="cover" source={require('../assets/images/cradle.png')} /> */}
        {/* <ActivityIndicator className='my-3' size={'large'} color={'#FFFFFF'} /> */}
      </LinearGradient>
    )
  };
  // console.log(token)

  return (
    <>
      <PaperProvider>
        <NetworkProvider>
          <AuthProvider>
            <NotificationProvider>
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name='(onboarding)' />
                <Stack.Screen name='(auth)' />
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name='(settings)' />
                <Stack.Screen name='(others)' />
              </Stack>
              <NetworkModal />
              <StatusBar style="dark" />
            </NotificationProvider>
          </AuthProvider>
          <Toast position="bottom" />
        </NetworkProvider>
      </PaperProvider>
    </>
  );
}
