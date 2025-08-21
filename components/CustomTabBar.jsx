import { ImageBackground, Text, TouchableOpacity, View } from "react-native";
import HomeIcon from "../assets/SVGs/home";
import SettingIcon from "../assets/SVGs/setting";
import SlotIcon from "../assets/SVGs/slot";
import TimeIcon from "../assets/SVGs/time";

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
    return (
        <ImageBackground className="border" source={require('../assets/images/navbar.png')}>
            <View style={{ columnGap: 30, paddingHorizontal: 25, paddingTop: 15, paddingBottom: 35 }} className="flex-row bg-gray-500">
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
                                <Icon color={isFocused ? "#5F47FF" : "#888888"} />
                            </View>
                            {isFocused && <Text style={{ marginLeft: 7, color: "#5F47FF" }}>{title[route.name]}</Text>}
                        </TouchableOpacity>
                    );
                })}
            </View>
        </ImageBackground>
    );
}