import AntDesign from '@expo/vector-icons/AntDesign';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, ImageBackground, Text, View } from "react-native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';


export default function Home() {
  const insets = useSafeAreaInsets();
  return (
    <ImageBackground
      className="absolute inset-0 bottom-[75vw]"
      imageStyle={{ resizeMode: "contain" }}
      source={require('../../assets/images/bgImage.png')}
    >
      <View className="mx-6 gap-y-6" style={{ paddingTop: insets.top + 30 }}>
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-x-3">
            <View className="h-12 w-12 bg-[#DDE0FF] rounded-full" />
            <View className="flex-row gap-x-1 items-center h-8 px-3 bg-[#DDE0FF] rounded-full">
              <AntDesign name="star" size={12} color="black" />
              <Text className="text-sm mt-[2px]">0</Text>
            </View>
          </View>
          <Ionicons name="notifications" size={24} color="black" />
        </View>
        <View className="gap-y-1">
          <Text className="text-[#5F47FF] text-2xl font-bold">Welcome, Sarah!</Text>
          <Text className="text-[#252525] w-[90%]">Thank you for being a part of our caregiving family.</Text>
        </View>
        <View className="flex-row h-44 bg-[#ECEEFF] rounded-xl py-3 px-6 justify-between shadow-black/100 shadow-2xl">
          <View className='justify-between'>
            <Text className='text-[#252525] text-lg'>Summary Card</Text>
            <View>
              <Text className='text-[#252525] text-lg'>Today Slot</Text>
              <Text className='text-3xl font-bold'>00</Text>
            </View>
          </View>
          <View className="bg-[#5E36F5] rounded-lg justify-between py-2 px-4 w-[37%]">
            <Text className='text-white text-sm'>Attendance hours in this week.</Text>
            <Text className='text-white text-lg font-medium'>00hrs</Text>
          </View>
        </View>
        <View className="bg-white rounded-lg py-7 px-5">
          <Text className="text-[#252525] text-start font-medium">Your Schedule</Text>
          <View className='w-full items-center mt-8 gap-y-2'>
            <Image className='h-36 w-36' source={require('../../assets/images/no_schedule.png')} />
            <Text className='font-light'>No Schedules for Now</Text>
          </View>
        </View>
      </View>
    </ImageBackground>
  );
}
