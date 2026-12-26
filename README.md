# mental-models

A graph of 500 mental models for building products. The page draws the graph with D3. The data is a SKOS concept scheme in RDF.

Page (after GitHub Pages is on): https://shiva.github.io/mental-models/

## What is in the graph

- 500 mental models, 16 themes, 7 groups, 510 relations between models.
- Each model has a definition, a longer description, a use in product work, an origin, a citation, a theme, and related models.
- A link to one model: add its id to the address, for example `#goodharts-law`.

## Files

| File | Purpose |
|---|---|
| `index.html` | The page. One file. D3 7.9.0 from cdnjs. |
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
- The lookup links on the page are search links (Wikipedia, web, Scholar). They are not direct links to the sources.
- The relations are a selection. Each model names one or two related models.
