import { AntDesign } from './Icon';
import dayjs from 'dayjs';
import React from 'react';
import { Text, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import SlotIcon from '../assets/SVGs/slot';
import WrongIcon from '../assets/SVGs/wrong';

const LeaveCard = ({ data }) => {
    const normalizeFont = (size) => {
        const deviceBased = RFValue(size);
        return deviceBased * 0.9;
    };
    // console.log(data);
    return (
        <View style={{ backgroundColor: data.leaveType === 'Sick Leave' ? '#C3E7CF' : data.leaveType === 'Paused' ? '#F5DAAE' : '#F4C8CF', marginBottom: 20, borderRadius: 16 }} className='gap-y-3 flex px-6 py-4'>
            {data.leaveType && (
                <View className='flex-row items-center justify-between'>
                    <Text style={{ fontSize: normalizeFont(16) }} className='font-jakarta-medium'>{data?.userName}</Text>
                    <View className='flex-row items-center gap-x-2'>
                        <WrongIcon color={data.leaveType === 'Sick Leave' ? '#23864D' : data.leaveType === 'Paused' ? '#B77928' : '#C34C58'} />
                        <Text style={{ color: data.leaveType === 'Sick Leave' ? '#23864D' : data.leaveType === 'Paused' ? '#B77928' : '#C34C58', fontSize: normalizeFont(10) }} className='font-jakarta-medium'>{data.leaveType}</Text>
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
                <View>
                    <Text style={{ fontSize: normalizeFont(12) }} className='text-[#25283D] font-jakarta'>Check In</Text>
                    <Text style={{ fontSize: normalizeFont(16) }} className='font-jakarta-semibold'>{data.checkIn}</Text>
                </View>
                <View>
                    <Text style={{ fontSize: normalizeFont(12) }} className='text-[#25283D] font-jakarta'>Check Out</Text>
                    <Text style={{ fontSize: normalizeFont(16) }} className='font-jakarta-semibold'>{data.checkOut}</Text>
                </View>
                <View>
                    <Text style={{ fontSize: normalizeFont(12) }} className='text-[#25283D] font-jakarta'>Total Hours</Text>
                    <Text style={{ fontSize: normalizeFont(16) }} className='font-jakarta-semibold'>{data.totalHours}</Text>
                </View>
            </View>
        </View>
    )
}

export default React.memo(LeaveCard);