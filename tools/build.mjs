// Reads the canonical Turtle store and writes the JSON-LD file that the page loads.
// Usage: npm install && npm run build
import fs from 'node:fs';
import { Parser } from 'n3';

const root = new URL('../data/', import.meta.url);
const ttl = fs.readFileSync(new URL('mental-models.ttl', root), 'utf8');
const quads = new Parser().parse(ttl);

const NS = {
  mm: 'https://shiva.github.io/mental-models/data/mental-models.ttl#',
  mmv: 'https://shiva.github.io/mental-models/data/vocab.ttl#',
  skos: 'http://www.w3.org/2004/02/skos/core#',
  dcterms: 'http://purl.org/dc/terms/',
  schema: 'https://schema.org/',
  xsd: 'http://www.w3.org/2001/XMLSchema#',
};
const RDF_TYPE = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type';
const en = (id) => ({ '@id': id, '@language': 'en' });
const context = {
  ...NS,
  id: '@id',
  type: '@type',
  label: en('skos:prefLabel'),
  short: en('skos:altLabel'),
  definition: en('skos:definition'),
  description: en('dcterms:description'),
  productUse: en('mmv:productUse'),
  origin: en('mmv:origin'),
  citation: en('dcterms:bibliographicCitation'),
  title: en('dcterms:title'),
  editorialNote: en('skos:editorialNote'),
  created: { '@id': 'dcterms:created', '@type': 'xsd:date' },
  broader: { '@id': 'skos:broader', '@type': '@id' },
  related: { '@id': 'skos:related', '@type': '@id', '@container': '@set' },
  inScheme: { '@id': 'skos:inScheme', '@type': '@id' },
  topConceptOf: { '@id': 'skos:topConceptOf', '@type': '@id' },
  hasTopConcept: { '@id': 'skos:hasTopConcept', '@type': '@id', '@container': '@set' },
  name: en('schema:name'),
  author: { '@id': 'schema:author', '@type': '@id', '@container': '@set' },
  published: { '@id': 'schema:datePublished', '@type': 'xsd:gYear' },
  publishedIn: en('mmv:publishedIn'),
  attributedTo: { '@id': 'mmv:attributedTo', '@type': '@id', '@container': '@set' },
  source: { '@id': 'dcterms:source', '@type': '@id', '@container': '@set' },
  question: { '@id': 'mmv:question', '@language': 'en', '@container': '@set' },
};
const term = {};
for (const [k, v] of Object.entries(context)) {
  if (typeof v === 'object') term[expand(v['@id'])] = { key: k, set: v['@container'] === '@set' };
}
function expand(c) { const i = c.indexOf(':'); return NS[c.slice(0, i)] + c.slice(i + 1); }
function compact(iri) {
  for (const [p, ns] of Object.entries(NS)) if (iri.startsWith(ns)) return p + ':' + iri.slice(ns.length);
  return iri;
}

const nodes = new Map();
for (const q of quads) {
  const s = compact(q.subject.value);
  if (!nodes.has(s)) nodes.set(s, { id: s });
  const n = nodes.get(s);
  if (q.predicate.value === RDF_TYPE) { (n.type ??= []).push(compact(q.object.value)); continue; }
  const t = term[q.predicate.value];
  if (!t) throw new Error('No JSON-LD term for ' + q.predicate.value);
  const v = q.object.termType === 'NamedNode' ? compact(q.object.value) : q.object.value;
  if (t.set) (n[t.key] ??= []).push(v); else n[t.key] = v;
}

// Checks
const all = [...nodes.values()];
const models = all.filter((n) => n.type?.includes('mmv:MentalModel'));
const themes = new Set(all.filter((n) => n.type?.includes('mmv:Theme')).map((n) => n.id));
for (const m of models) {
  for (const k of ['label', 'definition', 'description', 'productUse', 'origin', 'citation', 'broader'])
    if (!m[k]) throw new Error(m.id + ' has no ' + k);
  if (!themes.has(m.broader)) throw new Error(m.id + ' has an unknown theme ' + m.broader);
  for (const r of m.related ?? []) if (!nodes.has(r)) throw new Error(m.id + ' relates to unknown ' + r);
  if (!m.attributedTo?.length) throw new Error(m.id + ' is attributed to nobody');
  if (!m.question?.length) throw new Error(m.id + ' has no question');
  for (const r of [...m.attributedTo, ...(m.source ?? [])]) if (!nodes.get(r)?.name) throw new Error(m.id + ' links to unknown ' + r);
}
const works = all.filter((n) => n.type?.includes('schema:CreativeWork'));
for (const w of works) for (const a of w.author ?? []) if (!nodes.get(a)?.name) throw new Error(w.id + ' has an unknown author ' + a);
const agents = all.filter((n) => n.type?.some((t) => ['schema:Person', 'schema:Organization', 'mmv:Field'].includes(t)));

const doc = { '@context': context, '@graph': all };
const out = '{\n"@context": ' + JSON.stringify(context) + ',\n"@graph": [\n' + all.map((n) => JSON.stringify(n)).join(',\n') + '\n]\n}\n';
JSON.parse(out);
fs.writeFileSync(new URL('mental-models.jsonld', root), out);
console.log(`${models.length} models, ${themes.size} themes, ${agents.length} authors, ${works.length} works, ${quads.length} triples -> data/mental-models.jsonld`);
