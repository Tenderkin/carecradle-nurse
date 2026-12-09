import { Modal, Text, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import WifiOffIcon from '../../assets/SVGs/wifioff';
import { useNetwork } from '../../context/networkcontext';

const NetworkModal = () => {
    const { isConnected } = useNetwork();
    const normalizeFont = (size) => {
        const deviceBased = RFValue(size);
        return deviceBased * 0.9;
    };
    // console.log(isConnected)
    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={isConnected === false}
        // onRequestClose={handleRetry}
        >
            <View
                className="flex-1 bg-[#25283D]/30 justify-center px-6 items-center p-4"
                style={{ backgroundColor: "rgba(37,35,50,0.3)" }}
            >
                <View className="bg-white rounded-2xl p-6 items-center">
                    <WifiOffIcon />

                    <Text style={{ fontSize: normalizeFont(16) }} className="font-jakarta-bold text-[#25283D] mt-4 text-center">
                        No Internet Connection
                    </Text>

                    <Text style={{ fontSize: normalizeFont(12) }} className="text-gray-600 font-jakarta text-center mt-2 mb-6">
                        Please check your internet connection and try again.
                    </Text>
                </View>
            </View>
        </Modal>
    )
}
export default NetworkModal