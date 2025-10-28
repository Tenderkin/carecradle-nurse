import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import dayjs from 'dayjs';
import customParseFormat from "dayjs/plugin/customParseFormat";
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, Platform, Text, TouchableOpacity, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import Toast from 'react-native-toast-message';
import LocationIcon from '../assets/SVGs/location';
import { AxiosServices } from '../services/api';
import LoadingModal from './modals/loading';
import ModableModal from './modals/modable';
import OtpModal from './modals/otp';
import OtpInputBox from './OtpInputBox';

dayjs.extend(customParseFormat);

const CurrentCard = ({ data, fetchAttendance }) => {
    const [subId, setSubId] = useState("")
    const [dateId, setDateId] = useState("");
    const [locationPermissions, setLocationPermissions] = useState(false);
    const [mapLocationPermissions, setMapLocationPermissions] = useState(false);
    const [cameraPermissions, setCameraPermissions] = useState(false);
    const [checkInOtpVisible, setCheckInOtpModalVisible] = useState(false);
    const [checkOutOtpVisible, setCheckOutOtpModalVisible] = useState(false);
    const [earlyCheckInVisible, setEarlyCheckInModalVisible] = useState(false);
    const [lateCheckInVisible, setLateCheckInModalVisible] = useState(false);
    const [lateCheckOutVisible, setLateCheckOutModalVisible] = useState(false);
    const [earlyCheckOutVisible, setEarlyCheckOutModalVisible] = useState(false);
    // const [forceCheckInVisible, setForceCheckInVisible] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const [incorrectCheckInOtp, setIncorrectCheckInOtp] = useState(null);
    const [incorrectCheckOutOtp, setIncorrectCheckOutOtp] = useState(null);

    // const [checkedInDisable, setCheckedInDisable] = useState(false);
    // const [checkedOutDisable, setCheckedOutDisable] = useState(true);
    const [otp, setOtp] = useState('');

    const normalizeFont = (size) => {
        const deviceBased = RFValue(size);
        return deviceBased * 0.9;
    };

    // console.log(data);
    const handleCheckInOtp = async (otp) => {
        try {
            { Platform.OS === "android" && setIsLoading(true); }
            const formdata = new FormData();
            formdata.append('subscriptionId', subId);
            formdata.append('dateId', dateId);
            formdata.append('otp', otp);
            console.log(data);
            setOtp(otp);
            const res = await AxiosServices.request('/nurse/check-in', 'POST', formdata);
            console.log(res)
            if (res?.status === 200) {
                setCheckInOtpModalVisible(false);
                fetchAttendance();
                return;
            }
            if (res?.status === 201) {
                setCheckInOtpModalVisible(false);
                setEarlyCheckInModalVisible(true);
            }
            if (res?.status === 202) {
                setCheckInOtpModalVisible(false);
                setLateCheckInModalVisible(true);
            }
        } catch (err) {
            console.log(err)
            setIncorrectCheckInOtp(err?.response?.data?.message);
            // Toast.show({ type: 'error', text2: err?.response?.data?.message });
        } finally {
            setIsLoading(false);
        }
        // setEarlyCheckInModalVisible(true);
    }

    const generateCheckOutOtp = async (subid, dateid) => {
        try {
            // console.log("while checloout", dateid, subid)
            setDateId(dateid);
            setSubId(subid);
            { Platform.OS === "android" && setIsLoading(true); }
            const formdata = new FormData();
            formdata.append('dateId', dateid);
            formdata.append("subscriptionId", subid)
            const res = await AxiosServices.request('/nurse/generate-checkout-otp', 'POST', formdata);
            if (res?.status === 200) setCheckOutOtpModalVisible(true);
        } catch (err) {
            Toast.show({ type: 'error', text1: err?.response?.data?.message })
        } finally {
            setIsLoading(false);
        }
    }

    const handleCheckOutOtp = async (otp) => {
        try {
            { Platform.OS === "android" && setIsLoading(true) }
            const formdata = new FormData();
            formdata.append('subscriptionId', subId);
            formdata.append('dateId', dateId);
            formdata.append('otp', otp);
            setOtp(otp);
            const res2 = await AxiosServices.request('/nurse/check-out', 'POST', formdata);
            console.log(res2)
            if (res2?.status === 200) {
                setCheckInOtpModalVisible(false);
                fetchAttendance();
                return;
            }
            if (res2?.status === 201) {
                setCheckOutOtpModalVisible(false);
                setEarlyCheckOutModalVisible(true);
            }
            if (res2?.status === 202) {
                setCheckOutOtpModalVisible(false);
                setLateCheckOutModalVisible(true);
            }
        } catch (err) {
            setIncorrectCheckOutOtp(err?.response?.data?.message);
            // Toast.show({ type: 'error', text2: err?.response?.data?.message });
        } finally {
            setIsLoading(false);
        }
        // setCheckOutOtpModalVisible(false);
    }

    const handleEarlyCheckInSubmit = () => {

        setEarlyCheckInModalVisible(false);
        router.navigate({
            pathname: '/reason',
            params: {
                headerTxt: 'Early Check In',
                subscriptionId: data?.subscriptionId,
                dateId: data?.dateId,
                otp
            }
        })

    }

    const handleLateCheckInSubmit = () => {
        setLateCheckInModalVisible(false);
        router.navigate({
            pathname: '/reason',
            params: {
                headerTxt: 'Late Check In',
                subscriptionId: data.subscriptionId,
                dateId: data.dateId,
                otp
            }
        })
    }

    const handleLateCheckOutSubmit = () => {
        setLateCheckOutModalVisible(false);
        router.navigate({
            pathname: '/reason',
            params: {
                headerTxt: 'Late Check Out',
                subscriptionId: data.subscriptionId,
                dateId: data.dateId,
                otp
            }
        })
    }

    const handleEarlyCheckOutSubmit = () => {
        setEarlyCheckOutModalVisible(false);
        router.navigate({
            pathname: '/reason',
            params: {
                headerTxt: 'Early Check Out',
                subscriptionId: data.subscriptionId,
                dateId: data.dateId,
                otp
            }
        })
    }

    const handleForceCheckIn = async (forceCheckIn, subid, dateid) => {
        try {
            const { status: locationStatus } = await Location.requestForegroundPermissionsAsync();

            if (locationStatus !== 'granted') {
                // Toast.show({ type: 'error', text1: 'Grant location permissions' });
                setLocationPermissions(true);
                return;
            }
            const location = await Location.getCurrentPositionAsync();
            const { latitude, longitude } = location.coords;

            const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
            if (cameraStatus !== 'granted') {
                // Toast.show({ type: 'error', text1: 'Grant camera permissions' });
                setCameraPermissions(true);
                return;
            }

            const selfie = await ImagePicker.launchCameraAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                cameraType: ImagePicker.CameraType.front,
                quality: 1,
                base64: false
            });

            if (latitude && longitude && !selfie.canceled) {
                setIsLoading(true);
                const selfieUri = selfie.assets[0].uri;
                const fullAddress = await Location.reverseGeocodeAsync({ latitude, longitude });
                let address = "";
                if (fullAddress.length > 0) address = fullAddress[0].formattedAddress;
                const formdata = new FormData();
                formdata.append("subscriptionId", subid);
                formdata.append("dateId", dateid);
                formdata.append("latitude", latitude);
                formdata.append("longitude", longitude);
                formdata.append("address", address);
                formdata.append("selfie", {
                    uri: selfieUri,
                    name: "selfie.jpg",
                    type: "image/jpeg",
                });
                // console.log(address);
                let path = forceCheckIn ? 'force-checkout' : 'force-checkin';
                console.log("route end point", path, subId, dateId, latitude, longitude, address);
                const res = await AxiosServices.request(`/nurse/${path}`, 'POST', formdata);
                if (res?.status === 200) {
                    await fetchAttendance();
                    if (forceCheckIn) Toast.show({ type: 'success', text1: 'Checked-out successfully' });
                    else Toast.show({ type: 'success', text1: 'Checked-in successfully' });
                }
            }
        } catch (err) {
            console.log(err);
            Toast.show({ type: 'error', text1: err?.response?.data?.message });
        } finally {
            setIsLoading(false);
        }

    }

    const handleResend = async (dateid, subid) => {
        try {
            setIsLoading(true);
            // console.log('entered', dateid, subid);
            const formdata = new FormData();
            formdata.append("dateId", dateid);
            formdata.append("subscriptionId", subid);
            const res = await AxiosServices.request('/nurse/resend-checkout', 'POST', formdata);
            if (res?.status === 200) Toast.show({ type: 'success', text1: 'OTP sent successfully' })
            if (res?.status === 200) console.log(res?.data);
        } catch (err) {
            Toast.show({ type: 'error', text1: err?.response?.data?.message });
        } finally {
            setIsLoading(false);
        }
    }

    const handleMaps = async () => {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
            setMapLocationPermissions(true);
            return;
        }
        router.navigate({
            pathname: '/tracking',
            params: {
                userName: data?.userName,
                phoneNumber: data?.phoneNumber,
                latitude: data?.latitude,
                longitude: data?.longitude,
                address: data?.address
            }
        });
    }

    // const [startTime, endTime] = data.timeSlot.split(' - ')

    // const earlyStart = dayjs(startTime.trim(), "h:mmA").subtract(11, 'minute');
    // const start = dayjs(startTime.trim(), "h:mmA")
    // const end = dayjs(endTime.trim(), "h:mmA").subtract(1, 'minute');
    // const today = dayjs();

    // // console.log(earlyStart, start, end, today);

    // console.log(data);

    return (
        <>
            <View className='bg-white rounded-xl p-4 shadow-black shadow-md'>
                <TouchableOpacity onPress={handleMaps} style={{ marginBottom: 15 }} className='gap-y-4 bg-[#ECEEFF] rounded-xl py-5 px-6 w-full'>
                    <View>
                        <View className='flex-row justify-between items-center'>
                            <Text style={{ fontSize: normalizeFont(14) }} className='font-nunito-medium'>{data.userName}</Text>
                            <Text
                                style={{ fontSize: normalizeFont(9.5) }}
                                className="text-[#5F47FF] font-nunito mt-2"
                            >
                                (Tap to open Maps)
                            </Text>
                        </View>
                        <Text style={{ fontSize: normalizeFont(12) }} className='text-[#252525] font-nunito'>Service - {data.packageName}</Text>
                    </View>
                    <View className='gap-y-2'>
                        <View className='flex-row items-center gap-x-3'>
                            <AntDesign name="clockcircle" size={15} color="#252525" />
                            <Text style={{ fontSize: normalizeFont(10) }} className='font-nunito  text-[#252525]'>{data.timeSlot}</Text>
                        </View>
                        <View className='flex-row items-start gap-x-3'>
                            <LocationIcon size={17} color='#0000FF' />
                            <Text style={{ fontSize: normalizeFont(10) }} className='flex-1 font-nunito underline text-[#252525]'>{data.address}</Text>
                        </View>
                    </View>
                </TouchableOpacity>
                <View className='gap-y-6'>
                    <View>
                        <View className='flex-row mb-2 items-center justify-between'>
                            {data?.isCheckInCompleted && data?.isCheckoutCompleted ? (
                                <View className='flex-row items-center gap-x-1'>
                                    <Text style={{ fontSize: normalizeFont(14) }} className='font-nunito-medium'>You checked out at</Text>
                                    <Text style={{ color: '#5E36F5', fontSize: normalizeFont(14) }} className='font-nunito-medium'>{data?.checkOutTime} </Text>
                                </View>
                            ) : (
                                <Text style={{ fontSize: normalizeFont(14) }} className='text-[#252525] font-nunito-medium'>Start Your Shift</Text>
                            )}
                            {!data?.isReviewSubmitted && (
                                <TouchableOpacity disabled={!(data?.isCheckInCompleted && data?.isCheckoutCompleted)} onPress={() => router.navigate({
                                    pathname: '/reason',
                                    params: {
                                        headerTxt: 'Review',
                                        subscriptionId: data?.subscriptionId,
                                        dateId: data?.dateId
                                    }
                                })}>
                                    <Text style={{ color: !(data?.isCheckInCompleted && data?.isCheckoutCompleted) ? '#d1d5db' : '#5F47FF', fontSize: normalizeFont(12) }} className='font-nunito-semibold'>Add Review</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                        {!(data?.isCheckInCompleted && data?.isCheckoutCompleted) && (
                            <Text style={{ fontSize: normalizeFont(12) }} className='font-nunito text-[#4F4F4F]'>*Check in 10 mins before slot time.</Text>
                        )}
                    </View>

                    <View className='flex-row justify-between gap-x-3'>
                        <TouchableOpacity disabled={!data?.isCheckInCompleted || data?.isCheckoutCompleted} onPress={() => {
                            setSubId(data?.subscriptionId);
                            setDateId(data?.dateId);
                            generateCheckOutOtp(data?.subscriptionId, data?.dateId);
                        }} className=" flex-1  rounded-md" style={{ backgroundColor: !data?.isCheckInCompleted || data?.isCheckoutCompleted ? '#d3d3d3' : '#5F47FF' }}>
                            <Text style={{ fontSize: normalizeFont(14) }} className="text-white font-nunito-medium py-3 text-center">Check Out</Text>
                        </TouchableOpacity>
                        <TouchableOpacity disabled={data?.isCheckInCompleted} onPress={() => {
                            setSubId(data?.subscriptionId);
                            setDateId(data?.dateId);
                            setCheckInOtpModalVisible(true)
                        }
                        } style={{ backgroundColor: data?.isCheckInCompleted ? '#d3d3d3' : '#5F47FF' }} className="flex-1 rounded-md">
                            <Text style={{ fontSize: normalizeFont(14) }} className="text-white font-nunito-medium py-3 text-center">Check In</Text>
                        </TouchableOpacity>
                    </View>

                    {!(data?.isCheckInCompleted && data?.isCheckoutCompleted) && (
                        <TouchableOpacity onPress={() => {
                            // setSubId();
                            // setDateId();
                            // setForceCheckInVisible(true);
                            handleForceCheckIn(data?.isForceCheckin, data?.subscriptionId, data?.dateId);
                        }}
                            // disabled={data?.isForceCheckin}
                            // style={{ borderColor: data?.isForceCheckin ? '#d3d3d3' : '#5F47FF' }}
                            className="bg-white border border-[#5F47FF] flex-1 rounded-md">
                            <Text style={{ fontSize: normalizeFont(14) }} className="text-[#5F47FF] font-nunito-medium py-3 text-center">{data?.isForceCheckin ? 'Force Check Out' : 'Force Check In'}</Text>
                        </TouchableOpacity>
                    )}
                    <View className='flex-row bg-[#F6F6F6] py-2 px-4 rounded-md items-center gap-x-2'>
                        <MaterialIcons name="camera-alt" size={14} color="black" />
                        <Text style={{ fontSize: normalizeFont(10) }} className='flex-1 font-nunito text-[#4F4F4F]'>Location capture / selfie at force check in</Text>
                    </View>
                </View>
            </View>

            {Platform.OS === "ios" ? <View className="flex">
                <OtpModal visible={checkInOtpVisible} loading={isLoading} setModalVisible={setCheckInOtpModalVisible} onSubmit={handleCheckInOtp} title={'Enter OTP For Check-In.'} error={incorrectCheckInOtp} setError={setIncorrectCheckInOtp} />

            </View> :
                <OtpModal visible={checkInOtpVisible} loading={isLoading} setModalVisible={setCheckInOtpModalVisible} onSubmit={handleCheckInOtp} title={'Enter OTP For Check-In.'} error={incorrectCheckInOtp} setError={setIncorrectCheckInOtp} />
            }
            {Platform.OS === "ios" ?
                <View className="flex">
                    <OtpModal visible={checkOutOtpVisible} loading={isLoading} setModalVisible={setCheckOutOtpModalVisible} onSubmit={handleCheckOutOtp} title={'Enter OTP For Check-Out'} error={incorrectCheckOutOtp} setError={setIncorrectCheckOutOtp}
                        handleResend={() => {
                            handleResend(dateId, subId);
                        }} />
                </View> :
                <OtpModal visible={checkOutOtpVisible} loading={isLoading} setModalVisible={setCheckOutOtpModalVisible} onSubmit={handleCheckOutOtp} title={'Enter OTP For Check-Out'} error={incorrectCheckOutOtp} setError={setIncorrectCheckOutOtp}
                    handleResend={() => {
                        handleResend(dateId, subId);
                    }} />}
            <View className="flex">
                <ModableModal visible={earlyCheckInVisible} setModalVisible={setEarlyCheckInModalVisible} onSubmit={handleEarlyCheckInSubmit} title={'Early Checkin Detected'} description={"It looks like you're trying to check in before the scheduled time."} btnOneTitle='Confirm' btnTwoTitle='Cancel' />

            </View>
            <View className="flex">
                <ModableModal visible={lateCheckInVisible} setModalVisible={setLateCheckInModalVisible} onSubmit={handleLateCheckInSubmit} title={'Late Checkin Detected'} description={"It looks like you're trying to check in after the scheduled time."} btnOneTitle='Confirm' btnTwoTitle='Cancel' />

            </View>
            <View className="flex">
                <ModableModal visible={lateCheckOutVisible} setModalVisible={setLateCheckOutModalVisible} onSubmit={handleLateCheckOutSubmit} title={'Late Checkout Detected'} description={"It looks like you're trying to check out after the scheduled time."} btnOneTitle='Confirm' btnTwoTitle='Cancel' />

            </View>
            <View className="flex">
                <ModableModal visible={earlyCheckOutVisible} setModalVisible={setEarlyCheckOutModalVisible} onSubmit={handleEarlyCheckOutSubmit} title={'Early Checkout Detected'} description={"It looks like you're trying to check out before the scheduled time."} btnOneTitle='Confirm' btnTwoTitle='Cancel' />

            </View>
            <View className="flex">
                <ModableModal visible={locationPermissions} setModalVisible={setLocationPermissions} onSubmit={() => Linking.openSettings()} title={`You must allow location permissions to make${data?.isForceCheckin ? ' force check out' : ' force check in'}`} btnOneTitle='Proceed' />

            </View>
            <View className="flex">
                <ModableModal visible={cameraPermissions} setModalVisible={setCameraPermissions} onSubmit={() => Linking.openSettings()} title={`You must allow camera permissions to make ${data?.isForceCheckin ? ' force check out' : ' force check in'}`} btnOneTitle='Proceed' />

            </View>
            <View className="flex">
                <ModableModal visible={mapLocationPermissions} setModalVisible={setMapLocationPermissions} onSubmit={() => Linking.openSettings()} title={'You must allow location permissions'} btnOneTitle='Proceed' />

            </View>

            {/* <ModableModal visible={forceCheckInVisible} setModalVisible={setForceCheckInVisible} onSubmit={handleForceCheckIn} title={'Force Checkin detected'} description={"It looks like you're trying to force check in at this time."} btnOneTitle='Proceed' /> */}
            <LoadingModal loadingModalVisible={isLoading} />
        </>
    )
}

export default CurrentCard