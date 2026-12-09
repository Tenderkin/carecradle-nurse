import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Dimensions, Text, TouchableOpacity, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';

const Loggedout = () => {
    const { width } = Dimensions.get('screen');
    const normalizeFont = (size) => {
        const deviceBased = RFValue(size);
        return deviceBased * 0.9;
    };
    return (
        <>
            <View className='flex-1 justify-center'>
                <View className='mx-6 justify-center items-center'>
                    <Text style={{ fontSize: normalizeFont(14) }} className='text-[#25283D] font-jakarta-medium'>We are going to miss you!</Text>
                    <Image contentFit='contain' style={{ height: width, width: width }} source={require('../../assets/images/no_schedule.png')} />
                </View>
                <TouchableOpacity onPress={() => router.replace('/(auth)')} className="bg-[#5E49FE] mx-6 mt-20 rounded-xl"><Text style={{ fontSize: normalizeFont(14) }} className=" text-[#FFFFFF] font-jakarta-medium text-center py-3">Go to Login Screen</Text></TouchableOpacity>
            </View>
        </>
    )
}

export default Loggedout