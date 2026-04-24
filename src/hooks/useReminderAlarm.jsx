import { useEffect, useRef, useCallback } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from './useAuth';

/**
 * useReminderAlarm — polls every minute, fires browser notification + audio
 * when the current time matches a saved reminder time (HH:MM).
 */
const useReminderAlarm = () => {
  const { user } = useAuth();
  const firedRef = useRef(new Set()); // track which reminder+minute combos already fired

  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) return 'denied';
    if (Notification.permission === 'default') {
      const perm = await Notification.requestPermission();
      return perm;
    }
    return Notification.permission;
  }, []);

  const playAlertSound = useCallback(() => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      // Play a pleasant 3-beep chime
      [0, 0.4, 0.8].forEach((delay) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 660;
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.4, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.35);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 0.35);
      });
    } catch (e) {
      // AudioContext not available — silently skip
    }
  }, []);

  const showNotification = useCallback((rem) => {
    const title = `💊 Medicine Reminder — ${rem.medicineName}`;
    const body = `${rem.dosage ? rem.dosage + ' · ' : ''}${rem.frequency}${rem.notes ? '\n' + rem.notes : ''}`;

    if (Notification.permission === 'granted') {
      const notif = new Notification(title, {
        body,
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        tag: `medivault-${rem.id}`,
        requireInteraction: true,
      });
      notif.onclick = () => {
        window.focus();
        notif.close();
      };
    }

    playAlertSound();
  }, [playAlertSound]);

  const checkReminders = useCallback(async () => {
    if (!user) return;

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const currentTime = `${hh}:${mm}`;
    const fireKey = `${currentTime}`;

    try {
      const snap = await getDocs(
        query(collection(db, 'reminders'), where('userId', '==', user.uid))
      );

      snap.docs.forEach((d) => {
        const rem = { id: d.id, ...d.data() };
        const key = `${rem.id}-${fireKey}`;

        if (rem.time === currentTime && !firedRef.current.has(key)) {
          firedRef.current.add(key);
          showNotification(rem);
        }
      });

      // Cleanup old keys (keep only current minute)
      firedRef.current.forEach((k) => {
        if (!k.endsWith(fireKey)) firedRef.current.delete(k);
      });
    } catch (e) {
      // Silently ignore errors from polling
    }
  }, [user, showNotification]);

  useEffect(() => {
    if (!user) return;

    // Request permission on mount
    requestPermission();

    // Check immediately, then every 30 seconds
    checkReminders();
    const interval = setInterval(checkReminders, 30_000);
    return () => clearInterval(interval);
  }, [user, checkReminders, requestPermission]);

  return { requestPermission };
};

export default useReminderAlarm;
