// Attendance. Attendance: this month from the Cradlewell server: completed shifts (both PINs confirmed), hours between
// check-in and check-out, late arrivals, leave days, and a line per visit. Leave: this app's server's leave requests.
import { Feather } from '../../components/Icon';
import { MaterialCommunityIcons } from '../../components/Icon';
import dayjs from 'dayjs';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import LeaveCard from '../../components/LeaveCard';
import { C, fs, isLate, LATE_AFTER_MIN, ScreenHeader, useMonth, workedMin } from '../../components/ui';
import { fmtTime } from '../../components/VisitCard';
import { AxiosServices } from '../../services/api';

const two = (n) => String(n).padStart(2, '0');
const hours = (m) => (m % 60 ? `${Math.floor(m / 60)}h ${two(m % 60)}m` : `${m / 60}h`);

function Stat({ icon, label, value, colour, bg }) {
    return (
        <View className="rounded-2xl p-4 gap-y-2" style={{ width: '48%', backgroundColor: bg }}>
            <MaterialCommunityIcons name={icon} size={22} color={colour} />
            <Text style={{ fontSize: fs(26), color: colour }} className="font-jakarta-semibold">{value}</Text>
            <Text style={{ fontSize: fs(13), color: colour }} className="font-jakarta">{label}</Text>
        </View>
    );
}

// The line under the day: what happened that day.
function line(v, today) {
    const late = isLate(v) ? ' · Late arrival' : '';
    if (!v.checkedInAt) return v.date >= today ? 'Awaiting check-in' : 'No check-in';
    if (!v.checkedOutAt) return `Checked in ${fmtTime(v.checkedInAt)}${late}${v.date < today ? ' · No check-out' : ''}`;
    return `${fmtTime(v.checkedInAt)} – ${fmtTime(v.checkedOutAt)}${late || ' · On time'}`;
}

function Records() {
    const [month] = useState(dayjs().format('YYYY-MM'));
    const { data, error, load } = useMonth(month);
    const [refreshing, setRefreshing] = useState(false);
    const today = data?.now?.date ?? dayjs().format('YYYY-MM-DD');
    const first = dayjs(`${month}-01`);
    // Only days that have started: future visits are not records yet.
    const past = (data?.visits ?? []).filter((v) => v.date <= today);
    const done = past.filter((v) => v.checkedInAt && v.checkedOutAt);
    const late = past.filter(isLate).length;
    const end = first.endOf('month').format('YYYY-MM-DD');
    const leaveDays = (data?.leaves ?? []).filter((l) => l.kind === 'leave').reduce((n, l) => {
        const a = l.from > `${month}-01` ? l.from : `${month}-01`;
        const b = l.to < end ? l.to : end;
        return n + Math.max(0, dayjs(b).diff(dayjs(a), 'day') + 1);
    }, 0);

    const onRefresh = useCallback(() => { setRefreshing(true); load().finally(() => setRefreshing(false)); }, [load]);

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.blue} colors={[C.blue]} />}>
            <View className="gap-y-4">
                <Text style={{ fontSize: fs(19), color: C.text }} className="font-jakarta-semibold">{first.format('MMMM YYYY')}</Text>
                {!data && !error && <ActivityIndicator size="large" color={C.blue} />}
                {!data && !!error && <Text style={{ fontSize: fs(12) }} className="text-center text-[#C34C58] font-jakarta">{error}</Text>}
                {data && (
                    <>
                        <View className="flex-row flex-wrap justify-between gap-y-3">
                            <Stat icon="calendar-check-outline" label="Completed shifts" value={two(done.length)} colour={C.green} bg={C.greenBg} />
                            <Stat icon="clock-outline" label="Recorded hours" value={hours(done.reduce((m, v) => m + workedMin(v), 0))} colour={C.blue} bg={C.lavender} />
                            <Stat icon="clock-alert-outline" label="Late arrivals" value={two(late)} colour={C.amber} bg={C.amberBg} />
                            <Stat icon="calendar-minus" label="Approved leave days" value={two(leaveDays)} colour={C.blue} bg={C.purpleBg} />
                        </View>
                        <Text style={{ fontSize: fs(19), color: C.text }} className="font-jakarta-semibold mt-2">Daily records</Text>
                        {past.length === 0 && <Text style={{ fontSize: fs(13), color: C.muted }} className="font-jakarta">No visits in this month yet.</Text>}
                        {[...past].reverse().map((v) => (
                            <TouchableOpacity key={`${v.bookingId}|${v.date}`} onPress={() => router.navigate({ pathname: '/slots', params: { date: v.date } })}
                                className="flex-row items-center bg-white rounded-2xl p-4 gap-x-4 border" style={{ borderColor: C.border }}>
                                <View style={{ width: 54, height: 54, borderRadius: 12, backgroundColor: C.lavender }} className="items-center justify-center">
                                    <Text style={{ fontSize: fs(16), color: C.blue }} className="font-jakarta-semibold">{v.date.slice(8)}</Text>
                                    <Text style={{ fontSize: fs(12), color: C.muted }} className="font-jakarta">{dayjs(v.date).format('MMM').toUpperCase()}</Text>
                                </View>
                                <View className="flex-1 gap-y-1">
                                    <Text style={{ fontSize: fs(16), color: C.text }} className="font-jakarta-semibold">{dayjs(v.date).format('dddd')}</Text>
                                    <Text style={{ fontSize: fs(14), color: C.muted }} className="font-jakarta">{line(v, today)}</Text>
                                </View>
                                <Feather name="chevron-right" size={18} color={C.blue} />
                            </TouchableOpacity>
                        ))}
                        <Text style={{ fontSize: fs(13), color: C.muted }} className="font-jakarta">
                            Attendance records for this month. A shift is completed when both PINs are confirmed; late is more than {LATE_AFTER_MIN} minutes after the start.
                        </Text>
                    </>
                )}
            </View>
        </ScrollView>
    );
}

