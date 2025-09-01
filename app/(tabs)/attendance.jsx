import Feather from '@expo/vector-icons/Feather';
import dayjs from 'dayjs';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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

    const options = [
        { id: 1, name: 'Current Slots' },
        { id: 2, name: 'Previous Slots' },
        { id: 3, name: 'Leaves' },
    ];

    const slotTimeOptions = [
        { label: 'Weekly', value: 'Weekly' },
        { label: 'Monthly', value: 'Monthly' },
        { label: 'Custom', value: 'Custom' },
    ];

    useEffect(() => {
        const fetchAttendance = async () => {
            try {
                setDataLoading(true);
                // console.log("Fetching attendance for:", optionSelected);

                if (optionSelected === 'Current Slots') {
                    const res = await AxiosServices.request('/nurse/get-today-slots', 'GET');
                    if (res?.status === 200) {
                        setData(res?.data?.todaySlots);
                    }
                }
                if (optionSelected === 'Leaves') {
                    const res = await AxiosServices.request('/nurse/get-nurse-leaves', 'GET');
                    if (res?.status === 200) {
                        setData(res?.data?.leaves);
                    }
                }
                if (optionSelected === 'Previous Slots') {
                    const res = await AxiosServices.request('/nurse/attendance', 'GET');
                    if (res?.status === 200) {
                        setData(res?.data?.previousSlots);
                    }
                }
            } catch (err) {
                console.log("Error fetching attendance:", err);
            } finally {
                setDataLoading(false);
            }
        };

        fetchAttendance();
    }, [optionSelected]);

    // ✅ Memoize today once
    const today = useMemo(() => dayjs(), []);

    const filteredData = useMemo(() => {
        return data
            .filter((item) => {
                if (!item?.date) return false; // ✅ prevent invalid dates
                const slotDate = dayjs(item.date);
                // console.log(slotDate.format('DD-MM-YYYY'));

                if (timeLabel === 'Weekly') {
                    return (
                        slotDate.isAfter(today.subtract(7, 'day')) &&
                        slotDate.isBefore(today.add(1, 'day'))
                    );
                }
                if (timeLabel === 'Monthly') {
                    return (
                        slotDate.isAfter(today.subtract(30, 'day')) &&
                        slotDate.isBefore(today.add(1, 'day'))
                    );
                }
                return true;
            })
            .sort(
                (a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf()
            );
    }, [data, timeLabel, today]);

    const renderPrevious = ({ item }) => <PreviousCard data={item} />;
    const renderCurrent = ({ item }) => <CurrentCard data={item} />;
    const renderLeaves = ({ item }) => <LeaveCard data={item} />

    // console.log(data, filteredData);

    return (
        <View className="mx-6 gap-y-6 flex-1" style={{ paddingTop: insets.top + 30 }}>
            {/* Header */}
            <View className="flex-row items-center justify-between">
                <View className="flex-row items-center">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="bg-[#ECEEFF] mr-6 rounded-full p-2"
                    >
                        <Feather name="chevron-left" size={24} color="black" />
                    </TouchableOpacity>
                    <Text className="text-[#252525] text-xl font-medium">Attendance</Text>
                </View>
                <Notification />
            </View>

            {/* Options Toggle */}
            <View className="bg-white flex-row items-center rounded-xl px-4 py-3 justify-between">
                {options.map((option) => (
                    <TouchableOpacity
                        onPress={() => setOptionSelected(option.name)}
                        key={option.id}
                        className={
                            `px-3
                            ${optionSelected === option.name
                                ? 'bg-[#5F47FF] py-3 rounded-full'
                                : ''}`
                        }
                    >
                        <Text
                            className={
                                optionSelected === option.name
                                    ? 'text-white text-center'
                                    : 'text-center'
                            }
                        >
                            {option.name}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Previous Slots */}
            {optionSelected === 'Previous Slots' && (
                <View className="bg-white rounded-xl p-4 flex-1">
                    <View className="flex-row items-center mb-6 justify-between gap-x-6">
                        <Text className="text-lg text-[#252525] font-medium">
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

                            renderLeftIcon={() => <SlotOptionIcon />}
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
                                </>
                            )}
                        />
                    </View>

                    <FlatList
                        data={filteredData}
                        keyExtractor={(item, idx) => String(idx)}
                        renderItem={renderPrevious}
                        contentContainerStyle={{ paddingBottom: 50 }}
                        showsVerticalScrollIndicator={false}
                    />
                </View>
            )}

            {/* Current Slots */}
            {optionSelected === 'Current Slots' && (
                <FlatList
                    data={filteredData}
                    keyExtractor={(item, idx) => String(idx)}
                    renderItem={renderCurrent}
                    contentContainerStyle={{ paddingBottom: 50, rowGap: 24 }}
                    showsVerticalScrollIndicator={false}
                />
            )}

            {optionSelected === 'Leaves' && (
                <View className="bg-white rounded-xl p-4 flex-1">
                    <View className="flex-row items-center mb-6 justify-between gap-x-6">
                        <Text className="text-lg text-[#252525] font-medium">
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

                            renderLeftIcon={() => <SlotOptionIcon />}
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
                                </>
                            )}
                        />
                    </View>

                    <FlatList
                        data={data}
                        keyExtractor={(item, idx) => String(idx)}
                        renderItem={renderLeaves}
                        contentContainerStyle={{ paddingBottom: 50 }}
                        showsVerticalScrollIndicator={false}
                    />
                </View>
            )}
            {/* <LoadingModal loadingModalVisible={dataLoading} /> */}
        </View>
    );
};

export default Attendance;