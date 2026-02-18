import Feather from '@expo/vector-icons/Feather';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import dayjs from 'dayjs';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Platform, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { RFValue } from 'react-native-responsive-fontsize';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import SlotOptionIcon from '../../assets/SVGs/slotOption';
import CurrentCard from '../../components/CurrentCard';
import LeaveCard from '../../components/LeaveCard';
import Notification from '../../components/Notification';
import PreviousCard from '../../components/PreviousCard';
import { AxiosServices } from '../../services/api';

const Attendance = () => {
    const insets = useSafeAreaInsets();
    const [optionSelected, setOptionSelected] = useState('Current Slots');
    const [timeLabel, setTimeLabel] = useState('Weekly');
    const [data, setData] = useState([]);
    const [dataLoading, setDataLoading] = useState(false);
    const [startText, setStartText] = useState('');
    const [endText, setEndText] = useState('');
    const [refreshing, setRefreshing] = useState(false);
    const [leavesData, setLeavesDate] = useState([])
    // const { count } = useAuth();

    // Instead of one shared picker state
    const [isStartPickerVisible, setStartPickerVisible] = useState(false);
    const [isEndPickerVisible, setEndPickerVisible] = useState(false);

    const [selectedDate, setSelectedDate] = useState(null);

    const normalizeFont = (size) => {
        const deviceBased = RFValue(size);
        return deviceBased * 0.9;
    };

    const options = [
        { id: 1, name: 'Current Slots' },
        { id: 2, name: 'Previous Slots' },
        { id: 3, name: 'Leaves' },
    ];

    const slotTimeOptions = [
        { label: 'Weekly', value: 'Weekly' },
        { label: 'Monthly', value: 'Monthly' },
        { label: 'Filter', value: 'Filter' },
    ];

    useFocusEffect(useCallback(() => {
        fetchAttendance();
    }, [optionSelected]));

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchAttendance();
    }, [timeLabel, optionSelected]);

    const fetchAttendance = async () => {
        try {
            setData([]);
            setDataLoading(true);
            // console.log("Fetching attendance for:", optionSelected);

            if (optionSelected === 'Current Slots') {
                const res = await AxiosServices.request('/nurse/get-today-slots', 'GET');

                if (res?.status === 200) {
                    setData(res?.data?.todaySlots);
                }

            }
            if (optionSelected === 'Leaves') {
                // const res = await AxiosServices.request('/nurse/get-nurse-leaves', 'GET');
                //                 const leaves = await AxiosServices.request('/nurse/get-general-leaves', 'GET');

                // if (res?.status === 200) {
                //     setData(res?.data?.leaves);
                // }
                //   if(leaves?.status===200)
                // {
                //     console.log("leaves",leaves)
                //     setLeavesDate(leaves?.data?.data)
                // }
                const [res, leaves] = await Promise.all([
                    AxiosServices.request('/nurse/get-nurse-leaves', 'GET'),
                    AxiosServices.request('/nurse/get-general-leaves', 'GET'),
                ]);
                console.log("leavesleaves", leaves)
                if (res?.status === 200 || leaves?.status === 200) {
                    const nurseLeaves = res?.data?.leaves || [];
                    const generalLeaves = leaves?.data?.data || [];

                    setData([...nurseLeaves, ...generalLeaves]);
                }
            }
            if (optionSelected === 'Previous Slots') {
                const res = await AxiosServices.request('/nurse/attendance', 'GET');
                if (res?.status === 200) {
                    setData(res?.data?.previousSlots);
                }
            }
        } catch (err) {
            Toast.show({ type: 'error', text1: err?.response?.data?.message || "Network Error" });
            console.log("Error fetching attendance:", err);
        } finally {
            setRefreshing(false);
            setDataLoading(false);
        }
    };

    // ✅ Memoize today once
    const today = useMemo(() => dayjs(), []);


    const getDateRange = (item) => {
        // Old API
        if (item?.date) {
            const d = dayjs(item.date);
            return { start: d, end: d };
        }

        // General leaves API
        if (item?.fromDate && item?.toDate) {
            return {
                start: dayjs(item.fromDate),
                end: dayjs(item.toDate),
            };
        }

        return null;
    };


    const filteredData = useMemo(() => {
        if (optionSelected === 'Current Slots') return data;

        return data
            .filter((item) => {
                // -------- Normalize date range --------
                let start, end;

                // OLD API (single date)
                if (item?.date) {
                    start = dayjs(item.date);
                    end = dayjs(item.date);
                }
                // GENERAL LEAVES (range)
                else if (item?.fromDate && item?.toDate) {
                    start = dayjs(item.fromDate);
                    end = dayjs(item.toDate);
                } else {
                    return false;
                }

                const isLeave = !!item?.fromDate;

                // -------- WEEKLY --------
                if (timeLabel === 'Weekly') {
                    if (isLeave) {
                        // ✅ NEXT 7 DAYS (for leaves)
                        return (
                            start.isBefore(today.add(7, 'day').endOf('day')) &&
                            end.isAfter(today.startOf('day'))
                        );
                    }

                    // ✅ LAST 7 DAYS (for slots – old behavior)
                    return (
                        end.isAfter(today.subtract(7, 'day')) &&
                        start.isBefore(today.add(1, 'day'))
                    );
                }

                // -------- MONTHLY --------
                if (timeLabel === 'Monthly') {
                    if (isLeave) {
                        // ✅ NEXT 30 DAYS (for leaves)
                        return (
                            start.isBefore(today.add(30, 'day').endOf('day')) &&
                            end.isAfter(today.startOf('day'))
                        );
                    }

                    // ✅ LAST 30 DAYS (for slots)
                    return (
                        end.isAfter(today.subtract(30, 'day')) &&
                        start.isBefore(today.add(1, 'day'))
                    );
                }

                // -------- CUSTOM FILTER --------
                if (timeLabel === 'Filter') {
                    if (!startText || !endText) return false;

                    const filterStart = dayjs(startText, 'DD-MM-YYYY');
                    const filterEnd = dayjs(endText, 'DD-MM-YYYY');

                    return (
                        end.isAfter(filterStart.startOf('day')) &&
                        start.isBefore(filterEnd.endOf('day'))
                    );
                }

                return true;
            })
            .sort((a, b) => {
                const aStart = a?.date
                    ? dayjs(a.date)
                    : dayjs(a.fromDate);

                const bStart = b?.date
                    ? dayjs(b.date)
                    : dayjs(b.fromDate);

                return bStart.valueOf() - aStart.valueOf();
            });
    }, [data, timeLabel, today, startText, endText, optionSelected]);


    const handleStartConfirm = (date) => {
        setStartText(dayjs(date).format("DD-MM-YYYY"));
        setStartPickerVisible(false);
    };

    const handleEndConfirm = (date) => {
        setEndText(dayjs(date).format("DD-MM-YYYY"));
        setEndPickerVisible(false);
    };



    const renderPrevious = useCallback(({ item }) => <PreviousCard data={item} />, []);
    const renderCurrent = useCallback(({ item }) => <CurrentCard data={item} fetchAttendance={fetchAttendance} />, [fetchAttendance]);
    const renderLeaves = useCallback(({ item }) => <LeaveCard data={item} />, []);


    console.log("datadatadatadata", filteredData);

    return (
        <View className="mx-6 gap-y-6 flex-1" style={{ paddingTop: Platform.OS === 'android' ? insets.top + 30 : insets.top }}>
            {/* Header */}
            <View className="flex-row items-center justify-between">
                <View className="flex-row items-center">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="bg-[#ECEEFF] mr-6 rounded-full p-2"
                    >
                        <Feather name="chevron-left" size={24} color="black" />
                    </TouchableOpacity>
                    <Text style={{ fontSize: normalizeFont(16) }} className="text-[#252525] font-nunito-medium">Attendance</Text>
                </View>
                <Notification />
            </View>

            {/* Options Toggle */}
            <View className="bg-white flex-row items-center rounded-xl px-4 py-3">
                {options.map((option) => (
                    <TouchableOpacity
                        onPress={() => {
                            if (optionSelected !== option.name) {
                                setDataLoading(true);
                                setData([]);
                            }
                            setStartText('');
                            setEndText('');
                            setTimeLabel('Weekly');
                            setOptionSelected(option.name);
                        }}
                        key={option.id}
                        className={
                            `px-3 flex-1
                            ${optionSelected === option.name
                                ? 'bg-[#5F47FF] py-3 rounded-full'
                                : ''}`
                        }
                    >
                        <Text
                            className={
                                optionSelected === option.name
                                    ? 'text-white font-nunito-medium text-center'
                                    : 'text-center font-nunito-medium'
                            }
                            style={{ fontSize: normalizeFont(10) }}
                        >
                            {option.name}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Previous Slots */}
            {optionSelected === 'Previous Slots' && (
                <View className="bg-white rounded-xl p-4 flex-1">
                    <View className="flex flex-row items-center mb-6 justify-between gap-x-8 flex-wrap">
                        <Text style={{ fontSize: normalizeFont(14) }} className="text-[#252525] font-nunito-medium">
                            Attendance History
                        </Text>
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
                                fontSize: normalizeFont(10),
                                fontFamily: 'nunitoMedium'
                            }}
                            selectedTextStyle={{
                                color: '#252525',           // selected value color
                                fontSize: normalizeFont(10),
                                fontWeight: 500,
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

                            renderLeftIcon={() => <SlotOptionIcon />}
                            renderRightIcon={() => null}
                            onChange={(item) => {
                                setTimeLabel(item.value);
                                setSelectedDate('');
                            }}
                            renderItem={(item) => (
                                <>
                                    {item.label !== timeLabel && (
                                        <Text style={{ fontSize: normalizeFont(10) }} className="bg-[#ECEEFF] flex-1 rounded-full font-nunito-medium text-center py-3">
                                            {item.label}
                                        </Text>
                                    )}
                                </>
                            )}
                        />
                    </View>
                    {timeLabel === 'Filter' && (
                        <View className='flex-row gap-x-5'>
                            {/* Start Date */}
                            <View className="bg-[#F6F6F6] flex-1 mb-6 flex-row justify-between items-center rounded-full">
                                <TouchableOpacity
                                    onPress={() => setStartPickerVisible(true)}
                                    className="pl-8 flex-1"
                                >
                                    <Text style={{ fontSize: normalizeFont(10) }} className="text-[#4F4F4F] font-nunito">
                                        {startText ? startText : "From Date"}
                                    </Text>
                                </TouchableOpacity>
                                <DateTimePickerModal
                                    isVisible={isStartPickerVisible}
                                    mode="date"
                                    onConfirm={handleStartConfirm}
                                    onCancel={() => setStartPickerVisible(false)}
                                />
                            </View>

                            {/* End Date */}
                            <View className="bg-[#F6F6F6] flex-1 mb-6 flex-row justify-between items-center rounded-full">
                                <TouchableOpacity
                                    onPress={() => setEndPickerVisible(true)}
                                    className="pl-8 flex-1"
                                >
                                    <Text style={{ fontSize: normalizeFont(10) }} className="text-[#4F4F4F] font-nunito">
                                        {endText ? endText : "To Date"}
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    className="bg-[#5F47FF] p-4 rounded-full"
                                    onPress={() => {
                                        if (startText && endText) {
                                            fetchAttendance(); // ✅ fetch first, then filter will apply via memo
                                        } else {
                                            Toast.show({ type: "info", text1: "Please select both dates" });
                                        }
                                    }}
                                >
                                    <MaterialIcons name="search" size={15} color="white" />
                                </TouchableOpacity>
                                <DateTimePickerModal
                                    isVisible={isEndPickerVisible}
                                    mode="date"
                                    onConfirm={handleEndConfirm}
                                    onCancel={() => setEndPickerVisible(false)}
                                />
                            </View>
                        </View>
                    )}
                    {dataLoading ? (
                        <View className='flex-1 justify-center items-center'>
                            <ActivityIndicator size={'large'} color={'#5F47FF'} />
                        </View>
                    ) : filteredData?.length > 0 ? (
                        <FlatList
                            key={optionSelected}
                            data={filteredData}
                            keyExtractor={(item, idx) => String(idx)}
                            renderItem={renderPrevious}
                            contentContainerStyle={{ paddingBottom: 10 }}
                            showsVerticalScrollIndicator={false}
                            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={'#5F47FF'} colors={['#5F47FF']} />}
                        />
                    ) : (
                        <Text style={{ fontSize: normalizeFont(10) }} className="text-center font-nunito text-gray-500">No records found</Text>
                    )}

                </View>
            )}

            {/* Current Slots */}
            {optionSelected === 'Current Slots' && dataLoading ? (
                <View className='flex-1 justify-center items-center'>
                    <ActivityIndicator size={'large'} color={'#5F47FF'} />
                </View>
            ) : optionSelected === 'Current Slots' && filteredData?.length > 0 ? (
                <FlatList
                    key={optionSelected}
                    data={filteredData}
                    keyExtractor={(item, idx) => String(idx)}
                    renderItem={renderCurrent}
                    contentContainerStyle={{ paddingBottom: 10, rowGap: 12 }}
                    showsVerticalScrollIndicator={false}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={'#5F47FF'} colors={['#5F47FF']} />}
                />
            ) : optionSelected === 'Current Slots' && (
                <Text style={{ fontSize: normalizeFont(10) }} className="text-center font-nunito text-gray-500">No records found</Text>
            )}

            {optionSelected === 'Leaves' && (
                <View className="bg-white rounded-xl p-4 flex-1">
                    <View className="flex-row items-center mb-6 justify-between gap-x-12 flex-wrap">
                        <Text style={{ fontSize: normalizeFont(14) }} className="text-lg font-nunito-medium text-[#252525]">
                            Leaves History
                        </Text>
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
                                fontSize: normalizeFont(10),
                                fontFamily: 'nunitoMedium'
                            }}
                            selectedTextStyle={{
                                color: '#252525',           // selected value color
                                fontSize: normalizeFont(10),
                                fontWeight: 500,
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

                            renderLeftIcon={() => <SlotOptionIcon />}
                            renderRightIcon={() => null}
                            onChange={(item) => {
                                setTimeLabel(item.value);
                                setSelectedDate('');
                            }}
                            renderItem={(item) => (
                                <>
                                    {item.label !== timeLabel && (
                                        <Text style={{ fontSize: normalizeFont(10) }} className="bg-[#ECEEFF] flex-1 rounded-full font-nunito-medium text-center py-3">
                                            {item.label}
                                        </Text>
                                    )}
                                </>
                            )}
                        />
                    </View>

                    {timeLabel === 'Filter' && (
                        <View className='flex-row gap-x-5'>
                            {/* Start Date */}
                            <View className="bg-[#F6F6F6] flex-1 mb-6 flex-row justify-between items-center rounded-full">
                                <TouchableOpacity
                                    onPress={() => setStartPickerVisible(true)}
                                    className="pl-8 flex-1"
                                >
                                    <Text style={{ fontSize: normalizeFont(10) }} className="text-[#4F4F4F] font-nunito">
                                        {startText ? startText : "From date"}
                                    </Text>
                                </TouchableOpacity>
                                <DateTimePickerModal
                                    isVisible={isStartPickerVisible}
                                    mode="date"
                                    onConfirm={handleStartConfirm}
                                    onCancel={() => setStartPickerVisible(false)}
                                />
                            </View>

                            {/* End Date */}
                            <View className="bg-[#F6F6F6] flex-1 mb-6 flex-row justify-between items-center rounded-full">
                                <TouchableOpacity
                                    onPress={() => setEndPickerVisible(true)}
                                    className="pl-8 flex-1"
                                >
                                    <Text style={{ fontSize: normalizeFont(10) }} className="text-[#4F4F4F] font-nunito">
                                        {endText ? endText : "To Date"}
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    className="bg-[#5F47FF] p-4 rounded-full"
                                    onPress={() => {
                                        if (startText && endText) {
                                            fetchAttendance(); // ✅ fetch first, then filter will apply via memo
                                        } else {
                                            Toast.show({ type: "info", text1: "Please select both dates" });
                                        }
                                    }}
                                >
                                    <MaterialIcons name="search" size={15} color="white" />
                                </TouchableOpacity>
                                <DateTimePickerModal
                                    isVisible={isEndPickerVisible}
                                    mode="date"
                                    onConfirm={handleEndConfirm}
                                    onCancel={() => setEndPickerVisible(false)}
                                />
                            </View>
                        </View>
                    )}
                    {dataLoading ? (
                        <View className='flex-1 justify-center items-center'>
                            <ActivityIndicator size={'large'} color={'#5F47FF'} />
                        </View>
                    ) : filteredData?.length > 0  ? (
                        <FlatList
                            key={optionSelected}
                            data={filteredData }
                            keyExtractor={(item, idx) => String(idx)}
                            renderItem={renderLeaves}
                            contentContainerStyle={{ paddingBottom: 10 }}
                            showsVerticalScrollIndicator={false}
                            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={'#5F47FF'} colors={['#5F47FF']} />}
                        />
                    ) : (
                        <Text style={{ fontSize: normalizeFont(10) }} className="text-center font-nunito text-gray-500">No records found</Text>
                    )}

                </View>
            )}
            {/* <LoadingModal loadingModalVisible={dataLoading} /> */}
        </View>
    );
};

export default Attendance;