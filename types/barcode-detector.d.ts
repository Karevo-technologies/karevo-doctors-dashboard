// Minimal ambient types for the browser BarcodeDetector API (Chrome/Edge/Android WebView).
// Not yet part of TypeScript's bundled lib.dom.d.ts, so it's declared here for feature-detected use.
export {};

declare global {
  interface DetectedBarcode {
    rawValue: string;
  }

  interface BarcodeDetectorOptions {
    formats?: string[];
  }

  class BarcodeDetector {
    constructor(options?: BarcodeDetectorOptions);
    static getSupportedFormats(): Promise<string[]>;
    detect(image: CanvasImageSource): Promise<DetectedBarcode[]>;
  }

  interface Window {
    BarcodeDetector?: typeof BarcodeDetector;
  }
}
