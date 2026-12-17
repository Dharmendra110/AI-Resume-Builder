export const PRINT_CONFIG = {
  pageWidthMm: 210,

  pageHeightMm: 297,

  pageGapPx: 20,

  defaultMarginMm: 12,

  measurementTolerancePx: 1,

  fontTimeoutMs: 15000,

  maxPages: 100,
};

export const PRINT_PAGE_STYLE = `
  @page {
    size: A4 portrait;
    margin: 0;
  }

  @media print {
    html,
    body {
      margin: 0 !important;
      padding: 0 !important;

      background: #ffffff !important;

      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
  }
`;

export const EXPORT_MESSAGES = {
  preparing: "Preparing document...",

  validating: "Validating resume...",

  printing: "Opening print dialog...",

  notReady:
    "The resume is still being prepared. Please try again.",

  empty:
    "Add some resume information before exporting.",

  failed:
    "Unable to prepare the resume for printing.",
};