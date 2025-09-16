import Feather from '@expo/vector-icons/Feather';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import * as Device from "expo-device";
import * as Location from "expo-location";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Dimensions, Linking, Platform, Text, TouchableOpacity, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import MapViewDirections from "react-native-maps-directions";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import LocationIcon from "../../assets/SVGs/location";
import NurseLocationIcon from "../../assets/SVGs/nurselocation";
import UserIcon from "../../assets/SVGs/user";

// ✅ If you’re using .env

// ✅ If you’re using app.config.js / app.json
// import Constants from "expo-constants";
// const GOOGLE_MAPS_APIKEY = Constants.expoConfig?.extra?.GOOGLE_MAPS_APIKEY;

const { width } = Dimensions.get("screen");

const Tracking = () => {
    const insets = useSafeAreaInsets();
    const [coordinates, setCoordinates] = useState(null);
    const [loading, setIsLoading] = useState(false);
    const { userName, phoneNumber, latitude, longitude } = useLocalSearchParams();

    useEffect(() => {
        const getCurrentLocation = async () => {
            try {
                setIsLoading(true);

                // Prevent running on emulator without location
                if (Platform.OS === "android" && !Device.isDevice) return;

                let { status } = await Location.requestForegroundPermissionsAsync();
                if (status !== "granted") {
                    console.log("Permission to access location denied");
                    return;
                }

                let location = await Location.getCurrentPositionAsync({});
                setCoordinates(location.coords);
            } catch (err) {
                console.log("Location error:", err);
            } finally {
                setIsLoading(false);
            }
        };

        getCurrentLocation();
    }, []);

    if (loading || !coordinates || !latitude || !longitude) {
        return (
            <View className="flex-1 items-center justify-center">
                <ActivityIndicator size={'large'} color={'#5F47FF'} />
            </View>
        );
    }

    const origin = {
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
    };

    const destination = {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
    };

    // console.log(latitude, longitude);

    return (
        <>
            <View className="flex-1 relative">
                <View className='flex-row absolute z-50 top-0 left-0 mx-6 bg-transparent justify-between items-center'
                    style={{ paddingTop: Platform.OS === 'android' ? insets.top + 30 : insets.top }}
                >
                    <View className="flex-row items-center gap-x-6">
                        <TouchableOpacity onPress={() => router.back()} className=" bg-[#ECEEFF] rounded-full p-2">
                            <Feather name="chevron-left" size={24} color="#5F47FF" />
                        </TouchableOpacity>
                    </View>
                </View>
                <MapView
                    initialRegion={{
                        latitude: origin?.latitude,
                        longitude: origin?.longitude,
                        latitudeDelta: 0.01,
                        longitudeDelta: 0.01,
                    }}
                    style={{ width, height: "100%" }}
                >
                    {/* Origin Marker */}
                    <Marker anchor={{ x: 0.5, y: 1 }} coordinate={origin}>
                        <NurseLocationIcon size={24} color="#5F47FF" />
                    </Marker>

                    {/* Destination Marker */}
                    <Marker anchor={{ x: 0.5, y: 1 }} coordinate={destination}>
                        <LocationIcon size={24} color="#DE1616" />
                    </Marker>

                    {/* Directions / Polyline */}
                    <MapViewDirections
                        origin={origin}
                        destination={destination}
                        apikey={"AIzaSyC9OcC9fR44l7EN2rZAcyfMihus-mPu_dQ"}
                        strokeWidth={4}
                        strokeColor="#4a90e2"
                    />
                </MapView>

                {/* Floating User Details Card */}
                <View className="absolute bottom-12 bg-white px-6 py-4 left-4 right-4 rounded-2xl shadow-lg">
                    <Text className='text-lg font-nunito-medium mb-2'>User Details</Text>
                    <View className='flex-row gap-x-3 rounded-xl items-start bg-[#5F47FF] py-4 px-8'>
                        <UserIcon color="#FFFFFF" />
                        <View className='gap-y-5 flex-1'>
                            <View>
                                <Text className='text-white text-lg font-nunito-medium'>{userName}</Text>
                                <Text className='text-white font-nunito text-sm'>Lorem ipsum dolor sit amet consectetur.</Text>
                            </View>
                            <View className='flex-row gap-x-4 justify-between items-center'>
                                <Text className='bg-white font-nunito text-[#252525] flex-1 rounded-full py-2 px-6'>{phoneNumber}</Text>
                                <TouchableOpacity onPress={() => Linking.openURL(`tel:${phoneNumber}`)}>
                                    <MaterialIcons name="phone" size={20} color="#FFFFFF" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </View>

            </View>
        </>
    );
};

export default Tracking;
