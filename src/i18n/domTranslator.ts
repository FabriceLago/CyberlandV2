import { AppLanguage } from './types';
import {
  cancelPendingTranslationsExcept,
  getCachedTranslation,
  requestTextTranslation,
  shouldTranslateText,
  warmTranslationCache,
} from './translationClient';

interface TextRecord {
  original: string;
  lastApplied: string;
}

type TranslatableAttr = 'placeholder' | 'title' | 'aria-label';
const TRANSLATABLE_ATTRS: TranslatableAttr[] = ['placeholder', 'title', 'aria-label'];

const EXCLUDED_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'CODE',
  'PRE',
  'KBD',
  'SAMP',
  'TEXTAREA',
  'INPUT',
  'IFRAME',
]);

const textRecords = new WeakMap<Text, TextRecord>();
const attrRecords = new WeakMap<Element, Partial<Record<TranslatableAttr, TextRecord>>>();
const trackedTextNodes = new Set<Text>();
const trackedAttrElements = new Set<Element>();

function isExcludedElement(el: Element | null): boolean {
  let curr: Element | null = el;
  while (curr) {
    if (EXCLUDED_TAGS.has(curr.tagName.toUpperCase())) return true;
    if (curr.getAttribute('data-no-translate') === 'true') return true;
    if (curr.getAttribute('translate') === 'no') return true;
    if (curr.getAttribute('contenteditable') === 'true') return true;
    curr = curr.parentElement;
  }
  return false;
}

function isAttrHostExcluded(el: Element): boolean {
  let curr: Element | null = el;
  while (curr) {
    if (curr.getAttribute('data-no-translate') === 'true') return true;
    if (curr.getAttribute('translate') === 'no') return true;
    curr = curr.parentElement;
  }
  return false;
}

function preserveWhitespace(original: string, translatedCore: string): string {
  const leading = original.match(/^\s*/)?.[0] ?? '';
  const trailing = original.match(/\s*$/)?.[0] ?? '';
  return `${leading}${translatedCore}${trailing}`;
}

function pruneDisconnectedNodes(): void {
  if (trackedTextNodes.size > 400) {
    for (const node of trackedTextNodes) {
      if (!node.isConnected) {
        textRecords.delete(node);
        trackedTextNodes.delete(node);
      }
    }
  }
  if (trackedAttrElements.size > 400) {
    for (const el of trackedAttrElements) {
      if (!el.isConnected) {
        attrRecords.delete(el);
        trackedAttrElements.delete(el);
      }
    }
  }
}

export class WholeAppDomTranslator {
  private observer: MutationObserver | null = null;
  private activeLang: AppLanguage = 'fr';
  private activeBilingual = false;
  private isApplying = false;
  private sessionToken = 0;

  public async setLanguage(lang: AppLanguage, bilingual: boolean): Promise<void> {
    this.sessionToken += 1;
    const token = this.sessionToken;
    this.activeLang = lang;
    this.activeBilingual = bilingual;
    cancelPendingTranslationsExcept(lang);

    if (lang === 'fr') {
      this.disconnectObserver();
      this.restoreAllToOriginal();
      return;
    }

    // Restore originals first when switching between two non-French languages
    // so we NEVER double-translate (e.g. EN -> AR).
    this.restoreAllToOriginal();

    await warmTranslationCache(lang, bilingual);
    if (token !== this.sessionToken) return;

    this.scanSubtree(document.body, token);
    this.ensureObserver();
  }

  public destroy(): void {
    this.sessionToken += 1;
    this.disconnectObserver();
    this.restoreAllToOriginal();
  }

  private ensureObserver(): void {
    if (this.observer || typeof MutationObserver === 'undefined' || !document.body) return;
    this.observer = new MutationObserver((mutations) => {
      if (this.isApplying || this.activeLang === 'fr') return;
      const token = this.sessionToken;
      let removedAny = false;

      for (const m of mutations) {
        if (m.type === 'characterData' && m.target.nodeType === Node.TEXT_NODE) {
          this.processTextNode(m.target as Text, token);
        } else if (m.type === 'childList') {
          if (m.removedNodes.length > 0) {
            removedAny = true;
          }
          m.addedNodes.forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE) {
              this.processTextNode(node as Text, token);
            } else if (node.nodeType === Node.ELEMENT_NODE) {
              this.scanSubtree(node as Element, token);
            }
          });
        } else if (m.type === 'attributes' && m.target.nodeType === Node.ELEMENT_NODE) {
          this.processElementAttributes(m.target as Element, token);
        }
      }

