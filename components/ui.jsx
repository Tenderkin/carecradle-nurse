// Shared look for the tab screens (Home, Schedule, Attendance, Profile): colours, font size and the screen title bar.
import dayjs from 'dayjs';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform, Text, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getMonth, getVisits } from '../services/cradlewell';
import Notification from './Notification';

export const C = {
    // Original Cradlewell brand colours: brand blue #6488FF, brand violet #5E49FE (the logo gradient runs blue to violet),
    // logo light blue #DEE5FF, background #F7F8FC, cards white, dark text #25283D. Secondary text #646B7D (5.0:1),
    // borders #E5E8F2. Status colours are separate. Cards 16px radius, buttons 12px.
    blue: '#5E49FE', violet: '#5E49FE', indigo: '#25283D', periwinkle: '#B3C3FF', button: '#5E49FE', buttonText: '#FFFFFF',
    text: '#25283D', muted: '#646B7D', border: '#E5E8F2', page: '#F7F8FC',
    lavender: '#DEE5FF', banner: '#DEE5FF', soft: '#F0F1F8', track: '#ECEDF5', selBorder: '#5E49FE',
    green: '#23864D', greenBg: '#C3E7CF', amber: '#B77928', amberBg: '#F5DAAE', red: '#C34C58',
    purpleBg: '#ECE9FF', leave: '#B77928', leaveBg: '#F5DAAE',
    dotAssigned: '#B3C3FF', dotDone: '#5BB57E', dotLeave: '#DFAA55',
    violetBg: '#ECE9FF',
    details: '#378ADD', // View assignment details / View visit details buttons (white text)
    logoGradient: ['#6488FF', '#5E49FE'], // splash and onboarding (white logo and text on top)
    heroGradient: ['#6488FF', '#5E49FE'], // Home welcome card, white text (as the brand card)
}
export const fs = (size) => RFValue(size) * 0.9;

// Late arrival: checked in more than this many minutes after the shift start.
export const LATE_AFTER_MIN = 10;
const mins = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
export const isLate = (v) => !!v.checkedInAt && mins(v.checkedInAt) - mins(v.start) > LATE_AFTER_MIN && mins(v.checkedInAt) >= mins(v.start);
// Minutes between check-in and check-out (a night shift ends the next day).
export const workedMin = (v) => {
    if (!v.checkedInAt || !v.checkedOutAt) return 0;
    const days = v.checkedOutOn ? dayjs(v.checkedOutOn).diff(dayjs(v.date), 'day') : (mins(v.checkedOutAt) < mins(v.checkedInAt) ? 1 : 0);
    return Math.max(0, days * 1440 + mins(v.checkedOutAt) - mins(v.checkedInAt));
};

export function ScreenHeader({ title }) {
    const insets = useSafeAreaInsets();
    return (
        <View className="flex-row items-center justify-between mx-5 pb-3" style={{ paddingTop: Platform.OS === 'android' ? insets.top + 16 : insets.top }}>
            <Text style={{ fontSize: fs(22), color: C.indigo }} className="font-jakarta-bold">{title}</Text>
            <Notification />
        </View>
    );
}

// Keeps a screen current while it is open: loads when it opens, every REFRESH_MS, and when the app comes back to the
// front. Date changes and backups made in the CRM then show within seconds.
export const REFRESH_MS = 15000;
export function useLiveRefresh(load) {
    const ref = useRef(load);
    ref.current = load;
    const [focused, setFocused] = useState(false);
    useFocusEffect(useCallback(() => {
        setFocused(true);
        ref.current();
        const t = setInterval(() => ref.current(), REFRESH_MS);
        return () => { clearInterval(t); setFocused(false); };
    }, []));
    useEffect(() => {
        if (!focused) return undefined;
        const sub = AppState.addEventListener('change', (s) => { if (s === 'active') ref.current(); });
        return () => sub.remove();
    }, [focused]);
    // A new load (e.g. another month chosen) runs at once.
    useEffect(() => { if (focused) load(); }, [load]); // eslint-disable-line react-hooks/exhaustive-deps
}
export const backupLabel = (v) => (v.coverFor ? `Backup for ${(v.coverForName ?? 'a colleague').split(' ')[0]} · ` : '');

// The same shape as GET /api/app/nurse/month, built from GET /api/app/nurse/visits (yesterday to 14 days ahead, no leaves),
// for a Cradlewell server that has not been updated yet. Earlier days of the month are then missing.
async function monthFromVisits(month) {
    const { now, visits } = await getVisits();
    return {
        now, month, leaves: [],
        visits: visits.filter((v) => v.date.startsWith(month)).map((v) => ({
            bookingId: v.bookingId, date: v.date, start: v.start, end: v.end, coverFor: v.coverFor ?? null, coverForName: v.coverForName ?? null,
            family: v.family, care: v.care, area: shortAddress(v.address), checkedInAt: v.checkedInAt ?? null, checkedOutAt: v.checkedOutAt ?? null, checkedOutOn: null,
        })),
    };
}

// One month of visits and leaves from the Cradlewell server: { data, error, loading, load }. Kept current (useLiveRefresh).
export function useMonth(month) {
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const load = useCallback(async () => {
        setLoading(true);
        try {
            let d;
            try {
                d = await getMonth(month);
            } catch (e) {
                if (e.status !== 404) throw e;
                d = await monthFromVisits(month); // an older Cradlewell server without GET /api/app/nurse/month
            }
            setData(d);
            setError(null);
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, [month]);
    useLiveRefresh(load);
    return { data: data?.month === month ? data : null, error, loading, load };
}

// '9:00 AM' etc. and short area line ('New Tavarekere, Bengaluru') from a full address.
export const shortAddress = (a) => (a ?? '').split(',').map((x) => x.trim()).filter(Boolean).slice(-2).join(', ');
export const onLeave = (leaves, date) => (leaves ?? []).find((l) => date >= l.from && date <= l.to);
