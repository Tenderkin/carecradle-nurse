import AntDesign from '@expo/vector-icons/AntDesign';
import dayjs from 'dayjs';
import React from 'react';
import { Text, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import SlotIcon from '../assets/SVGs/slot';
import WrongIcon from '../assets/SVGs/wrong';

const LeaveCard = ({ data }) => {
    console.log("---", data)
    const normalizeFont = (size) => {
        const deviceBased = RFValue(size);
        return deviceBased * 0.9;
    };
    // console.log(data);
    return (
        <View style={{ backgroundColor: data.leaveType === 'Sick Leave' ? '#ECFFF0' : data.leaveType === 'Paused' ? '#FEFCE8' : '#FFE5E9', marginBottom: 20, borderRadius: 16 }} className='gap-y-3 flex px-6 py-4'>
            {data.leaveType && (
                <View className='flex-row items-center justify-between'>
                    <Text style={{ fontSize: normalizeFont(16) }} className='font-nunito-medium'>{data?.userName}</Text>
                    <View className='flex-row items-center gap-x-2'>
                        <WrongIcon color={data.leaveType === 'Sick Leave' ? '#189849' : data.leaveType === 'Paused' ? '#B45309' : '#DE1616'} />
                        <Text style={{ color: data.leaveType === 'Sick Leave' ? '#189849' : data.leaveType === 'Paused' ? '#B45309' : '#DE1616', fontSize: normalizeFont(10) }} className='font-nunito-medium'>{data.leaveType}</Text>
                    </View>
                </View>
            )}
            {
                !data?.type ?
                    <>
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
                            <View>
                                <Text style={{ fontSize: normalizeFont(12) }} className='text-[#252525] font-nunito'>Check In</Text>
                                <Text style={{ fontSize: normalizeFont(16) }} className='font-nunito-semibold'>{data.checkIn}</Text>
                            </View>
                            <View>
                                <Text style={{ fontSize: normalizeFont(12) }} className='text-[#252525] font-nunito'>Check Out</Text>
                                <Text style={{ fontSize: normalizeFont(16) }} className='font-nunito-semibold'>{data.checkOut}</Text>
                            </View>
                            <View>
                                <Text style={{ fontSize: normalizeFont(12) }} className='text-[#252525] font-nunito'>Total Hours</Text>
                                <Text style={{ fontSize: normalizeFont(16) }} className='font-nunito-semibold'>{data.totalHours}</Text>
                            </View>
                        </View>
                    </> :
                    <>
                        <View className="flex-row justify-end">
                            <Text style={{ fontSize: 12, color: data?.type === "sick" ? "#189849" : "#B45309" }}>
                                {data?.type === "sick" ? "X Sick Leave" : "X Casual Leave"}
                            </Text>
                        </View>

                        <View className="flex-row items-center gap-x-3">
                            <SlotIcon size={15} color="#4F4F4F" />

                            <Text
                                style={{ fontSize: normalizeFont(10) }}
                                className="font-nunito text-[#4F4F4F]"
                            >
                                Date: {dayjs(data.fromDate).format("DD-MM-YYYY")}
                            </Text>
                            {data?.type !== "sick" && data?.toDate && (
                                <Text
                                    style={{ fontSize: normalizeFont(10) }}
                                    className="font-nunito text-[#4F4F4F]"
                                >
                                -  {dayjs(data.toDate).format("DD-MM-YYYY")}
                                </Text>
                            )}
                        </View>

                        <View className='flex-row items-center gap-x-3'>
                            <AntDesign name="clockcircle" size={15} color="#4F4F4F" />
                            <Text style={{ fontSize: normalizeFont(10) }} className='font-nunito text-[#4F4F4F]'>Reason: {data.reason}</Text>
                        </View>
                    </>
            }

        </View>
    )
}

export default React.memo(LeaveCard);