import Feather from '@expo/vector-icons/Feather';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import { router } from 'expo-router';
import { Platform, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import SlotIcon from '../../assets/SVGs/slot';

const Notifications = () => {
    const insets = useSafeAreaInsets();
    return (
        <View className='mx-6 gap-y-6' style={{ paddingTop: Platform.OS === 'android' ? insets.top + 30 : insets.top }}>
            <View className="flex-row items-center justify-between">
                <View className="flex-row items-center">
                    <TouchableOpacity onPress={() => router.back()} className="bg-[#ECEEFF] mr-6 rounded-full p-2">
                        <Feather name="chevron-left" size={24} color="black" />
                    </TouchableOpacity>
                    <Text className='text-[#252525] text-xl font-medium'>Notifications</Text>
                </View>
            </View>
            <View className='bg-white flex-row items-start gap-x-3 rounded-xl p-3'>
                <View className='items-center bg-[#5F47FF] rounded-full p-3'>
                    <FontAwesome5 name="user-alt" size={8} color="#FFFFFF" />
                </View>
                <View className='flex justify-between gap-y-2'>
                    <Text className='text-[#252525] font-medium'>You checked out successfully</Text>
                    <Text className='text-[#252525] text-sm'>5:11 pm</Text>
                </View>
            </View>
            <View className='bg-white flex-row items-start gap-x-3 rounded-xl p-3'>
                <View className='items-center bg-[#5F47FF] rounded-full p-3'>
                    <SlotIcon color="#FFFFFF" />
                </View>
                <View className='flex justify-between gap-y-2'>
                    <Text className='text-[#252525] font-medium'>You checked out successfully</Text>
                    <Text className='text-[#252525] text-sm'>5:11 pm</Text>
                </View>
            </View>
        </View>
    )
}

export default Notifications