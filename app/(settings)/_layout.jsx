import { Stack } from 'expo-router'

const _layout = () => {
    return (
        <Stack>
            <Stack.Screen name='myprofile' />
            <Stack.Screen name='contact' />
        </Stack>
    )
}

export default _layout