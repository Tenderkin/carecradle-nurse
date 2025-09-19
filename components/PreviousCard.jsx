import AntDesign from '@expo/vector-icons/AntDesign';
import dayjs from 'dayjs';
import React from 'react';
import { Text, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import SlotIcon from '../assets/SVGs/slot';
import TickIcon from '../assets/SVGs/tick';
import WrongIcon from '../assets/SVGs/wrong';


const PreviousCard = ({ data }) => {
    const normalizeFont = (size) => {
        const deviceBased = RFValue(size);
        return deviceBased * 0.9;
    };
    // console.log(data)
    return (
        <View style={{ backgroundColor: data.isCheckInCompleted && data.isCheckoutCompleted && data.isLateCheckIn ? '#FAFEDD' : data.isCheckInCompleted && data.isCheckoutCompleted ? '#ECFFF0' : '#FFE5E9', marginBottom: 20, borderRadius: 16 }} className='gap-y-5 flex px-6 py-4'>
            {data.isCheckInCompleted && data.isCheckoutCompleted && data.isLateCheckIn ? (
                <View className='flex-row items-center justify-between'>
                    <Text style={{ fontSize: normalizeFont(16) }} className='font-nunito-medium'>{data?.userName}</Text>
                    <View className='flex-row items-center gap-x-2'>
                        <TickIcon color='#7D9804' />
                        <Text style={{ color: '#7D9804', fontSize: normalizeFont(10) }} className='font-nunito-medium'>Late Check In</Text>
                    </View>
                </View>
            ) : data.isCheckInCompleted && data.isCheckoutCompleted ? (
                <View className='flex-row items-center justify-between'>
                    <Text style={{ fontSize: normalizeFont(16) }} className='font-nunito-medium'>{data?.userName}</Text>
                    <View className='flex-row items-center gap-x-2'>
                        <TickIcon />
                        <Text style={{ color: '#189849', fontSize: normalizeFont(10) }} className='font-nunito-medium'>Completed</Text>
                    </View>
                </View>
            ) : (
                <View className='flex-row items-center justify-between'>
                    <Text style={{ fontSize: normalizeFont(16) }} className='font-nunito-medium'>{data?.userName}</Text>
                    <View className='flex-row items-center gap-x-2'>
                        <WrongIcon />
                        <Text style={{ color: '#DE1616', fontSize: normalizeFont(10) }} className='font-nunito-medium'>Missed</Text>
                    </View>
                </View>
            )}
            <View className='gap-y-3'>
                <View className='flex-row items-center gap-x-3'>
                    <SlotIcon size={15} color='#4F4F4F' />
                    <Text style={{ fontSize: normalizeFont(10) }} className='font-nunito text-[#4F4F4F]'>Date: {dayjs(data.date).format('DD-MM-YYYY')}</Text>
                </View>
                <View className='flex-row items-center gap-x-3'>
                    <AntDesign name="clockcircle" size={15} color="#4F4F4F" />
                    <Text style={{ fontSize: normalizeFont(10) }} className='font-nunito text-[#4F4F4F]'>Slot Time: {data.timeSlot}</Text>
                </View>
            </View>
            <View className='my-4 flex-row justify-between'>
                <View className='flex-1'>
                    <Text style={{ fontSize: normalizeFont(12) }} className='text-[#252525] font-nunito'>Check In</Text>
                    <Text style={{ fontSize: normalizeFont(16) }} className='font-nunito-semibold'>{data.checkInTime}</Text>
                </View>
                <View className='flex-1'>
                    <Text style={{ fontSize: normalizeFont(12) }} className='text-[#252525] font-nunito'>Check Out</Text>
                    <Text style={{ fontSize: normalizeFont(16) }} className='font-nunito-semibold'>{data.checkOutTime}</Text>
                </View>
                <View className='flex-1'>
                    <Text style={{ fontSize: normalizeFont(12) }} className='text-[#252525] font-nunito'>Total Hours</Text>
                    <Text style={{ fontSize: normalizeFont(16) }} className='font-nunito-semibold'>{data.timeServed}</Text>
                </View>
            </View>
        </View>
    )
}

export default React.memo(PreviousCard);