// Home: whether the family can see her on the way (live tracking, services/livelocation.js). Shown only while a visit
// is being tracked, or when location is turned off and a visit needs it.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { allowLocation, onTrackingStatus, trackingStatus } from '../services/livelocation';
import { Icon } from './Icon';
import { Button, Card, M, T } from './ui';

const LOOK = {
    sharing: ['success', 'navigate', 'Sharing your location', 'The family can see you on the way. It stops when you reach their home.'],
    open: ['primary', 'navigate', 'Sharing your location', 'Keep this app open on the way, so the family can see you coming.'],
    denied: ['error', 'warning-circle', 'Location is off', 'Turn on location so the family can see you on the way to their home.'],
};

export default function LocationShare() {
    const [state, setState] = useState(trackingStatus());
    useEffect(() => onTrackingStatus(setState), []);
    const look = LOOK[state];
    if (!look) return null;
    const [tone, icon, title, text] = look;
    const fg = tone === 'success' ? M.onSuccessContainer : tone === 'error' ? M.onErrorContainer : M.onPrimaryContainer;
    return (
        <Card tone={tone} pad={16} gap={12}>
            <View style={{ flexDirection: 'row', columnGap: 12 }} accessibilityLiveRegion="polite">
                <Icon name={icon} size={24} color={fg} filled />
                <View style={{ flex: 1, rowGap: 2 }}>
                    <Text style={[T.titleMedium, { color: fg }]}>{title}</Text>
                    <Text style={[T.bodyMedium, { color: fg }]}>{text}</Text>
                </View>
            </View>
            {state === 'denied' && <Button small kind="primary" icon="navigate" title="Turn on location" onPress={allowLocation} style={{ alignSelf: 'flex-start' }} />}
        </Card>
    );
}
