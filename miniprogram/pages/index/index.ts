// index.ts
import { loadHighScore } from '../../utils/storage'

Component({
  data: {
    highScore: 0,
  },
  lifetimes: {
    attached() {
      this.setData({ highScore: loadHighScore() })
    },
  },
  pageLifetimes: {
    show() {
      this.setData({ highScore: loadHighScore() })
    },
  },
  methods: {
    onStartGame() {
      wx.navigateTo({
        url: '/pages/game/game',
      })
    },
  },
})
