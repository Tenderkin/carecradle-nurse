import AntDesign from '@expo/vector-icons/AntDesign';
import Entypo from '@expo/vector-icons/Entypo';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import OtpModal from './modals/otp';

const CurrentCard = () => {
    const [visible, setModalVisible] = useState(false);
    return (
        <>
            <View className='bg-white rounded-xl p-4 shadow-black shadow-md'>
                <View style={{ marginBottom: 15 }} className='gap-y-4 bg-[#ECEEFF] rounded-xl py-5 px-6 w-full'>
                    <View>
                        <Text className='text-xl font-medium'>userName</Text>
                        <Text className='text-[#4F4F4F]'>Service - Care Lite</Text>
                    </View>
                    <View className='gap-y-2'>
                        <View className='flex-row items-center gap-x-3'>
                            <AntDesign name="clockcircle" size={15} color="#4F4F4F" />
                            <Text className='text-sm text-[#4F4F4F]'>10:00 AM - 1:00 PM</Text>
                        </View>
                        <View className='flex-row items-center gap-x-3'>
                            <Entypo name="location-pin" className='-ml-[2px]' size={20} color="#4F4F4F" />
                            <Text className='text-sm text-[#4F4F4F]'>Lorem ipsum dolor sit amet consectetur.</Text>
                        </View>
                    </View>
                </View>
                <View className='gap-y-6'>
                    <View>
                        <View className='flex-row mb-2 justify-between'>
                            <Text className='text-[#252525] font-medium'>Start Your Shift</Text>
                            <Text className='text-gray-400 font-medium'>Add Review</Text>
                        </View>
                        <Text className='text-sm text-[#4F4F4F]'>*Check in 10 mins before slot time.</Text>
                    </View>
                    <View className='flex-row justify-between gap-x-3'>
                        <TouchableOpacity className=" flex-1  rounded-md" style={{ backgroundColor: "#d1d5db" }}>
                            <Text className="text-white text-lg py-3 text-center">Check Out</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => setModalVisible(true)} className="bg-[#5F47FF] flex-1 rounded-md">
                            <Text className="text-white text-lg py-3 text-center">Check In</Text>
                        </TouchableOpacity>
                    </View>
                    <TouchableOpacity className="bg-white border border-[#5F47FF] flex-1 rounded-md">
                        <Text className="text-[#5F47FF] text-lg py-3 text-center">Force Check In</Text>
                    </TouchableOpacity>
                    <TouchableOpacity className='flex-row bg-[#F6F6F6] py-2 px-4 rounded-md items-center gap-x-2'>
                        <MaterialIcons name="camera-alt" size={14} color="black" />
                        <Text className='text-sm text-[#4F4F4F]'>Location capture / selfie at check in (optional)</Text>
                    </TouchableOpacity>
                </View>
            </View>
            <OtpModal visible={visible} onClose={() => setModalVisible(false)} title={'Enter OTP For Check-In.'} />
        </>
    )
}

export default CurrentCard