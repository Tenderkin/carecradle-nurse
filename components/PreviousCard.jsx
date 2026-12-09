import { AntDesign } from './Icon';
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
        <View style={{ backgroundColor: data.isCheckInCompleted && data.isCheckoutCompleted && data.isLateCheckIn ? '#F5DAAE' : data.isCheckInCompleted && data.isCheckoutCompleted ? '#C3E7CF' : '#F4C8CF', marginBottom: 20, borderRadius: 16 }} className='gap-y-5 flex px-6 py-4'>
            {data.isCheckInCompleted && data.isCheckoutCompleted && data.isLateCheckIn ? (
                <View className='flex-row items-center justify-between'>
                    <Text style={{ fontSize: normalizeFont(16) }} className='font-jakarta-medium'>{data?.userName}</Text>
                    <View className='flex-row items-center gap-x-2'>
                        <TickIcon color='#23864D' />
                        <Text style={{ color: '#23864D', fontSize: normalizeFont(10) }} className='font-jakarta-medium'>Late Check In</Text>
                    </View>
                </View>
            ) : data.isCheckInCompleted && data.isCheckoutCompleted ? (
                <View className='flex-row items-center justify-between'>
                    <Text style={{ fontSize: normalizeFont(16) }} className='font-jakarta-medium'>{data?.userName}</Text>
                    <View className='flex-row items-center gap-x-2'>
                        <TickIcon />
                        <Text style={{ color: '#23864D', fontSize: normalizeFont(10) }} className='font-jakarta-medium'>Completed</Text>
                    </View>
                </View>
            ) : (
                <View className='flex-row items-center justify-between'>
                    <Text style={{ fontSize: normalizeFont(16) }} className='font-jakarta-medium'>{data?.userName}</Text>
                    <View className='flex-row items-center gap-x-2'>
                        <WrongIcon />
                        <Text style={{ color: '#C34C58', fontSize: normalizeFont(10) }} className='font-jakarta-medium'>Missed</Text>
                    </View>
                </View>
            )}
            <View className='gap-y-3'>
                <View className='flex-row items-center gap-x-3'>
                    <SlotIcon size={15} color='#646B7D' />
                    <Text style={{ fontSize: normalizeFont(10) }} className='font-jakarta text-[#646B7D]'>Date: {dayjs(data.date).format('DD-MM-YYYY')}</Text>
                </View>
                <View className='flex-row items-center gap-x-3'>
                    <AntDesign name="clockcircle" size={15} color="#646B7D" />
                    <Text style={{ fontSize: normalizeFont(10) }} className='font-jakarta text-[#646B7D]'>Slot Time: {data.timeSlot}</Text>
                </View>
            </View>
            <View className='my-4 flex-row justify-between'>
                <View className='flex-1'>
                    <Text style={{ fontSize: normalizeFont(12) }} className='text-[#25283D] font-jakarta'>Check In</Text>
                    <Text style={{ fontSize: normalizeFont(16) }} className='font-jakarta-semibold'>{data.checkInTime}</Text>
                </View>
                <View className='flex-1'>
                    <Text style={{ fontSize: normalizeFont(12) }} className='text-[#25283D] font-jakarta'>Check Out</Text>
                    <Text style={{ fontSize: normalizeFont(16) }} className='font-jakarta-semibold'>{data.checkOutTime}</Text>
                </View>
                <View className='flex-1'>
                    <Text style={{ fontSize: normalizeFont(12) }} className='text-[#25283D] font-jakarta'>Total Hours</Text>
                    <Text style={{ fontSize: normalizeFont(16) }} className='font-jakarta-semibold'>{data.timeServed}</Text>
                </View>
            </View>
        </View>
    )
}

export default React.memo(PreviousCard);