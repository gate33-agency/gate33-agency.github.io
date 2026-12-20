// Search engines and AI tools: shared structured-data helpers (schema.org JSON-LD).
// One Organization node (ORG_ID) is defined on the home pages; every other page points to it by @id.
export const SITE = 'https://gate33.net';
export const ORG_ID = `${SITE}/#organization`;
export const WEBSITE_ID = `${SITE}/#website`;
export const org = { '@id': ORG_ID };
// JSON for <script type="application/ld+json">: escaped so page text can never close the tag.
export const ld = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');
// Plain text: drops the non-breaking spaces and soft hyphens used for line breaking.
export const plain = (s: string) => s.replace(/[\u00A0\u2009]/g, ' ').replace(/\u00AD|[\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim();
