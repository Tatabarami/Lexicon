/* Lexicon 12 — independent assessment engine. Curated families, no arbitrary distractors. */
(function(){
"use strict";
const N=10;
const FAMILIES={"python":[["source-code","source-characters","token","bytecode","character","code-point"],["tokenizer","parser","lexical-analysis","parsing","compilation","interpreter"],["encoding","encoding-declaration","decoding","unicode","ascii","utf-8","code-point"],["logical-line","physical-line","indentation","whitespace","comment","code-block","suite"],["identifier","keyword","literal","delimiter","escape-sequence","token"],["string-literal","raw-string-literal","formatted-string-literal","literal","escape-sequence","string-formatting"],["statement","simple-statement","compound-statement","expression","evaluation","code-block","suite"],["interpreter","interactive-mode","script","compilation","bytecode","runtime"],["name-binding","namespace","scope","name-resolution","assignment","object-reference"],["local-scope","global-scope","enclosing-scope","free-variable","local-variable","global-variable"],["side-effect","return-value","assignment","function-call","evaluation","object-identity"],["call-stack","recursion","function-call","runtime","garbage-collection"],["object","value","type","data-type","object-identity","object-reference","attribute"],["mutability","mutable-object","immutable-object","hashable","aliasing","object-identity"],["dynamic-typing","duck-typing","type-conversion","truth-value","type-annotation","data-type"],["boolean","integer","floating-point-number","string","bytes","truth-value"],["container","sequence","mapping","list","tuple","dictionary","set"],["key","key-value-pair","index","negative-indexing","subscription","slicing","membership"],["slicing","concatenation","membership","subscription","unpacking","type-conversion"],["aliasing","shallow-copy","deep-copy","object-reference","mutability","object-identity"],["operator","operand","arithmetic-operator","comparison-operator","boolean-operator","identity-operator","membership-operator"],["operator-precedence","short-circuit-evaluation","conditional-expression","boolean-operator","comparison-operator"],["assignment","assignment-statement","augmented-assignment","unpacking","name-binding"],["conditional-expression","attribute-reference","function-call","subscription","slicing"],["control-flow","condition","conditional-statement","loop","iteration","nested-loop"],["function","function-definition","function-signature","function-body","docstring","lambda-expression"],["function-argument","parameter","positional-argument","keyword-argument","default-argument-value","parameter-binding"],["positional-only-parameter","keyword-only-parameter","argument-unpacking","parameter-binding","default-argument-value","positional-argument","keyword-argument"],["return-value","return-statement","function-call","side-effect","function-body"],["callable","lambda-expression","higher-order-function","nested-function","closure","decorator"],["iterable","iterator","iterator-protocol","generator","generator-function","lazy-evaluation"],["list-comprehension","set-comprehension","dictionary-comprehension","generator","loop","iteration"],["object-oriented-programming","class","instance","instantiation","constructor","inheritance"],["instance-variable","class-variable","instance-attribute","class-attribute","property","method"],["method","bound-method","class-method","static-method","property","special-method"],["inheritance","base-class","subclass","method-overriding","polymorphism","special-method"],["error","syntax-error","exception","exception-handling","exception-propagation","exception-handler","traceback","assertion"],["context-manager","exception-handling","exception-handler","file-object","garbage-collection"],["module","package","library","standard-library","import-system","import-statement","dependency","virtual-environment"],["input","output","file-object","file-path","serialization","string-formatting","format-specification"],["regular-expression","pattern","character-class","capturing-group","escape-sequence","string-literal"],["debugging","unit-test","assertion","traceback","syntax-error","exception"]],"olfato":[["olf-odorant","olf-volatile-organic-compound","olf-functional-group","olf-molecular-structure","olf-molar-mass","olf-polarity"],["olf-polarity","olf-hydrogen-bond","olf-hydrophobicity","olf-solubility","olf-vapour-pressure","olf-partition-coefficient"],["olf-isomerism","olf-chirality","olf-enantiomer","olf-molecular-structure","olf-functional-group"],["olf-terpene","olf-terpenoid","olf-monoterpene","olf-sesquiterpene","olf-limonene","olf-linalool","olf-geosmin"],["olf-alcohol","olf-aldehyde","olf-ketone","olf-carbonyl-group","olf-carboxylic-acid","olf-ester","olf-lactone","olf-ether","olf-phenol"],["olf-thiol","olf-sulfide","olf-pyrazine","olf-furan","olf-phenol","olf-ether","olf-aldehyde"],["olf-limonene","olf-linalool","olf-eugenol","olf-vanillin","olf-isoamyl-acetate","olf-hexanal","olf-geosmin"],["olf-volatility","olf-vapour-pressure","olf-headspace","olf-boiling-point","olf-partial-pressure","olf-temperature"],["olf-solubility","olf-partition-coefficient","olf-henry-s-law","olf-raoult-s-law","olf-activity-coefficient","olf-chemical-equilibrium"],["olf-diffusion","olf-diffusion-coefficient","olf-mass-transfer","olf-extraction","olf-extraction-kinetics","olf-evaporation"],["olf-viscosity","olf-temperature","olf-solvent","olf-ethanol-water-mixture","olf-surface-area","olf-matrix-effect","olf-emulsion","olf-ph"],["olf-oxidation","olf-hydrolysis","olf-thermal-degradation","olf-maillard-reaction","olf-caramelization","olf-fermentation"],["olf-orthonasal-olfaction","olf-retronasal-olfaction","olf-sniffing","olf-chemoreception","olf-trigeminal-sensation","olf-signal-transduction"],["olf-olfactory-epithelium","olf-olfactory-mucus","olf-olfactory-sensory-neuron","olf-olfactory-cilia","olf-olfactory-nerve","olf-cribriform-plate"],["olf-olfactory-receptor","olf-gpcr","olf-ligand","olf-receptor-binding","olf-g-protein","olf-agonist","olf-antagonist"],["olf-g-protein","olf-adenylyl-cyclase","olf-cyclic-amp","olf-cng-channel","olf-depolarization","olf-action-potential","olf-signal-transduction"],["olf-sustentacular-cell","olf-basal-cell","olf-olfactory-sensory-neuron","olf-olfactory-cilia","olf-olfactory-receptor"],["olf-olfactory-bulb","olf-glomerulus","olf-mitral-cell","olf-tufted-cell","olf-granule-cell","olf-periglomerular-cell"],["olf-combinatorial-coding","olf-neural-coding","olf-neural-representation","olf-temporal-coding","olf-population-coding","olf-pattern-separation","olf-pattern-completion"],["olf-piriform-cortex","olf-orbitofrontal-cortex","olf-amygdala","olf-olfactory-tubercle","olf-entorhinal-cortex","olf-hippocampus"],["olf-neural-plasticity","olf-lateral-inhibition","olf-pattern-separation","olf-pattern-completion","olf-olfactory-memory","olf-olfactory-learning","olf-synapse","olf-reward"],["olf-detection-threshold","olf-recognition-threshold","olf-just-noticeable-difference","olf-odour-activity-value","olf-sensory-discrimination","olf-psychometric-function"],["olf-odour-intensity","olf-odour-quality","olf-odour-activity-value","olf-concentration","olf-hedonic-valence","olf-olfactory-familiarity"],["olf-olfactory-adaptation","olf-habituation","olf-perceptual-masking","olf-mixture-suppression","olf-sensory-synergy"],["olf-crossmodal-perception","olf-trigeminal-sensation","olf-configural-perception","olf-elemental-perception","olf-unimodal-perception","olf-olfactory-mixture"],["olf-olfactory-identification","olf-olfactory-familiarity","olf-anosmia","olf-hyposmia","olf-recognition-threshold","olf-sensory-discrimination"],["olf-aroma-type","olf-aroma-descriptor","olf-aroma-profile","olf-aroma-wheel","olf-key-odorant","olf-aroma-reference","olf-sensory-lexicon"],["olf-floral","olf-fruity","olf-citrus","olf-green","olf-vegetal","olf-herbal","olf-woody"],["olf-spicy","olf-roasted","olf-sulphurous","olf-caramellic","olf-nutty","olf-cheesy","olf-animalic","olf-chemical","olf-earthy","olf-smoky","olf-off-flavour"],["olf-gas-chromatography","olf-mass-spectrometry","olf-gas-chromatography-mass-spectrometry","olf-gas-chromatography-olfactometry","olf-solid-phase-microextraction"],["olf-retention-time","olf-retention-index","olf-chromatogram","olf-mass-spectrum","olf-compound-identification","olf-detection-limit"],["olf-quantification","olf-calibration-curve","olf-internal-standard","olf-detection-limit","olf-retention-index","olf-compound-identification"],["olf-sensory-evaluation","olf-descriptive-analysis","olf-triangle-test","olf-sensomics","olf-aroma-reconstitution","olf-omission-experiment"],["olf-foodpairing-hypothesis","olf-molecular-similarity","olf-aromatic-similarity","olf-flavour-network","olf-flavour-compatibility","olf-aromatic-complexity"],["olf-flavour-release","olf-multisensory-integration","olf-flavour-perception","olf-ingredient-matrix","olf-taste","olf-texture","olf-aroma-balance","olf-sensory-contrast"]],"italiano":[["it-accorgersi","it-badare","it-guardare","it-scoprire","it-fraintendere","it-imbattersi"],["it-andarsene","it-avvicinarsi","it-scappare","it-rimanere","it-raggiungere","it-spostare","it-salire","it-scendere"],["it-arrangiarsi","it-farcela","it-riuscire","it-cavarsela","it-osare","it-metterci","it-provare"],["it-beccare","it-cogliere","it-raccogliere","it-rubare","it-ottenere","it-prestare","it-consegnare"],["it-buttare","it-mollare","it-lasciare","it-togliere","it-nascondere","it-infilare","it-lanciare","it-sprecare"],["it-chiedere","it-convincere","it-fingere","it-ingannare","it-litigare","it-scherzare","it-fraintendere"],["it-compiere","it-svolgere","it-mantenere","it-smettere","it-rimandare","it-disdire","it-stancarsi"],["it-dimenticare","it-imparare","it-scegliere","it-perdere","it-scoprire","it-mancare"],["it-incassare","it-ottenere","it-prestare","it-rendere","it-rubare","it-consegnare"],["it-prendersela","it-litigare","it-scherzare","it-fingere","it-convincere","it-ingannare"],["it-abbaglio","it-sbaglio","it-disguido","it-dubbio","it-fraintendimento","it-dispetto","it-colpa"],["it-accenno","it-avviso","it-chiacchiera","it-barzelletta","it-dicitura","it-avvertenza"],["it-affare","it-faccenda","it-compito","it-lavoro","it-favore","it-bisogno","it-congedo"],["it-ansia","it-attesa","it-fretta","it-fastidio","it-disgusto","it-dispetto","it-bisogno"],["it-appuntamento","it-attesa","it-fermata","it-gita","it-ingresso","it-congedo"],["it-bagaglio","it-borsa","it-biglietto","it-scontrino","it-pegno","it-foglio","it-pagella"],["it-dintorni","it-fermata","it-incrocio","it-ingresso","it-marciapiede","it-panchina","it-negozio"],["it-guasto","it-disguido","it-sbaglio","it-abbaglio","it-fraintendimento"],["it-affollato","it-pieno","it-vuoto","it-scarso","it-stretto","it-ingombrante"],["it-allegro","it-arrabbiato","it-imbarazzato","it-distratto","it-noioso","it-pigro"],["it-asciutto","it-bagnato","it-ghiacciato","it-sporco","it-morbido","it-leggero"],["it-avaro","it-furbo","it-pigro","it-sbrigativo","it-distratto","it-avveduto"],["it-brutto","it-comodo","it-faticoso","it-noioso","it-ingombrante","it-leggero","it-lontano"],["it-addirittura","it-affatto","it-assai","it-davvero","it-mica","it-appena","it-piuttosto"],["it-allora","it-appena","it-finora","it-gia","it-ormai","it-spesso","it-stamattina"],["it-appunto","it-ecco","it-dunque","it-insomma","it-inoltre","it-invece","it-magari","it-comunque"],["it-eppure","it-invece","it-piuttosto","it-purtroppo","it-comunque","it-insomma"],["it-accertare","it-desumere","it-discernere","it-evincere","it-riscontrare","it-intendere"],["it-affermare","it-argomentare","it-obiettare","it-confutare","it-contraddire","it-ribadire","it-smentire"],["it-assumere","it-attribuire","it-implicare","it-sussistere","it-emergere","it-palesare"],["it-adoperare","it-avvalersi","it-attenersi","it-prescindere","it-eludere","it-inficiare"],["it-chiarire","it-circoscrivere","it-focalizzare","it-discernere","it-palesare","it-intendere"],["it-conseguire","it-assumere","it-attribuire","it-deporre","it-emergere","it-riscontrare"],["it-accertamento","it-attendibilita","it-riscontro","it-congettura","it-esito","it-disamina"],["it-assunto","it-congettura","it-corollario","it-nesso","it-contesto","it-ottica","it-pretesa"],["it-acume","it-attinenza","it-attendibilita","it-fabbisogno","it-pretesa","it-nesso"],["it-dibattito","it-disamina","it-svolgimento","it-esito","it-accertamento","it-fraintendimento"],["it-attinente","it-cogente","it-controverso","it-dovuto","it-imprescindibile","it-pregnante"],["it-avveduto","it-elusivo","it-erroneo","it-inattendibile","it-plausibile","it-spurio"],["it-esaustivo","it-inconfutabile","it-univoco","it-controverso","it-plausibile","it-cogente"],["it-altresi","it-benche","it-giacche","it-laddove","it-peraltro","it-purche","it-semmai"],["it-ciononostante","it-nondimeno","it-tuttavia","it-benche","it-giacche","it-purche","it-semmai","it-laddove"]],"filosofia":[["fil-percepcao-veridica","fil-ilusao","fil-alucinacao","fil-aparencia","fil-sensacao","fil-experiencia-perceptiva"],["fil-carater-fenomenal","fil-qualia","fil-intencionalidade","fil-transparencia-da-experiencia","fil-conteudo-perceptivo"],["fil-realismo-ingenuo","fil-realismo-indireto","fil-fenomenalismo","fil-representacionalismo","fil-teoria-adverbial","fil-dados-sensoriais","fil-disjuntivismo"],["fil-realismo-direto","fil-realismo-indireto","fil-teoria-causal-da-percepcao","fil-representacionalismo","fil-fenomenalismo","fil-teoria-adverbial"],["fil-argumento-da-ilusao","fil-argumento-da-alucinacao","fil-argumento-do-fator-comum","fil-teoria-causal-da-percepcao","fil-disjuntivismo","fil-ontologia-da-percepcao"],["fil-qualidades-primarias","fil-qualidades-secundarias","fil-percepcao-da-cor","fil-qualidade-olfativa","fil-percepcao-de-propriedades-de-baixo-nivel"],["fil-conhecimento-perceptivo","fil-evidencia-perceptiva","fil-justificacao-perceptiva","fil-ceticismo-perceptivo","fil-disjuntivismo-epistemico"],["fil-fundacionalismo","fil-coerentismo","fil-confiabilismo","fil-dogmatismo-perceptivo","fil-mito-do-dado","fil-disjuntivismo-epistemico","fil-ceticismo-perceptivo"],["fil-conteudo-perceptivo","fil-conteudo-conceitual","fil-conteudo-nao-conceitual","fil-conteudo-proposicional","fil-conteudo-nao-proposicional","fil-condicoes-de-correcao"],["fil-granularidade-fenomenal","fil-conteudo-nao-conceitual","fil-percepcao-de-propriedades-de-alto-nivel","fil-percepcao-de-propriedades-de-baixo-nivel","fil-conteudo-conceitual","fil-aprendizagem-perceptiva"],["fil-corpo-vivido","fil-imagem-corporal","fil-esquema-corporal","fil-intencionalidade-motora","fil-propriocepcao","fil-percepcao-haptica"],["fil-horizonte-perceptivo","fil-adumbracao-abschattung","fil-noese","fil-noema","fil-epoche","fil-reducao-fenomenologica","fil-mundo-da-vida-lebenswelt"],["fil-modalidade-sensorial","fil-individuacao-dos-sentidos","fil-sensiveis-proprios","fil-sensiveis-comuns","fil-substituicao-sensorial"],["fil-propriocepcao","fil-interocepcao","fil-percepcao-haptica","fil-percepcao-da-cor","fil-substituicao-sensorial","fil-modalidade-sensorial"],["fil-integracao-multissensorial","fil-correspondencia-transmodal","fil-conflito-intersensorial","fil-dominancia-sensorial","fil-vinculacao-sensorial-sensory-binding","fil-inferencia-causal-multissensorial","fil-unidade-multissensorial","fil-sinestesia"],["fil-objeto-olfativo","fil-qualidade-olfativa","fil-espaco-olfativo","fil-intencionalidade-olfativa","fil-conteudo-olfativo","fil-carater-fenomenal-do-cheiro"],["fil-identidade-do-odor","fil-constancia-olfativa","fil-similaridade-olfativa","fil-qualidade-olfativa","fil-espaco-olfativo","fil-percepcao-olfativa-ativa"],["fil-penetracao-cognitiva","fil-impenetrabilidade-cognitiva","fil-modularidade-da-mente","fil-atencao-perceptiva","fil-aprendizagem-perceptiva"],["fil-inferencia-inconsciente","fil-processamento-preditivo","fil-erro-de-previsao","fil-inferencia-ativa","fil-affordance","fil-enativismo"],["fil-relatividade-linguistica","fil-categorizacao-perceptiva","fil-percepcao-categorial","fil-rotulacao-verbal","fil-expertise-perceptiva","fil-aprendizagem-perceptiva"],["fil-intersubjetividade-perceptiva","fil-acesso-introspectivo","fil-transparencia-da-experiencia","fil-carater-fenomenal","fil-mundo-da-vida-lebenswelt"],["fil-empirismo","fil-racionalismo","fil-idealismo-transcendental","fil-idealismo-imaterialista","fil-fenomenalismo","fil-pragmatismo"],["fil-fenomenologia","fil-fenomenologia-existencial","fil-filosofia-analitica","fil-pragmatismo","fil-psicologia-da-gestalt","fil-psicologia-ecologica"],["fil-psicologia-da-gestalt","fil-psicologia-ecologica","fil-cognitivismo","fil-cognicao-incorporada","fil-enativismo","fil-processamento-preditivo"]]};
const MODES={general:"Geral",category:"Por categoria",weakness:"Fragilidades",review:"Revisão de estudados"};
const correct=a=>a.id===a.chosenId;
const idOk=x=>typeof x==="string"&&/^[a-z0-9-]+$/.test(x)&&x.length<=300;
const textOk=(x,max)=>typeof x==="string"&&x.trim().length>0&&x.length<=max;
const obj=x=>x&&typeof x==="object"&&!Array.isArray(x);
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
const stop=new Set("a o as os de da do das dos em no na nos nas para por com que se ou e um uma uns umas ao aos à é ser são mais menos como entre pelo pela sua seu suas seus sobre sem sob onde quando qual aquilo algo mesma mesmo".split(" "));
const words=s=>new Set(norm(s).split(" ").filter(t=>t.length>2&&!stop.has(t)));
function overlap(a,b){const x=words(a),y=words(b);let n=0;for(const t of x)if(y.has(t))n++;return n/Math.max(1,Math.min(x.size,y.size));}
function shuffle(xs,rng=Math.random){const a=xs.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function visibleQuestion(c){return window.LexiconLearning.questionText(c);}
function containsPhrase(s,phrase){return !!phrase&&(" "+s+" ").includes(" "+phrase+" ");}
// For short translations, shared gloss phrases can make otherwise plausible distractors valid answers.
// Avoid close synonyms and near-identical technical definitions rather than guess a distinction.
function ambiguous(a,b,workspace){
 const x=norm(visibleQuestion(a)),y=norm(visibleQuestion(b));
 if(!x||!y||x===y)return true;
 if(workspace==="italiano"){
  const gl=s=>s.split(/[,;/]|\bou\b/).map(p=>norm(p.replace(/\([^)]*\)/g,""))).filter(Boolean);
  const ax=gl(a.definition),by=gl(b.definition);
  if(ax.some(p=>by.some(q=>p===q||containsPhrase(p,q)||containsPhrase(q,p))))return true;
  if(overlap(x,y)>=.68)return true;
 }else if(overlap(x,y)>=.85)return true;
 return false;
}
// Explicitly avoid these ambiguous pairs with currently published short definitions.
const EXCLUDED=[
["fil-realismo-direto", "fil-realismo-ingenuo"],
["fil-qualia", "fil-carater-fenomenal"],
["fil-intencionalidade", "fil-intencionalidade-olfativa"],
["fil-conteudo-perceptivo", "fil-conteudo-olfativo"],
["fil-carater-fenomenal", "fil-carater-fenomenal-do-cheiro"],
["fil-fenomenologia", "fil-fenomenologia-existencial"],
["fil-cognicao-incorporada", "fil-enativismo"],
["fil-integracao-multissensorial", "fil-unidade-multissensorial"],
["fil-qualidades-secundarias", "fil-qualidade-olfativa"],
 ["function-argument","parameter"],["grammar","syntax"],["assignment","assignment-statement"],
 ["olf-mitral-cell","olf-tufted-cell"],["olf-neural-coding","olf-neural-representation"],
 ["it-arrangiarsi","it-cavarsela"],["it-farcela","it-riuscire"],["it-desumere","it-evincere"],
 ["it-ciononostante","it-nondimeno"],["it-ciononostante","it-tuttavia"],["it-nondimeno","it-tuttavia"],
 ["it-inoltre","it-altresi"],["it-eppure","it-tuttavia"],["it-affare","it-faccenda"]
];
const blocked=new Set(EXCLUDED.map(p=>p.slice().sort().join("|")));
function familyMap(workspace){const map=new Map();for(const group of FAMILIES[workspace]||[]){for(const id of group){if(!map.has(id))map.set(id,new Set());for(const other of group)if(other!==id)map.get(id).add(other);}}return map;}
function questionBank(workspace,concepts,comparisons=[]){
 const byId=new Map(concepts.filter(c=>textOk(c.term,500)&&textOk(c.definition,8000)).map(c=>[c.id,c]));
 const families=familyMap(workspace),pairMap=new Map();
 for(const r of comparisons){if(!byId.has(r.a)||!byId.has(r.b))continue;for(const [a,b] of [[r.a,r.b],[r.b,r.a]]){if(!pairMap.has(a))pairMap.set(a,new Map());pairMap.get(a).set(b,["differential","opposition"].includes(r.kind)?5:3);}}
 const out=[];
 for(const a of byId.values()){
  const definition=visibleQuestion(a),prompt=norm(definition),name=norm(a.term);
  const aliases=[name,norm(a.englishTerm),norm(a.translation),norm(a.term.split(" (")[0]),...(a.term.match(/\([^)]*\)/g)||[]).map(norm)].filter(Boolean);
  if(!prompt||aliases.some(alias=>containsPhrase(prompt,alias)))continue;
  const nearby=families.get(a.id)||new Set();
  const pairs=pairMap.get(a.id)||new Map();
  const linked=new Set(a.related||[]);
  const candidates=[];
  const seenTerms=new Set([name]);
  // Family membership is editorially selected. Outside a family, require a curated comparison
  // or an explicit relation with the same category AND evidence of shared vocabulary.
  for(const b of byId.values()){
   const bn=norm(b.term);if(a.id===b.id||seenTerms.has(bn)||containsPhrase(prompt,bn))continue;
   const family=nearby.has(b.id),pair=pairs.get(b.id)||0,link=linked.has(b.id)||(b.related||[]).includes(a.id);
   const sem=overlap(definition,b.definition);
   if(!family&&!pair&&!(link&&a.category===b.category&&sem>.18))continue;
   if(workspace==="italiano"&&a.category.split(" · ")[0]!==b.category.split(" · ")[0])continue;
   if(blocked.has([a.id,b.id].sort().join("|"))||ambiguous(a,b,workspace))continue;
   seenTerms.add(bn);
   candidates.push({id:b.id,term:b.term,rank:(family?7:0)+pair+(link?3:0)+(a.category===b.category?2:0)+sem*3});
  }
  candidates.sort((a,b)=>b.rank-a.rank||a.id.localeCompare(b.id));
  if(candidates.length<4)continue;
  out.push({id:a.id,term:a.term,category:a.category,definition,candidates});
 }
 return out;
}
function validateHistory(raw){
 if(raw===undefined)return [];
 if(!Array.isArray(raw))throw Error("Histórico de avaliações inválido.");
 const seen=new Set(),out=[];
 for(const t of raw){
  if(!obj(t)||!textOk(t.eventId,160)||!Number.isFinite(t.at)||t.at<0||!idOk(t.workspaceId)||!Object.hasOwn(MODES,t.mode)||typeof t.category!=="string"||t.category.length>500||(t.mode==="category"?!t.category.trim():t.category!=="")||!Array.isArray(t.answers)||t.answers.length!==N)throw Error("Avaliação inválida.");
  if(t.collection!==undefined&&(!obj(t.collection)||!idOk(t.collection.id)||!t.collection.id.startsWith("col-")||!textOk(t.collection.name,100)))throw Error("Coleção da avaliação inválida.");
  const ids=new Set();
  const answers=t.answers.map(a=>{
   if(!obj(a)||!idOk(a.id)||!idOk(a.chosenId)||ids.has(a.id)||!textOk(a.term,500)||!textOk(a.chosenTerm,500)||!textOk(a.category,500)||!textOk(a.definition,8000)||!Number.isInteger(a.confidence)||a.confidence<0||a.confidence>5||!Array.isArray(a.options)||a.options.length!==5||new Set(a.options).size!==5||!a.options.every(idOk)||!a.options.includes(a.id)||!a.options.includes(a.chosenId)||(a.chosenId===a.id)!==(a.chosenTerm===a.term)||(t.mode==="category"&&a.category!==t.category))throw Error("Resposta de avaliação inválida.");
   ids.add(a.id);return {id:a.id,chosenId:a.chosenId,term:a.term,chosenTerm:a.chosenTerm,category:a.category,definition:a.definition,confidence:a.confidence,options:a.options.slice()};
  });
  if(!seen.has(t.eventId)){seen.add(t.eventId);out.push({eventId:t.eventId,at:t.at,workspaceId:t.workspaceId,mode:t.mode,category:t.category,answers,...(t.collection?{collection:{id:t.collection.id,name:t.collection.name}}:{})});}
 }
 return out;
}
function score(t){return t.answers.filter(correct).length;}
function metrics(history){
 const terms=new Map(),confusions=new Map(),categories=new Map(),calibration={highCorrect:0,highWrong:0,lowCorrect:0,lowWrong:0,unrated:0,medium:0};
 for(const t of history)for(const a of t.answers){
  const key=a.id;let row=terms.get(key);if(!row){row={id:key,term:a.term,total:0,errors:0};terms.set(key,row);}row.total++;row.term=a.term;if(!correct(a))row.errors++;
  if(!categories.has(a.category))categories.set(a.category,{category:a.category,total:0,errors:0});
  const cat=categories.get(a.category);cat.total++;if(!correct(a))cat.errors++;
  if(!correct(a)){const k=a.id+"|"+a.chosenId;let p=confusions.get(k);if(!p){p={id:a.id,chosenId:a.chosenId,term:a.term,chosenTerm:a.chosenTerm,count:0};confusions.set(k,p);}p.count++;}
  if(a.confidence>=4)calibration[correct(a)?"highCorrect":"highWrong"]++;
  else if(a.confidence===0)calibration.unrated++;
  else if(a.confidence<=2)calibration[correct(a)?"lowCorrect":"lowWrong"]++;
  else calibration.medium++;
 }
 return {terms:[...terms.values()].sort((a,b)=>b.errors/b.total-a.errors/a.total||b.errors-a.errors||a.term.localeCompare(b.term)),confusions:[...confusions.values()].sort((a,b)=>b.count-a.count),categories:[...categories.values()].sort((a,b)=>b.errors/b.total-a.errors/a.total||b.errors-a.errors),calibration};
}
function eligible(bank,mode,category,history,studied){
 const stats=metrics(history),errors=new Set(stats.terms.filter(x=>x.errors>0).map(x=>x.id));
 return bank.filter(q=>mode==="category"?q.category===category:mode==="weakness"?errors.has(q.id):mode==="review"?studied.has(q.id):true);
}
function makeTest(bank,mode,category,history=[],studied=new Set(),rng=Math.random){
 const pool=eligible(bank,mode,category,history,studied);
 if(pool.length<N)throw Error("São necessários 10 conceitos elegíveis. Há "+pool.length+" nesta seleção.");
 // Round robin among categories, so a general test covers a broad mix.
 let selected=[];
 if(mode==="general"){
  const buckets=new Map();for(const q of shuffle(pool,rng)){if(!buckets.has(q.category))buckets.set(q.category,[]);buckets.get(q.category).push(q);}
  while(selected.length<N){for(const k of shuffle([...buckets.keys()],rng)){const b=buckets.get(k);if(b.length&&selected.length<N)selected.push(b.shift());}}
 }else if(mode==="weakness"){
  const m=new Map(metrics(history).terms.map(x=>[x.id,x]));selected=shuffle(pool,rng).sort((a,b)=>m.get(b.id).errors/m.get(b.id).total-m.get(a.id).errors/m.get(a.id).total||m.get(b.id).errors-m.get(a.id).errors).slice(0,N);
 }else selected=shuffle(pool,rng).slice(0,N);
 return shuffle(selected,rng).map(q=>({id:q.id,term:q.term,category:q.category,definition:q.definition,options:shuffle([{id:q.id,term:q.term},...q.candidates.slice(0,4).map(({id,term})=>({id,term}))],rng)}));
}
function priorAverage(history,test){const prior=history.filter(x=>x.eventId!==test.eventId&&x.workspaceId===test.workspaceId&&x.mode===test.mode&&x.category===test.category&&(x.collection?.id||"")===(test.collection?.id||""));return {count:prior.length,average:prior.length?prior.reduce((s,x)=>s+score(x),0)/prior.length:null};}
function mount(bridge){
 const $=id=>document.getElementById(id);
 const sessions=new Map();let workspace="",sessionKey="",collection=null;
 function node(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
 function btn(text,fn,cls="secondary"){const b=node("button",text,cls);b.type="button";b.addEventListener("click",fn);return b;}
 const scopeLabel=t=>t.collection?" · "+t.collection.name:"";
 const fmt=n=>n.toLocaleString("pt-BR",{minimumFractionDigits:1,maximumFractionDigits:1});
 const current=()=>sessions.get(sessionKey);
 const context=()=>bridge.context();
 function history(){return context().history.filter(t=>t.workspaceId===workspace&&(!collection||t.collection?.id===collection.id));}
 function getBank(){const c=context();return questionBank(workspace,c.concepts,c.comparisons);}
 function reset(){sessions.delete(sessionKey);render();}
 function render(){
  const c=context();workspace=c.workspaceId;collection=c.collection||null;sessionKey=workspace+"|"+(collection?.id||"");
  const root=$("assessment-content");root.replaceChildren();
  const s=current();
  if(s?.completed){results(root,s);return;}
  if(s){question(root,s);return;}
  const bank=getBank(),past=history(),learningHistory=c.history.filter(t=>t.workspaceId===workspace);
  root.append(node("h2","Avaliação"),node("p","10 perguntas · 5 alternativas · uma resposta correta. A primeira tentativa conta para a nota.","muted"));
  if(collection)root.append(node("p","Coleção: "+collection.name+" · perguntas e alternativas restritas ao conjunto.","muted"));
  const mode=node("select");mode.setAttribute("aria-label","Modalidade de avaliação");
  for(const [v,label] of Object.entries(MODES))mode.append(new Option(label,v));
  const category=node("select");category.setAttribute("aria-label","Categoria da avaliação");for(const cat of [...new Set(bank.map(q=>q.category))].sort((a,b)=>a.localeCompare(b,"pt-BR")))category.append(new Option(cat,cat));
  const controls=node("div",undefined,"assessment-controls");
  const label=node("label","Modalidade");label.append(mode);const catLabel=node("label","Categoria");catLabel.append(category);
  const status=node("p",undefined,"muted");status.setAttribute("role","status");
  const start=btn("Iniciar teste",()=>{
   try{const m=mode.value,cat=m==="category"?category.value:"";const questions=makeTest(bank,m,cat,learningHistory,c.studied);
    sessions.set(sessionKey,{workspaceId:workspace,collection:collection?{id:collection.id,name:collection.name}:null,mode:m,category:cat,questions,answers:[],index:0,answered:false});render();
   }catch(e){status.textContent=e.message;}
  },"primary");
  function refresh(){catLabel.hidden=mode.value!=="category";const n=eligible(bank,mode.value,category.value,learningHistory,c.studied).length;start.disabled=n<N||!c.canWrite;status.textContent=!c.canWrite?"Os registros de aprendizagem estão indisponíveis. Recarregue para iniciar.":n<N?n+" conceitos elegíveis; são necessários 10 para este modo, cada um com 4 alternativas plausíveis.":n+" conceitos elegíveis.";}
  mode.addEventListener("change",refresh);category.addEventListener("change",refresh);controls.append(label,catLabel,start);root.append(controls,status);refresh();historyPanel(root,past);
 }
 function question(root,s){
  const q=s.questions[s.index],a=s.answered?s.answers.at(-1):null;
  root.append(node("p","Pergunta "+(s.index+1)+" de "+N,"muted"));
  const progress=node("progress");progress.max=N;progress.value=s.answers.length;progress.className="assessment-progress";progress.setAttribute("aria-label","Perguntas respondidas");root.append(progress,node("h2",q.definition));
  const opts=node("div",undefined,"assessment-options");
  q.options.forEach((o,i)=>{
   const b=btn(String.fromCharCode(65+i)+". "+o.term,()=>{
    if(s.answered||s.workspaceId!==context().workspaceId||(s.collection?.id||"")!==(context().collection?.id||"")||!context().canWrite)return;
    s.answers.push({id:q.id,chosenId:o.id,term:q.term,chosenTerm:o.term,category:q.category,definition:q.definition,confidence:context().confidence(q.id),options:q.options.map(x=>x.id)});
    s.answered=true;
    if(s.answers.length===N)finish(s);
    render();
   },"assessment-option");
   b.disabled=!!a||!context().canWrite;if(a&&o.id===q.id)b.classList.add("correct");else if(a&&o.id===a.chosenId)b.classList.add("incorrect");
   opts.append(b);
  });root.append(opts);
  if(a){
   const feedback=node("p",correct(a)?"Resposta correta.":"Resposta incorreta. Correta: "+q.term+".",correct(a)?"assessment-good":"assessment-bad");feedback.setAttribute("role","status");root.append(feedback);
   if(!correct(a)){const chosen=context().concepts.find(x=>x.id===a.chosenId);if(chosen)root.append(node("p",chosen.term+" — "+visibleQuestion(chosen),"muted"));}
   root.append(btn("Próxima pergunta",()=>{
    if(!s.answered||s.completed)return;
    s.index++;s.answered=false;render();
   },"primary"));
  }
  root.append(btn("Abandonar teste",()=>{if(confirm("Abandonar este teste? Nenhuma nota será registrada."))reset();},"textbutton"));
 }
 function finish(s){
  if(s.completed||s.answers.length!==N)return;
  const test={eventId:globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+"-"+Math.random().toString(36).slice(2),at:Date.now(),workspaceId:s.workspaceId,mode:s.mode,category:s.category,answers:s.answers.slice(),...(s.collection?{collection:s.collection}:{})};
  s.completed=test;
  try{s.saved=bridge.complete(test);}catch(e){s.saved=false;s.error=e.message;}
 }
 function currentName(id,fallback){return context().concepts.find(c=>c.id===id)?.term||fallback;}
 function historyChart(series){
  const card=node("div",undefined,"assessment-chart");
  const scroll=node("div",undefined,"assessment-chart-scroll");
  const width=Math.max(330,series.length*43+65),height=232,left=34,right=22,top=16,bottom=183;
  const svgEl=(tag,attrs={})=>{const el=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));return el;};
  const svg=svgEl("svg",{width,height,viewBox:"0 0 "+width+" "+height,role:"group","aria-label":"Notas de todas as avaliações em ordem cronológica"});
  const y=n=>bottom-n*(bottom-top)/10;
  const x=i=>series.length===1?width/2:left+12+i*(width-left-right-12)/(series.length-1);
  const label=(str,attrs)=>{const t=svgEl("text",attrs);t.textContent=str;return t;};
  for(let n=0;n<=10;n+=2){
   svg.append(svgEl("line",{x1:left,y1:y(n),x2:width-right,y2:y(n),class:"assessment-chart-grid"}),label(n,{x:left-8,y:y(n)+4,"text-anchor":"end",class:"assessment-chart-label"}));
  }
  if(series.length>1)svg.append(svgEl("polyline",{points:series.map((t,i)=>x(i)+","+y(score(t))).join(" "),class:"assessment-chart-line"}));
  const detail=node("p",undefined,"assessment-chart-detail muted");detail.setAttribute("aria-live","polite");
  const description=(t,i)=>"Avaliação "+(i+1)+" · "+new Date(t.at).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"})+" · "+MODES[t.mode]+(t.category?" · "+t.category:"")+scopeLabel(t)+" · Nota "+score(t)+"/10";
  const circles=[];
  function select(i){circles.forEach((c,j)=>{c.classList.toggle("selected",i===j);c.setAttribute("aria-pressed",String(i===j));});detail.textContent=description(series[i],i);}
  series.forEach((t,i)=>{
   const px=x(i),py=y(score(t)),g=svgEl("g",{class:"assessment-chart-point",tabindex:"0",role:"button","aria-label":description(t,i),"aria-pressed":"false"});
   const title=svgEl("title");title.textContent=description(t,i);
   g.append(title,svgEl("circle",{cx:px,cy:py,r:12,class:"assessment-chart-hit"}),svgEl("circle",{cx:px,cy:py,r:5,class:"assessment-chart-dot"}));
   g.addEventListener("click",()=>select(i));g.addEventListener("focus",()=>select(i));g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();select(i);}});circles.push(g);svg.append(g,label(i+1,{x:px,y:bottom+21,"text-anchor":"middle",class:"assessment-chart-label"}));
  });
  svg.append(label("Avaliação",{x:width/2,y:height-5,"text-anchor":"middle",class:"assessment-chart-label"}));
  scroll.append(svg);card.append(scroll,detail);select(series.length-1);
  // Keep the most recent point visible on small screens; the full series remains scrollable.
  requestAnimationFrame(()=>{scroll.scrollLeft=scroll.scrollWidth;});
  return card;
 }
 function historyPanel(root,past){
  root.append(node("h3","Histórico"));
  if(!past.length){root.append(node("p","Ainda não há avaliações concluídas.","muted"));return;}
  const latest=[...past].sort((a,b)=>b.at-a.at);
  const grouped=new Map();for(const t of latest){const label=MODES[t.mode]+(t.category?" · "+t.category:"")+scopeLabel(t);if(!grouped.has(label))grouped.set(label,[]);grouped.get(label).push(t);}
  const totals=node("div",undefined,"assessment-summary");
  for(const [label,tests] of grouped){const div=node("div");div.append(node("strong",fmt(tests.reduce((n,t)=>n+score(t),0)/tests.length)+"/10"),node("small",label+" · "+tests.length+" teste(s)"));totals.append(div);}
  root.append(totals);
  // One chronological series across every modality/category in this workspace.
  const series=latest.slice().reverse();
  root.append(node("h3","Evolução das avaliações"));
  root.append(historyChart(series));
  const table=node("div",undefined,"assessment-history");
  for(let i=0;i<Math.min(30,latest.length);i++){const t=latest[i],row=node("div",undefined,"assessment-history-row");row.append(node("span","Nº "+(latest.length-i)+" · "+new Date(t.at).toLocaleDateString("pt-BR")+" · "+MODES[t.mode]+(t.category?" · "+t.category:"")+scopeLabel(t)),node("strong",score(t)+"/10"));table.append(row);}root.append(table);
  const m=metrics(past),recurring=m.terms.filter(x=>x.total>=3&&x.errors>=2);
  root.append(node("h3","Erros recorrentes"));
  if(!recurring.length)root.append(node("p","Aparecem após pelo menos 3 apresentações e 2 erros do mesmo conceito.","muted"));
  else for(const row of recurring.slice(0,20)){const line=node("div",undefined,"assessment-history-row");line.append(btn(currentName(row.id,row.term),()=>bridge.openConcept(row.id),"textbutton"),node("span",row.errors+"/"+row.total+" · "+Math.round(row.errors/row.total*100)+"%"));root.append(line);}
  if(recurring.length)root.append(btn("Revisar erros recorrentes",()=>bridge.review(recurring.map(r=>r.id))));
  root.append(node("h3","Confusões entre conceitos"));
  const pairs=m.confusions.filter(p=>p.count>=2);
  if(!pairs.length)root.append(node("p","Identificadas após duas confusões na mesma direção.","muted"));
  else for(const p of pairs.slice(0,15)){const row=node("div",undefined,"assessment-history-row");row.append(btn(currentName(p.id,p.term)+" → "+currentName(p.chosenId,p.chosenTerm),()=>bridge.compare(p.id,p.chosenId),"textbutton"),node("span",p.count+" vezes"));root.append(row);}
  root.append(node("h3","Confiança × desempenho"));
  const cal=m.calibration;
  root.append(node("p","Confiança 4–5: "+cal.highCorrect+" acertos e "+cal.highWrong+" erros. Confiança 1–2: "+cal.lowCorrect+" acertos e "+cal.lowWrong+" erros.","muted"),node("p","Confiança 3: "+cal.medium+" respostas; não avaliado: "+cal.unrated+". A confiança pessoal não é alterada pelo teste.","muted"));
 }
 function results(root,s){
  const t=s.completed,n=score(t),past=history(),prior=priorAverage(past,t);
  root.append(node("h2","Resultado"),node("p",fmt(n)+"/10","assessment-score"),node("p",n>=9?"Excelente desempenho!":n>=7?"Bom desempenho.":n>=5?"Continue praticando.":"Reforce os fundamentos antes de tentar novamente."));
  root.append(node("p",prior.count?"Média anterior (mesma modalidade): "+fmt(prior.average)+"/10 · "+(n-prior.average>=0?"+":"")+fmt(n-prior.average)+" ponto(s) · "+prior.count+" teste(s).":"Primeira avaliação nesta modalidade.","muted"));
  root.append(node("p",s.saved?"Resultado registrado. "+(context().owner?"Acompanhe a confirmação da sincronização no painel da nuvem.":"Salvo neste navegador."):"Resultado em memória; não foi possível confirmar o salvamento. "+(s.error||"Exporte o progresso antes de sair."),"muted"));
  root.append(node("h3","Desempenho por categoria"));
  const cats=metrics([t]).categories;
  for(const cat of cats){const row=node("div",undefined,"assessment-history-row");const p=node("progress");p.max=cat.total;p.value=cat.total-cat.errors;p.className="assessment-progress";const label=node("div");label.append(node("span",cat.category),p);row.append(label,node("strong",(cat.total-cat.errors)+"/"+cat.total));root.append(row);}
  const weak=cats.filter(x=>x.errors).sort((a,b)=>b.errors-a.errors||b.errors/b.total-a.errors/a.total);
  root.append(node("p",weak.length?"Priorize "+weak[0].category+" ("+weak[0].errors+" erro(s) em "+weak[0].total+" pergunta(s)). Este é um indício desta rodada, não um diagnóstico definitivo.":"Nenhum erro nesta rodada. Continue com outras categorias."));
  const errors=t.answers.filter(a=>!correct(a));
  if(errors.length){root.append(node("h3","Questões incorretas"));
   for(const a of errors){const div=node("div",undefined,"assessment-miss");div.append(node("strong",a.definition),node("p","Sua resposta: "+a.chosenTerm+" · Correta: "+a.term,"muted"),btn("Consultar "+a.term,()=>bridge.openConcept(a.id),"textbutton"));root.append(div);}
   root.append(btn("Revisar meus erros nos flashcards",()=>bridge.review(errors.map(a=>a.id))));
  }
  if(!s.saved)root.append(btn("Exportar o resultado desta avaliação",()=>bridge.exportResult(t)));
  root.append(btn("Novo teste",reset,"primary"));historyPanel(root,past);
 }
 return Object.freeze({render,reset});
}
window.LexiconAssessment=Object.freeze({N,MODES,questionBank,makeTest,eligible,validateHistory,metrics,score,priorAverage,mount});
})();
