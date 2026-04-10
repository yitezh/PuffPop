/** Gesture direction threshold in px */
const GESTURE_THRESHOLD = 10;

/** Board padding in px (left + right) */
const BOARD_PADDING = 24;

/** Circled number labels for selection order */
const CIRCLED_NUMBERS = ['①', '②', '③', '④'];

Component({
  properties: {
    // === Shared properties ===
    mode: {
      type: String,
      value: 'slide', // 'slide' | 'tap'
    },
    disabled: {
      type: Boolean,
      value: false,
    },

    // === Slide mode properties ===
    board: {
      type: Array,
      value: [] as number[][],
    },
    cellSize: {
      type: Number,
      value: 60,
    },
    cellStates: {
      type: Array,
      value: [] as string[][],
    },
    comboLevel: {
      type: Number,
      value: 0,
    },

    // === Tap mode properties ===
    levelBoard: {
      type: Array,
      value: [] as any[][],
    },
    selectedCells: {
      type: Array,
      value: [] as Array<{ row: number; col: number }>,
    },
  },

  data: {
    // === Slide mode data ===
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

    // === Tap mode data ===
    tapCellSize: 60,
    tapBoardSize: 0,
    /** Computed cell data for tap mode rendering: cellState, selectionOrder per cell */
    tapCellData: [] as Array<Array<{ cellState: string; selectionOrder: number }>>,
  },

  observers: {
    // Slide mode observer
    'board, cellSize'() {
      if (this.data.mode !== 'slide') return;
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

    // Tap mode observer: recompute cell size and cell data when levelBoard or selectedCells change
    'levelBoard, selectedCells'() {
      if (this.data.mode !== 'tap') return;
      this._computeTapLayout();
    },

    'mode'() {
      if (this.data.mode === 'tap') {
        this._computeTapLayout();
      }
    },
  },

  methods: {
    // ============================================================
    // Tap mode methods
    // ============================================================

    /** Compute tap mode layout: cell size and per-cell state data */
    _computeTapLayout() {
      const levelBoard = this.data.levelBoard as any[][];
      const gridSize = levelBoard.length || 0;
      if (gridSize === 0) {
        this.setData({ tapCellSize: 60, tapBoardSize: 0, tapCellData: [] });
        return;
      }

      // Calculate cell size to fit screen width
      const sysInfo = wx.getSystemInfoSync();
      const screenWidth = sysInfo.windowWidth;
      const availableWidth = screenWidth - BOARD_PADDING;
      const tapCellSize = Math.floor(availableWidth / gridSize);
      const tapBoardSize = tapCellSize * gridSize;

      // Build per-cell computed data (cellState + selectionOrder)
      const selectedCells = this.data.selectedCells as Array<{ row: number; col: number }>;
      const tapCellData: Array<Array<{ cellState: string; selectionOrder: number }>> = [];

      for (let row = 0; row < gridSize; row++) {
        const rowData: Array<{ cellState: string; selectionOrder: number }> = [];
        for (let col = 0; col < gridSize; col++) {
          const cell = levelBoard[row]?.[col];
          let cellState = 'normal';
          let selectionOrder = 0;

          if (cell && cell.eliminated) {
            cellState = 'empty';
          } else {
            // Check if this cell is in selectedCells
            const selIdx = selectedCells.findIndex(
              (sc) => sc.row === row && sc.col === col
            );
            if (selIdx >= 0) {
              cellState = 'selected';
              selectionOrder = selIdx + 1; // 1-based
            }
          }

          rowData.push({ cellState, selectionOrder });
        }
        tapCellData.push(rowData);
      }

      this.setData({ tapCellSize, tapBoardSize, tapCellData });
    },

    /** Handle cell tap in tap mode */
    onCellTap(e: WechatMiniprogram.TouchEvent) {
      if (this.data.disabled) return;
      const { row, col } = e.currentTarget.dataset;
      if (row === undefined || col === undefined) return;
      this.triggerEvent('cellTap', { row, col });
    },

    // ============================================================
    // Slide mode methods (unchanged)
    // ============================================================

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
