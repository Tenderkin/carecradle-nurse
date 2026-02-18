import Feather from '@expo/vector-icons/Feather';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { router, Stack } from 'expo-router';
import { useFormik } from 'formik';
import { useEffect, useState } from 'react';
// ✨ 1. Import AppState
import { AppState, Dimensions, KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import ModableModal from '../../components/modals/modable';
import OtpInputBox from '../../components/OtpInputBox';
import Timer from '../../components/otptimmer';
import { verificationValidationSchema } from '../../constants/validation';
import { useAuth } from '../../context/authcontext';
import { AxiosServices } from '../../services/api';

const Verification = () => {
    const { width } = Dimensions.get('window');
    const insets = useSafeAreaInsets();
    const [timer, setTimer] = useState(60);
    const [isLoading, setIsLoading] = useState(false);
    const { nurseVerify } = useAuth();
    const [invalidOtp, setInvalidOtp] = useState(null);

    const [seconds, setSeconds] = useState(60);



    const [sosVisible, setSosModalVisible] = useState(false);
    const normalizeFont = (size) => RFValue(size) * 0.9;
    const isAndroid = Platform.OS === 'android';

    const OTP_DURATION = 60; // seconds

    // ✨ 2. Create a reusable function to check and set the timer
    const checkOtpExpiry = async () => {
        try {
            const expiry = await AsyncStorage.getItem("verificationOtpExpiry");
            if (expiry) {
                const remaining = Math.floor((parseInt(expiry) - Date.now()) / 1000);
                if (remaining > 0) {
                    setTimer(remaining);
                } else {
                    setTimer(0);
                    await AsyncStorage.removeItem("verificationOtpExpiry");
                }
            }
        } catch (err) {
            console.log("Error loading timer:", err);
        }
    };

    // ✨ 3. Add a listener for app state changes
    useEffect(() => {
        const handleAppStateChange = (nextAppState) => {
            // Recalculate the timer whenever the app becomes active
            if (nextAppState === 'active') {
                checkOtpExpiry();
            }
        };

        const subscription = AppState.addEventListener('change', handleAppStateChange);

        return () => {
            subscription.remove();
        };
    }, []);


    // 🔹 Load timer from storage on initial mount
    useEffect(() => {
        // ✨ 4. Use the reusable function on initial load
        checkOtpExpiry();
    }, []);

    // 🔹 Countdown effect (this logic remains the same)
    useEffect(() => {
        if (timer === 0) return;

        const interval = setInterval(() => {
            setTimer((prev) => {
                if (prev > 1) {
                    return prev - 1;
                } else {
                    AsyncStorage.removeItem("verificationOtpExpiry");
                    return 0;
                }
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [timer]);

    useEffect(() => {
        if (timer > 0) {
            const interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);

            return () => clearInterval(interval); // Cleanup on unmount
        } else {
            // setIsDisabled(false); // Enable button after 60 seconds
        }
    }, [timer]);

    const { values, errors, touched, handleSubmit, setFieldValue } = useFormik({
        initialValues: { otp: '' },
        validationSchema: verificationValidationSchema,
        onSubmit: async () => {
            try {
                setIsLoading(true);
                const formdata = new FormData();
                formdata.append("otp", values.otp);

                const res = await AxiosServices.request('/nurse/verify-otp', 'POST', formdata);
                if (res?.status === 200) {
                    if (res?.data?.isProfileSubmitted) {
                        const token = await AsyncStorage.getItem('non-verified-token');
                        if (token) await nurseVerify(token);
                    }
                    await AsyncStorage.removeItem("verificationOtpExpiry");
                    setTimer(0);
                    router.replace({
                        pathname: res?.data?.isProfileSubmitted ? '(tabs)' : '/myprofile',
                        params: { fromWhere: 'verification' }
                    });
                }
            } catch (err) {
                setInvalidOtp(err?.response?.data?.message || 'Network error');
                console.log(err?.response?.data);
            } finally {
                setIsLoading(false);
            }
        }
    });

    // 🔹 Resend OTP
    const handleResendOtp = async () => {
        try {
            const newExpiry = Date.now() + OTP_DURATION * 1000;
            await AsyncStorage.setItem("verificationOtpExpiry", newExpiry.toString());
            setTimer(OTP_DURATION);

            const res = await AxiosServices.request('/nurse/resend-otp', 'POST');
            if (res?.status === 200) {
                console.log("Resent OTP:", res?.data?.otp);
            }
        } catch (err) {
            Toast.show({ type: 'error', text1: err?.response?.data?.message });
            console.log(err);
        }
    };

    const handleOk = () => {
        setSosModalVisible(false);
        router.navigate('/countdown');
    };

    return (
        <>
            <Stack.Screen options={{
                header: () => (
                    <View className="flex-row mb-3" style={{ paddingTop: isAndroid ? insets.top + 30 : insets.top }}>
                        <TouchableOpacity onPress={() => router.back()} className="mx-6 bg-[#ECEEFF] rounded-full p-2">
                            <Feather name="chevron-left" size={24} color="black" />
                        </TouchableOpacity>
                    </View>
                )
            }} />

            <KeyboardAvoidingView
                className='mx-6'
                keyboardVerticalOffset={15}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1 }}
            >
                <ScrollView
                    contentContainerStyle={{ paddingBottom: 70, rowGap: 20, alignItems: "center" }}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <Image
                        style={{ width: width * 0.7, height: width * 0.7 }}
                        contentFit='contain'
                        source={require('../../assets/images/loginImage.png')}
                    />
                    <View className='mt-6'>
                        <Text style={{ fontSize: normalizeFont(32) }} className="font-nunito-semibold text-center">OTP Verification</Text>
                        <Text style={{ fontSize: normalizeFont(14) }} className="font-nunito text-center text-[#4F4F4F]">
                            Enter the OTP sent to your mobile number to continue securely.
                        </Text>
                    </View>

                    <View className='items-start gap-y-2'>
                        <OtpInputBox
                            digits={4}
                            value={values.otp}
                            onChange={(text) => {
                                setInvalidOtp(null); // Clear server error on new input
                                setFieldValue("otp", text);
                            }}
                            onFilled={() => console.log(values.otp)} // Auto-submit when filled
                            error={!!(errors.otp && touched.otp || invalidOtp)} // Combine errors
                            autoFocus={false}
                        />
                        {errors.otp && touched.otp && (
                            <Text style={{ fontSize: normalizeFont(12) }} className="text-[#DE1616] font-nunito-medium">* {errors.otp}</Text>
                        )}
                        {invalidOtp && (
                            <Text style={{ fontSize: normalizeFont(12) }} className="text-[#DE1616] font-nunito-medium">* {invalidOtp}</Text>
                        )}
                    </View>

                    <TouchableOpacity
                        onPress={handleSubmit}
                        style={{ paddingVertical: isLoading ? 0 : 12 }}
                        disabled={isLoading}
                        className="bg-[#5F47FF] w-full mt-14 justify-center items-center overflow-hidden rounded-md"
                    >
                        {isLoading ? (
                            <Image
                                source={require('../../assets/gifs/baby-crawl.gif')}
                                contentFit='contain'
                                style={{ height: 48, width: width }}
                            />
                        ) : (
                            <Text style={{ fontSize: normalizeFont(14) }} className="text-white font-nunito-medium">Submit</Text>
                        )}
                    </TouchableOpacity>

                    {/* {timer > 0 ? (
                        <Text style={{ fontSize: normalizeFont(12) }} className="font-nunito">{`${timer}sec`}</Text>
                    ) : (
                        <TouchableOpacity onPress={handleResendOtp}>
                            <Text style={{ fontSize: normalizeFont(10) }} className="font-nunito-medium">RESEND</Text>
                        </TouchableOpacity>
                    )} */}


                    <Timer
                        seconds={seconds}
                        setSeconds={setSeconds}
                        duration={60}
                        handleResendOTP={handleResendOtp}
                    />
                </ScrollView>
            </KeyboardAvoidingView>
            <TouchableOpacity onPress={() => setSosModalVisible(true)} className='px-2 rounded-full' style={{ paddingVertical: 13, marginHorizontal: 24, backgroundColor: '#E31E25', position: 'absolute', top: width * 1.9, right: 0 }}>
                <Text style={{ fontSize: normalizeFont(16) }} className='font-nunito-medium text-white'>SOS</Text>
            </TouchableOpacity>
            <ModableModal
                visible={sosVisible}
                setModalVisible={setSosModalVisible}
                onSubmit={handleOk}
                title={'Are you sure want to send a emergency message?'}
                btnOneTitle={'OK'}
                btnTwoTitle={'Cancel'}
            />
        </>
    );
};

export default Verification;