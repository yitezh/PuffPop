Component({
  properties: {
    // Endless mode properties
    score: {
      type: Number,
      value: 0,
    },
    elapsedTime: {
      type: Number,
      value: 0,
    },
    // Mode switch
    mode: {
      type: String,
      value: 'endless', // 'endless' | 'level'
    },
    // Level mode properties
    lives: {
      type: Number,
      value: 0,
    },
    maxLives: {
      type: Number,
      value: 0,
    },
    remainingTime: {
      type: Number,
      value: 0,
    },
    showTimer: {
      type: Boolean,
      value: false,
    },
  },

  observers: {
    'elapsedTime'(elapsedTime: number) {
      const minutes = Math.floor(elapsedTime / 60);
      const seconds = elapsedTime % 60;
      const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
      this.setData({ formattedTime });
    },
    'remainingTime'(remainingTime: number) {
      const t = Math.max(0, remainingTime);
      const minutes = Math.floor(t / 60);
      const seconds = t % 60;
      const formattedCountdown = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
      this.setData({ formattedCountdown });
    },
    'lives, maxLives'(lives: number, maxLives: number) {
      const heartsArray: Array<{ filled: boolean; removing: boolean }> = [];
      for (let i = 0; i < maxLives; i++) {
        heartsArray.push({ filled: i < lives, removing: false });
      }
      const prevLives = this.data._prevLives;
      // Detect life loss to trigger removal animation
      if (prevLives > 0 && lives < prevLives && lives >= 0) {
        // Animate the heart at index `lives` (the one just lost)
        const lostIndex = lives;
        if (lostIndex < maxLives) {
          heartsArray[lostIndex].removing = true;
        }
        this.setData({ heartsArray, _prevLives: lives });
        // Clear the removing flag after animation completes
        setTimeout(() => {
          const updated = this.data.heartsArray.map((h: { filled: boolean; removing: boolean }, i: number) => ({
            ...h,
            removing: i === lostIndex ? false : h.removing,
          }));
          this.setData({ heartsArray: updated });
        }, 500);
      } else {
        this.setData({ heartsArray, _prevLives: lives });
      }
    },
  },

  data: {
    formattedTime: '00:00',
    formattedCountdown: '00:00',
    heartsArray: [] as Array<{ filled: boolean; removing: boolean }>,
    _prevLives: -1,
  },
});
