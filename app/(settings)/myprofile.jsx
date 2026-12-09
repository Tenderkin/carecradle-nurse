import { AntDesign } from '../../components/Icon';
import { Entypo } from '../../components/Icon';
import { Feather } from '../../components/Icon';
import { Ionicons } from '../../components/Icon';
import { MaterialCommunityIcons } from '../../components/Icon';
import AsyncStorage from '@react-native-async-storage/async-storage';
import dayjs from "dayjs";
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy'; // SDK 54+: the old file API lives here
import * as ImagePicker from 'expo-image-picker';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useFormik } from 'formik';
import { useEffect, useState } from 'react';
import { ActivityIndicator, BackHandler, Dimensions, Image, Keyboard, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { RFValue } from 'react-native-responsive-fontsize';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import DateTimePicker from "react-native-ui-datepicker";
import SlotIcon from '../../assets/SVGs/slot';
import TimeIcon from '../../assets/SVGs/time';
import UserIcon from '../../assets/SVGs/user';
import LoadingModal from '../../components/modals/loading';
import ModableModal from '../../components/modals/modable';
import { profileValidationSchema } from '../../constants/validation';
import { useAuth } from '../../context/authcontext';
import { AxiosServices } from '../../services/api';

const MyProfile = () => {
    const insets = useSafeAreaInsets();
    const { width } = Dimensions.get('screen');
    const [genderFocus, setGenderFocus] = useState(false);

    const { fromWhere } = useLocalSearchParams();

    const [visible, setModalVisible] = useState(false);
    const [open, setOpen] = useState(false);

    const [slots, setSlots] = useState([]);
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [date, setDate] = useState(null);
    const [selectedDocs, setSelectedDocs] = useState([]);
    const { phoneNumber, nurseVerify } = useAuth();
    const [image, setImage] = useState({});
    const [userImage, setUserImage] = useState('');
    const [data, setData] = useState({});
    const [isLoading, setIsLoading] = useState(false);

    const [imageError, setImageError] = useState(false);
    const [documentError, setDocumentError] = useState(false);
    const [errorImage, setErrorImage] = useState(false);

    const normalizeFont = (size) => {
        const deviceBased = RFValue(size);
        return deviceBased * 0.9;
    };

    useEffect(() => {
        const backAction = () => {
            if (fromWhere) router.replace('(auth)');
            else router.back();
            return true;
        };

        const backHandler = BackHandler.addEventListener(
            "hardwareBackPress",
            backAction
        );

        return () => backHandler.remove();
    }, []);


    const { values, errors, touched, setFieldValue, handleSubmit, resetForm } = useFormik({
        initialValues: {
            fullName: data?.fullName || "",
            email: data?.email || "",
            aadharNumber: data?.aadhaarNumber || "",
            gender: data?.gender || "",
            dob: data?.dob || "",
            qualification: data?.qualification || "",
            specialization: data?.specialization || "",
            experience: data?.experience || "",
            preferredWorkingHours: data?.preferredWorkingHours || "",
            time: data?.time || "",
            address: data?.address || "",
        },
        enableReinitialize: true,
        validationSchema: profileValidationSchema,
        onSubmit: async () => {
            try {
                // console.log(
                //     "values", values
                // );
                setIsLoading(true);
                if (!(Object.keys(image).length > 0 || userImage)) {
                    setImageError(true);
                    return;
                }
                if (selectedDocs?.length === 0) {
                    setDocumentError(true);
                    return;
                }
                const formdata = new FormData();
                if (image?.uri) {
                    formdata.append("image", {
                        uri: image.uri,
                        type: image.type,
                        name: image.name,
                    });
                }
                formdata.append('fullName', values.fullName);
                formdata.append('email', values.email);
                formdata.append('aadhaarNumber', values.aadharNumber);
                formdata.append('gender', values.gender);
                formdata.append('dob', values.dob);
                formdata.append('qualification', values.qualification);
                formdata.append('specialization', values.specialization);
                formdata.append('experience', values.experience);
                formdata.append('preferredWorkingHours', values.preferredWorkingHours);
                formdata.append('time', values.time);
                formdata.append('address', values.address);
                if (selectedDocs?.length > 0) {
                    selectedDocs?.forEach((doc) => {
                        formdata.append("document", doc);
                        // 👆 use the key expected by your backend, e.g., "documents"
                    });
                }
                // console.log("image:", values.image, typeof values.image);
                // console.log("fullName:", typeof values.fullName);
                // console.log("email:", typeof values.email);
                // console.log("aadhaarNumber:", typeof values.aadharNumber);
                // console.log("gender:", typeof values.gender);
                // console.log("dob:", typeof values.dob);
                // console.log("qualification:", typeof values.qualification);
                // console.log("specialization:", typeof values.specialization);
                // console.log("experience:", typeof values.experience);
                // console.log("preferredWorkingHours:", typeof values.preferredWorkingHours);
                // console.log("time:", typeof values.time);
                // console.log("address:", typeof values.address);
                // console.log("document:", typeof values.document);

                let path = 'edit-nurse-profile';
                if (fromWhere === 'verification') path = 'create-nurse-profile';
                console.log(fromWhere, path);

                const res = await AxiosServices.request(`/nurse/${path}`, fromWhere !== undefined ? 'POST' : 'PUT', formdata);
                if (res?.status === 200) {
                    if (fromWhere === 'verification') {
                        console.log('came');
                        setTimeout(() => {
                            setModalVisible(true);
                        }, 500)
                        const token = await AsyncStorage.getItem('non-verified-token');
                        if (token) await nurseVerify(token);
                    }
                    else router.navigate({
                        pathname: '/success',
                        params: {
                            text: 'Profile details successfully updated.',
                            fromWhere: 'Edit Profile'
                        }
                    })
                }
            } catch (err) {
                console.log(err);
                const status = err?.response?.status;
                Toast.show({ type: 'error', text1: err?.response?.data?.message || (status ? `Could not load or save the profile (error ${status})` : "Network Error") });
            } finally {
                setIsLoading(false);
            }
        },
    });

    useEffect(() => {
        const getWorkingHrs = async () => {
            try {
                if (values.preferredWorkingHours) {
                    const res = await AxiosServices.request(`/nurse/get-time-slots/${values.preferredWorkingHours}`, 'GET');
                    if (res?.status === 200) setSlots(res?.data?.timeSlots);
                }
            } catch (err) {
                Toast.show({ type: 'error', text1: err?.response?.data?.message || "Network Error" })
                console.log(err);
            }
        }
        getWorkingHrs();
    }, [values.preferredWorkingHours]);

    useEffect(() => {
        const fetchNurse = async () => {
            try {
                setIsLoading(true);
                const res = await AxiosServices.request('/nurse/get-nurse', 'GET');
                if (res?.status === 200) {
                    // console.log("time slot in profile", res?.data?.profile?.time)
                    setData(res?.data?.profile);
                    setUserImage(res?.data?.profile?.image);
                    setDate(res?.data?.profile?.dob);
                    if (res?.data?.profile?.document) {
                        setSelectedDocs(
                            res?.data?.profile?.document.map((doc, idx) => ({
                                uri: `${process.env.EXPO_PUBLIC_URL}${doc}`,
                                type: "application/pdf", // or detect from extension
                                name: doc.split("/").pop() || `doc_${idx}.pdf`,
                            }))
                        );
                    }

                    if (res?.data?.profile?.time) {
                        setSelectedSlot(res?.data?.profile?.time); // for UI highlighting
                        // setFieldValue("time", profile.time); // sync with Formik
                    }
                }
            } catch (err) {
                console.log(err);
                const status = err?.response?.status;
                Toast.show({ type: 'error', text1: err?.response?.data?.message || (status ? `Could not load or save the profile (error ${status})` : "Network Error") });
            } finally {
                setIsLoading(false);
            }
        }
        fetchNurse();
    }, [])

    // console.log(data);

    const genders = [
        { gender: 'Male', value: 'Male' },
        { gender: 'Female', value: 'Female' },
        { gender: 'Other', value: 'Other' },
    ]

    const workingHours = [
        { label: '4 Hrs', value: 4 },
        { label: '8 Hrs', value: 8 },
        { label: '12 Hrs', value: 12 },
    ]

    const pickImage = async () => {
        try {
            let result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                quality: 1,
                allowsEditing: true,
                aspect: [9, 9],
                allowsMultipleSelection: false,
            });

            if (!result.canceled) {
                const asset = result.assets[0];
                const { uri } = asset;

                // iOS: fileName and mimeType are often missing
                const fileName =
                    asset.fileName || uri.split("/").pop() || `image_${Date.now()}.jpg`;
                const type =
                    asset.mimeType ||
                    (fileName.endsWith(".png") ? "image/png" : "image/jpeg");

                // iOS: fileSize is not provided → get it manually
                let fileSize = asset.fileSize;
                if (!fileSize) {
                    const fileInfo = await FileSystem.getInfoAsync(uri);
                    fileSize = fileInfo.size;
                }

                if (fileSize > 5 * 1024 * 1024) {
                    return Toast.show({
                        type: "error",
                        text1: "Image should be less than 5MB",
                    });
                }

                const imageData = {
                    uri,
                    type,
                    name: fileName,
                };

                setImage(imageData);
            }
        } catch (err) {
            console.log("Image Picker Error:", err);
            Toast.show({ type: "error", text1: "Something went wrong" });
        } finally {
            setImageError(false);
        }
    };

    const pickDocument = async () => {
        try {
            let result = await DocumentPicker.getDocumentAsync({
                multiple: true,
                copyToCacheDirectory: true,
                type: ["application/pdf", "image/png", "image/jpeg", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/msword"], // restrict to pdf/png/jpg/jpeg
            });

            if (!result.canceled) {
                const files = await Promise.all(
                    result.assets.map(async (file, index) => {
                        const { uri, name, mimeType } = file;

                        // iOS: sometimes size is missing → fetch manually
                        let size = file.size;
                        if (!size) {
                            const fileInfo = await FileSystem.getInfoAsync(uri);
                            size = fileInfo.size;
                        }

                        // Validate MIME type (extra safeguard)
                        const allowedTypes = ["application/pdf", "image/png", "image/jpeg", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/msword"];
                        if (!allowedTypes.includes(mimeType)) {
                            Toast.show({
                                type: "error",
                                text1: "Document must be PDF, PNG, JPG, DOC or DOCX",
                            });
                            return null;
                        }

                        // Restrict file size (10MB max)
                        if (size > 10 * 1024 * 1024) {
                            Toast.show({
                                type: "error",
                                text1: "Document should be less than 10MB",
                            });
                            return null;
                        }

                        return {
                            uri,
                            type: mimeType || "application/octet-stream",
                            name: name || `doc_${Date.now()}_${index}.pdf`,
                            size,
                        };
                    })
                );

                // Remove nulls (invalid/oversized files)
                const validFiles = files.filter(Boolean);

                setSelectedDocs(validFiles);
            }
        } catch (err) {
            console.log("Document Picker Error:", err);
            Toast.show({ type: "error", text1: "Something went wrong" });
        } finally {
            setDocumentError(false);
        }
    };

    const delDocument = (id) => {
        setSelectedDocs(selectedDocs.filter((doc, idx) => idx != id));
    };

    // console.log(selectedDocs);
    return (
        <>
            <Stack.Screen options={{
                header: () => (
                    <View className="flex-row items-center" style={{ paddingTop: Platform.OS === 'android' ? insets.top + 30 : insets.top }}>
                        <TouchableOpacity onPress={() => fromWhere === 'verification' ? router.replace('(auth)') : router.back()} className="mx-6 bg-[#DEE5FF] rounded-full p-2">
                            <Feather name="chevron-left" size={24} color="#5E49FE" />
                        </TouchableOpacity>
                        <Text style={{ fontSize: normalizeFont(16) }} className='text-[#25283D] font-jakarta-medium'>{fromWhere ? 'Create Profile' : 'My Profile Details'}</Text>
                    </View>
                )
            }} />
            <KeyboardAvoidingView
                keyboardVerticalOffset={10} // safer offset
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1 }}
            >
                <ScrollView className='mx-6 mt-4 pt-4' showsVerticalScrollIndicator={false}>
                    <View className='p-5 gap-y-3 bg-[#DEE5FF] rounded-xl'>
                        <Text style={{ fontSize: normalizeFont(16) }} className='font-jakarta-bold'>Personal Information</Text>
                        <View className='bg-white gap-y-3 py-5 rounded-xl items-center w-full'>
                            {Object.keys(image).length > 0 ? (
                                <TouchableOpacity onPress={pickImage}>
                                    <Image style={{ height: width * 0.175, width: width * 0.175 }} className='relative rounded-full' source={{ uri: image.uri }} />
                                    <AntDesign className='absolute bottom-0 right-0' name="pluscircle" size={20} color="#C34C58" />
                                </TouchableOpacity>
                            ) : !errorImage && userImage ? (
                                <TouchableOpacity onPress={pickImage}>
                                    <Image style={{ height: width * 0.175, width: width * 0.175 }} className='relative rounded-full' source={{ uri: `${process.env.EXPO_PUBLIC_URL}${userImage}` }} onError={() => setErrorImage(true)} />
                                    <AntDesign className='absolute bottom-0 right-0' name="pluscircle" size={20} color="#C34C58" />
                                </TouchableOpacity>
                            ) :
                                (
                                    <TouchableOpacity onPress={pickImage} style={{ height: width * 0.175, width: width * 0.175 }} className='relative items-center justify-center bg-[#DEE5FF] rounded-full'>
                                        <UserIcon color='#5E49FE' />
                                        <AntDesign className='absolute bottom-0 right-0' name="pluscircle" size={20} color="#C34C58" />
                                    </TouchableOpacity>
                                )}
                            <Text style={{ fontSize: normalizeFont(14) }} className="text-[#25283D] font-jakarta">Upload your image here *</Text>
                            {imageError && (
                                <Text className='text-sm ml-2 font-jakarta text-[#C34C58]'>Please select an image to upload</Text>
                            )}
                        </View>
                        <View className="w-full gap-y-3">
                            <Text style={{ fontSize: normalizeFont(14) }} className="text-[#25283D] font-jakarta">
                                Full Name *
                            </Text>
                            <View className="flex-row items-center rounded-xl bg-white">
                                <TextInput
                                    className="flex-1 px-4 py-4 font-jakarta text-[#25283D]"
                                    // placeholder="Enter your name"
                                    // placeholderTextColor={'#646B7D'}
                                    value={values.fullName}
                                    style={{ fontSize: normalizeFont(12) }}
                                    onChangeText={(text) => setFieldValue('fullName', text)}
                                />
                                {!values.fullName && (
                                    <Text
                                        style={{
                                            position: 'absolute',
                                            left: 16,
                                            top: 14,
                                            fontSize: normalizeFont(12),
                                            fontFamily: 'jakarta',
                                            color: '#646B7D',
                                        }}
                                    >
                                        Enter your name
                                    </Text>
                                )}
                            </View>
                            {errors?.fullName && touched?.fullName && (
                                <Text style={{ fontSize: normalizeFont(10) }} className='ml-2 font-jakarta text-[#C34C58]'>{errors.fullName}</Text>
                            )}
                        </View>
                        <View className="w-full gap-y-3">
                            <Text style={{ fontSize: normalizeFont(14) }} className="text-[#25283D] font-jakarta">
                                Mobile Number
                            </Text>
                            <View className="flex-row items-center rounded-xl bg-white">
                                <View className="px-2 py-4 border-r-[0.5px]">
                                    <Text style={{ fontSize: normalizeFont(12) }} className="text-[#25283D] font-jakarta-medium">+91</Text>
                                </View>
                                <TextInput
                                    editable={false}
                                    className="flex-1 px-4 py-4 font-jakarta text-gray-400"
                                    value={phoneNumber}
                                    style={{ fontSize: normalizeFont(12) }}
                                />
                            </View>
                            <Text style={{ fontSize: normalizeFont(10) }} className="text-[#25283D] font-jakarta">
                                * Non-editable
                            </Text>
                        </View>
                        <View className="w-full gap-y-3">
                            <Text style={{ fontSize: normalizeFont(14) }} className="text-[#25283D] font-jakarta">
                                Email ID *
                            </Text>
                            <View className="flex-row items-center rounded-xl bg-white">
                                <TextInput
                                    className="flex-1 px-4 py-4 font-jakarta text-[#25283D]"
                                    // placeholder="Enter your email"
                                    // placeholderTextColor={'#646B7D'}
                                    style={{ fontSize: normalizeFont(12) }}
                                    value={values.email}
                                    onChangeText={(text) => setFieldValue('email', text)}
                                />
                                {!values.email && (
                                    <Text
                                        style={{
                                            position: 'absolute',
                                            left: 16,
                                            top: 14,
                                            fontSize: normalizeFont(12),
                                            fontFamily: 'jakarta',
                                            color: '#646B7D',
                                        }}
                                    >
                                        Enter your email
                                    </Text>
                                )}
                            </View>
                            {errors?.email && touched?.email && (
                                <Text style={{ fontSize: normalizeFont(10) }} className='ml-2 font-jakarta text-[#C34C58]'>{errors.email}</Text>
                            )}
                        </View>
                        <View className="w-full gap-y-3">
                            <Text style={{ fontSize: normalizeFont(14) }} className="text-[#25283D] font-jakarta">
                                Aadhaar Number *
                            </Text>
                            <View className="flex-row items-center rounded-xl bg-white">
                                {fromWhere ? (
                                    <TextInput
                                        maxLength={12}
                                        className="flex-1 px-4 py-4 font-jakarta text-[#25283D]"
                                        // placeholder="XXXX XXXX XXXX"
                                        // placeholderTextColor={'#646B7D'}
                                        style={{ fontSize: normalizeFont(12) }}
                                        value={values.aadharNumber}
                                        onChangeText={(text) => {
                                            setFieldValue('aadharNumber', text);
                                            if (text.length === 12) Keyboard.dismiss();
                                        }}
                                        keyboardType='numeric'
                                    />
                                ) : (
                                    <TextInput
                                        editable={false}
                                        className="flex-1 px-4 py-4 font-jakarta text-gray-400"
                                        value={values.aadharNumber}
                                        style={{ fontSize: normalizeFont(12) }}
                                    />
                                )}
                                {!values.aadharNumber && (
                                    <Text
                                        style={{
                                            position: 'absolute',
                                            left: 16,
                                            top: 14,
                                            fontSize: normalizeFont(12),
                                            fontFamily: 'jakarta',
                                            color: '#646B7D',
                                        }}
                                    >
                                        XXXX XXXX XXXX
                                    </Text>
                                )}
                            </View>
                            {errors?.aadharNumber && touched?.aadharNumber && (
                                <Text style={{ fontSize: normalizeFont(10) }} className='text-sm ml-2 font-jakarta text-[#C34C58]'>{errors.aadharNumber}</Text>
                            )}
                        </View>
                        <View className='flex-row gap-x-5 justify-between'>
                            <View className="flex-1 gap-y-3">
                                <Text style={{ fontSize: normalizeFont(14) }} className="text-[#25283D] font-jakarta">
                                    Gender *
                                </Text>
                                <Dropdown
                                    data={genders}
                                    style={{
                                        borderRadius: 8,
                                        backgroundColor: '#FFFFFF',
                                        paddingHorizontal: 12,
                                        paddingVertical: 14,
                                    }}
                                    placeholderStyle={{
                                        color: '#646B7D',           // placeholder text color
                                        fontSize: Platform.OS === 'ios' ? normalizeFont(10) : normalizeFont(12),
                                        fontFamily: 'jakartaMedium'
                                    }}
                                    selectedTextStyle={{
                                        color: '#25283D',           // selected value color
                                        fontSize: Platform.OS === 'ios' ? normalizeFont(10) : normalizeFont(12),
                                        fontFamily: 'jakartaMedium'
                                    }}
                                    itemTextStyle={{
                                        color: '#25283D',           // dropdown options color
                                        fontSize: Platform.OS === 'ios' ? normalizeFont(10) : normalizeFont(12),
                                        fontFamily: 'jakartaMedium'
                                    }}
                                    containerStyle={{
                                        marginTop: 8,
                                        borderRadius: 6
                                    }}
                                    labelField="gender"
                                    valueField="value"
                                    placeholder={!genderFocus ? 'Select Gender' : ''}
                                    value={values.gender}
                                    onFocus={() => setGenderFocus(true)}
                                    onBlur={() => setGenderFocus(false)}
                                    onChange={(item) => {
                                        setFieldValue('gender', item.value);
                                        setGenderFocus(false);
                                    }}
                                />
                                {errors?.gender && touched?.gender && (
                                    <Text style={{ fontSize: normalizeFont(10) }} className='ml-2 font-jakarta text-[#C34C58]'>{errors.gender}</Text>
                                )}
                            </View>
                            <View className="flex-1 gap-y-3">
                                <Text style={{ fontSize: normalizeFont(14) }} className="text-[#25283D] font-jakarta">Date of Birth *</Text>

                                {/* Input-like box */}
                                <TouchableOpacity
                                    onPress={() => setOpen(!open)}
                                    style={{
                                        borderRadius: 8,
                                        backgroundColor: "#FFFFFF",
                                        paddingHorizontal: 12,
                                        paddingVertical: 14,
                                        borderWidth: 1,
                                        borderColor: "#E5E8F2",
                                        flexDirection: "row",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                    }}
                                >
                                    <Text style={{ color: date ? "#25283D" : "#646B7D", fontSize: Platform.OS === 'ios' ? normalizeFont(10) : normalizeFont(12), fontFamily: 'jakartaMedium' }}>
                                        {date ? dayjs(date).format("DD-MM-YYYY") : "dd-mm-yyyy"}
                                    </Text>
                                    <View className='opacity-85'>
                                        <SlotIcon size={16} color='#5E49FE' />
                                    </View>
                                </TouchableOpacity>
                                {errors?.dob && touched?.dob && (
                                    <Text style={{ fontSize: normalizeFont(10) }} className='ml-2 font-jakarta text-[#C34C58]'>{errors.dob}</Text>
                                )}
                            </View>
                        </View>
                        {/* Dropdown-style inline calendar */}
                        {open && (
                            <View className="bg-white rounded-xl border border-gray-300 mt-2 p-2">
                                <DateTimePicker
                                    mode="single"
                                    maxDate={dayjs()}
                                    // disabledDates={(date) => dayjs(date).isAfter(dayjs(), "day")}
                                    date={date ? dayjs(date) : undefined}
                                    styles={{
                                        selected: {
                                            backgroundColor: '#5E49FE',
                                            borderRadius: 6
                                        },
                                        selected_label: {
                                            color: '#FFFFFF',
                                            fontFamily: 'jakarta'
                                        }
                                    }}
                                    components={{
                                        IconPrev: <Feather name="chevron-left" size={20} color="#5E49FE" />,
                                        IconNext: <Feather name="chevron-right" size={20} color="#5E49FE" />
                                    }}
                                    onChange={(params) => {
                                        setDate(params.date);
                                        setFieldValue('dob', dayjs(params.date).format("YYYY-MM-DD"));
                                        setOpen(false);
                                    }}
                                />
                            </View>
                        )}
                    </View>
                    <View className='p-5 mt-8 gap-y-3 bg-[#DEE5FF] rounded-xl'>
                        <Text style={{ fontSize: normalizeFont(16) }} className='font-jakarta-bold'>Professional Information</Text>
                        <View className="w-full gap-y-3">
                            <Text style={{ fontSize: normalizeFont(14) }} className="text-[#25283D] font-jakarta">
                                Qualififcation *
                            </Text>
                            <View className="flex-row items-center rounded-xl bg-white">
                                <TextInput
                                    className="flex-1 px-4 py-4 font-jakarta text-[#25283D]"
                                    placeholder=""
                                    placeholderTextColor={'#646B7D'}
                                    style={{ fontSize: normalizeFont(12) }}
                                    value={values.qualification}
                                    onChangeText={(text) => setFieldValue('qualification', text)}
                                />
                            </View>
                            {errors?.qualification && touched?.qualification && (
                                <Text style={{ fontSize: normalizeFont(10) }} className='ml-2 font-jakarta text-[#C34C58]'>{errors?.qualification}</Text>
                            )}
                        </View>
                        <View className='flex-row gap-x-5 justify-between'>
                            <View className="flex-1 gap-y-3">
                                <Text style={{ fontSize: normalizeFont(14) }} className="text-[#25283D] font-jakarta">
                                    Specialization *
                                </Text>
                                <View className="flex-row items-center rounded-xl bg-white">
                                    <TextInput
                                        className="flex-1 px-4 py-4 font-jakarta text-[#25283D]"
                                        placeholder=""
                                        value={values.specialization}
                                        style={{ fontSize: normalizeFont(12) }}
                                        onChangeText={(text) => setFieldValue('specialization', text)}
                                    />
                                </View>
                                {errors?.specialization && touched?.specialization && (
                                    <Text style={{ fontSize: normalizeFont(10) }} className='ml-2 font-jakarta text-[#C34C58]'>{errors.specialization}</Text>
                                )}
                            </View>
                            <View className="flex-1 gap-y-3">
                                <Text style={{ fontSize: normalizeFont(14) }} className="text-[#25283D] font-jakarta">
                                    Experience *
                                </Text>
                                <View className="flex-row items-center rounded-xl bg-white">
                                    <TextInput
                                        className="flex-1 px-4 py-4 font-jakarta text-[#25283D]"
                                        placeholder=""
                                        value={values.experience}
                                        maxLength={2}
                                        style={{ fontSize: normalizeFont(12) }}
                                        onChangeText={(text) => {
                                            const sanitized = text.replace(/[^0-9]/g, '');
                                            setFieldValue('experience', sanitized)
                                            if (sanitized.length === 2) Keyboard.dismiss();
                                        }}
                                        keyboardType='number-pad'
                                    />
                                </View>
                                {errors?.experience && touched?.experience && (
                                    <Text style={{ fontSize: normalizeFont(10) }} className='ml-2 font-jakarta text-[#C34C58]'>{errors?.experience}</Text>
                                )}
                            </View>
                        </View>
                        <View className="w-full gap-y-3">
                            <Text style={{ fontSize: normalizeFont(14) }} className="text-[#25283D] font-jakarta">
                                Preferred Working Hours *
                            </Text>
                            <Dropdown
                                data={workingHours}
                                style={{
                                    borderRadius: 8,
                                    backgroundColor: '#FFFFFF',
                                    paddingHorizontal: 12,
                                    paddingVertical: 14,
                                }}
                                placeholderStyle={{
                                    color: '#25283D',           // placeholder text color
                                    fontSize: normalizeFont(12),
                                    fontFamily: 'jakartaMedium'
                                }}
                                selectedTextStyle={{
                                    color: '#25283D',           // selected value color
                                    fontSize: normalizeFont(12),
                                    fontFamily: 'jakartaMedium'
                                }}
                                itemTextStyle={{
                                    color: '#25283D',           // dropdown options color
                                    fontSize: normalizeFont(12),
                                    fontFamily: 'jakartaMedium'
                                }}
                                containerStyle={{
                                    marginTop: 8,
                                    borderRadius: 6
                                }}
                                labelField="label"
                                valueField="value"
                                placeholder={values.preferredWorkingHours ? `${values.preferredWorkingHours} Hrs` : 'Select working hours'}
                                value={values.preferredWorkingHours}
                                // onFocus={() => setSlotFocus(true)}
                                // onBlur={() => setSlotFocus(false)}
                                onChange={(item) => {
                                    setFieldValue('preferredWorkingHours', item.value.toString());
                                    // setSlotFocus(false);
                                }}
                            />
                            {errors?.preferredWorkingHours && touched?.preferredWorkingHours && (
                                <Text style={{ fontSize: normalizeFont(10) }} className='ml-2 font-jakarta text-[#C34C58]'>{errors?.preferredWorkingHours}</Text>
                            )}
                        </View>
                        {values?.preferredWorkingHours && (
                            <View className='bg-white rounded-xl p-4 gap-y-4'>
                                <Text style={{ fontSize: normalizeFont(14) }} className="text-[#25283D] font-jakarta-medium">{fromWhere ? 'Select Time Slot' : 'Change Time Slot'}</Text>
                                <View className='gap-y-3 justify-between flex-row flex-wrap'>
                                    {slots?.length > 0 ? slots?.map((slot, idx) => (
                                        <TouchableOpacity disabled={(Object.keys(data).length > 0 && data?.time === slot) && !fromWhere} onPress={() => {
                                            setFieldValue('time', slot);
                                            setSelectedSlot(slot);
                                        }} key={idx} style={selectedSlot === slot && { borderColor: '#5E49FE', borderWidth: 1, backgroundColor: '#DEE5FF' }} className={`flex-row w-[48%] gap-x-2 bg-[#F7F8FC] items-center p-3 rounded-full ${(Object.keys(data).length > 0 && data?.time === slot) && !fromWhere ? "opacity-50 border" : ""}`}>
                                            <TimeIcon size={18} color={selectedSlot === slot ? '#5E49FE' : '#25283D'} />
                                            <Text style={selectedSlot === slot ? { color: '#5E49FE', fontSize: normalizeFont(9) } : { color: '#25283D', fontSize: normalizeFont(9) }} className='font-jakarta flex-1'>{slot}</Text>
                                        </TouchableOpacity>
                                    )) : (
                                        <View className='flex-1 justify-center items-center'>
                                            <ActivityIndicator size={'large'} color={'#5E49FE'} />
                                        </View>
                                    )}

                                </View>
                                {errors?.time && touched?.time && (
                                    <Text style={{ fontSize: normalizeFont(10) }} className='ml-2 font-jakarta text-[#C34C58]'>{errors.time}</Text>
                                )}
                            </View>
                        )}
                        <View className="w-full gap-y-3">
                            <Text style={{ fontSize: normalizeFont(14) }} className="text-[#25283D] font-jakarta">
                                Address *
                            </Text>

                            <View className="rounded-xl bg-white">
                                <TextInput
                                    className="px-4 py-4 font-jakarta text-[#25283D]"
                                    // placeholder="Enter your address"
                                    value={values.address}
                                    style={{ fontSize: normalizeFont(12) }}
                                    onChangeText={(text) => setFieldValue('address', text)}
                                    multiline={true}
                                    numberOfLines={4}
                                    textAlignVertical="top"
                                />
                            </View>
                            {errors?.address && touched?.address && (
                                <Text style={{ fontSize: normalizeFont(10) }} className="ml-2 font-jakarta text-[#C34C58]">
                                    {errors.address}
                                </Text>
                            )}
                        </View>
                        <View className="w-full gap-y-3">
                            <Text style={{ fontSize: normalizeFont(14) }} className="text-[#25283D] font-jakarta">
                                Document *
                            </Text>
                            <TouchableOpacity onPress={pickDocument} className='bg-white flex-row gap-x-3 justify-center py-12 border border-dashed rounded-xl items-center w-full'>
                                <MaterialCommunityIcons name="upload" size={20} color="#5E49FE" />
                                <Text style={{ fontSize: normalizeFont(14) }} className="text-[#25283D] font-jakarta">Upload here </Text>
                            </TouchableOpacity>
                            <Text style={{ fontSize: normalizeFont(10) }} className='text-[#646B7D] flex-1 font-jakarta'>* File Format: JPG, PNG, PDF & DOCX{'\n'}* Recommended Size: 10MB</Text>
                        </View>
                        {(selectedDocs?.length > 0 && !selectedDocs.includes(null)) && selectedDocs.map((doc, idx) => (
                            <View key={idx} className='bg-white flex-row items-center justify-between rounded-xl px-4 py-3'>
                                <View className='flex-row flex-1 gap-x-2 items-center mr-3'>
                                    <Ionicons className='bg-[#5E49FE] p-2 rounded-full' name="document" size={15} color="#FFFFFF" />
                                    <Text style={{ fontSize: normalizeFont(12) }} className='text-[#25283D] font-jakarta-medium flex-1'>{doc.name || doc}</Text>
                                </View>
                                <TouchableOpacity onPress={() => delDocument(idx)}>
                                    <Entypo style={{ flex: 1 }} name="cross" size={24} color="red" />
                                </TouchableOpacity>
                            </View>
                        ))}
                        {documentError && (
                            <Text style={{ fontSize: normalizeFont(10) }} className='ml-2 font-jakarta text-[#C34C58]'>Select at least one document</Text>
                        )}
                        {(imageError) && (
                            <Text style={{ fontSize: normalizeFont(10) }} className='text-center mt-2 font-jakarta text-[#C34C58]'>Some required fields are missing !</Text>
                        )}
                    </View>
                    {fromWhere === 'verification' ? (
                        <View className='flex-row mx-6 gap-x-5 mt-8 mb-16'>
                            <TouchableOpacity onPress={() => { resetForm(); setSelectedDocs([]); setDate(null); setOpen(false); }} className="bg-transparent flex-1 border border-[#5E49FE] rounded-xl"><Text style={{ fontSize: normalizeFont(14) }} className="text-[#5E49FE] font-jakarta py-3 text-center">Clear</Text></TouchableOpacity>
                            <TouchableOpacity disabled={isLoading} onPress={handleSubmit} className="bg-[#5E49FE] flex-1 rounded-xl"><Text style={{ fontSize: normalizeFont(14) }} className="text-[#FFFFFF] font-jakarta py-3 text-center">Submit</Text></TouchableOpacity>
                        </View>
                    ) : (
                        <TouchableOpacity disabled={isLoading} onPress={handleSubmit} className="bg-[#5E49FE] flex-1 mx-6 mt-8 mb-20 rounded-xl"><Text style={{ fontSize: normalizeFont(14) }} className="text-[#FFFFFF] font-jakarta py-3 text-center">Update</Text></TouchableOpacity>
                    )}
                    <ModableModal visible={visible} onSubmit={() => { setModalVisible(false); router.replace('(tabs)'); }} title={'Your Details Are Submited'} description="Thank you! Your information has been received. Our team will review it and get back to you shortly." btnOneTitle='Ok' />
                </ScrollView >
            </KeyboardAvoidingView>
            <LoadingModal loadingModalVisible={isLoading} />
        </>
    )
}

export default MyProfile