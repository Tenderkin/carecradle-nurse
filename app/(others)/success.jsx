import { useLocalSearchParams } from 'expo-router';
import { Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const Success = () => {
    const { text } = useLocalSearchParams();
    const { width } = useSafeAreaInsets();
    return (
        <>
            <View className='flex-1 mx-6 justify-center items-center'>
                <Text>{text}</Text>
                <Image style={{ height: width * 0.7, width: width * 0.7 }} source={require('../../assets/images/success.png')} />
            </View>
            <TouchableOpacity className="bg-[#5F47FF] mx-6 mb-24 rounded-md"><Text className=" text-white text-lg text-center py-3">Go to Login Screen</Text></TouchableOpacity>
        </>
    )
}

export default Success