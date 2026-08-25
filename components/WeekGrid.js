// components/WeekGrid.js
import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { THEME } from '../constants/colors';
import { DAY_NAMES_SHORT, HOURS } from '../utils/dateUtils';

const CELL_WIDTH = 36;
const CELL_HEIGHT = 36;
const CELL_GAP = 3;
const DAY_LABEL_WIDTH = 40;
const SPLIT_HOUR = 14; // hora que divide manhã/tarde — ajuste conforme necessário

export default function WeekGrid({ blocks, tasks, onCellPress }) {
  const taskById = useMemo(() => {
    const map = {};
    tasks.forEach((t) => { map[t.id] = t; });
    return map;
  }, [tasks]);

  // Particiona HOURS uma única vez
  const { morningHours, afternoonHours } = useMemo(() => ({
    morningHours: HOURS.filter((h) => h < SPLIT_HOUR),
    afternoonHours: HOURS.filter((h) => h >= SPLIT_HOUR),
  }), []);

  // Agrupa blocos por dia, e dentro de cada dia por metade (manhã/tarde)
  const blocksByDayHalf = useMemo(() => {
  const map = {};
  for (let d = 0; d < DAY_NAMES_SHORT.length; d += 1) {
    map[d] = { morning: [], afternoon: [] };
  }

  blocks.forEach((b) => {
    if (!map[b.day]) return; // dia fora do range esperado — ignora em vez de crashar

    const endHour = b.startHour + b.duration;
    const crossesSplit = b.startHour < SPLIT_HOUR && endHour > SPLIT_HOUR;

    if (!crossesSplit) {
      const half = b.startHour < SPLIT_HOUR ? 'morning' : 'afternoon';
      map[b.day][half].push(b);
      return;
    }

    // Fatia em 2 segmentos visuais do mesmo bloco lógico
    map[b.day].morning.push({
      ...b,
      id: `${b.id}-am`,
      startHour: b.startHour,
      duration: SPLIT_HOUR - b.startHour,
    });
    map[b.day].afternoon.push({
      ...b,
      id: `${b.id}-pm`,
      startHour: SPLIT_HOUR,
      duration: endHour - SPLIT_HOUR,
    });
  });

  return map;
}, [blocks]);

  const isHourCovered = (dayBlocks, hour) =>
    dayBlocks.some((b) => hour >= b.startHour && hour < b.startHour + b.duration);

  const renderHalfRow = (day, hours, dayBlocks) => (
    <View style={styles.dayRow}>
      {hours.map((hour) => {
        if (isHourCovered(dayBlocks, hour)) return null;
        return (
          <TouchableOpacity
            key={hour}
            activeOpacity={0.6}
            style={styles.emptyCell}
            onPress={() => onCellPress(day, hour)}
          />
        );
      })}
      {dayBlocks.map((block) => {
        const task = taskById[block.taskId];
        if (!task) return null;
        const left = (block.startHour - hours[0]) * (CELL_WIDTH + CELL_GAP);
        const width = block.duration * CELL_WIDTH + (block.duration - 1) * CELL_GAP;
        return (
          <TouchableOpacity
            key={block.id}
            activeOpacity={0.75}
            style={[styles.block, { left, width, backgroundColor: task.color }]}
            onPress={() => onCellPress(block.day, block.startHour)}
          />
        );
      })}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.dayLabelColumn}>
        <View style={styles.headerSpacer} />
        {DAY_NAMES_SHORT.map((name, day) => (
          <View key={day} style={styles.dayLabelCellDouble}>
            <Text style={styles.dayLabelText}>{name}</Text>
          </View>
        ))}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
          <View style={styles.hourHeaderRow}>
            {HOURS.map((h) => (
              <View key={h} style={styles.hourHeaderCell}>
                <Text style={styles.hourHeaderText}>{h}h</Text>
              </View>
            ))}
          </View>

          {DAY_NAMES_SHORT.map((_, day) => (
            <View key={day}>
              {renderHalfRow(day, morningHours, blocksByDayHalf[day].morning)}
              {renderHalfRow(day, afternoonHours, blocksByDayHalf[day].afternoon)}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 16,
  },
  dayLabelColumn: {
    width: DAY_LABEL_WIDTH,
  },
  headerSpacer: {
    height: CELL_HEIGHT + 8,
  },
  dayLabelCellDouble: {
    height: CELL_HEIGHT * 2 + CELL_GAP, // ocupa as 2 sub-linhas do dia
    justifyContent: 'center',
    marginBottom: CELL_GAP,
  },
  dayLabelText: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.textSecondary,
  },
  hourHeaderRow: {
    flexDirection: 'row',
    gap: CELL_GAP,
    marginBottom: 8,
    height: CELL_HEIGHT,
    alignItems: 'flex-end',
  },
  hourHeaderCell: {
    width: CELL_WIDTH,
    alignItems: 'center',
  },
  hourHeaderText: {
    fontSize: 11,
    color: THEME.textSecondary,
    fontWeight: '600',
  },
  dayRow: {
    flexDirection: 'row',
    gap: CELL_GAP,
    height: CELL_HEIGHT,
    marginBottom: CELL_GAP,
    position: 'relative',
  },
  emptyCell: {
    width: CELL_WIDTH,
    height: CELL_HEIGHT,
    borderRadius: 10,
    backgroundColor: THEME.card,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  block: {
    position: 'absolute',
    top: 0,
    height: CELL_HEIGHT,
    borderRadius: 10,
  },
});