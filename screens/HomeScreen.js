// screens/HomeScreen.js
import React, { useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { THEME } from '../constants/colors';
import { getWeeksOfMonth } from '../utils/dateUtils';

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

export default function HomeScreen({ navigation }) {
  const now = useMemo(() => new Date(), []);
  const weeks = useMemo(() => getWeeksOfMonth(now.getFullYear(), now.getMonth()), [now]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Planejamento Semanal</Text>
        <Text style={styles.subtitle}>
          {MONTH_NAMES[now.getMonth()]} {now.getFullYear()}
        </Text>
      </View>
      <FlatList
        data={weeks}
        keyExtractor={(item) => item.weekKey}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.7}
            onPress={() =>
              navigation.navigate('Week', { weekKey: item.weekKey, label: item.label })
            }
          >
            <Text style={styles.cardLabel}>{item.label}</Text>
            <Text style={styles.cardArrow}>›</Text>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: THEME.text,
  },
  subtitle: {
    fontSize: 14,
    color: THEME.textSecondary,
    marginTop: 2,
  },
  list: {
    padding: 16,
    gap: 12,
  },
  card: {
    backgroundColor: THEME.card,
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: THEME.border,
    marginBottom: 12,
  },
  cardLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: THEME.text,
  },
  cardArrow: {
    fontSize: 20,
    color: THEME.accent,
  },
});