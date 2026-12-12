// The Messages button in Home's top bar (48 x 48), with the number of unread family messages as a small badge.
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Icon } from './Icon';
import { M } from './ui';

export default function ChatButton({ unread = 0 }) {
    return (
        <View style={{ width: 48, height: 48, borderRadius: 24, overflow: 'hidden' }}>
            <Pressable onPress={() => router.navigate('/chats')} android_ripple={{ color: 'rgba(0,0,0,0.08)' }}
                accessibilityRole="button" accessibilityLabel={unread > 0 ? `Messages, ${unread} unread` : 'Messages'}
                style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="chat" size={24} color={M.onSurfaceVariant} />
                {unread > 0 && (
                    <View style={{ position: 'absolute', top: 8, right: 6, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: M.error, alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ color: '#FFFFFF', fontSize: 10, fontFamily: 'jakartaBold' }}>{unread > 99 ? '99+' : unread}</Text>
                    </View>
                )}
            </Pressable>
        </View>
    );
}
