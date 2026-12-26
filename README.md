# mental-models

A web app to learn 500 mental models for building products. You can browse by theme, author, source, or question. It has a D3 graph, a learning mode, and a log. The data is a SKOS concept scheme in RDF. Your notes stay in your browser.

Page (after GitHub Pages is on): https://shiva.github.io/mental-models/

## What is in the graph

- 500 mental models, 16 themes, 7 groups, 510 relations between models.
- 576 authors: 483 people, 26 organizations, and 67 fields. Each one is a node with its models and its works.
- 341 works (books, papers, essays). Each one is a node with its authors, its year, and its models.
- 1,000 questions, two for each model.
- Each model has a definition, a longer description, a use in product work, two questions, an origin, a citation, a theme, and related models.
- A link to one model: add its id to the address, for example `#goodharts-law`.

## The app

| Tab | What it does |
|---|---|
| today | The focus model for the week with its four steps, the reviews that are due, a tour of five models, and progress. |
| browse | Four ways in: themes, authors, sources, and questions. Each has a search. The questions view copies the questions of a theme as a list. |
| graph | The D3 graph of models, authors (diamonds), and sources (squares). Tap a node, then open it. Two buttons show or hide authors and sources. |
| review | Spaced review. The prompt is the definition. You rate again, good, or easy, and the interval grows. |
| log | All your recorded uses and cases, and the backup controls. |

A model page has the definition, the description, a use in product work, the source, lookup links, related models, and your work: your explanation, a trigger, your uses, your case, and one limit.

## Your data

- The app keeps your notes and progress in IndexedDB in the browser. If IndexedDB is not available, it uses localStorage.
- Nothing goes to a server. There is no sync between devices.
- The log tab exports and imports a JSON backup file.
- On an iPhone, add the app to the Home Screen and open it from the icon. Safari can remove the data of a site that you do not use for seven days. A Home Screen app keeps its own count of days.

## Files

| File | Purpose |
|---|---|
| `index.html` | The app. One file. D3 7.9.0 from cdnjs. |
| `manifest.webmanifest`, `icon-*.png` | The Home Screen setup. |
| `sw.js` | Offline support. Network first, cache as the fallback. |
| `data/mental-models.ttl` | The canonical store. RDF Turtle. Edit this file. |
| `data/vocab.ttl` | A small OWL vocabulary that extends SKOS. |
| `data/mental-models.jsonld` | JSON-LD made from the Turtle file. The page loads this file. |
| `tools/build.mjs` | Makes the JSON-LD file from the Turtle file and checks the data. |

## Data model

SKOS is the base, because the data is a set of named concepts with definitions, a hierarchy, and relations. That is what SKOS is for. SKOS is itself defined in OWL, and `vocab.ttl` adds three OWL classes and two annotation properties.

| Item | RDF |
|---|---|
| The graph | `mm:scheme`, a `skos:ConceptScheme` |
| Group | `skos:Concept`, `mmv:Group`, top concept of the scheme |
| Theme | `skos:Concept`, `mmv:Theme`, `skos:broader` a group |
| Model | `skos:Concept`, `mmv:MentalModel`, `skos:broader` a theme |
| Name | `skos:prefLabel` |
| Definition | `skos:definition` |
| Description | `dcterms:description` |
| Use in product work | `mmv:productUse` |
| Origin | `mmv:origin` |
| Citation | `dcterms:bibliographicCitation` |
| Relation between models | `skos:related` (symmetric, stored in one direction) |
| Question | `mmv:question` |
| Person, organization | `schema:Person`, `schema:Organization`, with `schema:name` |
| Field or practice | `mmv:Field`, with `schema:name` |
| Model to author | `mmv:attributedTo` |
| Work | `schema:CreativeWork`, with `schema:name`, `schema:author`, `schema:datePublished`, `mmv:publishedIn` |
| Model to work | `dcterms:source` |

Prefixes:

- `mm:` is `https://shiva.github.io/mental-models/data/mental-models.ttl#`
- `mmv:` is `https://shiva.github.io/mental-models/data/vocab.ttl#`

## Change the data

1. Edit `data/mental-models.ttl`.
2. Run `npm install`, then `npm run build`.
3. Commit the Turtle file and the JSON-LD file.

## Run the page on your computer

The page reads the data with `fetch`, so it needs a web server:

```
python3 -m http.server 8000
```

Then open http://localhost:8000/.

## Turn on GitHub Pages

Settings, Pages, Source "Deploy from a branch", branch `main`, folder `/ (root)`.

## Limits

- The models, origins, and citations were compiled from recall. They are not checked against the sources.
- The author and work nodes were made by a script from the origin and citation text. Full names for authors that the text gave by surname are from recall. Some can be wrong, and two people with one name can be merged.
- A work is a node only if its citation has a title in quotation marks. 88 models have no work node.
- The questions are not tagged by document type.
- The review prompt is the definition of the model.
- The app is not tested on a real iPhone.
- The lookup links on the page are search links (Wikipedia, web, Scholar). They are not direct links to the sources.
- The relations are a selection. Each model names one or two related models.
