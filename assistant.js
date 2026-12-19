/**
 * assistant.js
 * AI Productivity Assistant analytical engine.
 * Computes productivity metrics, analyzes performance, and powers the interactive chat dashboard.
 */

const AIAssistant = (() => {
  // Pre-configured list of motivational tips
  const MOTIVATIONAL_TIPS = [
    "Focus is a muscle. Every Pomodoro session you complete makes your concentration stronger.",
    "The secret of getting ahead is getting started. Break large tasks into micro-steps!",
    "High priority tasks require your peak mental energy. Tackle them during your prime focus window.",
    "Did you know? Taking a structured 5-minute break reduces mental fatigue by up to 40%.",
    "Productivity isn't about doing more; it's about doing what matters most, with intention.",
    "A clean schedule reduces cognitive load. Keep slots clear between deep work blocks.",
    "Small consistent wins compound over time. Celebrate completing even low priority tasks!",
    "Your brain is for having ideas, not holding them. Get them all down into your Task list."
  ];

  // Calculate the productivity score (out of 100)
  const calculateProductivityScore = (tasks, focusSessions) => {
    const todayStr = new Date().toISOString().split('T')[0];
    
    // 1. Get tasks created or completed today
    const completedToday = tasks.filter(t => t.completed && t.completedAt && t.completedAt.startsWith(todayStr));
    const pendingToday = tasks.filter(t => !t.completed);
    
    // 2. Get focus sessions today
    const focusToday = focusSessions.filter(s => s.date === todayStr && s.type === 'work');
    const focusMinutes = focusToday.reduce((acc, s) => acc + s.duration, 0);

    // 3. Compute score components
    // Completed tasks: 15 points each
    let taskPoints = completedToday.length * 15;
    
    // High priority bonus: 10 points each
    const highPriorityCompleted = completedToday.filter(t => t.priority === 'high').length;
    let priorityPoints = highPriorityCompleted * 10;
    
    // Focus time: 1.5 points per minute
    let focusPoints = Math.round(focusMinutes * 1.2);

    // Penalty for overdue tasks: -5 points each (max -25)
    const overdueCount = getOverdueTasks(tasks).length;
    let overduePenalty = overdueCount * 5;

    let totalScore = taskPoints + priorityPoints + focusPoints - overduePenalty;

    // Adjust base points if there are no tasks today, give a small participation score for focus
    if (tasks.length === 0 && focusMinutes === 0) {
      return 0;
    }

    // Clamp score between 0 and 100
    return Math.max(0, Math.min(100, totalScore || 10)); // Default 10 if there is active effort
  };

  // Find overdue tasks
  const getOverdueTasks = (tasks) => {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();

    return tasks.filter(task => {
      if (task.completed || !task.dueTime) return false;
      
      // Parse dueTime ("HH:MM")
      const [dueHour, dueMinute] = task.dueTime.split(':').map(Number);
      
      if (dueHour < currentHour) {
        return true;
      } else if (dueHour === currentHour && dueMinute < currentMinute) {
        return true;
      }
      return false;
    });
  };

  // Suggest best focus times based on statistics
  const suggestBestFocusTimes = (focusSessions) => {
    if (focusSessions.length === 0) {
      return "Morning (9:00 AM - 11:30 AM) is generally the peak time for cognitive performance. Try scheduling your High priority tasks then.";
    }

    // Count sessions by hour of day
    const hours = {};
    focusSessions.forEach(session => {
      if (!session.timestamp) return;
      const hour = new Date(session.timestamp).getHours();
      hours[hour] = (hours[hour] || 0) + 1;
    });

    // Find peak hour
    let peakHour = -1;
    let maxSessions = 0;
    for (const h in hours) {
      if (hours[h] > maxSessions) {
        maxSessions = hours[h];
        peakHour = parseInt(h);
      }
    }

    if (peakHour === -1) {
      return "Your focus sessions are evenly distributed. Research suggests early morning is best for deep analytical work.";
    }

    let timeBlock = "";
    if (peakHour >= 5 && peakHour < 12) timeBlock = "Morning (8:00 AM - 12:00 PM)";
    else if (peakHour >= 12 && peakHour < 17) timeBlock = "Afternoon (12:00 PM - 5:00 PM)";
    else if (peakHour >= 17 && peakHour < 22) timeBlock = "Evening (5:00 PM - 10:00 PM)";
    else timeBlock = "Late Night (10:00 PM - 5:00 AM)";

    return `Based on your focus logs, you are highly active in the **${timeBlock}**. You have completed ${maxSessions} deep-focus session(s) during this time. We recommend booking this slot for your most challenging tasks!`;
  };

  // Generate real-time dashboard notification reminders
  const getAssistantReminders = (tasks, focusSessions) => {
    const reminders = [];
    const overdue = getOverdueTasks(tasks);
    const todayStr = new Date().toISOString().split('T')[0];
    const completedToday = tasks.filter(t => t.completed && t.completedAt && t.completedAt.startsWith(todayStr));

    // Overdue reminders
    if (overdue.length > 0) {
      const highOverdue = overdue.filter(t => t.priority === 'high');
      if (highOverdue.length > 0) {
        reminders.push({
          type: 'warning',
          text: `Critical! High priority task "${highOverdue[0].name}" is overdue. Let's tackle it now!`
        });
      } else {
        reminders.push({
          type: 'info',
          text: `You have ${overdue.length} task(s) past their due times. Consider rescheduling or finishing them.`
        });
      }
    }

    // High priority pending
    const highPending = tasks.filter(t => !t.completed && t.priority === 'high');
    if (highPending.length > 0 && overdue.length === 0) {
      reminders.push({
        type: 'pending',
        text: `You have ${highPending.length} High priority task(s) waiting. Start a 25m Pomodoro to break the ice!`
      });
    }

    // Encouraging milestone reminders
    if (completedToday.length >= 5) {
      reminders.push({
        type: 'success',
        text: `Spectacular! You've crushed ${completedToday.length} tasks today. Keep up this momentum!`
      });
    } else if (completedToday.length > 0 && completedToday.length < 3) {
      reminders.push({
        type: 'success',
        text: `Great progress! ${completedToday.length} task(s) completed. You are on track!`
      });
    } else if (tasks.length > 0 && completedToday.length === 0) {
      reminders.push({
        type: 'neutral',
        text: "Your workspace is ready. Pick your highest priority task and hit start on the Focus Timer!"
      });
    }

    return reminders;
  };

  // Chat agent response logic
  const getChatResponse = (userMessage, tasks, focusSessions) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const completed = tasks.filter(t => t.completed);
    const completedToday = tasks.filter(t => t.completed && t.completedAt && t.completedAt.startsWith(todayStr));
    const pending = tasks.filter(t => !t.completed);
    const highPending = pending.filter(t => t.priority === 'high');
    const overdue = getOverdueTasks(tasks);
    
    const focusToday = focusSessions.filter(s => s.date === todayStr && s.type === 'work');
    const focusMinutes = focusToday.reduce((acc, s) => acc + s.duration, 0);

    const msg = userMessage.toLowerCase().trim();

    // Response generator
    if (msg.includes('summary') || msg.includes('how am i') || msg.includes('status')) {
      const score = calculateProductivityScore(tasks, focusSessions);
      let text = `Here is your **AI Productivity Audit** for today:\n\n`;
      text += `🎯 **Daily Productivity Score**: **${score}/100**\n`;
      text += `✅ **Tasks Completed**: ${completedToday.length} done / ${tasks.length} total\n`;
      text += `⏳ **Deep Focus Time**: ${focusMinutes} minutes (${focusToday.length} session[s])\n`;
      
      if (overdue.length > 0) {
        text += `⚠️ **Attention**: You have ${overdue.length} overdue task(s) past their schedule.\n`;
      }
      if (highPending.length > 0) {
        text += `🔥 **Urgent**: ${highPending.length} High priority task(s) are still active.\n`;
      }

      if (score >= 70) {
        text += `\n🤖 *AI Verdict*: Outstanding day! Your concentration indices are peaking. Maintain this rhythm!`;
      } else if (score >= 40) {
        text += `\n🤖 *AI Verdict*: Steady effort! Reschedule any late tasks and focus on completing one high priority task next.`;
      } else {
        text += `\n🤖 *AI Verdict*: A slow start is still a start. Pick a quick wins task (Low priority) or block out a single 25-minute focus session now.`;
      }
      return text;
    }

    if (msg.includes('score') || msg.includes('formula') || msg.includes('calculated')) {
      return `Your **Daily Productivity Score** is computed dynamically based on your daily actions:\n\n` +
             `➕ **+15 Points** per completed task\n` +
             `➕ **+10 Points** bonus for completed High-Priority tasks\n` +
             `➕ **+1.2 Points** per minute spent in active Focus sessions\n` +
             `➖ **-5 Points** penalty for each task currently overdue (max penalty -25)\n\n` +
             `*The score is clamped between 0 and 100 in real time. It encourages prioritizing important tasks and tracking deep concentration blocks.*`;
    }

    if (msg.includes('optimize') || msg.includes('schedule') || msg.includes('time') || msg.includes('plan')) {
      let advice = `Based on cognitive pacing, here is my **AI Schedule Optimization** plan for you:\n\n`;
      
      if (highPending.length > 0) {
        advice += `1. **Front-Load Difficulty**: You have **${highPending.length} High Priority tasks** pending. Schedule them for your peak energy slots. Let's place them in your morning block.\n`;
      } else {
        advice += `1. **All High Priority Tasks Clear**: Excellent work. Today's primary stressors are resolved.\n`;
      }

      if (overdue.length > 0) {
        advice += `2. **Address Overdues**: You have ${overdue.length} task(s) past due time. Drag them to a realistic slot later in the day, or mark them done if they're complete.\n`;
      }

      advice += `3. **Pomodoro Interlacing**: Interlace every 50 minutes of deep focus (two 25m Pomodoros) with a solid 10-minute rest block. Clear your screen during the rest block!\n\n` +
                `*Tip: Try assigning your tasks to specific time slots in the Schedule view to lock in your commitment.*`;
      return advice;
    }

    if (msg.includes('motivate') || msg.includes('quote') || msg.includes('tip') || msg.includes('inspiration')) {
      const randomTip = MOTIVATIONAL_TIPS[Math.floor(Math.random() * MOTIVATIONAL_TIPS.length)];
      return `💡 **AI Focus Booster**:\n\n"${randomTip}"\n\n*Take a deep breath, close extra browser tabs, and let's spend just 10 minutes focused on a single item. You've got this!*`;
    }

    // Default response if not recognized
    return `Hello! I am your **AI Productivity Companion**. I analyze your work patterns, track overdue items, and suggest schedules.\n\n` +
           `Here are some things you can ask me:\n` +
           `• 📊 **"Give me a daily summary"** - To check stats and productivity index.\n` +
           `• 🧮 **"How is my score calculated?"** - To learn about the algorithms.\n` +
           `• 📅 **"Suggest a schedule optimization"** - For custom prioritization tips.\n` +
           `• 💡 **"Give me motivation"** - For random productivity insights & focus quotes.\n\n` +
           `*Or simply type a message, and I'll examine your schedule!*`;
  };

  return {
    getScore: (tasks, focusSessions) => calculateProductivityScore(tasks, focusSessions),
    getOverdue: (tasks) => getOverdueTasks(tasks),
    getSuggestions: (focusSessions) => suggestBestFocusTimes(focusSessions),
    getReminders: (tasks, focusSessions) => getAssistantReminders(tasks, focusSessions),
    getResponse: (userMessage, tasks, focusSessions) => getChatResponse(userMessage, tasks, focusSessions),
    getRandomTip: () => MOTIVATIONAL_TIPS[Math.floor(Math.random() * MOTIVATIONAL_TIPS.length)]
  };
})();
