import AsyncStorage from '@react-native-async-storage/async-storage';
import Checkbox from 'expo-checkbox';
import { router } from 'expo-router';
import { useFormik } from 'formik';
import { useState } from 'react';
import { Dimensions, Image, Pressable, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { loginValidationSchema } from '../../constants/validation';
import { useAuth } from '../../context/authcontext';
import { AxiosServices } from '../../services/api';

const Index = () => {
    const { width } = Dimensions.get('window');
    const [isLoading, setIsLoading] = useState(false);
    const [checked, setChecked] = useState(false);
    const { token, nurseLogin } = useAuth();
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
                const formdata = new FormData();
                formdata.append("phoneNumber", values.phoneNumber);
                await AsyncStorage.setItem('userPhoneNumber', values.phoneNumber);
                const res = await AxiosServices.request('/nurse/login', 'POST', formdata);
                if (res?.status === 200) {
                    console.log(res?.data?.otp);
                    await nurseLogin(res?.data?.token);
                    router.navigate('/verification');
                }
            } catch (err) {
                console.log(err)
            }

        }
    })

    // console.log("Token:\n",token);

    return (
        <SafeAreaView className="mx-6">
            <View className="flex items-center">
                <Image className="mt-12" style={{ width: width * 0.7, height: width * 0.7, resizeMode: 'contain' }} source={require('../../assets/images/loginImage.png')} />
            </View>
            <View className="flex mt-8">
                <Text className="text-4xl text-start font-medium">Login</Text>
                <View className="w-full my-10 gap-y-3">
                    <Text className="text-[#252525] text-lg">
                        Mobile number
                    </Text>
                    <View className="flex-row items-center rounded-md bg-white">
                        <View className="px-2 py-4 border-r-[0.5px]">
                            <Text className="text-[#252525] font-medium">+91</Text>
                        </View>
                        <TextInput
                            maxLength={10}
                            className="flex-1 px-4 py-4 text-gray-800"
                            placeholder="Enter your number"
                            keyboardType="phone-pad"
                            value={values.phoneNumber}
                            onChangeText={(text) => setFieldValue('phoneNumber', text)}
                        />
                    </View>
                    {errors.phoneNumber && touched.phoneNumber && (
                        <Text className="text-[#E31E25]">{errors.phoneNumber}</Text>
                    )}
                    <Pressable onPress={() => setChecked(!checked)} className="flex-row gap-x-2">
                        <Checkbox value={checked} onValueChange={() => setChecked(!checked)} style={{ width: 17, height: 17 }} />
                        <Text className="text-sm text-[#252525] font-medium">Accept Terms & Condition</Text>
                    </Pressable>
                </View>
                <View className="gap-y-5">
                    <TouchableOpacity onPress={handleSubmit} className="bg-[#5F47FF] rounded-md"><Text className="text-white text-lg py-3 text-center">Send OTP</Text></TouchableOpacity>
                    <Text className="text-center">or</Text>
                    <TouchableOpacity className="flex-row items-center justify-center bg-white border rounded-md">
                        <Image className="mr-3" source={require('../../assets/images/google.png')} />
                        <Text className="text-lg py-3">Continue with Google</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </SafeAreaView>
    )
}

export default Index