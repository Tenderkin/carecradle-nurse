import { Tabs } from 'expo-router';
import React from 'react';
import CustomTabBar from '../../components/CustomTabBar';

export default function _layout() {

  return (
    <Tabs tabBar={(props) => <CustomTabBar {...props} />}>
      <Tabs.Screen name='index' options={{ headerShown: false }} />
      <Tabs.Screen name='slots' />
      <Tabs.Screen name='attendance' />
      <Tabs.Screen name='settings' options={{ headerShown: false }} />
    </Tabs>
  );
}
