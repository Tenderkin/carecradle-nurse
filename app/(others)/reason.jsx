import Feather from '@expo/vector-icons/Feather';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { RadioButton } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const Reason = () => {
    const insets = useSafeAreaInsets();
    const { headerTxt } = useLocalSearchParams()
    const [checked, setChecked] = useState(null);
    const [text, setText] = useState('');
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

    const earlyCheckOutOptions = [
        "Leaving due to a personal emergency",
        "Not feeling well during the shift",
        "Family-related commitment or responsibility",
        "Scheduled doctor or health appointment",
        "Other (please specify)"
    ];

    const userFeedbackOptions = [
        { id: 1, label: "User behavior was good" },
        { id: 2, label: "Difficult to find address" },
        { id: 3, label: "Not following instructions" },
        { id: 4, label: "Bad behavior" },
        { id: 5, label: "Other (please specify)" }
    ];


    const options = {
        'Casual Leave Reason': leaveOptions,
        'Early Check In': earlyCheckInOptions,
        'Early Check Out': earlyCheckOutOptions,
        'Review': userFeedbackOptions
    }

    const handleSubmit = () => {
        router.navigate('/attendance')
    }

    // console.log(headerTxt)
    return (
        <>
            <Stack.Screen options={{
                header: () => (
                    <View className="flex-row items-center justify-between mx-6" style={{ paddingTop: insets.top + 20 }}>
                        <View className="flex-row items-center">
                            <TouchableOpacity onPress={() => router.back()} className="bg-[#ECEEFF] mr-6 rounded-full p-2">
                                <Feather name="chevron-left" size={24} color="black" />
                            </TouchableOpacity>
                            <Text className='text-[#252525] text-xl font-medium'>{headerTxt || ''}</Text>
                        </View>
                    </View>
                )
            }} />
            <View className='mx-6 mt-4'>
                {options[headerTxt].map((option, idx) => (
                    <View key={idx} className='flex-row items-center gap-x-1'>
                        <RadioButton color='#5F47FF' value={option} status={checked === option ? 'checked' : 'unchecked'} onPress={() => setChecked(option)} />
                        <Text>{option}</Text>
                    </View>
                ))}
                {checked === 'Other (please specify)' && (
                    <View className='mx-3 mt-3'>
                        <Text className='mb-3 text-[#252525] text-xl font-medium'>Please Specify Here *</Text>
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
                                value={text}
                                onChangeText={setText}
                                multiline
                                maxLength={500}
                                style={{
                                    flex: 1,
                                    textAlignVertical: "top", // keeps text starting at top
                                    fontSize: 14,
                                    color: "#000",
                                }}
                                placeholder="Type your reason..."
                                placeholderTextColor="#999"
                            />
                            <Text
                                style={{
                                    alignSelf: "flex-end",
                                    color: "#999",
                                    fontSize: 12,
                                }}
                            >
                                {text.length}/500
                            </Text>
                        </View>
                    </View>
                )}
                <TouchableOpacity onPress={handleSubmit} className="bg-[#5F47FF] mt-72 rounded-md"><Text className="text-white text-lg py-3 text-center">Submit</Text></TouchableOpacity>
            </View>
        </>
    )
}

export default Reason