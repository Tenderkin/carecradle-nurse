import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Dimensions, Text, TouchableOpacity, View } from 'react-native';

const Loggedout = () => {
    const { width } = Dimensions.get('screen');
    return (
        <>
            <View className='flex-1 justify-center'>
                <View className='mx-6 justify-center items-center'>
                    <Text className='text-[#252525] font-nunito-medium'>We are going to miss you!</Text>
                    <Image contentFit='contain' style={{ height: width, width: width }} source={require('../../assets/images/no_schedule.png')} />
                </View>
                <TouchableOpacity onPress={() => router.replace('/(auth)')} className="bg-[#5F47FF] mx-6 mt-20 rounded-md"><Text className=" text-white font-nunito text-lg text-center py-3">Go to Login Screen</Text></TouchableOpacity>
            </View>
        </>
    )
}

export default Loggedout