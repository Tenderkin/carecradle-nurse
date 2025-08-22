import AntDesign from '@expo/vector-icons/AntDesign';
import { Text, View } from 'react-native';
import SlotIcon from '../assets/SVGs/slot';
import TickIcon from '../assets/SVGs/tick';


const PreviousCard = () => {
    return (
        <View style={{ backgroundColor: '#ECFFF0', marginBottom: 20 }} className='gap-y-3 flex px-6 py-4 rounded-2xl'>
            <View className='flex-row justify-end items-center gap-x-2'>
                <TickIcon />
                <Text className='text-sm font-medium text-[#189849]'>Completed</Text>
            </View>
            <View className='gap-y-3'>
                <View className='flex-row items-center gap-x-3'>
                    <SlotIcon size={15} color='#4F4F4F' />
                    <Text className='text-sm text-[#4F4F4F]'>Date: 22-10-2023</Text>
                </View>
                <View className='flex-row items-center gap-x-3'>
                    <AntDesign name="clockcircle" size={15} color="#4F4F4F" />
                    <Text className='text-sm text-[#4F4F4F]'>Slot Time: 9:00AM - 1:00PM</Text>
                </View>
            </View>
            <View className='my-4 flex-row justify-between'>
                <View>
                    <Text className='text-[#252525] text-sm'>Check In</Text>
                    <Text className='text-xl font-semibold'>9:30 AM</Text>
                </View>
                <View>
                    <Text className='text-[#252525] text-sm'>Check Out</Text>
                    <Text className='text-xl font-semibold'>1:30 AM</Text>
                </View>
                <View>
                    <Text className='text-[#252525] text-sm'>Total Hours</Text>
                    <Text className='text-xl font-semibold'>4h 30min</Text>
                </View>
            </View>
        </View>
    )
}

export default PreviousCard