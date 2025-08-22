
import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import SlotOptionIcon from '../../assets/SVGs/slotOption';
import CurrentCard from '../../components/CurrentCard';
import Notification from '../../components/Notification';
import PreviousCard from '../../components/PreviousCard';

const Attendance = () => {
    const insets = useSafeAreaInsets();
    const [optionSelected, setOptionSelected] = useState('Current Slots');
    const [timeLabel, setTimeLabel] = useState('Weekly');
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
    return (
        <View className='mx-6 gap-y-6 flex-1' style={{ paddingTop: insets.top + 30 }}>
            <View className="flex-row items-center justify-between">
                <View className="flex-row items-center">
                    <TouchableOpacity onPress={() => router.back()} className="bg-[#ECEEFF] mr-6 rounded-full p-2">
                        <Feather name="chevron-left" size={24} color="black" />
                    </TouchableOpacity>
                    <Text className='text-[#252525] text-xl font-medium'>Attendance</Text>
                </View>
                <Notification />
            </View>
            <View className='bg-white flex-row items-center rounded-xl px-4 py-3'>
                {options.map((option) => (
                    <TouchableOpacity onPress={() => setOptionSelected(option.name)} key={option.id} className={optionSelected === option.name ? 'bg-[#5F47FF] px-5 py-3 rounded-full' : 'px-4'}>
                        <Text className={optionSelected === option.name ? 'text-white text-center' : ' text-center'}>{option.name}</Text>
                    </TouchableOpacity>
                ))}
            </View>
            {optionSelected === 'Previous Slots' && (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ rowGap: 20, paddingBottom: 50 }}>
                    <View className='bg-white rounded-xl p-4'>
                        <View className='flex-row items-center mb-10 justify-between gap-x-10'>
                            <Text className='text-lg text-[#252525] font-medium'>Attendance History</Text>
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
                                    </>)
                                }
                            />
                        </View>
                        <PreviousCard />
                        <PreviousCard />
                        <PreviousCard />
                        <PreviousCard />
                    </View>
                </ScrollView>
            )}
            {optionSelected === 'Current Slots' && (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ rowGap: 20, paddingBottom: 50 }}>
                    <CurrentCard />
                    <CurrentCard />
                    <CurrentCard />
                    <CurrentCard />
                </ScrollView>
            )}
        </View>
    )
}

export default Attendance