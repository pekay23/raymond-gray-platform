"use client";

import { useCallback } from "react";
import type { IdCardData } from "./IdCardFront";

// Print-quality scale factor: 3x gives ~300dpi equivalent for CR80
const PRINT_SCALE = 3;

async function captureCard(
  element: HTMLElement,
  scale: number
): Promise<HTMLCanvasElement> {
  // Dynamically import to avoid SSR issues
  const html2canvas = (await import("html2canvas")).default;
  return html2canvas(element, {
    scale,
    useCORS: true,
    allowTaint: false,
    backgroundColor: null,
    logging: false,
  });
}

export function useIdCardExport(
  frontRef: React.RefObject<HTMLDivElement | null>,
  backRef: React.RefObject<HTMLDivElement | null>,
  data: IdCardData
) {
  const staffName = data.name || "staff-id";
  const filename = staffName.toLowerCase().replace(/\s+/g, "-");

  const downloadPNG = useCallback(
    async (side: "front" | "back") => {
      const ref = side === "front" ? frontRef : backRef;
      if (!ref.current) return;

      try {
        const canvas = await captureCard(ref.current, PRINT_SCALE);
        const link = document.createElement("a");
        link.download = `${filename}-${side}.png`;
        link.href = canvas.toDataURL("image/png", 1.0);
        link.click();
      } catch (err) {
        console.error("PNG export failed", err);
      }
    },
    [frontRef, backRef, filename]
  );

  const downloadPDF = useCallback(async () => {
    if (!frontRef.current || !backRef.current) return;

    try {
      const [frontCanvas, backCanvas] = await Promise.all([
        captureCard(frontRef.current, PRINT_SCALE),
        captureCard(backRef.current, PRINT_SCALE),
      ]);

      const { jsPDF } = await import("jspdf");

      // CR80 dimensions in mm
      const W = 86;
      const H = 54;

      // Front page
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: [W, H],
      });

      pdf.addImage(
        frontCanvas.toDataURL("image/png", 1.0),
        "PNG",
        0,
        0,
        W,
        H,
        "",
        "FAST"
      );

      // Back page
      pdf.addPage([W, H], "landscape");
      pdf.addImage(
        backCanvas.toDataURL("image/png", 1.0),
        "PNG",
        0,
        0,
        W,
        H,
        "",
        "FAST"
      );

      pdf.save(`${filename}-id-card.pdf`);
    } catch (err) {
      console.error("PDF export failed", err);
    }
  }, [frontRef, backRef, filename]);

  const printCard = useCallback(async () => {
    if (!frontRef.current || !backRef.current) return;

    try {
      const [frontCanvas, backCanvas] = await Promise.all([
        captureCard(frontRef.current, PRINT_SCALE),
        captureCard(backRef.current, PRINT_SCALE),
      ]);

      const frontDataUrl = frontCanvas.toDataURL("image/png", 1.0);
      const backDataUrl = backCanvas.toDataURL("image/png", 1.0);

      const printWindow = window.open("", "_blank");
      if (!printWindow) return;

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>ID Card — ${staffName}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              background: white;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              padding: 20mm;
              gap: 10mm;
            }
            .card-container {
              display: flex;
              flex-direction: column;
              align-items: center;
              gap: 8mm;
            }
            .card-label {
              font-family: Arial, sans-serif;
              font-size: 9pt;
              color: #666;
              text-transform: uppercase;
              letter-spacing: 0.1em;
              margin-bottom: 2mm;
            }
            .card-wrap {
              text-align: center;
            }
            img.card {
              /* CR80: 86mm × 54mm */
              width: 86mm;
              height: 54mm;
              display: block;
            }
            @media print {
              body { padding: 10mm; }
              .no-print { display: none; }
              @page { size: A4; margin: 15mm; }
            }
          </style>
        </head>
        <body>
          <div class="card-container">
            <div class="card-wrap">
              <p class="card-label">Front</p>
              <img class="card" src="${frontDataUrl}" />
            </div>
            <div class="card-wrap">
              <p class="card-label">Back</p>
              <img class="card" src="${backDataUrl}" />
            </div>
          </div>
          <script>
            window.onload = () => {
              setTimeout(() => window.print(), 500);
            };
          <\/script>
        </body>
        </html>
      `);
      printWindow.document.close();
    } catch (err) {
      console.error("Print failed", err);
    }
  }, [frontRef, backRef, staffName]);

  return { downloadPNG, downloadPDF, printCard };
}
