import Feather from '@expo/vector-icons/Feather';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Platform, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const OtherInfo = () => {
    const insets = useSafeAreaInsets();
    const { headerTxt, content } = useLocalSearchParams();
    return (
        <>
            <Stack.Screen options={{
                header: () => (
                    <View className="flex-row items-center" style={{ paddingTop: Platform.OS === 'android' ? insets.top + 30 : insets.top }}>
                        <TouchableOpacity onPress={() => router.back()} className="mx-6 bg-[#ECEEFF] rounded-full p-2">
                            <Feather name="chevron-left" size={24} color="black" />
                        </TouchableOpacity>
                        <Text className='text-[#252525] text-xl font-medium'>{headerTxt}</Text>
                    </View>
                )
            }} />
            <Text className='mx-6 mt-5'>{content}</Text>
        </>
    )
}

export default OtherInfo