import { Stack } from 'expo-router'

const _layout = () => {
    return (
        <Stack>
            <Stack.Screen name='myprofile' />
            <Stack.Screen name='contact' />
            <Stack.Screen name='mydocuments' />
        </Stack>
    )
}

export default _layout