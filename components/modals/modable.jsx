// Material 3 dialog: title, optional supporting text, a cancel and a confirm button. Tapping outside closes it.
import { Modal, Pressable, Text, View } from 'react-native';
import { Button, M, T } from '../ui';

const DANGER = ['Delete', 'Log out', 'Logout', 'Call now'];

const ModableModal = ({ visible, setModalVisible = undefined, onSubmit, title, description = '', btnOneTitle = '', btnTwoTitle = '' }) => {
    const close = () => setModalVisible?.(false);
    return (
        <Modal transparent animationType="fade" visible={visible} onRequestClose={close} statusBarTranslucent>
            <Pressable onPress={close} style={{ flex: 1, justifyContent: 'center', backgroundColor: 'rgba(14,58,102,0.24)', paddingHorizontal: 24 }}
                accessibilityLabel="Close" accessibilityRole="button">
                {/* Taps inside the dialog do not close it */}
                <Pressable onPress={() => {}} accessible={false}
                    style={{ backgroundColor: M.surfaceHigh, borderRadius: 28, padding: 24, rowGap: 16, width: '100%', maxWidth: 420, alignSelf: 'center' }}>
                    <Text style={T.headlineSmall} accessibilityRole="header">{title}</Text>
                    {description.length > 0 && <Text style={[T.bodyMedium, { fontSize: 15, lineHeight: 22 }]}>{description}</Text>}
                    <View style={{ flexDirection: 'row', columnGap: 12, marginTop: 8 }}>
                        {!!btnTwoTitle && <Button title={btnTwoTitle} kind="outline" onPress={close} style={{ flex: 1 }} />}
                        {!!btnOneTitle && (
                            <Button title={btnOneTitle} kind={DANGER.includes(btnOneTitle) ? 'dangerFilled' : 'primary'} onPress={onSubmit} style={{ flex: 1 }} />
                        )}
                    </View>
                </Pressable>
            </Pressable>
        </Modal>
    );
};

export default ModableModal;
