import { useEffect, useState } from 'react';
import { Linking, Text, View } from 'react-native';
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
                    console.log(err);
                }
            };
        }
        SosAction();
    }, [timer])
    return (
        <View className='flex-1 justify-center'>
            <Text className='text-3xl text-center tracking-[3px]'>SOS Call Triggered</Text>
            <Text className='text-[20vw] text-[#DE1616] text-center font-semibold'>{timer}</Text>
        </View>
    )
}

export default Countdown