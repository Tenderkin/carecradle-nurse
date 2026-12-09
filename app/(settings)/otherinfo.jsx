import { Feather } from '../../components/Icon';
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Platform, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { WebView } from "react-native-webview";
import { AxiosServices } from "../../services/api";

const OtherInfo = () => {
    const insets = useSafeAreaInsets();
    const { headerTxt } = useLocalSearchParams();
    const [policyData, setPolicyData] = useState({});
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        getPolicies();
    }, [])

    const getPolicies = async () => {
        try {
            setIsLoading(true);
            const res = await AxiosServices.request('/nurse/get-policies', 'GET');
            if (res?.status === 200) setPolicyData(res?.data);
        } catch (err) {
            Toast.show({ type: 'error', text1: err?.response?.data?.message || "Network Error" })
            console.log(err);
        } finally {
            setIsLoading(false);
        }
    }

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
                                className="mx-6 bg-[#DEE5FF] rounded-full p-2"
                            >
                                <Feather
                                    name="chevron-left"
                                    size={24}
                                    color="#5E49FE"
                                />
                            </TouchableOpacity>
                            <Text className="text-[#25283D] text-xl font-jakarta-medium">
                                {headerTxt}
                            </Text>
                        </View>
                    ),
                }}
            />
            {isLoading ? (
                <View className='flex-1 justify-center items-center'>
                    <ActivityIndicator size={'large'} color={'#5E49FE'} />
                </View>
            ) : (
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
                            <body>${headerTxt === 'Terms & Conditions' && !isLoading ? policyData?.termsAndConditions : policyData?.privacyPolicy}</body>
                        </html>
                    `,
                    }}
                    className="flex-1 m-3"
                />
            )}
        </>
    );
};

export default OtherInfo;