import Checkbox from 'expo-checkbox';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useFormik } from 'formik';
import { useEffect, useState } from 'react';
import { Dimensions, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import ModableModal from '../../components/modals/modable';
import { loginValidationSchema } from '../../constants/validation';
import { useAuth } from '../../context/authcontext';
import { AxiosServices } from '../../services/api';
import { registerForPushNotificationsAsync } from '../../utils/registernotification';

const Index = () => {
    const { width } = Dimensions.get('window');
    const [isLoading, setIsLoading] = useState(false);
    const [checked, setChecked] = useState(false);
    const insets = useSafeAreaInsets();
    const { nurseLogin } = useAuth();
    const [fcmToken, setFcmToken] = useState(null);

    const [sosVisible, setSosModalVisible] = useState(false);
    const [submitError, setSubmitError] = useState(null);

    const normalizeFont = (size) => {
        const deviceBased = RFValue(size);
        return deviceBased * 0.9;
    };

    const handleOk = () => {
        setSosModalVisible(false);
        router.navigate('/countdown');
    }
    const isAndroid = Platform.OS === 'android';

    useEffect(() => {
        const getFcmToken = async () => {
            const token = await registerForPushNotificationsAsync();
            setFcmToken(token);
        }
        getFcmToken();
    }, []);

    const { values, errors, touched, setFieldValue, handleSubmit } = useFormik({
        initialValues: {
            phoneNumber: ''
        },
        validationSchema: loginValidationSchema,
        onSubmit: async () => {
            if (!checked) {
                Toast.show({ type: 'error', text1: 'Please check Terms & Conditions' });
                return
            }
            try {
                setIsLoading(true);
                const formdata = new FormData();
                formdata.append("phoneNumber", values.phoneNumber);
                formdata.append("fcmToken", fcmToken);
                formdata.append("fcmTokenType", Platform.OS === 'ios' ? 'ios' : 'android');
                const res = await AxiosServices.request('/nurse/login', 'POST', formdata);
                if (res?.status === 200) {
                    console.log(res?.data?.otp);
                    // Alert.alert(`OTP is ${res?.data?.otp}`);
                    await nurseLogin(res?.data?.token, values.phoneNumber);
                    router.navigate('/verification');
                }
            } catch (err) {
                console.log(err)
                // Toast.show({ type: 'error', text1: err?.response?.data?.message || "Network Error" });
                setSubmitError(err?.response?.data?.message || "Network Error");
            } finally {
                setIsLoading(false);
            }
        }
    });

    // console.log(token)

    return (
        <View style={{ paddingTop: Platform.OS === 'android' ? insets.top + 30 : insets.top, flex: 1 }} className="mx-6">
            <KeyboardAvoidingView
                keyboardVerticalOffset={insets.top}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1 }}
            >
                <ScrollView
                    contentContainerStyle={{ paddingBottom: 10 }}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <View className="flex items-center">
                        <Image className="mt-12" style={{ width: width * 0.7, height: width * 0.7 }} contentFit='contain' source={require('../../assets/images/loginImage.png')} />
                    </View>
                    <View className="flex mt-8">
                        <Text style={{ fontSize: normalizeFont(32) }} className="text-start flex-1 font-nunito-semibold">Login</Text>
                        <Text style={{ fontSize: normalizeFont(14) }} className="text-start text-[#4F4F4F] flex-1 font-nunito">Log in to continue supporting mothers and their little ones.</Text>
                        <View className="w-full my-8 gap-y-3">
                            <Text style={{ fontSize: normalizeFont(14) }} className="text-[#252525] font-nunito-medium">
                                Mobile Number
                            </Text>
                            <View className="flex-row items-center rounded-md bg-white">
                                <View className="px-2 py-4 border-r-[0.5px]">
                                    <Text style={{ fontSize: normalizeFont(12) }} className="text-[#252525] flex-1 font-nunito-medium">+91</Text>
                                </View>
                                <View className="relative flex-1">
                                    <TextInput
                                        maxLength={10}
                                        className="flex-1 px-4 py-4 font-nunito-semibold text-gray-800"
                                        style={{ fontSize: normalizeFont(12) }}
                                        keyboardType="phone-pad"
                                        value={values.phoneNumber}
                                        onFocus={() => setSubmitError(null)}
                                        onChangeText={(text) => {
                                            // 1. Sanitize the input to get only digits.
                                            //    Input: "+917207602544" -> Output: "917207602544"
                                            const sanitized = text.replace(/[^0-9]/g, '');

                                            // 2. THIS IS THE KEY: Take the last 10 characters of the string.
                                            //    Input: "917207602544" -> Output: "7207602544"
                                            // console.log(sanitized);

                                            // const finalValue = sanitized.slice(-10);

                                            // 3. Update the form state with the correct 10-digit number.
                                            setFieldValue('phoneNumber', sanitized);

                                            // 4. Dismiss the keyboard if the number is complete.
                                            if (sanitized.length === 10) {
                                                Keyboard.dismiss();
                                            }
                                        }}
                                    />
                                    {!values.phoneNumber && (
                                        <Text
                                            style={{
                                                position: 'absolute',
                                                left: 16,
                                                top: 14,
                                                fontSize: normalizeFont(12),
                                                fontFamily: 'nunito',
                                                color: '#888888',
                                            }}
                                        >
                                            Enter your number
                                        </Text>
                                    )}
                                </View>
                            </View>
                            {errors.phoneNumber && touched.phoneNumber && (
                                <Text style={{ fontSize: normalizeFont(12) }} className="font-nunito text-[#E31E25]">{errors.phoneNumber}</Text>
                            )}
                            {submitError && (
                                <Text style={{ fontSize: normalizeFont(12) }} className="text-[#DE1616] flex-1 font-nunito-medium">* {submitError}</Text>
                            )}
                            <Pressable onPress={() => setChecked(!checked)} className="flex-row items-center gap-x-2">
                                <Checkbox value={checked} onValueChange={() => setChecked(!checked)} style={{ width: 17, height: 17 }} />
                                <View className='flex-row flex-1'>
                                    <Text style={{ fontSize: normalizeFont(10) }} className="text-[#252525] font-nunito-medium">Accept</Text>
                                    <Text style={{ fontSize: normalizeFont(10) }} onPress={() => router.navigate({
                                        pathname: '/otherinfo',
                                        params: {
                                            headerTxt: 'Terms & Conditions'
                                        }
                                    })} className='text-[#5F47FF] font-nunito-medium'> Terms & Conditions</Text>
                                </View>
                            </Pressable>
                        </View>
                        <View className="gap-y-5">
                            <TouchableOpacity
                                onPress={handleSubmit}
                                disabled={isLoading}
                                style={{ paddingVertical: isLoading ? 0 : 12 }}
                                className="bg-[#5F47FF] flex-1 justify-center items-center overflow-hidden rounded-md"
                            >
                                {isLoading ? (
                                    <Image
                                        source={require('../../assets/gifs/baby-crawl.gif')}
                                        contentFit='contain'
                                        style={{ height: 48, width: width }}
                                    />
                                ) : (
                                    <Text className="text-white text-lg font-nunito-medium">Send OTP</Text>
                                )}
                            </TouchableOpacity>
                            {/* <Text className="text-center">or</Text>
                    <TouchableOpacity className="flex-row items-center py-3 justify-center bg-white border rounded-md">
                        <Image contentFit='contain' style={{ height: width * 0.075, width: width * 0.075, marginRight: 12 }} source={require('../../assets/images/google.png')} />
                        <Text className="text-lg font-nunito-medium">Continue with Google</Text>
                    </TouchableOpacity> */}
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
            {/* <TouchableOpacity onPress={() => setSosModalVisible(true)} className='px-2 rounded-full' style={{ top: isAndroid ? -30 : -35, paddingVertical: 13, right: isAndroid ? width * 0.078 : width * 0.075, backgroundColor: '#E31E25', position: 'absolute', top: width * 1.9, right: 0 }}>
                <Text style={{ fontSize: normalizeFont(16) }} className='font-nunito-medium text-white'>SOS</Text>
            </TouchableOpacity> */}
            <ModableModal visible={sosVisible} setModalVisible={setSosModalVisible} onSubmit={handleOk} title={'Are you sure want to send a emergency message?'} btnOneTitle={'OK'} btnTwoTitle={'Cancel'} />
        </View>
    )
}

export default Index