// This nurse's Cradlewell visits (from the Cradlewell server), each with Check in / Check out.
// Loads when the screen opens, every 15 seconds while it is open, when the app comes back to the front, and when refreshKey changes (pull to refresh).
// onlyToday: today's visits (and a night shift from yesterday that is still going on).
import { Image } from 'expo-image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Dimensions, Text, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import { getVisits } from '../services/cradlewell';
import { useLiveRefresh } from './ui';
import VisitCard from './VisitCard';

const normalizeFont = (size) => RFValue(size) * 0.9;

// { data, error, load }: data is what getVisits() answers; load() fetches again (after a check-in or check-out).
export function useCradlewellVisits(refreshKey = 0, onData) {
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const onDataRef = useRef(onData);
    onDataRef.current = onData;

    const load = useCallback(async () => {
        try {
            const d = await getVisits();
            setData(d);
            setError(null);
            onDataRef.current?.(d);
        } catch (e) {
            setError(e.message);
        }
    }, []);

    useLiveRefresh(load);
    useEffect(() => { if (refreshKey) load(); }, [refreshKey, load]);
    return { data, error, load };
}

export default function CradlewellVisits({ onlyToday = false, refreshKey = 0, onData }) {
    const { width } = Dimensions.get('window');
    const { data, error, load } = useCradlewellVisits(refreshKey, onData);

    if (!data && !error) return <ActivityIndicator className="my-6" size="large" color="#5E49FE" />;
    if (!data) return <Text style={{ fontSize: normalizeFont(11) }} className="text-center text-[#C34C58] font-jakarta my-4">{error}</Text>;

    const visits = onlyToday ? data.visits.filter((v) => v.date <= data.now.date) : data.visits;
    return (
        <View className="w-full items-center gap-y-3 mt-4">
            {!!error && <Text style={{ fontSize: normalizeFont(10) }} className="text-[#C34C58] font-jakarta">{error}</Text>}
            {visits.length > 0 ? visits.map((v) => (
                <VisitCard key={`${v.bookingId}|${v.date}`} visit={v} today={data.now.date} onChanged={load} />
            )) : (
                <View className="items-center gap-y-2 mt-4">
                    <Image contentFit="contain" style={{ height: width * 0.3, width: width * 0.3 }} source={require('../assets/images/no_schedule.png')} />
                    <Text style={{ fontSize: normalizeFont(12) }} className="font-jakarta">{onlyToday ? 'No visits today' : 'No visits for now'}</Text>
                </View>
            )}
        </View>
    );
}
