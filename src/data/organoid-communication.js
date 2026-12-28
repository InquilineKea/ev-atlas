// Curated literature edges, not universal tissue wiring or inferred exosome origin.
export const scopes = {
  paired: "Two-organoid co-culture",
  cell: "Organoid → recipient cells",
  developmental: "Within-organoid developmental model",
  external: "Externally supplied EVs",
  profiling: "Organoid secretome profiling",
};
export const organoidEdges = [
  {
    id:"gut-liver", donor:"Intestinal organoid", receiver:"Hepatic progenitor organoid",
    scope:"paired", status:"Reported", title:"Gut → liver differentiation", platform:"Gut–liver chip and complementary co-cultures",
    carrier:"Intestinal EV-enriched fraction (authors call it exosomes)", origin:"Endosomal origin not uniquely established",
    cargo:"miR-371–373 cluster; proposed RPS6KA2 target", transport:"Shared chip medium; intestinal EV preparation tested separately",
    effect:"More differentiated hepatic phenotype; ALB and HNF4A increased, with hepatic functional readouts.",
    evidence:"Mixed cell-line and organoid experiments plus isolated EV transfer; reported miRNA mechanism.",
    boundary:"The co-culture result and isolated fraction support an EV contribution, not sole mediation or a proven pure endosomal EV subtype. Mouse fibrosis results are separate evidence.",
    soluble:"Growth factors, cytokines and other medium signals may also affect progenitor differentiation; not quantified here.",
    src:["ye2025gut"], related:["exosome","microvesicle"]
  },
  {
    id:"ad-wt", donor:"PSEN1-M146V cortical organoid", receiver:"Isogenic WT cortical organoid",
    scope:"paired", status:"Reported", title:"Cortical organoid → cortical organoid", platform:"Human iPSC-derived cerebrocortical organoids, shared well",
    carrier:"Small EV-enriched fractions with heterogeneous membranes", origin:"Endosomal membrane transfer observed; specific EV biogenesis and exclusive carrier not resolved",
    cargo:"Amyloid-β; tetraspanin and secretory/autophagy-associated protein differences",
    transport:"Seven-day co-culture with donor endosome-membrane labeling",
    effect:"Donor-associated membrane signal and more intracellular Aβ puncta in WT recipients.",
    evidence:"Direct paired organoid observation plus separate EV ultrastructure, proteomics and amyloid-binding assays.",
    boundary:"Membrane-label transfer and Aβ increase are correlated; soluble Aβ or other transfer routes are not excluded. The same study did not observe analogous phosphorylated tau spread.",
    soluble:"Free or nonvesicular Aβ, soluble proteins, and changes in recipient APP processing are competing explanations.",
    src:["turner2026cortex"], related:["abeta-ev","exosome"],
    dataset:"https://www.ebi.ac.uk/pride/archive/projects/PXD076102"
  },
  {
    id:"gut-immune", donor:"Mouse/human intestinal organoids", receiver:"Dendritic cells, macrophages, microglia, monocytes",
    scope:"cell", status:"Reported", title:"Intestinal organoid → immune cells", platform:"Isolated EV transfer to immune cell cultures",
    carrier:"Intestinal EV-enriched preparation", origin:"Subtype unresolved",
    cargo:"let-7 family miRNAs implicated in immune modulation",
    transport:"EV-enriched fraction added to recipient cell cultures",
    effect:"Reduced inflammatory cytokine responses after LPS; donor morphine exposure disrupted the effect.",
    evidence:"Recipient functional assays; miRNA analysis; separate mouse experiments.",
    boundary:"Recipient cells are not organoids. Precipitation can co-isolate other secreted material; the result is not proof of an intestinal-to-brain organoid route.",
    soluble:"Cytokines, extracellular RNA–protein complexes and metabolites are alternative signal classes.",
    src:["zhang2021intestinal"], related:["exosome","microvesicle"]
  },
  {
    id:"kidney-development", donor:"Ureteric-bud-derived cells", receiver:"Metanephric mesenchyme",
    scope:"developmental", status:"Reported", title:"Ureteric bud → nephrogenic mesenchyme", platform:"Mouse flexible kidney organoid nephrogenesis model",
    carrier:"UB-derived EV-enriched preparation", origin:"Mixed/unspecified EVs; markers do not establish subtype",
    cargo:"Development-associated proteins; CD63, TSG101, CD9, CD81 reported as markers",
    transport:"Labeled EV-associated material detected in nephron-forming zone",
    effect:"Recipient survival and nephrogenic competence supported; RalA/RalB suppression partly impaired nephrogenesis and EV addition partly rescued it.",
    evidence:"Tracking, donor perturbation and partial add-back rescue.",
    boundary:"EVs alone did not initiate nephrogenesis; Ral perturbation may affect additional pathways. This is signaling within a kidney developmental construct, not two independent organs.",
    soluble:"WNT, BMP, FGF and GDNF developmental signals offer parallel mechanisms.",
    src:["ahmad2023kidney"], related:["exosome","microvesicle"]
  },
  {
    id:"msc-kidney-liver", donor:"Mesenchymal stromal cells (external)", receiver:"Kidney tubuloids and liver organoids",
    scope:"external", status:"Reported", title:"MSC EVs → kidney/liver chip", platform:"Perfused human multi-organ chip",
    carrier:"MSC small EVs", origin:"Small EV preparation; exact origin unresolved",
    cargo:"Functional cargo not individually established for transport",
    transport:"Externally administered EVs circulated through microfluidic channels",
    effect:"Renal epithelial recovery after injury; increased fluorescent label accumulation in injured kidney and uninjured liver compared with healthy conditions.",
    evidence:"Multi-organ exposure and functional renal response; PKH67 labeling.",
    boundary:"Not endogenous kidney-to-liver or liver-to-kidney signaling. Lipid dye alone cannot prove intact EV delivery or cytosolic release.",
    soluble:"Circulating soluble factors and renal injury-derived signals may also influence recipient state.",
    src:["nguyen2022moc"], related:["msc-ev"]
  },
  {
    id:"brain-matrix", donor:"Forebrain/hindbrain organoids", receiver:"No separate recipient organoid measured",
    scope:"profiling", status:"Reported", title:"Brain organoid matrix vs medium EVs", platform:"Human pluripotent stem cell-derived region-specific organoids",
    carrier:"Matrix-bound nanovesicles (MBVs) versus supernatant EVs (SuEVs)", origin:"Operational location/fraction, not a biogenesis classification",
    cargo:"MBV membrane proteins/integrins and lipid differences; SuEV miRNA enrichment",
    transport:"Matrix retention versus release to conditioned medium",
    effect:"Study reported roughly tenfold more MBVs than SuEVs; distinct cargo and responses in an in vitro injury model.",
    evidence:"Fractionation, proteomics, lipidomics, RNA profiling and functional comparison.",
    boundary:"Production and retention do not establish transport between organoids. Matrix extraction can recover material unavailable to a distal recipient in intact culture.",
    soluble:"ECM-associated proteins and freely soluble factors are additional secretome compartments.",
    src:["liu2025brain"], related:["exosome","microvesicle"]
  }
];
export const channelTypes = [
  {id:"ev",label:"Released EVs", color:"#32b6ac", explanation:"Small or large bilayer EVs; endosomal exosomes and plasma-membrane ectosomes require origin-specific evidence."},
  {id:"soluble",label:"Soluble signals", color:"#e0a855", explanation:"Hormones, cytokines, growth factors, metabolites and free proteins; can act without particle uptake."},
  {id:"matrix",label:"Matrix-retained material", color:"#a08cf5", explanation:"ECM-binding proteins and matrix-associated EVs may remain near the donor instead of circulating."},
  {id:"nonvesicular",label:"Nonvesicular particles", color:"#8297af", explanation:"RNA–protein complexes, lipoproteins and other co-isolated material; not automatically EVs."},
];
export const routeStages = [
  ["1. Source", "Cell type, maturation, stress, culture medium and apical/basal polarity determine what is released."],
  ["2. Release", "Endosomal or plasma-membrane routes are alternatives; EV size and CD63/CD9/CD81 are not unique origin labels."],
  ["3. Transit", "Shared medium, transwell, extracellular matrix or perfused channels can permit or restrict transfer."],
  ["4. Recipient", "Binding, cell-surface signaling, uptake, recycling and lysosomal degradation are distinct outcomes."],
  ["5. Function", "Phenotypic response and intact donor-cargo delivery are separate claims. Establish both where relevant."],
];
export const causalChecks = [
  ["Donor identity","Matched donor age, differentiation, medium and background; use a donor-specific label/reporting strategy."],
  ["Particle attribution","Characterize bilayer particles and non-EV co-isolates; compare fractions and matched medium-only backgrounds."],
  ["Transport","Separate donor and recipient, distinguish membrane label from transferred active cargo, and track channel/ECM retention."],
  ["Contribution","Compare whole conditioned medium, EV-enriched fraction, EV-depleted fraction, and matched add-back; control depletion artifacts."],
  ["Mechanism","Measure recipient pathway/activity, distinguish entry from cytosolic exposure, and evaluate alternative soluble routes."],
  ["Reproducibility","Record biological replicates, source normalization, time, recipient viability and baseline organoid state; avoid extrapolating chip results to humans."],
];
