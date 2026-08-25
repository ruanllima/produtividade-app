// screens/WeekScreen.js
import React, { useEffect, useMemo, useState } from 'react';
import { View, StyleSheet, SafeAreaView, Alert, Platform } from 'react-native';
import { useAppContext } from '../context/AppContext';
import WeekGrid from '../components/WeekGrid';
import TaskModal from '../components/TaskModal';
import Legend from '../components/Legend';
import { THEME } from '../constants/colors';
import { computeCarriedDeficit, calculateRealizedHours } from '../utils/goals';

export default function WeekScreen({ route, navigation }) {
  const { weekKey, label } = route.params;
  const { tasks, weekPlans, getBlocksForWeek, getBlockAt, setBlock, removeBlock, addTask } =
    useAppContext();

  useEffect(() => {
    navigation.setOptions({ title: label });
  }, [label, navigation]);

  const blocks = getBlocksForWeek(weekKey);

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCell, setSelectedCell] = useState(null); // {day, hour}

  const deficits = useMemo(() => {
    const result = {};
    tasks.forEach((task) => {
      if (task.weeklyGoalHours > 0) {
        const carriedIn = computeCarriedDeficit(weekKey, task.id, task.weeklyGoalHours, weekPlans);
        const goalTotal = task.weeklyGoalHours + carriedIn;
        const realized = calculateRealizedHours(blocks, task.id);
        const carriedOut = Math.max(0, goalTotal - realized);
        result[task.id] = { carriedIn, carriedOut };
      }
    });
    return result;
  }, [tasks, weekPlans, weekKey, blocks]);

  const existingBlock = selectedCell
    ? getBlockAt(weekKey, selectedCell.day, selectedCell.hour)
    : null;

  const handleCellPress = (day, hour) => {
    setSelectedCell({ day, hour });
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedCell(null);
  };

  const alertConflict = () => {
    const message =
      'Já existe uma tarefa ocupando parte desse intervalo. Escolha outro horário ou duração.';
    if (Platform.OS === 'web') {
      window.alert(message);
    } else {
      Alert.alert('Conflito de horário', message);
    }
  };

  const handleApply = (taskId, duration) => {
    const startHour = existingBlock ? existingBlock.startHour : selectedCell.hour;
    const result = setBlock(
      weekKey, selectedCell.day, startHour, duration, taskId, existingBlock?.id
    );
    if (!result.success) {
      alertConflict();
      return;
    }
    closeModal();
  };

  const handleCreateAndApply = (name, color, goal, duration) => {
    const newTask = addTask(name, color, goal);
    const startHour = existingBlock ? existingBlock.startHour : selectedCell.hour;
    const result = setBlock(
      weekKey, selectedCell.day, startHour, duration, newTask.id, existingBlock?.id
    );
    if (!result.success) {
      alertConflict();
      return;
    }
    closeModal();
  };

  const handleRemove = () => {
    if (existingBlock) removeBlock(weekKey, existingBlock.id);
    closeModal();
  };

  return (
    <SafeAreaView style={styles.container}>
      <Legend tasks={tasks} blocks={blocks} deficits={deficits} />
      <View style={styles.gridWrap}>
        <WeekGrid blocks={blocks} tasks={tasks} onCellPress={handleCellPress} />
      </View>
      <TaskModal
        visible={modalVisible}
        day={selectedCell?.day ?? 0}
        hour={selectedCell?.hour ?? 7}
        existingBlock={existingBlock}
        tasks={tasks}
        onClose={closeModal}
        onApply={handleApply}
        onCreateAndApply={handleCreateAndApply}
        onRemove={handleRemove}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background,
  },
  gridWrap: {
    flex: 1,
    paddingTop: 8,
  },
});