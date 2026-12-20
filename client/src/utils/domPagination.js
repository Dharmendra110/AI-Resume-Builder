import { PRINT_CONFIG } from "../constants/print.js";
import { runPaginationSteps } from "./paginationScheduler.js";

// ========================================
// CREATE AN EMPTY A4 PAGE
// ========================================

function createPage(source, stage) {
  const page = source.cloneNode(false);

  page.classList.add("resume-page");

  page.setAttribute("data-resume-page", "");

  const content = stage.ownerDocument.createElement("div");

  content.className = "resume-template-content";

  page.appendChild(content);

  stage.appendChild(page);

  return {
    page,
    content,
  };
}

// ========================================
// CHECK AVAILABLE PAGE SPACE
// ========================================

function measurePageGeometry(page) {
  const styles = page.ownerDocument.defaultView.getComputedStyle(page);
  return page.clientHeight - (parseFloat(styles.paddingBottom) || 0);
}

function checkContentFit(page, content, availableBottom) {
  if (!content || availableBottom <= 0 || content.offsetParent !== page) {
    return false;
  }

  const tolerance = PRINT_CONFIG.measurementTolerancePx;
  return (
    content.offsetTop + content.offsetHeight <= availableBottom - tolerance &&
    content.scrollWidth <= content.clientWidth + tolerance &&
    content.scrollHeight <= content.clientHeight + tolerance
  );
}

// Always use fresh geometry for independent preview/print validation.
export function isPageFitting(page) {
  return checkContentFit(
    page,
    page.querySelector(".resume-template-content"),
    measurePageGeometry(page),
  );
}

// Fixed A4 page and padding cannot change during one pagination generation.
function isCurrentPageFitting(current) {
  current.availableBottom ??= measurePageGeometry(current.page);
  return checkContentFit(
    current.page,
    current.content,
    current.availableBottom,
  );
}

// ========================================
// EXTRACT RENDERABLE BLOCKS
// ========================================

function collectBlocks(source) {
  const content = source.querySelector(".resume-template-content");

  if (!content) return [];

  const blocks = [];

  for (const section of content.children) {
    const sectionId = section.getAttribute("data-resume-section");

    // Personal information header

    if (sectionId === "personalInfo") {
      blocks.push({
        sectionId,
        section: null,
        node: section,
      });

      continue;
    }

    const sectionContent = section.querySelector(".resume-section-content");

    if (!sectionContent) {
      blocks.push({
        sectionId,
        section: null,
        node: section,
      });

      continue;
    }

    // Education, experience and project entries

    const entries = Array.from(sectionContent.children);

    for (const entry of entries) {
      blocks.push({
        sectionId,

        section,

        node: entry,
      });
    }
  }

  return blocks;
}

// ========================================
// CREATE SECTION ON CURRENT PAGE
// ========================================

function getSectionTarget(current, block) {
  if (!block.section) {
    return {
      target: current.content,
      createdSection: null,
    };
  }

  const lastSection = current.content.lastElementChild;

  if (lastSection?.getAttribute("data-resume-section") === block.sectionId) {
    const existingTarget = lastSection.querySelector(".resume-section-content");

    if (existingTarget) {
      return {
        target: existingTarget,
        createdSection: null,
      };
    }
  }

  const section = block.section.cloneNode(false);

  const originalHeading = block.section.querySelector(".resume-section-title");

  if (originalHeading) {
    section.appendChild(originalHeading.cloneNode(true));
  }

  const content = current.page.ownerDocument.createElement("div");

  content.className = "resume-section-content";

  section.appendChild(content);

  current.content.appendChild(section);

  return {
    target: content,

    createdSection: section,
  };
}

// ========================================
// TRY PLACING A BLOCK
// ========================================

function tryPlace(current, block, node = block.node) {
  const { target, createdSection } = getSectionTarget(current, block);

  const clone = node.cloneNode(true);

  target.appendChild(clone);

  if (isCurrentPageFitting(current)) {
    return true;
  }

  // Roll back unsuccessful placement

  clone.remove();

  if (createdSection) {
    createdSection.remove();
  }

  return false;
}

// ========================================
// GET ALL TEXT NODES
// ========================================

function getTextNodes(root) {
  const doc = root.ownerDocument;

  const walker = doc.createTreeWalker(
    root,
    doc.defaultView.NodeFilter.SHOW_TEXT,
  );

  const nodes = [];

  while (walker.nextNode()) {
    nodes.push(walker.currentNode);
  }

  return nodes;
}

// ========================================
// FIND TEXT POSITION
// ========================================

function getTextPosition(nodes, offset) {
  let remaining = offset;

  for (const node of nodes) {
    if (remaining <= node.length) {
      return {
        node,
        offset: remaining,
      };
    }

    remaining -= node.length;
  }

  const last = nodes.at(-1);

  if (!last) {
    throw new Error("Cannot split an empty resume block.");
  }

  return {
    node: last,

    offset: last.length,
  };
}

