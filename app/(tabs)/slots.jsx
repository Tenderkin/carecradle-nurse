// Schedule: a month calendar of this nurse's Cradlewell visits (assigned, completed = both PINs confirmed, leave)
// and the chosen day's visit below. Check in / Check out is on Home. The calendar icon picks another month.
import { Feather } from '../../components/Icon';
import dayjs from 'dayjs';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { backupLabel, C, fs, onLeave, ScreenHeader, useMonth } from '../../components/ui';
import { fmtTime } from '../../components/VisitCard';

const WD = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const done = (v) => !!(v?.checkedInAt && v?.checkedOutAt);

function Calendar({ month, setMonth, sel, setSel, visits, leaves, today }) {
    const [picking, setPicking] = useState(false);
    const first = dayjs(`${month}-01`);
    const lead = (first.day() + 6) % 7; // Monday first
    const cells = [...Array(lead).fill(null), ...Array.from({ length: first.daysInMonth() }, (_, i) => first.add(i, 'day').format('YYYY-MM-DD'))];
    const months = [-2, -1, 0, 1, 2].map((k) => dayjs(`${today.slice(0, 7)}-01`).add(k, 'month').format('YYYY-MM'));
    return (
        <View className="bg-white rounded-2xl p-4 border" style={{ borderColor: C.border }}>
            <View className="flex-row items-center justify-between mb-3">
                <Text style={{ fontSize: fs(18), color: C.text }} className="font-jakarta-semibold">{first.format('MMMM YYYY')}</Text>
                <TouchableOpacity accessibilityLabel="Choose a month" onPress={() => setPicking((p) => !p)} className="p-1">
                    <Feather name="calendar" size={20} color={C.blue} />
                </TouchableOpacity>
            </View>
            {picking && (
                <View className="flex-row flex-wrap gap-2 mb-3">
                    {months.map((m) => (
                        <TouchableOpacity key={m} onPress={() => { setMonth(m); setPicking(false); }} className="rounded-full px-3 py-1"
                            style={{ backgroundColor: m === month ? C.button : C.lavender }}>
                            <Text style={{ fontSize: fs(12), color: m === month ? C.buttonText : C.blue }} className="font-jakarta-medium">{dayjs(`${m}-01`).format('MMM YYYY')}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            )}
            <View className="flex-row flex-wrap">
                {WD.map((d, i) => (
                    <View key={`w${i}`} style={{ width: `${100 / 7}%` }} className="items-center pb-2">
                        <Text style={{ fontSize: fs(13), color: C.muted }} className="font-jakarta">{d}</Text>
                    </View>
                ))}
                {cells.map((d, i) => {
                    if (!d) return <View key={`e${i}`} style={{ width: `${100 / 7}%` }} />;
                    const v = visits.find((x) => x.date === d);
                    const leave = !v && onLeave(leaves, d);
                    const selected = d === sel;
                    const bg = done(v) ? C.greenBg : v ? C.lavender : leave ? C.leaveBg : selected ? C.soft : 'transparent';
                    const fg = done(v) ? C.green : v ? C.blue : leave ? C.leave : C.muted;
                    return (
                        <View key={d} style={{ width: `${100 / 7}%`, padding: 3 }}>
                            <TouchableOpacity onPress={() => setSel(d)}
                                style={{ backgroundColor: bg, height: 44, borderRadius: 12, borderWidth: selected ? 1 : 0, borderColor: C.selBorder }}
                                className="items-center justify-center"
                                accessibilityLabel={`${dayjs(d).format('D MMMM')}${done(v) ? ', completed' : v ? ', visit' : leave ? ', leave' : ''}`}>
                                <Text style={{ fontSize: fs(15), color: fg }} className={v || leave || d === today ? 'font-jakarta-semibold' : 'font-jakarta'}>{Number(d.slice(8))}</Text>
                                {(v || leave) && <View style={{ width: 4, height: 4, borderRadius: 2, marginTop: 2, backgroundColor: done(v) ? C.dotDone : v ? '#5E49FE' : C.dotLeave }} />}
                            </TouchableOpacity>
                        </View>
                    );
                })}
            </View>
            <View className="flex-row justify-center gap-x-5 mt-3">
                {[['Assigned', C.dotAssigned], ['Completed', C.dotDone], ['Leave', C.dotLeave]].map(([k, c]) => (
                    <View key={k} className="flex-row items-center gap-x-2">
                        <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: c }} />
                        <Text style={{ fontSize: fs(13), color: C.muted }} className="font-jakarta">{k}</Text>
                    </View>
                ))}
            </View>
        </View>
    );
}

// The chosen day's visit: status, shift, family, care, time, area; View visit details shows the check-in / check-out times.
function DayCard({ v, today }) {
    const [open, setOpen] = useState(false);
    const [label, colour] = done(v) ? ['Completed', C.green] : v.checkedInAt ? ['On shift', C.green]
        : v.date < today ? ['Not checked in', C.red] : ['Scheduled', C.blue];
    return (
        <View className="bg-white rounded-2xl p-5 gap-y-3 border" style={{ borderColor: C.border }}>
            <View className="flex-row justify-between items-center">
                <Text style={{ fontSize: fs(13), color: colour }} className="font-jakarta-medium">{label}</Text>
                <Text style={{ fontSize: fs(13), color: C.muted }} className="font-jakarta">{backupLabel(v)}{v.end <= v.start ? 'Night shift' : 'Day shift'}</Text>
            </View>
            <Text style={{ fontSize: fs(20), color: C.text }} className="font-jakarta-semibold">{v.family}</Text>
            <Text style={{ fontSize: fs(14), color: C.muted }} className="font-jakarta">{v.care}</Text>
            <View className="flex-row items-center gap-x-3">
                <Feather name="clock" size={16} color={C.blue} />
                <Text style={{ fontSize: fs(15), color: C.text }} className="font-jakarta">{fmtTime(v.start)} – {fmtTime(v.end)}</Text>
            </View>
            {!!v.area && (
                <View className="flex-row items-center gap-x-3">
                    <Feather name="map-pin" size={16} color={C.blue} />
                    <Text style={{ fontSize: fs(15), color: C.text }} className="font-jakarta">{v.area}</Text>
                </View>
            )}
            {open && (
                <View className="flex-row rounded-xl px-4 py-3" style={{ backgroundColor: C.soft }}>
                    {[['Check-in', v.checkedInAt], ['Check-out', v.checkedOutAt]].map(([k, t]) => (
                        <View key={k} className="flex-1 gap-y-1">
                            <Text style={{ fontSize: fs(12), color: C.muted }} className="font-jakarta">{k}</Text>
                            <Text style={{ fontSize: fs(15), color: C.text }} className="font-jakarta-bold">{t ? fmtTime(t) : '—'}</Text>
                        </View>
                    ))}
                </View>
            )}
            <View style={{ height: 1, backgroundColor: C.border }} className="my-1" />
            <TouchableOpacity onPress={() => setOpen((o) => !o)} style={{ backgroundColor: C.details }}
                className="rounded-xl flex-row items-center justify-center gap-x-2 py-3">
                <Text style={{ fontSize: fs(15), color: '#FFFFFF' }} className="font-jakarta-semibold">{open ? 'Hide visit details' : 'View visit details'}</Text>
                <Feather name={open ? 'chevron-up' : 'chevron-right'} size={18} color="#FFFFFF" />
            </TouchableOpacity>
        </View>
    );
}

export default function Schedule() {
    const params = useLocalSearchParams(); // date=YYYY-MM-DD when opened from Home or Attendance
    const [month, setMonth] = useState(dayjs().format('YYYY-MM'));
    const [sel, setSel] = useState(null);
    useEffect(() => {
        if (/^\d{4}-\d\d-\d\d$/.test(params.date ?? '')) { setMonth(params.date.slice(0, 7)); setSel(params.date); }
    }, [params.date]);
    const { data, error, load } = useMonth(month);
    const [refreshing, setRefreshing] = useState(false);
    const today = data?.now?.date ?? dayjs().format('YYYY-MM-DD');
    const visits = data?.visits ?? [];
    // Chosen day: the tapped day, else today if it is in this month, else the month's first visit, else the 1st.
    const day = sel?.startsWith(month) ? sel : today.startsWith(month) ? today : visits[0]?.date ?? `${month}-01`;
    const visit = visits.find((v) => v.date === day);
    const leave = !visit && onLeave(data?.leaves, day);

    const onRefresh = useCallback(() => { setRefreshing(true); load().finally(() => setRefreshing(false)); }, [load]);

    return (
        <View className="flex-1" style={{ backgroundColor: C.page }}>
            <ScreenHeader title="Schedule" />
            <ScrollView contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.blue} colors={[C.blue]} />}>
                <View className="mx-5 gap-y-5">
                    <Calendar month={month} setMonth={setMonth} sel={day} setSel={setSel} visits={visits} leaves={data?.leaves} today={today} />
                    {!data && !error && <ActivityIndicator size="large" color={C.blue} />}
                    {!data && !!error && <Text style={{ fontSize: fs(12) }} className="text-center text-[#C34C58] font-jakarta">{error}</Text>}
                    {data && (
                        <View className="gap-y-3">
                            <Text style={{ fontSize: fs(18), color: C.text }} className="font-jakarta-semibold">{dayjs(day).format('dddd, D MMMM')}</Text>
                            {visit ? <DayCard key={day} v={visit} today={today} /> : (
                                <View className="bg-white rounded-2xl p-5 gap-y-1 border" style={{ borderColor: C.border }}>
                                    <Text style={{ fontSize: fs(15), color: leave ? C.leave : C.text }} className="font-jakarta-semibold">{leave ? 'On leave' : 'No visit'}</Text>
                                    <Text style={{ fontSize: fs(12), color: C.muted }} className="font-jakarta">{leave ? leave.reason : 'No visit is scheduled on this day.'}</Text>
                                </View>
                            )}
                        </View>
                    )}
                </View>
            </ScrollView>
        </View>
    );
}
