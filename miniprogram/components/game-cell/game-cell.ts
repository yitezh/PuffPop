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
  },

  observers: {
    'elementType, blockType, innerType'(elementType: number, blockType: string, innerType: number) {
      this._updateDisplay(elementType, blockType, innerType);
    },
  },

  data: {
    emoji: '🍎',
    innerEmoji: '',
  },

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