// ========================================
// REMOVE EMPTY CLONED ELEMENTS
// ========================================

function removeEmptyElements(root) {
  const descendants = Array.from(root.querySelectorAll("*")).reverse();

  for (const element of descendants) {
    if (element.textContent.length === 0 && !element.matches("br, img, svg")) {
      element.remove();
    }
  }

  return root;
}

// ========================================
// SPLIT HTML WITHOUT LOSING TEXT
// ========================================

export function splitNodeAt(root, offset, nodes = getTextNodes(root)) {
  const text = root.textContent ?? "";

  if (offset <= 0 || offset >= text.length) {
    throw new Error("Invalid text split position.");
  }

  const doc = root.ownerDocument;

  const position = getTextPosition(nodes, offset);

  // First fragment

  const firstRange = doc.createRange();

  firstRange.selectNodeContents(root);

  firstRange.setEnd(position.node, position.offset);

  const first = root.cloneNode(false);

  first.appendChild(firstRange.cloneContents());

  // Remaining fragment

  const secondRange = doc.createRange();

  secondRange.selectNodeContents(root);

  secondRange.setStart(position.node, position.offset);

  const remaining = root.cloneNode(false);

  remaining.appendChild(secondRange.cloneContents());

  // Verify that no source text was lost

  if (first.textContent + remaining.textContent !== text) {
    throw new Error("Resume content could not be split safely.");
  }

  // Remove empty cloned wrappers

  return {
    first: removeEmptyElements(first),

    remaining: removeEmptyElements(remaining),
  };
}

function getTextOffsetBefore(root, element) {
  const range = root.ownerDocument.createRange();

  range.selectNodeContents(root);

  range.setEndBefore(element);

  return range.toString().length;
}

function getTextOffsetAfter(root, element) {
  const range = root.ownerDocument.createRange();

  range.selectNodeContents(root);

  range.setEndAfter(element);

  return range.toString().length;
}

function getSemanticBreaks(root) {
  const textLength = root.textContent.length;

  const elements = root.querySelectorAll(
    [
      ".resume-bullet-list > li",
      ".resume-entry-content > p",
      ".resume-entry-content > div",
      ".resume-skill-group",
    ].join(","),
  );

  const offsets = Array.from(elements, (element) =>
    getTextOffsetAfter(root, element),
  );

  return [
    ...new Set(offsets.filter((offset) => offset > 0 && offset < textLength)),
  ].sort((a, b) => a - b);
}

function getMinimumSplitOffset(root) {
  if (!root.matches(".resume-entry")) {
    return 1;
  }

  const body = root.querySelector(".resume-entry-content");

  const heading = root.querySelector(".resume-entry-heading");

  if (!heading) {
    return 1;
  }

  if (!body?.textContent.trim()) {
    // Do not split an entry containing
    // only its heading or metadata.

    return root.textContent.length;
  }

  const bodyStart = getTextOffsetBefore(root, body);

  const firstWord = body.textContent.match(/\S+/u);

  return bodyStart + (firstWord ? firstWord.index + firstWord[0].length : 1);
}

// ========================================
// PROTECT IMPORTANT TEXT RANGES
// ========================================

function getProtectedTextRanges(root) {
  const elements = root.querySelectorAll(
    "a, .resume-entry-heading, .resume-entry-meta",
  );

  return Array.from(elements, (element) => ({
    start: getTextOffsetBefore(root, element),

    end: getTextOffsetAfter(root, element),
  }));
}

function filterSplitPositions(positions, root, minimum, protectedRanges) {
  return positions.filter((offset) => {
    if (offset < minimum || offset >= root.textContent.length) {
      return false;
    }

    return !protectedRanges.some(
      (range) => offset > range.start && offset < range.end,
    );
  });
}
// ========================================
// FIND SAFE TEXT BREAK POSITIONS
// ========================================

function getWordBreaks(text) {
  const positions = [];

  const pattern = /\s+/gu;

  for (const match of text.matchAll(pattern)) {
    const offset = match.index + match[0].length;

    if (offset > 0 && offset < text.length) {
      positions.push(offset);
    }
  }

  return positions;
}

function getCharacterBreaks(text) {
  const positions = [];

  if (typeof Intl.Segmenter === "function") {
    const segmenter = new Intl.Segmenter(undefined, {
      granularity: "grapheme",
    });

    for (const segment of segmenter.segment(text)) {
      const offset = segment.index + segment.segment.length;

      if (offset < text.length) {
        positions.push(offset);
      }
    }

    return positions;
  }

  // Unicode-aware fallback

  let offset = 0;

  for (const character of text) {
    offset += character.length;

    if (offset < text.length) {
      positions.push(offset);
    }
  }

  return positions;
}

