// App.js
import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppProvider } from './context/AppContext';
import HomeScreen from './screens/HomeScreen';
import WeekScreen from './screens/WeekScreen';
import { THEME } from './constants/colors';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppProvider>
        <NavigationContainer>
          <Stack.Navigator
            screenOptions={{
              headerStyle: { backgroundColor: THEME.background },
              headerShadowVisible: false,
              headerTitleStyle: { color: THEME.text, fontWeight: '600' },
              contentStyle: { backgroundColor: THEME.background },
            }}
          >
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              options={{ title: 'Planejamento Semanal' }}
            />
            <Stack.Screen name="Week" component={WeekScreen} options={{ title: 'Semana' }} />
          </Stack.Navigator>
        </NavigationContainer>
      </AppProvider>
    </GestureHandlerRootView>
  );
}