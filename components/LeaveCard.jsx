import AntDesign from '@expo/vector-icons/AntDesign';
import dayjs from 'dayjs';
import { Text, View } from 'react-native';
import SlotIcon from '../assets/SVGs/slot';
import WrongIcon from '../assets/SVGs/wrong';

const LeaveCard = ({ data }) => {
    // console.log(data);
    return (
        <View style={{ backgroundColor: data.leaveType === 'Sick Leave' ? '#ECFFF0' : '#FFE5E9', marginBottom: 20, borderRadius: 16 }} className='gap-y-3 flex px-6 py-4'>
            {data.leaveType && (
                <View style={{ justifyContent: 'flex-end' }} className='flex-row items-center gap-x-2'>
                    <WrongIcon color={data.leaveType === 'Sick Leave' && '#189849'} />
                    <Text style={{ color: data.leaveType === 'Sick Leave' ? '#189849' : '#DE1616' }} className='text-sm font-nunito-medium'>{data.leaveType}</Text>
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
                    <Text className='text-xl font-nunito-semibold'>{data.checkIn}</Text>
                </View>
                <View>
                    <Text className='text-[#252525] font-nunito text-sm'>Check Out</Text>
                    <Text className='text-xl font-nunito-semibold'>{data.checkOut}</Text>
                </View>
                <View>
                    <Text className='text-[#252525] font-nunito text-sm'>Total Hours</Text>
                    <Text className='text-xl font-nunito-semibold'>{data.totalHours}</Text>
                </View>
            </View>
        </View>
    )
}

export default LeaveCard