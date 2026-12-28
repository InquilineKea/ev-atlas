// EV surface ligand → recipient receptor → route → outcome.
const U = (id, ligand, receptor, cell, route, outcome, status, src, group = "Docking & signalling") => ({ id, ligand, receptor, cell, route, outcome, status, src, group });

export const uptakeGroups = ["Immune clearance & eat-me", "Docking & signalling", "Fusion", "Endocytic routes", "Gut & diet", "Fate after uptake"];

export const uptake = [
  // Immune clearance
  U("ps-tim4", "Phosphatidylserine (outer leaflet)", "TIM4 (also TIM1)", "Macrophages (Kupffer, peritoneal)", "Phagocytosis / endocytosis", "Clearance; IV EV uptake by macrophages drops when PS is masked", "Reported", ["miyanishi2007", "matsumoto2017"], "Immune clearance & eat-me"),
  U("mfge8", "Phosphatidylserine via lactadherin (MFG-E8) bridge", "Integrins αvβ3 / αvβ5", "Macrophages, DCs", "Phagocytosis", "Engulfment of apoptotic material and PS⁺ EVs", "Established", ["hanayama2002"], "Immune clearance & eat-me"),
  U("mertk", "PS via Gas6/Protein S bridge", "MerTK", "Cardiac resident macrophages", "Phagocytosis", "Removes cardiomyocyte exophers; loss → inflammasome activation and heart dysfunction", "Animal", ["nicolasavila2020"], "Immune clearance & eat-me"),
  U("cd169", "α2,3-linked sialic acids", "CD169 (Siglec-1)", "Subcapsular-sinus (lymph node) and marginal-zone (spleen) macrophages", "Surface capture", "Retains B-cell exosomes; limits deeper spread and immune response", "Animal", ["saunderson2014"], "Immune clearance & eat-me"),
  U("cd47", "CD47", "SIRPα (inhibitory)", "Monocytes, macrophages", "Blocks phagocytosis ('don't eat me')", "Longer circulation of exosomes vs liposomes", "Animal", ["kamerkar2017"], "Immune clearance & eat-me"),
  U("clearance-iv", "Whole EV (PS, corona)", "Scavenger and PS receptors", "Liver and spleen macrophages", "Phagocytosis", "IV EVs cleared from blood within minutes; biodistribution depends on cell source and route", "Animal", ["imai2015", "wiklander2015"], "Immune clearance & eat-me"),
  U("exopher-phago", "Exopher surface (PS)", "Engulfment receptors (CED-1 pathway)", "C. elegans hypodermis", "Phagocytosis", "Most contents degraded; some non-degradable material re-released", "Animal", ["melentijevic2017"], "Immune clearance & eat-me"),
  U("bat-mac", "Damaged mitochondria in EVs", "Macrophage phagocytic receptors", "Brown-adipose-tissue macrophages", "Phagocytosis", "Preserves thermogenesis by preventing PPARγ suppression in adipocytes", "Animal", ["rosina2022"], "Immune clearance & eat-me"),
  U("phago", "Large EVs, apoptotic bodies", "Phagocytic receptors", "Professional phagocytes", "Phagocytosis", "Exosomes are internalised by phagocytosis in phagocytes", "Reported", ["feng2010"], "Immune clearance & eat-me"),
  U("aged-b", "Aged plasma EVs", "Not identified", "B cells, monocytes", "Internalisation", "Old EVs taken up more by B cells; raise monocyte MHC-II", "Reported", ["eitan2017"], "Immune clearance & eat-me"),
  // Docking & signalling
  U("hspg", "EV ligands binding heparan sulfate", "Syndecans, glypicans (HSPGs)", "Most cells", "Endocytosis", "HSPG loss impairs EV uptake and function", "Reported", ["christianson2013"]),
  U("fn-hspg", "Fibronectin", "Heparan sulfate", "Tumour and stromal cells", "Endocytosis", "Fibronectin bridges EVs to HSPG", "Reported", ["purushothaman2016"]),
  U("tetra-int", "Tspan8–CD49d complex", "Endothelial ligands (CD54)", "Endothelial cells", "Selective uptake", "Endothelial activation, angiogenesis", "Reported", ["nazarenko2010"]),
  U("integrin-organ", "Integrins α6β4, α6β1 / αvβ5", "Laminin-rich ECM / resident cell partners", "Lung fibroblasts & epithelium / liver Kupffer cells", "Fusion / uptake", "Src activation, S100 expression, pre-metastatic niche", "Animal", ["hoshino2015"]),
  U("icam", "ICAM-1", "LFA-1", "T cells (via DCs)", "Surface binding", "Efficient naïve T-cell priming", "Reported", ["segura2005"]),
  U("mhc-tcr", "MHC–peptide", "T-cell receptor", "CD4/CD8 T cells (often after cross-dressing DCs)", "Surface signalling", "Antigen presentation at a distance", "Established", ["thery2002", "raposo1996"]),
  U("pdl1", "PD-L1", "PD-1", "CD8 T cells", "Surface signalling", "T-cell suppression; systemic immune evasion", "Reported", ["chen2018pdl1", "poggio2019"]),
  U("hsp72", "Membrane Hsp72", "TLR2", "Myeloid-derived suppressor cells", "Surface signalling", "STAT3 activation, immunosuppression", "Reported", ["chalmin2010"]),
  U("tgfb", "TGF-β", "TGF-β receptors", "Fibroblasts", "Surface signalling", "Myofibroblast differentiation", "Reported", ["webber2010"]),
  U("wnt", "Wnt (Wnt3a, Wnt4)", "Frizzled / LRP6", "Wnt-responsive cells, skin", "Surface signalling", "β-catenin signalling, wound healing", "Reported", ["gross2012", "zhang2015wnt4"]),
  U("ifng", "IFN-γ bound to Ifngr1", "Endogenous Ifngr1 signalling", "Target neural/immune cells", "Signalling after uptake", "STAT1 activation", "Reported", ["cossetti2014"]),
  U("epha2", "EphA2", "Ephrin-A1", "Cancer cells", "Reverse signalling", "Proliferation", "Reported", ["takasugi2017"]),
  U("mif-kupffer", "MIF", "Kupffer-cell uptake", "Kupffer cells", "Endocytosis", "TGF-β release → liver fibronectin → niche", "Animal", ["costasilva2015"]),
  U("met-bm", "MET", "—", "Bone-marrow progenitors", "Uptake", "Pro-metastatic education", "Animal", ["peinado2012"]),
  U("il1", "IL-1 on platelet MPs", "IL-1R", "Synovial fibroblasts", "Surface signalling", "Inflammatory arthritis", "Animal", ["boilard2010"]),
  U("cd73", "CD73 (makes adenosine)", "A2A adenosine receptor", "Effector T cells", "Paracrine", "Suppression", "Reported", ["smyth2013"]),
  U("dcsign", "Milk-EV glycoproteins", "DC-SIGN", "Dendritic cells", "Binding / competition", "Blocks HIV-1 capture and transfer", "Reported", ["naslund2014"]),
  // Fusion
  U("syncytin", "Syncytin-1 / syncytin-2", "ASCT2 / MFSD2A", "Maternal and other recipient cells", "Fusogen-assisted uptake", "Syncytin needed for efficient placental-exosome uptake", "Reported", ["vargas2014"], "Fusion"),
  U("fusion-vsvg", "VSV-G (engineered)", "LDL receptor family; low-pH fusion", "Most cells", "Endosomal fusion", "Cytosolic delivery of p53, Cas9, RNA", "Reported", ["wang2018armm"], "Fusion"),
  U("fusion-generic", "Lipid bilayer + receptors", "Plasma membrane", "Recipient cells", "Direct fusion (enhanced at acidic pH)", "Transfer of membrane receptors (e.g. EGFRvIII)", "Reported", ["parolini2009", "alnedawi2008"], "Fusion"),
  U("channel-cx43", "Connexin-43 hemichannels", "Cx43 on recipient", "Cx43⁺ cells", "Gap-junction-like docking", "Increases EV content transfer", "Reported", ["soares2015"], "Fusion"),
  U("prostasome-sperm", "Prostasome membrane", "Sperm membrane", "Sperm", "pH-dependent fusion", "Delivers Ca²⁺-signalling tools; motility", "Established", ["ronquist2012"], "Fusion"),
  // Endocytic routes
  U("clathrin", "Various", "Clathrin-coated pits", "Most cells", "Clathrin-mediated endocytosis", "Delivery to endosomes", "Established", ["mulcahy2014"], "Endocytic routes"),
  U("macropino", "Non-specific", "Actin ruffles (Rac1, Na⁺/H⁺ exchange)", "Microglia, tumour cells (KRAS)", "Macropinocytosis", "Bulk uptake; drives iExosome entry into KRAS tumours", "Reported", ["fitzner2011", "kamerkar2017"], "Endocytic routes"),
  U("dc-endo", "MHC⁺ EVs", "Endocytic receptors", "Dendritic cells", "Endocytosis → MHC-II compartments", "Antigen reprocessing", "Reported", ["morelli2004"], "Endocytic routes"),
  U("arc-endo", "Arc capsid EV", "Endocytosis", "Neurons", "Endocytosis", "Arc mRNA translated after activity", "Reported", ["pastuzyn2018"], "Endocytic routes"),
  U("migrasome-up", "Migrasome", "Uptake by neighbours", "Neighbouring cells", "Endocytosis / rupture", "Release of chemokines and contents", "Reported", ["ma2015", "jiang2019mig"], "Endocytic routes"),
  U("liver-uptake", "Exomere / supermere", "Not identified", "Liver and other tissues", "Uptake in vivo", "Supermeres show greater in vivo uptake than sEVs", "Animal", ["zhang2018", "zhang2021"], "Endocytic routes"),
  U("corona", "Lipoprotein / protein corona", "LDL receptor, scavenger receptors", "Hepatocytes, macrophages", "Receptor-mediated endocytosis", "Corona changes which cells bind EVs", "Reported", ["toth2021", "sodar2016"], "Endocytic routes"),
  // Gut & diet
  U("milk-gut", "Milk-EV surface glycoproteins", "Endocytic machinery", "Intestinal epithelium (Caco-2, IEC-6)", "Endocytosis, transcytosis", "Uptake shown in vitro; systemic delivery of functional miRNA in humans contested", "Contested", ["wolf2015", "title2015", "auerbach2016"], "Gut & diet"),
  U("plant-gut", "Plant ELN lipids (phosphatidic acid)", "Not identified", "Intestinal macrophages, stem cells", "Uptake", "IL-10, Wnt-related responses in mice", "Animal", ["mu2014"], "Gut & diet"),
  // Fate after uptake
  U("endo-escape", "Endocytosed EV", "Endosomal membrane", "Recipient cells", "Back-fusion after acidification", "Only a minority of internalised EVs release contents into cytosol; most go to lysosomes", "Reported", ["joshi2020", "bonsergent2021"], "Fate after uptake"),
  U("omv-lps", "LPS", "Caspase-11 (cytosolic)", "Macrophages, epithelium", "Endocytosis → endosomal escape", "Pyroptosis, inflammation", "Reported", ["vanaja2016"], "Fate after uptake"),
  U("dc-sting", "EV DNA", "cGAS–STING", "Dendritic cells", "Contact-dependent transfer", "Type I IFN, DC priming", "Reported", ["torralba2018"], "Fate after uptake"),
  U("pdc-sense", "Viral RNA in exosomes", "TLR7", "Plasmacytoid DCs", "Endocytosis", "Interferon response", "Reported", ["dreux2012"], "Fate after uptake"),
];

