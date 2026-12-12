// Messages: every family she visits (or visited), latest message first, with how many are unread. Opens a chat.
// The family writes from the Cradlewell app; new messages show here within 10 seconds (and as a phone notification).
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { Avatar, when } from '../../components/ChatParts';
import { BackHeader, Button, EmptyState, M, T } from '../../components/ui';
import { getChats } from '../../services/cradlewell';

export default function Chats() {
    const [chats, setChats] = useState(null);
    const [error, setError] = useState(null);
    const [refreshing, setRefreshing] = useState(false);
    const load = useCallback(() => getChats().then((d) => { setChats(d.chats); setError(null); }, (e) => setError(e.message)), []);
    const loadRef = useRef(load);

    useFocusEffect(useCallback(() => {
        loadRef.current();
        const t = setInterval(() => loadRef.current(), 10000);
        return () => clearInterval(t);
    }, []));

    const open = (c) => router.navigate({ pathname: '/chat', params: { customer: c.customerId, family: c.family } });

    return (
        <View style={{ flex: 1, backgroundColor: M.surface }}>
            <BackHeader title="Messages" onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
            {!chats && !error && <ActivityIndicator style={{ marginTop: 48 }} size="large" color={M.primary} />}
            {!chats && !!error && (
                <View style={{ padding: 16 }}>
                    <EmptyState icon="offline" tone="error" title="Couldn't load your messages" text={error}
                        action={<Button small kind="soft" icon="refresh" title="Try again" onPress={load} style={{ marginTop: 8 }} />} />
                </View>
            )}
            {chats && (
                <FlatList
                    data={chats}
                    keyExtractor={(c) => c.customerId}
                    contentContainerStyle={{ paddingVertical: 8, paddingBottom: 40, flexGrow: 1 }}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load().finally(() => setRefreshing(false)); }} tintColor={M.primary} colors={[M.primary]} />}
                    ListEmptyComponent={
                        <View style={{ padding: 16 }}>
                            <EmptyState icon="chat" title="No families yet" text="Once a visit is booked with you, you can message that family here." />
                        </View>
                    }
                    renderItem={({ item: c }) => {
                        const unread = c.unread > 0;
                        const preview = c.last ? `${c.last.from === 'nurse' ? 'You: ' : ''}${c.last.text.replace(/\s+/g, ' ')}` : 'No messages yet. Say hello.';
                        return (
                            <Pressable onPress={() => open(c)} android_ripple={{ color: 'rgba(0,0,0,0.06)' }}
                                accessibilityRole="button" accessibilityLabel={`${c.family}${unread ? `, ${c.unread} unread` : ''}. ${preview}`}
                                style={{ flexDirection: 'row', alignItems: 'center', columnGap: 14, paddingHorizontal: 20, paddingVertical: 12, minHeight: 72 }}>
                                <Avatar name={c.family} />
                                <View style={{ flex: 1, rowGap: 2 }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'baseline', columnGap: 8 }}>
                                        <Text style={[T.titleMedium, { flex: 1 }]} numberOfLines={1}>{c.family}</Text>
                                        {c.last && <Text style={[T.labelMedium, T.number, { color: unread ? M.primary : M.onSurfaceVariant }]}>{when(c.last.atMs)}</Text>}
                                    </View>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', columnGap: 8 }}>
                                        <Text style={[T.bodyMedium, { flex: 1 }, unread && { color: M.onSurface, fontFamily: 'jakartaMedium' }]} numberOfLines={1}>{preview}</Text>
                                        {unread && (
                                            <View style={{ minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 6, backgroundColor: M.primary, alignItems: 'center', justifyContent: 'center' }}>
                                                <Text style={[T.labelMedium, T.number, { color: M.onPrimary }]}>{c.unread > 99 ? '99+' : c.unread}</Text>
                                            </View>
                                        )}
                                    </View>
                                </View>
                            </Pressable>
                        );
                    }}
                    ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: M.outlineVariant, marginLeft: 82 }} />}
                />
            )}
        </View>
    );
}
