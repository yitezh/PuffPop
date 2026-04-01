Component({
  properties: {
    visible: {
      type: Boolean,
      value: false,
    },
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
  },

  observers: {
    elapsedTime(val: number) {
      const seconds = Math.max(0, Math.floor(val));
      const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
      const ss = String(seconds % 60).padStart(2, '0');
      this.setData({ formattedTime: `${mm}:${ss}` });
    },
  },

  data: {
    formattedTime: '00:00',
  },

  methods: {
    onRetry() {
      this.triggerEvent('retry');
    },
    onBack() {
      this.triggerEvent('back');
    },
  },
});
