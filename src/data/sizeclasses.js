// Size-first view of the atlas, and the ISEV guidance that frames it.
// Bands are operational bins on the typical (geometric-mean) diameter, not biological classes.

export const sizeBands = [
  { id: "nvep", name: "Under 50 nm", lo: 0, hi: 50, term: "Smallest particles (EVs and NVEPs)", note: "Exomeres, supermeres and lipoproteins have no enclosing bilayer; they co-isolate with small EVs and overlap them in size.", src: ["misev2023", "zhang2018"] },
  { id: "sev-a", name: "50–100 nm", lo: 50, hi: 100, term: "Small EVs (sEV), lower half", note: "A common nanoscale window shared by several particle classes. Below the detection limit of most light-scatter instruments, so counts here are usually underestimates.", src: ["misev2018", "vanderpol2014"] },
  { id: "sev-b", name: "100–200 nm", lo: 100, hi: 200, term: "Small EVs (sEV), upper half", note: "Where exosomes, small ectosomes and enveloped viruses overlap. Size alone cannot tell them apart.", src: ["misev2018", "misev2023"] },
  { id: "lev", name: "200 nm – 1 µm", lo: 200, hi: 1000, term: "Medium/large EVs (m/lEV)", note: "Often enriched in lower-g-force fractions; particles may arise via several routes. Diameter cannot establish plasma-membrane origin.", src: ["misev2018", "kowal2016"] },
  { id: "vlev", name: "Over 1 µm", lo: 1000, hi: Infinity, term: "Very large EVs", note: "Apoptotic bodies, large oncosomes, exophers, migrasomes, blebbisomes. Resolved by light microscopy; can carry whole organelles.", src: ["misev2023"] },
];

export const typical = (v) => Math.sqrt(v.size.lo * v.size.hi);
export const bandOf = (v) => sizeBands.find((b) => typical(v) >= b.lo && typical(v) < b.hi);

// What each sizing method can see. Ranges are rounded and instrument-dependent.
export const methods = [
  { name: "Transmission EM (negative stain)", lo: 15, hi: 1000, sees: "Single particles", note: "Sees the smallest vesicles, but only after they stick to a surface and dry, which distorts them (the 'cup shape' is an artefact).", status: "Reported", src: ["vanderpol2014"] },
  { name: "Cryo-EM", lo: 15, hi: 1000, sees: "Single particles", note: "Vitrified, so the bilayer is seen directly and vesicles are told apart from non-membranous particles. Low throughput.", status: "Approximate", src: ["misev2023"] },
  { name: "Atomic force microscopy", lo: 15, hi: 1000, sees: "Single particles", note: "Height and stiffness of surface-bound particles; adsorption flattens them.", status: "Approximate", src: ["misev2023"] },
  { name: "Asymmetric-flow field-flow fractionation (AF4)", lo: 15, hi: 500, sees: "Separation by size", note: "The method that resolved exomeres from Exo-S and Exo-L small EVs.", status: "Reported", src: ["zhang2018"] },
  { name: "Single-particle interferometric imaging (SP-IRIS)", lo: 50, hi: 200, sees: "Single captured particles", note: "Sizes particles captured on antibody spots, so it reports only marker-positive ones.", status: "Approximate", src: ["misev2023"] },
  { name: "Nanoparticle tracking analysis (NTA)", lo: 70, hi: 1000, sees: "Single particles in suspension", note: "Smallest detectable vesicle measured at 70–90 nm. Counts any scattering particle, including lipoproteins and protein aggregates.", status: "Reported", src: ["vanderpol2014", "misev2023"] },
  { name: "Resistive pulse sensing (RPS / TRPS)", lo: 70, hi: 2000, sees: "Single particles in suspension", note: "Smallest detectable vesicle measured at 70–100 nm; range depends on the pore chosen.", status: "Reported", src: ["vanderpol2014"] },
  { name: "Dynamic light scattering (DLS)", lo: 10, hi: 5000, sees: "Ensemble average", note: "One averaged size, weighted heavily towards the largest particles; unreliable for mixed populations.", status: "Approximate", src: ["misev2023"] },
  { name: "Flow cytometry (dedicated small-particle)", lo: 150, hi: 5000, sees: "Single particles, with markers", note: "Smallest detectable vesicle measured at 150–190 nm on 2014 instruments; newer ones reach lower. MIFlowCyt-EV sets what to report.", status: "Reported", src: ["vanderpol2014", "welsh2020"] },
  { name: "Flow cytometry (conventional)", lo: 300, hi: 20000, sees: "Single particles, with markers", note: "Smallest detectable vesicle measured at 270–600 nm, so most small EVs are invisible or counted as swarms.", status: "Reported", src: ["vanderpol2014", "welsh2020"] },
  { name: "Light / fluorescence microscopy", lo: 300, hi: 20000, sees: "Single particles in situ", note: "Diffraction-limited: resolves very large EVs (exophers, migrasomes); smaller ones appear as spots.", status: "Approximate", src: ["misev2023"] },
];

