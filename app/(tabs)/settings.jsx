// Profile: the nurse's name and Cradlewell ID (from the Cradlewell server), her account screens, support and policies, Log out.
import { Feather } from '../../components/Icon';
import Constants from "expo-constants";
import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Linking, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useCradlewellVisits } from '../../components/CradlewellVisits';
import ModableModal from '../../components/modals/modable';
import { C, fs, ScreenHeader } from '../../components/ui';
import { useAuth } from '../../context/authcontext';
import { AxiosServices } from '../../services/api';

function Rows({ items }) {
    return (
        <View className="bg-white rounded-2xl px-4 border" style={{ borderColor: C.border }}>
            {items.map(([icon, label, onPress], i) => (
                <TouchableOpacity key={label} onPress={onPress} className="flex-row items-center gap-x-4 py-4"
                    style={i < items.length - 1 ? { borderBottomWidth: 1, borderBottomColor: C.border } : null}>
                    <Feather name={icon} size={20} color={C.blue} />
                    <Text style={{ fontSize: fs(15), color: C.text }} className="font-jakarta flex-1">{label}</Text>
                    <Feather name="chevron-right" size={18} color={C.muted} />
                </TouchableOpacity>
            ))}
        </View>
    );
}

export default function Profile() {
    const { nurseLogout } = useAuth();
    const { data } = useCradlewellVisits();
    const [logoutOpen, setLogoutOpen] = useState(false);
    const [help, setHelp] = useState({});
    const [photo, setPhoto] = useState(null);
    const version = Constants.expoConfig?.version ?? '1.0.0';
    const nurse = data?.nurse;
    const initials = (nurse?.name ?? '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

    useFocusEffect(useCallback(() => {
        AxiosServices.request('/nurse/get-settings', 'GET').then((r) => setHelp(r?.data ?? {})).catch(() => { });
        AxiosServices.request('/nurse/get-nurse', 'GET').then((r) => setPhoto(r?.data?.profile?.image ?? null)).catch(() => { });
    }, []));

    const logout = async () => {
        setLogoutOpen(false);
        await nurseLogout();
        router.replace('/loggedout');
    };
    const policy = (headerTxt) => () => router.navigate({ pathname: '/otherinfo', params: { headerTxt } });

    return (
        <View className="flex-1" style={{ backgroundColor: C.page }}>
            <ScreenHeader title="Profile" />
            <ScrollView contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
                <View className="mx-5 gap-y-5">
                    <View className="bg-white rounded-2xl py-6 px-4 items-center gap-y-2 border" style={{ borderColor: C.border }}>
                        {photo ? (
                            <Image contentFit="cover" style={{ height: 84, width: 84, borderRadius: 42 }} source={{ uri: `${process.env.EXPO_PUBLIC_URL}${photo}` }} />
                        ) : (
                            <View style={{ height: 84, width: 84, borderRadius: 42, backgroundColor: C.lavender }} className="items-center justify-center">
                                <Text style={{ fontSize: fs(24), color: C.blue }} className="font-jakarta-semibold">{initials || '?'}</Text>
                            </View>
                        )}
                        <Text style={{ fontSize: fs(20), color: C.text }} className="font-jakarta-bold">{nurse?.name ?? ' '}</Text>
                        <Text style={{ fontSize: fs(13), color: C.muted }} className="font-jakarta">Newborn Care Nurse{nurse?.id ? ` · ${nurse.id}` : ''}</Text>
                        {nurse && (
                            <View className="flex-row items-center gap-x-1">
                                <Feather name="shield" size={14} color={C.green} />
                                <Text style={{ fontSize: fs(12), color: C.green }} className="font-jakarta-medium">Verified nurse</Text>
                            </View>
                        )}
                    </View>

                    <Text style={{ fontSize: fs(17), color: C.text }} className="font-jakarta-semibold">My account</Text>
                    <Rows items={[
                        ['user', 'Personal details', () => router.navigate('/myprofile')],
                        ['file-text', 'My documents', () => router.navigate('/mydocuments')],
                        ['calendar', 'Leave requests', () => router.navigate({ pathname: '/attendance', params: { tab: 'Leaves' } })],
                    ]} />

                    <Text style={{ fontSize: fs(17), color: C.text }} className="font-jakarta-semibold">Support & policies</Text>
                    <Rows items={[
                        ['headphones', 'Help & Support', () => router.navigate({ pathname: '/contact', params: { phoneNumber: help?.contactSupport, email: help?.emailSupport } })],
                        ['shield', 'Terms & Conditions', policy('Terms & Conditions')],
                        ['lock', 'Privacy Policy', policy('Privacy Policies')],
                    ]} />

                    <TouchableOpacity onPress={() => setLogoutOpen(true)} className="rounded-xl flex-row items-center justify-center gap-x-2 py-3 border" style={{ borderColor: '#C34C58' }}>
                        <Feather name="log-out" size={18} color="#C34C58" />
                        <Text style={{ fontSize: fs(15), color: '#C34C58' }} className="font-jakarta-bold">Log out</Text>
                    </TouchableOpacity>
                    <View className="items-center gap-y-1">
                        <Text style={{ fontSize: fs(11), color: C.muted }} className="font-jakarta">Cradlewell Nurse · Version {version}</Text>
                        <TouchableOpacity onPress={() => Linking.openURL('https://analogueitsolutions.com/')}>
                            <Text style={{ fontSize: fs(10), color: C.muted }} className="font-jakarta">Developed by <Text style={{ color: C.blue }} className="underline">Analogue IT Solutions</Text></Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
            <ModableModal visible={logoutOpen} setModalVisible={setLogoutOpen} onSubmit={logout} title='Log out?' description="You will need your mobile number and a code to sign in again." btnOneTitle='Log out' btnTwoTitle='Cancel' />
        </View>
    );
}
