// index.ts
Component({
  methods: {
    onLevelMode() {
      wx.navigateTo({
        url: '/pages/stage-select/stage-select',
      })
    },
    onCollection() {
      wx.navigateTo({
        url: '/pages/collection/collection',
      })
    },
  },
})
