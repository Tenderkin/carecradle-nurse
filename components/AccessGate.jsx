// Shown instead of the app (Home, Slots, Attendance, Settings) until the nurse may use it:
// her account must be approved on this app's server, and her mobile number and email must match a Cradlewell nurse.
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { useAuth } from '../context/authcontext';
import { Icon } from './Icon';
import { Button, M, T, useAppWidth } from './ui';

const TITLES = {
    pending: 'Waiting for approval',
    unmatched: 'Account not set up yet',
    signin: 'Please sign in again',
    offline: 'No connection',
};

export default function AccessGate({ access, onRetry }) {
    const width = useAppWidth();
    const insets = useSafeAreaInsets();
    const { nurseLogout } = useAuth();
    const logout = async () => {
        await nurseLogout();
        router.replace('/(auth)');
    };

    if (!access) {
        return (
            <View style={{ flex: 1, backgroundColor: M.surface, alignItems: 'center', justifyContent: 'center' }}>
                <ActivityIndicator size="large" color={M.primary} />
            </View>
        );
    }

    if (access.kind === 'pending') return <Pending onRetry={onRetry} logout={logout} />;

    return (
        <View style={{ flex: 1, backgroundColor: M.surface, paddingHorizontal: 24, justifyContent: 'center', paddingTop: insets.top, paddingBottom: insets.bottom + 24 }}>
            <View style={{ alignItems: 'center', rowGap: 16 }}>
                <Image contentFit="contain" style={{ height: width * 0.45, width: width * 0.45 }} source={require('../assets/images/no_schedule.png')} />
                <Text style={[T.headlineSmall, { textAlign: 'center' }]} accessibilityRole="header">{TITLES[access.kind] ?? 'Please try again'}</Text>
                <Text style={[T.bodyLarge, { textAlign: 'center', color: M.onSurfaceVariant }]}>{access.message}</Text>
            </View>
            <View style={{ rowGap: 12, marginTop: 40 }}>
                {access.kind !== 'signin' && <Button title="Check again" icon="refresh" onPress={onRetry} />}
                <Button
                    title={access.kind === 'signin' ? 'Go to Login' : 'Logout'}
                    kind={access.kind === 'signin' ? 'primary' : 'danger'}
                    icon={access.kind === 'signin' ? 'log-in' : 'log-out'}
                    onPress={logout}
                />
            </View>
        </View>
    );
}

// Her profile is with the care team: where she is in the approval, and a button to check again.
function Pending({ onRetry, logout }) {
    const insets = useSafeAreaInsets();
    return (
        <ScrollView style={{ flex: 1, backgroundColor: M.surface }}
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }}>
            <View style={{ alignItems: 'center' }}>
                <SubmittedArt />
                <Text style={[T.headlineMedium, { fontFamily: 'jakartaBold', textAlign: 'center', marginTop: 12 }]} accessibilityRole="header">Profile submitted</Text>
            </View>

            <View style={{ marginTop: 22, paddingHorizontal: 4 }} accessibilityRole="list">
                <Step state="done" title="Details submitted" text="Your profile has been received." />
                <Step state="now" title="Under review" text="Cradlewell admin is checking your details and documents." />
                <Step state="next" title="Account approved" text="You can start using the app." last />
            </View>

            <View style={{ rowGap: 12, marginTop: 8 }}>
                <Button title="Check approval status" icon="refresh" onPress={onRetry} />
                <Button title="Logout" kind="danger" icon="log-out" onPress={logout} />
            </View>
        </ScrollView>
    );
}

const STEP = {
    done: { bg: M.successContainer, fg: M.success, icon: 'check', label: 'done' },
    now: { bg: M.primary, fg: M.onPrimary, icon: 'hourglass', label: 'in progress' },
    next: { bg: M.surfaceHigh, fg: M.outline, icon: 'check', label: 'not yet' },
};
function Step({ state, title, text, last }) {
    const s = STEP[state];
    return (
        <View style={{ flexDirection: 'row', columnGap: 14, paddingBottom: 18 }} accessible accessibilityLabel={`${title}, ${s.label}. ${text}`}>
            <View style={{ alignItems: 'center' }}>
                <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: s.bg, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name={s.icon} size={state === 'now' ? 16 : 18} color={s.fg} weight={state === 'done' ? 'bold' : 'regular'} />
                </View>
                {!last && <View style={{ position: 'absolute', top: 36, bottom: -16, width: 2, borderRadius: 1, backgroundColor: state === 'done' ? M.success : M.outlineVariant }} />}
            </View>
            <View style={{ flex: 1, paddingTop: 2 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', columnGap: 8 }}>
                    <Text style={[T.titleSmall, { fontSize: 15, color: state === 'now' ? M.primary : state === 'next' ? M.onSurfaceVariant : M.onSurface }]}>{title}</Text>
                    {state === 'now' && (
                        <View style={{ backgroundColor: M.primaryContainer, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 2 }}>
                            <Text style={[T.labelMedium, { color: M.onPrimaryContainer }]}>Now</Text>
                        </View>
                    )}
                </View>
                <Text style={[T.bodyMedium, { marginTop: 2 }]}>{text}</Text>
            </View>
        </View>
    );
}

// A clipboard with her profile and a clock, in the app's blues.
function SubmittedArt() {
    return (
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Svg width={230} height={168} viewBox="0 0 230 168">
            <Ellipse cx={115} cy={92} rx={104} ry={70} fill={M.primaryContainer} />
            <Circle cx={40} cy={38} r={6} fill="#C6DDF5" />
            <Circle cx={198} cy={140} r={4} fill="#C6DDF5" />
            <Path d="M30 150c-8-22 2-44 16-52-2 18 2 34-6 52z" fill="#8FC1EE" />
            <Path d="M40 150c2-26 14-38 28-42-6 16-8 30-18 42z" fill="#5FA2E6" />
            <Rect x={72} y={30} width={96} height={122} rx={12} fill="#FFFFFF" stroke="#C6DDF5" strokeWidth={2} />
            <Rect x={98} y={22} width={44} height={18} rx={6} fill={M.primary} />
            <Circle cx={120} cy={70} r={16} fill={M.primaryContainer} />
            <Circle cx={120} cy={65} r={6} fill={M.primary} />
            <Path d="M109 80c2-7 7-10 11-10s9 3 11 10" fill={M.primary} />
            <Rect x={92} y={96} width={56} height={7} rx={3.5} fill={M.outlineVariant} />
            <Rect x={92} y={110} width={44} height={7} rx={3.5} fill={M.outlineVariant} />
            <Rect x={92} y={124} width={50} height={7} rx={3.5} fill={M.primaryContainer} />
            <Circle cx={170} cy={120} r={26} fill="#FFFFFF" stroke={M.primary} strokeWidth={4} />
            <Path d="M170 106v15l9 6" stroke={M.onPrimaryContainer} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <Path d="M186 40l8-8M192 54l11-2M178 30l2-10" stroke="#5FA2E6" strokeWidth={3} strokeLinecap="round" />
        </Svg>
        </View>
    );
}
