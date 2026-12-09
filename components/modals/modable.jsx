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
        <Modal transparent animationType="fade" visible={visible} onRequestClose={() => setModalVisible(false)}>
            {/* Backdrop that closes the modal */}
            <Pressable
                onPress={() => setModalVisible(false)}
                className="flex-1 justify-center "
                style={{
                    backgroundColor: "rgba(37,35,50,0.3)"
                }}

            >
                {/* Catch taps inside modal to prevent closing */}
                <TouchableWithoutFeedback>
                    <View style={{ rowGap: 20, paddingVertical: 22, paddingHorizontal: 20 }} className="bg-white rounded-xl mx-6">
                        <Text style={{ fontSize: normalizeFont(14) }} className='text-center font-jakarta-medium'>{title}</Text>
                        {description.length > 0 && (
                            <Text style={{ fontSize: normalizeFont(10) }} className='text-center font-jakarta'>{description}</Text>
                        )}
                        <View className='flex-row justify-between gap-x-3'>
                            {btnTwoTitle && (
                                <TouchableOpacity onPress={() => setModalVisible(false)} className="bg-white border border-[#5E49FE] flex-1 rounded-xl">
                                    <Text style={{ fontSize: normalizeFont(14) }} className="text-[#5E49FE] font-jakarta py-3 text-center">{btnTwoTitle}</Text>
                                </TouchableOpacity>
                            )}
                            {btnOneTitle && (
                                <TouchableOpacity style={{ backgroundColor: btnOneTitle === 'Delete' ? '#C34C58' : '#5E49FE' }} onPress={onSubmit} className="flex-1 rounded-xl">
                                    <Text style={{ fontSize: normalizeFont(14), color: btnOneTitle === 'Delete' ? '#FFFFFF' : '#FFFFFF' }} className="font-jakarta py-3 text-center">{btnOneTitle}</Text>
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