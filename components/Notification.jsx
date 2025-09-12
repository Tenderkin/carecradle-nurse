import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Text, TouchableOpacity } from 'react-native';

const Notification = ({ count }) => {
    return (
        <TouchableOpacity onPress={() => router.navigate('(others)/notifications')} className="relative">
            {/* Small Badge */}
            {count !== 0 && (
                <Text
                    className="absolute text-center font-nunito-bold bg-white rounded-full text-xs text-black"
                    style={{ paddingHorizontal: 3, paddingVertical: 0, zIndex: 10, top: 0, right: 0 }}
                >
                    {count}
                </Text>
            )}

            {/* Icon */}
            <Ionicons name="notifications" size={27} color="black" />
        </TouchableOpacity>

    )
}

export default Notification