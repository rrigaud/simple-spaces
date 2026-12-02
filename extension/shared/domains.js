/**
 * Domain extraction and matching helpers for "Always open in space" rules.
 */
window.VSSDomains = (() => {
  const MULTI_PART_SUFFIXES = new Set([
    "co.uk", "org.uk", "ac.uk", "gov.uk", "me.uk",
    "gouv.fr", "asso.fr", "com.fr", "tm.fr",
    "com.au", "net.au", "org.au", "edu.au",
    "co.jp", "ne.jp", "or.jp", "ac.jp", "go.jp",
    "com.br", "org.br", "net.br", "gov.br",
    "co.in", "org.in", "net.in", "gov.in",
    "com.cn", "net.cn", "org.cn", "com.tw", "org.tw",
    "com.mx", "com.ar", "com.es", "com.tr", "com.pt",
    "co.nz", "co.za", "co.kr", "gc.ca", "qc.ca"
  ]);

  function extractDomain(input) {
    const raw = String(input || "").trim();
    if (!raw) return null;

    let candidate = raw;
    if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(candidate)) {
      candidate = `https://${candidate}`;
    }

    let parsed;
    try {
      parsed = new URL(candidate);
    } catch (_) {
      return null;
    }

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }

    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    if (!host || (!host.includes(".") && host !== "localhost")) {
      return null;
    }
    return host;
  }

  function getMinRegistrableParts(parts) {
    if (parts.length >= 3) {
      const twoPartSuffix = parts.slice(-2).join(".");
      if (MULTI_PART_SUFFIXES.has(twoPartSuffix)) {
        return 3;
      }
    }
    return 2;
  }

  function extractMainDomain(input) {
    const host = extractDomain(input);
    if (!host) return null;
    if (host === "localhost" || /^\d+\.\d+\.\d+\.\d+$/.test(host)) {
      return host;
    }

    const parts = host.split(".");
    const minParts = getMinRegistrableParts(parts);
    if (parts.length <= minParts) {
      return host;
    }
    return parts.slice(-minParts).join(".");
  }

  function findMatchingRule(url, domainRules) {
    if (!domainRules || typeof domainRules !== "object") return null;
    const host = extractDomain(url);
    if (!host) return null;

    if (Object.prototype.hasOwnProperty.call(domainRules, host)) {
      return { domain: host, spaceId: domainRules[host] };
    }

    const parts = host.split(".");
    const minParts = getMinRegistrableParts(parts);
    for (let i = 1; i <= parts.length - minParts; i += 1) {
      const candidate = parts.slice(i).join(".");
      if (Object.prototype.hasOwnProperty.call(domainRules, candidate)) {
        return { domain: candidate, spaceId: domainRules[candidate] };
      }
    }
    return null;
  }

  function getDomainsForSpace(domainRules, spaceId) {
    if (!domainRules || typeof domainRules !== "object") return [];
    return Object.entries(domainRules)
      .filter(([, targetSpaceId]) => targetSpaceId === spaceId)
      .map(([domain]) => domain)
      .sort((a, b) => a.localeCompare(b));
  }

  return {
    extractDomain,
    extractMainDomain,
    findMatchingRule,
    getDomainsForSpace
  };
})();
