export const CSS_PX_PER_MM =
  96 / 25.4;

export const A4_PAGE = {
  widthMm: 210,
  heightMm: 297,

  widthPx:
    210 * CSS_PX_PER_MM,

  heightPx:
    297 * CSS_PX_PER_MM,
};

export function mmToPx(mm) {
  const number = Number(mm);

  return Number.isFinite(number)
    ? number * CSS_PX_PER_MM
    : 0;
}

export function getPageContentHeight(
  marginMm = 12
) {
  const number = Number(marginMm);

  const margin = Number.isFinite(number)
    ? Math.max(0, number)
    : 12;

  return Math.max(
    0,

    A4_PAGE.heightPx -
      mmToPx(margin * 2)
  );
}

export function estimatePageCount({
  contentHeight,
  pageMargin = 12,
}) {
  const availableHeight =
    getPageContentHeight(
      pageMargin
    );

  const height =
    Math.max(
      0,
      Number(contentHeight) || 0
    );

  if (
    !Number.isFinite(height) ||
    availableHeight <= 0
  ) {
    return 1;
  }

  return Math.max(
    1,
    Math.ceil(
      height / availableHeight
    )
  );
}

// Foundation for future measured block pagination

export function paginateBlocks(
  blocks,
  pageCapacity
) {
  if (
    !Number.isFinite(pageCapacity) ||
    pageCapacity <= 0
  ) {
    throw new Error(
      "Page capacity must be greater than zero."
    );
  }

  if (!Array.isArray(blocks)) {
    throw new Error(
      "Blocks must be an array."
    );
  }

  const pages = [];

  let currentPage = [];
  let usedHeight = 0;

  const finishPage = () => {
    if (!currentPage.length) return;

    pages.push(currentPage);

    currentPage = [];
    usedHeight = 0;
  };

  for (const block of blocks) {
    if (
      !Number.isFinite(block.height) ||
      block.height < 0
    ) {
      throw new Error(
        "Invalid block height."
      );
    }

    if (
      currentPage.length > 0 &&
      usedHeight + block.height >
        pageCapacity
    ) {
      finishPage();
    }

    currentPage.push({
      ...block,

      oversized:
        block.height > pageCapacity,
    });

    usedHeight += block.height;

    if (block.height > pageCapacity) {
      finishPage();
    }
  }

  finishPage();

  return pages.length
    ? pages
    : [[]];
}