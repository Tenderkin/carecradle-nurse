import { router } from "expo-router";
import { useState } from "react";
import { Dimensions, Text, TouchableOpacity, View } from "react-native";
import { RFValue } from "react-native-responsive-fontsize";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from './Icon';
import { C } from "./ui";
import ModableModal from '../components/modals/modable';

const icons = {
    index: 'home-outline',
    slots: 'calendar-month-outline',
    attendance: 'clipboard-check-outline',
    settings: 'account-outline',
};

const title = {
    'index': 'Home',
    'slots': 'Schedule',
    'attendance': 'Attendance',
    'settings': 'Profile'
}

export default function CustomTabBar({ state, descriptors, navigation, emitter, navigateToTab }) {
    const { width } = Dimensions.get("screen")
    const [sosVisible, setSosModalVisible] = useState(false);

    const insets = useSafeAreaInsets();

    const normalizeFont = (size) => {
        const deviceBased = RFValue(size);
        return deviceBased * 0.9;
    };

    const handleOk = () => {
        setSosModalVisible(false);
        router.navigate('/countdown');
    }
    return (
        <>
            <View>
                <View style={{ position: 'absolute', top: -42, right: 0 }} className="flex-row z-50 justify-end">
                    <TouchableOpacity onPress={() => setSosModalVisible(true)} className='rounded-full items-center bg-transparent' style={{ paddingVertical: 13, paddingHorizontal: 8, marginHorizontal: width * 0.075, backgroundColor: '#C34C58' }}>
                        <Text style={{ fontSize: normalizeFont(16) }} className='font-jakarta-medium flex-1 text-white'>SOS</Text>
                    </TouchableOpacity>
                </View>
                {/* Light bar with a thin top line: every tab shows its icon and name; the open tab has a violet square
                    with a white icon and its name in violet. */}
                <View style={{ backgroundColor: C.page, borderTopWidth: 1, borderTopColor: C.border, paddingTop: 10, paddingBottom: Math.max(insets.bottom, 10) }} className="flex-row">
                    {/* SDK 58: tabs not opened yet may be missing from state.routes, and state.routeNames may be absent: use the four tabs. */}
                    {Object.keys(icons).map((name) => {
                        const route = state.routes.find((r) => r.name === name);
                        const isFocused = state.routes[state.index]?.name === name;

                        // SDK 58 passes emitter + navigateToTab(key); older versions passed navigation.
                        const onPress = () => {
                            if (!route) return;
                            const event = (emitter ?? navigation).emit({ type: "tabPress", target: route.key, canPreventDefault: true });
                            if (!isFocused && !event?.defaultPrevented) {
                                navigateToTab ? navigateToTab(route.key) : navigation.navigate(name);
                            }
                        };

                        return (
                            <TouchableOpacity key={name} onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: isFocused }}
                                accessibilityLabel={title[name]} className="flex-1 items-center gap-y-1">
                                <View style={{ width: 48, height: 40, borderRadius: 12, backgroundColor: isFocused ? C.violet : 'transparent' }} className="items-center justify-center">
                                    <MaterialCommunityIcons name={icons[name]} size={24} color={isFocused ? '#FFFFFF' : C.muted} />
                                </View>
                                <Text style={{ fontSize: normalizeFont(12), color: isFocused ? C.violet : C.muted }} className={isFocused ? 'font-jakarta-semibold' : 'font-jakarta'}>{title[name]}</Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </View>
            <ModableModal visible={sosVisible} setModalVisible={setSosModalVisible} onSubmit={handleOk} title={'Are you sure want to place an emergency call?'} btnOneTitle={'OK'} btnTwoTitle={'Cancel'} />
            {/* <ModableModal visible={sosSentVisible} onSubmit={() => setSosSentVisible(false)} title={'Your Emergency Message Is Sent. '} description="Lorem ipsum dolor sit amet consectetur." btnOneTitle="OK" /> */}
        </>
    );
}