// ========================================
// MEASURE A POSSIBLE FRAGMENT
// ========================================

function canFitFragment(current, block, fragment) {
  const { target, createdSection } = getSectionTarget(current, block);

  const clone = fragment.cloneNode(true);

  target.appendChild(clone);

  const fits = isCurrentPageFitting(current);

  clone.remove();

  if (createdSection) {
    createdSection.remove();
  }

  return fits;
}

// ========================================
// FIND THE LARGEST FITTING FRAGMENT
// ========================================

function* findFittingBreak(current, block, positions, nodes) {
  let left = 0;

  let right = positions.length - 1;

  let best = null;

  while (left <= right) {
    const middle = Math.floor((left + right) / 2);

    const offset = positions[middle];

    const fragments = splitNodeAt(block.node, offset, nodes);

    if (canFitFragment(current, block, fragments.first)) {
      best = fragments;

      left = middle + 1;
    } else {
      right = middle - 1;
    }
    yield;
  }

  return best;
}

// ========================================
// SPLIT AN OVERSIZED BLOCK
// ========================================

function* splitOversizedBlock(current, block) {
  const root = block.node;

  const text = root.textContent ?? "";

  if (text.length < 2) {
    return null;
  }

  const nodes = getTextNodes(root);
  const minimum = getMinimumSplitOffset(root);
  const protectedRanges = getProtectedTextRanges(root);
  const filter = (positions) =>
    filterSplitPositions(positions, root, minimum, protectedRanges);

  // 1. Prefer semantic boundaries

  const semanticPositions = filter(getSemanticBreaks(root));

  const semanticResult = yield* findFittingBreak(
    current,
    block,
    semanticPositions,
    nodes,
  );

  if (semanticResult) {
    return semanticResult;
  }

  // 2. Fall back to word boundaries

  const wordPositions = filter(getWordBreaks(text));

  const wordResult = yield* findFittingBreak(
    current,
    block,
    wordPositions,
    nodes,
  );

  if (wordResult) {
    return wordResult;
  }

  // 3. Fall back to Unicode character boundaries

  const characterPositions = filter(getCharacterBreaks(text));

  return yield* findFittingBreak(current, block, characterPositions, nodes);
}
// ========================================
// MAIN PAGINATION ENGINE
// ========================================

function* paginationSteps(source, stage) {
  if (!source || !stage) {
    throw new Error("Resume measurement elements are missing.");
  }

  stage.replaceChildren();

  const blocks = collectBlocks(source);

  const pages = [];

  const startPage = () => {
    if (pages.length >= PRINT_CONFIG.maxPages) {
      throw new Error("Maximum supported page count exceeded.");
    }

    // Only the active page needs to participate in layout during placement.
    // Previously measured pages remain detached until the final verification.
    pages.at(-1)?.remove();

    const current = createPage(source, stage);

    pages.push(current.page);

    return current;
  };

  let current = startPage();

  for (const originalBlock of blocks) {
    let block = {
      ...originalBlock,

      node: originalBlock.node.cloneNode(true),
    };

    while (block) {
      yield;
      // 1. Try fitting the complete block

      if (tryPlace(current, block)) {
        block = null;
        continue;
      }

      // 2. Move whole block to a fresh page

      if (current.content.children.length > 0) {
        current = startPage();
        continue;
      }

      // 3. Personal header must remain intact

      if (block.sectionId === "personalInfo") {
        throw new Error(
          "Personal information is too large to fit on one page.",
        );
      }

      // 4. Split oversized entries

      const fragments = yield* splitOversizedBlock(current, block);

      if (!fragments) {
        throw new Error(`Unable to fit the ${block.sectionId} section.`);
      }

      // 5. Place the first fragment

      const placed = tryPlace(current, block, fragments.first);

      if (!placed) {
        throw new Error("Pagination could not place a content fragment.");
      }

      // 6. Continue remaining text on next page

      block = {
        ...block,

        node: fragments.remaining,
      };

      current = startPage();
    }
  }

  // Batch-attach before independent final overflow verification.
  stage.replaceChildren(...pages);

  for (const page of pages) {
    yield;
    if (!isPageFitting(page)) {
      throw new Error("A generated resume page contains overflowing content.");
    }
  }

  return pages;
}

// Retain synchronous export for existing callers and benchmark parity.
export function paginateResumeDOM(source, stage) {
  const steps = paginationSteps(source, stage);
  let result = steps.next();
  while (!result.done) result = steps.next();
  return result.value;
}

export function paginateResumeDOMAsync(
  source,
  stage,
  { signal, budgetMs } = {},
) {
  return runPaginationSteps(paginationSteps(source, stage), {
    win: stage.ownerDocument.defaultView,
    signal,
    budgetMs,
  });
}
