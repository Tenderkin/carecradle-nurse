import { Dimensions, Image, Modal, Pressable, TouchableWithoutFeedback, View } from 'react-native';
import { CircleSnail } from 'react-native-progress';

const LoadingModal = ({ loadingModalVisible }) => {
    const { width } = Dimensions.get('window');
    return (
        <Modal transparent animationType="fade" visible={loadingModalVisible}>
            {/* Backdrop that closes the modal */}
            <Pressable
                style={{ backgroundColor: 'rgba(0,0,0,0.4)' }}
                className="flex-1 justify-center"
            >
                {/* Catch taps inside modal to prevent closing */}
                <TouchableWithoutFeedback>
                    <View style={{ height: 180, marginHorizontal: 16 }} className="bg-white flex justify-center items-center rounded-xl">
                        <View style={{ position: 'relative', backgroundColor: '#6388FF', padding: 10, borderRadius: 999 }}>
                            <Image style={{
                                height: width * 0.1,
                                width: width * 0.1,
                                resizeMode: 'contain',
                            }} source={require('../../assets/images/cradle.png')} />
                        </View>
                        {/* <ActivityIndicator style={{ height: 10 }} className='absolute' color={'#5F47FF'} size={116} /> */}
                        <CircleSnail className='absolute' thickness={5} size={width * 0.22} color={'#5F47FF'} />
                    </View>
                </TouchableWithoutFeedback>
            </Pressable>
        </Modal>
    )
}

export default LoadingModal