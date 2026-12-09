// Shown instead of the app (Home, Slots, Attendance, Settings) until the nurse may use it:
// her account must be approved on this app's server, and her mobile number and email must match a Cradlewell nurse.
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ActivityIndicator, Dimensions, Text, TouchableOpacity, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/authcontext';

const normalizeFont = (size) => RFValue(size) * 0.9;
const TITLES = {
    pending: 'Waiting for approval',
    unmatched: 'Account not set up yet',
    signin: 'Please sign in again',
    offline: 'No connection',
};

export default function AccessGate({ access, onRetry }) {
    const { width } = Dimensions.get('window');
    const insets = useSafeAreaInsets();
    const { nurseLogout } = useAuth();
    const logout = async () => {
        await nurseLogout();
        router.replace('/(auth)');
    };

    if (!access) {
        return (
            <View className="flex-1 bg-white items-center justify-center">
                <ActivityIndicator size="large" color="#5E49FE" />
            </View>
        );
    }

    return (
        <View className="flex-1 bg-white px-6 justify-center" style={{ paddingTop: insets.top, paddingBottom: insets.bottom + 24 }}>
            <View className="items-center gap-y-4">
                <Image contentFit="contain" style={{ height: width * 0.45, width: width * 0.45 }} source={require('../assets/images/no_schedule.png')} />
                <Text style={{ fontSize: normalizeFont(20) }} className="font-jakarta-bold text-[#25283D] text-center">{TITLES[access.kind] ?? 'Please try again'}</Text>
                <Text style={{ fontSize: normalizeFont(13) }} className="font-jakarta text-[#646B7D] text-center">{access.message}</Text>
            </View>
            <View className="gap-y-3 mt-10">
                {access.kind !== 'signin' && (
                    <TouchableOpacity onPress={onRetry} className="bg-[#5E49FE] rounded-xl">
                        <Text style={{ fontSize: normalizeFont(14) }} className="text-[#FFFFFF] font-jakarta-semibold py-3 text-center">Check again</Text>
                    </TouchableOpacity>
                )}
                <TouchableOpacity onPress={logout} className={access.kind === 'signin' ? 'bg-[#5E49FE] rounded-xl' : 'border border-[#5E49FE] rounded-xl'}>
                    <Text style={{ fontSize: normalizeFont(14) }} className={`${access.kind === 'signin' ? 'text-[#FFFFFF]' : 'text-[#5E49FE]'} font-jakarta-semibold py-3 text-center`}>
                        {access.kind === 'signin' ? 'Go to Login' : 'Logout'}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}
