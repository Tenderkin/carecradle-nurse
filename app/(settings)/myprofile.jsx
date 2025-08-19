import Feather from '@expo/vector-icons/Feather';
import { Stack } from 'expo-router';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const MyProfile = () => {
    const insets = useSafeAreaInsets();
    return (
        <>
            <Stack.Screen options={{
                header: () => (
                    <View className="flex-row items-center" style={{ paddingTop: insets.top + 30 }}>
                        <TouchableOpacity onPress={() => router.back()} className="mx-6 bg-[#ECEEFF] rounded-full p-2">
                            <Feather name="chevron-left" size={24} color="#5F47FF" />
                        </TouchableOpacity>
                        <Text className='text-[#252525] text-xl font-medium'>Profile</Text>
                    </View>
                )
            }} />
            <ScrollView className='mx-6 mt-8' showsVerticalScrollIndicator={false}>
                <View className='p-5 gap-y-3 bg-[#ECEEFF] rounded-xl'>
                    <Text className='text-xl font-bold'>Personal Information</Text>
                    <View className="w-full gap-y-3">
                        <Text className="text-[#252525] text-lg">
                            Full Name *
                        </Text>
                        <View className="flex-row items-center rounded-md bg-white">
                            <TextInput
                                className="flex-1 px-4 py-4 text-gray-800"
                                placeholder="Enter your name"
                            // value={values.phoneNumber}
                            // onChangeText={(text) => setFieldValue('phoneNumber', text)}
                            />
                        </View>
                    </View>
                    <View className="w-full gap-y-3">
                        <Text className="text-[#252525] text-lg">
                            Mobile number *
                        </Text>
                        <View className="flex-row items-center rounded-md bg-white">
                            <View className="px-2 py-4 border-r-[0.5px]">
                                <Text className="text-[#252525] font-medium">+91</Text>
                            </View>
                            <TextInput
                                maxLength={10}
                                className="flex-1 px-4 py-4 text-gray-800"
                                placeholder="Enter your number"
                                keyboardType="phone-pad"
                            // value={values.phoneNumber}
                            // onChangeText={(text) => setFieldValue('phoneNumber', text)}
                            />
                        </View>
                    </View>
                    <View className="w-full gap-y-3">
                        <Text className="text-[#252525] text-lg">
                            Email ID (optional)
                        </Text>
                        <View className="flex-row items-center rounded-md bg-white">
                            <TextInput
                                className="flex-1 px-4 py-4 text-gray-800"
                                placeholder="Enter your email"
                            // value={values.phoneNumber}
                            // onChangeText={(text) => setFieldValue('phoneNumber', text)}
                            />
                        </View>
                    </View>
                    <View className="w-full gap-y-3">
                        <Text className="text-[#252525] text-lg">
                            Aadhaar Number *
                        </Text>
                        <View className="flex-row items-center rounded-md bg-white">
                            <TextInput
                                className="flex-1 px-4 py-4 text-gray-800"
                                placeholder="XXXX XXXX XXXX"
                            // value={values.phoneNumber}
                            // onChangeText={(text) => setFieldValue('phoneNumber', text)}
                            />
                        </View>
                    </View>
                    <View className="w-full gap-y-3">
                        <Text className="text-[#252525] text-lg">
                            Gender *
                        </Text>

                    </View>
                </View>
            </ScrollView>
        </>
    )
}

export default MyProfile