      if (removedAny) {
        pruneDisconnectedNodes();
      }
    });

    this.observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: TRANSLATABLE_ATTRS,
    });
  }

  private disconnectObserver(): void {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }

  private restoreAllToOriginal(): void {
    this.isApplying = true;
    try {
      for (const node of Array.from(trackedTextNodes)) {
        const rec = textRecords.get(node);
        if (!rec) {
          trackedTextNodes.delete(node);
          continue;
        }
        if (!node.isConnected) {
          textRecords.delete(node);
          trackedTextNodes.delete(node);
          continue;
        }
        if (node.nodeValue === rec.lastApplied && node.nodeValue !== rec.original) {
          node.nodeValue = rec.original;
        }
        textRecords.delete(node);
        trackedTextNodes.delete(node);
      }

      for (const el of Array.from(trackedAttrElements)) {
        const map = attrRecords.get(el);
        if (!map || !el.isConnected) {
          attrRecords.delete(el);
          trackedAttrElements.delete(el);
          continue;
        }
        for (const attr of TRANSLATABLE_ATTRS) {
          const rec = map[attr];
          if (!rec) continue;
          const current = el.getAttribute(attr);
          if (current === rec.lastApplied && current !== rec.original) {
            el.setAttribute(attr, rec.original);
          }
        }
        attrRecords.delete(el);
        trackedAttrElements.delete(el);
      }
    } finally {
      // Discard mutations triggered by our own restore writes
      this.observer?.takeRecords();
      this.isApplying = false;
    }
  }

  private scanSubtree(root: Element | null, token: number): void {
    if (!root || token !== this.sessionToken || this.activeLang === 'fr') return;

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) => {
        const parent = node.parentElement;
        if (!parent || isExcludedElement(parent)) {
          return NodeFilter.FILTER_SKIP;
        }
        if (!node.nodeValue || !node.nodeValue.trim()) {
          return NodeFilter.FILTER_SKIP;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });

    let current = walker.nextNode();
    while (current) {
      this.processTextNode(current as Text, token);
      current = walker.nextNode();
    }

    this.processElementAttributes(root, token);
    const attrNodes = root.querySelectorAll('[placeholder], [title], [aria-label]');
    attrNodes.forEach((el) => this.processElementAttributes(el, token));
  }

  private processTextNode(node: Text, token: number): void {
    if (token !== this.sessionToken || this.activeLang === 'fr') return;
    if (!node.isConnected || !node.parentElement || isExcludedElement(node.parentElement)) return;

    const currentValue = node.nodeValue ?? '';
    if (!currentValue.trim()) return;

    const existing = textRecords.get(node);
    if (existing && currentValue === existing.lastApplied) {
      return;
    }

    const sourceText = currentValue;
    if (!shouldTranslateText(sourceText, this.activeLang)) {
      return;
    }

    const lang = this.activeLang;
    const bilingual = this.activeBilingual;

    const cached = getCachedTranslation(sourceText, lang, bilingual);
    if (cached !== undefined) {
      this.applyTextNode(node, sourceText, cached, token);
      return;
    }

    void requestTextTranslation(sourceText, lang, bilingual).then((translated) => {
      if (token !== this.sessionToken || this.activeLang !== lang) return;
      if (!node.isConnected) return;
      if (node.nodeValue !== sourceText) return;
      this.applyTextNode(node, sourceText, translated, token);
    });
  }

  private applyTextNode(node: Text, original: string, translatedCore: string, token: number): void {
    if (token !== this.sessionToken || !node.isConnected) return;
    const finalValue = preserveWhitespace(original, translatedCore);
    if (finalValue === original) {
      textRecords.set(node, { original, lastApplied: original });
      trackedTextNodes.add(node);
      return;
    }

    this.isApplying = true;
    try {
      node.nodeValue = finalValue;
      textRecords.set(node, { original, lastApplied: finalValue });
      trackedTextNodes.add(node);
      pruneDisconnectedNodes();
    } finally {
      this.observer?.takeRecords();
      this.isApplying = false;
    }
  }

  private processElementAttributes(el: Element, token: number): void {
    if (token !== this.sessionToken || this.activeLang === 'fr') return;
    if (!el.isConnected || isAttrHostExcluded(el)) return;

    const lang = this.activeLang;
    const bilingual = this.activeBilingual;

    for (const attr of TRANSLATABLE_ATTRS) {
      const value = el.getAttribute(attr);
      if (!value || !value.trim()) continue;

      const map = attrRecords.get(el);
      const existing = map?.[attr];
      if (existing && value === existing.lastApplied) {
        continue;
      }

      if (!shouldTranslateText(value, lang)) continue;

      const cached = getCachedTranslation(value, lang, bilingual);
      if (cached !== undefined) {
        this.applyAttribute(el, attr, value, cached, token);
        continue;
      }

      void requestTextTranslation(value, lang, bilingual).then((translated) => {
        if (token !== this.sessionToken || this.activeLang !== lang) return;
        if (!el.isConnected) return;
        if (el.getAttribute(attr) !== value) return;
        this.applyAttribute(el, attr, value, translated, token);
      });
    }
  }

  private applyAttribute(
    el: Element,
    attr: TranslatableAttr,
    original: string,
    translatedCore: string,
    token: number
  ): void {
    if (token !== this.sessionToken || !el.isConnected) return;
    const finalValue = preserveWhitespace(original, translatedCore);
    if (finalValue === original) return;

    this.isApplying = true;
    try {
      el.setAttribute(attr, finalValue);
      const map = attrRecords.get(el) ?? {};
      map[attr] = { original, lastApplied: finalValue };
      attrRecords.set(el, map);
      trackedAttrElements.add(el);
      pruneDisconnectedNodes();
    } finally {
      this.observer?.takeRecords();
      this.isApplying = false;
    }
  }
}
