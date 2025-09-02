import { Stack } from 'expo-router'

const _layout = () => {
    return (
        <Stack>
            <Stack.Screen name='myprofile' />
            <Stack.Screen name='contact' />
            <Stack.Screen name='mydocuments' />
            <Stack.Screen name='otherinfo' />
        </Stack>
    )
}

export default _layout