// Claim-specific, conservative atlas coding. "Not established" means this curated
// record does not establish the claim, not a negative result or total literature review.
// No summed score: each assay answers a different biological question.
export const evidenceGates=[
 ["fraction","Particle characterization","EV-containing preparation or physical separation documented"],
 ["movement","Movement / uptake","Donor-associated signal seen in recipient; label ≠ intact EV"],
 ["response","Recipient response","Measured phenotype / expression / defined biological output"],
 ["dependence","EV contribution","Perturbation, depletion or add-back supports specific EV contribution"],
 ["mechanism","Specific molecular mechanism","Cargo or receptor examined with intervention, not just correlation"],
 ["origin","Unique biogenesis","Specific endosomal / plasma membrane origin demonstrated in the tested preparation"],
];
const p=(detail)=>({state:"partial",detail}), s=(detail)=>({state:"shown",detail}), n=(detail)=>({state:"unresolved",detail}), x=(detail)=>({state:"negative",detail}), z=(detail)=>({state:"not-applicable",detail});
export const gates={
 "gut-liver":[s("Intestinal EV-enriched preparation tested."),p("Chip exchange and isolated fraction exposure, not intact particle tracking through all stages."),s("Hepatic differentiation and functional readouts."),p("Fraction transfer supports a contribution; sole mediation unresolved."),p("miR-371–373/RPS6KA2 mechanism reported with complementary experiments."),n("Endosomal origin not uniquely established.")],
 "ad-wt":[s("Small EV fraction characterized by ultrastructure/proteomics."),p("Donor endosomal membrane label and recipient Aβ, not proof of intact carrier."),s("Recipient Aβ accumulation."),n("Soluble Aβ and other routes not excluded."),p("Separate Aβ binding and EV profiling; causal cargo transfer unresolved."),n("Specific endosomal vesicle origin not resolved.")],
 "gut-immune":[s("Intestinal EV-enriched samples characterized."),p("Fluorescent lipid signal in recipient immune cells."),s("LPS response and cytokines measured."),p("Isolated fraction effect and donor morphine contrast."),p("let-7 pathway implicated; exact intact EV delivery not demonstrated."),n("Subtype unresolved.")],
 "kidney-development":[s("UB EV-enriched preparation and marker assays."),p("Labeled material tracked in nephrogenic zone."),s("Recipient survival and nephrogenic phenotype."),s("RalA/B loss plus partial EV add-back rescue."),n("Individual causal molecular cargo unresolved."),n("No unique particle-origin proof.")],
 "msc-kidney-liver":[s("MSC small EV preparation."),p("PKH67 accumulation, not intact EV proof."),s("Renal recovery after injury."),p("Externally supplied EV fraction; endogenous communication not tested."),n("No cargo-specific transport mechanism established."),n("No unique subtype assignment.")],
 "tspan6-intestine":[s("Conditioned-medium differential centrifugation and particle characterization."),n("EV surface signaling need not require internalization; no recipient cargo delivery established here."),s("Organoid survival and EGFR pathway."),s("WT rescue in co-culture and loss of support after fraction depletion."),s("TGF-α neutralization, genetic donor contrast, and syntenin-linked interaction evidence."),n("Proposed MVB model, not definitive particle-origin proof.")],
 "retina-progenitor":[s("NTA/imaging and small RNA profiling."),p("Fluorescent membrane and RNA-associated material, not intact cargo functionality."),s("Recipient RNA-seq after 96 h of day-42 EV preparation treatment."),p("Fraction exposure; no route-specific depletion/add-back in this curated result."),p("Predicted miRNA-target overlap and measured expression, not single-miRNA causality."),n("Heterogeneous sample, origin not uniquely established.")],
 "spinal-pattern":[s("NTA and marker characterization."),p("Limited recipient penetration seen at 24 h; transport depends on conditions."),s("Recipient patterning gene expression measured at day 18."),p("EV fraction supplied; spontaneous inter-organoid signaling not established."),n("Specific causal cargo not established."),n("Particle size does not resolve biogenesis.")],
 "glioma-cortex":[s("SEC EV preparation and NTA."),s("Integrated tissue GFP transfer observed."),n("Reporter transfer is not a functional phenotypic outcome."),x("No detectable GFP transfer with purified EVs, conditioned medium or transwell; integrated positive control."),n("Multiple transfer mechanisms remain plausible."),n("Specific EV origin unresolved.")],
 "brain-matrix":[s("Matrix / medium fractions profiled."),z("No separate recipient organoid studied."),p("Separate in vitro injury model response, not tissue-to-tissue transfer."),n("No isolated causal role in organoid signaling established."),n("Cargo enrichment not a mechanism by itself."),n("Retention and release are not biogenesis classes.")],
};
export const gateStates={
 shown:{name:"Measured support",color:"#148271",symbol:"✓"},
 partial:{name:"Partial / indirect",color:"#a96715",symbol:"◐"},
 unresolved:{name:"Not established",color:"#65798c",symbol:"—"},
 negative:{name:"Negative tested condition",color:"#b64b62",symbol:"×"},
 "not-applicable":{name:"Not applicable",color:"#8b879d",symbol:"·"},
};
// Numeric results are taken from text/caption; no approximate bar-digitization.
export const numericPanels={
 "tspan6-intestine":[
 {title:"TGF-α in conditioned medium",unit:"pg/mL · mean ± SEM",source:"Andrijes et al. 2021, Fig. 4A/B; text",rows:[
 {label:"WT",mean:23.3,sem:12.7},{label:"Tspan6-null",mean:293.1,sem:15.5}
 ],note:"n = 2 per ELISA comparison in the figure caption; Tspan6-null/WT mean ratio ≈12.6×. Separate APCmin/+ comparison below."},
 {title:"APCmin/+ background",unit:"pg/mL · mean ± SEM",source:"Andrijes et al. 2021, Fig. 4B; text",rows:[
 {label:"APCmin/+",mean:.09,sem:.01},{label:"APCmin/+; Tspan6-null",mean:49.8,sem:.4},{label:"EV-depleted medium",upper:.05}
 ],note:"After EV depletion, TGF-α was below 0.05 pg/mL; the open marker is an upper limit, not zero. Small n and near-detection-limit baseline make the fold ratio unstable."}
 ],
 "spinal-pattern":[{title:"Representative NTA modal diameter",unit:"nm · mode (article text)",source:"Chen et al. 2026, Fig. 2E",rows:[{label:"Static",mean:278},{label:"Rocker",mean:294},{label:"Vertical-wheel",mean:210}],note:"These are reported mode sizes, not purified exosome diameters. Rocker condition yielded roughly 5–6× more EVs per organoid than static (Fig. 2Fiii)."}],
};
export const gliomaConditions=[
 ["Integrated tumor + organoid","detected","Positive integrated-control context"],
 ["Purified EV addition","not-detected","50 µL of 1.6×10¹¹ particles/mL per addition"],
 ["Conditioned medium","not-detected","Filtered conditioned medium at 1:2 ratio with culture medium"],
 ["Transwell","not-detected","0.4 µm pores; physical contact restricted"],
];
