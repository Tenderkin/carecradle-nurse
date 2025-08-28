import AntDesign from '@expo/vector-icons/AntDesign';

import { useEffect, useState } from 'react';
import { Dimensions, Image, ImageBackground, Text, View } from "react-native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LoadingModal from '../../components/modals/loading';
import Notification from '../../components/Notification';
import { AxiosServices } from '../../services/api';


export default function Home() {
  const { width } = Dimensions.get('screen');
  const insets = useSafeAreaInsets();
  const [profileData, setProfileData] = useState({});
  const [rating, setRating] = useState(0);
  const [summeryData, setSummeryData] = useState({});
  const [dataLoading, setDataLoading] = useState(false);

  useEffect(() => {
    const profileFetch = async () => {
      try {
        setDataLoading(true);
        const res1 = await AxiosServices.request('/nurse/get-nurse', 'GET');
        // const res2 = await AxiosServices.request('/nurse/get-nurse-reviews', 'GET');
        const res3 = await AxiosServices.request('/nurse/summery-card', 'GET');
        if (res1?.status === 200) setProfileData(res1?.data?.profile);
        // if (res2?.status === 200) setRating(res2?.data?.averageRating);
        if (res3?.status === 200) setSummeryData(res3?.data);
      } catch (err) {
        console.log(err);
      } finally {
        setDataLoading(false);
      }
    };
    profileFetch();
  }, [])

  // console.log(profileData)
  return (
    <View className='flex-1 relative'>
      <ImageBackground
        className="absolute inset-0 bottom-[75vw]"
        imageStyle={{ resizeMode: "contain" }}
        source={require('../../assets/images/bgImage.png')}
      >
        <View className="mx-6 gap-y-6" style={{ paddingTop: insets.top + 30 }}>
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-x-3">
              <Image style={{ resizeMode: 'contain', height: width * 0.1, width: width * 0.1 }} className="h-12 w-12 border rounded-full" source={{ uri: `${process.env.EXPO_PUBLIC_URL}${profileData.image}` }} />
              {/* <View className="h-12 w-12 bg-[#DDE0FF] rounded-full" /> */}
              < View className="flex-row gap-x-1 items-center h-8 px-3 bg-[#DDE0FF] rounded-full">
                <AntDesign name="star" size={12} color="black" />
                <Text className="text-sm mt-[2px]">{rating}</Text>
              </View>
            </View>
            <Notification />
          </View>
          <View className="gap-y-1">
            <Text className="text-[#5F47FF] text-2xl font-bold">Welcome, {profileData.fullName}!</Text>
            <Text className="text-[#252525] w-[90%]">Thank you for being a part of our caregiving family.</Text>
          </View>
          <View className="flex-row h-44 bg-[#ECEEFF] rounded-xl py-3 px-6 justify-between shadow-black/100 shadow-2xl">
            <View className='justify-between'>
              <Text className='text-[#252525] font-medium text-lg'>Summery Card</Text>
              <View>
                <Text className='text-[#252525] text-lg'>Today Slot</Text>
                <Text className='text-3xl font-semibold'>{summeryData?.todaySlotCount < 9 ? `0${summeryData.todaySlotCount}` : summeryData.todaySlotCount}</Text>
              </View>
            </View>
            <View style={{ width: width * 0.3 }} className="bg-[#5E36F5] rounded-lg justify-between py-2 px-4">
              <Text className='text-white'>Attendance hours in this week.</Text>
              <Text className='text-white text-lg font-medium'>{summeryData?.attendanceHoursThisWeek}</Text>
            </View>
          </View>
          <View className="bg-white rounded-lg py-7 px-5">
            <Text className="text-[#252525] text-start font-medium">Your Schedule</Text>
            <View className='w-full items-center mt-8 gap-y-2'>
              <Image style={{ resizeMode: 'contain', height: width * 0.3, width: width * 0.3 }} source={require('../../assets/images/no_schedule.png')} />
              <Text className='font-light'>No Schedules for Now</Text>
            </View>
          </View>
        </View>
      </ImageBackground >
      <LoadingModal loadingModalVisible={dataLoading} />
    </View >
  );
}
