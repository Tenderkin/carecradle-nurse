import { AntDesign } from '../../components/Icon';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Dimensions, Text, TouchableOpacity, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const Screens = () => {
    const [screen, setScreen] = useState(1);
    const { width } = Dimensions.get('window');
    const insets = useSafeAreaInsets();

    const normalizeFont = (size) => {
        const deviceBased = RFValue(size);
        return deviceBased * 0.9;
    };

    const screenContent = [
        {
            heading: "Welcome to\nCradlewell",
            subHeading: "Gentle Care for Your Little\nOn",
            imageSrc: require('../../assets/images/screen1.png')
        },
        {
            heading: "Manage Your\nShifts Easily",
            subHeading: "Control Your Schedule",
            imageSrc: require('../../assets/images/screen2.png')
        },
        {
            heading: "Get\nRecognized for\nGreat Care",
            subHeading: "Build Trust & Earn Rewards",
            imageSrc: require('../../assets/images/screen3.png')
        }
    ];

    const handleSkip = async () => {
        if (screen < screenContent.length) setScreen(screen + 1);
        else {
            await AsyncStorage.setItem('onboarding', 'DONE');
            router.replace("/(auth)")
        }
    }
    // console.log(screen);
    return (
        <LinearGradient colors={["#6488FF", "#5E49FE"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ paddingTop: insets.top, flex: 1, justifyContent: "space-evenly", paddingHorizontal: 24 }}>
            <TouchableOpacity onPress={async () => {
                await AsyncStorage.setItem('onboarding', 'DONE');
                router.replace('/(auth)');
            }}>
                <Text style={{ textAlign: 'right', fontSize: normalizeFont(16) }} className='text-white font-jakarta underline'>Skip</Text>
            </TouchableOpacity>
            <View>
                <Text style={{ fontSize: normalizeFont(36) }} className='text-white font-jakarta-semibold mb-2'>{screenContent[screen - 1].heading}</Text>
                <Text style={{ fontSize: normalizeFont(20) }} className='text-white font-jakarta-medium'>{screenContent[screen - 1].subHeading}</Text>
            </View>
            <Image contentFit='contain' style={{ height: width, width: width }} source={screenContent[screen - 1].imageSrc} />
            <View className='flex-row justify-end'>
                <TouchableOpacity onPress={handleSkip} className='border border-white p-2 rounded-full'>
                    <AntDesign name="arrowright" size={18} color="#FFFFFF" />
                </TouchableOpacity>
            </View>
        </LinearGradient>
    )
}

export default Screens