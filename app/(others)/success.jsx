import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Dimensions, Text, TouchableOpacity, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';

const Success = () => {
    const { text, fromWhere } = useLocalSearchParams();
    const { width } = Dimensions.get('screen');

    const normalizeFont = (size) => {
        const deviceBased = RFValue(size);
        return deviceBased * 0.9;
    };

    const handleSubmit = () => {
        if (fromWhere === 'Review') router.navigate('/attendance');
        else router.navigate('/settings');
    }
    return (
        <>
            <View className='flex-1 justify-center'>
                <View className='mx-6 justify-center items-center'>
                    <Text style={{ fontSize: normalizeFont(14) }} className='text-[#252525] font-nunito-medium'>{text}</Text>
                    <Image contentFit='contain' style={{ height: width, width: width }} source={require('../../assets/images/success.png')} />
                </View>
                <TouchableOpacity onPress={handleSubmit} className="bg-[#5F47FF] mx-6 mt-20 rounded-md"><Text className=" text-white font-nunito-medium text-lg text-center py-3">Continue</Text></TouchableOpacity>
            </View>
        </>
    )
}

export default Success