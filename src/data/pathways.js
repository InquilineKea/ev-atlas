// Evidence-linked teaching routes. Record-specific evidence and route evidence
// are displayed separately. No route assigned by marker, diameter or label alone.
import {conceptForRecord,byConcept} from './relationships.js';
const S=(title,where,actors,transition,check,refs=[],link=null)=>({title,where,actors,transition,check,refs,link});
const E=(stage,route='canonical')=>({tab:'endosome',stage,route});
const L=(route,step)=>({tab:'lifecycle',route,step});
const P=(id,title,description,steps,comparison,color)=>({id,title,description,steps,comparison,color});
export const routes={
 exosome:P('exosome','Endosomal ILV → secreted exosome','Two topology-changing events: inward budding creates an ILV; plasma-membrane fusion releases it. Endosomes also have degradative and recycling fates.',[
 S('Early sorting','Early endosome','RAB5 · EEA1 · PI(3)P','Receptors and incoming cargo partition between recycling and degradation/secretion.','Trace cargo from uptake to compartment; do not infer origin from CD63 alone.',[],E('early')),
 S('Cargo selection','Endosomal membrane','HGS/STAM · TSG101 · ALIX','Select a cargo domain; canonical and alternative recruitment pathways coexist.','Separate capture from overall membrane abundance.',['baietti2012'],E('zero')),
 S('Inward scission','Endosome lumen','CHMP · VPS4 · SMPD3 (alternative route)','Create a detached intraluminal vesicle.','Image ILVs and control for alternate biogenesis.',['trajkovic2008'],E('three')),
 S('MVB fate','Late endosome','RAB7 · lysosomal fusion vs RAB27','An MVB can be degraded or dock at the plasma membrane.','Quantify competing fates; distinguish docking from fusion.',['ostrowski2010'],E('late')),
 S('Release and entry','Extracellular → recipient','RAB27 effectors · SNAREs; cell-specific uptake','Only released ILVs are exosomes. Recipient uptake and cargo exposure are separate gates.','Measure release and cargo function separately.',['ostrowski2010','snare2023'],L('mvb',1))],'ectosome','#77dcca'),
 rab11:P('rab11','Recycling-endosome EV under nutrient stress','A recycling compartment can support ILVs and secretion in the studied context; Rab11 is not simply a late-endosome marker.',[
 S('Nutrient cue','Donor cell','Glutamine / mTORC1','Nutrient stress changes the relative source of secreted small EVs.','Measure nutrient/MTOR state in matched cells.',['fan2020']),
 S('Recycling compartment','RAB11A endosome','RAB11A','Compartment identity differs from a late Rab7 endosome; some cargo normally returns to the surface.','Track vesicle origin by live imaging.',['fan2020'],E('recycle')),
 S('ILV and release','Recycling endosome → exterior','Endosomal machinery','A reported Rab11a-associated EV route secretes signaling cargo.','Compare CD63-rich late-endosomal and Rab11a-associated fractions.',['fan2020'],L('rab11',1))],'exosome','#bca7f1'),
 lc3:P('lc3','LC3-dependent EV cargo loading','Cargo selection by LC3-conjugation machinery, not equivalent to degradation by a classical double-membrane autophagosome.',[
 S('Cargo capture','Cytosol / endosome','ATG7 · ATG5–12 · ATG16L1','LC3 conjugation recruits particular RNA-binding proteins.','LC3-interaction and cargo-loading controls.',['leidal2020']),
 S('Membrane loading','Endosomal membrane','LC3 · FAN/NSMAF · SMPD3','Lipid remodeling supports incorporation of selected cargo into ILVs.','Measure cargo enrichment per particle, not simply particle count.',['leidal2020'],E('two','ceramide')),
 S('Secretion','Extracellular','EV secretion machinery (context dependent)','Loaded RNA-binding proteins and small RNAs can leave in EVs.','Separate LDELS from conventional autophagic degradation.',['leidal2020'],L('lc3',1))],'exosome','#a7e19e'),
 ectosome:P('ectosome','Direct surface shedding','A plasma membrane domain bends outward and pinches off; mechanisms vary across cell types.',[
 S('Surface domain','Plasma membrane','Lipid remodeling · receptors','Select or recruit membrane/cytosolic cargo.','Use intact-cell labeling and compartment-specific imaging.',[]),
 S('Budding','Plasma membrane','ARF6 / actomyosin in studied systems','Outward deformation and neck narrowing.','Perturb actomyosin without assuming all ectosomes depend on ARF6.',['muralidharan2009'],L('ecto',0)),
 S('Release','Extracellular','Membrane fission','Directly shed vesicle with no obligatory MVB step.','Show detachment and cargo delivery independent of endosomal origin.',[],L('ecto',1))],'exosome','#f4c47f'),
 armm:P('armm','ARRDC1 → TSG101 surface recruitment','An important ESCRT-linked ectosome case: reuse of endosomal machinery at a different membrane.',[
 S('Membrane recruitment','Plasma membrane','ARRDC1 PSAP · TSG101','ARRDC1 recruits TSG101 to the plasma membrane.','Test motif-dependent TSG101 recruitment.',['nabhan2012']),
 S('Reverse-topology scission','Plasma membrane','ESCRT · VPS4','Budding machinery pinches a vesicle directly outward.','Compare VPS4 perturbation to plasma membrane targeting.',['nabhan2012'],E('three')),
 S('Signal export','Extracellular','ARRDC1 and selected cargo','ARMMs are distinct from MVB-derived particles despite shared machinery.','Confirm late-endosomal marker/biogenesis differences.',['nabhan2012'],L('ecto',1))],'exosome','#dca6ff'),
 ciliary:P('ciliary','Ciliary membrane ectocytosis','Site selection is the ciliary or flagellar membrane, not an arbitrary patch of the parent cell.',[
 S('Ciliary targeting','Cilium / flagellum','Ciliary trafficking and receptors','Sort cargo into the specialized membrane domain.','Cilium-specific markers with direct imaging.',['wood2013']),
 S('Tip or shaft budding','Cilium','Context-specific cytoskeleton / membrane remodeling','A direct ectosome forms from the ciliary membrane.','Image continuity with the ciliary membrane.',['wood2013']),
 S('Local function','Extracellular space','Cargo enzymes / receptors','Released ectosomes can remodel surrounding material or signal.','Distinguish algae and mammalian examples.',['wood2013'])],'ectosome','#b8d6fc'),
 midbody:P('midbody','Cytokinetic bridge remnant','A remnant of cell division, not an endosomal ILV and not simply generic surface budding.',[
 S('Intercellular bridge','Dividing daughter cells','Centralspindlin · MKLP1/RACGAP1','Midbody organizes the cytokinetic bridge.','Image cytokinetic origin.',['rai2021']),
 S('Abscission','Bridge neck','ESCRT-III / CHMP4B','Bridge separation yields a midbody remnant.','Separate abscission machinery from subsequent remnant release.',['rai2021'],E('three')),
 S('Remnant uptake','Extracellular → neighbor','Phagocytic/endocytic uptake','Secreted remnants can be engulfed by nearby cells.','Use source tracing and distinguish large EV contamination.',['rai2021'])],'ectosome','#c9b4f4'),
 blebbisome:P('blebbisome','Live-cell retraction → motile blebbisome','Bulk cell-body-like extrusion containing organelles; the recent discovery does not establish a reproducing cell or universal pathway.',[
 S('Bulk cytoplasmic partition','Parent cell','Non-muscle myosin IIB · actomyosin','A large portion of cytoplasm retains mitochondria and other organelles.','Track organelles and verify absence of a definable nucleus.',['jeppesen2025']),
 S('Single retraction event','Plasma membrane / tether','Myosin IIB','Tether breaks as cell retracts. Tested CHMP2A/CHMP4B knockdowns did not reduce release.','Compare myosin IIB perturbation against tested ESCRT-III perturbations.',['jeppesen2025']),
 S('Cell-like activity','Extracellular blebbisome','Functional mitochondria · cytoskeleton','ATP-supported blebbing and motility persist in studied examples.','Measure mitochondrial potential, motility and survival separately.',['jeppesen2025']),
 S('Secondary EV interactions','Blebbisome endosomes / surface','MVB-associated and ectosomal cargo machinery','Released particles and EV uptake were reported in isolated blebbisomes.','Trace secondary vesicles and guard against parent-cell contamination.',['jeppesen2025'],E('release')),
 S('Clearance / apoptosis','Extracellular','Mitochondrial death programs','Blebbisomes can undergo apoptosis in tested conditions.','Do not equate cell-like behavior with reproduction or lineage.',['jeppesen2025'])],'migrasome','#ffae94'),
 migrasome:P('migrasome','Retraction-fiber formation → migracytosis','A migrating cell leaves thin fibers; discrete swellings form along them. Not a multivesicular endosome despite similar internal morphology.',[
 S('Cell migration','Cell–matrix interface','Adhesion · retraction fibers','A moving cell leaves stretched membrane tethers.','Track fiber and cell displacement.',['ma2015']),
 S('Local swelling','Retraction fiber','TSPAN4 · cholesterol-rich domains','Micrometre-scale bodies balloon along fibers.','Perturb tetraspanin domains; observe fiber-associated origin.',['zhao2019']),
 S('Release','Extracellular','Fiber rupture','Multiple swellings may be left behind.','Track detached migrasomes versus bulk cell blebs.',['ma2015']),
 S('Cargo fate','Local tissue','Context-specific recipient cells','Migracytosis can release cytoplasm and damaged mitochondria in selected models.','Quantify cargo and recipient fate, not just counts.',['jiao2021','jiang2019mig'])],'blebbisome','#b4e29d'),
 exopher:P('exopher','Stress-associated bulk extrusion','Exophers are organelle- and aggregate-bearing structures; neuronal, muscle and cardiac examples are not assumed to share all machinery.',[
 S('Stress / cargo selection','Parent cell','Proteostasis or organelle stress','Specific cargo is partitioned for clearance or transfer.','Compare stress-matched parent cells.',['melentijevic2017']),
 S('Extrusion','Plasma membrane','Cell-type-specific; incomplete mechanism','Large protrusion separates from donor.','Image membrane continuity and cargo selection.',['melentijevic2017']),
 S('Recipient handling','Adjacent tissue','Engulfment / degradation','Neighbors may clear material; persistent cargo may spread.','Trace cargo to degradation or secondary release.',['melentijevic2017'])],'blebbisome','#f3d392'),
 cardiac:P('cardiac','Cardiac exopher → macrophage clearance','In the murine heart, cardiomyocytes and resident macrophages cooperate in mitochondrial quality control.',[
 S('Mitochondrial quality stress','Cardiomyocyte','Autophagy machinery','Dysfunctional mitochondria partition into membranous export particles.','Measure source-cell mitochondrial quality.',['nicolasavila2020']),
 S('Exopher extrusion','Cardiomyocyte extracellular interface','Autophagy-related export','Cardiomyocytes eject organelle-rich material; enhanced under stress.','Image donor-to-recipient continuity.',['nicolasavila2020']),
 S('Macrophage clearance','Resident cardiac macrophage','MERTK','Phagocytic uptake and elimination of mitochondrial material.','MERTK deficiency and macrophage depletion distinguish clearance from secretion.',['nicolasavila2020'])],'exopher','#f3ad82'),
 muscle:P('muscle','Muscle exophers → reproductive provisioning','The C. elegans muscle example is tied to reproductive physiology, not merely neuronal waste disposal.',[
 S('Reproductive cue','Body-wall muscle','Embryo-dependent signaling','Exopher output varies in relation to reproduction.','Match reproductive stage.',['turek2021']),
 S('Muscle extrusion','Muscle membrane','Cell-specific extrusion machinery','Muscle exophers carry cellular material.','Track muscle source and distinguish from neuronal exophers.',['turek2021']),
 S('Provisioning','Recipient / reproductive tissues','Yolk-related material','Study links muscle exophers with reproductive fitness.','Measure provisioning and recipient fate directly.',['turek2021'])],'exopher','#f3d392'),
 apoptotic:P('apoptotic','Apoptotic disassembly → efferocytosis','Death-associated fragmentation, unlike living donor blebbisome release.',[
 S('Death initiation','Dying parent cell','Caspase pathways','Apoptotic signaling changes cellular architecture.','Confirm apoptosis, not nonspecific damage.',['atkinsmith2015']),
 S('Blebbing / apoptopodia','Plasma membrane','ROCK · PANX1 · XKR8 (context-specific)','Cell fragments and protrusions generate membrane-bound apoptotic bodies.','Trace apoptotic disassembly by imaging.',['atkinsmith2015']),
 S('Efferocytosis','Phagocyte','Phosphatidylserine recognition','Clear dying-cell fragments.','Distinguish receptor binding from engulfment and degradation.',[],{tab:'uptake',uptake:'ps-tim4'})],'blebbisome','#ec8caa'),

 platelet:P('platelet','Collagen cue → platelet microparticle → inflammatory signaling','Activated platelets release membrane particles; the immune effect below is a documented model-specific example.',[
 S('Platelet activation','Platelet membrane','Collagen / GPVI · Ca²⁺','Receptor activation changes membrane and cytoskeletal state.','Compare GPVI blockade and calcium-dependent responses.',['boilard2010']),
 S('Surface shedding','Platelet surface','TMEM16F and membrane remodeling (context)','Platelet microparticles bud outward; phosphatidylserine exposure can accompany activation.','Measure phosphatidylserine separately from particle counts.',['arraud2014'],L('ecto',0)),
 S('Inflammatory signal','Recipient tissue','IL-1','Platelet microparticles carrying IL-1 amplify inflammation in an arthritis model.','Separate cargo transfer from receptor engagement.',['boilard2010'],{tab:'uptake',uptake:'il1'})],'ectosome','#f4c47f'),
 rbc:P('rbc','Erythrocyte aging → membrane vesiculation','Red cells lack canonical endosomal machinery; storage-associated surface EVs are a membrane remodeling example.',[
 S('Membrane stress','Erythrocyte','Oxidative stress / membrane aging','Membrane damage and aging alter vesiculation.','Compare matched storage duration and hemolysis.',['thangaraju2021']),
 S('Surface shedding','Erythrocyte plasma membrane','Lipid and cytoskeletal remodeling','Membrane particles are shed without an MVB intermediate.','Distinguish vesicles from hemolytic fragments.',['thangaraju2021'],L('ecto',0)),
 S('Recognition / clearance','Circulation and phagocytes','Phosphatidylserine recognition','Surface phospholipid exposure can contribute to coagulation or clearance.','Measure PS exposure, coagulation and engulfment independently.',['thangaraju2021'],{tab:'uptake',uptake:'ps-tim4'})],'ectosome','#f4b88e'),
 matrix:P('matrix','Matrix vesicle → local mineral nucleation','A specialized extracellular mineralization compartment, not a generic delivery vesicle.',[
 S('Matrix-facing budding','Mineralizing cell','Annexins · TNAP · PHOSPHO1','Mineralization-associated membrane domains form vesicles.','Trace cell origin and examine enzyme localization.',['anderson2003']),
 S('Ion accumulation','Matrix vesicle','Ca²⁺ · phosphate · phosphatidylserine','Local ion and lipid interactions support initial mineral nucleation.','Measure intravesicular mineral and ion-dependent formation.',['anderson2003']),
 S('Matrix mineral growth','Extracellular matrix','TNAP / PHOSPHO1','Mineralization can extend into surrounding extracellular matrix.','Distinguish matrix deposition from recipient-cell uptake.',['anderson2003'])],'ectosome','#c5d5a7'),
 senescent:P('senescent','Senescence-associated sorting and paracrine signal','Selected senescent-cell studies report enhanced MVB/EV release and altered signaling cargo. The full sample is not a confirmed single biogenesis class.',[
 S('Donor cell state','Senescent cell','p53–TSAP6 in studied models','Senescence can alter secretory output and endosomal abundance.','Use senescence-matched cell counts and viability.',['lehmann2008'],E('early')),
 S('Altered cargo sorting','MVB / EV-associated proteins','PTP1B · EphA2 in tested context','Oxidative signaling can alter EphA2 sorting into EVs.','Measure cargo per particle and compare soluble SASP.',['takasugi2017','basisty2020'],E('zero')),
 S('Paracrine response','Recipient cell','EphA2 / ephrin-A1; IFITM3 in separate studies','Specific cargo-mediated effects have been reported.','Do not conflate distinct cargos, cell lines and outcomes.',['takasugi2017','borghesan2019'],{tab:'uptake',uptake:'epha2'})],'exosome','#eaaf89'),
 tau:P('tau','Microglial tau handling → EV-associated propagation','In experimental tauopathy, microglial EV secretion contributes to spread; no universal route is inferred for every tau-bearing particle.',[
 S('Tau uptake','Microglia','Phagocytic cargo uptake','Tau-bearing material enters microglia.','Track labeled tau and compare extracellular carryover.',['asai2015'],E('early')),
 S('Lipid-dependent route','Endosomal / secretory compartment','nSMase2 (SMPD3)','nSMase2 inhibition reduced tau propagation in a model; this is pathway support, not proof of every vesicle origin.','Compare vesicle output, tau content and cell viability.',['asai2015'],E('two','ceramide')),
 S('Recipient and propagation','Neuron / tissue','Uptake and tau seeding','Tau-bearing material can be released and propagate in tested systems.','Distinguish association, uptake, cytosolic seeding and functional propagation.',['asai2015','wang2017tau'],{tab:'uptake',uptake:'clathrin'})],'exosome','#e4a3b6'),
 bcell:P('bcell','B-cell MIIC/MVB → antigen-bearing EV','An endosomal antigen-presentation route; surface receptor binding can be functional without cargo escape.',[
 S('Antigen processing','MHC class II compartment','MHC II · endosomal processing','Antigenic peptide displays on MHC II in the endomembrane system.','Check peptide loading and compartment identity.',['raposo1996'],E('early')),
 S('ILV formation / MVB release','MIIC / multivesicular compartment','MHC II-bearing endosomal vesicles','Vesicles enter an MVB-like pathway and can be secreted.','Trace endosomal release instead of relying on MHC II marker alone.',['raposo1996'],E('release')),
 S('Antigen presentation','Recipient immune cell','Peptide–MHC II','Surface-associated antigen can influence immune cells.','Distinguish direct antigen presentation from uptake or transfer to another APC.',['raposo1996'])],'exosome','#bcace8'),
 oncosome:P('oncosome','Amoeboid tumor bleb → large oncosome','Non-apoptotic tumor-cell surface blebs are large EVs; similar shape does not prove blebbisome identity.',[
 S('Tumor surface mechanics','Amoeboid tumor cell','Cytoskeletal and membrane remodeling','Large blebs capture bulk tumor-cell contents.','Image donor condition and exclude apoptosis.',[]),
 S('Release','Plasma membrane','Context-specific fragmentation','Non-apoptotic large oncosome detaches.','Confirm size and direct origin.',[]),
 S('Tumor milieu','Recipient tissue','Tumor cargo','May alter neighboring cell responses.','Measure functional cargo transfer independently of uptake.',[])],'blebbisome','#e9a4c0'),
 mito:P('mito','Mitochondrial material export: unresolved routes','Mitochondrial origin or cargo does not uniquely specify how material crossed the cell surface. A double-membraned mitovesicle is not an entire mitochondrion.',[
 S('Mitochondrial selection','Mitochondrial membranes','Organelle quality-control machinery','Mitochondrial components may partition into vesicles or larger particles.','Verify outer vs inner membrane markers and morphology.',['dacunzo2021']),
 S('Cellular exit (unresolved)','Cellular export route','Potential organelle/endomembrane interfaces','A single universal route is not established for all mitochondrial material.','Trace export directly; do not assume an MVB intermediate.',['dacunzo2021']),
 S('Extracellular fate','Outside cell','Transfer or clearance','Mitochondrial material may remain functional or be degraded depending on the particle.','Distinguish respiration-competent organelles from small membrane fragments.',[])],'exopher','#f5ad69'),
 omv:P('omv','Bacterial outer-membrane vesiculation','Gram-negative bacterial envelope remodeling is distinct from the eukaryotic endosomal cascade.',[
 S('Envelope stress / composition','Outer membrane','Lipid asymmetry · envelope attachment','Local membrane properties favor budding.','Test lipid transport or envelope coupling.',['roier2016']),
 S('Outer-membrane bleb','Periplasm / outer membrane','Envelope remodeling','OMV lumen can sample periplasmic material.','Differentiate OMVs from lysis-derived or double-membrane particles.',['roier2016']),
 S('Release','Extracellular','OMV cargo','Transport bacterial membrane and soluble cargo.','Verify lipid/cargo identity and recipient effects.',[])],'archaea','#a8df95'),
 arc:P('arc','Arc capsid assembly → RNA transfer','A domesticated retrotransposon-derived protein provides a cargo-packaging mechanism, not a claim of universal viral EV ancestry.',[
 S('Capsid assembly','Neuronal cytosol','Arc Gag-like protein','Arc self-assembles into capsids.','Separate capsid formation from membrane enclosing.',['pastuzyn2018']),
 S('RNA loading','Arc capsid','Arc RNA','Arc RNA becomes associated with capsids.','Distinguish protected cargo from free RNA.',['pastuzyn2018']),
 S('Recipient transfer','Extracellular → recipient neuron','EV-associated Arc particles','RNA transfer and translation reported in studied context.','Functional translation reporter rather than mere uptake.',['pastuzyn2018'])],'exosome','#d7a9e8'),
 nonvesicular:P('nonvesicular','Non-vesicular extracellular particle','No established closed lipid bilayer; do not force an EV biogenesis or membrane-fusion model.',[
 S('Separate particle fraction','Extracellular sample','Particle-specific markers / chromatography','Identify non-vesicular material distinct from membrane EVs.','Use orthogonal fractionation and membrane tests.',['misev2023']),
 S('Cargo association','Extracellular','Protein / lipid-associated material','Cargo can co-isolate with vesicles without being enclosed.','Test protection and detergent sensitivity.',['misev2023']),
 S('Interpretation','Recipient assay','Unknown uptake / activity','A signal may be non-vesicular; assign function only with controls.','Exclude EV contamination and soluble factors.',['misev2023'])],'exosome','#a4afbd'),
 'plant-native':P('plant-native','Plant extracellular release into the apoplast','Plant cells have a cell wall and apoplast. The TET8-associated MVB route is an experimentally studied example, not a universal mechanism.',[
 S('Native source','Intact Arabidopsis or plant culture','Apoplastic wash / conditioned medium','Collect naturally released extracellular material under viability-controlled conditions.','Check cytosolic/chloroplast contamination and membrane structures.',['rutter2017','thieron2024']),
 S('Distinct vesicle populations','Apoplast and extracellular fractions','TET8, PEN1/PEN3, RIN4','Different marker populations respond differently to infection and stress.','Use high-resolution density gradients and single-particle colocalization; markers alone do not prove origin.',['koch2025']),
 S('Cross-kingdom effects','Arabidopsis–Botrytis interface','Fungal-growth and small-RNA readouts','Plant EV fractions were reported to alter fungal infection. RNA transport by TET8 EVs is contested.','Separate cargo enclosure, nonvesicular Argonaute-bound RNAs, and fungal phenotype.',['cai2018plant','koch2025'])],'exosome','#54b889'),
 'plant-food':P('plant-food','Plant food nanoparticle preparation: origin unresolved','Juicing, blending or homogenization can generate vesicles that were not extracellular in vivo; this is a sample route, not a proven membrane biogenesis route.',[
 S('Tissue processing','Plant material','Juice / homogenate preparation','Disrupt cells and recover heterogeneous membrane material.','Compare gently collected apoplastic fluid and disrupted tissue; document process.',['thieron2024']),
 S('Separation and identity','Particle preparation','Fractionation, microscopy, biochemical tests','Enrich lipid nanoparticles while excluding soluble and intracellular contaminants.','Verify bilayer, topology and cargo protection.',['thieron2024','misev2023']),
 S('Recipient experiment','Mouse intestinal models','Preparation-specific uptake and response','ELN preparations can interact with intestinal cells in experimental mice.','Distinguish intact transfer from metabolites, membrane fragments and soluble cargo; no human efficacy inference.',['mu2014'])],'plant','#88bf6f'),
 mixed:P('mixed','Source- or cargo-defined EV sample: route unresolved','This record identifies a source, condition, cargo, or preparation. It does not establish the origin of every particle.',[
 S('Source and context','Donor sample','Record-specific','Use the named source and condition as the starting point.','Verify donor/source and collection conditions.',['misev2023']),
 S('Biogenesis unresolved','Potential membrane pathways','Not assigned','Multiple routes may contribute; sizes and markers cannot resolve them alone.','Live imaging and compartment-specific perturbations.',['misev2023']),
 S('Fraction and cargo','Isolated preparation','Record-specific cargo classes','Distinguish enclosed cargo from surfaces and co-isolates.','Purity and detergent/protection controls.',['misev2023']),
 S('Recipient effects','Recipient assay','Study-specific','Product response does not itself demonstrate the source or cargo-entry route.','Separate contact, uptake, cytosolic exposure and functional delivery.',['misev2023'])],'exosome','#9aaec3')
};
const direct={
 exosome:'exosome','rab11-exo':'rab11','lc3-ev':'lc3',arc:'arc',exomere:'nonvesicular',supermere:'nonvesicular','small-ecto':'ectosome',microvesicle:'ectosome',armm:'armm',ciliary:'ciliary',midbody:'midbody','platelet-mp':'platelet','rbc-ev':'rbc',apoptotic:'apoptotic',oncosome:'oncosome',blebbisome:'blebbisome','exopher-neuron':'exopher','exopher-muscle':'muscle','exopher-cardiac':'cardiac',migrasome:'migrasome',mitovesicle:'mito','mito-ev':'mito','matrix-vesicle':'matrix','oncogene-mv':'ectosome',omv:'omv',lipoprotein:'nonvesicular'
};
const context={
 'exo-s':['mixed','AF4-separated subfraction; endosomal origin is not established by separation alone.'],
 'exo-l':['mixed','AF4-separated subfraction; endosomal origin is not established by separation alone.'],
 prostasome:['exosome','MVB-like storage and release described; not a universal canonical ESCRT assignment.'],
 'senescent-ev':['senescent','Some models show increased MVBs and TSAP6-associated secretion, not a single confirmed route across all senescent EVs.'],
 'dna-excretion-ev':['exosome','ALIX/RAB27 perturbation supports release in studied model; DNA association remains preparation- and assay-dependent.'],
 'tau-ev':['tau','nSMase2 perturbation supports a candidate endosomal/lipid-dependent route, not proof for every tau-bearing EV.'],
 'abeta-ev':['exosome','APP processing in endosomes supports an origin hypothesis; BACE1 does not by itself prove EV origin.'],
 'asyn-ev':['exosome','Calcium-dependent secretion is reported; endosomal route is context dependent.'],
 'prion-ev':['exosome','MVB-associated route reported; source and cargo form matter.'],
 'als-ev':['exosome','TDP-43 cargo export via EVs studied; the exact subset is unresolved.'],
 'dc-exo':['exosome','MVB-associated release from dendritic cells has direct support in selected studies.'],
 'bcell-exo':['bcell','MIIC/MVB release is reported in B cells; antigen presentation is distinct from cytosolic delivery.'],
 'tcell-ev':['exosome','Synapse-directed MVB fusion is reported in selected T-cell contexts.'],
 'oligo-exo':['exosome','MVB-associated oligodendrocyte EV release characterized in a model.'],
 'drug-export':['exosome','MVB-related export described in selected drug-resistance studies; not general chemotherapy clearance.']
};
export const routeForRecord=id=>{
 // Keep pathway presentation and classification grades consistent: assigning a
 // teaching route is not enough to establish direct origin, and a non-EV
 // nanoparticle cannot receive a membrane-budding grade.
 if(['exomere','supermere','lipoprotein'].includes(id))return {id:'nonvesicular',level:'Non-EV entity',note:'No EV membrane origin is assigned; inspect particle identity and co-isolation controls.'};
 if(id==='plant-apoplast')return {id:'plant-native',level:'Context-dependent analogy',note:'Native extracellular release is supported, but subcellular origin is heterogeneous. TET8 models do not establish all plant EV biogenesis.'};
 if(id==='plant-eln')return {id:'plant-food',level:'Origin unresolved',note:'A food-derived particle fraction is not evidence of natural extracellular release; tissue processing can create new vesicles.'};
 if(id==='arc')return {id:'arc',level:'Origin unresolved',note:'The Arc capsid and transfer experiment concern cargo; its enclosing membrane route is unresolved.'};
 if(id==='lc3-ev')return {id:'lc3',level:'Context-dependent analogy',note:'LC3-associated cargo sorting is not proof of a unique membrane exit route.'};
 if(id==='rbc-ev')return {id:'rbc',level:'Context-dependent analogy',note:'Surface shedding is a plausible route in mature erythrocytes; the indexed review is not a checked primary origin experiment.'};
 if(id==='matrix-vesicle')return {id:'matrix',level:'Context-dependent analogy',note:'Mineralizing matrix vesicles are discussed in the indexed review; the primary origin experiment is not audited.'};
 if(id==='oncogene-mv')return {id:'ectosome',level:'Context-dependent analogy',note:'EGFRvIII cargo transfer is supported, but direct membrane origin tracking has not been audited for this record.'};
 if(direct[id])return {id:direct[id],level:['mitovesicle','mito-ev'].includes(id)?'Partial mechanism':'Origin-linked example',note:['mitovesicle','mito-ev'].includes(id)?'Mitochondrial association is characterized; the complete cellular exit route is unresolved.':'Mechanism is anchored to the named class or specific model, not asserted for every biological sample.'};
 if(context[id])return {id:context[id][0],level:context[id][0]==='mixed'?'Origin unresolved':'Context-dependent analogy',note:context[id][1]};
 return {id:'mixed',level:'Origin unresolved',note:'The record is source-, cargo-, preparation- or product-defined. No single biogenesis is assigned.'};
};
export const href=(ev,opts={})=>'?'+new URLSearchParams({tab:opts.tab||'atlas',ev,...Object.fromEntries(Object.entries(opts).filter(([k,v])=>k!=='tab'&&v!==undefined&&v!==null))}).toString();
export const comparisonFor=(id)=>{
 const p=routeForRecord(id),c=conceptForRecord(id),r=routes[p.id];return {tab:'relationships',a:c,b:r.comparison===c?'exosome':r.comparison};
};
export const lifecycleFor=id=>({exosome:'mvb',rab11:'rab11',lc3:'lc3',ectosome:'ecto',armm:'ecto',ciliary:'ecto',platelet:'ecto',rbc:'ecto',matrix:'ecto',senescent:'mvb',tau:'mvb',bcell:'mvb'})[routeForRecord(id).id]||null;
export const suggestedEndosome=id=>({exosome:'zero',lc3:'two',rab11:'recycle',armm:'three',midbody:'three',blebbisome:'release',senescent:'zero',tau:'two',bcell:'release'})[routeForRecord(id).id]||null;
export const pathRouteIds=Object.keys(routes);

export const recordsForStage=(records,stage)=>records.flatMap(v=>{const p=routeForRecord(v.id);return routes[p.id].steps.flatMap((s,i)=>s.link?.tab==='endosome'&&s.link.stage===stage?[{v,p,step:i,title:s.title}]:[])});
