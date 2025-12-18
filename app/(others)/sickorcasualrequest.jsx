import Feather from '@expo/vector-icons/Feather';
import dayjs from 'dayjs';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DateTimePicker from 'react-native-ui-datepicker';
import SlotIcon from '../../assets/SVGs/slot';
import ModableModal from '../../components/modals/modable';
import { AxiosServices } from '../../services/api';

const LeaveRequest = () => {
    /* -------------------- ROUTE PARAM -------------------- */
    const params = useLocalSearchParams();
    const requestType = typeof params.requestFor === 'string'
        ? params.requestFor
        : Array.isArray(params.requestFor)
            ? params.requestFor[0]
            : '';

    const isSickRequest = requestType === 'Sick Request';
    const isCasualRequest = requestType === 'Casual Request';

    /* -------------------- UI -------------------- */
    const insets = useSafeAreaInsets();
    const { width } = Dimensions.get('screen');

    /* -------------------- STATE -------------------- */
    const [fromDate, setFromDate] = useState(null);
    const [toDate, setToDate] = useState(null);
    const [openFrom, setOpenFrom] = useState(false);
    const [openTo, setOpenTo] = useState(false);
    const [reason, setReason] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [successModal, setSuccessModal] = useState(false);

    /* -------------------- API -------------------- */
    const handleSubmit = async () => {
        if (!fromDate) {
            setError('Please select date');
            return;
        }

        if (isCasualRequest && !toDate) {
            setError('Please select To Date');
            return;
        }

        if (!reason.trim()) {
            setError('Please write a reason');
            return;
        }

        setError('');
        setIsLoading(true);

        try {
            const payload = {
                fromDate: dayjs(fromDate).format('YYYY-MM-DD'),
                toDate: isCasualRequest
                    ? dayjs(toDate).format('YYYY-MM-DD')
                    : dayjs(fromDate).format('YYYY-MM-DD'),
                reason,
                type: isCasualRequest ? 'casual' : 'sick',
            };

            const res = await AxiosServices.request(
                '/nurse/apply-general-leave',
                'POST',
                payload
            );

            if (res?.status === 200) {
                setSuccessModal(true);
            }
        } catch (err) {
            setError(err?.response?.data?.message || 'Something went wrong');
        } finally {
            setIsLoading(false);
        }
    };

    /* -------------------- RENDER -------------------- */
    return (
        <>
            <Stack.Screen
                options={{
                    header: () => (
                        <View
                            className="flex-row items-center mx-6"
                            style={{
                                paddingTop:
                                    Platform.OS === 'android'
                                        ? insets.top + 30
                                        : insets.top,
                            }}
                        >
                            <TouchableOpacity
                                onPress={() => router.back()}
                                className="bg-[#ECEEFF] mr-6 rounded-full p-2"
                            >
                                <Feather name="chevron-left" size={24} />
                            </TouchableOpacity>
                            <Text className="text-xl font-nunito-medium text-[#252525]">
                                {requestType}
                            </Text>
                        </View>
                    ),
                }}
            />

            <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
                <View className="mx-6 my-6 gap-y-6">

                    {/* -------------------- DATE PICKERS -------------------- */}

                    {/* Sick Request → ONE picker */}
                    {isSickRequest && (
                        <>
                            <TouchableOpacity
                                onPress={() => setOpenFrom(!openFrom)}
                                className="bg-white border border-gray-300 rounded-md px-4 py-4 flex-row justify-between"
                            >
                                <Text className="font-nunito-medium">
                                    {fromDate
                                        ? dayjs(fromDate).format('DD-MM-YYYY')
                                        : 'Select Date'}
                                </Text>
                                <SlotIcon size={14} color="#888" />
                            </TouchableOpacity>

                            {openFrom && (
                                <View className="bg-white flex-1 border border-gray-300 rounded-md mt-2 p-2">
                                    <DateTimePicker
                                        mode="single"
                                        minDate={dayjs().startOf('day')}
                                        onChange={(params) => {
                                            setFromDate(params.date);
                                            setOpenFrom(false);
                                        }}
                                    />
                                </View>
                            )}
                        </>
                    )}

                    {/* Casual Request → TWO pickers */}
                    {isCasualRequest && (
                        <View className="flex-row gap-x-4">
                            {/* From Date */}
                            <View className="flex-1">
                                <TouchableOpacity
                                    onPress={() => {setOpenFrom(!openFrom)
                                        setOpenTo(false)
                                    }}
                                    className="bg-white border border-gray-300 rounded-md px-4 py-4"
                                >
                                    <Text className="font-nunito-medium">
                                        {fromDate
                                            ? dayjs(fromDate).format('DD-MM-YYYY')
                                            : 'From Date'}
                                    </Text>
                                </TouchableOpacity>


                            </View>


                            {/* To Date */}
                            <View className="flex-1">
                                <TouchableOpacity
                                    onPress={() => {setOpenTo(!openTo)
                                        setOpenFrom(false)
                                    }}
                                    className="bg-white border border-gray-300 rounded-md px-4 py-4"
                                >
                                    <Text className="font-nunito-medium">
                                        {toDate
                                            ? dayjs(toDate).format('DD-MM-YYYY')
                                            : 'To Date'}
                                    </Text>
                                </TouchableOpacity>


                            </View>
                        </View>

                    )}

                    {openFrom && !isSickRequest && (
                        <View className="bg-white border border-gray-300 rounded-md mt-2 p-2">
                            <DateTimePicker
                                mode="single"
                                minDate={dayjs().startOf('day')}
                                onChange={(params) => {
                                    setFromDate(params.date);
                                    setToDate(null);
                                    setOpenFrom(false);
                                }}
                            />
                        </View>
                    )}
                    {openTo && (
                        <View className="bg-white border border-gray-300 rounded-md mt-2 p-2">
                            <DateTimePicker
                                mode="single"
                                minDate={
                                    fromDate
                                        ? dayjs(fromDate)
                                        : dayjs().startOf('day')
                                }
                                onChange={(params) => {
                                    setToDate(params.date);
                                    setOpenTo(false);
                                }}
                            />
                        </View>
                    )}

                    {/* -------------------- REASON -------------------- */}
                    <View>
                        <Text className="text-lg font-nunito-medium mb-2">
                            Reason for leave *
                        </Text>
                        <View className="bg-white rounded-md p-3" style={{ height: width * 0.4 }}>
                            <TextInput
                                value={reason}
                                onChangeText={setReason}
                                multiline
                                placeholder="Please provide a reason..."
                                className="font-nunito-medium text-sm"
                            />
                        </View>
                    </View>

                    {error ? (
                        <Text className="text-red-500 text-center">{error}</Text>
                    ) : null}

                    {/* -------------------- SUBMIT -------------------- */}
                    <TouchableOpacity
                        onPress={handleSubmit}
                        className="bg-[#5F47FF] rounded-md"
                    >
                        {isLoading ? (
                            <ActivityIndicator color="white" className="py-3" />
                        ) : (
                            <Text className="text-white text-lg text-center py-3 font-nunito">
                                Submit Request
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>

                {/* -------------------- SUCCESS MODAL -------------------- */}
                <ModableModal
                    visible={successModal}
                    setModalVisible={setSuccessModal}
                    onSubmit={() => {
                        setSuccessModal(false);
                        router.back();
                    }}
                    title="Your Leave Request Is Submitted"
                    description=""
                    btnOneTitle="OK"
                />
            </ScrollView>
        </>
    );
};

export default LeaveRequest;
