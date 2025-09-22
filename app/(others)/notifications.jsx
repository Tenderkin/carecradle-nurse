import Feather from '@expo/vector-icons/Feather';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import dayjs from 'dayjs';
import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Dimensions, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import img from "../../assets/images/no_schedule.png";
import SlotIcon from '../../assets/SVGs/slot';
import { useAuth } from '../../context/authcontext';
import { AxiosServices } from '../../services/api';

const Notifications = () => {
    const insets = useSafeAreaInsets();
    const { notifcationData, getNotifications } = useAuth();
    // const [notifcationData, setNotificationData] = useState([])
    const { width } = Dimensions.get('screen');
    useFocusEffect(useCallback(() => {
        getNotifications();
    }, []));

    const normalizeFont = (size) => {
        const deviceBased = RFValue(size);
        return deviceBased * 0.9;
    };

    const handleRoute = async (type, id) => {
        try {
            console.log(id);

            const res = await AxiosServices.request(`/nurse/notifications/${id}`, 'PUT');
            if (res?.status === 200) {
                await getNotifications()
                if (type === "nurseAssignment") router.navigate('/slots');
                if (type === "pause") router.navigate('(tabs)');
                else router.navigate('/attendance');
            }
        } catch (err) {
            Toast.show({ type: 'error', text2: err?.response?.data?.message || 'Something went wrong' });
        }
    }


    // console.log("notifcationData", notifcationData)


    return (
        <View className='mx-6 flex-1' style={{ paddingTop: Platform.OS === 'android' ? insets.top + 30 : insets.top }}>
            <View className="flex-row items-center mb-3 justify-between">
                <View className="flex-row items-center">
                    <TouchableOpacity onPress={() => router.back()} className="bg-[#ECEEFF] mr-6 rounded-full p-2">
                        <Feather name="chevron-left" size={24} color="black" />
                    </TouchableOpacity>
                    <Text style={{ fontSize: normalizeFont(16) }} className='text-[#252525] font-nunito-medium'>Notifications</Text>
                </View>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ rowGap: 16, paddingBottom: 50, flex: notifcationData?.length === 0 && 1 }}>
                {notifcationData?.length > 0 ? notifcationData?.map((item, idx) => (
                    <TouchableOpacity onPress={() => handleRoute(item?.type, item?.id)} key={idx} className='bg-white flex-row items-start gap-x-3 rounded-xl p-3'>
                        <View className='items-center bg-[#5F47FF] rounded-full p-3'>
                            {item?.type === 'nurseAssignment' ? (
                                <SlotIcon color='#FFFFFF' />
                            ) : (
                                <FontAwesome5 name="user-alt" size={8} color="#FFFFFF" />
                            )}
                        </View>
                        <View className='flex justify-between flex-1'>
                            <Text style={{ fontSize: normalizeFont(12) }} className='text-[#252525] font-nunito-semibold'>{item?.title}</Text>
                            <Text style={{ fontSize: normalizeFont(10) }} className='text-[#252525] font-nunito-medium mb-2'>{item?.body}</Text>
                            <View className='flex-row gap-x-2'>
                                <Text style={{ fontSize: normalizeFont(10) }} className='text-[#252525] font-nunito'>
                                    {dayjs().diff(dayjs(item?.createdAt), 'minute') < 5
                                        ? 'Just now'
                                        : dayjs(item?.createdAt).format('h:mm a')}
                                </Text>
                                {!item?.read && (
                                    <View className='h-2 w-2 p-1 bg-[#DE1616] rounded-full' />
                                )}
                            </View>
                        </View>
                    </TouchableOpacity>
                )) : (
                    <View className="flex-1 justify-center items-center">
                        <Image source={img} style={{ width: width * 0.5, height: width * 0.5 }} />
                        <Text style={{ fontSize: normalizeFont(14) }} className='text-[#252525] text-center font-nunito-medium my-5'>You don't have any Notifications at the moment, We'll notify you when something new arrives.</Text>
                    </View>
                )}
            </ScrollView>
        </View>
    )
}

export default Notifications