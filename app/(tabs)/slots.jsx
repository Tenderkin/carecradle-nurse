import Feather from '@expo/vector-icons/Feather';
import dayjs from 'dayjs';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Dimensions, Image, Platform, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { RFValue } from 'react-native-responsive-fontsize';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import img from "../../assets/images/no_schedule.png";
import SlotOptionIcon from '../../assets/SVGs/slotOption';
import TimeIcon from '../../assets/SVGs/time';
import LoadingModal from '../../components/modals/loading';
import Notification from '../../components/Notification';
import SlotCard from '../../components/SlotCard';
import { useAuth } from '../../context/authcontext';
import { AxiosServices } from '../../services/api';

const Slots = () => {
    const insets = useSafeAreaInsets();
    const { width } = Dimensions.get('window');
    const [slotLabel, setSlotLabel] = useState('All Slots');
    const [timeLabel, setTimeLabel] = useState('Today');
    const [data, setData] = useState([]);
    const [reminders, setReminders] = useState([]);
    const [dataLoading, setDataLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const { count } = useAuth();
    // const [selectedSlotOption,setSelectedSlotOption]=useState()

    const normalizeFont = (size) => {
        const deviceBased = RFValue(size);
        return deviceBased * 0.9;
    };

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

    const slotFetch = async () => {
        try {
            setDataLoading(true);
            const res1 = await AxiosServices.request('/nurse/get-past-slots', 'GET');
            const res2 = await AxiosServices.request('/nurse/get-upcomming-slots', 'GET');
            const res3 = await AxiosServices.request('/nurse/get-today-slots', 'GET');
            const res4 = await AxiosServices.request('/nurse/get-nurse-tomorrow-reminders', 'GET');
            // console.log(res2)
            if (res1?.status === 200 && res2?.status === 200 && res3?.status === 200) {
                if (slotLabel === 'All Slots') {
                    const combinedData = [...res1?.data?.previousSlots, ...res3?.data?.todaySlots, ...res2?.data?.upcomingSlots];
                    setData(combinedData);
                } else if (slotLabel === 'Upcoming') {
                    setData(res2?.data?.upcomingSlots);
                } else {
                    setData(res1?.data?.previousSlots);
                }
            }
            if (res4?.status === 200) setReminders(res4?.data?.reminders);
        } catch (err) {
            Toast.show({ type: 'error', text1: err?.response?.data?.message || "Network Error" })
            console.log(err)
        } finally {
            setDataLoading(false);
            setRefreshing(false);
        }
    }

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        slotFetch();
    }, [timeLabel, slotLabel]);

    useFocusEffect(useCallback(() => {
        slotFetch();
    }, [slotLabel]));

    const filteredData = useMemo(() => {
        try {
            const today = dayjs();
            setDataLoading(true);
            return data.filter((item) => {
                const slotDate = dayjs(item.date);

                if (timeLabel === "Today") {
                    return slotDate.isSame(today, "day");
                } else if (timeLabel === "Weekly") {
                    if (slotLabel === 'Upcoming' || slotLabel === 'All Slots') return slotDate.isAfter(today.subtract(1, "day")) && slotDate.isBefore(today.add(7, "day"));
                    return slotDate.isAfter(today.subtract(7, "day")) && slotDate.isBefore(today.add(1, "day"));
                } else if (timeLabel === "Monthly") {
                    if (slotLabel === 'Upcoming' || slotLabel === 'All Slots') return slotDate.isAfter(today.subtract(1, "day")) && slotDate.isBefore(today.add(30, "day"));
                    return slotDate.isAfter(today.subtract(30, "day")) && slotDate.isBefore(today.add(1, "day"));
                }
                return true;
            }).sort((a, b) => dayjs(a.date).valueOf() - dayjs(b.date).valueOf()); // sort latest first
        } catch (err) {
            Toast.show({ type: 'error', text1: err || 'Error filtering data' })
        } finally {
            setDataLoading(false);
        }
    }, [data, timeLabel]);

    const handleSickLeaveSubmit = async (item) => {
        try {
            const formdata = new FormData();
            // console.log(item)
            formdata.append('subscriptionId', item.subscriptionId);
            formdata.append('dateId', item.dateId);
            const res = await AxiosServices.request('/nurse/apply-sick-leave', 'POST', formdata);
            if (res?.status === 200) {
                Toast.show({ type: 'error', text2: res?.data?.message || "Network Error" });
                console.log(res?.data);
            }
        } catch (err) {
            Toast.show({ type: 'error', text1: err?.response?.data?.message || "Network Error" });
            console.log(err);
        }
    }

    // console.log(data.map(item => dayjs(item.date).format('DD-MM-YYYY')));

    return (
        <View className='mx-6 gap-y-6 flex-1' style={{ paddingTop: Platform.OS === 'android' ? insets.top + 30 : insets.top }}>
            <View className="flex-row items-center justify-between">
                <View className="flex-row items-center">
                    <TouchableOpacity onPress={() => router.back()} className="bg-[#ECEEFF] mr-6 rounded-full p-2">
                        <Feather name="chevron-left" size={24} color="black" />
                    </TouchableOpacity>
                    <Text style={{ fontSize: normalizeFont(16) }} className='text-[#252525] font-nunito-medium'>Slots</Text>
                </View>
                <Notification count={count} />
            </View>
            <View className='flex-row justify-between gap-x-12'>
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
                        fontSize: normalizeFont(12),
                        fontFamily: 'nunitoMedium'
                    }}
                    selectedTextStyle={{
                        color: '#252525',           // selected value color
                        fontSize: normalizeFont(12),
                        marginLeft: 12,
                        textAlign: 'center',
                        fontFamily: 'nunitoMedium'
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
                                <Text style={{ fontSize: normalizeFont(12) }} className="bg-[#ECEEFF] flex-1 rounded-full font-nunito-medium text-center py-3">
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
                        fontSize: normalizeFont(12),
                        fontFamily: 'nunitoMedium'
                    }}
                    selectedTextStyle={{
                        color: '#252525',           // selected value color
                        fontSize: normalizeFont(12),
                        marginLeft: 12,
                        textAlign: 'center',
                        fontFamily: 'nunitoMedium'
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
                                <Text style={{ fontSize: normalizeFont(12) }} className="bg-[#ECEEFF] flex-1 rounded-full font-nunito-medium text-center py-3">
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
                        <Text style={{ fontSize: normalizeFont(14) }} className='font-nunito-medium'>Reminder</Text>
                        <Text style={{ fontSize: normalizeFont(10) }} className='font-nunito'>{reminders[0]?.message}</Text>
                    </View>
                </View>
            )}

            {filteredData.length === 0 ?
                <View className="flex-1 justify-center items-center">
                    <Image source={img} style={{ width: width * 0.5, height: width * 0.5 }} />
                    <Text style={{ fontSize: normalizeFont(14) }} className='text-[#252525] font-nunito-medium my-5'>No Slots Available</Text>
                </View>
                : filteredData.length > 0 && timeLabel === 'Today' ? (
                    <ScrollView
                        contentContainerStyle={{ paddingBottom: 30 }}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#5F47FF']} />}
                        showsVerticalScrollIndicator={false}>
                        <View className='bg-white rounded-xl p-4 shadow-black shadow-md'>
                            <Text style={{ fontSize: normalizeFont(14) }} className='text-[#252525] font-nunito-medium mb-3'>Your Today's Schedule</Text>
                            {filteredData.map((item, idx) => (
                                <SlotCard key={idx} item={item} onSubmit={handleSickLeaveSubmit} />
                            ))}
                        </View>
                    </ScrollView>
                ) : (
                    <ScrollView
                        contentContainerStyle={{ paddingBottom: 30 }}
                        showsVerticalScrollIndicator={false}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#5F47FF']} />}
                    >
                        {filteredData.map((item, idx) => (
                            <SlotCard key={idx} item={item} />
                        ))}
                    </ScrollView>
                )}
            <LoadingModal loadingModalVisible={dataLoading} />
        </View>
    )
}

export default Slots