import * as Device from "expo-device";
import * as Location from "expo-location";
import { useEffect, useState } from "react";
import { Dimensions, Platform, Text, View } from "react-native";
import MapView from "react-native-maps";
import MapViewDirections from "react-native-maps-directions";

// ✅ If you’re using .env

// ✅ If you’re using app.config.js / app.json
// import Constants from "expo-constants";
// const GOOGLE_MAPS_APIKEY = Constants.expoConfig?.extra?.GOOGLE_MAPS_APIKEY;

const { width } = Dimensions.get("screen");

const Tracking = () => {
    const [coordinates, setCoordinates] = useState(null);
    const [loading, setIsLoading] = useState(false);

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

    if (loading || !coordinates) {
        return (
            <View className="flex-1 items-center justify-center">
                <Text>Map loading...</Text>
            </View>
        );
    }

    const origin = {
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
    };

    // Example: destination 0.01 offset
    const destination = {
        latitude: coordinates.latitude + 0.01,
        longitude: coordinates.longitude + 0.01,
    };

    return (
        <View className="flex-1">
            <MapView
                initialRegion={{
                    latitude: origin.latitude,
                    longitude: origin.longitude,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                }}
                style={{ width, height: "100%" }}
            >
                <MapViewDirections
                    origin={origin}
                    destination={destination}
                    apikey={"AIzaSyC9OcC9fR44l7EN2rZAcyfMihus-mPu_dQ"}
                    strokeWidth={4}
                    strokeColor="blue"
                />
            </MapView>
            <View className='bg-white p-3 rounded-xl'>
                <Text>User Details</Text>
                <View className='bg-[#5F47FF] p-2 rounded-md'>
                    <View>
                        <Text>User Name</Text>
                        <Text>Lorem ipsum dolor sit amet consectetur.</Text>
                        <View></View>
                    </View>
                </View>
            </View>
        </View>
    );
};

export default Tracking;
