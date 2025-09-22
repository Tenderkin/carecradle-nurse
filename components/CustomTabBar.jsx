import { router } from "expo-router";
import { useState } from "react";
import { Dimensions, ImageBackground, Text, TouchableOpacity, View } from "react-native";
import { RFValue } from "react-native-responsive-fontsize";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import HomeIcon from "../assets/SVGs/home";
import SettingIcon from "../assets/SVGs/setting";
import SlotIcon from "../assets/SVGs/slot";
import TimeIcon from "../assets/SVGs/time";
import ModableModal from '../components/modals/modable';

const icons = {
    index: HomeIcon,
    slots: SlotIcon,
    attendance: TimeIcon,
    settings: SettingIcon,
};

const title = {
    'index': 'Home',
    'slots': 'Slots',
    'attendance': 'Attendance',
    'settings': 'Settings'
}

export default function CustomTabBar({ state, descriptors, navigation }) {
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
            <View style={{ paddingBottom: insets.bottom, backgroundColor: '#FFFFFF' }}>
                <View style={{ position: 'absolute', top: -44, right: 0 }} className="flex-row z-50 justify-end">
                    <TouchableOpacity onPress={() => setSosModalVisible(true)} className='rounded-full items-center bg-transparent' style={{ paddingVertical: 13, paddingHorizontal: 8, marginHorizontal: width * 0.075, backgroundColor: '#E31E25' }}>
                        <Text style={{ fontSize: normalizeFont(16) }} className='font-nunito-medium flex-1 text-white'>SOS</Text>
                    </TouchableOpacity>
                </View>
                <ImageBackground imageStyle={{ resizeMode: 'stretch', width: width }} source={require('../assets/images/navbar.png')}>
                    <View style={{ paddingTop: 10, justifyContent: 'space-evenly' }} className="flex-row">
                        {state.routes.map((route, index) => {
                            const isFocused = state.index === index;
                            const Icon = icons[route.name];

                            const onPress = () => {
                                const event = navigation.emit({
                                    type: "tabPress",
                                    target: route.key,
                                });
                                if (!isFocused && !event.defaultPrevented) {
                                    navigation.navigate(route.name);
                                }
                            };

                            return (
                                <TouchableOpacity
                                    key={route.key}
                                    onPress={onPress}
                                    style={{
                                        flexDirection: "row",
                                        alignItems: "center",
                                    }}
                                >
                                    <View style={[
                                        isFocused && {
                                            backgroundColor: "#DDE0FF",
                                            padding: 8,
                                            borderRadius: 99,
                                        },
                                    ]}
                                    >
                                        <Icon size={22} color={isFocused ? "#5F47FF" : "#888888"} />
                                    </View>
                                    {isFocused && <Text className="font-nunito-medium" style={{ marginLeft: 7, color: "#5F47FF", fontSize: normalizeFont(12) }}>{title[route.name]}</Text>}
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </ImageBackground>
                <View style={{ height: 10 }} className="w-full bg-white" />
            </View>
            <ModableModal visible={sosVisible} setModalVisible={setSosModalVisible} onSubmit={handleOk} title={'Are you sure want to place an emergency call?'} btnOneTitle={'OK'} btnTwoTitle={'Cancel'} />
            {/* <ModableModal visible={sosSentVisible} onSubmit={() => setSosSentVisible(false)} title={'Your Emergency Message Is Sent. '} description="Lorem ipsum dolor sit amet consectetur." btnOneTitle="OK" /> */}
        </>
    );
}