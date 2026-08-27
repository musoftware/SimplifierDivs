import * as cheerio from 'cheerio';
import type { AnyNode, Element } from 'domhandler';
import { SimplifierOptions, SimplifyResult, MatchMode } from './types';

export const defaultOptions: SimplifierOptions = {
  mode: 'class+tag',
  action: 'remove',
  keepCount: 1,
  ignoreTags: ['script', 'style', 'head', 'meta', 'link', 'br', 'hr', 'title', 'base']
};

/**
 * Computes a deduplication fingerprint for a DOM element node.
 */
function getElementKey(el: Element, mode: MatchMode, $: cheerio.CheerioAPI): string {
  const tag = (el.tagName || '').toLowerCase();

  if (mode === 'tagOnly') {
    return tag;
  }

  if (mode === 'class+tag') {
    const classAttr = $(el).attr('class') || '';
    const classes = classAttr
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .sort()
      .join('.');
    return classes ? `${tag}.${classes}` : `${tag}#noclass`;
  }

  if (mode === 'strict') {
    const attribs = el.attribs || {};
    const sortedAttrs = Object.keys(attribs)
      .sort()
      .map((k) => `${k}="${attribs[k]}"`)
      .join(';');
    return `${tag}[${sortedAttrs}]`;
  }

  return tag;
}

/**
 * Simplifies HTML content by removing or commenting out duplicate sibling elements.
 */
export function simplifyHtml(htmlContent: string, userOptions: Partial<SimplifierOptions> = {}): SimplifyResult {
  if (!htmlContent || typeof htmlContent !== 'string' || !htmlContent.trim()) {
    return {
      html: htmlContent,
      duplicatesFound: 0,
      containersModified: 0
    };
  }

  const options: SimplifierOptions = {
    ...defaultOptions,
    ...userOptions,
    ignoreTags: (userOptions.ignoreTags || defaultOptions.ignoreTags).map((t) => t.toLowerCase())
  };

  const isFullDoc = /<!doctype/i.test(htmlContent) || /<html[\s>]/i.test(htmlContent);

  // Load into cheerio preserving fragment structure if not full document
  const $ = cheerio.load(htmlContent, {
    xml: false
  }, !isFullDoc ? false : true);

  let duplicatesFound = 0;
  let containersModified = 0;

  /**
   * Process child elements of a parent node.
   */
  function processParent(parent: cheerio.Cheerio<AnyNode>) {
    const children = parent.children().toArray();
    if (!children || children.length === 0) {
      return;
    }

    // Filter to only element nodes
    const elementChildren: Element[] = children.filter(
      (node): node is Element => node.type === 'tag' && !options.ignoreTags.includes((node.tagName || '').toLowerCase())
    );

    if (elementChildren.length <= 1) {
      // Still inspect the single element for nested children
      for (const child of elementChildren) {
        processParent($(child));
      }
      return;
    }

    const seenCounts = new Map<string, number>();
    const toProcess: { el: Element; key: string; isDuplicate: boolean; indexInGroup: number }[] = [];

    for (const child of elementChildren) {
      const key = getElementKey(child, options.mode, $);
      const currentCount = (seenCounts.get(key) || 0) + 1;
      seenCounts.set(key, currentCount);

      if (currentCount > options.keepCount) {
        toProcess.push({ el: child, key, isDuplicate: true, indexInGroup: currentCount });
      } else {
        toProcess.push({ el: child, key, isDuplicate: false, indexInGroup: currentCount });
      }
    }

    let modifiedThisContainer = false;

    if (options.action === 'remove') {
      for (const item of toProcess) {
        if (item.isDuplicate) {
          $(item.el).remove();
          duplicatesFound++;
          modifiedThisContainer = true;
        }
      }
    } else if (options.action === 'comment') {
      for (const item of toProcess) {
        if (item.isDuplicate) {
          const outer = $.html(item.el);
          const safeOuter = outer.replace(/-->/g, '-- >');
          $(item.el).replaceWith(`<!-- [Duplicate hidden]:\n${safeOuter}\n-->`);
          duplicatesFound++;
          modifiedThisContainer = true;
        }
      }
    } else if (options.action === 'summaryComment') {
      const dupesByKey = new Map<string, Element[]>();
      for (const item of toProcess) {
        if (item.isDuplicate) {
          const list = dupesByKey.get(item.key) || [];
          list.push(item.el);
          dupesByKey.set(item.key, list);
        }
      }

      for (const [key, dupes] of dupesByKey.entries()) {
        const count = dupes.length;
        if (count > 0) {
          const firstDupe = dupes[0];
          const commentText = `<!-- ⚡ ${count} duplicate element${count > 1 ? 's' : ''} hidden (${key}) -->`;
          $(firstDupe).replaceWith(commentText);
          for (let i = 1; i < count; i++) {
            $(dupes[i]).remove();
          }
          duplicatesFound += count;
          modifiedThisContainer = true;
        }
      }
    }

    if (modifiedThisContainer) {
      containersModified++;
    }

    // Now recursively traverse remaining surviving elements
    const remainingChildren = parent.children().toArray().filter(
      (node): node is Element => node.type === 'tag' && !options.ignoreTags.includes((node.tagName || '').toLowerCase())
    );

    for (const child of remainingChildren) {
      processParent($(child));
    }
  }

  // Start processing from root
  if (isFullDoc) {
    const body = $('body');
    if (body.length > 0) {
      processParent(body);
    } else {
      processParent($.root());
    }
  } else {
    processParent($.root());
  }

  const finalHtml = $.html();

  return {
    html: finalHtml,
    duplicatesFound,
    containersModified
  };
}
