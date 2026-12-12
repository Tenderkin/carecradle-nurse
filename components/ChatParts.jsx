// Shared by Messages and a chat: when a message was sent, and the family's initials in a circle.
import dayjs from 'dayjs';
import { Text, View } from 'react-native';
import { M, T } from './ui';

export const when = (ms) => {
    const d = dayjs(ms);
    if (d.isSame(dayjs(), 'day')) return d.format('h:mm A');
    if (d.isSame(dayjs().subtract(1, 'day'), 'day')) return 'Yesterday';
    return d.format('D MMM');
};
const initials = (name) => (name ?? '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';

export function Avatar({ name, size = 48 }) {
    return (
        <View style={{ height: size, width: size, borderRadius: size / 2, backgroundColor: M.primaryContainer, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={[size > 40 ? T.titleMedium : T.labelLarge, { color: M.onPrimaryContainer }]}>{initials(name)}</Text>
        </View>
    );
}
