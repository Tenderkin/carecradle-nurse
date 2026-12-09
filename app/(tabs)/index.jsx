import { Feather } from '../../components/Icon';
import dayjs from 'dayjs';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Platform, RefreshControl, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { RFValue } from 'react-native-responsive-fontsize';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCradlewellVisits } from '../../components/CradlewellVisits';
import Notification from '../../components/Notification';
import TodayVisit from '../../components/TodayVisit';
import { backupLabel, C, fs } from '../../components/ui';
import { fmtTime } from '../../components/VisitCard';
import { AxiosServices } from '../../services/api';

const normalizeFont = (size) => RFValue(size) * 0.9;

// Home: greeting, today at a glance, today's visit with Check in / Check out, the next visit and quick actions. Visits come from the Cradlewell server; the photo from this app's server.
export default function Home() {
  const insets = useSafeAreaInsets();
  const [photo, setPhoto] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const { data, error, load } = useCradlewellVisits();

  useFocusEffect(useCallback(() => {
    AxiosServices.request('/nurse/get-nurse', 'GET').then((r) => setPhoto(r?.data?.profile?.image ?? null)).catch(() => { });
  }, []));

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    load().finally(() => setRefreshing(false)); // load() never throws: a failure shows as error
  }, [load]);

  const now = data?.now ?? { date: dayjs().format('YYYY-MM-DD'), time: dayjs().format('HH:mm') };
  const visits = data?.visits ?? [];
  const today = visits.filter((v) => v.date <= now.date); // today's, and a night shift from yesterday still going
  const done = today.filter((v) => v.step === 'done').length;
  const next = visits.find((v) => v.date > now.date);
  const name = (data?.nurse?.name ?? '').trim();
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

  return (
    <View className="flex-1" style={{ backgroundColor: C.page }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 110 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.blue} colors={[C.blue]} />}
      >
        <View className="mx-5 gap-y-6" style={{ paddingTop: Platform.OS === 'android' ? insets.top + 20 : insets.top }}>
          {/* Greeting */}
          <View className="flex-row items-center gap-x-4">
            {photo ? (
              <Image contentFit="cover" style={{ height: 56, width: 56, borderRadius: 28 }} source={{ uri: `${process.env.EXPO_PUBLIC_URL}${photo}` }} />
            ) : (
              <View style={{ height: 56, width: 56, borderRadius: 28, backgroundColor: C.lavender }} className="items-center justify-center">
                <Text style={{ fontSize: normalizeFont(17), color: C.blue }} className="font-jakarta-semibold">{initials || '?'}</Text>
              </View>
            )}
            <View className="flex-1">
              <Text style={{ fontSize: normalizeFont(19), color: C.indigo }} className="font-jakarta-semibold">
                Hello{name ? `, ${name.split(/\s+/)[0]}` : ''}!
              </Text>
              <Text style={{ fontSize: normalizeFont(13) }} className="text-[#646B7D] font-jakarta">{dayjs(now.date).format('dddd, D MMMM')}</Text>
            </View>
            <View style={{ height: 48, width: 48, borderRadius: 24 }} className="bg-white items-center justify-center">
              <Notification />
            </View>
          </View>

          {/* Today at a glance */}
          <LinearGradient colors={C.heroGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', columnGap: 16 }}>
            <View style={{ height: 52, width: 52, borderRadius: 14 }} className="bg-white items-center justify-center">
              <Feather name={today.length && done === today.length ? 'check-circle' : 'sun'} size={22} color={C.violet} />
            </View>
            <View className="flex-1 gap-y-1">
              <Text style={{ fontSize: fs(17), color: '#FFFFFF' }} className="font-jakarta-semibold">
                {!data ? 'Loading your day…' : today.length === 0 ? 'No visit today' : done === today.length ? 'All done for today' : "You're scheduled today"}
              </Text>
              <Text style={{ fontSize: fs(13), color: 'rgba(255,255,255,0.9)' }} className="font-jakarta">
                {!data ? ' ' : today.length === 0 ? (next ? 'Your next visit is shown below.' : 'No visits are scheduled yet.')
                  : done === today.length ? 'Thank you. Both PINs are confirmed.' : `You have ${today.length === 1 ? 'one nursing assignment' : `${today.length} nursing assignments`}.`}
              </Text>
            </View>
          </LinearGradient>

          {/* Today's visit */}
          <View className="gap-y-3">
            <View className="flex-row justify-between items-center">
              <Text style={{ fontSize: fs(18), color: C.text }} className="font-jakarta-semibold">Today's visit{today.length > 1 ? 's' : ''}</Text>
              <Text style={{ fontSize: fs(13), color: C.muted }} className="font-jakarta">{dayjs(now.date).format('DD MMM')}</Text>
            </View>
            {!data && !error && <ActivityIndicator className="my-6" size="large" color={C.blue} />}
            {!data && !!error && <Text style={{ fontSize: fs(12) }} className="text-center text-[#C34C58] font-jakarta">{error}</Text>}
            {data && today.length === 0 && (
              <View className="bg-white rounded-2xl p-5 border" style={{ borderColor: C.border }}>
                <Text style={{ fontSize: fs(15), color: C.text }} className="font-jakarta-semibold">No visit today</Text>
                <Text style={{ fontSize: fs(12), color: C.muted }} className="font-jakarta">Enjoy your day off.</Text>
              </View>
            )}
            {today.map((v) => <TodayVisit key={`${v.bookingId}|${v.date}`} visit={v} now={now} onChanged={load} />)}
          </View>

          {/* Next visit */}
          {next && (
            <View className="gap-y-3">
              <View className="flex-row justify-between items-center">
                <Text style={{ fontSize: fs(18), color: C.text }} className="font-jakarta-semibold">Next visit</Text>
                <TouchableOpacity onPress={() => router.navigate('/slots')}>
                  <Text style={{ fontSize: fs(13), color: C.blue }} className="font-jakarta-semibold">View schedule</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity onPress={() => router.navigate({ pathname: '/slots', params: { date: next.date } })} className="flex-row items-center bg-white rounded-2xl p-4 gap-x-4 border" style={{ borderColor: C.border }}>
                <View style={{ height: 54, width: 54, borderRadius: 12, backgroundColor: C.lavender }} className="items-center justify-center">
                  <Text style={{ fontSize: fs(17), color: C.blue }} className="font-jakarta-semibold">{next.date.slice(8)}</Text>
                  <Text style={{ fontSize: fs(11), color: C.blue }} className="font-jakarta">{dayjs(next.date).format('MMM').toUpperCase()}</Text>
                </View>
                <View className="flex-1">
                  <Text style={{ fontSize: fs(16), color: C.text }} className="font-jakarta-semibold">{next.family}</Text>
                  <Text style={{ fontSize: fs(14), color: C.muted }} className="font-jakarta">{backupLabel(next)}{fmtTime(next.start)} – {fmtTime(next.end)}</Text>
                </View>
                <Feather name="chevron-right" size={20} color={C.blue} />
              </TouchableOpacity>
            </View>
          )}

          {/* Quick actions */}
          <View className="gap-y-3">
            <Text style={{ fontSize: fs(18), color: C.text }} className="font-jakarta-semibold">Quick actions</Text>
            <View className="flex-row gap-x-3">
              {[['calendar', 'Apply for leave', 'Request time off', '/leaverequest', C.lavender],
                ['headphones', 'Get support', 'Contact operations', '/contact', C.violetBg]].map(([icon, title, sub, to, bg], i) => (
                <TouchableOpacity key={title} onPress={() => router.navigate(to)} style={{ backgroundColor: bg }} className="flex-1 rounded-2xl p-4 gap-y-2">
                  <View style={{ height: 40, width: 40, borderRadius: 12 }} className="bg-white items-center justify-center">
                    <Feather name={icon} size={20} color={C.buttonText} />
                  </View>
                  <Text style={{ fontSize: fs(15), color: C.text }} className="font-jakarta-semibold">{title}</Text>
                  <Text style={{ fontSize: fs(12), color: C.muted }} className="font-jakarta">{sub}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
