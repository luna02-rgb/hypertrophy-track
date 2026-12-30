export function playTimerDoneSound(): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate([180, 90, 180, 90, 260]);
    }
  } catch {
    // Ignore vibration errors
  }

  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => undefined);
    }
    const notes = [659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.16);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + idx * 0.16 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.16 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.16);
      osc.stop(ctx.currentTime + idx * 0.16 + 0.25);
    });

    setTimeout(() => {
      ctx.close().catch(() => undefined);
    }, 1000);
  } catch {
    // Ignore audio context errors (e.g. autoplay restrictions)
  }
}

export function showRestDoneNotification(exerciseName: string): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  const title = '¡Descanso terminado!';
  const options: NotificationOptions & { renotify?: boolean } = {
    body: `Siguiente serie: ${exerciseName}`,
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: 'hypertrophy-rest-timer',
    renotify: true,
  };

  try {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .getRegistration()
        .then((reg) => {
          if (reg) {
            return reg.showNotification(title, options);
          }
          new Notification(title, options);
          return undefined;
        })
        .catch(() => {
          try {
            new Notification(title, options);
          } catch {
            // Ignore notification errors
          }
        });
      return;
    }
    new Notification(title, options);
  } catch {
    // Ignore notification errors
  }
}
