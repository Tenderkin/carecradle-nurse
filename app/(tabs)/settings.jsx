import AntDesign from '@expo/vector-icons/AntDesign';
import Feather from '@expo/vector-icons/Feather';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Constants from "expo-constants";
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Dimensions, ImageBackground, Linking, Platform, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import DocsIcon from '../../assets/SVGs/docs';
import ModableModal from '../../components/modals/modable';
import Notification from '../../components/Notification';
import { useAuth } from '../../context/authcontext';
import { AxiosServices } from '../../services/api';

const Settings = () => {
    const insets = useSafeAreaInsets();
    const { width } = Dimensions.get('window');
    const [visible, setModalVisible] = useState(false);
    const [visible2, setModalVisible2] = useState(false);
    const { nurseLogout, count } = useAuth();
    const [policyData, setPolicyData] = useState({});
    const [helpData, setHelpData] = useState({});
    const [rating, setRating] = useState(0);

    const version = Constants.expoConfig.version ?? "1.1.1";

    useEffect(() => {
        getRating();
        getPolicies();
        getHelpAndSupport();
    }, [])

    const getRating = async () => {
        try {
            const res = await AxiosServices.request('/nurse/get-nurse-reviews', 'GET');
            if (res?.status === 200) setRating(res?.data?.averageRating);
        } catch (err) {
            Toast.show({ type: 'error', text1: err?.response?.data?.message || "Network Error" })
            console.log(err);
        }
    }

    const getPolicies = async () => {
        try {
            const res = await AxiosServices.request('/nurse/get-policies', 'GET');
            if (res?.status === 200) setPolicyData(res?.data);
        } catch (err) {
            Toast.show({ type: 'error', text1: err?.response?.data?.message || "Network Error" })
            console.log(err);
        }
    }

    const getHelpAndSupport = async () => {
        try {
            const res = await AxiosServices.request('/nurse/get-settings', 'GET');
            if (res?.status === 200) setHelpData(res?.data);
        } catch (err) {
            Toast.show({ type: 'error', text1: err?.response?.data?.message || "Network Error" })
            console.log(err);
        }
    }

    const handleSubmit = async () => {
        await nurseLogout();
        router.replace('/loggedout');
    }

    const handleLeave = () => {
        setModalVisible2(false);
        router.navigate('/leaverequest');
    }
    return (
        <ImageBackground
            className="absolute inset-0 bottom-[75vw]"
            imageStyle={{ resizeMode: "contain" }}
            source={require('../../assets/images/bgImage.png')}
        >
            <View className='mx-6' style={{ paddingTop: Platform.OS === 'android' ? insets.top + 30 : insets.top }}>
                <View className='gap-y-6'>
                    <View className="flex-row items-center justify-between">
                        <View className="flex-row items-center">
                            <TouchableOpacity onPress={() => router.back()} className="bg-[#ECEEFF] mr-6 rounded-full p-2">
                                <Feather name="chevron-left" size={24} color="black" />
                            </TouchableOpacity>
                            <Text className='text-[#252525] text-xl font-nunito-medium'>Settings</Text>
                        </View>
                        <Notification count={count} />
                    </View>
                    <View className='gap-y-5'>
                        <Text className='text-[#252525] text-lg font-nunito-medium'>Personal Information</Text>
                        <View className='flex-row gap-x-6'>
                            <TouchableOpacity onPress={() => router.navigate('/myprofile')} style={{ height: width * 0.25 }} className='flex relative bg-white rounded-xl shadow-black shadow-md items-start p-4 flex-1 justify-between'>
                                <Text className='text-[#252525] font-nunito-medium'>My{'\n'}Profile Details</Text>
                                <FontAwesome5 name="user-alt" size={14} color="#5F47FF" />
                                {rating !== 0 && (
                                    <View className="absolute -bottom-3 right-2 flex-row gap-x-1 items-center h-8 px-3 bg-[#DDE0FF] rounded-full">
                                        <AntDesign name="star" size={12} color="black" />
                                        <Text className="text-sm font-nunito mt-[2px]">{rating}</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => router.navigate('/mydocuments')} style={{ height: width * 0.25 }} className='flex bg-white rounded-xl shadow-black shadow-md items-start p-4 flex-1 justify-between'>
                                <Text className='text-[#252525] font-nunito-medium'>My{'\n'}Documents</Text>
                                <DocsIcon />
                            </TouchableOpacity>
                        </View>
                        {/* <View className='flex-row justify-center'>
                        <TouchableOpacity onPress={() => setModalVisible2(true)} style={{ paddingHorizontal: width * 0.1 }} className='bg-[#FF9500] my-3 rounded-md'>
                            <Text className='text-white text-center py-3 text-lg'>Apply Leave</Text>
                        </TouchableOpacity>
                    </View> */}
                    </View>
                    <View className='p-5 bg-white gap-y-5 rounded-xl'>
                        <Text className='text-[#252525] text-xl font-nunito-medium'>Other Information</Text>
                        <View className='p-4 bg-[#ECEEFF] gap-y-5 rounded-xl'>
                            <TouchableOpacity onPress={() => router.navigate({
                                pathname: '/otherinfo',
                                params: {
                                    headerTxt: 'Terms & Conditions',
                                    content: policyData?.termsAndConditions
                                }
                            })} style={{ borderStyle: "dashed" }} className='flex-row pb-4 border-b border-b-[#D1D1D1] items-center justify-between'>
                                <View className='flex-row'>
                                    <MaterialIcons name="info" size={24} color="black" />
                                    <Text className='text-[#252525] ml-4 text-lg font-nunito-medium'>Terms & Conditions</Text>
                                </View>
                                <Feather name="chevron-right" size={24} color="black" />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => router.navigate({
                                pathname: '/otherinfo',
                                params: {
                                    headerTxt: 'Privacy Policies',
                                    content: policyData?.privacyPolicy
                                }
                            })} style={{ borderStyle: "dashed" }} className='flex-row pb-4 border-b border-b-[#D1D1D1] items-center justify-between'>
                                <View className='flex-row'>
                                    <MaterialIcons name="privacy-tip" size={24} color="black" />
                                    <Text className='text-[#252525] ml-4 text-lg font-nunito-medium'>Privacy & Policy</Text>
                                </View>
                                <Feather name="chevron-right" size={24} color="black" />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => router.navigate({
                                pathname: '/contact',
                                params: {
                                    phoneNumber: helpData?.contactSupport,
                                    email: helpData?.emailSupport
                                }
                            })} className='flex-row pb-4 items-center justify-between'>
                                <View className='flex-row'>
                                    <MaterialIcons name="help" size={24} color="black" />
                                    <Text className='text-[#252525] ml-4 text-lg font-nunito-medium'>Help & Support</Text>
                                </View>
                                <Feather name="chevron-right" size={24} color="black" />
                            </TouchableOpacity>
                        </View>
                    </View>
                    <TouchableOpacity onPress={() => setModalVisible(true)} className="bg-[#5F47FF] rounded-md">
                        <Text className="text-white font-nunito text-lg text-center py-3">Logout</Text>
                    </TouchableOpacity>
                </View>
                <View className="items-center my-8 justify-center">
                    {Platform.OS !== "web" && (
                        <Text className="text-sm font-fira text-gray-400 text-center self-center">
                            Version {version}
                        </Text>
                    )}

                    <View className="flex-row justify-center items-center gap-x-1 mt-1">
                        <TouchableOpacity
                            onPress={() => Linking.openURL("https://analogueitsolutions.com/")}
                        >
                            <Text className="text-sm font-arvo text-[#5F47FF] underline pt-1 self-center">
                                &#169;Analogue IT Solutions
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
                <ModableModal visible={visible} setModalVisible={setModalVisible} onSubmit={handleSubmit} title='Are you sure want to logout?' description='Lorem ipsum dolor sit amet consectetur.' btnOneTitle='Confirm' btnTwoTitle='Cancel' />
                {/* <ModableModal visible={visible2} setModalVisible={setModalVisible2} onSubmit={handleLeave} title={'Are you sure you want to Apply Leave?'} btnOneTitle='Yes' btnTwoTitle='Cancel' /> */}
            </View>
        </ImageBackground>
    )
}

export default Settings