import AntDesign from '@expo/vector-icons/AntDesign';
import Entypo from '@expo/vector-icons/Entypo';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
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
        <View style={{ backgroundColor: upcoming(item) || today(item) ? '#ECEEFF' : '#FFFFFF', marginBottom: 20 }} className='py-4 px-5 flex-row items-start shadow-black shadow-md justify-between rounded-lg'>
            <View className='gap-y-4 w-full'>
                <View>
                    <View className='flex-row justify-between items-center flex-wrap'>
                        <Text style={{ fontSize: normalizeFont(16) }} className='font-nunito-medium'>{item.userName}</Text>
                        {upcoming(item) ? (
                            <Text style={{ fontSize: normalizeFont(10) }} className='bg-[#5F47FF] text-white font-nunito-semibold px-3 py-2 rounded-full'>Upcoming</Text>
                        ) : today(item) ? (
                            <Text style={{ fontSize: normalizeFont(9) }} className='bg-[#5F47FF] text-white font-nunito-semibold px-3 py-2 rounded-full'>{item.timeSlot}</Text>
                        ) : (
                            <View className='flex-row items-center px-3'>
                                <Entypo name="dot-single" size={24} color="#189849" />
                                <Text style={{ fontSize: normalizeFont(10) }} className='text-[#189849] font-nunito-medium'>Completed</Text>
                            </View>
                        )}
                    </View>
                    <Text style={{ fontSize: normalizeFont(12) }} className='text-[#4F4F4F] font-nunito'>Service - {item.packageName}</Text>
                </View>
                <View className='gap-y-2'>
                    {!today(item) && (
                        <>
                            <View className='flex-row items-center gap-x-3'>
                                <AntDesign name="clockcircle" size={18} color="#4F4F4F" />
                                <Text style={{ fontSize: normalizeFont(10) }} className='font-nunito text-[#4F4F4F]'>{item.timeSlot}</Text>
                            </View>
                            <View className='flex-row items-center gap-x-3'>
                                <SlotIcon size={18} color='#4F4F4F' />
                                <Text style={{ fontSize: normalizeFont(10) }} className='font-nunito text-[#4F4F4F]'>{dayjs(item.date).format('DD-MM-YYYY')}</Text>
                            </View>
                        </>
                    )}
                    <View className='flex-row items-start justify-between'>
                        <TouchableOpacity onPress={handleMaps} className='flex-row flex-1 items-start gap-x-3'>
                            <LocationIcon size={18} color='#4F4F4F' />
                            <Text style={{ fontSize: normalizeFont(10) }} className='flex-1 font-nunito text-[#4F4F4F] underline'>{item.address}</Text>
                        </TouchableOpacity>
                        {today(item) && (
                            <TouchableOpacity onPress={() => Linking.openURL(`tel:${item.phoneNumber}`)}>
                                <MaterialIcons style={{ padding: 3 }} className='bg-[#5F47FF] rounded-full' name="phone" size={14} color="#FFFFFF" />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
                {upcoming(item) && item?.status === 'null' ? (
                    <TouchableOpacity onPress={() => router.navigate({
                        pathname: "/reason",
                        params: { headerTxt: 'Casual Leave Reason', subscriptionId: item?.subscriptionId, dateId: item?.dateId }
                    })} className="bg-[#5F47FF] rounded-md"><Text style={{ fontSize: normalizeFont(12) }} className="text-white font-nunito py-3 text-center">Apply For Casual Leave</Text></TouchableOpacity>
                ) : today(item) && item?.status === 'null' ? (
                    <TouchableOpacity onPress={() => onSubmit(item)} disabled={!canSickLeave()} style={{ backgroundColor: canSickLeave() ? '#5F47FF' : '#d0cdff' }} className="rounded-md"><Text style={{ fontSize: normalizeFont(12) }} className="text-white py-3 font-nunito text-center">Apply For Sick Leave</Text></TouchableOpacity>
                ) : (today(item) || upcoming(item)) && item?.status !== 'null' && (
                    <View style={{ backgroundColor: '#d0cdff', borderRadius: 6 }}><Text style={{ fontSize: normalizeFont(12) }} className="text-white font-nunito py-3 text-center">Leave Status: {item?.status}</Text></View>
                )}
            </View>
            <ModableModal visible={mapLocationPermissions} setModalVisible={setMapLocationPermissions} onSubmit={() => Linking.openSettings()} title={'You must allow location permissions'} btnOneTitle='Proceed' />
        </View>
    )
}

export default React.memo(SlotCard);