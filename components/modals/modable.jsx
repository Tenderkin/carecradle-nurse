import { Modal, Pressable, Text, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';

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
                        {description.length > 0 && (
                            <Text className='text-center font-nunito text-sm'>{description}</Text>
                        )}
                        <View className='flex-row justify-between gap-x-3'>
                            {btnTwoTitle && (
                                <TouchableOpacity onPress={() => setModalVisible(false)} className="bg-white border border-[#5F47FF] flex-1 rounded-md">
                                    <Text className="text-[#5F47FF] font-nunito text-lg py-3 text-center">{btnTwoTitle}</Text>
                                </TouchableOpacity>
                            )}
                            {btnOneTitle && (
                                <TouchableOpacity style={{ backgroundColor: btnOneTitle === 'Delete' ? '#DE1616' : '#5F47FF' }} onPress={onSubmit} className="flex-1 rounded-md">
                                    <Text className="text-white font-nunito text-lg py-3 text-center">{btnOneTitle}</Text>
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