// components/TaskModal.js
import React, { useEffect, useState } from 'react';
import {
  Modal, View, Text, TouchableOpacity, TextInput, StyleSheet, ScrollView, Alert,
} from 'react-native';
import { THEME, PALETTE } from '../constants/colors';
import { DAY_NAMES } from '../utils/dateUtils';

export default function TaskModal({
  visible, day, hour, existingBlock, tasks,
  onClose, onApply, onCreateAndApply, onRemove,
}) {
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [duration, setDuration] = useState(1);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(PALETTE[0]);
  const [newGoal, setNewGoal] = useState('');

  useEffect(() => {
    if (visible) {
      setSelectedTaskId(existingBlock ? existingBlock.taskId : null);
      setDuration(existingBlock ? existingBlock.duration : 1);
      setShowCreateForm(false);
      setNewName('');
      setNewColor(PALETTE[0]);
      setNewGoal('');
    }
  }, [visible, existingBlock]);

  if (!visible) return null;

  const handleSelectTask = (taskId) => {
    if (existingBlock && existingBlock.taskId === taskId) {
      onRemove();
      return;
    }
    setSelectedTaskId(taskId);
    onApply(taskId, duration);
  };

  const handleCreateTask = () => {
    if (!newName.trim()) {
      Alert.alert('Nome obrigatório', 'Digite um nome para a tarefa.');
      return;
    }
    const goalNumber = newGoal ? parseFloat(newGoal.replace(',', '.')) : 0;
    onCreateAndApply(newName.trim(), newColor, isNaN(goalNumber) ? 0 : goalNumber, duration);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <TouchableOpacity activeOpacity={1} style={styles.sheet} onPress={() => {}}>
          <Text style={styles.title}>
            {DAY_NAMES[day]} · {hour}:00–{hour + 1}:00
          </Text>

          <Text style={styles.sectionLabel}>Duração</Text>
          <View style={styles.durationRow}>
            {[1, 2].map((d) => (
              <TouchableOpacity
                key={d}
                style={[styles.durationChip, duration === d && styles.durationChipActive]}
                onPress={() => setDuration(d)}
              >
                <Text
                  style={[
                    styles.durationChipText,
                    duration === d && styles.durationChipTextActive,
                  ]}
                >
                  {d}h
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionLabel}>Tarefas</Text>
          <ScrollView style={{ maxHeight: 180 }}>
            {tasks.map((task) => {
              const active = existingBlock && existingBlock.taskId === task.id;
              return (
                <TouchableOpacity
                  key={task.id}
                  style={[styles.taskRow, active && styles.taskRowActive]}
                  onPress={() => handleSelectTask(task.id)}
                >
                  <View style={[styles.colorDot, { backgroundColor: task.color }]} />
                  <Text style={styles.taskName}>{task.name}</Text>
                  {active && <Text style={styles.activeMark}>✓</Text>}
                </TouchableOpacity>
              );
            })}
            {tasks.length === 0 && (
              <Text style={styles.emptyText}>Nenhuma tarefa criada ainda.</Text>
            )}
          </ScrollView>

          {!showCreateForm ? (
            <TouchableOpacity style={styles.addButton} onPress={() => setShowCreateForm(true)}>
              <Text style={styles.addButtonText}>+ Nova tarefa</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.createForm}>
              <TextInput
                style={styles.input}
                placeholder="Nome da tarefa"
                placeholderTextColor={THEME.textSecondary}
                value={newName}
                onChangeText={setNewName}
              />
              <TextInput
                style={styles.input}
                placeholder="Meta semanal em horas (opcional)"
                placeholderTextColor={THEME.textSecondary}
                keyboardType="numeric"
                value={newGoal}
                onChangeText={setNewGoal}
              />
              <View style={styles.paletteRow}>
                {PALETTE.map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.swatch,
                      { backgroundColor: color },
                      newColor === color && styles.swatchActive,
                    ]}
                    onPress={() => setNewColor(color)}
                  />
                ))}
              </View>
              <View style={styles.createActions}>
                <TouchableOpacity style={styles.cancelButton} onPress={() => setShowCreateForm(false)}>
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveButton} onPress={handleCreateTask}>
                  <Text style={styles.saveButtonText}>Criar e aplicar</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>Fechar</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: THEME.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: THEME.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 32,
    gap: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.text,
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 8,
    marginBottom: 8,
  },
  durationRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 4,
  },
  durationChip: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: THEME.background,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  durationChipActive: {
    backgroundColor: THEME.accent,
    borderColor: THEME.accent,
  },
  durationChipText: {
    color: THEME.text,
    fontWeight: '600',
  },
  durationChipTextActive: {
    color: '#FFFFFF',
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 6,
    backgroundColor: THEME.background,
  },
  taskRowActive: {
    borderWidth: 1.5,
    borderColor: THEME.accent,
  },
  colorDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: 10,
  },
  taskName: {
    fontSize: 14,
    color: THEME.text,
    fontWeight: '500',
    flex: 1,
  },
  activeMark: {
    color: THEME.accent,
    fontWeight: '700',
  },
  emptyText: {
    color: THEME.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 12,
  },
  addButton: {
    marginTop: 10,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.accent,
    alignItems: 'center',
  },
  addButtonText: {
    color: THEME.accent,
    fontWeight: '700',
  },
  createForm: {
    marginTop: 12,
    gap: 10,
  },
  input: {
    backgroundColor: THEME.background,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: THEME.text,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  paletteRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  swatch: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  swatchActive: {
    borderWidth: 3,
    borderColor: THEME.text,
  },
  createActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: THEME.background,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  cancelButtonText: {
    color: THEME.textSecondary,
    fontWeight: '600',
  },
  saveButton: {
    flex: 2,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: THEME.accent,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  closeButton: {
    marginTop: 16,
    alignItems: 'center',
    paddingVertical: 8,
  },
  closeButtonText: {
    color: THEME.textSecondary,
    fontSize: 13,
  },
});