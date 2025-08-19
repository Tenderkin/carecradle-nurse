import { View } from 'react-native'

const LoadingModal = ({ loadingModalVisible, setLoadingModalVisible }) => {
    return (
        <Modal transparent animationType="fade" visible={loadingModalVisible}>
            {/* Backdrop that closes the modal */}
            <Pressable
                onPress={() => setLoadingModalVisible(false)}
                className="flex-1 bg-transparent justify-center"
            >
                {/* Catch taps inside modal to prevent closing */}
                <TouchableWithoutFeedback>
                    <View className="bg-white rounded-xl mx-4 p-8 gap-y-8">
                        
                    </View>
                </TouchableWithoutFeedback>
            </Pressable>
        </Modal>
    )
}

export default LoadingModal