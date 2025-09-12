import AntDesign from '@expo/vector-icons/AntDesign';
import dayjs from 'dayjs';
import { Text, View } from 'react-native';
import SlotIcon from '../assets/SVGs/slot';
import TickIcon from '../assets/SVGs/tick';
import WrongIcon from '../assets/SVGs/wrong';


const PreviousCard = ({ data }) => {
    return (
        <View style={{ backgroundColor: data.isCheckInCompleted && data.isCheckoutCompleted ? '#ECFFF0' : '#FFE5E9', marginBottom: 20, borderRadius: 16 }} className='gap-y-5 flex px-6 py-4'>
            {data.isCheckInCompleted && data.isCheckoutCompleted ? (
                <View style={{ justifyContent: 'flex-end' }} className='flex-row items-center gap-x-2'>
                    <TickIcon />
                    <Text style={{ color: '#189849' }} className='text-sm font-nunito-medium'>Completed</Text>
                </View>
            ) : (
                <View style={{ justifyContent: 'flex-end' }} className='flex-row items-center gap-x-2'>
                    <WrongIcon />
                    <Text style={{ color: '#DE1616' }} className='text-sm font-nunito-medium'>Missed</Text>
                </View>
            )}
            <View className='gap-y-3'>
                <View className='flex-row items-center gap-x-3'>
                    <SlotIcon size={15} color='#4F4F4F' />
                    <Text className='text-sm font-nunito text-[#4F4F4F]'>Date: {dayjs(data.date).format('DD-MM-YYYY')}</Text>
                </View>
                <View className='flex-row items-center gap-x-3'>
                    <AntDesign name="clockcircle" size={15} color="#4F4F4F" />
                    <Text className='text-sm font-nunito text-[#4F4F4F]'>Slot Time: {data.timeSlot}</Text>
                </View>
            </View>
            <View className='my-4 flex-row justify-between'>
                <View>
                    <Text className='text-[#252525] font-nunito text-sm'>Check In</Text>
                    <Text className='text-xl font-nunito-semibold'>{data.checkInTime}</Text>
                </View>
                <View>
                    <Text className='text-[#252525] text-sm'>Check Out</Text>
                    <Text className='text-xl font-nunito-semibold'>{data.checkOutTime}</Text>
                </View>
                <View>
                    <Text className='text-[#252525] text-sm'>Total Hours</Text>
                    <Text className='text-xl font-nunito-semibold'>{data.timeServed}</Text>
                </View>
            </View>
        </View>
    )
}

export default PreviousCard