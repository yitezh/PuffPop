import { loadCollection } from '../../utils/storage'
import { SchoolStage, CollectedIdiom } from '../../utils/types'

const STAGE_NAMES: Record<SchoolStage, string> = {
  primary: '小学',
  middle: '初中',
  high: '高中',
}

const STAGES: SchoolStage[] = ['primary', 'middle', 'high']

interface StageCount {
  name: string
  count: number
}

Component({
  data: {
    totalCount: 0,
    stageCounts: [] as StageCount[],
    idiomList: [] as CollectedIdiom[],
    filteredList: [] as CollectedIdiom[],
    activeFilter: 'all' as 'all' | SchoolStage,
    showMilestone: false,
  },

  pageLifetimes: {
    show() {
      this._loadData()
    },
  },

  methods: {
    _loadData() {
      const collection = loadCollection()
      const idioms = Object.values(collection.idioms) as CollectedIdiom[]

      // Sort by firstCollectedAt descending (newest first)
      idioms.sort((a, b) => b.firstCollectedAt - a.firstCollectedAt)

      // Count per stage
      const countMap: Record<SchoolStage, number> = { primary: 0, middle: 0, high: 0 }
      for (const idiom of idioms) {
        if (countMap[idiom.stage] !== undefined) {
          countMap[idiom.stage]++
        }
      }

      const stageCounts: StageCount[] = STAGES.map(s => ({
        name: STAGE_NAMES[s],
        count: countMap[s],
      }))

      // Check milestone: totalCount is a multiple of 50 and > 0
      const showMilestone = collection.totalCount > 0 && collection.totalCount % 50 === 0

      this.setData({
        totalCount: collection.totalCount,
        stageCounts,
        idiomList: idioms,
        filteredList: idioms,
        activeFilter: 'all',
        showMilestone,
      })

      // Auto-dismiss milestone after 2.5s
      if (showMilestone) {
        setTimeout(() => {
          this.setData({ showMilestone: false })
        }, 2500)
      }
    },

    onFilterTap(e: WechatMiniprogram.TouchEvent) {
      const filter = e.currentTarget.dataset.filter as 'all' | SchoolStage
      if (filter === this.data.activeFilter) return

      let filteredList: CollectedIdiom[]
      if (filter === 'all') {
        filteredList = this.data.idiomList
      } else {
        filteredList = this.data.idiomList.filter(i => i.stage === filter)
      }

      this.setData({ activeFilter: filter, filteredList })
    },

    onDismissMilestone() {
      this.setData({ showMilestone: false })
    },
  },
})
