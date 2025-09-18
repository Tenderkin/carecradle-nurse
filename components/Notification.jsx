import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Text, TouchableOpacity } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import { useAuth } from '../context/authcontext';

const Notification = () => {
    const {count}=useAuth()
    // console.log("count",count)
    const normalizeFont = (size) => {
        const deviceBased = RFValue(size);
        return deviceBased * 0.9;
    };
    return (
        <TouchableOpacity onPress={() => router.navigate('(others)/notifications')} className="relative">
            {/* Small Badge */}
            {count !== 0 && (
                <Text
                    className="absolute text-center font-nunito-bold bg-white rounded-full text-black"
                    style={{ paddingHorizontal: 3, paddingVertical: 0, zIndex: 10, top: 0, right: 0, fontSize: normalizeFont(8) }}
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