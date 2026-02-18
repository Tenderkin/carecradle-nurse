import AntDesign from "@expo/vector-icons/AntDesign";
import Entypo from "@expo/vector-icons/Entypo";
import Feather from "@expo/vector-icons/Feather";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import dayjs from "dayjs";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useFormik } from "formik";
import { useEffect, useState } from "react";
import {
  BackHandler,
  Dimensions,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import { RFValue } from "react-native-responsive-fontsize";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import DateTimePicker from "react-native-ui-datepicker";
import SlotIcon from "../../assets/SVGs/slot";
import UserIcon from "../../assets/SVGs/user";
import LoadingModal from "../../components/modals/loading";
import ModableModal from "../../components/modals/modable";
import { profileValidationSchema } from "../../constants/validation";
import { useAuth } from "../../context/authcontext";
import { AxiosServices } from "../../services/api";

const MyProfile = () => {
  const insets = useSafeAreaInsets();
  const { width } = Dimensions.get("screen");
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
  const [userImage, setUserImage] = useState("");
  const [data, setData] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [selectedShift, setSelectedShift] = useState("day shift");

  const [imageError, setImageError] = useState(false);
  const [documentError, setDocumentError] = useState(false);
  const [errorImage, setErrorImage] = useState(false);

  const normalizeFont = (size) => {
    const deviceBased = RFValue(size);
    return deviceBased * 0.9;
  };

  useEffect(() => {
    const backAction = () => {
      if (fromWhere) router.replace("(auth)");
      else router.back();
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, []);

  const { values, errors, touched, setFieldValue, handleSubmit, resetForm } =
    useFormik({
      initialValues: {
        fullName: data?.fullName || "",
        email: data?.email || "",
        aadharNumber: data?.aadhaarNumber || "",
        alternatePhoneNumber: data?.alternatePhoneNumber || "",
        gender: data?.gender || "",
        dob: data?.dob || "",
        qualification: data?.qualification || "",
        specialization: data?.specialization || "",
        experience: data?.experience || "",
        // shift: data?.shift || selectedShift || "",
        // preferredWorkingHours: data?.preferredWorkingHours || "",
        // time: data?.time || "",
        address: data?.address || "",
      },
      enableReinitialize: fromWhere === "verification" ? false : true,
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
          formdata.append("fullName", values.fullName);
          formdata.append("email", values.email);
          formdata.append("aadhaarNumber", values.aadharNumber);
          formdata.append("gender", values.gender);
          formdata.append("dob", values.dob);
          formdata.append("qualification", values.qualification);
          formdata.append("specialization", values.specialization);
          formdata.append("experience", values.experience);
          formdata.append("alternatePhoneNumber", values?.alternatePhoneNumber)
          // formdata.append("shift", selectedShift);
          // formdata.append(
          //   "preferredWorkingHours",
          //   values.preferredWorkingHours
          // );
          formdata.append("time", values.time);
          formdata.append("address", values.address);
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

          let path = "edit-nurse-profile";
          if (fromWhere === "verification") path = "create-nurse-profile";
          console.log(fromWhere, path);

          const res = await AxiosServices.request(
            `/nurse/${path}`,
            fromWhere !== undefined ? "POST" : "PUT",
            formdata
          );
          if (res?.status === 200) {
            if (fromWhere === "verification") {
              console.log("came");
              setTimeout(() => {
                setModalVisible(true);
              }, 500);
              const token = await AsyncStorage.getItem("non-verified-token");
              if (token) await nurseVerify(token);
            } else
              router.navigate({
                pathname: "/success",
                params: {
                  text: "Profile details successfully updated.",
                  fromWhere: "Edit Profile",
                },
              });
          }
        } catch (err) {
          console.log(err);
          Toast.show({
            type: "error",
            text1: err?.response?.data?.message || "Network Error",
          });
        } finally {
          setIsLoading(false);
        }
      },
    });

  // useEffect(() => {
  //   const getWorkingHrs = async () => {
  //     try {
  //       if (values.preferredWorkingHours) {
  //         const res = await AxiosServices.request(
  //           `/nurse/get-time-slots/${values.preferredWorkingHours}`,
  //           "GET"
  //         );
  //         if (res?.status === 200) setSlots(res?.data?.timeSlots);
  //       }
  //     } catch (err) {
  //       Toast.show({
  //         type: "error",
  //         text1: err?.response?.data?.message || "Network Error",
  //       });
  //       console.log(err);
  //     }
  //   };
  //   getWorkingHrs();
  // }, [values.preferredWorkingHours]);

  useEffect(() => {
    const fetchNurse = async () => {
      try {
        setIsLoading(true);
        const res = await AxiosServices.request("/nurse/get-nurse", "GET");
        if (res?.status === 200) {
          console.log("time slot in profile", res?.data)
          setData(res?.data?.profile);
          setUserImage(res?.data?.profile?.image);
          setDate(res?.data?.profile?.dob);
          // setSelectedShift(res?.data?.profile?.shift);
          if (res?.data?.profile?.document) {
            setSelectedDocs(
              res?.data?.profile?.document.map((doc, idx) => ({
                uri: `${process.env.EXPO_PUBLIC_URL}${doc}`,
                type: "application/pdf", // or detect from extension
                name: doc.split("/").pop() || `doc_${idx}.pdf`,
              }))
            );
          }

          // if (res?.data?.profile?.time) {
          //     setSelectedSlot(res?.data?.profile?.time);
          // }
        }
      } catch (err) {
        console.log(err);
        Toast.show({
          type: "error",
          text1: err?.response?.data?.message || "Network Error",
        });
      } finally {
        setIsLoading(false);
      }
    };
    fetchNurse();
  }, []);

  console.log(errors);

  const genders = [
    { gender: "Male", value: "Male" },
    { gender: "Female", value: "Female" }];

  const workingHours = Array.from({ length: 24 }, (_, index) => ({
    label: `${index + 1} Hrs`,
    value: index + 1,
  }));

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

  // const pickDocument = async () => {
  //   try {
  //     let result = await DocumentPicker.getDocumentAsync({
  //       multiple: true,
  //       copyToCacheDirectory: true,
  //       type: [
  //         "application/pdf",
  //         "image/png",
  //         "image/jpeg",
  //         "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  //         "application/msword",
  //       ], // restrict to pdf/png/jpg/jpeg
  //     });

  //     if (!result.canceled) {
  //       const files = await Promise.all(
  //         result.assets.map(async (file, index) => {
  //           const { uri, name, mimeType } = file;

  //           // iOS: sometimes size is missing → fetch manually
  //           let size = file.size;
  //           if (!size) {
  //             const fileInfo = await FileSystem.getInfoAsync(uri);
  //             size = fileInfo.size;
  //           }

  //           // Validate MIME type (extra safeguard)
  //           const allowedTypes = [
  //             "application/pdf",
  //             "image/png",
  //             "image/jpeg",
  //             "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  //             "application/msword",
  //           ];
  //           if (!allowedTypes.includes(mimeType)) {
  //             Toast.show({
  //               type: "error",
  //               text1: "Document must be PDF, PNG, JPG, DOC or DOCX",
  //             });
  //             return null;
  //           }

  //           // Restrict file size (10MB max)
  //           if (size > 10 * 1024 * 1024) {
  //             Toast.show({
  //               type: "error",
  //               text1: "Document should be less than 10MB",
  //             });
  //             return null;
  //           }

  //           return {
  //             uri,
  //             type: mimeType || "application/octet-stream",
  //             name: name || `doc_${Date.now()}_${index}.pdf`,
  //             size,
  //           };
  //         })
  //       );

  //       // Remove nulls (invalid/oversized files)
  //       const validFiles = files.filter(Boolean);

  //       setSelectedDocs(validFiles);
  //     }
  //   } catch (err) {
  //     console.log("Document Picker Error:", err);
  //     Toast.show({ type: "error", text1: "Something went wrong" });
  //   } finally {
  //     setDocumentError(false);
  //   }
  // };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        multiple: true,
        copyToCacheDirectory: true,
        type: [
          "application/pdf",
          "image/png",
          "image/jpeg",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "application/msword",
        ],
      });

      if (!result.canceled) {
        const files = await Promise.all(
          result.assets.map(async (file, index) => {
            const { uri, name, mimeType } = file;

            let size = file.size;
            if (!size) {
              const fileInfo = await FileSystem.getInfoAsync(uri);
              size = fileInfo.size;
            }

            const allowedTypes = [
              "application/pdf",
              "image/png",
              "image/jpeg",
              "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
              "application/msword",
            ];

            if (!allowedTypes.includes(mimeType)) {
              Toast.show({
                type: "error",
                text1: "Document must be PDF, PNG, JPG, DOC or DOCX",
              });
              return null;
            }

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
              name: name || `doc_${Date.now()}_${index}`,
              size,
            };
          })
        );

        const validFiles = files.filter(Boolean);

        // ✅ APPEND instead of replace
        setSelectedDocs((prev) => [...prev, ...validFiles]);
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
      <Stack.Screen
        options={{
          header: () => (
            <View
              className="flex-row items-center"
              style={{
                paddingTop:
                  Platform.OS === "android" ? insets.top + 30 : insets.top,
              }}
            >
              <TouchableOpacity
                onPress={() =>
                  fromWhere === "verification"
                    ? router.replace("(auth)")
                    : router.back()
                }
                className="mx-6 bg-[#ECEEFF] rounded-full p-2"
              >
                <Feather name="chevron-left" size={24} color="#5F47FF" />
              </TouchableOpacity>
              <Text
                style={{ fontSize: normalizeFont(16) }}
                className="text-[#252525] font-nunito-medium"
              >
                {fromWhere ? "Create Profile" : "My Profile Details"}
              </Text>
            </View>
          ),
        }}
      />
      <KeyboardAvoidingView
        keyboardVerticalOffset={10} // safer offset
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          className="mx-6 mt-4 pt-4"
          showsVerticalScrollIndicator={false}
        >
          <View className="p-5 gap-y-3 bg-[#ECEEFF] rounded-xl">
            <Text
              style={{ fontSize: normalizeFont(16) }}
              className="font-nunito-bold"
            >
              Personal Information
            </Text>
            <View className="bg-white gap-y-3 py-5 rounded-md items-center w-full">
              {Object.keys(image).length > 0 ? (
                <TouchableOpacity onPress={pickImage}>
                  <Image
                    style={{ height: width * 0.175, width: width * 0.175 }}
                    className="relative rounded-full"
                    source={{ uri: image.uri }}
                  />
                  <AntDesign
                    className="absolute bottom-0 right-0"
                    name="pluscircle"
                    size={20}
                    color="#E31E25"
                  />
                </TouchableOpacity>
              ) : !errorImage && userImage ? (
                <TouchableOpacity onPress={pickImage}>
                  <Image
                    style={{ height: width * 0.175, width: width * 0.175 }}
                    className="relative rounded-full"
                    source={{
                      uri: `${process.env.EXPO_PUBLIC_URL}${userImage}`,
                    }}
                    onError={() => setErrorImage(true)}
                  />
                  <AntDesign
                    className="absolute bottom-0 right-0"
                    name="pluscircle"
                    size={20}
                    color="#E31E25"
                  />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={pickImage}
                  style={{ height: width * 0.175, width: width * 0.175 }}
                  className="relative items-center justify-center bg-[#ECEEFF] rounded-full"
                >
                  <UserIcon color="#252525" />
                  <AntDesign
                    className="absolute bottom-0 right-0"
                    name="pluscircle"
                    size={20}
                    color="#E31E25"
                  />
                </TouchableOpacity>
              )}
              <Text
                style={{ fontSize: normalizeFont(14) }}
                className="text-[#252525] font-nunito"
              >
                Upload your image here *
              </Text>
              {imageError && (
                <Text className="text-sm ml-2 font-nunito text-[#DE1616]">
                  Please select an image to upload
                </Text>
              )}
            </View>
            <View className="w-full gap-y-3">
              <Text
                style={{ fontSize: normalizeFont(14) }}
                className="text-[#252525] font-nunito"
              >
                Full Name *
              </Text>
              <View className="flex-row items-center rounded-md bg-white">
                <TextInput
                  className="flex-1 px-4 py-4 font-nunito text-gray-800"
                  // placeholder="Enter your name"
                  // placeholderTextColor={'#888888'}
                  value={values.fullName}
                  style={{ fontSize: Platform.OS === "ios" ? normalizeFont(13) : normalizeFont(12) }}
                  onChangeText={(text) => setFieldValue("fullName", text)}
                />
                {!values.fullName && (
                  <Text
                    style={{
                      position: "absolute",
                      left: 16,
                      top: 14,
                      fontSize: normalizeFont(12),
                      fontFamily: "nunito",
                      color: "#888888",
                    }}
                  >
                    Enter your name
                  </Text>
                )}
              </View>
              {errors?.fullName && touched?.fullName && (
                <Text
                  style={{ fontSize: normalizeFont(10) }}
                  className="ml-2 font-nunito text-[#DE1616]"
                >
                  {errors.fullName}
                </Text>
              )}
            </View>
            <View className="w-full gap-y-3">
              <Text
                style={{ fontSize: normalizeFont(14) }}
                className="text-[#252525] font-nunito"
              >
                Mobile Number
              </Text>
              <View className="flex-row items-center rounded-md bg-white">
                <View className="px-2 py-4 border-r-[0.5px]">
                  <Text
                    style={{ fontSize: Platform.OS === "ios" ? normalizeFont(13) : normalizeFont(12) }}
                    className="text-[#252525] font-nunito-medium"
                  >
                    +91
                  </Text>
                </View>
                <TextInput
                  editable={false}
                  className="flex-1 px-4 py-4 font-nunito text-gray-400"
                  value={phoneNumber}
                  style={{ fontSize: Platform.OS === "ios" ? normalizeFont(13) : normalizeFont(12) }}
                />
              </View>
              <Text
                style={{ fontSize: normalizeFont(10) }}
                className="text-[#252525] font-nunito"
              >
                * Non-editable
              </Text>
            </View>
            <View className="w-full gap-y-3">
              <Text
                style={{ fontSize: normalizeFont(14) }}
                className="text-[#252525] font-nunito"
              >
                Next of Kin
              </Text>
              <View className="flex-row items-center rounded-md bg-white">
                <View className="px-2 py-4 border-r-[0.5px]">
                  <Text
                    style={{ fontSize: Platform.OS === "ios" ? normalizeFont(13) : normalizeFont(12) }}
                    className="text-[#252525] font-nunito-medium"
                  >
                    +91
                  </Text>
                </View>
                <TextInput
                  maxLength={10}
                  className="flex-1 px-4 py-4 font-nunito"
                  value={values?.alternatePhoneNumber}
                  name="alternatePhoneNumber"
                  onChangeText={(t) => setFieldValue("alternatePhoneNumber", t)}
                  style={{ fontSize: normalizeFont(12) }}
                />
              </View>
              {errors?.alternatePhoneNumber && touched?.alternatePhoneNumber && (
                <Text
                  style={{ fontSize: normalizeFont(10) }}
                  className="ml-2 font-nunito text-[#DE1616]"
                >
                  {errors.alternatePhoneNumber}
                </Text>
              )}

            </View>
            <View className="w-full gap-y-3">
              <Text
                style={{ fontSize: normalizeFont(14) }}
                className="text-[#252525] font-nunito"
              >
                Email ID *
              </Text>
              <View className="flex-row items-center rounded-md bg-white">
                <TextInput
                  className="flex-1 px-4 py-4 font-nunito text-gray-800"
                  // placeholder="Enter your email"
                  // placeholderTextColor={'#888888'}
                  style={{ fontSize: Platform.OS === "ios" ? normalizeFont(13) : normalizeFont(12) }}
                  value={values.email}
                  onChangeText={(text) =>
                    setFieldValue("email", text.toLowerCase())
                  }
                />
                {!values.email && (
                  <Text
                    style={{
                      position: "absolute",
                      left: 16,
                      top: 14,
                      fontSize: normalizeFont(12),
                      fontFamily: "nunito",
                      color: "#888888",
                    }}
                  >
                    Enter your email
                  </Text>
                )}
              </View>
              {errors?.email && touched?.email && (
                <Text
                  style={{ fontSize: normalizeFont(10) }}
                  className="ml-2 font-nunito text-[#DE1616]"
                >
                  {errors.email}
                </Text>
              )}
            </View>
            <View className="w-full gap-y-3">
              <Text
                style={{ fontSize: normalizeFont(14) }}
                className="text-[#252525] font-nunito"
              >
                Aadhaar Number *
              </Text>
              <View className="flex-row items-center rounded-md bg-white">
                {fromWhere ? (
                  <TextInput
                    maxLength={12}
                    className="flex-1 px-4 py-4 font-nunito text-gray-800"
                    // placeholder="XXXX XXXX XXXX"
                    // placeholderTextColor={'#888888'}
                    style={{ fontSize: Platform.OS === "ios" ? normalizeFont(13) : normalizeFont(12) }}
                    value={values.aadharNumber}
                    onChangeText={(text) => {
                      setFieldValue("aadharNumber", text);
                      if (text.length === 12) Keyboard.dismiss();
                    }}
                    keyboardType="numeric"
                  />
                ) : (
                  <TextInput
                    editable={false}
                    className="flex-1 px-4 py-4 font-nunito text-gray-400"
                    value={values.aadharNumber}
                    style={{ fontSize: Platform.OS === "ios" ? normalizeFont(13) : normalizeFont(12) }}
                  />
                )}
                {!values.aadharNumber && (
                  <Text
                    style={{
                      position: "absolute",
                      left: 16,
                      top: 14,
                      fontSize: normalizeFont(12),
                      fontFamily: "nunito",
                      color: "#888888",
                    }}
                  >
                    XXXX XXXX XXXX
                  </Text>
                )}
              </View>
              {errors?.aadharNumber && touched?.aadharNumber && (
                <Text
                  style={{ fontSize: normalizeFont(10) }}
                  className="text-sm ml-2 font-nunito text-[#DE1616]"
                >
                  {errors.aadharNumber}
                </Text>
              )}
            </View>
            <View className="flex-row gap-x-5 justify-between">
              <View className="flex-1 gap-y-3">
                <Text
                  style={{ fontSize: normalizeFont(14) }}
                  className="text-[#252525] font-nunito"
                >
                  Gender *
                </Text>
                <Dropdown
                  data={genders}
                  style={{
                    borderRadius: 8,
                    backgroundColor: "#FFFFFF",
                    paddingHorizontal: 12,
                    paddingVertical: 14,
                  }}
                  placeholderStyle={{
                    color: "#888888", // placeholder text color
                    fontSize:
                      Platform.OS === "ios"
                        ? normalizeFont(13)
                        : normalizeFont(12),
                    fontFamily: "nunitoMedium",
                  }}
                  selectedTextStyle={{
                    color: "#252525", // selected value color
                    fontSize:
                      Platform.OS === "ios"
                        ? normalizeFont(13)
                        : normalizeFont(12),
                    fontFamily: "nunitoMedium",
                  }}
                  itemTextStyle={{
                    color: "#252525", // dropdown options color
                    fontSize:
                      Platform.OS === "ios"
                        ? normalizeFont(12)
                        : normalizeFont(12),
                    fontFamily: "nunitoMedium",
                  }}
                  containerStyle={{
                    marginTop: 8,
                    borderRadius: 6,
                  }}
                  labelField="gender"
                  valueField="value"
                  placeholder={!genderFocus ? "Select Gender" : ""}
                  value={values.gender}
                  onFocus={() => setGenderFocus(true)}
                  onBlur={() => setGenderFocus(false)}
                  onChange={(item) => {
                    setFieldValue("gender", item.value);
                    setGenderFocus(false);
                  }}
                />
                {errors?.gender && touched?.gender && (
                  <Text
                    style={{ fontSize: normalizeFont(10) }}
                    className="ml-2 font-nunito text-[#DE1616]"
                  >
                    {errors.gender}
                  </Text>
                )}
              </View>
              <View className="flex-1 gap-y-3">
                <Text
                  style={{ fontSize: normalizeFont(14) }}
                  className="text-[#252525] font-nunito"
                >
                  Date of Birth *
                </Text>

                {/* Input-like box */}
                <TouchableOpacity
                  onPress={() => setOpen(!open)}
                  style={{
                    borderRadius: 8,
                    backgroundColor: "#FFFFFF",
                    paddingHorizontal: 12,
                    paddingVertical: 14,
                    borderWidth: 1,
                    borderColor: "#ccc",
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      color: date ? "#252525" : "#888888",
                      fontSize:
                        Platform.OS === "ios"
                          ? normalizeFont(13)
                          : normalizeFont(12),
                      fontFamily: "nunitoMedium",
                    }}
                  >
                    {date ? dayjs(date).format("DD-MM-YYYY") : "dd-mm-yyyy"}
                  </Text>
                  <View className="opacity-85">
                    <SlotIcon size={16} color="#5F47FF" />
                  </View>
                </TouchableOpacity>
                {errors?.dob && touched?.dob && (
                  <Text
                    style={{ fontSize: normalizeFont(10) }}
                    className="ml-2 font-nunito text-[#DE1616]"
                  >
                    {errors.dob}
                  </Text>
                )}
              </View>
            </View>
            {/* Dropdown-style inline calendar */}
            {open && (
              <View className="bg-white rounded-md border border-gray-300 mt-2 p-2">
                <DateTimePicker
                  mode="single"
                  maxDate={dayjs()}
                  // disabledDates={(date) => dayjs(date).isAfter(dayjs(), "day")}
                  date={date ? dayjs(date) : undefined}
                  styles={{
                    selected: {
                      backgroundColor: "#5F47FF",
                      borderRadius: 6,
                    },
                    selected_label: {
                      color: "#FFFFFF",
                      fontFamily: "nunito",
                    },
                  }}
                  components={{
                    IconPrev: (
                      <Feather name="chevron-left" size={20} color="#5F47FF" />
                    ),
                    IconNext: (
                      <Feather name="chevron-right" size={20} color="#5F47FF" />
                    ),
                  }}
                  onChange={(params) => {
                    setDate(params.date);
                    setFieldValue(
                      "dob",
                      dayjs(params.date).format("YYYY-MM-DD")
                    );
                    setOpen(false);
                  }}
                />
              </View>
            )}
          </View>
          <View className="p-5 mt-8 gap-y-3 bg-[#ECEEFF] rounded-xl">
            <Text
              style={{ fontSize: normalizeFont(16) }}
              className="font-nunito-bold"
            >
              Professional Information
            </Text>
            <View className="w-full gap-y-3">
              <Text
                style={{ fontSize: normalizeFont(14) }}
                className="text-[#252525] font-nunito"
              >
                Qualification *
              </Text>
              <View className="flex-row items-center rounded-md bg-white">
                <TextInput
                  className="flex-1 px-4 py-4 font-nunito text-gray-800"
                  placeholder=""
                  placeholderTextColor={"#888888"}
                  style={{ fontSize: Platform.OS === "ios" ? normalizeFont(13) : normalizeFont(12) }}
                  value={values.qualification}
                  onChangeText={(text) => setFieldValue("qualification", text)}
                />
              </View>
              {errors?.qualification && touched?.qualification && (
                <Text
                  style={{ fontSize: normalizeFont(10) }}
                  className="ml-2 font-nunito text-[#DE1616]"
                >
                  {errors?.qualification}
                </Text>
              )}
            </View>
            <View className="flex-row gap-x-5 justify-between">
              <View className="flex-1 gap-y-3">
                <Text
                  style={{ fontSize: normalizeFont(14) }}
                  className="text-[#252525] font-nunito"
                >
                  Specialization *
                </Text>
                <View className="flex-row items-center rounded-md bg-white">
                  <TextInput
                    className="flex-1 px-4 py-4 font-nunito text-gray-800"
                    placeholder=""
                    value={values.specialization}
                    style={{ fontSize: Platform.OS === "ios" ? normalizeFont(13) : normalizeFont(12) }}
                    onChangeText={(text) =>
                      setFieldValue("specialization", text)
                    }
                  />
                </View>
                {errors?.specialization && touched?.specialization && (
                  <Text
                    style={{ fontSize: normalizeFont(10) }}
                    className="ml-2 font-nunito text-[#DE1616]"
                  >
                    {errors.specialization}
                  </Text>
                )}
              </View>
              <View className="flex-1 gap-y-3">
                <Text
                  style={{ fontSize: normalizeFont(14) }}
                  className="text-[#252525] font-nunito"
                >
                  Experience *
                </Text>
                <View className="flex-row items-center rounded-md bg-white">
                  <TextInput
                    className="flex-1 px-4 py-4 font-nunito text-gray-800"
                    placeholder=""
                    value={values.experience}
                    maxLength={2}
                    style={{ fontSize: Platform.OS === "ios" ? normalizeFont(13) : normalizeFont(12) }}
                    onChangeText={(text) => {
                      const sanitized = text.replace(/[^0-9]/g, "");
                      setFieldValue("experience", sanitized);
                      if (sanitized.length === 2) Keyboard.dismiss();
                    }}
                    keyboardType="number-pad"
                  />
                </View>
                {errors?.experience && touched?.experience && (
                  <Text
                    style={{ fontSize: normalizeFont(10) }}
                    className="ml-2 font-nunito text-[#DE1616]"
                  >
                    {errors?.experience}
                  </Text>
                )}
              </View>
            </View>
            {/* <View className="w-full gap-y-3">
              <Text
                style={{ fontSize: normalizeFont(14) }}
                className="text-[#252525] font-nunito"
              >
                Shift *
              </Text>
              <View className="flex-row gap-x-8">
                <View className="flex-row items-center gap-x-2">
                  <RadioButton.Android
                    onPress={() => {
                      setSelectedShift("day shift");
                      setFieldValue("shift", selectedShift);
                    }}
                    color="#5F47FF"
                    value="day shift"
                    status={
                      selectedShift === "day shift" ? "checked" : "unchecked"
                    }
                  />
                  <Text
                    style={{ fontSize: normalizeFont(12) }}
                    className="text-[#252525] font-nunito"
                  >
                    Day Shift
                  </Text>
                </View>
                <View className="flex-row items-center gap-x-2">
                  <RadioButton.Android
                    onPress={() => {
                      setSelectedShift("night shift");
                      setFieldValue("shift", selectedShift);
                    }}
                    color="#5F47FF"
                    value="night shift"
                    status={
                      selectedShift === "night shift" ? "checked" : "unchecked"
                    }
                  />
                  <Text
                    style={{ fontSize: normalizeFont(12) }}
                    className="text-[#252525] font-nunito"
                  >
                    Night Shift
                  </Text>
                </View>
              </View>
              {errors?.shift && touched?.shift && (
                <Text
                  style={{ fontSize: normalizeFont(10) }}
                  className="ml-2 font-nunito text-[#DE1616]"
                >
                  {errors?.shift}
                </Text>
              )}
            </View>
            <View className="w-full gap-y-3">
              <Text
                style={{ fontSize: normalizeFont(14) }}
                className="text-[#252525] font-nunito"
              >
                Preferred Working Hours *
              </Text>
              <Dropdown
                data={workingHours}
                style={{
                  borderRadius: 8,
                  backgroundColor: "#FFFFFF",
                  paddingHorizontal: 12,
                  paddingVertical: 14,
                }}
                placeholderStyle={{
                  color: "#252525", // placeholder text color
                  fontSize: normalizeFont(12),
                  fontFamily: "nunitoMedium",
                }}
                selectedTextStyle={{
                  color: "#252525", // selected value color
                  fontSize: normalizeFont(12),
                  fontFamily: "nunitoMedium",
                }}
                itemTextStyle={{
                  color: "#252525", // dropdown options color
                  fontSize: normalizeFont(12),
                  fontFamily: "nunitoMedium",
                }}
                containerStyle={{
                  marginTop: 8,
                  borderRadius: 6,
                }}
                labelField="label"
                valueField="value"
                placeholder={
                  values.preferredWorkingHours
                    ? `${values.preferredWorkingHours} Hrs`
                    : "Select working hours"
                }
                value={values.preferredWorkingHours}
                // onFocus={() => setSlotFocus(true)}
                // onBlur={() => setSlotFocus(false)}
                onChange={(item) => {
                  setFieldValue("preferredWorkingHours", item.value.toString());
                  // setSlotFocus(false);
                }}
              />
              {errors?.preferredWorkingHours &&
                touched?.preferredWorkingHours && (
                  <Text
                    style={{ fontSize: normalizeFont(10) }}
                    className="ml-2 font-nunito text-[#DE1616]"
                  >
                    {errors?.preferredWorkingHours}
                  </Text>
                )}
            </View> */}
            {/* {values?.preferredWorkingHours && (
                            <View className='bg-white rounded-md p-4 gap-y-4'>
                                <Text style={{ fontSize: normalizeFont(14) }} className="text-[#252525] font-nunito-medium">{fromWhere ? 'Select Time Slot' : 'Change Time Slot'}</Text>
                                <View className='gap-y-3 justify-between flex-row flex-wrap'>
                                    {slots?.length > 0 ? slots?.map((slot, idx) => (
                                        <TouchableOpacity disabled={(Object.keys(data).length > 0 && data?.time === slot) && !fromWhere} onPress={() => {
                                            setFieldValue('time', slot);
                                            setSelectedSlot(slot);
                                        }} key={idx} style={selectedSlot === slot && { borderColor: '#5F47FF', borderWidth: 1, backgroundColor: '#DDE0FF' }} className={`flex-row w-[48%] gap-x-2 bg-[#F6F6F6] items-center p-3 rounded-full ${(Object.keys(data).length > 0 && data?.time === slot) && !fromWhere ? "opacity-50 border" : ""}`}>
                                            <TimeIcon size={18} color={selectedSlot === slot ? '#5F47FF' : '#252525'} />
                                            <Text style={selectedSlot === slot ? { color: '#5F47FF', fontSize: normalizeFont(9) } : { color: '#252525', fontSize: normalizeFont(9) }} className='font-nunito flex-1'>{slot}</Text>
                                        </TouchableOpacity>
                                    )) : (
                                        <View className='flex-1 justify-center items-center'>
                                            <ActivityIndicator size={'large'} color={'#5F47FF'} />
                                        </View>
                                    )}

                                </View>
                                {errors?.time && touched?.time && (
                                    <Text style={{ fontSize: normalizeFont(10) }} className='ml-2 font-nunito text-[#DE1616]'>{errors.time}</Text>
                                )}
                            </View>
                        )} */}
            <View className="w-full gap-y-3">
              <Text
                style={{ fontSize: normalizeFont(14) }}
                className="text-[#252525] font-nunito"
              >
                Address *
              </Text>

              <View className="rounded-md bg-white">
                <TextInput
                  className="px-4 py-4 font-nunito text-[#252525]"
                  // placeholder="Enter your address"
                  value={values.address}
                  style={{ fontSize: Platform.OS === "ios" ? normalizeFont(13) : normalizeFont(12) }}
                  onChangeText={(text) => setFieldValue("address", text)}
                  multiline={true}
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>
              {errors?.address && touched?.address && (
                <Text
                  style={{ fontSize: normalizeFont(10) }}
                  className="ml-2 font-nunito text-[#DE1616]"
                >
                  {errors.address}
                </Text>
              )}
            </View>
            <View className="w-full gap-y-3">
              <Text
                style={{ fontSize: normalizeFont(14) }}
                className="text-[#252525] font-nunito"
              >
                Document *
              </Text>
              <TouchableOpacity
                onPress={pickDocument}
                className="bg-white flex-row gap-x-3 justify-center py-12 border border-dashed rounded-md items-center w-full"
              >
                <MaterialCommunityIcons
                  name="upload"
                  size={20}
                  color="#252525"
                />
                <Text
                  style={{ fontSize: normalizeFont(14) }}
                  className="text-[#252525] font-nunito"
                >
                  Upload here{" "}
                </Text>
              </TouchableOpacity>
              <Text
                style={{ fontSize: normalizeFont(12) }}
                className="text-[#4F4F4F] flex-1 font-nunito"
              >
                * File Format: JPG, PNG, PDF & DOCX{"\n"}* Recommended Size:
                10MB{"\n"}* Upload Documents: Aadhar card, qualification
                documents and nursing documents
              </Text>
            </View>
            {selectedDocs?.length > 0 &&
              !selectedDocs.includes(null) &&
              selectedDocs.map((doc, idx) => (
                <View
                  key={idx}
                  className="bg-white flex-row items-center justify-between rounded-md px-4 py-3"
                >
                  <View className="flex-row flex-1 gap-x-2 items-center mr-3">
                    <Ionicons
                      className="bg-[#5F47FF] p-2 rounded-full"
                      name="document"
                      size={15}
                      color="white"
                    />
                    <Text
                      style={{ fontSize: normalizeFont(12) }}
                      className="text-[#252525] font-nunito-medium flex-1"
                    >
                      {doc.name || doc}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => delDocument(idx)}>
                    <Entypo
                      style={{ flex: 1 }}
                      name="cross"
                      size={24}
                      color="red"
                    />
                  </TouchableOpacity>
                </View>
              ))}
            {documentError && (
              <Text
                style={{ fontSize: normalizeFont(10) }}
                className="ml-2 font-nunito text-[#DE1616]"
              >
                Select at least one document
              </Text>
            )}
            {imageError && (
              <Text
                style={{ fontSize: normalizeFont(10) }}
                className="text-center mt-2 font-nunito text-[#DE1616]"
              >
                Some required fields are missing !
              </Text>
            )}
          </View>
          {Object.keys(errors).length > 0 && (
            <Text className="text-red-500 text-sm self-center my-2">
              {errors[Object.keys(errors)[0]]}
            </Text>
          )}

          {fromWhere === "verification" ? (
            <View className="flex-row mx-6 gap-x-5 mt-8 mb-16">
              <TouchableOpacity
                onPress={() => {
                  resetForm();
                  setSelectedDocs([]);
                  setDate(null);
                  setOpen(false);
                }}
                className="bg-transparent flex-1 border border-[#5F47FF] rounded-md"
              >
                <Text
                  style={{ fontSize: normalizeFont(14) }}
                  className="text-[#5F47FF] font-nunito py-3 text-center"
                >
                  Clear
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={isLoading}
                onPress={handleSubmit}
                className="bg-[#5F47FF] flex-1 rounded-md"
              >
                <Text
                  style={{ fontSize: normalizeFont(14) }}
                  className="text-white font-nunito py-3 text-center"
                >
                  Submit
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              disabled={isLoading}
              onPress={handleSubmit}
              className="bg-[#5F47FF] flex-1 mx-6 mt-8 mb-20 rounded-md"
            >
              <Text
                style={{ fontSize: normalizeFont(14) }}
                className="text-white font-nunito py-3 text-center"
              >
                Update
              </Text>
            </TouchableOpacity>
          )}
          <ModableModal
            visible={visible}
            onSubmit={() => {
              setModalVisible(false);
              router.replace("(tabs)");
            }}
            title={"Your Details Are Submited"}
            description="Thank you! Your information has been received. Our team will review it and get back to you shortly."
            btnOneTitle="Ok"
          />
        </ScrollView>
      </KeyboardAvoidingView>
      <LoadingModal loadingModalVisible={isLoading} />
    </>
  );
};

export default MyProfile;
