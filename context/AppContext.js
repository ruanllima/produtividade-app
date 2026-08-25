// context/AppContext.js
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { loadAppData, saveAppData } from '../utils/storage';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [weekPlans, setWeekPlans] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const data = await loadAppData();
      if (data) {
        setTasks(data.tasks || []);
        setWeekPlans(data.weekPlans || {});
      }
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (!loading) {
      saveAppData({ tasks, weekPlans });
    }
  }, [tasks, weekPlans, loading]);

  const addTask = useCallback((name, color, weeklyGoalHours) => {
    const newTask = {
      id: `task_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      name: name.trim(),
      color,
      weeklyGoalHours: weeklyGoalHours || 0,
    };
    setTasks((prev) => [...prev, newTask]);
    return newTask;
  }, []);

  const getBlocksForWeek = useCallback(
    (weekKey) => (weekPlans[weekKey] ? weekPlans[weekKey].blocks : []),
    [weekPlans]
  );

  const getBlockAt = useCallback(
    (weekKey, day, hour) => {
      const blocks = weekPlans[weekKey]?.blocks || [];
      return (
        blocks.find(
          (b) => b.day === day && hour >= b.startHour && hour < b.startHour + b.duration
        ) || null
      );
    },
    [weekPlans]
  );

  const hasConflict = useCallback(
    (weekKey, day, startHour, duration, excludeBlockId) => {
      const blocks = weekPlans[weekKey]?.blocks || [];
      const endHour = startHour + duration;
      return blocks.some((b) => {
        if (b.day !== day) return false;
        if (excludeBlockId && b.id === excludeBlockId) return false;
        const bEnd = b.startHour + b.duration;
        return startHour < bEnd && b.startHour < endHour;
      });
    },
    [weekPlans]
  );

  const setBlock = useCallback(
    (weekKey, day, startHour, duration, taskId, existingBlockId) => {
      if (hasConflict(weekKey, day, startHour, duration, existingBlockId)) {
        return { success: false, error: 'conflict' };
      }
      setWeekPlans((prev) => {
        const currentWeek = prev[weekKey] || { blocks: [] };
        let blocks = currentWeek.blocks;
        if (existingBlockId) {
          blocks = blocks.map((b) =>
            b.id === existingBlockId ? { ...b, day, startHour, duration, taskId } : b
          );
        } else {
          blocks = [
            ...blocks,
            {
              id: `block_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
              day,
              startHour,
              duration,
              taskId,
            },
          ];
        }
        return { ...prev, [weekKey]: { blocks } };
      });
      return { success: true };
    },
    [hasConflict]
  );

  const removeBlock = useCallback((weekKey, blockId) => {
    setWeekPlans((prev) => {
      const currentWeek = prev[weekKey] || { blocks: [] };
      return {
        ...prev,
        [weekKey]: { blocks: currentWeek.blocks.filter((b) => b.id !== blockId) },
      };
    });
  }, []);

  return (
    <AppContext.Provider
      value={{
        tasks,
        weekPlans,
        loading,
        addTask,
        getBlocksForWeek,
        getBlockAt,
        setBlock,
        removeBlock,
        hasConflict,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext deve ser usado dentro de AppProvider');
  return ctx;
}