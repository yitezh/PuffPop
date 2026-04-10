interface InkBlobData {
  x: number;   // left % (0~80)
  y: number;   // top % (0~80)
  w: number;   // width px
  h: number;   // height px
  r: number;   // rotation deg
  o: number;   // opacity
  delay: number; // animation-delay ms for dissipation
}

Component({
  properties: {
    clueText: { type: String, value: '' },
    clueType: { type: String, value: 'definition' },
    idiomText: { type: String, value: '' },
    inkCoverage: { type: Number, value: 0.5 },
    revealed: { type: Boolean, value: false },
    currentIndex: { type: Number, value: 0 },
    totalCount: { type: Number, value: 1 },
  },

  data: {
    idiomChars: [] as string[],
    inkBlobs: [] as InkBlobData[],
    dissipating: false,
  },

  observers: {
    'idiomText'(text: string) {
      this.setData({ idiomChars: text ? [...text] : [] });
    },
    'inkCoverage'() {
      if (!this.data.revealed) {
        this.setData({ inkBlobs: this._generateBlobs(), dissipating: false });
      }
    },
    'revealed'(val: boolean) {
      if (val) {
        // Trigger dissipation animation
        this.setData({ dissipating: true });
      } else {
        this.setData({ inkBlobs: this._generateBlobs(), dissipating: false });
      }
    },
  },

  lifetimes: {
    attached() {
      if (this.data.idiomText) {
        this.setData({ idiomChars: [...this.data.idiomText] });
      }
      if (!this.data.revealed) {
        this.setData({ inkBlobs: this._generateBlobs() });
      }
    },
  },

  methods: {
    _generateBlobs(): InkBlobData[] {
      const coverage = this.data.inkCoverage;
      const count = Math.floor(4 + coverage * 6); // 4~10 blobs
      const blobs: InkBlobData[] = [];

      for (let i = 0; i < count; i++) {
        const baseSize = 20 + coverage * 30; // 20~50 px base
        blobs.push({
          x: Math.random() * 75,        // 0~75%
          y: Math.random() * 70,         // 0~70%
          w: baseSize * (0.6 + Math.random() * 0.8),
          h: baseSize * (0.5 + Math.random() * 0.7),
          r: Math.random() * 360,
          o: 0.8 + Math.random() * 0.2,
          delay: i * 80,                 // stagger for dissipation
        });
      }
      return blobs;
    },
  },
});
