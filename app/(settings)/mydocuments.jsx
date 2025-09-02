import Feather from '@expo/vector-icons/Feather';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import SlotIcon from '../../assets/SVGs/slot';
import ModableModal from '../../components/modals/modable';
import { AxiosServices } from '../../services/api';

const Mydocuments = () => {
    const insets = useSafeAreaInsets();
    const [selected, setSelected] = useState([]);
    const [documents, setDocuments] = useState([]);
    const [visible, setModalVisible] = useState(false);

    useEffect(() => {
        const fetchDocuments = async () => {
            const res = await AxiosServices.request('/nurse/get-nurse-docs', 'GET');
            if (res?.status === 200) setDocuments(res?.data?.document);
        }
        fetchDocuments();
    }, [])

    const handleLongPress = (id) => {
        if (!selected.includes(id)) {
            setSelected(prev => [...prev, id]);
        }
    };

    const handlePress = (id) => {
        if (selected.includes(id)) {
            setSelected(prev => prev.filter(item => item !== id));
        } else {
            if (!selected.includes(id) && selected.length > 0) {
                setSelected(prev => [...prev, id]);
            }
        }
    };

    const handleSubmit = async () => {
        try {
            const formdata = new FormData();
            const res = await AxiosServices.request('/nurse/delete-nurse-docs', 'POST')
        } catch (err) {
            console.log(err);
        }
    }

    // console.log(documents)

    return (
        <>
            <Stack.Screen options={{
                header: () => (
                    <View className='flex-row mx-6 justify-between items-center' style={{ paddingTop: insets.top + 30 }}>
                        <View className="flex-row items-center gap-x-6">
                            <TouchableOpacity onPress={() => router.back()} className=" bg-[#ECEEFF] rounded-full p-2">
                                <Feather name="chevron-left" size={24} color="#5F47FF" />
                            </TouchableOpacity>
                            <Text className='text-[#252525] text-xl font-medium'>My Documents</Text>
                        </View>
                        {selected.length > 0 && (
                            <TouchableOpacity onPress={() => setModalVisible(true)}>
                                <MaterialIcons name="delete" size={24} color="black" />
                            </TouchableOpacity>
                        )}
                    </View>
                )
            }} />
            <View className='mx-6 mt-6 gap-y-4'>
                {documents.map((doc, idx) => (
                    <Pressable key={idx} onPress={() => handlePress(idx)} onLongPress={() => handleLongPress(idx)} style={{ backgroundColor: selected.includes(idx) ? '#ECEEFF' : '#FFFFFF' }} className='flex-row items-start gap-x-3 rounded-xl p-3'>
                        <View className='items-center bg-[#5F47FF] rounded-full p-3'>
                            <SlotIcon color="#FFFFFF" />
                        </View>
                        <View className='flex justify-between gap-y-1'>
                            <Text className='text-[#252525] font-medium'>{doc.split('/').slice(-1)}</Text>
                            <View className='flex-row gap-x-5'>
                                <Text className='text-[#252525] underline'>View</Text>
                                <Text className='text-[#252525] underline'>Download</Text>
                            </View>
                        </View>
                    </Pressable>
                ))}
            </View>
            <ModableModal visible={visible} setModalVisible={setModalVisible} onSubmit={handleSubmit} title={'Are You Sure Want To Delete Documents'} btnOneTitle='Delete' btnTwoTitle='Cancel' />
        </>
    )
}

export default Mydocuments