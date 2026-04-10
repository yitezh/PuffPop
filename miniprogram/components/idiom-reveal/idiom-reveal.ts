Component({
  properties: {
    idiom: {
      type: String,
      value: '',
    },
    pinyin: {
      type: String,
      value: '',
    },
    explanation: {
      type: String,
      value: '',
    },
    origin: {
      type: String,
      value: '',
    },
    visible: {
      type: Boolean,
      value: false,
    },
  },

  data: {
    animating: false,
  },

  observers: {
    visible(val: boolean) {
      if (val) {
        // Trigger entry animation
        this.setData({ animating: true });
      } else {
        this.setData({ animating: false });
      }
    },
  },

  methods: {
    onContinue() {
      this.triggerEvent('continue');
    },
    // Prevent scroll-through on overlay
    noop() {},
  },
});
