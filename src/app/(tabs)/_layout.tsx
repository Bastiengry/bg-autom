import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '../../components/Icon';
import { C } from '../../theme';

const TABS: { name: string; title: string; icon: IconName; active: IconName }[] = [
  { name: 'index', title: 'Accueil', icon: 'home-outline', active: 'home' },
  { name: 'apprendre', title: 'Apprendre', icon: 'school-outline', active: 'school' },
  { name: 'atelier', title: 'Atelier', icon: 'robot-industrial-outline', active: 'robot-industrial' },
  { name: 'quiz', title: 'Quiz', icon: 'clipboard-check-outline', active: 'clipboard-check' },
  { name: 'profil', title: 'Profil', icon: 'account-circle-outline', active: 'account-circle' },
];

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.text,
        tabBarInactiveTintColor: C.dim,
        tabBarStyle: { backgroundColor: C.card, borderTopColor: C.border, height: 58 + insets.bottom },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        sceneStyle: { backgroundColor: C.bg },
      }}
    >
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title,
            tabBarAccessibilityLabel: `${t.title}, onglet`,
            tabBarIcon: ({ focused }) => (
              <View style={styles.icon}>
                {/* Trait au-dessus de l'onglet actif, façon LinkedIn */}
                {focused ? <View style={styles.marker} /> : null}
                <Icon name={focused ? t.active : t.icon} size={24} color={focused ? C.text : C.dim} />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  icon: { alignItems: 'center', justifyContent: 'center', width: 64 },
  marker: { position: 'absolute', top: -7, width: 56, height: 2, borderRadius: 1, backgroundColor: C.text },
});
