// Home: today's visit card (status chip, shift, family, care, time, area) with Check in / Check out (the family's PIN).
// Before the PIN can be entered, the button says when it opens. View assignment details opens the Schedule tab.
import { Feather } from './Icon';
import { router } from 'expo-router';
import { Text, TouchableOpacity, View } from 'react-native';
import Toast from 'react-native-toast-message';
import { backupLabel, C, fs, shortAddress } from './ui';
import { fmtTime, usePinCheck } from './VisitCard';

export const BLUE = C.blue;

// [label, text colour, chip colour] for the chip at the top of the card.
function status(v, now) {
    if (v.step === 'done') return ['Completed', C.green, C.greenBg];
    if (v.step === 'check-out') return ['On shift', C.green, C.greenBg];
    if (v.date < now.date || (v.date === now.date && v.end > v.start && v.end <= now.time)) return ['Not checked in', C.red, '#F4C8CF'];
    return ['Scheduled', C.blue, C.lavender];
}

export default function TodayVisit({ visit: v, now, onChanged }) {
    const { open, modal, checkIn } = usePinCheck(v, onChanged);
    const [label, colour, chip] = status(v, now);
    const night = v.end <= v.start;
    const press = () => (v.open ? open() : Toast.show({ type: 'info', text1: `${checkIn ? 'Check-in' : 'Check-out'} opens at ${fmtTime(v.opensAt)}` }));

    return (
        <View className="bg-white rounded-2xl p-5 gap-y-3 border" style={{ borderColor: C.border }}>
            <View className="flex-row justify-between items-center">
                <View style={{ backgroundColor: chip }} className="rounded-full px-3 py-1">
                    <Text style={{ fontSize: fs(12), color: colour }} className="font-jakarta-medium">{label}</Text>
                </View>
                <Text style={{ fontSize: fs(13), color: C.muted }} className="font-jakarta">{backupLabel(v)}{night ? 'Night shift' : 'Day shift'}</Text>
            </View>

            <Text style={{ fontSize: fs(20), color: C.text }} className="font-jakarta-semibold mt-1">{v.family}</Text>
            <Text style={{ fontSize: fs(13), color: C.muted }} className="font-jakarta">{v.care}</Text>
            <View style={{ height: 1, backgroundColor: C.border }} className="my-1" />

            <View className="flex-row items-center gap-x-3">
                <Feather name="clock" size={16} color={C.blue} />
                <Text style={{ fontSize: fs(15), color: C.text }} className="font-jakarta-semibold">{fmtTime(v.start)} – {fmtTime(v.end)}</Text>
            </View>
            {!!v.address && (
                <View className="flex-row items-center gap-x-3">
                    <Feather name="map-pin" size={16} color={C.blue} />
                    <Text style={{ fontSize: fs(14), color: C.text }} className="font-jakarta flex-1">{shortAddress(v.address)}</Text>
                </View>
            )}

            {!!v.checkedInAt && (
                <View className="flex-row rounded-xl px-4 py-3" style={{ backgroundColor: C.soft }}>
                    {[['Check-in', v.checkedInAt], ['Check-out', v.checkedOutAt]].map(([k, t]) => (
                        <View key={k} className="flex-1 gap-y-1">
                            <Text style={{ fontSize: fs(12), color: C.muted }} className="font-jakarta">{k}</Text>
                            <Text style={{ fontSize: fs(15), color: C.text }} className="font-jakarta-bold">{t ? fmtTime(t) : '—'}</Text>
                        </View>
                    ))}
                </View>
            )}

            {v.step !== 'done' && (
                <TouchableOpacity onPress={press} style={{ backgroundColor: C.button }} className="rounded-xl flex-row items-center justify-center gap-x-2 py-3 mt-1">
                    <Feather name={checkIn ? 'log-in' : 'log-out'} size={18} color={C.buttonText} />
                    <Text style={{ fontSize: fs(16), color: C.buttonText }} className="font-jakarta-bold">{checkIn ? 'Check in' : 'Check out'}</Text>
                </TouchableOpacity>
            )}
            <TouchableOpacity onPress={() => router.navigate({ pathname: '/slots', params: { date: v.date } })} style={{ backgroundColor: C.details }}
                className="rounded-xl flex-row items-center justify-center gap-x-2 py-3">
                <Text style={{ fontSize: fs(15), color: '#FFFFFF' }} className="font-jakarta-semibold">View assignment details</Text>
                <Feather name="chevron-right" size={18} color="#FFFFFF" />
            </TouchableOpacity>
            {modal}
        </View>
    );
}
