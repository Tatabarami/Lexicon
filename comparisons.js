/* Lexicon 10.1 — comparações editoriais, baseadas na documentação oficial. */
(function(){
"use strict";
const kinds={differential:"Diferencial",complementary:"Complementar",hierarchical:"Hierárquica",processual:"Processual",opposition:"Oposição"};
const all=Object.freeze([
  {
    "a": "parameter",
    "b": "function-argument",
    "kind": "differential",
    "dimension": "Binding de entradas",
    "aText": "Nome de entrada declarado na definição.",
    "bText": "Valor ou expressão fornecido na chamada.",
    "common": "Ambos participam da passagem de dados.",
    "relation": "Ao chamar uma função, os argumentos são associados aos parâmetros de acordo com a assinatura.",
    "source": "https://docs.python.org/3/glossary.html#term-parameter"
  },
  {
    "a": "function",
    "b": "method",
    "kind": "differential",
    "dimension": "Vínculo ao objeto",
    "aText": "Objeto chamável que pode existir independentemente de uma classe.",
    "bText": "Método de instância vinculado associa uma função a uma instância.",
    "common": "Ambos permitem executar comportamento.",
    "relation": "Ao acessar uma função de uma classe por uma instância, o método vinculado fornece a instância como primeiro argumento.",
    "source": "https://docs.python.org/3/tutorial/classes.html#method-objects"
  },
  {
    "a": "positional-argument",
    "b": "keyword-argument",
    "kind": "differential",
    "dimension": "Identificação do parâmetro",
    "aText": "Identificado pela posição na chamada.",
    "bText": "Identificado pelo nome fornecido na chamada.",
    "common": "Ambos fornecem argumentos à função.",
    "relation": "Uma assinatura determina quais formas de passagem são aceitas.",
    "source": "https://docs.python.org/3/tutorial/controlflow.html#keyword-arguments"
  },
  {
    "a": "positional-only-parameter",
    "b": "keyword-only-parameter",
    "kind": "opposition",
    "dimension": "Forma de fornecimento",
    "aText": "Só recebe argumentos por posição.",
    "bText": "Só recebe argumentos por nome.",
    "common": "Ambos restringem a interface de chamada.",
    "relation": "A barra e o asterisco na assinatura delimitam essas restrições; elas não são tipos de dados.",
    "source": "https://docs.python.org/3/tutorial/controlflow.html#special-parameters"
  },
  {
    "a": "function-definition",
    "b": "function-call",
    "kind": "processual",
    "dimension": "Definir e executar",
    "aText": "Cria a função e vincula seu nome.",
    "bText": "Solicita a execução do objeto chamável.",
    "common": "Ambos participam do uso de funções.",
    "relation": "A definição estabelece o corpo e os parâmetros; uma chamada posterior vincula argumentos e executa o corpo de uma função comum.",
    "source": "https://docs.python.org/3/reference/compound_stmts.html#function-definitions"
  },
  {
    "a": "return-statement",
    "b": "return-value",
    "kind": "complementary",
    "dimension": "Saída da função",
    "aText": "Instrução que encerra a chamada de uma função comum, podendo especificar um valor.",
    "bText": "Objeto entregue ao chamador.",
    "common": "Ambos dizem respeito ao resultado da chamada.",
    "relation": "Uma instrução de retorno pode produzir um valor explícito; sem expressão, ou ao terminar uma função comum sem retorno explícito, o resultado é None.",
    "source": "https://docs.python.org/3/reference/simple_stmts.html#the-return-statement"
  },
  {
    "a": "iterable",
    "b": "iterator",
    "kind": "differential",
    "dimension": "Produção de elementos",
    "aText": "Objeto do qual é possível obter um iterador.",
    "bText": "Objeto que fornece elementos sucessivos e mantém o estado da iteração.",
    "common": "Ambos participam da iteração.",
    "relation": "Um iterável fornece um iterador; todo iterador também é iterável, retornando a si mesmo ao ser iterado.",
    "source": "https://docs.python.org/3/glossary.html#term-iterator"
  },
  {
    "a": "generator-function",
    "b": "generator",
    "kind": "processual",
    "dimension": "Criação e consumo",
    "aText": "Função definida com yield no corpo.",
    "bText": "Iterador produzido pela chamada dessa função.",
    "common": "Ambos permitem produção suspensa de valores.",
    "relation": "Chamar a função geradora não executa imediatamente seu corpo; o consumo do gerador o faz avançar até a próxima suspensão ou término.",
    "source": "https://docs.python.org/3/glossary.html#term-generator"
  },
  {
    "a": "iterator",
    "b": "generator",
    "kind": "hierarchical",
    "dimension": "Generalização",
    "aText": "Categoria de objetos que implementam o protocolo de iteração.",
    "bText": "Tipo de iterador que suspende e retoma a execução de uma função geradora ou expressão geradora.",
    "common": "Ambos entregam valores sob demanda.",
    "relation": "Todo gerador é um iterador, mas um iterador não precisa ser um gerador.",
    "source": "https://docs.python.org/3/glossary.html#term-generator-iterator"
  },
  {
    "a": "sequence",
    "b": "list",
    "kind": "hierarchical",
    "dimension": "Tipo abstrato e concreto",
    "aText": "Categoria de coleções indexáveis por inteiros, com ordem.",
    "bText": "Sequência mutável concreta.",
    "common": "Ambas permitem acesso por posição.",
    "relation": "Uma lista é uma sequência; tuplas e strings também são sequências, mas não listas.",
    "source": "https://docs.python.org/3/library/stdtypes.html#sequence-types-list-tuple-range"
  },
  {
    "a": "list",
    "b": "tuple",
    "kind": "differential",
    "dimension": "Mutabilidade da estrutura",
    "aText": "Permite alterar elementos, inserir ou remover.",
    "bText": "Não permite substituir, inserir ou remover elementos após criada.",
    "common": "Ambas são sequências ordenadas.",
    "relation": "Uma tupla pode conter objetos mutáveis; sua imutabilidade não congela esses objetos.",
    "source": "https://docs.python.org/3/library/stdtypes.html#sequence-types-list-tuple-range"
  },
  {
    "a": "sequence",
    "b": "mapping",
    "kind": "differential",
    "dimension": "Forma de acesso",
    "aText": "Organiza elementos em posições inteiras.",
    "bText": "Associa chaves a valores.",
    "common": "Ambas permitem acesso a elementos.",
    "relation": "Um índice é uma posição em uma sequência; a chave de um mapeamento identifica um valor independentemente de sua posição.",
    "source": "https://docs.python.org/3/library/stdtypes.html#mapping-types-dict"
  },
  {
    "a": "dictionary",
    "b": "set",
    "kind": "differential",
    "dimension": "Estrutura de armazenamento",
    "aText": "Associa chaves hashable a valores.",
    "bText": "Contém elementos hashable distintos, sem associação a valores.",
    "common": "Ambos usam elementos hashable para identificação.",
    "relation": "Use o dicionário para mapear chaves a valores e o conjunto para representar pertencimento e operações entre conjuntos.",
    "source": "https://docs.python.org/3/library/stdtypes.html#set-types-set-frozenset"
  },
  {
    "a": "string",
    "b": "bytes",
    "kind": "differential",
    "dimension": "Representação de informação",
    "aText": "Sequência imutável de pontos de código Unicode.",
    "bText": "Sequência imutável de inteiros entre 0 e 255.",
    "common": "Ambas são sequências imutáveis.",
    "relation": "Encoding converte texto em bytes segundo uma codificação; decoding realiza a conversão inversa quando válida.",
    "source": "https://docs.python.org/3/library/stdtypes.html#text-sequence-type-str"
  },
  {
    "a": "mutable-object",
    "b": "immutable-object",
    "kind": "opposition",
    "dimension": "Alteração do estado",
    "aText": "Pode ter seu valor modificado durante sua existência.",
    "bText": "Seu valor não pode ser modificado durante sua existência.",
    "common": "Ambos têm identidade, tipo e valor.",
    "relation": "Alterar um objeto mutável não exige criar um novo objeto; reatribuir um nome não altera a mutabilidade de nenhum objeto.",
    "source": "https://docs.python.org/3/reference/datamodel.html#objects-values-and-types"
  },
  {
    "a": "object-identity",
    "b": "value",
    "kind": "differential",
    "dimension": "Identidade e conteúdo",
    "aText": "Distingue um objeto de outro durante sua existência.",
    "bText": "Representa o conteúdo ou estado do objeto.",
    "common": "Ambos descrevem propriedades de objetos.",
    "relation": "Objetos distintos podem comparar como iguais; o teste de identidade pergunta se são o mesmo objeto.",
    "source": "https://docs.python.org/3/reference/datamodel.html#objects-values-and-types"
  },
  {
    "a": "assignment",
    "b": "shallow-copy",
    "kind": "differential",
    "dimension": "Compartilhamento de objetos",
    "aText": "Vincular um nome a um objeto não cria automaticamente uma cópia.",
    "bText": "Cria uma nova coleção composta, mantendo referências aos elementos originais.",
    "common": "Ambas podem produzir acesso a objetos compartilhados.",
    "relation": "Modificar um elemento mutável compartilhado pode afetar o que se observa por ambos os caminhos; modificar a estrutura da cópia rasa não altera a estrutura original.",
    "source": "https://docs.python.org/3/library/copy.html"
  },
  {
    "a": "shallow-copy",
    "b": "deep-copy",
    "kind": "differential",
    "dimension": "Profundidade da duplicação",
    "aText": "Duplica a estrutura externa, mantendo referências internas.",
    "bText": "Copia recursivamente os componentes quando apropriado, usando um registro de objetos já copiados.",
    "common": "Ambas são operações explícitas de cópia.",
    "relation": "A cópia profunda pode evitar compartilhamento não desejado, mas não implica duplicar absolutamente todos os objetos ou recursos.",
    "source": "https://docs.python.org/3/library/copy.html"
  },
  {
    "a": "namespace",
    "b": "scope",
    "kind": "complementary",
    "dimension": "Nomes e visibilidade",
    "aText": "Mapeamento de nomes para objetos.",
    "bText": "Região do código na qual um namespace pode ser acessado diretamente.",
    "common": "Ambos participam da resolução de nomes.",
    "relation": "O escopo determina os namespaces consultados na resolução de determinado nome.",
    "source": "https://docs.python.org/3/tutorial/classes.html#python-scopes-and-namespaces"
  },
  {
    "a": "class",
    "b": "instance",
    "kind": "complementary",
    "dimension": "Tipo e objeto particular",
    "aText": "Objeto que reúne definições de atributos e comportamento para instâncias.",
    "bText": "Objeto de um tipo particular criado por instanciação.",
    "common": "Ambos são objetos em Python.",
    "relation": "Chamar uma classe normalmente cria uma instância, cujo acesso a atributos pode consultar a classe.",
    "source": "https://docs.python.org/3/tutorial/classes.html#class-objects"
  },
  {
    "a": "class-variable",
    "b": "instance-variable",
    "kind": "differential",
    "dimension": "Compartilhamento do estado",
    "aText": "Atributo definido na classe, disponível às instâncias salvo sombreamento.",
    "bText": "Atributo associado a uma instância específica.",
    "common": "Ambas armazenam referências a objetos.",
    "relation": "Um atributo de classe mutável pode ser compartilhado entre instâncias; um atributo de instância permite estado particular.",
    "source": "https://docs.python.org/3/tutorial/classes.html#class-and-instance-variables"
  },
  {
    "a": "class-method",
    "b": "static-method",
    "kind": "differential",
    "dimension": "Argumento implícito",
    "aText": "Recebe a classe como primeiro argumento implícito.",
    "bText": "Não recebe automaticamente a classe nem uma instância.",
    "common": "Ambos podem ser acessados pela classe.",
    "relation": "Métodos de classe são úteis quando a operação depende do tipo; métodos estáticos não dependem de um receptor implícito.",
    "source": "https://docs.python.org/3/library/functions.html#classmethod",
    "extraSource": "https://docs.python.org/3/library/functions.html#staticmethod"
  },
  {
    "a": "base-class",
    "b": "subclass",
    "kind": "hierarchical",
    "dimension": "Herança",
    "aText": "Classe da qual outra classe deriva.",
    "bText": "Classe derivada de uma ou mais bases.",
    "common": "Ambas são classes.",
    "relation": "A subclasse herda atributos e pode sobrescrever métodos; a relação de herança é direcional.",
    "source": "https://docs.python.org/3/tutorial/classes.html#inheritance"
  },
  {
    "a": "module",
    "b": "package",
    "kind": "hierarchical",
    "dimension": "Organização de importações",
    "aText": "Unidade de organização com seu próprio namespace.",
    "bText": "Módulo capaz de conter submódulos ou subpacotes.",
    "common": "Ambos são módulos importáveis no sistema Python.",
    "relation": "Um pacote é um módulo que permite estruturar nomes hierárquicos; nem todo módulo é um pacote.",
    "source": "https://docs.python.org/3/reference/import.html#packages"
  },
  {
    "a": "logical-line",
    "b": "physical-line",
    "kind": "differential",
    "dimension": "Estrutura léxica",
    "aText": "Unidade lógica reconhecida na análise do código.",
    "bText": "Sequência de caracteres delimitada por uma quebra de linha.",
    "common": "Ambas descrevem a organização do código-fonte.",
    "relation": "Uma linha lógica pode abranger várias linhas físicas, por junção explícita ou implícita.",
    "source": "https://docs.python.org/3/reference/lexical_analysis.html#line-structure"
  },
  {
    "a": "tokenizer",
    "b": "parser",
    "kind": "processual",
    "dimension": "Análise do código",
    "aText": "Transforma o código em unidades léxicas, os tokens.",
    "bText": "Interpreta a estrutura sintática conforme a gramática.",
    "common": "Ambos participam da análise do código-fonte.",
    "relation": "O analisador sintático utiliza tokens para reconhecer estruturas válidas da linguagem.",
    "source": "https://docs.python.org/3/reference/lexical_analysis.html",
    "extraSource": "https://docs.python.org/3/reference/grammar.html"
  },
  {
    "a": "encoding",
    "b": "decoding",
    "kind": "opposition",
    "dimension": "Sentido da conversão",
    "aText": "Converte texto Unicode em bytes segundo uma codificação.",
    "bText": "Converte bytes em texto Unicode segundo uma codificação.",
    "common": "Ambos dependem de uma convenção de representação.",
    "relation": "São operações inversas quando os dados e a codificação são compatíveis; erros ou tratamentos com perda podem impedir reversibilidade.",
    "source": "https://docs.python.org/3/howto/unicode.html"
  },
  {
    "a": "expression",
    "b": "statement",
    "kind": "differential",
    "dimension": "Papel sintático",
    "aText": "Construção avaliada para obter um valor.",
    "bText": "Instrução que constitui uma unidade de execução.",
    "common": "Ambas integram o código Python.",
    "relation": "Uma expressão pode aparecer dentro de uma instrução; uma instrução de expressão permite avaliar uma expressão por seus efeitos ou valor no modo interativo.",
    "source": "https://docs.python.org/3/reference/simple_stmts.html#expression-statements"
  },
  {
    "a": "simple-statement",
    "b": "compound-statement",
    "kind": "differential",
    "dimension": "Categorias de instruções",
    "aText": "Instrução simples contida em uma linha lógica.",
    "bText": "Instrução que contém uma ou mais cláusulas, normalmente com suites.",
    "common": "Ambas são categorias de statement.",
    "relation": "São duas categorias sintáticas de instruções; uma suite de instrução composta pode conter instruções simples ou compostas.",
    "source": "https://docs.python.org/3/reference/compound_stmts.html",
    "extraSource": "https://docs.python.org/3/reference/simple_stmts.html"
  },
  {
    "a": "syntax-error",
    "b": "exception",
    "kind": "hierarchical",
    "dimension": "Categoria e fase de detecção",
    "aText": "Erro de sintaxe sinalizado como SyntaxError, geralmente ao analisar ou compilar código.",
    "bText": "Categoria abrangente de eventos excepcionais, incluindo SyntaxError.",
    "common": "Ambos são representados por exceções em Python.",
    "relation": "SyntaxError integra a hierarquia de exceções; outras exceções, como erros de tipo, frequentemente surgem durante a execução.",
    "source": "https://docs.python.org/3/tutorial/errors.html"
  }
,
{"a": "it-accorgersi", "b": "it-scoprire", "kind": "differential", "dimension": "Tomada de consciência", "aText": "Notar um fato que antes passava despercebido.", "bText": "Descobrir algo desconhecido, às vezes por investigação.", "common": "Ambos mudam aquilo que se sabe.", "relation": "Accorgersi enfatiza perceber; scoprire enfatiza adquirir uma informação nova.", "source": "https://www.treccani.it/vocabolario/ricerca/accorgersi/"},
{"a": "it-cavarsela", "b": "it-farcela", "kind": "differential", "dimension": "Capacidade e êxito", "aText": "Conseguir lidar com determinada situação.", "bText": "Conseguir alcançar um objetivo ou superar um obstáculo.", "common": "Expressam capacidade de lidar com dificuldades.", "relation": "Me la cavo indica que consigo me virar; ce l'ho fatta indica que consegui algo.", "source": "https://www.treccani.it/vocabolario/ricerca/cavarsela/"},
{"a": "it-salire", "b": "it-scendere", "kind": "opposition", "dimension": "Direção do deslocamento", "aText": "Subir ou embarcar.", "bText": "Descer ou desembarcar.", "common": "Ambos descrevem movimento e podem referir-se a transporte.", "relation": "São opostos espaciais: salire sul treno / scendere dal treno.", "source": "https://www.treccani.it/vocabolario/ricerca/salire/"},
{"a": "it-eppure", "b": "it-tuttavia", "kind": "differential", "dimension": "Concessão e contraexpectativa", "aText": "Introduz resultado contrário ao esperado, muitas vezes enfático.", "bText": "Introduz uma ressalva, comum na argumentação formal.", "common": "Ambos introduzem contraste sem necessariamente negar o primeiro fato.", "relation": "Eppure pode soar mais enfático na conversação; tuttavia organiza ressalvas no registro argumentativo.", "source": "https://www.treccani.it/vocabolario/ricerca/eppure/"},
{"a": "it-appena", "b": "it-ormai", "kind": "differential", "dimension": "Fase temporal", "aText": "Indica um acontecimento recente ou imediatamente relacionado a outro.", "bText": "Indica uma etapa já atingida ou prestes a ser atingida.", "common": "Ambos situam eventos no tempo.", "relation": "Sono appena arrivato enfatiza recência; ormai è tardi enfatiza uma situação estabelecida.", "source": "https://www.treccani.it/vocabolario/ricerca/appena/"},
{"a": "it-appunto", "b": "it-insomma", "kind": "differential", "dimension": "Organização discursiva", "aText": "Confirma precisamente um ponto ou observação.", "bText": "Resume, encerra ou formula uma avaliação hesitante.", "common": "Ajudam a organizar a conversa.", "relation": "Appunto retoma um ponto específico; insomma tende a reunir ou avaliar o discurso anterior.", "source": "https://www.treccani.it/vocabolario/ricerca/appunto/"},
{"a": "it-congettura", "b": "it-assunto", "kind": "differential", "dimension": "Estatuto epistêmico", "aText": "Hipótese ainda não demonstrada.", "bText": "Premissa adotada como ponto de partida.", "common": "Ambos podem integrar um raciocínio.", "relation": "Uma congettura exige confirmação; um assunto é tomado como base, a ser eventualmente questionada.", "source": "https://www.treccani.it/vocabolario/ricerca/congettura/"},
{"a": "it-confutare", "b": "it-smentire", "kind": "differential", "dimension": "Contestação de afirmações", "aText": "Refutar uma tese por argumentação ou prova.", "bText": "Negar uma afirmação, ou demonstrar sua falsidade.", "common": "Ambos contestam enunciados.", "relation": "Confutare enfatiza a desmontagem argumentativa; smentire pode significar simplesmente desmentir uma notícia.", "source": "https://www.treccani.it/vocabolario/ricerca/confutare/"},
{"a": "it-desumere", "b": "it-evincere", "kind": "differential", "dimension": "Inferência", "aText": "Extrair uma informação a partir de indícios ou textos.", "bText": "Inferir uma conclusão a partir de informações disponíveis.", "common": "São próximos no registro escrito e intelectual.", "relation": "O contraste é tênue: ambos expressam inferência; desumere costuma enfatizar a origem da informação e evincere a conclusão reconhecível.", "source": "https://www.treccani.it/vocabolario/ricerca/desumere/"},
{"a": "it-riscontro", "b": "it-attendibilita", "kind": "differential", "dimension": "Verificação e confiança", "aText": "Elemento que permite comparar ou verificar um dado; também resposta.", "bText": "Qualidade daquilo que merece confiança.", "common": "Ambos contribuem para avaliar uma alegação.", "relation": "Um riscontro pode apoiar a attendibilità de uma informação, mas não equivale à confiabilidade em si.", "source": "https://www.treccani.it/vocabolario/ricerca/riscontro/"},
{"a": "it-morbido", "b": "it-leggero", "kind": "differential", "dimension": "Propriedades perceptivas", "aText": "Macio, que cede ao toque.", "bText": "Leve, de pouco peso ou intensidade.", "common": "Descrevem qualidades sensíveis.", "relation": "Uma almofada pode ser morbida e pesada; um objeto metálico pode ser leggero e duro.", "source": "https://www.treccani.it/vocabolario/ricerca/morbido/"},
{"a": "it-pieno", "b": "it-vuoto", "kind": "opposition", "dimension": "Quantidade e conteúdo", "aText": "Cheio, ocupado por conteúdo.", "bText": "Vazio, sem conteúdo relevante.", "common": "Descrevem o conteúdo de um recipiente ou espaço.", "relation": "Oposição: un bicchiere pieno / un bicchiere vuoto.", "source": "https://www.treccani.it/vocabolario/ricerca/pieno/"}
].map(Object.freeze));
const key=r=>"comparison--"+r.a+"--"+r.b;
const find=(a,b)=>all.find(r=>(r.a===a&&r.b===b)||(r.a===b&&r.b===a));
const byKey=id=>all.find(r=>key(r)===id);
const other=(r,id)=>r.a===id?r.b:r.a;
const title=(r,map)=>map.get(r.a)?.term+" × "+map.get(r.b)?.term;
function prompt(r,map,mode){const a=map.get(r.a),b=map.get(r.b);return {question:(mode==="differential"?"Distinga ":"Explique a relação entre ")+a.term+" e "+b.term+" — "+r.dimension+".",answer:a.term+": "+r.aText+"\n\n"+b.term+": "+r.bText+"\n\n"+r.relation,detail:"Comparação "+kinds[r.kind].toLowerCase()+" · "+r.dimension};}
window.LexiconComparisons=Object.freeze({all,kinds,key,find,byKey,other,title,prompt});
})();
