// Configuration
const CONFIG = {
    targetDay: 0,    // 0 = Sunday
    targetHour: 11,  // 24hr format
    targetMinute: 15,
    timezone: 'America/Toronto',
    activeDurationMinutes: 1
};

const ELEMENTS = {
    topContainer: document.querySelector('.container'),
    countdown: document.getElementById('countdown'),
    message: document.getElementById('message'),
    days: document.getElementById('days'),
    hours: document.getElementById('hours'),
    minutes: document.getElementById('minutes'),
    seconds: document.getElementById('seconds'),
    targetInfo: document.getElementById('target-info')
};

const DAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

function updateTargetInfoText() {
    const dayName = DAYS[CONFIG.targetDay];
    const hour12 = CONFIG.targetHour % 12 || 12;
    const ampm = CONFIG.targetHour >= 12 ? 'PM' : 'AM';
    const minStr = CONFIG.targetMinute.toString().padStart(2, '0');
    ELEMENTS.targetInfo.textContent = `NEXT SESSION: ${dayName} ${hour12}:${minStr} ${ampm} (TORONTO)`;
}

function getTorontoTime() {
    return new Date(new Date().toLocaleString('en-US', { timeZone: CONFIG.timezone }));
}

function updateCountdown() {
    updateTargetInfoText(); // Update text (efficient enough to do here or could be outside)
    const now = getTorontoTime();

    // Create a date object for the current week's target time
    let target = new Date(now);
    target.setHours(CONFIG.targetHour, CONFIG.targetMinute, 0, 0);

    const dayDiff = CONFIG.targetDay - now.getDay();
    target.setDate(now.getDate() + dayDiff);

    // Calculate end time of the "TIME ON" window
    const activeEndTime = new Date(target);
    activeEndTime.setMinutes(activeEndTime.getMinutes() + CONFIG.activeDurationMinutes);

    // Determine state
    // 1. If we are currently IN the active window (Target <= Now < ActiveEnd)
    if (now >= target && now < activeEndTime) {
        showActiveState();
        return;
    }

    // 2. If the target time (and active window) has passed for this week, set target to next week
    if (now >= activeEndTime) {
        target.setDate(target.getDate() + 7);
    }
    // Special case: If today is the target day but earlier than target time, 'target' is correct (today).
    // Special case: If dayDiff makes target in the past (e.g. It's Monday, Target Sunday), the logic 'now >= activeEndTime' handles it because target was yesterday.
    // Wait, let's refine the "next week" logic more robustly.

    // Robust Target Calculation:
    // Reset target to "Today's" date with target time
    let nextTarget = new Date(now);
    nextTarget.setHours(CONFIG.targetHour, CONFIG.targetMinute, 0, 0);

    // Adjust to the correct day of the week
    const currentDay = now.getDay();
    const daysUntilTarget = (CONFIG.targetDay - currentDay + 7) % 7;

    // If it's the target day (daysUntilTarget === 0), check if we passed the window
    if (daysUntilTarget === 0) {
        const activeEnd = new Date(nextTarget);
        activeEnd.setMinutes(activeEnd.getMinutes() + CONFIG.activeDurationMinutes);

        if (now >= activeEnd) {
            // Passed the window today, move to next week
            nextTarget.setDate(nextTarget.getDate() + 7);
        } else if (now >= nextTarget) {
            // Inside the window right now
            showActiveState();
            return;
        } else {
            // Earlier today, nextTarget is correct
        }
    } else {
        // Not the target day, simply add days
        // Note: if daysUntilTarget is e.g. 6 (It's Monday, target Sunday), we add 6 days.
        // Wait, (0 - 1 + 7) % 7 = 6. Correct.
        nextTarget.setDate(nextTarget.getDate() + daysUntilTarget);
    }

    showCountdownState(now, nextTarget);
}

function showActiveState() {
    ELEMENTS.countdown.classList.add('hidden');
    ELEMENTS.targetInfo.classList.add('hidden');
    ELEMENTS.message.classList.remove('hidden');
}

function showCountdownState(now, target) {
    ELEMENTS.countdown.classList.remove('hidden');
    ELEMENTS.targetInfo.classList.remove('hidden');
    ELEMENTS.message.classList.add('hidden');

    const diff = target - now;

    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((diff % (1000 * 60)) / 1000);

    ELEMENTS.days.textContent = d.toString().padStart(2, '0');
    ELEMENTS.hours.textContent = h.toString().padStart(2, '0');
    ELEMENTS.minutes.textContent = m.toString().padStart(2, '0');
    ELEMENTS.seconds.textContent = s.toString().padStart(2, '0');
}

// Initial call and interval
setInterval(updateCountdown, 1000);
updateCountdown();
