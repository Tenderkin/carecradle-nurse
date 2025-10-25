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
import {ModalProvider} from "../context/modalcontext"

import 'react-native-reanimated';
import '../global.css';

export default function RootLayout() {
  const [loaded] = useFonts({
    nunito: require('../assets/fonts/Nunito-Regular.ttf'),
    nunitoMedium: require('../assets/fonts/Nunito-Medium.ttf'),
    nunitoSemiBold: require('../assets/fonts/Nunito-SemiBold.ttf'),
    nunitoBold: require('../assets/fonts/Nunito-Bold.ttf'),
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
      <LinearGradient colors={["#6388FF", "#5F47FF"]}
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
            <ModalProvider>

              <NotificationProvider>
                <Stack screenOptions={{ headerShown: false }}>
                  <Stack.Screen name='(onboarding)' />
                  <Stack.Screen name='(auth)' />
                  <Stack.Screen name="(tabs)" />
                  <Stack.Screen name='(settings)' />
                  <Stack.Screen name='(others)' />
                </Stack>
                <NetworkModal />
                <StatusBar style="dark" backgroundColor='white' />
              </NotificationProvider>
            </ModalProvider>

          </AuthProvider>
          <Toast position="bottom" />
        </NetworkProvider>
      </PaperProvider>
    </>
  );
}
