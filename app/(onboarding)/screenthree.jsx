import AntDesign from '@expo/vector-icons/AntDesign';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Dimensions, Image, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const ScreenThree = () => {
    const { width } = Dimensions.get('window');
    const insets = useSafeAreaInsets();
    return (
        <LinearGradient colors={["#6388FF", "#5F47FF"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ paddingTop: insets.top }} className='flex-1 justify-evenly px-6'>
            <TouchableOpacity onPress={() => router.replace('/(auth)')}>
                <Text style={{ textAlign: 'right' }} className='text-[16px] text-white underline'>Skip</Text>
            </TouchableOpacity>
            <View>
                <Text className='text-[40px] text-white font-semibold mb-2'>Get{'\n'}Recognized for{'\n'}Great Care</Text>
                <Text className='text-2xl text-white font-medium'>Build Trust & Earn Rewards</Text>
            </View>
            <Image style={{ resizeMode: 'contain', height: width, width: width }} source={require('../../assets/images/screen3.png')} />
            <View className='flex-row justify-end'>
                <TouchableOpacity onPress={async () => {
                    await AsyncStorage.setItem('onboarding', 'DONE');
                    router.replace("/(auth)")
                }} className='border border-white p-2 rounded-full'>
                    <AntDesign name="arrowright" size={18} color="#FFFFFF" />
                </TouchableOpacity>
            </View>
        </LinearGradient>
    )
}

export default ScreenThree