function Leaves() {
    const [leaves, setLeaves] = useState(null);
    const [error, setError] = useState(null);
    const load = useCallback(async () => {
        try {
            const r = await AxiosServices.request('/nurse/get-nurse-leaves', 'GET');
            setLeaves(r?.data?.leaves ?? []);
            setError(null);
        } catch (e) {
            setLeaves([]);
            setError(e?.response?.status === 404 ? null : (e?.response?.data?.message || 'Could not load your leave requests.'));
        }
    }, []);
    useFocusEffect(useCallback(() => { load(); }, [load]));
    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
            <View className="gap-y-4">
                <TouchableOpacity onPress={() => router.navigate('/leaverequest')} style={{ backgroundColor: C.button }} className="rounded-xl flex-row items-center justify-center gap-x-2 py-3">
                    <Feather name="plus" size={18} color="#FFFFFF" />
                    <Text style={{ fontSize: fs(14) }} className="text-[#FFFFFF] font-jakarta-bold">Apply for leave</Text>
                </TouchableOpacity>
                {leaves === null && <ActivityIndicator size="large" color={C.blue} />}
                {!!error && <Text style={{ fontSize: fs(12) }} className="text-center text-[#C34C58] font-jakarta">{error}</Text>}
                {leaves?.length === 0 && !error && <Text style={{ fontSize: fs(12), color: C.muted }} className="text-center font-jakarta">No leave requests yet.</Text>}
                {[...(leaves ?? [])].sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf()).map((l, i) => <LeaveCard key={i} data={l} />)}
            </View>
        </ScrollView>
    );
}

export default function Attendance() {
    const params = useLocalSearchParams(); // tab=Leaves when opened from Profile > Leave requests
    const [tab, setTab] = useState('Attendance');
    useEffect(() => { if (params.tab) setTab(params.tab === 'Leaves' || params.tab === 'Leave' ? 'Leave' : 'Attendance'); }, [params.tab]);
    return (
        <View className="flex-1" style={{ backgroundColor: C.page }}>
            <ScreenHeader title="Attendance" />
            <View className="mx-5 flex-1 gap-y-5">
                <View className="flex-row rounded-2xl p-1" style={{ backgroundColor: C.track }}>
                    {['Attendance', 'Leave'].map((t) => (
                        <TouchableOpacity key={t} onPress={() => setTab(t)} className="flex-1 rounded-xl py-3 items-center" style={{ backgroundColor: tab === t ? '#fff' : 'transparent' }}>
                            <Text style={{ fontSize: fs(15), color: tab === t ? C.blue : C.muted }} className="font-jakarta-semibold">{t}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
                <View className="flex-1">{tab === 'Attendance' ? <Records /> : <Leaves />}</View>
            </View>
        </View>
    );
}
