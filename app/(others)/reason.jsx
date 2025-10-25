import Feather from '@expo/vector-icons/Feather';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, InteractionManager, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { RadioButton } from 'react-native-paper';
import { RFValue } from 'react-native-responsive-fontsize';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import LoadingModal from '../../components/modals/loading';
import ModableModal from '../../components/modals/modable';
import { AxiosServices } from '../../services/api';

const Reason = () => {
    const insets = useSafeAreaInsets();
    const { headerTxt, subscriptionId, otp, dateId } = useLocalSearchParams();
    const [checked, setChecked] = useState(null);
    const [text, setText] = useState('');
    const [visible, setModalVisible] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [otherOption, setOtherOption] = useState(null);

    const normalizeFont = (size) => {
        const deviceBased = RFValue(size);
        return deviceBased * 0.9;
    };

    const leaveOptions = [
        "Personal errands or responsibilities",
        "Family function or celebration",
        "Religious or cultural observance",
        "Rest and recovery",
        "Other (please specify)"
    ];

    const earlyCheckInOptions = [
        "To Monitor High-Risk Babies Early",
        "To Prepare for Baby Activity Logging",
        "To Assist During Peak Morning Routines",
        "To Handle Overnight Handover Smoothly",
        "Other (please specify)"
    ];

    const lateCheckInOptions = [
        "Traffic delay",
        "Public transport issue",
        "Overslept",
        "Medical emergency",
        "Family emergency",
        "Weather conditions",
        "Work-related delay",
        "Forgot ID / Access card",
        "Car trouble",
        "Other (please specify)"
    ];

    const lateCheckOutOptions = [
        "Extended working hours",
        "Over-time work",
        "Waiting for transport",
        "Personal reason",
        "Forgot to check out",
        "Other (please specify)"
    ];

    const earlyCheckOutOptions = [
        "Leaving due to a personal emergency",
        "Not feeling well during the shift",
        "Family-related commitment or responsibility",
        "Scheduled doctor or health appointment",
        "Other (please specify)"
    ];

    const userFeedbackOptions = [
        "User behavior was good",
        "Difficult to find address",
        "Not following instructions",
        "Bad behavior",
        "Other (please specify)"
    ];

    const earlyCheckInOtherOptions = [
        "High-risk monitoring",
        "Log updates",
        "Medical review",
        "Morning routines",
        "Shift handover",
        "Live view prep",
        "Equipment check",
        "Parent alerts",
        "Early feeding"
    ]

    const earlyCheckOutOtherOptions = [
        "Personal emergency",
        "Health issues",
        "Family commitment",
        "Doctor appointment",
        "Low patient load",
        "Shift swap",
        "Transportation issue"
    ]

    const userFeedbackOtherOptions = [
        "Cooperative user",
        "Good communication",
        "Slight delay, still okay",
        "Would work again",
        "Unhygienic space",
        "Rude family members"
    ]

    const otherOptions = {
        'Early Check In': earlyCheckInOtherOptions,
        'Late Check In': null,
        'Late Check Out': null,
        'Early Check Out': earlyCheckOutOtherOptions,
        'Review': userFeedbackOtherOptions
    }

    const options = {
        'Casual Leave Reason': leaveOptions,
        'Early Check In': earlyCheckInOptions,
        'Late Check In': lateCheckInOptions,
        'Late Check Out': lateCheckOutOptions,
        'Early Check Out': earlyCheckOutOptions,
        'Review': userFeedbackOptions
    }

    // console.log(otherOption);

    const handleSubmit = async () => {
        try {
            if (!checked) {
                Toast.show({
                    type: 'error',
                    text1: "Please select the reason",
                });
                return;
            }
            if (checked === 'Other (please specify)') {
                const finalReason = text.length > 0 ? text : otherOption;
                if (!finalReason || finalReason.trim().length < 3) {
                    Toast.show({
                        type: 'error',
                        text1: "Reason must be at least 3 characters long",
                    });
                    return;
                }
            }

            // setIsLoading(true);
            const formdata = new FormData();
            formdata.append('subscriptionId', subscriptionId);
            formdata.append('dateId', dateId);
            // console.log(subscriptionId, dateId);

            if (headerTxt === 'Casual Leave Reason') {
                formdata.append('reason', text.length > 0 ? text : checked);
            }
            if (headerTxt === 'Review') {
                formdata.append(
                    'reviewText',
                    text.length > 0
                        ? text
                        : checked === 'Other (please specify)'
                            ? otherOption
                            : checked
                );
            }
            if (headerTxt === 'Early Check In') {
                formdata.append(
                    'earlyReason',
                    text.length > 0
                        ? text
                        : checked === 'Other (please specify)'
                            ? otherOption
                            : checked
                );
                formdata.append('otp', otp);
            }
            if (headerTxt === 'Late Check In') {
                formdata.append('lateReason', text.length > 0 ? text : checked);
                formdata.append('otp', otp);
            }
            if (headerTxt === 'Early Check Out') {
                formdata.append(
                    'earlyReason',
                    text.length > 0
                        ? text
                        : checked === 'Other (please specify)'
                            ? otherOption
                            : checked
                );
                formdata.append('otp', otp);
            }
            if (headerTxt === 'Late Check Out') {
                formdata.append('lateReason', text.length > 0 ? text : checked);
                formdata.append('otp', otp);
            }

            let path =
                headerTxt === 'Casual Leave Reason'
                    ? 'apply-causal-leave'
                    : headerTxt === 'Review'
                        ? 'add-user-review'
                        : headerTxt === 'Early Check In' || headerTxt === 'Late Check In'
                            ? 'check-in'
                            : 'check-out';

            const res = await AxiosServices.request(`/nurse/${path}`, 'POST', formdata);

            if (res?.status === 200) {
                console.log(res);
                if (headerTxt === 'Casual Leave Reason') {
                    // setIsLoading(false); 

                    setModalVisible(true);
                    console.log("yesssss")

                }
                else {
                    if (headerTxt === 'Review') {
                        router.navigate({
                            pathname: '/success',
                            params: {
                                text: 'Review submitted successfully.',
                                fromWhere: 'Review',
                            },
                        });
                    } else {
                        router.navigate('/attendance');
                    }
                }
            }
        } catch (err) {
            console.log(err);
            Toast.show({
                type: 'error',
                text1: err?.response?.data?.message || 'Network Error',
            });
        } finally {
            setIsLoading(false);
        }
    };


    return (
        <>


            {/* Always rendered */}
            <View className="flex justify-center items-center">
                <ModableModal
                    visible={visible}
                    setModalVisible={setModalVisible}
                    onSubmit={() => {
                        setModalVisible(false);
                        router.navigate('/slots');
                    }}
                    title="Your Leave Request Is Submitted"
                    description="Leave request has been submitted. We'll keep you updated once it's approved."
                    btnOneTitle="OK"
                />
            </View>




            <Stack.Screen options={{
                header: () => (
                    <View className="flex-row items-center justify-between mx-6" style={{ paddingTop: Platform.OS === 'android' ? insets.top + 30 : insets.top }}>
                        <View className="flex-row items-center">
                            <TouchableOpacity onPress={() => router.back()} className="bg-[#ECEEFF] mr-6 rounded-full p-2">
                                <Feather name="chevron-left" size={24} color="black" />
                            </TouchableOpacity>
                            <Text style={{ fontSize: normalizeFont(16) }} className='text-[#252525] font-nunito-medium'>{headerTxt || ''}</Text>
                        </View>
                    </View>
                )
            }} />
            <KeyboardAvoidingView
                keyboardVerticalOffset={10} // safer offset
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1 }}
            >
                <ScrollView className='mx-6 mt-4' showsVerticalScrollIndicator={false}>
                    {options[headerTxt].map((option, idx) => (
                        <TouchableOpacity key={idx} onPress={() => {
                            setChecked(option);
                            setOtherOption(otherOptions[headerTxt] ? otherOptions[headerTxt][0] : null);
                        }} className='flex-row items-center gap-x-1'>
                            <RadioButton.Android onPress={() => setChecked(option)} color='#5F47FF' value={option} status={checked === option ? 'checked' : 'unchecked'} />
                            <Text style={{ fontSize: normalizeFont(12) }} className='font-nunito'>{option}</Text>
                        </TouchableOpacity>
                    ))}
                    {checked === 'Other (please specify)' && (
                        <View className='flex-row flex-wrap my-2 gap-x-3 gap-y-2'>
                            {otherOptions[headerTxt] !== null && otherOptions[headerTxt]?.map((option, idx) => (
                                <TouchableOpacity onPress={() => {
                                    setOtherOption(option);
                                    setText('');
                                }} key={idx} style={otherOption === option ? { borderColor: '#5F47FF', borderWidth: 1, backgroundColor: '#ECEEFF' } : { backgroundColor: '#ECEEFF' }} className='bg-[#F6F6F6] items-center p-3 rounded-full'>
                                    <Text style={otherOption === option ? { color: '#5F47FF', fontSize: normalizeFont(10) } : { color: '#252525', fontSize: normalizeFont(10) }} className='font-nunito px-2'>{option}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}
                    {checked === 'Other (please specify)' && (
                        <View className='mx-3 mt-3'>
                            <Text style={{ fontSize: normalizeFont(16) }} className='mb-3 text-[#252525] font-nunito-medium'>Please Specify Here *</Text>
                            <View
                                style={{
                                    backgroundColor: "#F6F6F6",
                                    borderRadius: 10,
                                    height: 152,
                                    padding: 10,
                                    justifyContent: "space-between",
                                }}
                            >
                                <TextInput
                                    onPress={() => setOtherOption(null)}
                                    value={text}
                                    onChangeText={setText}
                                    multiline
                                    maxLength={500}
                                    style={{
                                        flex: 1,
                                        textAlignVertical: "top", // keeps text starting at top
                                        fontSize: normalizeFont(12),
                                        color: "#000",
                                        fontFamily: 'nunitoMedium'
                                    }}
                                    placeholder="Type your reason..."
                                    placeholderTextColor="#999"
                                />
                                <Text
                                    style={{
                                        alignSelf: "flex-end",
                                        color: "#999",
                                        fontSize: normalizeFont(12),
                                        fontFamily: 'nunitoMedium'
                                    }}
                                >
                                    {text.length}/500
                                </Text>
                            </View>
                        </View>
                    )}
                    <TouchableOpacity onPress={handleSubmit} disabled={isLoading} className="bg-[#5F47FF] mt-12 rounded-md">

                        {
                            isLoading ? <ActivityIndicator size={"small"} color={"white"} className="self-center py-3" /> :
                                <Text style={{ fontSize: normalizeFont(12) }} className="text-white font-nunito text-lg py-3 text-center">Submit</Text>
                        }

                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
            {/* <View className="flex justify-center items-center"> */}

            {/* <LoadingModal loadingModalVisible={isLoading} /> */}
            {/* </View> */}

        </>
    )
}

export default Reason