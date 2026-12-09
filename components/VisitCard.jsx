// One Cradlewell visit: day, time, family, address, and Check in / Check out with the PIN the family gives the nurse.
// The shift starts (or ends) only when the server accepts the PIN.
import { Feather } from './Icon';
import dayjs from 'dayjs';
import { useState } from 'react';
import { Linking, Text, TouchableOpacity, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import Toast from 'react-native-toast-message';
import { checkPin } from '../services/cradlewell';
import OtpModal from './modals/otp';

const normalizeFont = (size) => RFValue(size) * 0.9;
export const fmtTime = (t) => (t ? dayjs(`2000-01-01T${t}`).format('h:mm A') : '');
export function dayLabel(date, today) {
    if (date === today) return 'Today';
    const d = dayjs(date).diff(dayjs(today), 'day');
    if (d === 1) return 'Tomorrow';
    if (d === -1) return 'Yesterday';
    return dayjs(date).format('ddd, D MMM');
}

// Check in / Check out with the family's PIN: open() shows the PIN box; render modal once in the card.
export function usePinCheck(v, onChanged) {
    const [pinOpen, setPinOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const checkIn = v.step === 'check-in';

    const submit = async (pin) => {
        if (!/^\d{4}$/.test(pin ?? '')) { setError('Enter the 4-digit PIN.'); return; }
        setLoading(true);
        try {
            const r = await checkPin({ bookingId: v.bookingId, date: v.date, step: v.step, pin });
            if (!r.ok) { setError(r.error || 'That PIN is not right.'); return; }
            setPinOpen(false);
            setError(null);
            Toast.show({ type: 'success', text1: checkIn ? 'Checked in. Your shift has started.' : 'Checked out. Your shift has ended.' });
            onChanged?.();
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    const modal = (
        <OtpModal
            visible={pinOpen}
            setModalVisible={setPinOpen}
            onSubmit={submit}
            loading={loading}
            error={error}
            setError={setError}
            title={checkIn ? 'Enter the check-in PIN the family gives you.' : 'Enter the check-out PIN the family gives you.'}
        />
    );
    return { open: () => { setError(null); setPinOpen(true); }, modal, checkIn };
}

export default function VisitCard({ visit: v, today, onChanged }) {
    const { open, modal, checkIn } = usePinCheck(v, onChanged);
    const status = v.step === 'done' ? `Done · in ${fmtTime(v.checkedInAt)}, out ${fmtTime(v.checkedOutAt)}`
        : v.step === 'check-out' ? `Checked in at ${fmtTime(v.checkedInAt)}` : null;

    return (
        <View className="bg-[#DEE5FF] rounded-xl p-4 gap-y-2 w-full">
            <View className="flex-row justify-between items-center">
                <Text style={{ fontSize: normalizeFont(12) }} className="text-[#5E49FE] font-jakarta-semibold">
                    {dayLabel(v.date, today)} · {fmtTime(v.start)} – {fmtTime(v.end)}
                </Text>
                {v.coverFor && (
                    <Text style={{ fontSize: normalizeFont(9) }} className="bg-[#DEE5FF] rounded-full px-2 py-[2px] font-jakarta">{`Backup for ${(v.coverForName ?? 'a colleague').split(' ')[0]}`}</Text>
                )}
            </View>
            <Text style={{ fontSize: normalizeFont(14) }} className="text-[#25283D] font-jakarta-bold">{v.family}</Text>
            {!!v.address && <Text style={{ fontSize: normalizeFont(11) }} className="text-[#646B7D] font-jakarta">{v.address}</Text>}
            <Text style={{ fontSize: normalizeFont(11) }} className="text-[#646B7D] font-jakarta">{v.care}</Text>
            {!!v.familyPhone && (
                <TouchableOpacity onPress={() => Linking.openURL(`tel:${v.familyPhone}`)} className="flex-row items-center gap-x-2">
                    <Feather name="phone" size={14} color="#5E49FE" />
                    <Text style={{ fontSize: normalizeFont(11) }} className="text-[#5E49FE] font-jakarta-medium">Call the family</Text>
                </TouchableOpacity>
            )}
            {status && <Text style={{ fontSize: normalizeFont(11) }} className="text-[#23864D] font-jakarta-semibold">{status}</Text>}

            {v.step !== 'done' && (v.open ? (
                <TouchableOpacity onPress={open} className="bg-[#5E49FE] rounded-xl mt-1">
                    <Text style={{ fontSize: normalizeFont(13) }} className="text-[#FFFFFF] font-jakarta-semibold py-3 text-center">
                        {checkIn ? 'Check in' : 'Check out'}
                    </Text>
                </TouchableOpacity>
            ) : (
                <Text style={{ fontSize: normalizeFont(10) }} className="text-[#646B7D] font-jakarta">
                    {checkIn ? 'Check-in' : 'Check-out'} opens at {fmtTime(v.opensAt)}.
                </Text>
            ))}

            {modal}
        </View>
    );
}
