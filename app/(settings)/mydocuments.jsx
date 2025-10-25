import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import * as FileSystem from 'expo-file-system';
import { Image } from 'expo-image';
import { router, Stack } from 'expo-router';
import * as Sharing from 'expo-sharing';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { Dimensions, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import LoadingModal from '../../components/modals/loading';
import ModableModal from '../../components/modals/modable';
import { AxiosServices } from '../../services/api';

const Mydocuments = () => {
    const insets = useSafeAreaInsets();
    const [selected, setSelected] = useState(null);
    const [documents, setDocuments] = useState([]);
    const [visible, setModalVisible] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const { width } = Dimensions.get('window');

    const normalizeFont = (size) => {
        const deviceBased = RFValue(size);
        return deviceBased * 0.9;
    };

    useEffect(() => {
        fetchDocuments();
    }, []);

    const fetchDocuments = async () => {
        try {
            setIsLoading(true);
            const res = await AxiosServices.request('/nurse/get-nurse-docs', 'GET');
            if (res?.status === 200) setDocuments(res?.data?.document);
        } catch (err) {
            console.log(err);
            Toast.show({ type: 'error', text1: err?.response?.data?.message || "Network Error" });
        } finally {
            setIsLoading(false);
        }
    }

    // const handleLongPress = (id) => {
    //     if (!selected.includes(id)) {
    //         setSelected(prev => [...prev, id]);
    //     }
    // };

    // const handlePress = (id) => {
    //     if (selected.includes(id)) {
    //         setSelected(prev => prev.filter(item => item !== id));
    //     } else {
    //         if (!selected.includes(id) && selected.length > 0) {
    //             setSelected(prev => [...prev, id]);
    //         }
    //     }
    // };

    const handleSubmit = async () => {
        try {
            setIsLoading(true)
            const formdata = new FormData();
            formdata.append("documentIndex", selected);
            const res = await AxiosServices.request("/nurse/delete-nurse-docs", "POST", formdata);
            if (res?.status === 200) {
                Toast.show({ type: 'success', text1: 'Document deleted successfully' });
                setModalVisible(false);
                await fetchDocuments();
            }
        } catch (err) {
            Toast.show({ type: 'error', text1: err?.response?.data?.message || "Network Error" });
            console.log(err);
        } finally {
            setIsLoading(false);
        }
    };


    const handleView = async (url) => {
        try {
            await WebBrowser.openBrowserAsync(`${process.env.EXPO_PUBLIC_URL}${url}`);
        } catch (err) {
            Toast.show({ type: 'error', text1: err })
        }
    }

    const handleDownload = async (url) => {
        try {
            setIsLoading(true)
            const fileName = url.split('/').pop();
            const fileUri = FileSystem.documentDirectory + fileName;
            const { uri } = await FileSystem.downloadAsync(`${process.env.EXPO_PUBLIC_URL}${url}`, fileUri);


            if (Platform.OS === 'android') {
                const { StorageAccessFramework } = FileSystem;
                const permissions = await StorageAccessFramework.requestDirectoryPermissionsAsync();

                if (permissions.granted) {
                    const base64 = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });

                    const newUri = await StorageAccessFramework.createFileAsync(permissions.directoryUri, fileName, "application/octet-stream");

                    await FileSystem.writeAsStringAsync(newUri, base64, { encoding: FileSystem.EncodingType.Base64 });

                    Toast.show({ type: 'success', text1: 'Document saved successfully' });
                }
                else Toast.show({ type: 'info', text1: 'Please select a directory to save' });
            }
            if (Platform.OS === "ios") {
                if (!(await Sharing.isAvailableAsync())) {
                    Toast.show({ type: 'error', text1: "Sharing is not available on this device" });
                    return;
                }

                await Sharing.shareAsync(uri);
            }
             setIsLoading(false)
        } catch (err) {
            console.log(err)
            Toast.show({ type: 'error', text1: err?.response?.data?.message });
        }
        finally {
            setIsLoading(false)
        }
    }
    console.log(documents);

    return (
        <>
            <Stack.Screen options={{
                header: () => (
                    <View className='flex-row mx-6 justify-between items-center' style={{ paddingTop: Platform.OS === 'android' ? insets.top + 30 : insets.top }}>
                        <View className="flex-row items-center gap-x-6">
                            <TouchableOpacity onPress={() => router.back()} className=" bg-[#ECEEFF] rounded-full p-2">
                                <Feather name="chevron-left" size={24} color="#5F47FF" />
                            </TouchableOpacity>
                            <Text style={{ fontSize: normalizeFont(16) }} className='text-[#252525] font-nunito-medium'>My Documents</Text>
                        </View>
                    </View>
                )
            }} />
            <View className='flex-1 mt-2' >
                <ScrollView showsVerticalScrollIndicator={false} className='mx-6 mt-3' contentContainerStyle={{ rowGap: 12, paddingBottom: 50, flex: (documents.includes(null) || documents?.length === 0) && 1 }}>
                    {!documents.includes(null) && documents.length > 0 ? documents?.map((doc, idx) => (
                        <View key={idx} className='bg-white flex-row items-center justify-between rounded-xl p-4'>
                            <View className='flex-row items-start gap-x-3 '>
                                <View className='items-center bg-[#5F47FF] rounded-full p-2'>
                                    <Ionicons name="document" size={13} color="white" />
                                </View>
                                <View className='flex justify-between gap-y-1'>
                                    <Text style={{ fontSize: normalizeFont(12) }} className='text-[#252525] font-nunito font-medium'>{doc.split('/').slice(-1)}</Text>
                                    <View className='flex-row gap-x-5'>
                                        <Text style={{ fontSize: normalizeFont(12) }} onPress={() => handleView(doc)} className='text-[#252525] font-nunito underline'>View</Text>
                                        <Text style={{ fontSize: normalizeFont(12) }} onPress={() => handleDownload(doc)} className='text-[#252525] font-nunito underline'>Download</Text>
                                    </View>
                                </View>
                            </View>
                            <TouchableOpacity disabled={isLoading} onPress={() => {
                                setModalVisible(true);
                                setSelected(idx);
                            }}>
                                <MaterialIcons name="delete" size={24} color="black" />
                            </TouchableOpacity>
                        </View>
                    )) : (
                        <View className="flex-1 justify-center items-center">
                            <Image source={require('../../assets/images/no_schedule.png')} style={{ width: width * 0.5, height: width * 0.5 }} />
                            <Text style={{ fontSize: normalizeFont(14) }} className='text-[#252525] font-nunito-medium my-5'>No Documents were uploaded.</Text>
                        </View>
                    )}
                </ScrollView>

            </View>
            <ModableModal visible={visible} setModalVisible={setModalVisible} onSubmit={handleSubmit} title={'Are You Sure Want To Delete Documents'} description='Deleting will permanently remove the selected documents from the record.' btnOneTitle='Delete' btnTwoTitle='Cancel' />
            <LoadingModal loadingModalVisible={isLoading} />
        </>
    )
}

export default Mydocuments