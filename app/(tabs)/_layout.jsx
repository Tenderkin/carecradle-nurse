import { Tabs } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import AccessGate from '../../components/AccessGate';
import CustomTabBar from '../../components/CustomTabBar';
import { checkAccess } from '../../services/cradlewell';

// The app opens only for an approved nurse whose mobile number and email match a Cradlewell nurse.
// Checked each time the app opens, and again when it comes back to the screen while she is still waiting.
export default function _layout() {
  const [access, setAccess] = useState(null);
  const check = useCallback(async () => {
    setAccess(null);
    setAccess(await checkAccess());
  }, []);

  useEffect(() => { check(); }, [check]);
  useEffect(() => {
    if (!access || access.ok) return;
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') check(); });
    return () => sub.remove();
  }, [access, check]);

  if (!access?.ok) return <AccessGate access={access} onRetry={check} />;

  return (
    <Tabs tabBar={(props) => <CustomTabBar {...props} />}>
      <Tabs.Screen name='index' options={{ headerShown: false }} />
      <Tabs.Screen name='slots' options={{ headerShown: false }} />
      <Tabs.Screen name='attendance' options={{ headerShown: false }} />
      <Tabs.Screen name='settings' options={{ headerShown: false }} />
    </Tabs>
  );
}
