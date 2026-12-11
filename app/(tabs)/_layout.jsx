import { Tabs } from 'expo-router';
import React, { useEffect } from 'react';
import { AppState } from 'react-native';
import Toast from 'react-native-toast-message';
import CustomTabBar from '../../components/CustomTabBar';
import { applyApprovedChange } from '../../services/profilechange';

// Profile changes the care team approved are saved to her profile when the app opens or comes back to the front.
const saveApproved = () => applyApprovedChange().then(
    (saved) => saved && Toast.show({ type: 'success', text1: 'Your approved profile changes are saved' }),
    (e) => console.log('Approved profile change not saved yet:', e?.message),
);

// Reached through /access, which lets in only an approved nurse whose details match a Cradlewell nurse.
export default function TabsLayout() {
  useEffect(() => {
    saveApproved();
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') saveApproved(); });
    return () => sub.remove();
  }, []);
  return (
    <Tabs tabBar={(props) => <CustomTabBar {...props} />}>
      <Tabs.Screen name='index' options={{ headerShown: false }} />
      <Tabs.Screen name='slots' options={{ headerShown: false }} />
      <Tabs.Screen name='attendance' options={{ headerShown: false }} />
      <Tabs.Screen name='leave' options={{ headerShown: false }} />
      <Tabs.Screen name='settings' options={{ headerShown: false }} />
    </Tabs>
  );
}
