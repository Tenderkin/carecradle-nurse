import Feather from '@expo/vector-icons/Feather';
import dayjs from 'dayjs';
import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Dimensions, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DateTimePicker from 'react-native-ui-datepicker';
import SlotIcon from '../../assets/SVGs/slot';
import WrongIcon from '../../assets/SVGs/wrong';
import ModableModal from '../../components/modals/modable';

const LeaveRequest = () => {
    const insets = useSafeAreaInsets();
    const { width } = Dimensions.get('screen');
    const [date, setDate] = useState(null);
    const [open, setOpen] = useState(null);
    const [dates, setDates] = useState([]);
    const [text, setText] = useState('');
    const [error, setError] = useState(false);
    const [visible, setModalVisible] = useState(false);

    const handleDateAdd = () => {
        if (dates.length < 3 && date) setDates((prev) => [...prev, dayjs(date).format("DD-MM-YYYY")]);
        else if (dates.length >= 3 && date) setError(true);
        setDate(null);
    }

    const handleDateRemove = (removeDate) => {
        const filteredDates = dates.filter((item) => item != removeDate);
        setDates(filteredDates);
    }

    const handleRequestSubmit = () => {
        setModalVisible(false);
    }

    // console.log(dates);
    return (
        <>
            <Stack.Screen options={{
                header: () => (
                    <View className="flex-row items-center justify-between mx-6" style={{ paddingTop: Platform.OS === 'android' ? insets.top + 30 : insets.top }}>
                        <View className="flex-row items-center">
                            <TouchableOpacity onPress={() => router.back()} className="bg-[#ECEEFF] mr-6 rounded-full p-2">
                                <Feather name="chevron-left" size={24} color="black" />
                            </TouchableOpacity>
                            <Text className='text-[#252525] text-xl font-nunito-medium'>Leave Request</Text>
                        </View>
                    </View>
                )
            }} />
            <View className='mx-6 gap-y-6 my-6'>
                <Text className='text-lg font-nunito'>*You can take leave up to 3 days.</Text>
                <View className='gap-y-4'>
                    <Text className='font-nunito-medium'>Select upto 3 dates</Text>
                    <View className='flex-row items-center gap-x-5'>
                        <View className="flex-1">
                            <TouchableOpacity
                                onPress={() => setOpen(!open)}
                                style={{
                                    borderRadius: 8,
                                    backgroundColor: "#FFFFFF",
                                    paddingHorizontal: 12,
                                    paddingVertical: 14,
                                    borderWidth: 1,
                                    borderColor: "#ccc",
                                    flexDirection: "row",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                }}
                            >
                                <Text style={{ color: "#252525", fontSize: 14, fontFamily: 'nunitoMedium' }}>
                                    {date ? dayjs(date).format("DD-MM-YYYY") : "dd-mm-yyyy"}
                                </Text>
                                <SlotIcon size={14} color='#888888' />
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity onPress={handleDateAdd} style={{ width: width * 0.175 }} className='bg-[#5F47FF] rounded-md'>
                            <Text className='text-center text-white font-nunito-medium py-[15px]'>Add</Text>
                        </TouchableOpacity>
                    </View>
                    {open && (
                        <View className="bg-white rounded-md border border-gray-300 mt-2 p-2">
                            <DateTimePicker
                                mode="single"
                                // date={values.dob ? dayjs(values.dob) : dayjs()}
                                components={{
                                    IconPrev: <Feather name="chevron-left" size={20} color="#5F47FF" />,
                                    IconNext: <Feather name="chevron-right" size={20} color="#5F47FF" />
                                }}
                                onChange={(params) => {
                                    setDate(params.date);
                                    // setFieldValue('dob', dayjs(params.date).format("DD/MM/YYYY"));
                                    setOpen(false);
                                }}
                            />
                        </View>
                    )}
                    {dates?.length > 0 && dates.map((item, idx) => (
                        <View key={idx} className='flex-row justify-between items-center bg-[#ECEEFF] py-3 px-8 rounded-md'>
                            <Text className='text-lg font-nunito-medium'>{item}</Text>
                            <TouchableOpacity onPress={() => handleDateRemove(item)}>
                                <WrongIcon size={14} />
                            </TouchableOpacity>
                        </View>
                    ))}
                    {error && (
                        <Text className='text-sm font-nunito text-[#DE1616]'>Only upto 3 days !</Text>
                    )}
                </View>
                <View>
                    <Text className='mb-3 text-[#252525] text-lg font-nunito-medium'>Please Specify Here *</Text>
                    <View
                        style={{
                            backgroundColor: "#FFFFFF",
                            borderRadius: 10,
                            height: width * 0.4,
                            padding: 10,
                            justifyContent: "space-between",
                        }}
                    >
                        <TextInput
                            value={text}
                            onChangeText={setText}
                            multiline
                            maxLength={500}
                            onPress={() => setError(false)}
                            style={{
                                flex: 1,
                                textAlignVertical: "top", // keeps text starting at top
                                fontSize: 12,
                                color: "#000",
                                fontFamily: 'nunitoMedium'
                            }}
                            placeholder="Please provide a reason for pausing the service..."
                            placeholderTextColor="#888888"
                        />
                    </View>
                </View>
                <TouchableOpacity onPress={() => setModalVisible(true)} className="bg-[#5F47FF] rounded-md"><Text className="text-white font-nunito text-lg py-3 text-center">Submit Request</Text></TouchableOpacity>
            </View>
            <View className="flex justify-center items-center">
                <ModableModal visible={visible} setModalVisible={setModalVisible} onSubmit={handleRequestSubmit} title={'Your Leave Request Is Submitted'} description='Lorem ipsum dolor sit amet consectetur.' btnOneTitle='OK' />
            </View>
        </>
    )
}

export default LeaveRequest