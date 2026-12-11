// The splash screen, shown each time the app opens: the Cradlewell mark for a moment, then Login, or the app when
// the nurse is already signed in.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { M, T } from '../../components/ui';

const SHOW_MS = 1600;

export default function Splash() {
    const insets = useSafeAreaInsets();
    const [progress] = useState(() => new Animated.Value(0));

    useEffect(() => {
        Animated.timing(progress, { toValue: 1, duration: SHOW_MS, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
        const shown = new Promise((r) => setTimeout(r, SHOW_MS));
        Promise.all([AsyncStorage.getItem('token'), shown]).then(([token]) => {
            router.replace(token ? '/access' : '/(auth)');
        });
    }, [progress]);

    return (
        <View style={{ flex: 1, backgroundColor: M.primary, paddingTop: insets.top, paddingBottom: insets.bottom + 32, paddingHorizontal: 32 }}>
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', rowGap: 24 }}>
                <Image source={require('../../assets/images/cradle.png')} contentFit="contain" style={{ width: 140, height: 140 }} accessibilityLabel="Cradlewell" />
                <View style={{ alignItems: 'center', rowGap: 10 }}>
                    <Text style={[T.headlineMedium, { color: M.onPrimary, fontFamily: 'jakartaBold' }]} accessibilityRole="header">Cradlewell</Text>
                    <Text style={[T.labelLarge, { color: M.onPrimary, opacity: 0.85, letterSpacing: 6 }]}>NURSE</Text>
                </View>
            </View>
            <View style={{ alignItems: 'center', rowGap: 16 }}>
                <Text style={[T.bodyLarge, { color: M.onPrimary }]}>Care with confidence.</Text>
                <View style={{ width: 96, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.3)', overflow: 'hidden' }}
                    accessibilityRole="progressbar" accessibilityLabel="Loading">
                    <Animated.View style={{ height: 4, borderRadius: 2, backgroundColor: M.onPrimary, width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
                </View>
                <Text style={[T.bodyMedium, { color: M.onPrimary, opacity: 0.85 }]}>Powered by Cradlewell</Text>
            </View>
        </View>
    );
}
