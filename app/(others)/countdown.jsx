import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Text, TouchableOpacity, View } from 'react-native';
import Toast from 'react-native-toast-message';
import { AxiosServices } from '../../services/api';

const Countdown = () => {
    const [timer, setTimer] = useState(5);

    useEffect(() => {
        if (timer === 0) return;

        const interval = setInterval(() => {
            setTimer((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);

        return () => clearInterval(interval);
    }, [timer]);

    useEffect(() => {
        const SosAction = async () => {
            if (timer === 0) {
                try {
                    const res = await AxiosServices.request('/nurse/get-sos-number', 'GET');
                    if (res?.status === 200) {
                        Linking.openURL(`tel:${res?.data?.emergencyHotline}`);
                        return;
                    }
                } catch (err) {
                    Toast.show({ type: 'error', text1: err?.response?.data?.message || "Network Error" });
                    console.log(err);
                }
            };
        }
        SosAction();
    }, [timer])
    return (
        <View className='flex-1 justify-center'>
            <View className='flex-1 justify-center mt-12 items-center'>
                <Text className='text-3xl font-nunito text-center tracking-[3px]'>SOS Call Triggered</Text>
                <Text className='text-[30vw] text-[#DE1616] text-center font-nunito-semibold'>{timer}</Text>
            </View>
            <TouchableOpacity onPress={() => router.back()} className='bg-[#DE1616] mb-12 p-3 mx-5 rounded-md'>
                <Text className='text-white font-nunito-medium text-center'>Cancel</Text>
            </TouchableOpacity>
        </View>
    )
}

export default Countdown