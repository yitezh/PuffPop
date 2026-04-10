import { loadLevelModeProgress, loadCollection } from '../../utils/storage'
import { getStageTemplates } from '../../utils/level-templates'
import { SchoolStage } from '../../utils/types'

const STAGE_NAMES: Record<SchoolStage, string> = {
  primary: '小学篇',
  middle: '初中篇',
  high: '高中篇',
}

const STAGE_TOTAL_IDIOMS: Record<SchoolStage, number> = {
  primary: 483,
  middle: 678,
  high: 600,
}

interface LevelItem {
  levelId: number
  status: 'passed' | 'unlocked' | 'locked'
  title?: string
}

Component({
  data: {
    stage: 'primary' as SchoolStage,
    stageName: '小学篇',
    levels: [] as LevelItem[],
    collectedCount: 0,
    totalIdioms: 0,
    progressPercent: 0,
  },

  methods: {
    onLoad(query: Record<string, string>) {
      const stage = (query.stage || 'primary') as SchoolStage
      this.setData({
        stage,
        stageName: STAGE_NAMES[stage] || '小学篇',
        totalIdioms: STAGE_TOTAL_IDIOMS[stage] || 0,
      })
    },

    onShow() {
      this._loadLevels()
    },

    _loadLevels() {
      const { stage } = this.data
      const progress = loadLevelModeProgress()
      const collection = loadCollection()
      const stageTemplates = getStageTemplates(stage)
      const sp = progress.stageProgress[stage]

      const passedSet = new Set(sp.passedLevels)
      const highestUnlocked = Math.max(sp.highestUnlocked, 1) // 第1关默认解锁

      const levels: LevelItem[] = stageTemplates.templates.map(t => {
        let status: LevelItem['status']
        if (passedSet.has(t.levelId)) {
          status = 'passed'
        } else if (t.levelId <= highestUnlocked) {
          status = 'unlocked'
        } else {
          status = 'locked'
        }
        return { levelId: t.levelId, status, title: t.title }
      })

      // Count collected idioms for this stage
      let collectedCount = 0
      for (const key in collection.idioms) {
        if (collection.idioms[key].stage === stage) {
          collectedCount++
        }
      }

      const totalIdioms = STAGE_TOTAL_IDIOMS[stage] || 0
      const progressPercent = totalIdioms > 0
        ? Math.floor((collectedCount / totalIdioms) * 100)
        : 0

      this.setData({ levels, collectedCount, totalIdioms, progressPercent })
    },

    onLevelTap(e: WechatMiniprogram.TouchEvent) {
      const { index } = e.currentTarget.dataset
      const level = this.data.levels[index] as LevelItem | undefined
      if (!level) return

      if (level.status === 'locked') return

      wx.navigateTo({
        url: `/pages/game/game?stage=${this.data.stage}&level=${level.levelId}`,
      })
    },
  },
})
