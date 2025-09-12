import Feather from "@expo/vector-icons/Feather";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { Platform, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

const OtherInfo = () => {
    const insets = useSafeAreaInsets();
    const { headerTxt, content } = useLocalSearchParams();

    return (
        <>
            <Stack.Screen
                options={{
                    header: () => (
                        <View
                            className="flex-row items-center mb-3"
                            style={{
                                paddingTop:
                                    Platform.OS === "android"
                                        ? insets.top + 30
                                        : insets.top,
                            }}
                        >
                            <TouchableOpacity
                                onPress={() => router.back()}
                                className="mx-6 bg-[#ECEEFF] rounded-full p-2"
                            >
                                <Feather
                                    name="chevron-left"
                                    size={24}
                                    color="black"
                                />
                            </TouchableOpacity>
                            <Text className="text-[#252525] text-xl font-nunito-medium">
                                {headerTxt}
                            </Text>
                        </View>
                    ),
                }}
            />
            <WebView
                originWhitelist={["*"]}
                source={{
                    html: `
                        <html>
                            <head>
                                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                                <style>
                                    body { font-size: 16px; color: #333; line-height: 1.6; padding: 16px; }
                                </style>
                            </head>
                            <body>${content}</body>
                        </html>
                    `,
                }}
                className="flex-1 m-3"
            />
        </>
    );
};

export default OtherInfo;