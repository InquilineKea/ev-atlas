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

## Life cycle laboratory

Open [Life cycle lab](https://inquilinekea.github.io/ev-atlas/?tab=lifecycle&ev=exosome) for an interactive donor-to-recipient cell cross-section: endosomal exosome, outward ectosome, LC3-dependent cargo loading, and Rab11a-associated EV routes. Each route has a step-by-step animation, molecular machinery, a link to the atlas record and source-qualified caveats. No route is inferred simply from a particle's diameter.

The geometry calculator converts the selected record's reported diameter range to spherical area, outer volume and lumen volume assuming a 5 nm single bilayer. For nonvesicular, monolayer, and double-membrane records the single-lumen calculation is withheld. The uniform-concentration example uses Avogadro's constant and a Poisson occupancy assumption; it is not experimentally measured cargo stoichiometry.

The fate calculator is a mass-conserving educational conditional-probability tree with user-supplied binding, entry, exposure and recycling assumptions (not estimated probabilities). Cytosolic exposure is explicitly distinct from biological activity. The new model is covered by unit tests, including boundary cases and conservation checks. The 3D viewer now supports X-ray membranes, lighting and resolution controls, PNG export and a no-WebGL 2D cross-section.

### Endosome and ESCRT lab

Open `?tab=endosome` for an interactive endosomal traffic map, 11 sequential teaching stages, canonical ESCRT-0/I/II/III/VPS4, alternative ALIX and ceramide recruitment diagrams, and a searchable protein index. Early-endosome recycling, Rab conversion, lysosomal and exosome routes are separate. The cargo perturbation sandbox tracks 100 arbitrary cargo units via competing hazards; all rates and time units are illustrative and are not calibrated measurements or predictions of protein knockouts. Export the full simulated trace as JSON. Primary sources are linked directly within the visualization.

### Comparative EV biology and evolution
Open `?tab=relationships` to compare 17 conceptual archetypes and 19 curated links, with evidence labels that distinguish documented biogenesis, shared homologous ESCRT machinery, physical analogies, contrasts and speculative origins. All 68 original entries are searchable with conservative anchors; source/cargo/product-defined records are not forced into a particular biogenesis category. Side-by-side membrane schematics and log-diameter ranges explain why size does not determine origin. The 2025 blebbisome findings are separated from conclusions about lineage or reproductive autonomy. The map is a teaching network, not a phylogenetic reconstruction.

### Record-to-pathway navigation
Each of the 68 atlas records now has a pathway passport directly above its molecular viewer. The specific pathway view (`?tab=pathway&ev=blebbisome&step=3`) maps 25 teaching routes to record-level evidence and explicit stage-validation experiments. All records retain an origin-linked, partial, context-dependent, or unresolved assignment. Cross-links carry the chosen EV, exact endosome stage/alternative route, life-cycle stage, recipient uptake route, or comparison pair; the endosome panel provides reverse stage-to-record links. Unsupported life-cycle records are held instead of defaulting silently to exosome biogenesis. All diagrams are explanatory, not measured trajectories.

### Molecular traffic control and source-data experiments
The molecular traffic view (`?tab=machinery&module=chmp`) indexes 22 curated protein modules, 95 searchable actor symbols and 40 explicitly typed links to record-specific pathway steps. Association classes distinguish specific experimental interventions, reconstituted complexes, contextual roles and the reported negative CHMP knockdown result in blebbisomes. The comparison matrix is a literature index, not a quantitative gene-necessity matrix or causal inference.

The primary experimental data tab (`?tab=experiments&panel=knockdown`) provides seven interactive analyses of the public 2025 blebbisome source workbook (Jeppesen, Sanchez et al., DOI 10.1038/s41556-025-01621-0), adapted under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Source workbook: [PMC OA data](https://pmc-oa-opendata.s3.amazonaws.com/PMC11906356.1/41556_2025_1621_MOESM18_ESM.xlsx). SHA-256 578e33828aa4b82f91330205383ec877296a57900213fa84cf9307db4434175b. Selected rows retain workbook source-row and experiment labels; path strings and embedded analysis code are excluded. Generate the compact JSON with `python3 scripts/extract_blebbisome_source.py /path/to/41556_2025_1621_MOESM18_ESM.xlsx`. Tests validate raw counts, missingness, units, and experiment grouping. The changed visualization and descriptive recomputations are new; the data are original authors' measurements. Numerical data are distinct from the schematic cargo sandbox or remaining biological hypotheses.

### Quantitative EV proteome
The [proteome explorer](https://inquilinekea.github.io/ev-atlas/?tab=proteome) uses actual Supplementary Table 1 of the 2025 blebbisome paper: 2,950 source protein accessions by 12 preparations (three each: MDA-MB-231 parent cells, purified blebbisomes, large EV fraction, small EV fraction), 35,400 raw nonnegative integer spectral counts. Public original: https://pmc-oa-opendata.s3.amazonaws.com/PMC11906356.1/41556_2025_1621_MOESM3_ESM.xlsx, SHA-256 324d4d485c38220e92339137f88799eef7dfde77154de145549e594725513f6d; Jeppesen, Sanchez et al., DOI 10.1038/s41556-025-01621-0, CC BY 4.0. Exact HGNC accession mappings use the official complete TSV snapshot fetched 2026-12-28, SHA-256 fc4222387a3a348f28f535ceb61155ac4924812ce980af51b7a36c9db09a2165; 2,923 unique mappings, five multi-mappings, 22 unmatched. Reproduce with `python3 scripts/extract_blebbisome_proteomics.py /path/to/MOESM3_ESM.xlsx /path/to/hgnc_complete_set.txt` (NumPy). Counts per 10,000 spectra are computed against all entries in each sample. PCA is a descriptive recomputation centered across samples per protein (no feature scaling), linear and log1p variants. Protein panels are explicit curated symbol rules, not causal or inferential gene-set enrichment. The large/small fractions must not be conflated with pure ectosomes/exosomes. Zeros mean undetected, not proven absent. Interactive contrasts use a declared adjustable pseudocount and replicate-range check, not p-values. All selected protein profiles preserve raw counts and source row.

### MISEV2023 classification laboratory

Open [?tab=classification](https://inquilinekea.github.io/ev-atlas/?tab=classification). This separates four independent descriptors: candidate biogenesis, physical properties (size, documented membrane and density/composition), molecular pathway evidence, and confidence in subcellular origin. The atlas sidebar is a literature catalog, not an exclusive taxonomy. Exosome means released endosomal EV when origin is demonstrated; an ILV is intracellular until release, and small ectosomes overlap exosomes in size. Exo-S/Exo-L are retained as historical AF4 fraction labels, with unresolved origin and no forced MVB route. Unknown source/cargo/product-defined records remain unresolved instead of inferring origin from size or markers. Record badges and exported JSON include the curated independent axes. The size cursor uses illustrative overlapping intervals, not measured distributions or universal boundaries. An operational cut-off can be changed.

A synchronized membrane-patch diagram compares native and aligned cytosolic orientations across four stages, including MVB fusion versus degradation. It is a topology teaching schematic, not a membrane simulation. The interactive naming rule requires release, bilayer and demonstrated subcellular origin before assigning an origin-specific name. The searchable all-record matrix links curated route-level machinery to evidence without treating associations as individual dependencies. SNARE fusion and tetraspanin tracking modules extend the underlying traffic map. Data and guidance: [MISEV2023 §2/Table 2](https://doi.org/10.1002/jev2.12404), [Mathieu et al. live-cell tracking](https://doi.org/10.1038/s41467-021-24384-2), [SNARE fusion study](https://doi.org/10.1002/jev2.12356), [Olmos et al. nuclear-envelope reformation](https://doi.org/10.1038/nature14503). The primary MISEV guidance does not establish strict universal size thresholds or subtype-specific molecular markers.

### Independent origin-marker calibration

The [Origin-marker experiments](https://inquilinekea.github.io/ev-atlas/?tab=markers) laboratory adds Mathieu et al. (2021), *Specificities of exosome versus small ectosome secretion revealed by live intracellular tracking of CD63 and CD9* ([DOI](https://doi.org/10.1038/s41467-021-24384-2), CC BY 4.0). MOESM4, MOESM5 and MOESM6 were recovered from the official NCBI PMC Open Access bucket and hash-verified; see the app for exact URLs and hashes. Reproducible stdlib extraction: scripts/extract_mathieu_marker_evidence.py.

The lab preserves 730 source time-specific protein comparisons (454 unique accessions; 333 at 3 h, 397 at 24 h), 1,653 GFP-versus-nontransfected control rows, 62 live tracking timepoints, six native IP/flow-through percentage profiles, source construct responses, viability, particle ratios and marker perturbation replicates. The ±1000 log-ratio codes in the original workbook represent exclusive detection and are separated from finite fold changes and p-values. The original author-highlight flags are preserved rather than silently recomputing them; five printed-rule discrepancies are explicitly retained. The 200K particle-ratio workbook has six nonblank source values although the figure caption describes five; the app flags this difference. Raw fold changes and an explicit paired pellet/lysate transform are separate modes. No missing values are imputed.

The old 2025 MDA-MB-231 experiment remains an independent study. Exact UniProt accessions link 269 shared protein identifiers without pooling quantification units, conditions, or making origin probabilities. Source data are not universal markers or a diagnostic classification.

### Inter-organoid EV communication and companion secretome explorer

Open [Inter-organoid EV communication](https://inquilinekea.github.io/ev-atlas/?tab=organoids) and the [organoid secretome](https://inquilinekea.github.io/ev-atlas/?tab=secretome). Six curated primary-study contexts distinguish two paired-organoid studies (gut–liver hepatic differentiation and PSEN1-mutant-to-WT cortical organoid transfer), intestinal-organoid-to-immune-cell signaling, developmental kidney communication, MSC sEVs delivered to a kidney/liver chip, and brain-organoid matrix-associated versus supernatant fractions. Search and filter by context; inspect donor, recipient, experimental setup, candidate carrier, cargo, effect, alternative explanations and source. Links to the existing EV records are conceptual, not assignments of a measured EV subtype.

The companion secretome separates released EVs, soluble molecules, matrix-associated EVs/material and nonvesicular co-isolates, alongside the 20 existing cell-source records. The schematic is not a quantitative transport model or a measured organoid signal network. Size/marker detection, particle entry, intact cargo delivery, phenotypic activity and causal EV contribution remain separate evidence questions. Primary references and an experimental evidence checklist are embedded; source records and the organoid communication dataset are included in the existing JSON export. Turner et al.'s proteomics dataset is linked, not imported or reanalyzed.

### Organoid communication evidence matrix

Ten literature contexts are compared along six independent evidence claims (no pooled confidence score). TSPAN6-null intestinal co-culture, retinal precursor exposure, mature-to-early spinal organoid EV fraction transfer and glioblastoma–cortex integrated versus noncontact controls expand the original six. Includes measured ELISA means/SEM and nondetection bound, reported NTA modal diameters and condition-specific GFP transfer negatives. Study deep links use `?tab=organoids&study=tspan6-intestine`. The static guide is rebuilt with `node scripts/build_organoid_guide.mjs`; individual EV route links are conceptual, not assignments.

### Mechanism and causal experiment lab

[Open the mechanistic experiment workbench](https://inquilinekea.github.io/ev-atlas/library/mechanism-lab.html). Twelve primary-study examples separate membrane origin, cargo topology, recipient accessibility and EV-specific causal effects. An explicitly prospective claim-specific planner distinguishes unassessed, planned, consistent, conflicting and inconclusive checks. A hypothetical two-route mixing model demonstrates that three different perturbation mechanisms can yield the same 30% bulk decrease. It is not fitted to a study or estimated EV fractions. No paper quality score or automatic mechanistic conclusion is generated.
