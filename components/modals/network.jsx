import { Modal, Text, View } from 'react-native';
import { useNetwork } from '../../context/networkcontext';
import { cardStyle, IconTile, M, RADIUS, T } from '../ui';

const NetworkModal = () => {
    const { isConnected } = useNetwork();
    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={isConnected === false}
        >
            <View style={{ flex: 1, backgroundColor: 'rgba(14,58,102,0.24)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 }}>
                <View style={[cardStyle, { borderRadius: RADIUS.card * 1.75, backgroundColor: M.surfaceHigh, padding: 24, width: '100%', maxWidth: 420, alignItems: 'center', rowGap: 16 }]}>
                    <IconTile name="offline" tone="error" size={56} />
                    <Text style={[T.headlineSmall, { textAlign: 'center' }]} accessibilityRole="header">
                        No Internet Connection
                    </Text>
                    <Text style={[T.bodyMedium, { textAlign: 'center' }]}>
                        Please check your internet connection and try again.
                    </Text>
                </View>
            </View>
        </Modal>
    )
}
export default NetworkModal
