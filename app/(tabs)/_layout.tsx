import { Tabs } from 'expo-router';
import React from 'react';
import CustomTabBar from '../../components/CustomTabBar';

export default function _layout() {

  return (
    <Tabs tabBar={(props) => <CustomTabBar {...props} />}>
      <Tabs.Screen name='index' options={{ headerShown: false }} />
      <Tabs.Screen name='slots' options={{ headerShown: false }} />
      <Tabs.Screen name='attendance' options={{ headerShown: false }} />
      <Tabs.Screen name='settings' options={{ headerShown: false }} />
    </Tabs>
  );
}
