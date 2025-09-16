import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Linking, Platform, Text, TouchableOpacity, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const Contact = () => {
    const insets = useSafeAreaInsets();
    const { phoneNumber, email } = useLocalSearchParams();

    const normalizeFont = (size) => {
        const deviceBased = RFValue(size);
        return deviceBased * 0.9;
    };
    return (
        <>
            <Stack.Screen options={{
                header: () => (
                    <View className="flex-row items-center" style={{ paddingTop: Platform.OS === 'android' ? insets.top + 30 : insets.top }}>
                        <TouchableOpacity onPress={() => router.back()} className="mx-6 bg-[#ECEEFF] rounded-full p-2">
                            <Feather name="chevron-left" size={24} color="black" />
                        </TouchableOpacity>
                        <Text style={{ fontSize: normalizeFont(16) }} className='text-[#252525] font-nunito-medium'>Help & Support</Text>
                    </View>
                )
            }} />
            <View className='mx-6 gap-y-6 mt-6'>
                <View className='gap-y-2'>
                    <Text style={{ fontSize: normalizeFont(14) }} className='text-[#252525] font-nunito-medium'>Customer Support Call:</Text>
                    <TouchableOpacity onPress={() => Linking.openURL(`tel:${phoneNumber}`)} className='flex-row gap-x-2 items-center'>
                        <MaterialIcons name="phone" size={24} color="#5F47FF" />
                        <Text style={{ fontSize: normalizeFont(14) }} className='text-[#5F47FF] font-nunito'>+91 {phoneNumber}</Text>
                    </TouchableOpacity>
                </View>
                <View className='gap-y-2'>
                    <Text style={{ fontSize: normalizeFont(14) }} className='text-[#252525] font-nunito-medium'>Email ID:</Text>
                    <TouchableOpacity onPress={() => Linking.openURL(`mailto:${email}`)} className='flex-row gap-x-2 items-center'>
                        <Ionicons name="mail" size={24} color="#5F47FF" />
                        <Text style={{ fontSize: normalizeFont(14) }} className='text-[#5F47FF] font-nunito'>{email}</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </>
    )
}

export default Contact