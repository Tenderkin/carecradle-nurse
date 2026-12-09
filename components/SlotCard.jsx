import { AntDesign } from './Icon';
import { Entypo } from './Icon';
import { MaterialIcons } from './Icon';
import dayjs from 'dayjs';
import customParseFormat from "dayjs/plugin/customParseFormat";
import * as Location from 'expo-location';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Linking, Text, TouchableOpacity, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import LocationIcon from '../assets/SVGs/location';
import SlotIcon from '../assets/SVGs/slot';
import ModableModal from './modals/modable';

dayjs.extend(customParseFormat);

const SlotCard = ({ item, onSubmit }) => {
    const normalizeFont = (size) => {
        const deviceBased = RFValue(size);
        return deviceBased * 0.9;
    };

    const [startTime, endTime] = item.timeSlot.split(' - ');
    const [mapLocationPermissions, setMapLocationPermissions] = useState(false);

    const handleMaps = async () => {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
            setMapLocationPermissions(true);
            return;
        }
        router.navigate({
            pathname: '/tracking',
            params: {
                userName: item?.userName,
                phoneNumber: item?.phoneNumber,
                latitude: item?.latitude,
                longitude: item?.longitude,
                address: item?.address
            }
        });
    }


    const now = dayjs();
    const sickLeaveCriteria = dayjs(startTime.trim(), 'h:mmA').subtract(2, 'hour');

    const canSickLeave = () => now.isBefore(sickLeaveCriteria);
    const upcoming = (slot) => dayjs(slot.date).isAfter(dayjs());
    const today = (slot) => dayjs(slot.date).isSame(dayjs(), 'day');

    // console.log(item);

    return (
        <View style={{ backgroundColor: upcoming(item) || today(item) ? '#DEE5FF' : '#FFFFFF', marginBottom: 20 }} className='py-4 px-5 flex-row items-start shadow-black shadow-md justify-between rounded-lg'>
            <View className='gap-y-4 w-full'>
                <View>
                    <View className='flex-row justify-between items-center flex-wrap'>
                        <Text style={{ fontSize: normalizeFont(16) }} className='font-jakarta-medium'>{item.userName}</Text>
                        {upcoming(item) ? (
                            <Text style={{ fontSize: normalizeFont(10) }} className='bg-[#5E49FE] text-[#FFFFFF] font-jakarta-semibold px-3 py-2 rounded-full'>Upcoming</Text>
                        ) : today(item) ? (
                            <Text style={{ fontSize: normalizeFont(9) }} className='bg-[#5E49FE] text-[#FFFFFF] font-jakarta-semibold px-3 py-2 rounded-full'>{item.timeSlot}</Text>
                        ) : (
                            <View className='flex-row items-center px-3'>
                                <Entypo name="dot-single" size={24} color="#23864D" />
                                <Text style={{ fontSize: normalizeFont(10) }} className='text-[#23864D] font-jakarta-medium'>Completed</Text>
                            </View>
                        )}
                    </View>
                    <Text style={{ fontSize: normalizeFont(12) }} className='text-[#646B7D] font-jakarta'>Service - {item.packageName}</Text>
                </View>
                <View className='gap-y-2'>
                    {!today(item) && (
                        <>
                            <View className='flex-row items-center gap-x-3'>
                                <AntDesign name="clockcircle" size={18} color="#646B7D" />
                                <Text style={{ fontSize: normalizeFont(10) }} className='font-jakarta text-[#646B7D]'>{item.timeSlot}</Text>
                            </View>
                            <View className='flex-row items-center gap-x-3'>
                                <SlotIcon size={18} color='#646B7D' />
                                <Text style={{ fontSize: normalizeFont(10) }} className='font-jakarta text-[#646B7D]'>{dayjs(item.date).format('DD-MM-YYYY')}</Text>
                            </View>
                        </>
                    )}
                    <View className='flex-row items-start justify-between'>
                        <TouchableOpacity onPress={handleMaps} className='flex-row flex-1 items-start gap-x-3'>
                            <LocationIcon size={18} color='#646B7D' />
                            <Text style={{ fontSize: normalizeFont(10) }} className='flex-1 font-jakarta text-[#646B7D] underline'>{item.address}</Text>
                        </TouchableOpacity>
                        {today(item) && (
                            <TouchableOpacity onPress={() => Linking.openURL(`tel:${item.phoneNumber}`)}>
                                <MaterialIcons style={{ padding: 3 }} className='bg-[#5E49FE] rounded-full' name="phone" size={14} color="#FFFFFF" />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
                {upcoming(item) && item?.status === 'null' ? (
                    <TouchableOpacity onPress={() => router.navigate({
                        pathname: "/reason",
                        params: { headerTxt: 'Casual Leave Reason', subscriptionId: item?.subscriptionId, dateId: item?.dateId }
                    })} className="bg-[#5E49FE] rounded-xl"><Text style={{ fontSize: normalizeFont(12) }} className="text-[#FFFFFF] font-jakarta py-3 text-center">Apply For Casual Leave</Text></TouchableOpacity>
                ) : today(item) && item?.status === 'null' ? (
                    <TouchableOpacity onPress={() => onSubmit(item)} disabled={!canSickLeave()} style={{ backgroundColor: canSickLeave() ? '#5E49FE' : '#DEE5FF' }} className="rounded-xl"><Text style={{ fontSize: normalizeFont(12) }} className="text-[#FFFFFF] py-3 font-jakarta text-center">Apply For Sick Leave</Text></TouchableOpacity>
                ) : (today(item) || upcoming(item)) && item?.status !== 'null' && (
                    <View style={{ backgroundColor: '#DEE5FF', borderRadius: 6 }}><Text style={{ fontSize: normalizeFont(12) }} className="text-[#646B7D] font-jakarta py-3 text-center">Leave Status: {item?.status}</Text></View>
                )}
            </View>
            <ModableModal visible={mapLocationPermissions} setModalVisible={setMapLocationPermissions} onSubmit={() => Linking.openSettings()} title={'You must allow location permissions'} btnOneTitle='Proceed' />
        </View>
    )
}

export default React.memo(SlotCard);