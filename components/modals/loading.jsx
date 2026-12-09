import { Image } from 'expo-image';
import { Dimensions, Modal, Pressable, TouchableWithoutFeedback, View } from 'react-native';
import { CircleSnail } from 'react-native-progress';

const LoadingModal = ({ loadingModalVisible }) => {
    const { width } = Dimensions.get('screen');
    return (
        <Modal transparent animationType="fade" visible={loadingModalVisible}>
            {/* Backdrop that closes the modal */}
            <Pressable
                style={{ backgroundColor: 'rgba(37,35,50,0.3)' }}
                className="flex-1 justify-center"
            >
                {/* Catch taps inside modal to prevent closing */}
                <TouchableWithoutFeedback>
                    <View style={{ height: 180, marginHorizontal: 16 }} className="bg-white flex justify-center items-center rounded-xl">
                        <View style={{ position: 'relative', backgroundColor: '#5E49FE', borderRadius: 999, padding: 10 }}>
                            <Image style={{
                                height: width * 0.125,
                                width: width * 0.125,
                            }} contentFit='contain' source={require('../../assets/images/cradle.png')} />
                        </View>
                        {/* <ActivityIndicator style={{ height: 10 }} className='absolute' color={'#5E49FE'} size={116} /> */}
                        <CircleSnail className='absolute' thickness={5} size={width * 0.245} color={'#5E49FE'} />
                    </View>
                </TouchableWithoutFeedback>
            </Pressable>
        </Modal>
    )
}

export default LoadingModal