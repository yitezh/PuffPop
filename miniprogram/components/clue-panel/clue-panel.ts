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
      const count = Math.floor(5 + coverage * 8); // 5~13 blobs
      const blobs: InkBlobData[] = [];

      for (let i = 0; i < count; i++) {
        const baseSize = 18 + coverage * 20; // 18~38 px base
        blobs.push({
          x: Math.random() * 65,
          y: Math.random() * 50,
          w: baseSize * (0.7 + Math.random() * 0.6),
          h: baseSize * (0.6 + Math.random() * 0.6),
          r: Math.random() * 360,
          o: 0.88 + Math.random() * 0.12,
          delay: i * 80,
        });
      }
      return blobs;
    },
  },
});
