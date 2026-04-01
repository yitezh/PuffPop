Component({
  properties: {
    score: {
      type: Number,
      value: 0,
    },
    elapsedTime: {
      type: Number,
      value: 0,
    },
  },

  observers: {
    'elapsedTime'(elapsedTime: number) {
      const minutes = Math.floor(elapsedTime / 60);
      const seconds = elapsedTime % 60;
      const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
      this.setData({ formattedTime });
    },
  },

  data: {
    formattedTime: '00:00',
  },
});
