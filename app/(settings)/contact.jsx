import { Feather } from '../../components/Icon';
import { Ionicons } from '../../components/Icon';
import { MaterialIcons } from '../../components/Icon';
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
                        <TouchableOpacity onPress={() => router.back()} className="mx-6 bg-[#DEE5FF] rounded-full p-2">
                            <Feather name="chevron-left" size={24} color="#5E49FE" />
                        </TouchableOpacity>
                        <Text style={{ fontSize: normalizeFont(16) }} className='text-[#25283D] font-jakarta-medium'>Help & Support</Text>
                    </View>
                )
            }} />
            <View className='mx-6 gap-y-6 mt-6'>
                <View className='gap-y-2'>
                    <Text style={{ fontSize: normalizeFont(14) }} className='text-[#25283D] font-jakarta-medium'>Customer Support Call:</Text>
                    <TouchableOpacity onPress={() => Linking.openURL(`tel:${phoneNumber}`)} className='flex-row gap-x-2 items-center'>
                        <MaterialIcons name="phone" size={24} color="#5E49FE" />
                        <Text style={{ fontSize: normalizeFont(14) }} className='text-[#5E49FE] font-jakarta'>+91 {phoneNumber}</Text>
                    </TouchableOpacity>
                </View>
                <View className='gap-y-2'>
                    <Text style={{ fontSize: normalizeFont(14) }} className='text-[#25283D] font-jakarta-medium'>Email ID:</Text>
                    <TouchableOpacity onPress={() => Linking.openURL(`mailto:${email}`)} className='flex-row gap-x-2 items-center'>
                        <Ionicons name="mail" size={24} color="#5E49FE" />
                        <Text style={{ fontSize: normalizeFont(14) }} className='text-[#5E49FE] font-jakarta'>{email}</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </>
    )
}

export default Contact