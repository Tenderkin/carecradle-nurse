import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import Toast from "react-native-toast-message";
import { WebView } from "react-native-webview";
import { BackHeader, M } from "../../components/ui";
import { AxiosServices } from "../../services/api";

const OtherInfo = () => {
    const { headerTxt } = useLocalSearchParams();
    const [policyData, setPolicyData] = useState({});
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        AxiosServices.request('/nurse/get-policies', 'GET')
            .then((res) => { if (res?.status === 200) setPolicyData(res?.data); },
                (err) => {
                    Toast.show({ type: 'error', text1: err?.response?.data?.message || "Network Error" });
                    console.log(err);
                })
            .finally(() => setIsLoading(false));
    }, []);


    return (
        <>
            <Stack.Screen
                options={{
                    header: () => <BackHeader title={headerTxt} onBack={() => router.back()} />,
                    contentStyle: { backgroundColor: M.surface },
                }}
            />
            {isLoading ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: M.surface }}>
                    <ActivityIndicator size={'large'} color={M.primary} />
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
                                    body { font-size: 16px; color: ${M.onSurface}; background: ${M.surface}; line-height: 1.6; padding: 16px; font-family: sans-serif; } a { color: ${M.primary}; }
                                </style>
                            </head>
                            <body>${headerTxt === 'Terms & Conditions' && !isLoading ? policyData?.termsAndConditions : policyData?.privacyPolicy}</body>
                        </html>
                    `,
                    }}
                    style={{ flex: 1, backgroundColor: M.surface }}
                />
            )}
        </>
    );
};

export default OtherInfo;