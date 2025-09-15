import { useEffect, useState } from 'react';
import { Modal, Pressable, Text, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import OtpInputBox from '../OtpInputBox';

const OtpModal = ({ visible, setModalVisible, onSubmit, title, handleResend = undefined }) => {
    const [otp, setOtp] = useState('');
    const [timer, setTimer] = useState(60);

    useEffect(() => {
        if (timer === 0) return;

        const interval = setInterval(() => {
            setTimer((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);

        return () => clearInterval(interval);
    }, [timer]);

    // console.log(title);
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
                        <Text className='text-center text-lg font-nunito-medium'>{title}</Text>
                        <OtpInputBox
                            autoFocus
                            digits={4}
                            value={otp}
                            onChange={(text) => setOtp(text)}
                            onFilled={(code) => console.log("Filled OTP:", code)}
                        />

                        <TouchableOpacity onPress={() => onSubmit(otp)} className="bg-[#5F47FF] rounded-md">
                            <Text className="text-white font-nunito text-lg py-3 text-center">Confirm</Text>
                        </TouchableOpacity>
                        {title !== 'Enter OTP For Check-In.' && (timer > 0 ? <Text className="text-xs text-center font-nunito">0.{timer}s</Text> : <TouchableOpacity onPress={() => { handleResend(); setTimer(60); }}><Text className="text-xs font-nunito text-center">RESEND</Text></TouchableOpacity>)}

                    </View>
                </TouchableWithoutFeedback>
            </Pressable>
        </Modal>
    )
}

export default OtpModal