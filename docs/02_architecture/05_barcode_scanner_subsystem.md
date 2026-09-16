# Barcode & QR Scanner Subsystem

## 1. Dual Scanner Architecture

```mermaid
graph TD
    Input[Physical Scan Action]
    Input -->|USB/Bluetooth Scanner Gun| HW[Hardware Keyboard Wedge Hook]
    Input -->|Tablet / Smartphone Camera| Cam[HTML5 Camera Video Stream]
    
    HW --> Buffer[Buffer Rapid Keystrokes < 50ms]
    Buffer --> Enter[Trigger on Enter Key]
    Cam --> Zxing[html5-qrcode Decoder]
    
    Enter --> Router[Scan Dispatcher: Resolve Asset / Location / SKU]
    Zxing --> Router
    Router --> Action[Execute Inbound / Move / Audit Action]
```

---

## 2. React Global Scanner Hook Implementation

```typescript
export function useBarcodeScanner(onScan: (barcode: string) => void) {
  useEffect(() => {
    let buffer = "";
    let lastKeyTime = Date.now();

    const handleKeyDown = (e: KeyboardEvent) => {
      const currentTime = Date.now();
      
      // If typing is fast (< 50ms interval), it's a scanner gun
      if (currentTime - lastKeyTime > 100) {
        buffer = ""; // reset if manual slow typing
      }
      lastKeyTime = currentTime;

      if (e.key === "Enter") {
        if (buffer.length >= 3) {
          e.preventDefault();
          onScan(buffer.trim());
          buffer = "";
        }
      } else if (e.key.length === 1) {
        buffer += e.key;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onScan]);
}
```
