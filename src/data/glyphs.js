// Visual vocabulary for the packaging viewer.
// nm: approximate real long dimension (height above the membrane for surface molecules); w: membrane footprint in nm;
// body: organelle-scale object drawn at vesicle scale rather than molecular scale. Dimensions are textbook approximations.
export const glyphs = {
  // membrane / surface
  tetraspanin: { label: "Tetraspanins (CD9, CD63, CD81)", color: "#6cc8ff", shape: "tetra", place: "surface", nm: 4, w: 3.5 },
  integrin: { label: "Integrins", color: "#ffb35c", shape: "dimer", place: "surface", nm: 19, w: 9 },
  mhc: { label: "MHC–peptide complexes", color: "#c39bff", shape: "ychain", place: "surface", nm: 7, w: 5.5 },
  checkpoint: { label: "Immune checkpoint ligands", color: "#ff5f86", shape: "ychain", place: "surface", nm: 8, w: 5 },
  ps: { label: "Exposed phosphatidylserine (eat-me)", color: "#ff86d0", shape: "patch", place: "surface", nm: 1, w: 3 },
  hspg: { label: "Heparan sulfate proteoglycans", color: "#8fe07e", shape: "brush", place: "surface", nm: 35, w: 12 },
  ecm: { label: "Matrix proteins (fibronectin, laminin)", color: "#e6cf7a", shape: "rod", place: "surface", nm: 30, w: 14 },
  cd47: { label: "CD47 (don't-eat-me)", color: "#4fe0c0", shape: "stalk", place: "surface", nm: 5, w: 4 },
  fusogen: { label: "Fusogens (syncytin, VSV-G)", color: "#ffd84d", shape: "cone", place: "surface", nm: 12, w: 7 },
  receptor: { label: "Receptors / RTKs", color: "#8ea6ff", shape: "stalk", place: "surface", nm: 10, w: 4.5 },
  ligand: { label: "Signalling ligands", color: "#ff9a6b", shape: "blob", place: "surface", nm: 4, w: 4 },
  glycan: { label: "Glycans (sialic acid, mucins)", color: "#a9ecff", shape: "bristle", place: "surface", nm: 6, w: 4 },
  lps: { label: "Lipopolysaccharide", color: "#f2e35b", shape: "bristle", place: "surface", nm: 12, w: 4 },
  adhesion: { label: "Adhesion molecules (ICAM-1, selectins)", color: "#ff8f5a", shape: "stalk", place: "surface", nm: 19, w: 4.5 },
  complement: { label: "Complement regulators (CD46, CD55, CD59)", color: "#9fe09f", shape: "stalk", place: "surface", nm: 14, w: 4 },
  ectoenzyme: { label: "Surface enzymes (TNAP, CD73, ADAM10)", color: "#d29cff", shape: "blob", place: "surface", nm: 9, w: 7 },
  channel: { label: "Channels (connexin-43)", color: "#71f0cf", shape: "ring", place: "surface", nm: 7, w: 7.5 },
  corona: { label: "Adsorbed corona / lipoproteins", color: "#c4ccd6", shape: "blob", place: "surface", nm: 10, w: 9 },
  bridge: { label: "Bridging opsonins (MFG-E8, Gas6)", color: "#ffbfe3", shape: "blob", place: "surface", nm: 7, w: 5.5 },
  annexin: { label: "Annexins", color: "#f59c9c", shape: "blob", place: "surface", nm: 4, w: 4.5 },
  // lumen
  mirna: { label: "microRNA / small RNA", color: "#ffe066", shape: "rna", place: "lumen", nm: 7 },
  mrna: { label: "mRNA / long RNA", color: "#ffbf2e", shape: "mrna", place: "lumen", nm: 24 },
  dsdna: { label: "Double-stranded DNA", color: "#5fd4ff", shape: "dna", place: "lumen", nm: 40 },
  mtdna: { label: "Mitochondrial DNA", color: "#ff9a5c", shape: "circle", place: "lumen", nm: 70, body: true },
  protein: { label: "Cytosolic proteins", color: "#a6b6ff", shape: "globule", place: "lumen", nm: 5 },
  enzyme: { label: "Metabolic enzymes", color: "#b48cff", shape: "enzyme", place: "lumen", nm: 8 },
  rbp: { label: "RNA-binding proteins (Ago2, hnRNPA2B1)", color: "#ff9ccb", shape: "globule", place: "lumen", nm: 9 },
  esc: { label: "Biogenesis machinery (ESCRT, ALIX, syntenin)", color: "#7fe3ff", shape: "globule", place: "lumen", nm: 10 },
  aggregate: { label: "Misfolded protein aggregates", color: "#ff4d4d", shape: "fibril", place: "lumen", nm: 40 },
  mito: { label: "Mitochondria", color: "#ff7a3d", shape: "mito", place: "lumen", nm: 700, body: true },
  chromatin: { label: "Chromatin / histones", color: "#5aa2ff", shape: "chromatin", place: "lumen", nm: 55 },
  ilv: { label: "Internal vesicles", color: "#9fd6ff", shape: "ilv", place: "lumen", nm: 60, body: true },
  capsid: { label: "Retroviral-like capsids (Arc)", color: "#79f0a6", shape: "capsid", place: "lumen", nm: 32, body: true },
  crystal: { label: "Calcium phosphate / hydroxyapatite", color: "#f3f3f3", shape: "crystal", place: "lumen", nm: 30 },
  organelle: { label: "Organelles (ER, Golgi, lysosomes)", color: "#d6a06a", shape: "organelle", place: "lumen", nm: 300, body: true },
  xeno: { label: "Drugs, toxins, viral proteins", color: "#ff4fd8", shape: "drug", place: "lumen", nm: 1.5 },
  viral: { label: "Viral RNA", color: "#ff3d7f", shape: "mrna", place: "lumen", nm: 34 },
  lipid: { label: "Lipid / yolk droplets", color: "#ffd27f", shape: "lipid", place: "lumen", nm: 300, body: true },
  hemoglobin: { label: "Hemoglobin", color: "#e44e4e", shape: "globule", place: "lumen", nm: 5.5 },
  cytoskeleton: { label: "Cytoskeleton / cytokinesis proteins", color: "#c5c8ff", shape: "filament", place: "lumen", nm: 55 },
  cytokine: { label: "Cytokines, growth factors", color: "#ffa47a", shape: "globule", place: "lumen", nm: 3.5 },
};

export const statuses = {
  Established: { tone: "green", text: "Consensus or replicated across independent studies" },
  Reported: { tone: "blue", text: "Shown in a primary study; not necessarily replicated" },
  Animal: { tone: "blue", text: "Shown in animals or cells only" },
  "Human trial": { tone: "purple", text: "Small or early human trial" },
  Approximate: { tone: "orange", text: "Order-of-magnitude or range summary" },
  Contested: { tone: "orange", text: "Conflicting published evidence" },
  Hypothesis: { tone: "orange", text: "Proposed mechanism without direct proof" },
  Unproven: { tone: "red", text: "Sold or used without controlled evidence for the claim" },
  Regulatory: { tone: "red", text: "Regulator statement" },
};

export const lifeStages = [
  { id: "embryonic", label: "Embryonic / fetal", color: "#4fd1a1" },
  { id: "young", label: "Young / regenerative", color: "#6cc8ff" },
  { id: "adult", label: "Adult / any age", color: "#a6b6ff" },
  { id: "aged", label: "Aged tissue", color: "#ffb35c" },
  { id: "senescent", label: "Senescent cells", color: "#ff5f86" },
];
