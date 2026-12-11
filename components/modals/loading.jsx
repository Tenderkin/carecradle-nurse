import { ActivityIndicator, Modal, View } from 'react-native';
import { M } from '../ui';

// Simple loading: just a spinner in the middle, no logo, card or dimmed background.
// The modal still blocks taps while something is saving or loading.
const LoadingModal = ({ loadingModalVisible }) => (
    <Modal transparent animationType="fade" visible={!!loadingModalVisible} statusBarTranslucent>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }} accessibilityLabel="Loading">
            <ActivityIndicator size="large" color={M.primary} />
        </View>
    </Modal>
);

export default LoadingModal;
