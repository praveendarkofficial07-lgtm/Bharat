(function (root) {
  'use strict';

  const FIELD_BY_INTENT = {
    benefits: 'benefits',
    eligibility: 'eligibility',
    documents: 'documents',
    application: 'application'
  };

  function conciseText(value, maxLength = 180) {
    const text = String(value || '').replace(/\s+/g, ' ').trim();
    const firstSentence = text.split(/(?<=[.!?।])\s+/u)[0] || text;
    return firstSentence.length > maxLength
      ? `${firstSentence.slice(0, maxLength - 1).trimEnd()}…`
      : firstSentence;
  }

  class DialogEngine {
    constructor(options = {}) {
      this.endpoint = options.endpoint || '/api/search';
      this.languageCode = 'en';
      this.turn = 0;
    }

    setLanguage(code) {
      if (!root.I18N || !root.I18N[code]) throw new RangeError(`Unsupported dialog language: ${code}`);
      this.languageCode = code;
      return this.languageCode;
    }

    async processTurn(query) {
      const currentTurn = ++this.turn;
      const input = String(query || '').trim();
      if (!input) throw new Error('Cannot process an empty turn');

      const localIntent = root.ClientNLP.detectIntent(input);
      if (localIntent === 'conversation') {
        const replyKey = root.ClientNLP.getConversationType(input) || 'conversation';
        return { turn: currentTurn, intent: 'conversation', answer: root.getLocalized(this.languageCode, replyKey), results: [] };
      }
      if (localIntent === 'guidance') {
        return { turn: currentTurn, intent: 'guidance', answer: root.getLocalized(this.languageCode, 'guidance'), results: [] };
      }

      const url = new URL(this.endpoint, root.location ? root.location.origin : 'http://localhost');
      url.searchParams.set('q', input);
      url.searchParams.set('limit', '6');
      url.searchParams.set('lang', this.languageCode);
      const response = await fetch(url);
      if (!response.ok) {
        const detail = await response.text();
        throw new Error(`Search request failed (${response.status}): ${detail}`);
      }
      const search = await response.json();
      const intent = search.intent || localIntent;
      const results = Array.isArray(search.results) ? search.results : [];
      const confidence = Number.isFinite(Number(search.confidence))
        ? Number(search.confidence)
        : results.length ? 1 : 0;
      const genericOverview = search.genericOverview === true;
      const lowConfidence = !genericOverview && (search.lowConfidence === true || !results.length || confidence < 0.5);
      const needsClarification = search.needsClarification === true || search.broad === true;
      const strongResults = lowConfidence ? [] : needsClarification ? results.slice(0, 3) : results;
      let answer;
      if (lowConfidence) {
        answer = [
          root.getLocalized(this.languageCode, 'noResults'),
          root.getLocalized(this.languageCode, 'searchHelp'),
          root.getLocalized(this.languageCode, 'clarifyScope')
        ].join(' ');
      } else if (needsClarification) {
        if (!strongResults.length) {
          answer = `${root.getLocalized(this.languageCode, 'guidance')} ${root.getLocalized(this.languageCode, 'clarifyScope')}`;
        } else {
          const label = root.getLocalized(this.languageCode, FIELD_BY_INTENT[intent] || 'schemes');
          const topResult = strongResults[0];
          const summary = topResult.summary?.text || conciseText(topResult[FIELD_BY_INTENT[intent] || 'details'] || topResult.details || topResult.benefits);
          const lead = FIELD_BY_INTENT[intent]
            ? `${label}: ${summary || topResult.scheme_name}`
            : `${label}: ${topResult.scheme_name}${summary ? ` — ${summary}` : ''}`;
          answer = `${lead} ${root.getLocalized(this.languageCode, 'clarifyScope')}`;
        }
      } else {
        const label = root.getLocalized(this.languageCode, FIELD_BY_INTENT[intent] || 'schemes');
        const topResult = strongResults[0];
        const summary = topResult?.summary?.text;
        if (summary) answer = `${label}: ${summary}`;
        else if (FIELD_BY_INTENT[intent] && topResult?.[FIELD_BY_INTENT[intent]]) {
          answer = `${label}: ${topResult[FIELD_BY_INTENT[intent]]}`;
        } else answer = `${label}: ${strongResults.length}`;
      }
      return {
        turn: currentTurn,
        intent,
        answer,
        results: strongResults,
        regions: search.regions || [],
        level: search.level || '',
        confidence,
        lowConfidence,
        broad: needsClarification,
        needsClarification
      };
    }
  }

  root.DialogEngine = DialogEngine;
  if (typeof module !== 'undefined' && module.exports) module.exports = { DialogEngine };
})(typeof globalThis !== 'undefined' ? globalThis : this);
