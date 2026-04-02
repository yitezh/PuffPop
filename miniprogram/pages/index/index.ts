// index.ts
import { loadHighScore, loadEndlessState } from '../../utils/storage'

Component({
  data: {
    highScore: 0,
    hasSavedGame: false,
  },
  lifetimes: {
    attached() {
      this._refreshData()
    },
  },
  pageLifetimes: {
    show() {
      this._refreshData()
    },
  },
  methods: {
    _refreshData() {
      const saved = loadEndlessState()
      this.setData({
        highScore: loadHighScore(),
        hasSavedGame: !!(saved && Array.isArray(saved.board) && saved.board.length > 0),
      })
    },
    onStartGame() {
      wx.navigateTo({
        url: '/pages/game/game?new=1',
      })
    },
    onContinueGame() {
      wx.navigateTo({
        url: '/pages/game/game',
      })
    },
  },
})
