import Feather from '@expo/vector-icons/Feather';
import { router, Stack } from 'expo-router';
import { useFormik } from 'formik';
import { useEffect, useState } from 'react';
import { Dimensions, Image, Text, TouchableOpacity, View } from 'react-native';
import { OtpInput } from 'react-native-otp-entry';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { verificationValidationSchema } from '../../constants/validation';
import { useAuth } from '../../context/authcontext';
import { AxiosServices } from '../../services/api';

const Verification = () => {
    const { width } = Dimensions.get('window')
    const insets = useSafeAreaInsets();
    const [timer, setTimer] = useState(60);
    const { nurseLogin } = useAuth();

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
                const formdata = new FormData();
                formdata.append("otp", values.otp);
                const res = await AxiosServices.request('/nurse/verify-otp', 'POST', formdata);
                if (res?.status === 200) router.replace('(tabs)')
            } catch (err) {
                console.log(err)
            }
        }
    })

    return (
        <>
            <Stack.Screen options={{
                header: () => (
                    <View className="flex-row" style={{ paddingTop: insets.top + 30 }}>
                        <TouchableOpacity onPress={() => router.back()} className="mx-6 bg-[#ECEEFF] rounded-full p-2">
                            <Feather name="chevron-left" size={24} color="black" />
                        </TouchableOpacity>
                    </View>
                )
            }} />
            <View className="flex-1 mx-6 items-center gap-y-5">
                <Image style={{ width: width * 0.7, height: width * 0.7, resizeMode: 'contain' }} source={require('../../assets/images/loginImage.png')} />
                <Text className="mt-12 text-4xl">OTP Verification</Text>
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
                    onTextChange={(text) => setFieldValue('otp', text)}
                    type="numeric"
                />
                {errors.otp && touched.otp && (
                    <Text className="text-[#E31E25]">{errors.otp}</Text>
                )}
                <TouchableOpacity onPress={handleSubmit} className="w-full mt-12 bg-[#5F47FF] rounded-md"><Text className="text-white text-lg py-3 text-center">Submit</Text></TouchableOpacity>
                {timer > 0 ? <Text className="text-sm font-light">0.{timer}s</Text> : <TouchableOpacity onPress={() => setTimer(60)}><Text className="text-sm">RESEND</Text></TouchableOpacity>}
            </View>
        </>
    )
}

export default Verification