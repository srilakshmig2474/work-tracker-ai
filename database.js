/**
 * database.js
 * State management and localStorage synchronization for the Daily Work Tracker App.
 */

const AppDB = (() => {
  const STORAGE_KEY = 'daily_work_tracker_state';

  // Default state initialization
  const defaultState = {
    tasks: [
      {
        id: 't1',
        name: 'Study Data Structures & Algorithms',
        priority: 'high',
        dueTime: '08:00',
        timeSlot: '08:00 AM',
        duration: 45,
        completed: false,
        createdAt: new Date().toISOString()
      },
      {
        id: 't2',
        name: 'Aptitude Practice & Reasoning',
        priority: 'medium',
        dueTime: '10:00',
        timeSlot: '10:00 AM',
        duration: 30,
        completed: false,
        createdAt: new Date().toISOString()
      },
      {
        id: 't3',
        name: 'Build AI Productivity Project',
        priority: 'high',
        dueTime: '14:00',
        timeSlot: '02:00 PM',
        duration: 60,
        completed: false,
        createdAt: new Date().toISOString()
      },
      {
        id: 't4',
        name: 'Review Daily Progress & Read Blog',
        priority: 'low',
        dueTime: '18:00',
        timeSlot: '06:00 PM',
        duration: 20,
        completed: true,
        completedAt: new Date(Date.now() - 3600000).toISOString(),
        createdAt: new Date().toISOString()
      }
    ],
    focusSessions: [
      {
        date: new Date().toISOString().split('T')[0],
        duration: 25,
        type: 'work',
        timestamp: new Date(Date.now() - 7200000).toISOString()
      },
      {
        date: new Date().toISOString().split('T')[0],
        duration: 25,
        type: 'work',
        timestamp: new Date(Date.now() - 3600000).toISOString()
      }
    ],
    notes: [
      {
        id: 'note_welcome',
        title: 'Welcome to My Notes! 📝',
        body: 'Use this space to write down your goals, meeting notes, ideas, or reminders. You can color-code your notes, search through them, edit existing notes, or delete them when they are no longer needed.',
        color: 'accent',
        updatedAt: new Date().toISOString()
      }
    ],
    settings: {
      theme: 'dark',
      workDuration: 25,
      breakDuration: 5,
      longBreakDuration: 15,
      soundEnabled: true
    }
  };

  let state = { ...defaultState };

  // Load state from localStorage
  const loadState = () => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        state = JSON.parse(data);
        // Ensure structure is correct
        if (!state.tasks) state.tasks = [];
        if (!state.focusSessions) state.focusSessions = [];
        if (!state.notes) state.notes = [];
        if (!state.settings) state.settings = { ...defaultState.settings };
      } else {
        state = { ...defaultState };
        saveState();
      }
    } catch (e) {
      console.error('Error loading state from localStorage:', e);
      state = { ...defaultState };
    }
    return state;
  };

  // Save state to localStorage
  const saveState = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      // Dispatch custom event to notify components of state changes
      window.dispatchEvent(new CustomEvent('appStateChanged', { detail: state }));
    } catch (e) {
      console.error('Error saving state to localStorage:', e);
    }
  };

  // Initialize
  loadState();

  return {
    getState: () => state,

    // Task Management
    getTasks: () => state.tasks,
    
    addTask: (task) => {
      const newTask = {
        id: 'task_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        name: task.name,
        priority: task.priority || 'medium',
        dueTime: task.dueTime || '12:00',
        timeSlot: task.timeSlot || '',
        duration: parseInt(task.duration) || 25,
        completed: false,
        createdAt: new Date().toISOString()
      };
      state.tasks.push(newTask);
      saveState();
      return newTask;
    },

    updateTask: (id, updatedFields) => {
      const index = state.tasks.findIndex(t => t.id === id);
      if (index !== -1) {
        state.tasks[index] = { ...state.tasks[index], ...updatedFields };
        saveState();
        return state.tasks[index];
      }
      return null;
    },

    toggleTaskCompletion: (id) => {
      const index = state.tasks.findIndex(t => t.id === id);
      if (index !== -1) {
        const completed = !state.tasks[index].completed;
        state.tasks[index].completed = completed;
        state.tasks[index].completedAt = completed ? new Date().toISOString() : null;
        saveState();
        return state.tasks[index];
      }
      return null;
    },

    deleteTask: (id) => {
      state.tasks = state.tasks.filter(t => t.id !== id);
      saveState();
    },

    clearCompletedTasks: () => {
      state.tasks = state.tasks.filter(t => !t.completed);
      saveState();
    },

    // Focus Sessions
    getFocusSessions: () => state.focusSessions,

    addFocusSession: (durationMinutes, type = 'work') => {
      const newSession = {
        date: new Date().toISOString().split('T')[0],
        duration: durationMinutes,
        type: type,
        timestamp: new Date().toISOString()
      };
      state.focusSessions.push(newSession);
      saveState();
      return newSession;
    },

    // Settings
    getSettings: () => state.settings,

    updateSettings: (newSettings) => {
      state.settings = { ...state.settings, ...newSettings };
      saveState();
      return state.settings;
    },

    // Notes Management
    getNotes: () => {
      if (!state.notes) state.notes = [];
      return [...state.notes].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    },

    addNote: (note) => {
      if (!state.notes) state.notes = [];
      const newNote = {
        id: 'note_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        title: note.title || 'Untitled Note',
        body: note.body || '',
        color: note.color || 'accent',
        updatedAt: new Date().toISOString()
      };
      state.notes.push(newNote);
      saveState();
      return newNote;
    },

    updateNote: (id, updatedFields) => {
      if (!state.notes) state.notes = [];
      const index = state.notes.findIndex(n => n.id === id);
      if (index !== -1) {
        state.notes[index] = { 
          ...state.notes[index], 
          ...updatedFields,
          updatedAt: new Date().toISOString()
        };
        saveState();
        return state.notes[index];
      }
      return null;
    },

    deleteNote: (id) => {
      if (!state.notes) state.notes = [];
      state.notes = state.notes.filter(n => n.id !== id);
      saveState();
    },

    // Diagnostic reset (helpful helper)
    resetDatabase: () => {
      state = {
        ...defaultState,
        tasks: defaultState.tasks.map(t => ({ ...t, id: 'task_' + Math.random().toString(36).substr(2, 9) })),
        notes: [
          {
            id: 'note_welcome',
            title: 'Welcome to My Notes! 📝',
            body: 'Use this space to write down your goals, meeting notes, ideas, or reminders. You can color-code your notes, search through them, edit existing notes, or delete them when they are no longer needed.',
            color: 'accent',
            updatedAt: new Date().toISOString()
          }
        ]
      };
      saveState();
    }
  };
})();
