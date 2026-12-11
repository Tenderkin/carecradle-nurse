// The notifications icon button in every top bar (48 x 48), with the unread count as a small badge.
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useAuth } from '../context/authcontext';
import { Icon } from './Icon';

const Notification = () => {
    const { count } = useAuth();
    return (
        <View style={{ width: 48, height: 48, borderRadius: 24, overflow: 'hidden' }}>
            <Pressable onPress={() => router.navigate('(others)/notifications')} android_ripple={{ color: 'rgba(0,0,0,0.08)' }}
                accessibilityRole="button" accessibilityLabel={count > 0 ? `Notifications, ${count} new` : 'Notifications'}
                style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="bell" size={24} color="#3F4948" />
                {count > 0 && (
                    <View style={{ position: 'absolute', top: 8, right: 7, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: '#BA1A1A', alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ color: '#FFFFFF', fontSize: 10, fontFamily: 'jakartaBold' }}>{count > 99 ? '99+' : count}</Text>
                    </View>
                )}
            </Pressable>
        </View>
    );
};

export default Notification;
