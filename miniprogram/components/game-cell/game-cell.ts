const EMOJI_MAP: Record<number, string> = {
  0: '🍎',
  1: '🍊',
  2: '🍋',
  3: '🍇',
  4: '🍓',
  5: '🫐',
  6: '🍑',
};

Component({
  properties: {
    elementType: {
      type: Number,
      value: 0,
    },
    size: {
      type: Number,
      value: 60,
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
  },

  observers: {
    'elementType, blockType, innerType'(elementType: number, blockType: string, innerType: number) {
      // Skip display update while cell is in eliminating state to prevent
      // the new emoji from flashing before the appearing animation starts.
      if (this.data.state === 'eliminating') {
        this._pendingUpdate = { elementType, blockType, innerType };
        return;
      }
      this._updateDisplay(elementType, blockType, innerType);
    },
    'state'(state: string) {
      // When transitioning away from eliminating, apply any pending update
      if (state !== 'eliminating' && this._pendingUpdate) {
        const { elementType, blockType, innerType } = this._pendingUpdate;
        this._pendingUpdate = null;
        this._updateDisplay(elementType, blockType, innerType);
      }
    },
  },

  data: {
    emoji: '🍎',
    innerEmoji: '',
  },

  /** Pending display update deferred while in eliminating state */
  _pendingUpdate: null as { elementType: number; blockType: string; innerType: number } | null,

  lifetimes: {
    attached() {
      const { elementType, blockType, innerType } = this.data as {
        elementType: number;
        blockType: string;
        innerType: number;
      };
      this._updateDisplay(elementType, blockType, innerType);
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
