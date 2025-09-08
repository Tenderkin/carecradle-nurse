import { Ionicons } from "@expo/vector-icons";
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
        {/* Origin Marker */}
        <Marker coordinate={origin}>
          <Ionicons name="location" size={32} color="red" />
        </Marker>

        {/* Destination Marker */}
        <Marker coordinate={destination}>
          <Ionicons name="location-sharp" size={32} color="purple" />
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
      <View className="absolute bottom-5 left-4 right-4 bg-white p-4 rounded-2xl shadow-lg">
        <View className="flex-row items-center space-x-3">
          <Ionicons name="person-circle" size={36} color="purple" />
          <View>
            <Text className="font-bold text-lg">User Name</Text>
            <Text className="text-gray-500">Lorem ipsum dolor sit amet.</Text>
          </View>
        </View>

        {/* Contact row */}
        <View className="flex-row mt-3 items-center justify-between">
          <Text className="text-gray-600">Text</Text>
          <View className="flex-row space-x-4">
            <Ionicons name="chatbubble-ellipses" size={24} color="purple" />
            <Ionicons name="call" size={24} color="green" />
          </View>
        </View>
      </View>

    </View>
  );
};

export default Tracking;
