import { Stack } from 'expo-router'

const _layout = () => {
    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name='screenone' />
            <Stack.Screen name='screentwo' />
            <Stack.Screen name='screenthree' />
        </Stack>
    )
}

export default _layout