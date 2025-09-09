import { useEffect, useState } from 'react';
import { Modal, Pressable, Text, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { OtpInput } from 'react-native-otp-entry';

const OtpModal = ({ visible, setModalVisible, onSubmit, title, handleResend = undefined }) => {
    const [otp, setOtp] = useState('');
    const [timer, setTimer] = useState(5);

    useEffect(() => {
        if (timer === 0) return;

        const interval = setInterval(() => {
            setTimer((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);

        return () => clearInterval(interval);
    }, [timer]);

    const handleResendOtp = async () => {
        try {
            console.log(await handleResend());
            if (handleResend() === 200) setTimer(60);
        } catch {
            Toast.show({ type: 'error', text1: err?.response?.data?.message });
        }
    }

    return (
        <Modal transparent animationType="fade" visible={visible} onRequestClose={() => setModalVisible(false)}>
            {/* Backdrop that closes the modal */}
            <Pressable
                onPress={() => setModalVisible(false)}
                className="flex-1 justify-center "
                style={{
                    backgroundColor: "rgba(0,0,0,0.4)"
                }}

            >
                {/* Catch taps inside modal to prevent closing */}
                <TouchableWithoutFeedback>
                    <View style={{ rowGap: 22, paddingVertical: 22, paddingHorizontal: 20 }} className="bg-white rounded-xl mx-6">
                        <Text className='text-center text-lg font-medium'>{title}</Text>
                        <OtpInput
                            autoFocus={true}
                            theme={{
                                containerStyle: {
                                    justifyContent: 'center',
                                    gap: 12
                                },
                                pinCodeContainerStyle: {
                                    width: 50,
                                    height: 45,
                                    borderRadius: 5,
                                    borderWidth: 1,
                                    justifyContent: "center",
                                    alignItems: "center",
                                    borderColor: "#4D6C1F"
                                },
                                focusedPinCodeContainerStyle: {
                                    borderColor: "#4D6C1F",
                                },

                            }}
                            numberOfDigits={4}
                            onTextChange={(text) => setOtp(text)}
                            type="numeric"
                        />
                        <TouchableOpacity onPress={() => onSubmit(otp)} className="bg-[#5F47FF] rounded-md">
                            <Text className="text-white text-lg py-3 text-center">Confirm</Text>
                        </TouchableOpacity>
                        {title !== 'Enter OTP For Check-In.' && (timer > 0 ? <Text className="text-sm text-center font-light">0.{timer}s</Text> : <TouchableOpacity onPress={handleResendOtp}><Text className="text-sm text-center">RESEND</Text></TouchableOpacity>)}

                    </View>
                </TouchableWithoutFeedback>
            </Pressable>
        </Modal>
    )
}

export default OtpModal