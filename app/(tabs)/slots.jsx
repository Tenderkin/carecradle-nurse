import AntDesign from '@expo/vector-icons/AntDesign';
import Entypo from '@expo/vector-icons/Entypo';
import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';
import dayjs from 'dayjs';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Dimensions, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import SlotIcon from '../../assets/SVGs/slot';
import SlotOptionIcon from '../../assets/SVGs/slotOption';
import TimeIcon from '../../assets/SVGs/time';
import { AxiosServices } from '../../services/api';

const Slots = () => {
    const insets = useSafeAreaInsets();
    const { width } = Dimensions.get('window');
    const [slotLabel, setSlotLabel] = useState('All Slots');
    const [timeLabel, setTimeLabel] = useState('Today');
    const [data, setData] = useState([]);
    const [reminders, setReminders] = useState([]);
    // const [selectedSlotOption,setSelectedSlotOption]=useState()

    const slotOptions = [
        { label: 'All Slots', value: 'All Slots' },
        { label: 'Upcoming', value: 'Upcoming' },
        { label: 'Completed', value: 'Completed' },
    ];

    const slotTimeOptions = [
        { label: 'Today', value: 'Today' },
        { label: 'Weekly', value: 'Weekly' },
        { label: 'Monthly', value: 'Monthly' },
    ];

    useEffect(() => {
        const slotFetch = async () => {
            try {
                const res1 = await AxiosServices.request('/nurse/get-past-slots', 'GET');
                const res2 = await AxiosServices.request('/nurse/get-upcomming-slots', 'GET');
                const res3 = await AxiosServices.request('/nurse/get-nurse-tomorrow-reminders', 'GET');
                // console.log(res2)
                if (res1?.status === 200 && res2?.status === 200) {
                    if (slotLabel === 'All Slots') {
                        const combinedData = [...res1?.data?.previousSlots, ...res2?.data?.upcomingSlots];
                        setData(combinedData);
                    } else if (slotLabel === 'Upcoming') {
                        setData(res2?.data?.upcomingSlots);
                    } else {
                        setData(res1?.data?.previousSlots);
                    }
                }
                if (res3?.status === 200) setReminders(res3?.data?.reminders);
            } catch (err) {
                console.log(err)
            }
        }
        slotFetch();
    }, [slotLabel]);

    // console.log(reminders);

    return (
        <View className='mx-6 gap-y-6' style={{ paddingTop: insets.top + 30 }}>
            <View className="flex-row items-center justify-between">
                <View className="flex-row items-center">
                    <TouchableOpacity onPress={() => router.back()} className="bg-[#ECEEFF] mr-6 rounded-full p-2">
                        <Feather name="chevron-left" size={24} color="black" />
                    </TouchableOpacity>
                    <Text className='text-[#252525] text-xl font-medium'>Slots</Text>
                </View>
                <Ionicons name="notifications" size={24} color="black" />
            </View>
            <View className='flex-row justify-between gap-x-20'>
                <Dropdown
                    data={slotOptions}
                    style={{
                        flex: 1,
                        borderRadius: 99,
                        backgroundColor: '#ECEEFF',
                        paddingHorizontal: 20,
                        paddingVertical: 14
                    }}
                    placeholderStyle={{
                        color: '#252525',           // placeholder text color
                        fontSize: 14,
                    }}
                    selectedTextStyle={{
                        color: '#252525',           // selected value color
                        fontSize: 14,
                        fontWeight: 500,
                        marginLeft: 12,
                        textAlign: 'center'
                    }}
                    itemContainerStyle={{
                        margin: 4
                    }}
                    containerStyle={{
                        marginTop: 4,
                        padding: 8,
                        backgroundColor: '#5F47FF',
                        borderRadius: 16
                    }}
                    activeColor="#5F47FF"
                    labelField='label'
                    valueField='value'
                    value={slotLabel}
                    renderLeftIcon={() => <SlotOptionIcon />}
                    renderRightIcon={() => null}
                    onChange={(item) => {
                        setSlotLabel(item.value);
                    }}
                    renderItem={(item) => (
                        <>
                            {item.label !== slotLabel && (
                                <Text className="bg-[#ECEEFF] flex-1 rounded-full font-medium text-center py-3">
                                    {item.label}
                                </Text>
                            )}
                        </>
                    )
                    }
                />
                <Dropdown
                    data={slotTimeOptions}

                    style={{
                        flex: 1,
                        borderRadius: 99,
                        backgroundColor: '#ECEEFF',
                        paddingHorizontal: 20,
                        paddingVertical: 14,
                        alignItems: "flex-start"
                    }}
                    placeholderStyle={{
                        color: '#252525',           // placeholder text color
                        fontSize: 14,
                    }}
                    selectedTextStyle={{
                        color: '#252525',           // selected value color
                        fontSize: 14,
                        fontWeight: 500,
                        marginLeft: 12,
                        textAlign: 'center'

                    }}
                    itemContainerStyle={{
                        margin: 4
                    }}
                    containerStyle={{
                        marginTop: 4,
                        padding: 8,
                        backgroundColor: '#5F47FF',
                        borderRadius: 16
                    }}
                    activeColor="#5F47FF"
                    labelField='label'
                    valueField='value'
                    value={timeLabel}

                    renderLeftIcon={() => <Feather name="chevron-down" size={24} color="black" />}
                    renderRightIcon={() => null}
                    onChange={(item) => {
                        setTimeLabel(item.value);
                    }}
                    renderItem={(item) => (
                        <>
                            {item.label !== timeLabel && (
                                <Text className="bg-[#ECEEFF] flex-1 rounded-full font-medium text-center py-3">
                                    {item.label}
                                </Text>
                            )}
                        </>)
                    }
                />
            </View>
            {reminders.length > 0 && (
                <View className='flex-row relative border border-[#5F47FF] overflow-hidden rounded-xl p-6 bg-white'>
                    <TimeIcon color='#5F47FF' />
                    <Image style={{ height: width * 0.25, height: width * 0.25, resizeMode: 'contain' }} className='absolute left-16' source={require('../../assets/images/reminderBg.png')} />
                    <View className='-mt-1 px-4'>
                        <Text className='text-lg font-medium'>Reminder</Text>
                        <Text className='text-sm'>{reminders[0]?.message}</Text>
                    </View>
                </View>
            )}
            <ScrollView contentContainerStyle={{ paddingBottom: 150 }} showsVerticalScrollIndicator={false}>
                {data.length > 0 && data.map((item, idx) => (
                    <View key={idx} style={{ backgroundColor: '#FFFFFF', marginBottom: 14 }} className='py-4 px-5 flex-row items-start justify-between rounded-lg'>
                        <View className='gap-y-4 w-full'>
                            <View>
                                <View className='flex-row justify-between'>
                                    <Text className='text-xl font-medium'>{item.userName}</Text>
                                    <View className='flex-row items-center px-3'>
                                        <Entypo name="dot-single" size={24} color="#189849" />
                                        <Text className='text-[#189849] text-sm font-medium'>Completed</Text>
                                    </View>
                                </View>
                                <Text className='text-[#4F4F4F]'>Service - {item.packageName}</Text>
                            </View>
                            <View className='gap-y-2'>
                                <View className='flex-row items-center gap-x-3'>
                                    <AntDesign name="clockcircle" size={18} color="#4F4F4F" />
                                    <Text className='text-sm text-[#4F4F4F]'>{item.timeSlot}</Text>
                                </View>
                                <View className='flex-row items-center gap-x-3'>
                                    <SlotIcon color='#4F4F4F' />
                                    <Text className='text-sm text-[#4F4F4F]'>{dayjs(item.date).format('DD-MM-YYYY')}</Text>
                                </View>
                                <View className='flex-row items-center gap-x-[5px]'>
                                    <Entypo name="location-pin" size={24} color="#4F4F4F" />
                                    <Text className='text-sm text-[#4F4F4F]'>{item.address}</Text>
                                </View>
                            </View>
                            <TouchableOpacity className="bg-[#5F47FF] rounded-md"><Text className="text-white py-3 text-center">Apply For Leave</Text></TouchableOpacity>
                        </View>
                    </View>
                ))}
            </ScrollView>
        </View>
    )
}

export default Slots