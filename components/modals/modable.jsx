import { Modal, Pressable, Text, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';

const ModableModal = ({ visible, setModalVisible = undefined, onSubmit, title, description = '', btnOneTitle = '', btnTwoTitle = '' }) => {

    // const handleConfirm = async () => {
    //     if (confirmation) {
    //         confirmation();
    //     } else {
    //         if (btnOneTitle === 'OK') onClose();
    //         else {
    //             await nurseLogout();
    //             router.replace('/(others)/loggedout')
    //         }
    //     }
    // }
    // console.log(btnOneTitle)
    const normalizeFont = (size) => {
        const deviceBased = RFValue(size);
        return deviceBased * 0.9;
    };
    return (
        <Modal transparent animationType="fade" visible={visible} onRequestClose={() => setModalVisible(false)} statusBarTranslucent={true}  // Add this
            supportedOrientations={['portrait']}>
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
                    <View style={{ rowGap: 20, paddingVertical: 22, paddingHorizontal: 20 }} className="bg-white rounded-xl mx-6">
                        <Text style={{ fontSize: normalizeFont(14) }} className='text-center font-nunito-medium'>{title}</Text>
                        {description.length > 0 && (
                            <Text style={{ fontSize: normalizeFont(10) }} className='text-center font-nunito'>{description}</Text>
                        )}
                        <View className='flex-row justify-between gap-x-3'>
                            {btnTwoTitle && (
                                <TouchableOpacity onPress={() => setModalVisible(false)} className="bg-white border border-[#5F47FF] flex-1 rounded-md">
                                    <Text style={{ fontSize: normalizeFont(14) }} className="text-[#5F47FF] font-nunito py-3 text-center">{btnTwoTitle}</Text>
                                </TouchableOpacity>
                            )}
                            {btnOneTitle && (
                                <TouchableOpacity style={{ backgroundColor: btnOneTitle === 'Delete' ? '#DE1616' : '#5F47FF' }} onPress={onSubmit} className="flex-1 rounded-md">
                                    <Text style={{ fontSize: normalizeFont(14) }} className="text-white font-nunito py-3 text-center">{btnOneTitle}</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Pressable>
        </Modal>
    )
}

export default ModableModal