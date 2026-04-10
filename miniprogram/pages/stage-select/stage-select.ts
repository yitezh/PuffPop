import { loadLevelModeProgress, loadCollection } from '../../utils/storage'
import { getStageTemplates } from '../../utils/level-templates'
import { SchoolStage, StageInfo } from '../../utils/types'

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

const STAGES: SchoolStage[] = ['primary', 'middle', 'high']

const UNLOCK_MESSAGES: Record<SchoolStage, string> = {
  primary: '',
  middle: '通关小学篇最后一关即可解锁',
  high: '通关初中篇最后一关即可解锁',
}

Component({
  data: {
    stages: [] as StageInfo[],
  },
  pageLifetimes: {
    show() {
      this._loadStages()
    },
  },
  methods: {
    _loadStages() {
      const progress = loadLevelModeProgress()
      const collection = loadCollection()

      const stages: StageInfo[] = STAGES.map(stage => {
        const stageTemplates = getStageTemplates(stage)
        const sp = progress.stageProgress[stage]
        const unlocked = progress.unlockedStages.includes(stage)

        // Count collected idioms for this stage
        let collectedIdioms = 0
        for (const key in collection.idioms) {
          if (collection.idioms[key].stage === stage) {
            collectedIdioms++
          }
        }

        return {
          stage,
          name: STAGE_NAMES[stage],
          unlocked,
          totalLevels: stageTemplates.templates.length,
          passedLevels: sp.passedLevels.length,
          collectedIdioms,
          totalIdioms: STAGE_TOTAL_IDIOMS[stage],
        }
      })

      this.setData({ stages })
    },

    onStageTap(e: WechatMiniprogram.TouchEvent) {
      const { index } = e.currentTarget.dataset
      const info = this.data.stages[index] as StageInfo
      if (!info) return

      if (info.unlocked) {
        wx.navigateTo({
          url: `/pages/level-select/level-select?stage=${info.stage}`,
        })
      } else {
        wx.showToast({
          title: UNLOCK_MESSAGES[info.stage],
          icon: 'none',
          duration: 2000,
        })
      }
    },
  },
})
