/** Gesture direction threshold in px */
const GESTURE_THRESHOLD = 10;

Component({
  properties: {
    board: {
      type: Array,
      value: [] as number[][],
    },
    cellSize: {
      type: Number,
      value: 60,
    },
    disabled: {
      type: Boolean,
      value: false,
    },
    cellStates: {
      type: Array,
      value: [] as string[][],
    },
    comboLevel: {
      type: Number,
      value: 0,
    },
  },

  data: {
    boardSize: 0,
    /** 'row' | 'column' | null — locked direction for current gesture */
    activeDirection: null as 'row' | 'column' | null,
    /** Row or column index being dragged */
    activeIndex: -1,
    /** Current pixel offset applied via CSS transform */
    offsetPx: 0,
    /** Whether we are snapping back (enables CSS transition) */
    snapping: false,
    /** Internal touch tracking state */
    _startX: 0,
    _startY: 0,
    _startRow: -1,
    _startCol: -1,
    _tracking: false,
  },

  observers: {
    'board, cellSize'() {
      const board = this.data.board as number[][];
      const gridSize = board.length || 0;
      const update: Record<string, any> = { boardSize: gridSize * this.data.cellSize };
      // When board data changes externally (after a slide is processed),
      // clear the transform offset so the row/column doesn't jump back
      // to its pre-shift position before the new board renders.
      if (this.data.activeDirection !== null) {
        update.activeDirection = null;
        update.activeIndex = -1;
        update.offsetPx = 0;
        update.snapping = false;
      }
      this.setData(update);
    },
  },

  methods: {
    onTouchStart(e: WechatMiniprogram.TouchEvent) {
      if (this.data.disabled) return;
      const touch = e.touches[0];
      if (!touch) return;

      const cellSize = this.data.cellSize;
      const board = this.data.board as number[][];
      const gridSize = board.length;
      if (gridSize === 0 || cellSize <= 0) return;

      this.setData({
        _startX: touch.clientX,
        _startY: touch.clientY,
        _tracking: true,
        activeDirection: null,
        activeIndex: -1,
        offsetPx: 0,
        snapping: false,
      });

      // Use createSelectorQuery to get component position for accurate
      // row/col calculation
      this.createSelectorQuery()
        .select('.game-board')
        .boundingClientRect((rect) => {
          if (!rect) return;
          const localX = touch.clientX - rect.left;
          const localY = touch.clientY - rect.top;
          const col = Math.floor(localX / cellSize);
          const row = Math.floor(localY / cellSize);
          if (row >= 0 && row < gridSize && col >= 0 && col < gridSize) {
            this.setData({ _startRow: row, _startCol: col });
          } else {
            this.setData({ _tracking: false });
          }
        })
        .exec();
    },

    onTouchMove(e: WechatMiniprogram.TouchEvent) {
      if (this.data.disabled || !this.data._tracking) return;
      const touch = e.touches[0];
      if (!touch) return;

      const dx = touch.clientX - this.data._startX;
      const dy = touch.clientY - this.data._startY;
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);

      let direction = this.data.activeDirection;

      // Lock direction once threshold is exceeded
      if (!direction) {
        if (absDx - absDy >= GESTURE_THRESHOLD) {
          direction = 'row';
        } else if (absDy - absDx >= GESTURE_THRESHOLD) {
          direction = 'column';
        } else {
          return; // Not yet determined
        }
      }

      const index = direction === 'row'
        ? this.data._startRow
        : this.data._startCol;
      const rawOffset = direction === 'row' ? dx : dy;

      // 限制最多拖动一格
      const maxPx = this.data.cellSize;
      const offset = Math.max(-maxPx, Math.min(maxPx, rawOffset));

      this.setData({
        activeDirection: direction,
        activeIndex: index,
        offsetPx: offset,
        snapping: false,
      });
    },

    onTouchEnd() {
      if (this.data.disabled || !this.data._tracking) return;
      this.setData({ _tracking: false });

      const direction = this.data.activeDirection;
      if (!direction) {
        this.setData({
          activeDirection: null,
          activeIndex: -1,
          offsetPx: 0,
        });
        return;
      }

      const cellSize = this.data.cellSize;
      const rawOffset = this.data.offsetPx;
      const index = direction === 'row'
        ? this.data._startRow
        : this.data._startCol;

      // Round to nearest grid cell count, clamped to -1/0/1 (只能滑动一格)
      const gridOffset = Math.max(-1, Math.min(1, Math.round(rawOffset / cellSize)));

      // Snap to the rounded position with transition
      const snappedPx = gridOffset * cellSize;
      this.setData({ offsetPx: snappedPx, snapping: true });

      // After snap transition, fire event.
      // The transform reset is handled by the board observer when the
      // parent updates the board property, so we don't reset here to
      // avoid a flash where the row/column jumps back before the new
      // board data arrives.
      setTimeout(() => {
        if (gridOffset !== 0) {
          this.triggerEvent('slide', {
            direction,
            index,
            offset: gridOffset,
          });
        } else {
          // No effective slide — reset transform manually
          this.setData({
            activeDirection: null,
            activeIndex: -1,
            offsetPx: 0,
            snapping: false,
          });
        }
      }, 300);
    },
  },
});
