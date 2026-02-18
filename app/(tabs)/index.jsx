import { Entypo } from '@expo/vector-icons';
import AntDesign from '@expo/vector-icons/AntDesign';
import Feather from '@expo/vector-icons/Feather';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import dayjs from 'dayjs';
import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Dimensions, Platform, RefreshControl, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { RFValue } from 'react-native-responsive-fontsize';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import CausalNurse from '../../assets/SVGs/causaleave';
import SickLeave from '../../assets/SVGs/SickLeave';
import SlotIcon from '../../assets/SVGs/slot';
import LoadingModal from '../../components/modals/loading';
import ModableModal from '../../components/modals/modable';
import Notification from '../../components/Notification';
import SlotCard from '../../components/SlotCard';
import { AxiosServices } from '../../services/api';
import TimeIcon from './../../assets/SVGs/time';

export default function Home() {
  const { width, height } = Dimensions.get('screen');
  const insets = useSafeAreaInsets();
  const [profileData, setProfileData] = useState({});
  const [rating, setRating] = useState(0);
  const [summeryData, setSummeryData] = useState({});
  const [dataLoading, setDataLoading] = useState(false);
  const [todaySlots, setTodaySlots] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [visible, setModalVisible] = useState(false);
  const [upcomingData, setUpcomingData] = useState({});
  const [isAssigned, setIsAssigned] = useState(false)

  const normalizeFont = (size) => {
    const deviceBased = RFValue(size);
    return deviceBased * 0.9;
  };

  useFocusEffect(useCallback(() => {
    profileFetch();
  }, []));

  const profileFetch = async () => {
    try {
      setDataLoading(true);
      setRefreshing(false);
      const res1 = await AxiosServices.request('/nurse/get-nurse', 'GET');
      const res2 = await AxiosServices.request('/nurse/get-nurse-reviews', 'GET');
      const res3 = await AxiosServices.request('/nurse/summery-card', 'GET');
      const res4 = await AxiosServices.request('/nurse/get-today-slots', 'GET');
      const res5 = await AxiosServices.request('/nurse/get-upcomming-slots', 'GET');
      console.log("res5", res1)
      if (res1?.status === 200) {
        if (res1?.data?.
          status === "Assigned"
        ) {
          setIsAssigned(true)
        }
        else {
          setIsAssigned(false)
        }
      }
      if (res1?.status === 200) setProfileData(res1?.data?.profile);
      if (res2?.status === 200) setRating(res2?.data?.averageRating);
      if (res3?.status === 200) setSummeryData(res3?.data);
      if (res4?.status === 200) setTodaySlots(res4?.data?.todaySlots);
      if (res5?.status === 200) {
        const response = res5?.data?.upcomingSlots;

        const fromDate = dayjs().clone().subtract(1, "day");
        const toDate = dayjs().clone().add(7, "day");

        const filteredData = response?.length > 0 && response.filter((item) =>
          dayjs(item.date).isAfter(fromDate) && dayjs(item.date).isBefore(toDate)
        ).sort((a, b) => dayjs(a.date).valueOf() - dayjs(b.date).valueOf()).at(0);

        if (filteredData && Object.keys(filteredData).length > 0) setUpcomingData(filteredData);
      }
    } catch (err) {
      Toast.show({ type: 'error', text1: err?.response?.data?.message || "Network Error" })
      console.log(err);
    } finally {
      setDataLoading(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    profileFetch();
  }, []);

  const handleSickLeaveSubmit = async (item) => {
    try {
      const formdata = new FormData();
      // console.log(item)
      formdata.append('subscriptionId', item.subscriptionId);
      formdata.append('dateId', item.dateId);
      const res = await AxiosServices.request('/nurse/apply-sick-leave', 'POST', formdata);
      if (res?.status === 200) {
        setModalVisible(true);
        profileFetch();
        console.log(res?.data);
      }
    } catch (err) {
      Toast.show({ type: 'error', text1: err?.response?.data?.message || "Network Error" });
      console.log(err);
    }
  }

  return (
    <View className="flex-1">
      <ScrollView
        className="relative"
        contentContainerStyle={{ paddingBottom: 50 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={'#5F47FF'} colors={['#5F47FF']} />}
      >
        <Image
          style={{ height: width, width: width, position: 'absolute', top: 0 }}
          imageStyle={{ resizeMode: "contain" }}
          source={require('../../assets/images/bgImage.png')}
        />
        <View className="mx-6 gap-y-6" style={{ paddingTop: Platform.OS === 'android' ? insets.top + 30 : insets.top }}>
          {/* Header */}
          <View className="flex-row items-center justify-between">
            <View>
              {!profileData?.image ? (
                <Image
                  contentFit="contain"
                  style={{ height: width * 0.12, width: width * 0.12, borderRadius: 999, position: 'relative' }}
                  source={require('../../assets/images/cradle.png')}
                />
              ) : (
                <Image
                  contentFit="contain"
                  style={{ height: width * 0.12, width: width * 0.12, borderRadius: 999, position: 'relative' }}
                  source={{ uri: `${process.env.EXPO_PUBLIC_URL}${profileData.image}` }}
                />
              )}
              {rating !== 0 && (
                <View
                  style={{ position: "absolute", bottom: 0, right: -20, zIndex: 50 }}
                  className="flex-row gap-x-1 items-center px-2 py-[2px] bg-[#DDE0FF] rounded-full"
                >
                  <AntDesign name="star" size={8} color="black" />
                  <Text style={{ fontSize: normalizeFont(8) }} className="font-nunito">
                    {Number.isInteger(rating)
                      ? rating
                      : Math.floor(rating * 10) / 10}
                  </Text>
                </View>
              )}

            </View>
            <Notification />
          </View>

          {/* Welcome */}
          <View className="gap-y-1">
            <Text style={{ fontSize: normalizeFont(18) }} className="text-[#5F47FF] flex-1 font-nunito-bold">
              Welcome, {profileData.fullName} !
            </Text>
            <Text style={{ fontSize: normalizeFont(14) }} className="text-[#252525] flex-1 font-nunito">
              Thank you for being a part of our caregiving family.
            </Text>
          </View>

          {/* Summary Card */}
          <View style={{ height: height * 0.175 }} className="flex-row bg-[#ECEEFF] rounded-xl py-3 px-6 justify-between shadow-black/100 shadow-2xl">
            <View className="justify-between">
              <Text style={{ fontSize: normalizeFont(14) }} className="text-[#252525] font-nunito-medium">Summery Card</Text>
              <View>
                <Text style={{ fontSize: normalizeFont(14) }} className="text-[#252525] font-nunito">Today Slot</Text>
                <Text style={{ fontSize: normalizeFont(28) }} className="font-nunito-semibold">
                  {summeryData?.todaySlotCount < 9
                    ? `0${summeryData.todaySlotCount}`
                    : summeryData.todaySlotCount}
                </Text>
              </View>
            </View>
            <View
              style={{ width: width * 0.3 }}
              className="bg-[#5E36F5] rounded-lg justify-between py-2 px-4"
            >
              <Text style={{ fontSize: normalizeFont(12) }} className="text-white flex-1 font-nunito">Attendance hours in this week.</Text>
              <Text style={{ fontSize: normalizeFont(14) }} className="text-white font-nunito-medium">
                {summeryData?.attendanceHoursThisWeek}
              </Text>
            </View>
          </View>

          {
            !isAssigned &&
            <>
              <LeaveCard forWhat={"casual"} onPress={() => router.navigate({
                pathname: "/sickorcasualrequest",
                params: { requestFor: "Casual Leave Request" }
              })} />
              <LeaveCard onPress={() => router.navigate({
                pathname: "/sickorcasualrequest",
                params: { requestFor: "Sick Leave Request" }
              })} />
            </>
          }


          {Object.keys(upcomingData).length > 0 && (
            <View className='bg-white flex-row items-start gap-x-3 rounded-xl px-4 py-5'>
              <View className='items-center bg-[#ECEEFF] rounded-lg p-2'>
                <SlotIcon size={20} color='#5F47FF' />
              </View>
              <View className='flex justify-between flex-1'>
                <Text style={{ fontSize: normalizeFont(14) }} className='text-[#252525] font-nunito-semibold mb-1'>Tomorrow Scheduled</Text>
                <Text style={{ fontSize: normalizeFont(12) }} className='text-[#4F4F4F] font-nunito-medium'>Here are the visits and consultations you have planned.</Text>
                <View className='mt-3 flex-row'>
                  <View className='flex-row gap-x-3 flex-1 items-center'>
                    <FontAwesome5 name="user-alt" size={14} color="#252525" />
                    <Text style={{ fontSize: normalizeFont(10) }} className='text[#4F4F4F] font-nunito'>{upcomingData?.userName}</Text>
                  </View>
                  <View className='flex-row gap-x-3 flex-1 items-center'>
                    <TimeIcon size={14} color='#252525' />

                    <Text style={{ fontSize: normalizeFont(10) }} className='text[#4F4F4F] font-nunito'>{upcomingData?.timeSlot}</Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* Schedule */}
          <View className="bg-white rounded-lg py-7 px-5">
            <View className="flex-row justify-between items-center">
              <Text style={{ fontSize: normalizeFont(14) }} className="text-[#252525] font-nunito-medium">Today Schedule</Text>
              {todaySlots?.length > 0 && (
                <TouchableOpacity onPress={() => router.navigate('/slots')}>
                  <Feather name="chevron-right" size={20} color="black" />
                </TouchableOpacity>
              )}
            </View>

            {todaySlots?.length > 0 ? (
              <View className="w-full items-center mt-5 gap-y-2">
                {todaySlots?.map((slot, idx) => (
                  <SlotCard key={idx} item={slot} onSubmit={handleSickLeaveSubmit} />
                ))}
              </View>
            ) : (
              <View className="w-full items-center mt-8 gap-y-2">
                <Image
                  contentFit="contain"
                  style={{ height: width * 0.3, width: width * 0.3 }}
                  source={require('../../assets/images/no_schedule.png')}
                />
                <Text style={{ fontSize: normalizeFont(12) }} className="font-nunito">No Schedules for Now</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
      <ModableModal visible={visible} onSubmit={() => setModalVisible(false)} title={'Your Sick Leave Request Is Submitted.'} description="Thank you. We'll update you once your request is processed. Wishing you a quick recovery." btnOneTitle='OK' />
      <LoadingModal loadingModalVisible={dataLoading} />
    </View>
  );
}


const LeaveCard = ({ forWhat, onPress }) => {
  return (
    <TouchableOpacity onPress={onPress} className="bg-[#ECEEFF] rounded-lg shadow-lg p-2 flex flex-row justify-between items-center">
      <View className="flex flex-row items-center gap-x-2">
        {forWhat === "casual" ? <CausalNurse /> : <SickLeave />}

        <Text className="font-nunito">
          {forWhat === "casual" ? "Casual Leave Request" : "Sick Leave Request"}
        </Text>
      </View>
      <View className="bg-[#5F47FF] rounded-full px-2 py-2" style={{
        borderRadius: 50
      }}>
        <Entypo name="chevron-right" size={24} color="white" />
      </View>

    </TouchableOpacity>
  )
}