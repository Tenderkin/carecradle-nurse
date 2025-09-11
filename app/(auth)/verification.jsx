import Feather from '@expo/vector-icons/Feather';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { router, Stack } from 'expo-router';
import { useFormik } from 'formik';
import { useEffect, useState } from 'react';
import { Dimensions, Keyboard, KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { OtpInput } from 'react-native-otp-entry';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { verificationValidationSchema } from '../../constants/validation';
import { useAuth } from '../../context/authcontext';
import { AxiosServices } from '../../services/api';

const Verification = () => {
    const { width } = Dimensions.get('window')
    const insets = useSafeAreaInsets();
    const [timer, setTimer] = useState(60);
    const [isLoading, setIsLoading] = useState(false);
    const { nurseVerify } = useAuth();

    useEffect(() => {
        if (timer === 0) return;

        const interval = setInterval(() => {
            setTimer((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);

        return () => clearInterval(interval);
    }, [timer]);

    const { values, errors, touched, handleSubmit, setFieldValue } = useFormik({
        initialValues: {
            otp: ''
        },
        validationSchema: verificationValidationSchema,
        onSubmit: async () => {
            try {
                setIsLoading(true);
                const formdata = new FormData();
                formdata.append("otp", values.otp);
                const res = await AxiosServices.request('/nurse/verify-otp', 'POST', formdata);
                if (res?.status === 200) {
                    // console.log(res?.data?.otp);
                    if (res?.data?.isProfileSubmitted) {
                        const token = await AsyncStorage.getItem('non-verified-token');
                        if (token) await nurseVerify(token);
                    }
                    router.navigate({
                        pathname: res?.data?.isProfileSubmitted ? '(tabs)' : '/myprofile',
                        params: {
                            fromWhere: 'verification'
                        }
                    })
                }
            } catch (err) {
                Toast.show({ type: 'error', text1: err?.response?.data?.message || "Network Error" });
                console.log(err?.response?.data);
            } finally {
                setIsLoading(false);
            }
        }
    });

    const handleResendOtp = async () => {
        try {
            setTimer(60);
            const res = await AxiosServices.request('/nurse/resend-otp', 'POST');
            if (res?.status === 200) {
                console.log(res?.data?.otp);
            }
        } catch (err) {
            Toast.show({ type: 'error', text1: err?.response?.data?.message });
            console.log(err);
        }
    }

    return (
        <>
            <Stack.Screen options={{
                header: () => (
                    <View className="flex-row mb-3" style={{ paddingTop: Platform.OS === 'android' ? insets.top + 30 : insets.top }}>
                        <TouchableOpacity onPress={() => router.back()} className="mx-6 bg-[#ECEEFF] rounded-full p-2">
                            <Feather name="chevron-left" size={24} color="black" />
                        </TouchableOpacity>
                    </View>
                )
            }} />
            <KeyboardAvoidingView
                className='mx-6'
                keyboardVerticalOffset={insets.top}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1 }}
            >
                <ScrollView
                    contentContainerStyle={{
                        paddingBottom: 70,
                        rowGap: 20,
                        alignItems: "center",
                    }}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <Image style={{ width: width * 0.7, height: width * 0.7 }} contentFit='contain' source={require('../../assets/images/loginImage.png')} />
                    <Text className="mt-12 font-inter text-4xl">OTP Verification</Text>
                    <OtpInput
                        theme={{
                            containerStyle: {
                                justifyContent: 'center',
                                gap: 12
                            },
                            pinCodeContainerStyle: {
                                width: 50,
                                height: 45,
                                borderRadius: 5,
                                borderWidth: 1,
                                justifyContent: "center",
                                alignItems: "center",
                                borderColor: "#4D6C1F"
                            },
                            focusedPinCodeContainerStyle: {
                                borderColor: "#4D6C1F",
                            },

                        }}
                        numberOfDigits={4}
                        onTextChange={(text) => {
                            setFieldValue('otp', text);
                        }}
                        onFilled={() => Keyboard.dismiss()}
                        type="numeric"
                    />
                    {errors.otp && touched.otp && (
                        <Text className="text-[#E31E25]">{errors.otp}</Text>
                    )}
                    <TouchableOpacity
                        onPress={handleSubmit}
                        style={{ paddingVertical: isLoading ? 0 : 12 }}
                        disabled={isLoading}
                        className="bg-[#5F47FF] w-full justify-center items-center overflow-hidden rounded-md"
                    >
                        {isLoading ? (
                            <Image
                                source={require('../../assets/gifs/baby-crawl.gif')}
                                contentFit='contain'
                                style={{ height: 48, width: width }}
                            />
                        ) : (
                            <Text className="text-white text-lg font-inter-medium">Submit</Text>
                        )}
                    </TouchableOpacity>
                    {timer > 0 ? <Text className="text-sm font-light">0.{timer}s</Text> : <TouchableOpacity onPress={handleResendOtp}><Text className="text-sm">RESEND</Text></TouchableOpacity>}
                </ScrollView>
            </KeyboardAvoidingView>
        </>
    )
}

export default Verification