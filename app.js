/**
 * app.js
 * Main application coordinator for Daily Work Tracker App.
 * Manages UI rendering, custom timers, dynamic timetable layout, sound synthesis, chart modules, and modals.
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- UI Elements ---
  const sidebarScoreRing = document.getElementById('sidebar-score-ring');
  const sidebarScoreText = document.getElementById('sidebar-score-text');
  const sidebarScoreCaption = document.getElementById('sidebar-score-caption');
  
  const headerGreeting = document.getElementById('header-greeting');
  const headerClock = document.getElementById('header-clock');
  const headerDate = document.getElementById('header-date');
  
  const navItems = document.querySelectorAll('.nav-item');
  const viewPanels = document.querySelectorAll('.view-panel');
  
  // Dashboard panel targets
  const dashProductivityScore = document.getElementById('dash-productivity-score');
  const dashCompletedRatio = document.getElementById('dash-completed-ratio');
  const dashFocusMinutes = document.getElementById('dash-focus-minutes');
  const dashTimerDigits = document.getElementById('dash-timer-digits');
  const miniTimerToggle = document.getElementById('mini-timer-toggle');
  const miniTimerReset = document.getElementById('mini-timer-reset');
  const dashAIBubble = document.getElementById('dash-ai-bubble');
  const dashAIRemindersList = document.getElementById('dash-ai-reminders-list');
  const dashTasksContainer = document.getElementById('dash-tasks-container');
  const dashSuggestionText = document.getElementById('dash-suggestion-text');
  const dashViewTasksBtn = document.getElementById('dash-view-tasks-btn');
  
  // Tasks Manager targets
  const tasksActiveContainer = document.getElementById('tasks-active-container');
  const tasksCompletedContainer = document.getElementById('tasks-completed-container');
  const clearCompletedBtn = document.getElementById('clear-completed-btn');
  const tasksPanelSearch = document.getElementById('tasks-panel-search');
  const filterBtns = document.querySelectorAll('.filter-btn');
  
  // Timetable targets
  const scheduleTimetableBody = document.getElementById('schedule-timetable-body');
  const scheduleLiveBar = document.getElementById('schedule-live-bar');
  const scheduleHeaderDayLabel = document.getElementById('schedule-header-day-label');
  
  // Timer targets
  const timerProgressRing = document.getElementById('timer-progress-ring');
  const timerDigitsDisplay = document.getElementById('timer-digits-display');
  const timerStateCaption = document.getElementById('timer-state-caption');
  const timerToggleBtn = document.getElementById('timer-toggle-btn');
  const timerToggleIcon = document.getElementById('timer-toggle-icon');
  const timerResetBtn = document.getElementById('timer-reset-btn');
  const timerSkipBtn = document.getElementById('timer-skip-btn');
  const timerModeBtns = document.querySelectorAll('.timer-mode-btn');
  const timerRoundsToday = document.getElementById('timer-rounds-today');
  const timerMinutesToday = document.getElementById('timer-minutes-today');
  
  // Timer Settings spinners
  const cfgWorkTime = document.getElementById('cfg-work-time');
  const cfgBreakTime = document.getElementById('cfg-break-time');
  const cfgLongBreakTime = document.getElementById('cfg-long-break-time');
  const cfgSoundEnabled = document.getElementById('cfg-sound-enabled');
  
  // AI Page targets
  const aiPanelScoreDigits = document.getElementById('ai-panel-score-digits');
  const aiPanelScoreBadge = document.getElementById('ai-panel-score-badge');
  const aiPanelFocusSuggestion = document.getElementById('ai-panel-focus-suggestion');
  const aiPanelAuditsList = document.getElementById('ai-panel-audits-list');
  const aiChatHistoryContainer = document.getElementById('ai-chat-history-container');
  const aiChatTextInput = document.getElementById('ai-chat-text-input');
  const aiChatSendBtn = document.getElementById('ai-chat-send-btn');
  const presetPills = document.querySelectorAll('.preset-pill');
  
  // Modals targets
  const taskCreatorModal = document.getElementById('task-creator-modal');
  const taskModalTitle = document.getElementById('task-modal-title');
  const taskModalForm = document.getElementById('task-modal-form');
  const formTaskId = document.getElementById('form-task-id');
  const formTaskName = document.getElementById('form-task-name');
  const formTaskPriority = document.getElementById('form-task-priority');
  const formTaskDuration = document.getElementById('form-task-duration');
  const formTaskTimeSlot = document.getElementById('form-task-timeslot');
  const formCancelBtn = document.getElementById('form-cancel-btn');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const headerAddTaskBtn = document.getElementById('header-add-task-btn');
  const tasksAddTaskBtn = document.getElementById('tasks-add-task-btn');
  
  // Themes targets
  const themeDarkBtn = document.getElementById('theme-dark-btn');
  const themeLightBtn = document.getElementById('theme-light-btn');
  
  // Mobile drawer hamburger targets
  const mobileHamburger = document.getElementById('mobile-hamburger');
  const appSidebar = document.getElementById('app-sidebar');

  // --- App Variables / State Refs ---
  let activeFilter = 'all';
  let chartInstance = null;
  
  // Focus Timer Logic State
  let timerState = 'idle'; // 'idle', 'running', 'paused'
  let timerMode = 'work'; // 'work', 'short-break', 'long-break'
  let timeLeft = 25 * 60; 
  let totalDuration = 25 * 60;
  let timerInterval = null;

  // --- Real-time Clock Widget ---
  const startRealTimeClock = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // 0 hour should be 12
      const timeStr = `${String(hours).padStart(2, '0')}:${minutes}:${seconds} ${ampm}`;
      
      const dayName = days[now.getDay()];
      const monthName = months[now.getMonth()];
      const dateVal = now.getDate();
      const year = now.getFullYear();
      const dateStr = `${dayName}, ${monthName} ${dateVal}, ${year}`;
      
      // Update Header Clock Nodes
      headerClock.textContent = `${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
      headerDate.textContent = dateStr;
      
      // Set Schedule Planner Panel Header details
      scheduleHeaderDayLabel.textContent = `${dayName} - ${monthName} ${dateVal}`;

      // Live timeline synchronization in Schedule
      updateLiveScheduleIndicator(now);
    };
    
    updateTime();
    setInterval(updateTime, 1000);
  };

  // Dynamic schedule pointer placement
  const updateLiveScheduleIndicator = (now) => {
    const hours = now.getHours();
    const minutes = now.getMinutes();
    
    // Planner covers 6:00 AM to 11:00 PM (6 to 23 in 24hr scale)
    if (hours >= 6 && hours <= 23) {
      scheduleLiveBar.style.display = 'flex';
      
      // Row height is 70px. Initial row starts at 6:00 AM.
      const hourOffset = hours - 6;
      const minuteFraction = minutes / 60;
      const topPosition = (hourOffset * 70) + (minuteFraction * 70);
      
      scheduleLiveBar.style.top = `${topPosition}px`;
    } else {
      scheduleLiveBar.style.display = 'none';
    }
  };

  // --- Dynamic Timetable Grid Builder ---
  const renderScheduleGridSlots = () => {
    // Timetable Covers: 6 AM to 11 PM
    const startHour = 6;
    const endHour = 23;
    
    // Clear old rows, preserving the live indicator bar
    const rows = scheduleTimetableBody.querySelectorAll('.schedule-row');
    rows.forEach(r => r.remove());

    for (let h = startHour; h <= endHour; h++) {
      const hr24 = h;
      const ampm = hr24 >= 12 ? 'PM' : 'AM';
      let hr12 = hr24 % 12;
      hr12 = hr12 ? hr12 : 12;
      const timeLabel = `${String(hr12).padStart(2, '0')}:00 ${ampm}`;

      const row = document.createElement('div');
      row.className = 'schedule-row';
      row.dataset.hour = timeLabel;
      row.innerHTML = `
        <div class="schedule-row-time">${timeLabel}</div>
        <div class="schedule-row-slot" id="slot-${timeLabel.replace(' ', '-')}"></div>
      `;

      // Quick slot assignment listener
      row.addEventListener('click', (e) => {
        // Prevent launching modal if task card is clicked
        if (e.target.closest('.schedule-task-card')) return;
        
        // Open create modal pre-filled with this hours slot
        openTaskCreatorModal(null, timeLabel);
      });

      scheduleTimetableBody.appendChild(row);
    }
  };

  // --- Dynamic Greeting Messages ---
  const updateGreetingMessage = () => {
    const hour = new Date().getHours();
    let greet = "Good afternoon";
    if (hour < 12) greet = "Good morning";
    else if (hour > 17) greet = "Good evening";
    
    headerGreeting.textContent = `${greet}, Achiever!`;
  };

  // --- Synthesized Sound Alerts ---
  const synthesizeCompletionBeep = () => {
    const isEnabled = cfgSoundEnabled.checked;
    if (!isEnabled) return;
    
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      
      // Dual electronic chime (Success vibe)
      const playTone = (freq, startTime, duration) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);
        
        gain.gain.setValueAtTime(0.12, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration - 0.05);
        
        osc.start(startTime);
        osc.stop(startTime + duration);
      };

      const now = audioCtx.currentTime;
      playTone(523.25, now, 0.2); // C5 note
      playTone(659.25, now + 0.18, 0.4); // E5 note
    } catch (e) {
      console.warn("AudioContext failed or blocked by browser policies:", e);
    }
  };

  // --- Toast Notifications System ---
  const showToast = (message, type = 'accent') => {
    const toastContainer = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let iconName = 'bell';
    if (type === 'success') iconName = 'check-circle';
    else if (type === 'warning') iconName = 'alert-triangle';
    else if (type === 'danger') iconName = 'x-circle';

    toast.innerHTML = `
      <i data-lucide="${iconName}"></i>
      <span>${message}</span>
    `;

    toastContainer.appendChild(toast);
    lucide.createIcons();

    // Auto delete toast after delay
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(50px)';
      setTimeout(() => toast.remove(), 250);
    }, 4000);
  };

  // --- Sidebar & Dashboard Metrics Updater ---
  const updateVisualMetrics = () => {
    const tasks = AppDB.getTasks();
    const sessions = AppDB.getFocusSessions();
    
    // AI Score and status metrics
    const productivityScore = AIAssistant.getScore(tasks, sessions);
    const overdueList = AIAssistant.getOverdue(tasks);
    const suggestions = AIAssistant.getSuggestions(sessions);
    const reminders = AIAssistant.getReminders(tasks, sessions);
    
    const todayStr = new Date().toISOString().split('T')[0];
    const completedToday = tasks.filter(t => t.completed && t.completedAt && t.completedAt.startsWith(todayStr));
    const focusToday = sessions.filter(s => s.date === todayStr && s.type === 'work');
    const totalFocusMins = focusToday.reduce((acc, s) => acc + s.duration, 0);

    // 1. Sidebar rating indicator rings
    const perimeter = 2 * Math.PI * 37; // 232.48px
    const offset = perimeter - (productivityScore / 100) * perimeter;
    sidebarScoreRing.style.strokeDashoffset = offset;
    sidebarScoreText.textContent = `${productivityScore}%`;

    // Dynamic description caption based on rating
    if (productivityScore >= 80) {
      sidebarScoreCaption.textContent = "Hyper-Productive Legend! Exceptional output.";
      sidebarScoreCaption.style.color = "var(--success-color)";
    } else if (productivityScore >= 50) {
      sidebarScoreCaption.textContent = "Flow State Master. Steady task completion.";
      sidebarScoreCaption.style.color = "var(--accent-color)";
    } else if (productivityScore >= 20) {
      sidebarScoreCaption.textContent = "Consistent Doer. Keep building momentum!";
      sidebarScoreCaption.style.color = "var(--warning-color)";
    } else {
      sidebarScoreCaption.textContent = "Rookie Achiever. Begin your first focus sprint.";
      sidebarScoreCaption.style.color = "var(--text-secondary)";
    }

    // 2. Header welcome paragraph sync
    const activePending = tasks.filter(t => !t.completed).length;
    const subheader = document.querySelector('.greeting-section p');
    if (activePending === 0) {
      subheader.textContent = "Excellent work! All pending tasks are cleared.";
    } else {
      subheader.textContent = `Let's make today count. You have ${activePending} active task(s) waiting for action.`;
    }

    // 3. Dashboard card widgets values
    dashProductivityScore.textContent = `${productivityScore}%`;
    dashCompletedRatio.textContent = `${completedToday.length}/${tasks.length}`;
    dashFocusMinutes.textContent = `${totalFocusMins}m`;

    // 4. Update mini active clock widget state indicators
    timerRoundsToday.textContent = focusToday.length;
    timerMinutesToday.textContent = `${totalFocusMins}m`;

    // 5. Update full AI diagnostic card panels
    aiPanelScoreDigits.textContent = `${productivityScore}%`;
    if (productivityScore >= 80) {
      aiPanelScoreBadge.textContent = "Level: Hyper-Productive Legend";
      aiPanelScoreBadge.style.color = "var(--success-color)";
    } else if (productivityScore >= 50) {
      aiPanelScoreBadge.textContent = "Level: Flow State Master";
      aiPanelScoreBadge.style.color = "var(--accent-color)";
    } else if (productivityScore >= 20) {
      aiPanelScoreBadge.textContent = "Level: Consistent Doer";
      aiPanelScoreBadge.style.color = "var(--warning-color)";
    } else {
      aiPanelScoreBadge.textContent = "Level: Rookie Achiever";
      aiPanelScoreBadge.style.color = "var(--text-secondary)";
    }

    aiPanelFocusSuggestion.innerHTML = suggestions;

    // AI diagnostic warnings items
    aiPanelAuditsList.innerHTML = '';
    const tipsList = reminders;
    
    // Sync dashboard AI bubbles
    if (tipsList.length > 0) {
      dashAIBubble.innerHTML = `Scanning metrics... Found <strong>${tipsList.length} alert(s)</strong>. Optimize focus to clear penalties.`;
      
      dashAIRemindersList.innerHTML = '';
      tipsList.forEach(tip => {
        // Dashboard banner notification lists
        const node = document.createElement('div');
        node.className = `ai-advisor-tip-item ${tip.type}`;
        node.innerHTML = `
          <i data-lucide="${tip.type === 'warning' ? 'alert-octagon' : tip.type === 'success' ? 'sparkles' : 'info'}"></i>
          <span>${tip.text}</span>
        `;
        dashAIRemindersList.appendChild(node);

        // Sidebar analytical tab lists
        const node2 = document.createElement('div');
        node2.className = `ai-advisor-tip-item ${tip.type}`;
        node2.style.fontSize = '0.75rem';
        node2.innerHTML = `
          <i data-lucide="${tip.type === 'warning' ? 'alert-octagon' : tip.type === 'success' ? 'sparkles' : 'info'}" style="width:14px; height:14px;"></i>
          <span>${tip.text}</span>
        `;
        aiPanelAuditsList.appendChild(node2);
      });
    } else {
      dashAIBubble.textContent = "Congratulations! Your schedule is perfectly optimized and balanced. No overdue item penalty active.";
      dashAIRemindersList.innerHTML = `
        <div class="ai-advisor-tip-item success">
          <i data-lucide="award"></i>
          <span>No schedule conflicts or delays detected. Great job staying focused!</span>
        </div>
      `;
      aiPanelAuditsList.innerHTML = `
        <div class="ai-advisor-tip-item success" style="font-size:0.75rem;">
          <i data-lucide="award" style="width:14px; height:14px;"></i>
          <span>Workspace status healthy. Focus timer active.</span>
        </div>
      `;
    }

    lucide.createIcons();
    
    // Refresh Focus Graph
    renderFocusAnalyticsChart();
  };

  // --- Dynamic Dashboard & Tasks Manager rendering ---
  const renderAllTaskPanels = () => {
    const tasks = AppDB.getTasks();
    const searchQuery = tasksPanelSearch.value.toLowerCase().trim();

    // 1. DASHBOARD COMPACT TASK LIST RENDER
    // Only shows top pending tasks, sorted by Priority (High, Medium, Low)
    dashTasksContainer.innerHTML = '';
    const pendingTasks = tasks.filter(t => !t.completed);
    
    const sortedPending = [...pendingTasks].sort((a, b) => {
      const priorityWeights = { high: 3, medium: 2, low: 1 };
      if (priorityWeights[a.priority] !== priorityWeights[b.priority]) {
        return priorityWeights[b.priority] - priorityWeights[a.priority];
      }
      if (!a.dueTime && b.dueTime) return 1;
      if (a.dueTime && !b.dueTime) return -1;
      if (!a.dueTime && !b.dueTime) return 0;
      return a.dueTime.localeCompare(b.dueTime);
    });

    if (sortedPending.length === 0) {
      dashTasksContainer.innerHTML = `
        <div class="empty-state">
          <i data-lucide="check-circle-2"></i>
          <p>Workspace fully cleared. No pending items!</p>
        </div>
      `;
    } else {
      // Show maximum 3 top tasks on dashboard panel
      const dashboardSelection = sortedPending.slice(0, 3);
      dashboardSelection.forEach(task => {
        const taskRow = createTaskHtmlNode(task, 'dash');
        dashTasksContainer.appendChild(taskRow);
      });
    }

    // 2. MAIN TASKS MANAGER PANEL RENDER
    tasksActiveContainer.innerHTML = '';
    tasksCompletedContainer.innerHTML = '';

    const managerActiveTasks = pendingTasks.filter(t => {
      const matchesSearch = t.name.toLowerCase().includes(searchQuery);
      const matchesFilter = activeFilter === 'all' || t.priority === activeFilter;
      return matchesSearch && matchesFilter;
    });

    const managerCompletedTasks = tasks.filter(t => {
      const matchesSearch = t.name.toLowerCase().includes(searchQuery);
      const matchesFilter = activeFilter === 'all' || t.priority === activeFilter;
      return t.completed && matchesSearch && matchesFilter;
    });

    // Active block lists
    if (managerActiveTasks.length === 0) {
      tasksActiveContainer.innerHTML = `
        <div class="empty-state">
          <i data-lucide="clipboard-list"></i>
          <p>No active tasks matching selections. Create one!</p>
        </div>
      `;
    } else {
      managerActiveTasks.forEach(task => {
        const taskRow = createTaskHtmlNode(task, 'manager');
        tasksActiveContainer.appendChild(taskRow);
      });
    }

    // Completed block lists
    if (managerCompletedTasks.length === 0) {
      tasksCompletedContainer.innerHTML = `
        <div class="empty-state" style="padding: 1.5rem;">
          <p style="font-size: 0.8rem;">No completed tasks today yet.</p>
        </div>
      `;
    } else {
      managerCompletedTasks.forEach(task => {
        const taskRow = createTaskHtmlNode(task, 'manager');
        tasksCompletedContainer.appendChild(taskRow);
      });
    }

    // 3. DAILY TIMETABLE ASSIGNMENTS RENDER
    // Clear all previously assigned cards inside rows
    const hourSlots = scheduleTimetableBody.querySelectorAll('.schedule-row-slot');
    hourSlots.forEach(slot => {
      slot.innerHTML = '';
    });

    tasks.forEach(task => {
      if (task.timeSlot) {
        const slotId = `slot-${task.timeSlot.replace(' ', '-')}`;
        const slotContainer = document.getElementById(slotId);
        
        if (slotContainer) {
          const card = document.createElement('div');
          card.className = `schedule-task-card ${task.priority} ${task.completed ? 'completed' : ''}`;
          card.innerHTML = `
            <div class="schedule-task-info">
              <span class="schedule-task-title">${task.name}</span>
              <span class="schedule-task-duration">
                <i data-lucide="clock" style="width:12px; height:12px; display:inline; vertical-align:middle;"></i>
                Due: ${task.dueTime} | ${task.duration} mins
              </span>
            </div>
            <div style="font-size: 0.7rem; font-weight: 600; text-transform: uppercase; color: var(--text-tertiary);">
              ${task.priority}
            </div>
          `;

          // Quick trigger to complete or edit scheduler blocks
          card.addEventListener('click', (e) => {
            e.stopPropagation();
            openTaskCreatorModal(task);
          });

          slotContainer.appendChild(card);
        }
      }
    });

    lucide.createIcons();
  };

  // Helper factory for creating task HTML nodes
  const createTaskHtmlNode = (task, panelContext) => {
    const card = document.createElement('div');
    card.className = 'task-item';
    card.dataset.id = task.id;

    card.innerHTML = `
      <div class="task-checkbox-wrapper">
        <label>
          <input type="checkbox" class="task-complete-trigger" ${task.completed ? 'checked' : ''}>
          <span class="custom-checkbox">
            <i data-lucide="check"></i>
          </span>
        </label>
        <div class="task-text-container">
          <span class="task-title-text">${task.name}</span>
          <div class="task-meta-row">
            <span class="task-priority-badge ${task.priority}">${task.priority}</span>
            ${task.dueTime ? `<span><i data-lucide="clock" style="width:12px; height:12px; display:inline; vertical-align:middle; margin-right:2px;"></i>Due: ${task.dueTime}</span>` : ''}
            ${task.timeSlot ? `<span><i data-lucide="calendar" style="width:12px; height:12px; display:inline; vertical-align:middle; margin-right:2px;"></i>${task.timeSlot}</span>` : ''}
          </div>
        </div>
      </div>
      <div class="task-actions">
        <button class="task-btn edit-task-trigger" title="Edit this task details">
          <i data-lucide="edit-3" style="width: 16px;"></i>
        </button>
        <button class="task-btn delete delete-task-trigger" title="Delete this task">
          <i data-lucide="trash-2" style="width: 16px;"></i>
        </button>
      </div>
    `;

    // Hook up triggers inside item
    const checkTrigger = card.querySelector('.task-complete-trigger');
    checkTrigger.addEventListener('change', () => {
      AppDB.toggleTaskCompletion(task.id);
      const updated = AppDB.getTasks().find(t => t.id === task.id);
      
      if (updated.completed) {
        showToast(`Task completed! (+15 Productivity Points)`, 'success');
        synthesizeCompletionBeep();
      } else {
        showToast('Task marked incomplete.', 'accent');
      }
      
      updateVisualMetrics();
      renderAllTaskPanels();
    });

    const editTrigger = card.querySelector('.edit-task-trigger');
    editTrigger.addEventListener('click', () => {
      openTaskCreatorModal(task);
    });

    const deleteTrigger = card.querySelector('.delete-task-trigger');
    deleteTrigger.addEventListener('click', () => {
      AppDB.deleteTask(task.id);
      showToast('Task removed from workspace.', 'danger');
      updateVisualMetrics();
      renderAllTaskPanels();
    });

    return card;
  };

  // --- Modals Management Form Logic ---
  const openTaskCreatorModal = (task = null, prefilledTimeSlot = '') => {
    taskCreatorModal.style.display = 'flex';
    taskModalForm.reset();

    if (task) {
      // Modify/Edit existing mode
      taskModalTitle.textContent = "Modify Workspace Task";
      formTaskId.value = task.id;
      formTaskName.value = task.name;
      formTaskPriority.value = task.priority;
      formTaskDuration.value = task.duration;
      formTaskTimeSlot.value = task.dueTime || '';
    } else {
      // Add/Create new mode
      taskModalTitle.textContent = "Create New task";
      formTaskId.value = '';
      
      if (prefilledTimeSlot) {
        let hour = parseInt(prefilledTimeSlot);
        const ampm = prefilledTimeSlot.includes('PM') ? 'PM' : 'AM';
        if (ampm === 'PM' && hour !== 12) hour += 12;
        if (ampm === 'AM' && hour === 12) hour = 0;
        formTaskTimeSlot.value = `${String(hour).padStart(2, '0')}:00`;
      } else {
        const now = new Date();
        formTaskTimeSlot.value = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      }
    }

    lucide.createIcons();
  };

  const closeTaskCreatorModal = () => {
    taskCreatorModal.style.display = 'none';
  };

  // Handle Form Submission
  taskModalForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const id = formTaskId.value;
    const timeVal = formTaskTimeSlot.value;
    let dueTime = "";
    let timeSlot = "";

    if (timeVal) {
      dueTime = timeVal;
      const [hourStr] = timeVal.split(':');
      let hour = parseInt(hourStr);
      if (!isNaN(hour)) {
        if (hour < 6) hour = 6;
        if (hour > 23) hour = 23;
        const ampm = hour >= 12 ? 'PM' : 'AM';
        let hr12 = hour % 12;
        hr12 = hr12 ? hr12 : 12;
        timeSlot = `${String(hr12).padStart(2, '0')}:00 ${ampm}`;
      }
    }

    const taskDetails = {
      name: formTaskName.value.trim(),
      priority: formTaskPriority.value,
      dueTime: dueTime,
      duration: parseInt(formTaskDuration.value) || 25,
      timeSlot: timeSlot
    };

    if (id) {
      // Update DB record
      AppDB.updateTask(id, taskDetails);
      showToast('Task details modified successfully.', 'success');
    } else {
      // Insert new DB record
      AppDB.addTask(taskDetails);
      showToast('New task added to active list.', 'success');
    }

    closeTaskCreatorModal();
    updateVisualMetrics();
    renderAllTaskPanels();
  });

  // --- Focus Timer / Pomodoro Engine Loop ---
  const syncTimerModeSettings = () => {
    const workMins = parseInt(cfgWorkTime.value) || 25;
    const breakMins = parseInt(cfgBreakTime.value) || 5;
    const longBreakMins = parseInt(cfgLongBreakTime.value) || 15;

    // Apply values to Database settings
    AppDB.updateSettings({
      workDuration: workMins,
      breakDuration: breakMins,
      longBreakDuration: longBreakMins
    });

    if (timerState === 'idle') {
      applyTimerModeDuration();
    }
  };

  const applyTimerModeDuration = () => {
    const settings = AppDB.getSettings();
    let mins = settings.workDuration;
    
    if (timerMode === 'short-break') mins = settings.breakDuration;
    else if (timerMode === 'long-break') mins = settings.longBreakDuration;

    timeLeft = mins * 60;
    totalDuration = mins * 60;
    
    updateTimerProgressRing();
  };

  const updateTimerProgressRing = () => {
    // 1. Digital text digits sync
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    const displayStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    
    timerDigitsDisplay.textContent = displayStr;
    dashTimerDigits.textContent = displayStr;

    // 2. Large Circular SVG Progress sync (dasharray = 691.15 for r=110)
    // 2 * PI * 110 = 691.15
    const perimeter = 2 * Math.PI * 110; 
    timerProgressRing.style.strokeDasharray = perimeter;
    
    const percentageLeft = timeLeft / totalDuration;
    const offset = perimeter - (percentageLeft * perimeter);
    timerProgressRing.style.strokeDashoffset = offset;

    // Color code rings dynamically based on mode
    if (timerMode === 'work') {
      timerProgressRing.style.stroke = 'var(--accent-color)';
      timerStateCaption.textContent = "Deep Focus";
      timerStateCaption.style.color = 'var(--accent-color)';
    } else {
      timerProgressRing.style.stroke = 'var(--success-color)';
      timerStateCaption.textContent = timerMode === 'short-break' ? 'Short Rest' : 'Long Rest';
      timerStateCaption.style.color = 'var(--success-color)';
    }
  };

  const startFocusTimer = () => {
    if (timerState === 'running') return;
    
    timerState = 'running';
    
    // Toggle Button visual state icons
    timerToggleIcon.setAttribute('data-lucide', 'pause');
    miniTimerToggle.innerHTML = '<i data-lucide="pause"></i>';
    lucide.createIcons();

    timerInterval = setInterval(() => {
      timeLeft--;
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        handleTimerIntervalCompleted();
      } else {
        updateTimerProgressRing();
      }
    }, 1000);

    showToast(`Focus session started: ${timerMode.replace('-', ' ')}`, 'accent');
  };

  const pauseFocusTimer = () => {
    if (timerState !== 'running') return;

    timerState = 'paused';
    clearInterval(timerInterval);

    // Toggle Button visual state icons
    timerToggleIcon.setAttribute('data-lucide', 'play');
    miniTimerToggle.innerHTML = '<i data-lucide="play"></i>';
    lucide.createIcons();

    showToast('Focus session paused.', 'warning');
  };

  const resetFocusTimer = () => {
    timerState = 'idle';
    clearInterval(timerInterval);
    
    // Force icons back to play
    timerToggleIcon.setAttribute('data-lucide', 'play');
    miniTimerToggle.innerHTML = '<i data-lucide="play"></i>';
    lucide.createIcons();

    applyTimerModeDuration();
    showToast('Focus session reset.', 'accent');
  };

  const skipFocusTimerInterval = () => {
    pauseFocusTimer();
    showToast('Session interval skipped.', 'warning');
    
    // Cycles modes: Work -> Short Break -> Work...
    if (timerMode === 'work') {
      switchTimerMode('short-break');
    } else {
      switchTimerMode('work');
    }
  };

  const handleTimerIntervalCompleted = () => {
    timerState = 'idle';
    clearInterval(timerInterval);
    
    timerToggleIcon.setAttribute('data-lucide', 'play');
    miniTimerToggle.innerHTML = '<i data-lucide="play"></i>';
    lucide.createIcons();

    synthesizeCompletionBeep();

    if (timerMode === 'work') {
      const settings = AppDB.getSettings();
      // Record completed Work Session in Database analytics
      AppDB.addFocusSession(settings.workDuration, 'work');
      
      showToast(`Magnificent effort! You crushed a ${settings.workDuration}-minute focus block.`, 'success');
      
      // Auto cycle into Short Break
      switchTimerMode('short-break');
    } else {
      showToast('Rest break complete! Ready to start working?', 'success');
      switchTimerMode('work');
    }

    updateVisualMetrics();
  };

  const switchTimerMode = (targetMode) => {
    timerMode = targetMode;

    // Highlights appropriate selector tabs
    timerModeBtns.forEach(btn => {
      if (btn.dataset.mode === targetMode) btn.classList.add('active');
      else btn.classList.remove('active');
    });

    applyTimerModeDuration();
  };

  // --- Chart.js Weekly Analytics Manager ---
  const renderFocusAnalyticsChart = () => {
    const sessions = AppDB.getFocusSessions();
    const canvas = document.getElementById('focusAnalyticsChart');
    if (!canvas) return;

    // Collect aggregate focus minutes for the last 7 days
    const last7Days = [];
    const focusData = [];
    const dateLabels = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      
      // Short Label (e.g. "Thu")
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      
      last7Days.push(dateStr);
      dateLabels.push(label);

      // Sum sessions on this date
      const daysSessions = sessions.filter(s => s.date === dateStr && s.type === 'work');
      const mins = daysSessions.reduce((acc, s) => acc + s.duration, 0);
      focusData.push(mins);
    }

    // Update bottom suggestions card
    const totalFocus = focusData.reduce((acc, m) => acc + m, 0);
    if (totalFocus > 0) {
      const tip = AIAssistant.getRandomTip();
      dashSuggestionText.innerHTML = `🔥 Weekly total focus registered: <strong>${totalFocus} mins</strong>.<br><em style="font-size:0.7rem;">"${tip}"</em>`;
    } else {
      dashSuggestionText.innerHTML = "No deep focus recorded this week. Complete a Pomodoro block to launch your analytics chart!";
    }

    // Chart.js Configuration
    const isDark = !document.documentElement.classList.contains('light-theme');
    const accentColor = isDark ? '#6366f1' : '#4f46e5';
    const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
    const textColor = isDark ? '#9ca3af' : '#475569';

    if (chartInstance) {
      chartInstance.destroy();
    }

    chartInstance = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: dateLabels,
        datasets: [{
          label: 'Minutes Focused',
          data: focusData,
          backgroundColor: accentColor,
          borderColor: accentColor,
          borderWidth: 0,
          borderRadius: 6,
          barThickness: 16
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: textColor, font: { family: 'Inter', size: 10 } }
          },
          y: {
            grid: { color: gridColor },
            ticks: { color: textColor, font: { family: 'Inter', size: 10 }, stepSize: 25 },
            border: { dash: [4, 4] }
          }
        }
      }
    });
  };

  // --- AI Chatbot Interface Canvas ---
  const sendChatMessage = () => {
    const text = aiChatTextInput.value.trim();
    if (!text) return;

    // 1. Render User message bubble
    const userBubble = document.createElement('div');
    userBubble.className = 'chat-bubble user';
    userBubble.textContent = text;
    aiChatHistoryContainer.appendChild(userBubble);
    
    // Clear input
    aiChatTextInput.value = '';

    // Scroll bottom
    aiChatHistoryContainer.scrollTop = aiChatHistoryContainer.scrollHeight;

    // 2. Render typing indicator bubble
    const typingBubble = document.createElement('div');
    typingBubble.className = 'chat-bubble assistant';
    typingBubble.innerHTML = '🤖 <em>Analyzing workspace data...</em>';
    aiChatHistoryContainer.appendChild(typingBubble);
    aiChatHistoryContainer.scrollTop = aiChatHistoryContainer.scrollHeight;

    // Play breathing scale animation on the virtual avatar
    const avatar = document.querySelector('.ai-hologram-avatar');
    avatar.style.animation = 'float-avatar 0.5s ease infinite alternate';

    setTimeout(() => {
      // 3. Complete rules parsing
      const tasks = AppDB.getTasks();
      const sessions = AppDB.getFocusSessions();
      const aiReply = AIAssistant.getResponse(text, tasks, sessions);
      
      // Remove typing bubble and render actual reply
      typingBubble.remove();
      avatar.style.animation = 'float-avatar 3s ease-in-out infinite';

      const replyBubble = document.createElement('div');
      replyBubble.className = 'chat-bubble assistant';
      replyBubble.innerHTML = aiReply;
      
      aiChatHistoryContainer.appendChild(replyBubble);
      aiChatHistoryContainer.scrollTop = aiChatHistoryContainer.scrollHeight;
    }, 800);
  };

  // --- Routing & Tab Panels Switcher ---
  const handlePanelNavigation = (panelName) => {
    // 1. Highlight sidebar tabs
    navItems.forEach(item => {
      if (item.dataset.panel === panelName) item.classList.add('active');
      else item.classList.remove('active');
    });

    // 2. Switch Views panels
    viewPanels.forEach(panel => {
      if (panel.id === `panel-${panelName}`) panel.classList.add('active');
      else panel.classList.remove('active');
    });

    // 3. If panel is Schedule, force rendering the live grid slots
    if (panelName === 'schedule') {
      renderScheduleGridSlots();
      renderAllTaskPanels();
    }
    
    // 4. Force redrawing focus charts
    if (panelName === 'dashboard') {
      renderFocusAnalyticsChart();
    }

    // 5. Auto collapse Mobile navigation sidebar drawer
    appSidebar.classList.remove('mobile-open');
    mobileHamburger.querySelector('i').setAttribute('data-lucide', 'menu');
    lucide.createIcons();
  };

  // --- Hook Event Listeners ---
  
  // Sidebar routing tabs
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      handlePanelNavigation(item.dataset.panel);
    });
  });

  // Theme Toggles
  const setTheme = (themeName) => {
    if (themeName === 'light') {
      document.documentElement.classList.add('light-theme');
      themeLightBtn.classList.add('active');
      themeDarkBtn.classList.remove('active');
      AppDB.updateSettings({ theme: 'light' });
    } else {
      document.documentElement.classList.remove('light-theme');
      themeDarkBtn.classList.add('active');
      themeLightBtn.classList.remove('active');
      AppDB.updateSettings({ theme: 'dark' });
    }
    
    // Redraw graphs with light/dark variables sync
    renderFocusAnalyticsChart();
  };

  themeDarkBtn.addEventListener('click', () => setTheme('dark'));
  themeLightBtn.addEventListener('click', () => setTheme('light'));

  // Mobile drawer trigger
  mobileHamburger.addEventListener('click', () => {
    const isOpen = appSidebar.classList.toggle('mobile-open');
    const icon = isOpen ? 'x' : 'menu';
    mobileHamburger.querySelector('i').setAttribute('data-lucide', icon);
    lucide.createIcons();
  });

  // Modal display toggles
  headerAddTaskBtn.addEventListener('click', () => openTaskCreatorModal());
  tasksAddTaskBtn.addEventListener('click', () => openTaskCreatorModal());
  modalCloseBtn.addEventListener('click', closeTaskCreatorModal);
  formCancelBtn.addEventListener('click', closeTaskCreatorModal);

  // Close modals on clicking backdrop
  window.addEventListener('click', (e) => {
    if (e.target === taskCreatorModal) closeTaskCreatorModal();
  });

  // Dashboard shortcuts routing
  dashViewTasksBtn.addEventListener('click', () => handlePanelNavigation('tasks'));

  // Task panel filter triggers
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter;
      renderAllTaskPanels();
    });
  });

  // Global searchable inputs
  const searchGlobal = document.querySelector('.search-input');
  searchGlobal.addEventListener('input', (e) => {
    // Sync with tasks page input search bar
    tasksPanelSearch.value = e.target.value;
    
    // Route to tasks panel if typing from header outside active tasks panel
    const activePanel = document.querySelector('.view-panel.active').id;
    if (activePanel !== 'panel-tasks' && activePanel !== 'panel-dashboard') {
      handlePanelNavigation('tasks');
    }
    
    renderAllTaskPanels();
  });

  tasksPanelSearch.addEventListener('input', (e) => {
    searchGlobal.value = e.target.value;
    renderAllTaskPanels();
  });

  // Clear completed tasks trigger button
  clearCompletedBtn.addEventListener('click', () => {
    const completedCount = AppDB.getTasks().filter(t => t.completed).length;
    if (completedCount === 0) {
      showToast("No completed tasks to delete.", 'warning');
      return;
    }
    AppDB.clearCompletedTasks();
    showToast(`Removed ${completedCount} completed task(s) from history.`, 'danger');
    updateVisualMetrics();
    renderAllTaskPanels();
  });

  // Focus Timer actions hooks
  timerToggleBtn.addEventListener('click', () => {
    if (timerState === 'running') pauseFocusTimer();
    else startFocusTimer();
  });

  miniTimerToggle.addEventListener('click', () => {
    if (timerState === 'running') pauseFocusTimer();
    else startFocusTimer();
  });

  timerResetBtn.addEventListener('click', resetFocusTimer);
  miniTimerReset.addEventListener('click', resetFocusTimer);
  timerSkipBtn.addEventListener('click', skipFocusTimerInterval);

  timerModeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      pauseFocusTimer();
      switchTimerMode(btn.dataset.mode);
    });
  });

  // Spinner configuration settings changes
  cfgWorkTime.addEventListener('change', syncTimerModeSettings);
  cfgBreakTime.addEventListener('change', syncTimerModeSettings);
  cfgLongBreakTime.addEventListener('change', syncTimerModeSettings);

  // Chat send triggers
  aiChatSendBtn.addEventListener('click', sendChatMessage);
  aiChatTextInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendChatMessage();
  });

  // Presets pills prompts listeners
  presetPills.forEach(pill => {
    pill.addEventListener('click', () => {
      aiChatTextInput.value = pill.dataset.prompt;
      sendChatMessage();
    });
  });

  // Reactive listener to capture external data shifts (e.g. database sync triggers)
  window.addEventListener('appStateChanged', () => {
    // Forces updates
  });

  // --- MY NOTES SYSTEM ---
  const noteTitleInput = document.getElementById('note-title-input');
  const noteBodyInput = document.getElementById('note-body-input');
  const noteColorDots = document.querySelectorAll('.note-color-dot');
  const saveNoteBtn = document.getElementById('save-note-btn');
  const notesCountBadge = document.getElementById('notes-count-badge');
  const notesSearchInput = document.getElementById('notes-search-input');
  const savedNotesContainer = document.getElementById('saved-notes-container');

  let editingNoteId = null;
  let selectedNoteColor = 'accent';

  // Helper to escape HTML characters
  const escapeHTML = (str) => {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  };

  // Helper to format note timestamp
  const formatNoteDate = (isoString) => {
    const date = new Date(isoString);
    const options = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return date.toLocaleDateString(undefined, options);
  };

  // Render Saved Notes List
  const renderNotesList = (searchQuery = '') => {
    if (!savedNotesContainer) return;
    
    const notes = AppDB.getNotes();
    const query = searchQuery.toLowerCase().trim();
    
    const filteredNotes = notes.filter(note => 
      note.title.toLowerCase().includes(query) || 
      note.body.toLowerCase().includes(query)
    );

    // Update count badge
    if (notesCountBadge) {
      notesCountBadge.textContent = notes.length;
    }

    if (filteredNotes.length === 0) {
      savedNotesContainer.innerHTML = `
        <div class="empty-state" style="padding: 2rem;">
          <i data-lucide="notebook-pen"></i>
          <p>${query ? 'No matching notes found.' : 'No notes yet. Write your first note!'}</p>
        </div>
      `;
      lucide.createIcons();
      return;
    }

    savedNotesContainer.innerHTML = filteredNotes.map(note => {
      return `
        <div class="saved-note-item note-${note.color}" data-id="${note.id}">
          <div class="saved-note-header">
            <h3 class="saved-note-title">${escapeHTML(note.title)}</h3>
            <div class="saved-note-actions">
              <button class="saved-note-btn edit-btn" title="Edit Note">
                <i data-lucide="edit-3"></i>
              </button>
              <button class="saved-note-btn delete-btn" title="Delete Note">
                <i data-lucide="trash-2"></i>
              </button>
            </div>
          </div>
          <p class="saved-note-body">${escapeHTML(note.body).replace(/\n/g, '<br>')}</p>
          <div class="saved-note-footer">
            <span class="saved-note-time">
              <i data-lucide="calendar"></i>
              ${formatNoteDate(note.updatedAt)}
            </span>
            <span class="saved-note-tag">${note.color}</span>
          </div>
        </div>
      `;
    }).join('');

    lucide.createIcons();

    // Attach card event listeners
    const noteItems = savedNotesContainer.querySelectorAll('.saved-note-item');
    noteItems.forEach(item => {
      const noteId = item.dataset.id;
      const targetNote = notes.find(n => n.id === noteId);

      // Card body clicks should trigger editing/loading
      item.addEventListener('click', (e) => {
        if (e.target.closest('.delete-btn') || e.target.closest('.edit-btn')) return;
        loadNoteToEditor(targetNote);
      });

      // Edit icon click
      const editBtn = item.querySelector('.edit-btn');
      if (editBtn) {
        editBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          loadNoteToEditor(targetNote);
        });
      }

      // Delete icon click
      const deleteBtn = item.querySelector('.delete-btn');
      if (deleteBtn) {
        deleteBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (confirm('Are you sure you want to delete this note?')) {
            AppDB.deleteNote(noteId);
            showToast('Note deleted successfully.', 'danger');
            
            if (editingNoteId === noteId) {
              resetNotesEditor();
            }
            
            renderNotesList(notesSearchInput ? notesSearchInput.value : '');
          }
        });
      }
    });
  };

  // Load Note Into Editor
  const loadNoteToEditor = (note) => {
    if (!note) return;
    editingNoteId = note.id;
    noteTitleInput.value = note.title;
    noteBodyInput.value = note.body;
    selectedNoteColor = note.color;

    // Highlight correct color picker dot
    noteColorDots.forEach(dot => {
      if (dot.dataset.color === selectedNoteColor) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });

    // Update Save button UI
    if (saveNoteBtn) {
      saveNoteBtn.querySelector('span').textContent = 'Update Note';
      const icon = saveNoteBtn.querySelector('i');
      if (icon) {
        icon.setAttribute('data-lucide', 'check-circle');
      }
    }

    // Insert cancel button dynamically if not exists
    let cancelEditBtn = document.getElementById('cancel-edit-note-btn');
    if (!cancelEditBtn && saveNoteBtn) {
      cancelEditBtn = document.createElement('button');
      cancelEditBtn.className = 'btn-secondary';
      cancelEditBtn.id = 'cancel-edit-note-btn';
      cancelEditBtn.style.marginRight = '0.75rem';
      cancelEditBtn.style.background = 'rgba(255, 255, 255, 0.05)';
      cancelEditBtn.style.border = '1px solid var(--border-color)';
      cancelEditBtn.style.color = 'var(--text-secondary)';
      cancelEditBtn.style.padding = '0.6rem 1.2rem';
      cancelEditBtn.style.borderRadius = '10px';
      cancelEditBtn.style.cursor = 'pointer';
      cancelEditBtn.style.display = 'inline-flex';
      cancelEditBtn.style.alignItems = 'center';
      cancelEditBtn.style.gap = '0.5rem';
      cancelEditBtn.style.fontSize = '0.88rem';
      cancelEditBtn.style.fontWeight = '600';
      cancelEditBtn.style.transition = 'all 0.2s ease';
      cancelEditBtn.innerHTML = '<i data-lucide="x"></i><span>Cancel</span>';
      
      saveNoteBtn.parentNode.insertBefore(cancelEditBtn, saveNoteBtn);
      
      cancelEditBtn.addEventListener('click', () => {
        resetNotesEditor();
      });
      lucide.createIcons();
    }

    // Scroll editor to view on mobile
    if (window.innerWidth <= 992) {
      const editorCard = document.querySelector('.notes-editor-card');
      if (editorCard) {
        editorCard.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  // Reset Notes Editor
  const resetNotesEditor = () => {
    editingNoteId = null;
    if (noteTitleInput) noteTitleInput.value = '';
    if (noteBodyInput) noteBodyInput.value = '';
    selectedNoteColor = 'accent';

    // Reset color picker active dot
    noteColorDots.forEach(dot => {
      if (dot.dataset.color === 'accent') {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });

    // Reset save button UI
    if (saveNoteBtn) {
      saveNoteBtn.querySelector('span').textContent = 'Save Note';
      const icon = saveNoteBtn.querySelector('i');
      if (icon) {
        icon.setAttribute('data-lucide', 'save');
      }
    }

    // Remove cancel button if present
    const cancelEditBtn = document.getElementById('cancel-edit-note-btn');
    if (cancelEditBtn) {
      cancelEditBtn.remove();
    }
    
    lucide.createIcons();
  };

  // Save Note Action
  const handleSaveNote = () => {
    const title = noteTitleInput ? noteTitleInput.value.trim() : '';
    const body = noteBodyInput ? noteBodyInput.value.trim() : '';

    if (!title && !body) {
      showToast('Please enter a note title or content.', 'warning');
      return;
    }

    const noteData = {
      title: title || 'Untitled Note',
      body: body || '',
      color: selectedNoteColor
    };

    if (editingNoteId) {
      // Update existing
      AppDB.updateNote(editingNoteId, noteData);
      showToast('Note updated successfully!', 'success');
    } else {
      // Save new
      AppDB.addNote(noteData);
      showToast('New note saved successfully!', 'success');
    }

    resetNotesEditor();
    renderNotesList(notesSearchInput ? notesSearchInput.value : '');
  };

  // Setup Event Listeners for Notes system
  const setupNotesEventListeners = () => {
    // Save note click
    if (saveNoteBtn) {
      saveNoteBtn.addEventListener('click', handleSaveNote);
    }

    // Real-time search
    if (notesSearchInput) {
      notesSearchInput.addEventListener('input', (e) => {
        renderNotesList(e.target.value);
      });
    }

    // Color selector dots click
    noteColorDots.forEach(dot => {
      dot.addEventListener('click', () => {
        noteColorDots.forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
        selectedNoteColor = dot.dataset.color;
      });
    });
  };

  // --- INITIALIZATION ---
  const initApp = () => {
    // 1. Apply Persistent Settings Theme
    const settings = AppDB.getSettings();
    setTheme(settings.theme || 'dark');
    
    cfgWorkTime.value = settings.workDuration || 25;
    cfgBreakTime.value = settings.breakDuration || 5;
    cfgLongBreakTime.value = settings.longBreakDuration || 15;
    cfgSoundEnabled.checked = settings.soundEnabled !== false;

    // 2. Launch systems
    startRealTimeClock();
    updateGreetingMessage();
    renderScheduleGridSlots();
    setupNotesEventListeners();
    
    // 3. Perform initial draws
    updateVisualMetrics();
    renderAllTaskPanels();
    renderNotesList();
    
    // Initial chart load
    renderFocusAnalyticsChart();
    
    lucide.createIcons();
  };

  initApp();
});
