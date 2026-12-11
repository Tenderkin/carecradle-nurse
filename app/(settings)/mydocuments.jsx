import * as FileSystem from 'expo-file-system/legacy'; // SDK 54+: the old file API lives here
import { router, Stack } from 'expo-router';
import * as Sharing from 'expo-sharing';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { Platform, ScrollView, Text, View } from 'react-native';
import Toast from 'react-native-toast-message';
import LoadingModal from '../../components/modals/loading';
import ModableModal from '../../components/modals/modable';
import { BackHeader, Button, Card, EmptyState, IconButton, IconTile, M, T } from '../../components/ui';
import { AxiosServices } from '../../services/api';

const Mydocuments = () => {
    const [selected, setSelected] = useState(null);
    const [documents, setDocuments] = useState([]);
    const [visible, setModalVisible] = useState(false);
    const [isLoading, setIsLoading] = useState(true); // the list loads when the screen opens

    // Callers that reload show the spinner first (delete does); on opening it is already showing.
    const fetchDocuments = () => AxiosServices.request('/nurse/get-nurse-docs', 'GET')
        .then((res) => { if (res?.status === 200) setDocuments(res?.data?.document); },
            (err) => {
                console.log(err);
                Toast.show({ type: 'error', text1: err?.response?.data?.message || "Network Error" });
            })
        .finally(() => setIsLoading(false));

    useEffect(() => {
        fetchDocuments();
    }, []);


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
        } catch (err) {
            console.log(err)
            Toast.show({ type: 'error', text1: err?.response?.data?.message });
        }
    }
    console.log(documents);

    const hasDocs = !documents.includes(null) && documents.length > 0;

    return (
        <>
            <Stack.Screen options={{
                header: () => <BackHeader title="My Documents" onBack={() => router.back()} />,
                contentStyle: { backgroundColor: M.surface },
            }} />
            <View style={{ flex: 1, backgroundColor: M.surface }}>
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ rowGap: 12, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 50 }}>
                    {hasDocs ? documents?.map((doc, idx) => (
                        <Card key={idx} pad={0}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', columnGap: 16, paddingLeft: 16, paddingRight: 4, paddingVertical: 12 }}>
                                <IconTile name="file-text" tone="primary" />
                                <Text style={[T.bodyLarge, { flex: 1 }]} numberOfLines={2}>{doc.split('/').slice(-1)}</Text>
                                <IconButton name="delete" label="Delete document" color={M.error} onPress={() => {
                                    if (isLoading) return;
                                    setModalVisible(true);
                                    setSelected(idx);
                                }} />
                            </View>
                            <View style={{ flexDirection: 'row', columnGap: 8, paddingHorizontal: 16, paddingBottom: 12 }}>
                                <Button title="View" icon="eye" kind="soft" small onPress={() => handleView(doc)} />
                                <Button title="Download" icon="download" kind="outline" small onPress={() => handleDownload(doc)} />
                            </View>
                        </Card>
                    )) : (
                        <EmptyState icon="files" title="No Documents were uploaded." />
                    )}
                </ScrollView>
            </View>
            <ModableModal visible={visible} setModalVisible={setModalVisible} onSubmit={handleSubmit} title={'Are You Sure Want To Delete Documents'} description='Deleting will permanently remove the selected documents from the record.' btnOneTitle='Delete' btnTwoTitle='Cancel' />
            <LoadingModal loadingModalVisible={isLoading} />
        </>
    )
}

export default Mydocuments