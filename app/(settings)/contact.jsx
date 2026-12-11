import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Linking, View } from 'react-native';
import { BackHeader, Card, ListRow, M } from '../../components/ui';

const Contact = () => {
    const { phoneNumber, email } = useLocalSearchParams();

    return (
        <>
            <Stack.Screen options={{
                header: () => <BackHeader title="Help & Support" onBack={() => router.back()} />,
                contentStyle: { backgroundColor: M.surface },
            }} />
            <View style={{ flex: 1, backgroundColor: M.surface, paddingHorizontal: 16, paddingTop: 16 }}>
                <Card pad={0}>
                    <ListRow icon="phone" title="Customer Support Call" subtitle={`+91 ${phoneNumber}`}
                        onPress={() => Linking.openURL(`tel:${phoneNumber}`)} />
                    <ListRow icon="mail" title="Email ID" subtitle={email} last
                        onPress={() => Linking.openURL(`mailto:${email}`)} />
                </Card>
            </View>
        </>
    )
}

export default Contact
