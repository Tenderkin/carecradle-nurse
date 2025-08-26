import AntDesign from '@expo/vector-icons/AntDesign';
import Entypo from '@expo/vector-icons/Entypo';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import dayjs from 'dayjs';
import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import ModableModal from './modals/modable';
import OtpModal from './modals/otp';

import customParseFormat from "dayjs/plugin/customParseFormat";
import { router } from 'expo-router';

dayjs.extend(customParseFormat);

const CurrentCard = ({ data }) => {
    const [checkInOtpVisible, setCheckInOtpModalVisible] = useState(false);
    const [checkOutOtpVisible, setCheckOutOtpModalVisible] = useState(false);
    const [earlyCheckInVisible, setEarlyCheckInModalVisible] = useState(false);
    const [earlyCheckOutVisible, setEarlyCheckOutModalVisible] = useState(false)
    const [checkedInDisable, setCheckedInDisable] = useState(false);
    const [checkedOutDisable, setCheckedOutDisable] = useState(true);

    const handleCheckInOtp = (otp) => {
        if (!isNormalCheckIn()) {
            setCheckInOtpModalVisible(false);
            setCheckedInDisable(true);
            setCheckedOutDisable(false);
            return;
        }
        setEarlyCheckInModalVisible(true);
    }

    const handleCheckOutOtp = (otp) => {
        if (!isNormalCheckOut()) {
            setEarlyCheckOutModalVisible(true);
            setCheckOutOtpModalVisible(false);
            return;
        }
        setCheckOutOtpModalVisible(false);
    }

    const handleEarlyCheckInSubmit = () => {
        setEarlyCheckInModalVisible(false);
        setCheckedInDisable(true);
        setCheckedOutDisable(false);
        router.navigate({
            pathname: '/reason',
            params: {
                headerTxt: 'Early Check In'
            }
        })
    }

    const handleEarlyCheckOutSubmit = () => {
        setEarlyCheckOutModalVisible(false);
        setCheckedOutDisable(true);
        router.navigate({
            pathname: '/reason',
            params: {
                headerTxt: 'Early Check Out'
            }
        })
    }

    const [startTime, endTime] = data.timeSlot.split(' - ')

    const earlyStart = dayjs(startTime.trim(), "h:mmA").subtract(11, 'minute');
    const start = dayjs(startTime.trim(), "h:mmA")
    const end = dayjs(endTime.trim(), "h:mmA").subtract(1, 'minute');
    const today = dayjs();

    // console.log(earlyStart, start, end, today);

    const isNormalCheckIn = () => today.isBefore(start) && today.isAfter(earlyStart);
    const isNormalCheckOut = () => today.isAfter(end);


    return (
        <>
            <View className='bg-white rounded-xl p-4 shadow-black shadow-md'>
                <View style={{ marginBottom: 15 }} className='gap-y-4 bg-[#ECEEFF] rounded-xl py-5 px-6 w-full'>
                    <View>
                        <Text className='text-xl font-medium'>{data.userName}</Text>
                        <Text className='text-[#4F4F4F]'>Service - {data.packageName}</Text>
                    </View>
                    <View className='gap-y-2'>
                        <View className='flex-row items-center gap-x-3'>
                            <AntDesign name="clockcircle" size={15} color="#4F4F4F" />
                            <Text className='text-sm text-[#4F4F4F]'>{data.timeSlot}</Text>
                        </View>
                        <View className='flex-row items-center gap-x-3'>
                            <Entypo name="location-pin" style={{ marginLeft: -2 }} size={20} color="#4F4F4F" />
                            <Text className='text-sm text-[#4F4F4F]'>{data.address}</Text>
                        </View>
                    </View>
                </View>
                <View className='gap-y-6'>
                    <View>
                        <View className='flex-row mb-2 justify-between'>
                            <Text className='text-[#252525] font-medium'>Start Your Shift</Text>
                            <Text style={{ color: '#d1d5db' }} className=' font-medium'>Add Review</Text>
                        </View>
                        <Text className='text-sm text-[#4F4F4F]'>*Check in 10 mins before slot time.</Text>
                    </View>
                    <View className='flex-row justify-between gap-x-3'>
                        <TouchableOpacity disabled={checkedOutDisable} onPress={() => setCheckOutOtpModalVisible(true)} className=" flex-1  rounded-md" style={{ backgroundColor: checkedOutDisable ? '#d1d5db' : '#5F47FF' }}>
                            <Text className="text-white text-lg py-3 text-center">Check Out</Text>
                        </TouchableOpacity>
                        <TouchableOpacity disabled={checkedInDisable} onPress={() => setCheckInOtpModalVisible(true)} style={{ backgroundColor: checkedInDisable ? '#d1d5db' : '#5F47FF' }} className="flex-1 rounded-md">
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
            <OtpModal visible={checkInOtpVisible} setModalVisible={setCheckInOtpModalVisible} onSubmit={handleCheckInOtp} title={'Enter OTP For Check-In.'} />
            <OtpModal visible={checkOutOtpVisible} setModalVisible={setCheckOutOtpModalVisible} onSubmit={handleCheckOutOtp} title={'Enter OTP For Check-Out'} />
            <ModableModal visible={earlyCheckInVisible} setModalVisible={setEarlyCheckInModalVisible} onSubmit={handleEarlyCheckInSubmit} title={'Early Checkin Detected'} description={"It looks like you're trying to check in before the scheduled time."} btnOneTitle='Confirm' btnTwoTitle='Cancel' />
            <ModableModal visible={earlyCheckOutVisible} setModalVisible={setEarlyCheckOutModalVisible} onSubmit={handleEarlyCheckOutSubmit} title={'Early Checkout Detected'} description={"It looks like you're trying to check out before the scheduled time."} btnOneTitle='Confirm' btnTwoTitle='Cancel' />

        </>
    )
}

export default CurrentCard