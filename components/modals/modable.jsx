import { router } from 'expo-router';
import { Modal, Pressable, Text, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { useAuth } from '../../context/authcontext';

const ModableModal = ({ visible, onClose, confirmation, title, description = '', btnOneTitle = '', btnTwoTitle = '' }) => {
    const { nurseLogout } = useAuth();
    const handleConfirm = async () => {
        if (confirmation) {
            confirmation();
        } else {
            if (btnOneTitle === 'OK') onClose();
            else {
                await nurseLogout();
                router.replace('/(others)/loggedout')
            }
        }
    }
    // console.log(btnOneTitle)
    return (
        <Modal transparent animationType="fade" visible={visible} onRequestClose={onClose}>
            {/* Backdrop that closes the modal */}
            <Pressable
                onPress={onClose}
                className="flex-1 justify-center "
                style={{
                    backgroundColor: "rgba(0,0,0,0.4)"
                }}

            >
                {/* Catch taps inside modal to prevent closing */}
                <TouchableWithoutFeedback>
                    <View style={{ rowGap: 22, paddingVertical: 22, paddingHorizontal: 20 }} className="bg-white rounded-xl mx-6">
                        <Text className='text-center text-lg font-medium'>{title}</Text>
                        {description.length > 0 && (
                            <Text className='text-center text-sm'>{description}</Text>
                        )}
                        <View className='flex-row justify-between gap-x-3'>
                            {btnTwoTitle && (
                                <TouchableOpacity onPress={() => onClose()} className="bg-white border border-[#5F47FF] flex-1 rounded-md">
                                    <Text className="text-[#5F47FF] text-lg py-3 text-center">{btnTwoTitle}</Text>
                                </TouchableOpacity>
                            )}
                            {btnOneTitle && (
                                <TouchableOpacity onPress={handleConfirm} className="bg-[#5F47FF] flex-1 rounded-md">
                                    <Text className="text-white text-lg py-3 text-center">{btnOneTitle}</Text>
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