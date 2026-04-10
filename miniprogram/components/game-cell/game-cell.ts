const EMOJI_MAP: Record<number, string> = {
  0: '🍎',
  1: '🍊',
  2: '🍋',
  3: '🍇',
  4: '🍓',
  5: '🫐',
  6: '🍑',
};

const CIRCLED_NUMBERS = ['①', '②', '③', '④'];

Component({
  properties: {
    // === Shared properties ===
    size: {
      type: Number,
      value: 60,
    },
    mode: {
      type: String,
      value: 'endless', // 'endless' | 'level'
    },

    // === Endless mode properties ===
    elementType: {
      type: Number,
      value: 0,
    },
    state: {
      type: String,
      value: 'normal', // 'normal' | 'eliminating' | 'appearing'
    },
    blockType: {
      type: String,
      value: 'normal', // 'normal' | 'lock' | 'ice' | 'bomb'
    },
    countdown: {
      type: Number,
      value: 0,
    },
    innerType: {
      type: Number,
      value: -1,
    },
    comboLevel: {
      type: Number,
      value: 0,
    },

    // === Level mode properties ===
    char: {
      type: String,
      value: '',
    },
    cellState: {
      type: String,
      value: 'normal', // 'normal' | 'selected' | 'eliminating' | 'empty'
    },
    selectionOrder: {
      type: Number,
      value: 0, // 0=unselected, 1~4=order
    },
    eliminated: {
      type: Boolean,
      value: false,
    },
  },

  observers: {
    // Endless mode observers
    'elementType, blockType, innerType'(elementType: number, blockType: string, innerType: number) {
      if (this.data.mode !== 'endless') return;
      // Skip display update while cell is in eliminating state to prevent
      // the new emoji from flashing before the appearing animation starts.
      if (this.data.state === 'eliminating') {
        this._pendingUpdate = { elementType, blockType, innerType };
        return;
      }
      this._updateDisplay(elementType, blockType, innerType);
    },
    'state'(state: string) {
      if (this.data.mode !== 'endless') return;
      // When transitioning away from eliminating, apply any pending update
      if (state !== 'eliminating' && this._pendingUpdate) {
        const { elementType, blockType, innerType } = this._pendingUpdate;
        this._pendingUpdate = null;
        this._updateDisplay(elementType, blockType, innerType);
      }
    },

    // Level mode observers
    'selectionOrder'(order: number) {
      if (this.data.mode !== 'level') return;
      const orderLabel = (order >= 1 && order <= 4) ? CIRCLED_NUMBERS[order - 1] : '';
      this.setData({ orderLabel });
    },
    'cellState'(cellState: string) {
      if (this.data.mode !== 'level') return;
      if (cellState === 'eliminating') {
        // After elimination animation ends, transition to empty
        this._eliminationTimer = setTimeout(() => {
          this._eliminationTimer = null;
          this.setData({ levelAnimClass: 'level-empty' });
        }, 400);
      } else if (cellState === 'empty') {
        this.setData({ levelAnimClass: 'level-empty' });
      } else if (cellState === 'selected') {
        this.setData({ levelAnimClass: 'level-selected' });
      } else {
        this.setData({ levelAnimClass: '' });
      }
    },
    'eliminated'(eliminated: boolean) {
      if (this.data.mode !== 'level') return;
      if (eliminated) {
        this.setData({ levelAnimClass: 'level-empty' });
      }
    },
  },

  data: {
    // Endless mode data
    emoji: '🍎',
    innerEmoji: '',
    // Level mode data
    orderLabel: '',
    levelAnimClass: '',
  },

  /** Pending display update deferred while in eliminating state */
  _pendingUpdate: null as { elementType: number; blockType: string; innerType: number } | null,
  _eliminationTimer: null as ReturnType<typeof setTimeout> | null,

  lifetimes: {
    attached() {
      if (this.data.mode === 'endless') {
        const { elementType, blockType, innerType } = this.data as {
          elementType: number;
          blockType: string;
          innerType: number;
        };
        this._updateDisplay(elementType, blockType, innerType);
      } else {
        // Initialize level mode state
        const { selectionOrder, cellState, eliminated } = this.data;
        const orderLabel = (selectionOrder >= 1 && selectionOrder <= 4)
          ? CIRCLED_NUMBERS[selectionOrder - 1] : '';
        let levelAnimClass = '';
        if (eliminated || cellState === 'empty') {
          levelAnimClass = 'level-empty';
        } else if (cellState === 'selected') {
          levelAnimClass = 'level-selected';
        }
        this.setData({ orderLabel, levelAnimClass });
      }
    },
    detached() {
      if (this._eliminationTimer) {
        clearTimeout(this._eliminationTimer);
        this._eliminationTimer = null;
      }
    },
  },

  methods: {
    _updateDisplay(elementType: number, blockType: string, innerType: number) {
      let emoji = '';
      let innerEmoji = '';

      switch (blockType) {
        case 'lock':
          emoji = '🔒';
          break;
        case 'ice':
          emoji = '🧊';
          innerEmoji = EMOJI_MAP[innerType] ?? '';
          break;
        case 'bomb':
          emoji = '💣';
          break;
        default:
          emoji = EMOJI_MAP[elementType] ?? '❓';
          break;
      }

      this.setData({ emoji, innerEmoji });
    },
  },
});
