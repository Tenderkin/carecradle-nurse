import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Modal, Pressable, Text, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import OtpInputBox from '../OtpInputBox';

const OtpModal = ({ visible, setModalVisible, onSubmit, title, handleResend = undefined, loading, error, setError }) => {
    const [otp, setOtp] = useState('');
    const [timer, setTimer] = useState(0);

    const normalizeFont = (size) => RFValue(size) * 0.9;
    const OTP_DURATION = 60;

    // 🔹 Load expiry time from storage when modal opens
    useEffect(() => {
        if (!visible) return;

        const loadTimer = async () => {
            try {
                const expiry = await AsyncStorage.getItem('checkoutOtpExpiry');
                if (expiry) {
                    const remaining = Math.floor((parseInt(expiry) - Date.now()) / 1000);
                    if (remaining > 0) {
                        setTimer(remaining);
                    } else {
                        setTimer(0);
                        await AsyncStorage.removeItem('checkoutOtpExpiry');
                    }
                } else {
                    // start fresh countdown when modal opens first time
                    const newExpiry = Date.now() + OTP_DURATION * 1000;
                    await AsyncStorage.setItem('checkoutOtpExpiry', newExpiry.toString());
                    setTimer(OTP_DURATION);
                }
            } catch (err) {
                console.log("Error loading OTP timer:", err);
            }
        };

        loadTimer();
    }, [visible]);

    // 🔹 Countdown effect
    useEffect(() => {
        if (timer === 0) return;

        const interval = setInterval(() => {
            setTimer((prev) => {
                if (prev > 1) {
                    return prev - 1;
                } else {
                    AsyncStorage.removeItem('checkoutOtpExpiry');
                    return 0;
                }
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [timer]);

    // 🔹 Resend OTP
    const handleResendClick = async () => {
        if (handleResend) {
            setOtp("")
            handleResend();
        }
        const newExpiry = Date.now() + OTP_DURATION * 1000;
        await AsyncStorage.setItem('checkoutOtpExpiry', newExpiry.toString());
        setTimer(OTP_DURATION);
    };

    return (
        <Modal transparent animationType="fade" visible={visible} onRequestClose={() => {
            setModalVisible(false);
            setOtp('');
            setError(null);
        }}>
            {/* Backdrop */}
            <Pressable
                onPress={() => {
                    setModalVisible(false);
                    setOtp('');
                    setError(null);
                }}
                className="flex-1 justify-center"
                style={{ backgroundColor: "rgba(0,0,0,0.4)" }}
            >
                {/* Inner modal */}
                <TouchableWithoutFeedback>
                    <View style={{ rowGap: 20, paddingVertical: 22, paddingHorizontal: 20 }} className="bg-white rounded-xl mx-6">
                        <Text style={{ fontSize: normalizeFont(14) }} className='text-center font-nunito-medium'>{title}</Text>

                        <View>
                            <OtpInputBox
                                autoFocus={false}
                                digits={4}
                                value={otp}
                                onChange={(text) => {
                                    setError(null);
                                    setOtp(text);
                                }}
                                onFilled={(code) => console.log("Filled OTP:", code)}
                            />

                            {error && (
                                <Text style={{ fontSize: normalizeFont(12), marginLeft: 48, marginTop: 8 }} className="text-[#DE1616] font-nunito-medium">* {error}</Text>
                            )}
                        </View>

                        <TouchableOpacity disabled={loading} onPress={() => onSubmit(otp)} className="bg-[#5F47FF] rounded-md">
                            <Text style={{ fontSize: normalizeFont(14) }} className="text-white font-nunito py-3 text-center">Confirm</Text>
                        </TouchableOpacity>

                        {title !== 'Enter OTP For Check-In.' && (
                            timer > 0 ? (
                                <Text style={{ fontSize: normalizeFont(9.5) }} className="text-center font-nunito">{timer}s</Text>
                            ) : (
                                <TouchableOpacity onPress={handleResendClick}>
                                    <Text style={{ fontSize: normalizeFont(9.5) }} className="font-nunito text-center text-[#5F47FF] underline">RESEND</Text>
                                </TouchableOpacity>
                            )
                        )}
                    </View>
                </TouchableWithoutFeedback>
            </Pressable>
        </Modal>
    );
};

export default OtpModal;