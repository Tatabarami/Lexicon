/* Lexicon Knowledge Graph 10.0 — read-only visualization of existing relations.
 * Semantic classifications are private overrides of the editorial seed.
 */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const collator=new Intl.Collator("pt-BR",{sensitivity:"base"});
const TYPE={
  part:"Componente de", subtype:"Subcategoria de", contrast:"Contraste com",
  application:"Aplicação de", result:"Resultado de", prerequisite:"Pressupõe"
};
const G="https://docs.python.org/3/glossary.html";
const S="https://docs.python.org/3/library/stdtypes.html";
const R="https://docs.python.org/3/reference/simple_stmts.html";
const L="https://docs.python.org/3/reference/lexical_analysis.html";
const F="https://docs.python.org/3/reference/compound_stmts.html";
const seed=[
  ["list","sequence","subtype",S],["tuple","sequence","subtype",S],["string","sequence","subtype",S],
  ["dictionary","mapping","subtype",S],["tuple","list","contrast",S],
  ["iterator","iterable","subtype",G],["generator","iterator","subtype",G],
  ["parameter","function-signature","part",G],["parameter","function-argument","contrast",G],
  ["function","callable","subtype",G],["return-value","function-call","result",G],
  ["function-argument","parameter","contrast",G],
  ["token","lexical-analysis","result",L],["lexical-analysis","source-characters","prerequisite",L],
  ["tokenizer","source-characters","prerequisite",L],["parser","token","prerequisite",L],
  ["decoding","encoding","contrast",L],["instance","object","subtype",G],
  ["simple-statement","statement","subtype",R],["compound-statement","statement","subtype",F],
  ["local-scope","scope","subtype",G],["global-scope","scope","subtype",G],
  ["instance-attribute","attribute","subtype",G],["class-attribute","attribute","subtype",G],
  ["key-value-pair","dictionary","part",S],["key","key-value-pair","part",S],
  ["bound-method","method","subtype",G]
];
const annotations=new Map(seed.map(([a,b,t,url])=>[a+"|"+b,{type:t,url}]));
const PAGE_SIZE=8, W=700, H=510, CX=W/2, CY=H/2-5;
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function btn(text,click,cls="textbutton"){const b=el("button",text,cls);b.type="button";b.addEventListener("click",click);return b;}
function annotation(from,to,manual){
  if(manual==="generic")return null;
  if(manual&&Object.hasOwn(TYPE,manual))return {type:manual,manual:true};
  return annotations.get(from+"|"+to)||null;
}
function collect(concepts,focusId,filter,resolver){
  const map=new Map(concepts.map(c=>[c.id,c])), grouped=new Map();
  for(const from of concepts){
    for(const to of from.related||[]){
      if(from.id===to||!map.has(to)||(from.id!==focusId&&to!==focusId))continue;
      const ann=annotation(from.id,to,resolver?.(from.id,to));
      if(filter==="typed"&&!ann||filter==="generic"&&ann||filter==="prerequisite"&&ann?.type!=="prerequisite")continue;
      const other=from.id===focusId?to:from.id;
      if(!grouped.has(other))grouped.set(other,{concept:map.get(other),edges:[]});
      grouped.get(other).edges.push({from:from.id,to,annotation:ann});
    }
  }
  return [...grouped.values()].sort((a,b)=>collator.compare(a.concept.term,b.concept.term));
}
function mount(bridge){
  const select=$("graph-focus"), filter=$("graph-filter"), stage=$("graph-stage"),
        detail=$("graph-detail"), connections=$("graph-connections");
  if(!select||!filter||!stage||!detail||!connections)return null;
  let focused="", page=0;
  function focus(id){focused=id;page=0;filter.value="all";}
  function navigate(id){focus(id);render();select.focus();}
  function place(node,x,y){node.style.left=x+"px";node.style.top=y+"px";}
  function node(c,x,y,central){
    const owner=bridge.isOwner(), confidence=owner?bridge.getConfidence(c.id):0,
      importance=owner?bridge.getImportance(c.id):0, interest=owner?bridge.getInterest(c.id):0;
    const label=c.term+(owner?", confiança "+(confidence||"não avaliada")+", importância "+(importance||"não classificada")+", interesse "+(interest||"não avaliado"):"");
    const b=btn("",()=>{if(central)bridge.openConcept(c.id);else navigate(c.id);}, "graph-node"+(central?" graph-central":""));
    b.setAttribute("aria-label",central?label+" — abrir verbete do conceito central":label+" — explorar");
    if(central)b.setAttribute("aria-current","true");
    const circle=el("span",owner?String(confidence||"—"):"","graph-circle");
    circle.dataset.level=String(confidence);
    const size=owner?46+importance*6:62;
    circle.style.width=size+"px";circle.style.height=size+"px";
    circle.style.borderWidth=(owner?2+interest*.65:2)+"px";
    b.append(circle,el("span",c.term,"graph-node-label"));place(b,x,y);return b;
  }
  function line(x,y,typed){
    const dx=x-CX,dy=y-CY;
    const edge=el("div",undefined,"graph-edge"+(typed?" graph-edge-typed":""));
    place(edge,CX,CY);edge.style.width=Math.hypot(dx,dy)+"px";edge.style.transform="rotate("+Math.atan2(dy,dx)+"rad)";
    edge.setAttribute("aria-hidden","true");return edge;
  }
  function render(){
    const concepts=bridge.getConcepts(), map=new Map(concepts.map(c=>[c.id,c]));
    if(!map.has(focused)){focused=map.has("function")?"function":concepts[0]?.id||"";page=0;}
    select.replaceChildren(...concepts.map(c=>new Option(c.term,c.id)));select.value=focused;
    const selected=map.get(focused);
    const all=selected?collect(concepts,focused,filter.value||"all",bridge.getAnnotation):[];
    const pages=Math.max(1,Math.ceil(all.length/PAGE_SIZE));page=Math.min(page,pages-1);
    const visible=all.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE);
    stage.replaceChildren();detail.replaceChildren();connections.replaceChildren();$("graph-prereqs").replaceChildren();
    $("graph-prev").disabled=page===0;$("graph-next").disabled=page>=pages-1;
    $("graph-page").textContent=pages>1?(page+1)+" de "+pages:"";
    $("graph-summary").textContent=selected?all.length+" conexões · "+(visible.length?"mostrando "+(page*PAGE_SIZE+1)+"–"+(page*PAGE_SIZE+visible.length):"nenhuma neste filtro"):"Nenhum conceito disponível.";
    if(!selected)return;
    const positions=visible.map((n,i)=>{
      const angle=-Math.PI/2+i*2*Math.PI/visible.length;
      return {n,x:CX+259*Math.cos(angle),y:CY+168*Math.sin(angle)};
    });
    for(const {n,x,y} of positions)stage.append(line(x,y,n.edges.some(e=>e.annotation)));
    stage.append(node(selected,CX,CY,true));
    for(const {n,x,y} of positions)stage.append(node(n.concept,x,y,false));
    const scroll=$("graph-scroll");if(scroll)scroll.scrollLeft=Math.max(0,(scroll.scrollWidth-scroll.clientWidth)/2);
    detail.append(el("h2",selected.term),el("p",String(selected.definition||"Definição pendente.").replace(/^[ \t]*Relações:[^\r\n]*(?:\r?\n|$)/gmi,"").trim()),btn("Abrir verbete",()=>bridge.openConcept(selected.id)));
    if(bridge.isOwner()){
      const confidence=bridge.getConfidence(selected.id),importance=bridge.getImportance(selected.id),interest=bridge.getInterest(selected.id);
      detail.append(el("p","Confiança: "+(confidence||"—")+" · Importância: "+(importance||"—")+" · Interesse: "+(interest||"—"),"muted"));
    }
    const prereqs=$("graph-prereqs");
    const treeRoot=el("details",undefined,"prerequisite-tree");
    treeRoot.append(el("summary","Hierarquia de pré-requisitos"));
    let count=0;
    function branch(c,path,depth){
      const ul=el("ul");
      for(const target of c.related||[]){
        const next=map.get(target);
        if(!next||annotation(c.id,target,bridge.getAnnotation?.(c.id,target))?.type!=="prerequisite")continue;
        if(count>=30){ul.append(el("li","Limite de visualização atingido; explore os nós para continuar.","muted"));break;}
        count++;
        const li=el("li");li.append(btn(next.term,()=>navigate(next.id)));
        if(path.has(target))li.append(el("span"," (relação circular)","muted"));
        else if(depth<4)li.append(branch(next,new Set([...path,target]),depth+1));
        ul.append(li);
      }
      return ul;
    }
    const tree=branch(selected,new Set([selected.id]),1);
    treeRoot.append(count?tree:el("p","Nenhum pré-requisito direto foi classificado para este conceito.","muted"));
    prereqs.append(treeRoot);
    if(!all.length){connections.append(el("p","Nenhuma relação registrada neste filtro.","muted"));return;}
    const list=el("ul",undefined,"graph-connection-list");
    for(const {concept,edges} of all){
      const li=el("li"),title=btn(concept.term,()=>navigate(concept.id),"graph-connection-title textbutton");
      li.append(title);
      if(bridge.openComparison)li.append(btn("Comparar",()=>bridge.openComparison(selected.id,concept.id)));
      for(const edge of edges){
        const from=map.get(edge.from),to=map.get(edge.to),a=edge.annotation;
        const row=el("div",undefined,"graph-relation-row");
        row.append(el("span",from.term+" → "+to.term,"graph-direction"));
        row.append(el("span",a?TYPE[a.type]:"Associação não classificada","graph-type"+(a?" typed":"")));
        if(a?.url){const link=el("a","Fonte");link.href=a.url;link.target="_blank";link.rel="noopener noreferrer";row.append(link);}
        if(a?.manual)row.append(el("span","Classificação pessoal","muted"));
        if(bridge.isOwner()&&bridge.setAnnotation){
          const type=el("select");type.setAttribute("aria-label","Tipo de relação "+from.term+" para "+to.term);
          type.append(new Option("Sem classificação","generic"),...Object.entries(TYPE).map(([k,label])=>new Option(label,k)));
          type.value=a?.type||"generic";
          type.addEventListener("change",()=>{bridge.setAnnotation(edge.from,edge.to,type.value);render();});
          row.append(type);
        }
        li.append(row);
      }
      list.append(li);
    }
    connections.append(list);
  }
  select.addEventListener("change",()=>{focus(select.value);render();});
  filter.addEventListener("change",()=>{page=0;render();});
  $("graph-prev").addEventListener("click",()=>{if(page>0){page--;render();}});
  $("graph-next").addEventListener("click",()=>{page++;render();});
  return {focus,render};
}
window.LexiconGraph=Object.freeze({mount,collect,annotation});
})();
