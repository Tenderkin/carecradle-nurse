import * as Device from 'expo-device';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { Dimensions, Platform, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import LocationIcon from '../../assets/SVGs/location';

const { width } = Dimensions.get('screen');

const Tracking = () => {
    const [coordinates, setCoordinates] = useState(null);
    const [loading, setIsLoading] = useState(false);

    useEffect(() => {
        const getCurrentLocation = async () => {
            try {
                setIsLoading(true);
                if (Platform.OS === 'android' && !Device.isDevice) return;

                let { status } = await Location.requestForegroundPermissionsAsync();
                if (status !== "granted") {
                    console.log("Permission to access location denied");
                    return;
                }

                let location = await Location.getCurrentPositionAsync({});
                setCoordinates(location.coords);
            } catch (err) {
                console.log(err);
            } finally {
                setIsLoading(false);
            }
        };
        getCurrentLocation();
    }, []);

    if (loading || !coordinates) {
        return (
            <View>
                <Text>Map loading...</Text>
            </View>
        );
    }

    console.log(coordinates)

    return (
        <View className="flex-1">
            {coordinates && (
                <MapView
                    initialRegion={{
                        latitude: coordinates?.latitude,
                        longitude: coordinates?.longitude,
                        latitudeDelta: 0.01,
                        longitudeDelta: 0.01,
                    }}
                    style={{ width: width, height: "100%" }}
                >
                    <Marker
                        draggable
                        coordinate={{
                            latitude: coordinates?.latitude,
                            longitude: coordinates?.longitude,
                        }}
                    >
                        <LocationIcon size={24} color="#DE1616" />
                    </Marker>
                </MapView>
            )}
        </View>
    );
};

export default Tracking;