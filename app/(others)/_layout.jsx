import { Stack } from 'expo-router'

const _layout = () => {
    return (
        <Stack>
            <Stack.Screen name='loggedout' options={{ headerShown: false }} />
            <Stack.Screen name='notifications' options={{ headerShown: false }} />
        </Stack>
    )
}

export default _layout