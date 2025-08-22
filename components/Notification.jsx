import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Text, TouchableOpacity } from 'react-native';

const Notification = () => {
    return (
        <TouchableOpacity onPress={() => router.navigate('(others)/notifications')} className="relative">
            {/* Small Badge */}
            <Text
                className="absolute text-center bg-white rounded-full text-xs font-bold text-black"
                style={{ paddingHorizontal: 3, paddingVertical: 0, zIndex: 10, top: 0, right: 0 }}
            >
                3
            </Text>

            {/* Icon */}
            <Ionicons name="notifications" size={27} color="black" />
        </TouchableOpacity>

    )
}

export default Notification