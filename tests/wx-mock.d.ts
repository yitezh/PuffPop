// Provide wx global type for test environment
declare const wx: {
  setStorageSync(key: string, data: any): void;
  getStorageSync(key: string): any;
  removeStorageSync(key: string): void;
};
