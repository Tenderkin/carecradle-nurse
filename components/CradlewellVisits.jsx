// This nurse's Cradlewell visits (from the Cradlewell server), each with Check in / Check out.
// Loads when the screen opens, every 15 seconds while it is open, when the app comes back to the front, and when refreshKey changes (pull to refresh).
// onlyToday: today's visits (and a night shift from yesterday that is still going on).
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { getVisits } from '../services/cradlewell';
import { EmptyState, M, T, useLiveRefresh } from './ui';
import VisitCard from './VisitCard';

// { data, error, load }: data is what getVisits() answers; load() fetches again (after a check-in or check-out).
export function useCradlewellVisits(refreshKey = 0, onData) {
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const onDataRef = useRef(onData);
    useEffect(() => { onDataRef.current = onData; });

    const load = useCallback(() => getVisits().then((d) => {
        setData(d);
        setError(null);
        onDataRef.current?.(d);
    }, (e) => setError(e.message)), []);

    useLiveRefresh(load);
    useEffect(() => { if (refreshKey) load(); }, [refreshKey, load]);
    return { data, error, load };
}

export default function CradlewellVisits({ onlyToday = false, refreshKey = 0, onData }) {
    const { data, error, load } = useCradlewellVisits(refreshKey, onData);

    if (!data && !error) return <ActivityIndicator style={{ marginVertical: 24 }} size="large" color={M.primary} />;
    if (!data) return <EmptyState icon="warning-circle" tone="error" title="Could not load visits" text={error} />;

    const visits = onlyToday ? data.visits.filter((v) => v.date <= data.now.date) : data.visits;
    return (
        <View style={{ width: '100%', rowGap: 12, marginTop: 16 }}>
            {!!error && <Text style={[T.bodyMedium, { color: M.error }]}>{error}</Text>}
            {visits.length > 0 ? visits.map((v) => (
                <VisitCard key={`${v.bookingId}|${v.date}`} visit={v} today={data.now.date} onChanged={load} />
            )) : (
                <EmptyState icon="calendar" title={onlyToday ? 'No visits today' : 'No visits for now'} />
            )}
        </View>
    );
}
