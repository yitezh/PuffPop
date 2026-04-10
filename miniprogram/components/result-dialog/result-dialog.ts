Component({
  properties: {
    visible: {
      type: Boolean,
      value: false,
    },
    /** 'endless' | 'level' */
    mode: {
      type: String,
      value: 'endless',
    },
    // --- endless mode properties ---
    score: {
      type: Number,
      value: 0,
    },
    elapsedTime: {
      type: Number,
      value: 0,
    },
    isNewRecord: {
      type: Boolean,
      value: false,
    },
    // --- level mode properties ---
    levelPassed: {
      type: Boolean,
      value: false,
    },
    /** 'timeout' | 'noLives' | '' */
    failReason: {
      type: String,
      value: '',
    },
    collectedIdioms: {
      type: Array,
      value: [] as string[],
    },
  },

  observers: {
    elapsedTime(val: number) {
      const seconds = Math.max(0, Math.floor(val));
      const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
      const ss = String(seconds % 60).padStart(2, '0');
      this.setData({ formattedTime: `${mm}:${ss}` });
    },
    failReason(val: string) {
      let text = '';
      if (val === 'timeout') {
        text = '时间耗尽';
      } else if (val === 'noLives') {
        text = '生命耗尽';
      }
      this.setData({ failReasonText: text });
    },
  },

  data: {
    formattedTime: '00:00',
    failReasonText: '',
  },

  methods: {
    onRetry() {
      this.triggerEvent('retry');
    },
    onBack() {
      this.triggerEvent('back');
    },
    onNextLevel() {
      this.triggerEvent('nextLevel');
    },
  },
});
