import { router } from 'expo-router';
import { Dimensions, Image, Text, TouchableOpacity, View } from 'react-native';

const Loggedout = () => {
    const { width } = Dimensions.get('window');
    return (
        <>
            <View className='flex-1 mx-6 justify-center items-center'>
                <Text>We are going to miss you!</Text>
                <Image style={{ height: width * 0.7, width: width * 0.7 }} source={require('../../assets/images/no_schedule.png')} />
            </View>
            <TouchableOpacity onPress={() => router.replace('/(auth)')} className="bg-[#5F47FF] mx-6 mb-24 rounded-md"><Text className=" text-white text-lg text-center py-3">Go to Login Screen</Text></TouchableOpacity>
        </>
    )
}

export default Loggedout