export const journey = [
  { id: "corona", title: "In the fluid", text: "EVs pick up a protein/lipoprotein corona in plasma that changes which receptors they meet.", src: ["toth2021"] },
  { id: "dock", title: "Docking", text: "Surface ligands (integrins, tetraspanins, PS, glycans, HSPG binders) engage recipient receptors. Some signal from the surface without entering.", src: ["mulcahy2014", "hoshino2015"] },
  { id: "enter", title: "Entry", text: "Clathrin- and caveolin-mediated endocytosis, lipid rafts, macropinocytosis and phagocytosis. Direct plasma-membrane fusion is rarer and favoured at acidic pH; an ISEV workshop found little consensus on whether and how EVs fuse with target cells.", src: ["mulcahy2014", "parolini2009", "feng2010", "russell2019"] },
  { id: "endosome", title: "Endosome", text: "EVs traffic to early then late endosomes; acidification is required for cargo release.", src: ["joshi2020", "bonsergent2021"] },
  { id: "release", title: "Cytosolic release", text: "A minority of EVs back-fuse with the endosomal membrane and release cargo into cytosol.", src: ["joshi2020", "bonsergent2021"] },
  { id: "lysosome", title: "Lysosome", text: "Most internalised EVs are degraded in lysosomes; MHC-bearing EVs can be re-presented by DCs.", src: ["joshi2020", "morelli2004"] },
  { id: "effect", title: "Effect", text: "miRNA joins RISC, mRNA is translated, DNA triggers cGAS–STING, enzymes act (eNAMPT, GST), aggregates seed misfolding.", src: ["valadi2007", "torralba2018", "yoshida2019", "fafian2020"] },
];

export const uptakeById = Object.fromEntries(uptake.map((u) => [u.id, u]));
