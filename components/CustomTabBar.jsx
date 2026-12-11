// Floating glass tab bar (design I): five tabs, each an icon and its name.
// The open tab gets a light-blue tile behind its icon.
// Glass on the phone = see-through white + white rim + soft shadow (no blur library, so no new build needed).
// On the web a real backdrop blur is added. Screens keep paddingBottom 120 so nothing hides under the bar.
import { useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from './Icon';
import { M, T } from "./ui";

const TABS = [
    { name: 'index', icon: 'home', title: 'Home' },
    { name: 'slots', icon: 'schedule', title: 'Schedule' },
    { name: 'attendance', icon: 'attendance', title: 'Attendance' },
    { name: 'leave', icon: 'leave', title: 'Leave' },
    { name: 'settings', icon: 'profile', title: 'Profile' },
];

const WEB = Platform.OS === 'web';
const GLASS = {
    backgroundColor: WEB ? 'rgba(255,255,255,0.66)' : 'rgba(255,255,255,0.90)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.95)',
    borderRadius: 26,
    boxShadow: '0px 10px 28px rgba(14,58,102,0.16)',
    ...(WEB ? { backdropFilter: 'blur(18px) saturate(160%)', WebkitBackdropFilter: 'blur(18px) saturate(160%)' } : null),
};

function Tab({ tab, on, onPress }) {
    const [down, setDown] = useState(false);
    return (
        <Pressable onPress={onPress} onPressIn={() => setDown(true)} onPressOut={() => setDown(false)}
            accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={tab.title}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center', rowGap: 3, minHeight: 60, opacity: down ? 0.6 : 1 }}>
            <View style={{
                paddingHorizontal: 12, paddingVertical: 5, borderRadius: 12, borderWidth: 1,
                backgroundColor: on ? M.primaryContainer : 'transparent',
                borderColor: on ? '#C6DDF5' : 'transparent',
            }}>
                <Icon name={tab.icon} size={22} color={on ? M.primary : M.onSurfaceVariant} filled={on} />
            </View>
            <Text numberOfLines={1} style={[T.labelMedium, { color: on ? M.onPrimaryContainer : M.onSurfaceVariant, fontFamily: on ? 'jakartaBold' : 'jakartaMedium' }]}>{tab.title}</Text>
        </Pressable>
    );
}

export default function CustomTabBar({ state, navigation, emitter, navigateToTab }) {
    const insets = useSafeAreaInsets();
    const current = state.routes[state.index]?.name;

    return (
        <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 14, paddingBottom: Math.max(insets.bottom, 10) + 6 }}>
            <View accessibilityRole="tablist" style={[GLASS, { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, paddingVertical: 6 }]}>
                {/* SDK 58: tabs not opened yet may be missing from state.routes; use the fixed list. */}
                {TABS.map((tab) => {
                    const route = state.routes.find((r) => r.name === tab.name);
                    const on = current === tab.name;
                    const onPress = () => {
                        if (!route) return;
                        const event = (emitter ?? navigation).emit({ type: "tabPress", target: route.key, canPreventDefault: true });
                        if (on || event?.defaultPrevented) return;
                        if (navigateToTab) navigateToTab(route.key); else navigation.navigate(tab.name);
                    };
                    return <Tab key={tab.name} tab={tab} on={on} onPress={onPress} />;
                })}
            </View>
        </View>
    );
}
