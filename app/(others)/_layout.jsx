import { Stack } from 'expo-router'

const _layout = () => {
    return (
        <Stack>
            <Stack.Screen name='loggedout' options={{ headerShown: false }} />
            <Stack.Screen name='notifications' options={{ headerShown: false }} />
            <Stack.Screen name='reason' />
            <Stack.Screen name='success' options={{ headerShown: false }} />
            <Stack.Screen name='countdown' options={{ headerShown: false }} />
            <Stack.Screen name='leaverequest' />
            <Stack.Screen name='tracking' options={{ headerShown: false }} />
                        <Stack.Screen name='sickorcasualrequest' />
        </Stack>
    )
}

export default _layout