// How size-based separation shapes what gets called an EV.
export const separation = [
  { name: "Differential ultracentrifugation", what: "Large EVs pellet at about 10,000 g, small EVs at about 100,000 g. Still the most used method (81% of labs in ISEV's 2016 survey). Pellets also contain protein aggregates and lipoproteins.", status: "Reported", src: ["gardiner2016", "kowal2016"] },
  { name: "Density gradient", what: "Separates by buoyant density, not size; removes many non-vesicular proteins but not HDL-density particles.", status: "Approximate", src: ["misev2018", "kowal2016"] },
  { name: "Size-exclusion chromatography", what: "EVs elute before free protein; similar-sized lipoproteins co-elute.", status: "Approximate", src: ["misev2023"] },
  { name: "Ultrafiltration / tangential flow", what: "Concentrates by pore size; scalable for manufacturing, low specificity.", status: "Approximate", src: ["misev2023"] },
  { name: "Polymer precipitation", what: "High yield and low specificity: brings down non-vesicular material with the EVs.", status: "Approximate", src: ["misev2018"] },
  { name: "Purity check", what: "Ratio of particle count to protein mass is a simple estimate of how pure a preparation is.", status: "Reported", src: ["webber2013"] },
];

// ISEV position papers and what each one settles.
export const isev = [
  { group: "MISEV guidelines", items: [
    { text: "MISEV2014: first minimal biochemical, biophysical and functional standards for attributing cargo or function to EVs.", status: "Established", src: ["misev2014"] },
    { text: "MISEV2018: unless biogenesis is shown, name EVs by physical features (small EV under 100 or 200 nm, medium/large EV over 200 nm; density), composition, or cell of origin.", status: "Established", src: ["misev2018", "witwer2017"] },
    { text: "MISEV2018 protein categories: (1) transmembrane or GPI-anchored, e.g. CD9, CD63, CD81; (2) cytosolic, e.g. TSG101, ALIX; (3) common contaminants as purity controls, e.g. apolipoproteins, albumin; (4) other compartments, e.g. calnexin, histones; (5) secreted proteins riding along.", status: "Established", src: ["misev2018"] },
    { text: "MISEV2023: an EV is a cell-released particle bounded by a lipid bilayer that cannot replicate on its own. 'Exosome' and 'ectosome' are discouraged unless the subcellular origin is demonstrated.", status: "Established", src: ["misev2023"] },
    { text: "MISEV2023 terms: 'non-vesicular extracellular particles' for assemblies without a bilayer, 'extracellular particles' as the umbrella, and 'EV mimetics' for artificial cell-derived or synthetic vesicles. 'Small EV' is often under 200 nm, but there is no strict consensus on cut-offs and the measured diameter depends on the method.", status: "Established", src: ["misev2023"] },
  ] },
  { group: "Nomenclature", items: [
    { text: "ISEV commentaries on naming: 'extracellular vesicle' is the generic term because subtype names imply a biogenesis that is rarely shown.", status: "Established", src: ["gould2013", "witwer2019nom"] },
  ] },
  { group: "Measurement and reporting", items: [
    { text: "The same sample gives a different size distribution and concentration on every instrument, mainly because each has a different smallest detectable size.", status: "Reported", src: ["vanderpol2014"] },
    { text: "MIFlowCyt-EV: reporting framework for single-EV flow cytometry.", status: "Established", src: ["welsh2020"] },
    { text: "ISEV Rigor and Standardization: collection, isolation and analysis methods need standardising; consensus is incomplete on many points.", status: "Established", src: ["witwer2013", "nieuwland2020"] },
  ] },
  { group: "Body fluids", items: [
    { text: "Blood: MIBlood-EV reporting of pre-analytical variables, and the blood EV roadmap (plasma is crowded with platelets and lipoproteins).", status: "Established", src: ["lucien2023", "clayton2019"] },
    { text: "Urine: ISEV Urine Task Force position paper on separating, normalising and reporting urinary EVs.", status: "Established", src: ["erdbrugger2021"] },
  ] },
  { group: "Cargo and membranes", items: [
    { text: "EV-RNA position papers: knowledge is too incomplete for gold standards, and functional RNA transfer in vivo is hard to demonstrate.", status: "Established", src: ["hill2013", "mateescu2017"] },
    { text: "ISEV membranes workshop: little to no consensus on whether and how EVs fuse with target cells, or on EV storage and stability.", status: "Contested", src: ["russell2019"] },
  ] },
  { group: "Therapeutic use", items: [
    { text: "ISEV position on clinical trials of EV therapeutics: characterisation, potency assays and manufacturing standards come first.", status: "Established", src: ["lener2015"] },
    { text: "MSC small EVs should be defined by quantifiable metrics: cell of origin, presence of lipid-membrane vesicles, and their integrity.", status: "Established", src: ["witwer2019msc"] },
    { text: "ISEV and ISCT (2020) did not endorse EVs or exosomes for any purpose in COVID-19 pending manufacturing, safety and efficacy data.", status: "Established", src: ["borger2020"] },
  ] },
];
