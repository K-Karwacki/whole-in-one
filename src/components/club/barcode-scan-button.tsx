"use client";

import { useRef, useState, type ChangeEvent } from "react";

import { Button } from "@/components/ui/button";

type Detector = InstanceType<
  typeof import("barcode-detector/ponyfill").BarcodeDetector
>;
type BarcodeFormat = NonNullable<
  ConstructorParameters<
    typeof import("barcode-detector/ponyfill").BarcodeDetector
  >[0]
>["formats"];

const FORMATS: BarcodeFormat = [
  "ean_13",
  "ean_8",
  "upc_a",
  "upc_e",
  "code_128",
  "code_39",
  "itf",
  "qr_code",
];
// Phone photos are far larger than needed to read a barcode.
const MAX_DIMENSION = 2048;

// Served by the app so scanning does not depend on a CDN.
const zxingWasmUrl = new URL(
  "../../../node_modules/zxing-wasm/dist/reader/zxing_reader.wasm",
  import.meta.url,
).href;

let detectorPromise: Promise<Detector> | undefined;

async function createDetector(): Promise<Detector> {
  const Native = (globalThis as { BarcodeDetector?: typeof import("barcode-detector/ponyfill").BarcodeDetector })
    .BarcodeDetector;
  if (Native) {
    const supported = await Native.getSupportedFormats();
    const formats = FORMATS?.filter((format) => supported.includes(format));
    if (formats?.length) return new Native({ formats });
  }

  // Browsers without a native detector (e.g. Safari) decode with WebAssembly.
  const { BarcodeDetector, setZXingModuleOverrides } = await import(
    "barcode-detector/ponyfill"
  );
  setZXingModuleOverrides({
    locateFile: (path: string, prefix: string) =>
      path.endsWith(".wasm") ? zxingWasmUrl : prefix + path,
  });
  return new BarcodeDetector({ formats: FORMATS });
}

async function readBarcode(file: File) {
  detectorPromise ??= createDetector().catch((error) => {
    detectorPromise = undefined;
    throw error;
  });
  const detector = await detectorPromise;

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(
    1,
    MAX_DIMENSION / Math.max(bitmap.width, bitmap.height),
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const [barcode] = await detector.detect(canvas);
  return barcode?.rawValue.trim() || null;
}

type BarcodeScanButtonProps = {
  onDetected(barcode: string): void;
  disabled?: boolean;
  label?: string;
  variant?: "primary" | "secondary";
};

export function BarcodeScanButton({
    onDetected,
    disabled,
    label = "Scan barcode",
    variant = "secondary",
}: BarcodeScanButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handlePhoto(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    // Lets the same photo be chosen again.
    input.value = "";
    if (!file || scanning) return;

    setError(null);
    setScanning(true);

    try {
      const barcode = await readBarcode(file);
      if (barcode) {
        onDetected(barcode);
      } else {
        setError("No barcode found. Take a closer, sharper photo or type it in.");
      }
    } catch (scanError) {
      console.error("Barcode scan failed.", scanError);
      setError("Unable to read barcodes on this device. Type the barcode in.");
    } finally {
      setScanning(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={handlePhoto}
      />
      <Button
        variant={variant}
        className="self-start"
        disabled={disabled || scanning}
        onClick={() => inputRef.current?.click()}
      >
        {scanning ? "Reading barcode..." : label}
      </Button>
      {error ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : null}
    </div>
  );
}
