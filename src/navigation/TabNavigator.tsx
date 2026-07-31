import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTranslation } from 'react-i18next';
import { colors } from '../theme/colors';

// Screens
import { HomeScreen } from '../screens/HomeScreen';
import { AssessScreen } from '../screens/AssessScreen';
import { CareNetworkScreen } from '../screens/CareNetworkScreen';
import { ProgressScreen } from '../screens/ProgressScreen';
import { ProfileScreen } from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

export const TabNavigator = () => {
  const { t } = useTranslation();

  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.primary,
        },
        headerTintColor: colors.textInverse,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: {
          fontSize: 14,
          paddingBottom: 4,
        },
        tabBarStyle: {
          minHeight: 64,
          paddingTop: 8,
        }
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{ title: t('tabs.home', 'Home') }} 
      />
      <Tab.Screen 
        name="Assess" 
        component={AssessScreen} 
        options={{ title: t('tabs.assess', 'Assess') }} 
      />
      <Tab.Screen 
        name="Network" 
        component={CareNetworkScreen} 
        options={{ title: t('tabs.network', 'Network') }} 
      />
      <Tab.Screen 
        name="Progress" 
        component={ProgressScreen} 
        options={{ title: t('tabs.progress', 'Progress') }} 
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ title: t('tabs.profile', 'Profile') }} 
      />
    </Tab.Navigator>
  );
};
