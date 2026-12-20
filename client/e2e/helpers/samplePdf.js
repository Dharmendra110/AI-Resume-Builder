import { Buffer } from "node:buffer";

export function samplePdf() {
  const lines = [
    "Test Candidate",
    "candidate@example.com",
    "Skills",
    "React Node.js",
    "Projects",
    "Built a web application",
    "Education",
    "Computer Science",
  ];

  const stream =
    "BT /F1 12 Tf 50 750 Td " +
    lines
      .map((line, index) => (index ? "0 -20 Td " : "") + "(" + line + ") Tj")
      .join("\n") +
    " ET";

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",

    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",

    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",

    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",

    "<< /Length " +
      Buffer.byteLength(stream) +
      " >>\nstream\n" +
      stream +
      "\nendstream",
  ];

  let pdf = "%PDF-1.4\n";

  const offsets = [0];

  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf));

    pdf += index + 1 + " 0 obj\n" + object + "\nendobj\n";
  });

  const xref = Buffer.byteLength(pdf);

  pdf +=
    "xref\n0 6\n0000000000 65535 f \n" +
    offsets
      .slice(1)
      .map((offset) => String(offset).padStart(10, "0") + " 00000 n \n")
      .join("") +
    "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" +
    xref +
    "\n%%EOF\n";

  return Buffer.from(pdf);
}
