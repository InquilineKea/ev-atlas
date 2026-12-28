# EV atlas

Interactive explorer for extracellular vesicles and the particles that co-purify with them: 68 vesicle types, 45 uptake routes, 20 cell secretomes and 164 cited sources.

## What it covers

A search box in the header (press `/`) searches vesicles, markers, cargo, machinery, claims, uptake routes and sources at once.

- **Vesicle atlas**: every particle with a 3-D cutaway showing surface markers and packaged cargo, size, membrane, biogenesis machinery, lipids, source cells and uptake routes. Any second vesicle can be drawn beside it at the same scale. Filter by family, life stage, cargo type, or flags (toxic cargo, immune signalling, cleared by phagocytes, dietary, therapeutic/commercial).
- **Compare cargo & markers**: a heatmap of every particle against every marker and cargo class (sortable by any column, family or size), and a side-by-side table for up to four particles that marks which classes they share.
- **Size & biogenesis**: where each class buds from, and every particle on one log-scale ruler (supermeres at 15 nm to blebbisomes at 20 µm), plus a zoomable linear to-scale lineup next to familiar objects. The whole atlas is also regrouped by size band (under 50 nm, 50–100, 100–200, 200 nm–1 µm, over 1 µm), with what each sizing method can detect, how size-based separation biases results, and the ISEV position papers (MISEV2014/2018/2023 and task-force papers) the atlas follows.
- **Uptake & fusion**: EV surface ligand → recipient-cell protein → route → outcome, plus the fate of an EV after it meets a cell and an animated 3-D view of each route (engulfment, fusion, surface signalling or blocked uptake).
- **Young, aged & milk**: embryonic, young, adult, aged and senescent sources; soluble secretome versus EV-packaged cargo; milk and dietary EVs; an evidence ladder for "young EV" rejuvenation claims and injected products.
- **Toxic cargo & immune uptake**: tau, amyloid-β, α-synuclein, prions, mtDNA, oncogenic and viral cargo, and the eat-me / don't-eat-me signals that decide macrophage clearance.
- **Evidence & sources**: searchable bibliography with DOI links and back-links to the vesicles that cite each paper. Every claim in the atlas can be filtered by evidence label and text.

## Reading the evidence labels

Every claim carries a status: Established, Reported, Animal, Human trial, Approximate, Contested, Hypothesis, Unproven or Regulatory. Names follow MISEV2023: "exosome" and "ectosome" describe biogenesis, which most preparations do not prove, so size ranges overlap.

The 3-D view draws the ~5 nm bilayer, lipid headgroups and every molecule at real size relative to the vesicle's typical diameter, with a live scale bar. Vesicles too large for a 5 nm protein to be visible state the enlargement factor. Molecule dimensions are textbook approximations (`src/data/glyphs.js`), shapes are simplified surfaces rather than solved structures, and copy numbers are illustrative.

Educational only, not medical advice. No exosome product is FDA-approved.

## Run

```sh
npm install
npm run dev     # http://localhost:5177
npm test
npm run build
npm start       # serves dist on http://localhost:4177
```

Data lives in `src/data/`. `scripts/resolve_sources.py` rebuilds `sources.json` from `scripts/sources.txt` using Crossref.
