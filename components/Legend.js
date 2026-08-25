// components/Legend.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { THEME } from '../constants/colors';
import { calculateRealizedHours, formatHours } from '../utils/goals';

export default function Legend({ tasks, blocks, deficits }) {
  if (tasks.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.emptyText}>
          Toque em uma célula da grade para criar sua primeira tarefa.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {tasks.map((task) => {
        const realized = calculateRealizedHours(blocks, task.id);
        const hasGoal = task.weeklyGoalHours > 0;
        const deficitInfo = deficits[task.id];
        const goalTotal = hasGoal
          ? task.weeklyGoalHours + (deficitInfo ? deficitInfo.carriedIn : 0)
          : 0;
        const met = hasGoal ? realized >= goalTotal : null;

        return (
          <View key={task.id} style={styles.row}>
            <View style={[styles.dot, { backgroundColor: task.color }]} />
            <Text style={styles.name} numberOfLines={1}>
              {task.name}
            </Text>
            {hasGoal && (
              <View style={styles.goalWrap}>
                <Text style={[styles.goalText, met ? styles.goalMet : styles.goalPending]}>
                  {formatHours(realized)}h / {formatHours(goalTotal)}h {met ? '✓' : '⚠'}
                </Text>
                {!met && deficitInfo && deficitInfo.carriedOut > 0 && (
                  <Text style={styles.deficitText}>
                    déficit: {formatHours(deficitInfo.carriedOut)}h
                  </Text>
                )}
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: THEME.card,
    borderRadius: 16,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  emptyText: {
    color: THEME.textSecondary,
    fontSize: 13,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  name: {
    color: THEME.text,
    fontSize: 14,
    fontWeight: '600',
    flexShrink: 1,
    marginRight: 8,
  },
  goalWrap: {
    marginLeft: 'auto',
    alignItems: 'flex-end',
  },
  goalText: {
    fontSize: 13,
    fontWeight: '600',
  },
  goalMet: {
    color: THEME.success,
  },
  goalPending: {
    color: THEME.danger,
  },
  deficitText: {
    fontSize: 11,
    color: THEME.danger,
    marginTop: 2,
  },
});