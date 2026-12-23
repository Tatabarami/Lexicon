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
,
{"a": "olf-odorant", "b": "olf-volatile-organic-compound", "kind": "differential", "dimension": "Volatilidade e atividade sensorial", "aText": "Odorante — Composto capaz de estimular o olfato.", "bText": "Composto orgânico volátil (VOC) — Composto orgânico que pode passar à fase gasosa.", "common": "Comparação de conceitos do mesmo domínio científico.", "relation": "Ser volátil possibilita transporte pelo ar, mas não garante atividade olfativa.", "source": "https://goldbook.iupac.org/", "extraSource": "https://goldbook.iupac.org/"},
{"a": "olf-volatility", "b": "olf-vapour-pressure", "kind": "complementary", "dimension": "Tendência de escape e equilíbrio", "aText": "Volatilidade — Tendência de uma substância a passar ao estado gasoso.", "bText": "Pressão de vapor — Pressão do vapor em equilíbrio com uma fase condensada à temperatura definida.", "common": "Comparação de conceitos do mesmo domínio científico.", "relation": "Pressão de vapor é uma propriedade termodinâmica em condições definidas; volatilidade é uma tendência de passagem à fase gasosa.", "source": "https://iupac.org/recommendation/henrys-law-constants/", "extraSource": "https://iupac.org/recommendation/henrys-law-constants/"},
{"a": "olf-headspace", "b": "olf-partition-coefficient", "kind": "complementary", "dimension": "Distribuição entre fases", "aText": "Espaço de cabeça — Fase gasosa acima de uma matriz sólida ou líquida.", "bText": "Coeficiente de partição — Razão de concentrações de uma espécie em duas fases no equilíbrio.", "common": "Comparação de conceitos do mesmo domínio científico.", "relation": "O coeficiente de partição descreve uma relação de equilíbrio; o headspace é a fase gasosa que pode ou não estar em equilíbrio.", "source": "https://iupac.org/recommendation/henrys-law-constants/", "extraSource": "https://iupac.org/recommendation/henrys-law-constants/"},
{"a": "olf-maillard-reaction", "b": "olf-caramelization", "kind": "differential", "dimension": "Reações térmicas", "aText": "Reação de Maillard — Rede de reações entre grupos amino e açúcares redutores.", "bText": "Caramelização — Transformações térmicas de açúcares sem depender de reação com grupos amino.", "common": "Comparação de conceitos do mesmo domínio científico.", "relation": "Maillard envolve reagentes aminados e açúcares redutores; caramelização corresponde a transformações térmicas de açúcares.", "source": "https://iupac.org/recommendation/henrys-law-constants/", "extraSource": "https://iupac.org/recommendation/henrys-law-constants/"},
{"a": "olf-orthonasal-olfaction", "b": "olf-retronasal-olfaction", "kind": "differential", "dimension": "Rota de transporte dos voláteis", "aText": "Olfação ortonasal — Olfação por ar que entra nas narinas a partir do ambiente.", "bText": "Olfação retronasal — Olfação de voláteis que chegam à cavidade nasal a partir da boca e faringe.", "common": "Comparação de conceitos do mesmo domínio científico.", "relation": "As duas vias alcançam o epitélio olfativo, mas a origem do fluxo e o contexto sensorial diferem.", "source": "https://www.ncbi.nlm.nih.gov/books/NBK11039/", "extraSource": "https://www.ncbi.nlm.nih.gov/books/NBK11039/"},
{"a": "olf-olfactory-receptor", "b": "olf-signal-transduction", "kind": "processual", "dimension": "Da ligação ao sinal", "aText": "Receptor olfativo — Proteína receptora capaz de responder a certos estímulos químicos.", "bText": "Transdução de sinal — Conversão de um estímulo em mudança de sinal celular.", "common": "Comparação de conceitos do mesmo domínio científico.", "relation": "O receptor participa do reconhecimento químico e inicia etapas que podem modificar a atividade elétrica.", "source": "https://www.ncbi.nlm.nih.gov/books/NBK55985/", "extraSource": "https://www.ncbi.nlm.nih.gov/books/NBK11039/"},
{"a": "olf-cyclic-amp", "b": "olf-cng-channel", "kind": "processual", "dimension": "Mensageiro e canal", "aText": "AMP cíclico (cAMP) — Mensageiro intracelular derivado de ATP.", "bText": "Canal regulado por nucleotídeos cíclicos — Canal iônico cuja abertura responde a nucleotídeos cíclicos.", "common": "Comparação de conceitos do mesmo domínio científico.", "relation": "O AMP cíclico atua sobre canais CNG, que conduzem íons e participam da transdução.", "source": "https://www.ncbi.nlm.nih.gov/books/NBK11039/", "extraSource": "https://www.ncbi.nlm.nih.gov/books/NBK11039/"},
{"a": "olf-olfactory-bulb", "b": "olf-piriform-cortex", "kind": "processual", "dimension": "Processamento central", "aText": "Bulbo olfativo — Estrutura cerebral que recebe a entrada primária dos neurônios olfativos.", "bText": "Córtex piriforme — Região cortical que recebe projeções olfativas e participa da representação de odores.", "common": "Comparação de conceitos do mesmo domínio científico.", "relation": "O bulbo transmite sinais a regiões como o piriforme, que integra padrões de entrada e associações.", "source": "https://www.ncbi.nlm.nih.gov/books/NBK11158/", "extraSource": "https://www.ncbi.nlm.nih.gov/books/NBK92786/"},
{"a": "olf-detection-threshold", "b": "olf-recognition-threshold", "kind": "differential", "dimension": "Detectar versus reconhecer", "aText": "Limiar de detecção — Concentração ou intensidade de estímulo associada a um critério de desempenho de detecção.", "bText": "Limiar de reconhecimento — Nível associado à identificação de determinada qualidade ou identidade do estímulo.", "common": "Comparação de conceitos do mesmo domínio científico.", "relation": "Perceber presença não exige identificar a qualidade; os dois limiares requerem tarefas e critérios distintos.", "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6051764/", "extraSource": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6051764/"},
{"a": "olf-olfactory-adaptation", "b": "olf-habituation", "kind": "differential", "dimension": "Redução de resposta", "aText": "Adaptação olfativa — Diminuição de resposta ou sensibilidade durante exposição olfativa.", "bText": "Habituação — Redução de resposta comportamental a estímulo repetido que não decorre apenas de fadiga sensorial.", "common": "Comparação de conceitos do mesmo domínio científico.", "relation": "Adaptação pode ocorrer em níveis sensoriais; habituação é aprendizagem não associativa definida comportamentalmente.", "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6051764/", "extraSource": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6051764/"},
{"a": "olf-aroma-type", "b": "olf-aroma-descriptor", "kind": "hierarchical", "dimension": "Hierarquia descritiva", "aText": "Tipo aromático — Categoria ampla de qualidades olfativas em uma taxonomia.", "bText": "Descritor aromático — Termo usado para comunicar uma qualidade percebida.", "common": "Comparação de conceitos do mesmo domínio científico.", "relation": "Um tipo aromático organiza categorias amplas; descritores distinguem qualidades dentro ou entre categorias.", "source": "https://www.foodpairing.com/how-to-interpret-an-aroma-profile/", "extraSource": "https://www.foodpairing.com/industry/glossary/definition/aroma-descriptors/"},
{"a": "olf-gas-chromatography-mass-spectrometry", "b": "olf-gas-chromatography-olfactometry", "kind": "differential", "dimension": "Identidade química e relevância sensorial", "aText": "Cromatografia gasosa-espectrometria de massas (GC-MS) — Acoplamento de separação cromatográfica e detecção por massas.", "bText": "Cromatografia gasosa-olfatometria (GC-O) — Cromatografia com avaliação olfativa do efluente da coluna.", "common": "Comparação de conceitos do mesmo domínio científico.", "relation": "GC-MS caracteriza sinais por massas; GC-O localiza eventos de odor por avaliação humana. Podem ser complementares.", "source": "https://books.rsc.org/books/edited-volume/744/chapter-abstract/408592/Gas-Chromatography-Olfactometry-Principles", "extraSource": "https://books.rsc.org/books/edited-volume/744/chapter-abstract/408592/Gas-Chromatography-Olfactometry-Principles"},
{"a": "olf-odour-activity-value", "b": "olf-omission-experiment", "kind": "complementary", "dimension": "Indicador e teste de contribuição", "aText": "Valor de atividade odorante (OAV) — Razão entre concentração de odorante e limiar de odor comparável.", "bText": "Experimento de omissão — Comparação sensorial de um modelo completo com outro sem determinado constituinte.", "common": "Comparação de conceitos do mesmo domínio científico.", "relation": "O OAV orienta hipóteses sobre potência; a omissão testa contribuição no contexto de um modelo sensorial.", "source": "https://books.rsc.org/books/edited-volume/744/chapter-abstract/408592/Gas-Chromatography-Olfactometry-Principles", "extraSource": "https://books.rsc.org/books/edited-volume/744/chapter-abstract/408592/Gas-Chromatography-Olfactometry-Principles"},
{"a": "olf-molecular-similarity", "b": "olf-aromatic-similarity", "kind": "differential", "dimension": "Estrutura versus percepção", "aText": "Similaridade molecular — Semelhança entre representações de estruturas moleculares.", "bText": "Similaridade aromática — Proximidade entre perfis ou qualidades olfativas segundo medida definida.", "common": "Comparação de conceitos do mesmo domínio científico.", "relation": "Similaridade química e similaridade sensorial são medidas com variáveis, métricas e pressupostos distintos.", "source": "https://www.nature.com/articles/srep00196", "extraSource": "https://www.nature.com/articles/srep00196"},
{"a": "olf-taste", "b": "olf-flavour-perception", "kind": "hierarchical", "dimension": "Modalidade e experiência integrada", "aText": "Gustação — Modalidade sensorial associada a estímulos que ativam o sistema gustativo.", "bText": "Percepção de sabor global — Experiência integrada de atributos sensoriais durante o consumo.", "common": "Comparação de conceitos do mesmo domínio científico.", "relation": "Gustação é uma dimensão sensorial; a percepção de sabor global inclui também olfato, textura e outras pistas.", "source": "https://www.nature.com/articles/srep00196", "extraSource": "https://www.nature.com/articles/srep00196"},
{"a": "olf-aroma-reconstitution", "b": "olf-omission-experiment", "kind": "processual", "dimension": "Validar contribuição", "aText": "Reconstituição de aroma — Construção experimental de mistura que tenta reproduzir o perfil original.", "bText": "Experimento de omissão — Comparação sensorial de um modelo completo com outro sem determinado constituinte.", "common": "Comparação de conceitos do mesmo domínio científico.", "relation": "Primeiro constrói-se um modelo de aroma; comparar modelo completo e modelo de omissão investiga o papel de um constituinte.", "source": "https://books.rsc.org/books/edited-volume/744/chapter-abstract/408592/Gas-Chromatography-Olfactometry-Principles", "extraSource": "https://books.rsc.org/books/edited-volume/744/chapter-abstract/408592/Gas-Chromatography-Olfactometry-Principles"},
{"a": "fil-realismo-ingenuo", "b": "fil-disjuntivismo", "kind": "complementary", "dimension": "Constituição e diferença entre casos", "aText": "Tese segundo a qual, em episódios verídicos de apreensão sensível, objetos e propriedades do mundo independente do sujeito podem integrar constitutivamente o caráter da vivência, e não apenas causar um estado interno que os represente.", "bText": "Família de posições que recusa tratar indistintamente os casos bem-sucedidos e certos casos enganosos como episódios de uma mesma natureza fundamental, ainda que o sujeito não consiga diferenciá-los introspectivamente.", "common": "Ambas investigam o contato sensível com o mundo.", "relation": "O primeiro descreve positivamente a constituição do caso verídico; o segundo rejeita determinada tese de fator comum entre casos. Um não implica automaticamente todas as versões do outro.", "source": "https://plato.stanford.edu/entries/perception-problem/", "extraSource": "https://plato.stanford.edu/entries/perception-disjunctive/"},
{"a": "fil-realismo-ingenuo", "b": "fil-dados-sensoriais", "kind": "opposition", "dimension": "Objeto imediato da experiência", "aText": "Tese segundo a qual, em episódios verídicos de apreensão sensível, objetos e propriedades do mundo independente do sujeito podem integrar constitutivamente o caráter da vivência, e não apenas causar um estado interno que os represente.", "bText": "Entidades postuladas por determinadas teorias como objetos imediatos da consciência sensível, mediante as quais se procura explicar a apresentação de qualidades aparentes independentemente de elas pertencerem aos objetos físicos ordinários.", "common": "Ambos procuram explicar a apresentação sensível de propriedades.", "relation": "O primeiro admite objetos ordinários como constituintes do caso verídico; a teoria clássica dos dados sensoriais distingue objetos sensíveis imediatos de objetos físicos.", "source": "https://plato.stanford.edu/entries/perception-problem/", "extraSource": "https://plato.stanford.edu/entries/perception-problem/"},
{"a": "fil-experiencia-perceptiva", "b": "fil-justificacao-perceptiva", "kind": "differential", "dimension": "Episódio e estatuto normativo", "aText": "Modo pelo qual o mundo ou o próprio corpo se apresenta sensivelmente a um sujeito, com um caráter qualitativo e uma aparente abertura ao ambiente que não se reduz necessariamente a um juízo sobre aquilo que é percebido.", "bText": "Relação normativa pela qual um episódio sensível pode conferir ao sujeito razões ou fundamento para uma crença acerca do mundo, dependendo das condições relevantes de formação, apresentação e eventual derrota dessa crença.", "common": "Ambos dizem respeito à relação do sujeito com o ambiente.", "relation": "Experimentar uma aparência é um episódio; justificá-la como base de uma crença é uma questão normativa. A experiência pode fornecer uma razão sem garantir verdade.", "source": "https://plato.stanford.edu/entries/perception-problem/", "extraSource": "https://plato.stanford.edu/entries/perception-justification/"},
{"a": "fil-disjuntivismo", "b": "fil-justificacao-perceptiva", "kind": "complementary", "dimension": "Diferença metafísica e epistêmica", "aText": "Família de posições que recusa tratar indistintamente os casos bem-sucedidos e certos casos enganosos como episódios de uma mesma natureza fundamental, ainda que o sujeito não consiga diferenciá-los introspectivamente.", "bText": "Relação normativa pela qual um episódio sensível pode conferir ao sujeito razões ou fundamento para uma crença acerca do mundo, dependendo das condições relevantes de formação, apresentação e eventual derrota dessa crença.", "common": "Ambos examinam casos bem-sucedidos e enganosos.", "relation": "Uma versão epistêmica do disjuntivismo diferencia as razões disponíveis nos casos; a teoria da justificação investiga mais amplamente o fundamento oferecido por experiências.", "source": "https://plato.stanford.edu/entries/perception-disjunctive/", "extraSource": "https://plato.stanford.edu/entries/perception-justification/"},
{"a": "fil-conteudo-nao-conceitual", "b": "fil-justificacao-perceptiva", "kind": "complementary", "dimension": "Estrutura da experiência e razões", "aText": "Hipótese de que um estado mental pode apresentar ou discriminar aspectos do mundo sem exigir que o sujeito possua todos os recursos classificatórios necessários para descrever aquilo que o estado apresenta.", "bText": "Relação normativa pela qual um episódio sensível pode conferir ao sujeito razões ou fundamento para uma crença acerca do mundo, dependendo das condições relevantes de formação, apresentação e eventual derrota dessa crença.", "common": "Ambos interrogam a transição entre experiência e juízo.", "relation": "A primeira tese trata das capacidades ou da estrutura do conteúdo; a segunda trata da razão para crer. É preciso argumentar se determinado tipo de conteúdo pode conferir justificação.", "source": "https://plato.stanford.edu/entries/content-nonconceptual/", "extraSource": "https://plato.stanford.edu/entries/perception-justification/"},
{"a": "fil-conteudo-nao-conceitual", "b": "fil-penetracao-cognitiva", "kind": "differential", "dimension": "Requisitos conceituais e direção causal", "aText": "Hipótese de que um estado mental pode apresentar ou discriminar aspectos do mundo sem exigir que o sujeito possua todos os recursos classificatórios necessários para descrever aquilo que o estado apresenta.", "bText": "Hipótese de que estados como crenças, expectativas ou desejos podem alterar a própria experiência sensível de maneira dependente de seu conteúdo, e não apenas modificar o julgamento, a lembrança ou a resposta posterior do sujeito.", "common": "Ambos exploram a fronteira entre perceber e pensar.", "relation": "Uma tese pergunta se são exigidos conceitos para um conteúdo; a outra se estados cognitivos podem modificar a experiência. Não aceitar uma não decide a outra.", "source": "https://plato.stanford.edu/entries/content-nonconceptual/", "extraSource": "https://plato.stanford.edu/entries/perception-justification/"},
{"a": "fil-penetracao-cognitiva", "b": "fil-justificacao-perceptiva", "kind": "complementary", "dimension": "Influência e circularidade", "aText": "Hipótese de que estados como crenças, expectativas ou desejos podem alterar a própria experiência sensível de maneira dependente de seu conteúdo, e não apenas modificar o julgamento, a lembrança ou a resposta posterior do sujeito.", "bText": "Relação normativa pela qual um episódio sensível pode conferir ao sujeito razões ou fundamento para uma crença acerca do mundo, dependendo das condições relevantes de formação, apresentação e eventual derrota dessa crença.", "common": "Ambos interessam à avaliação da força evidencial da percepção.", "relation": "Uma crença que influencia a experiência pode comprometer a independência de determinada evidência; isso depende do tipo de influência e do caso.", "source": "https://plato.stanford.edu/entries/perception-justification/", "extraSource": "https://plato.stanford.edu/entries/perception-justification/"},
{"a": "fil-objeto-olfativo", "b": "fil-individuacao-dos-sentidos", "kind": "differential", "dimension": "Unidade percebida versus modalidade", "aText": "Aquilo que pode ser individualizado ou apresentado em uma experiência de cheiro como unidade relevante, cuja natureza é disputada entre abordagens centradas na fonte material, em qualidades odoríferas, em eventos e em entidades percebidas.", "bText": "Problema de determinar quais critérios permitem distinguir e agrupar modalidades de acesso sensível ao mundo, decidindo quando capacidades ou episódios pertencem à mesma modalidade e quando constituem modalidades diferentes.", "common": "Ambos problematizam o transplante de modelos visuais para o olfato.", "relation": "O primeiro pergunta o que é individualizado na experiência; o segundo pergunta como agrupar e distinguir capacidades sensoriais.", "source": "https://www.uky.edu/~cebatt2/research/Smelling-Lessons-Journal.pdf", "extraSource": "https://academic.oup.com/edited-volume/34486/chapter-abstract/292577939"},
{"a": "fil-esquema-corporal", "b": "fil-experiencia-perceptiva", "kind": "complementary", "dimension": "Corpo e acesso ao ambiente", "aText": "Organização dinâmica das capacidades sensório-motoras mediante a qual o sujeito coordena postura, movimento e ação no espaço, frequentemente sem necessitar de uma descrição consciente e explícita da posição de cada membro.", "bText": "Modo pelo qual o mundo ou o próprio corpo se apresenta sensivelmente a um sujeito, com um caráter qualitativo e uma aparente abertura ao ambiente que não se reduz necessariamente a um juízo sobre aquilo que é percebido.", "common": "Ambos podem ser analisados no contexto de ação situada.", "relation": "A organização prática do corpo abre possibilidades de movimento; a experiência perceptiva é um fenômeno mais amplo, cuja relação com tais capacidades é investigada.", "source": "https://plato.stanford.edu/entries/merleau-ponty/", "extraSource": "https://plato.stanford.edu/entries/perception-problem/"},
{"a": "fil-dados-sensoriais", "b": "fil-disjuntivismo", "kind": "differential", "dimension": "Entidade imediata e fator comum", "aText": "Entidades postuladas por determinadas teorias como objetos imediatos da consciência sensível, mediante as quais se procura explicar a apresentação de qualidades aparentes independentemente de elas pertencerem aos objetos físicos ordinários.", "bText": "Família de posições que recusa tratar indistintamente os casos bem-sucedidos e certos casos enganosos como episódios de uma mesma natureza fundamental, ainda que o sujeito não consiga diferenciá-los introspectivamente.", "common": "Ambos respondem ao problema dos casos falhos.", "relation": "Certas teorias de dados sensoriais propõem um intermediário para explicar as aparências; o disjuntivismo rejeita postular automaticamente a mesma natureza fundamental nos casos verídico e alucinatório.", "source": "https://plato.stanford.edu/entries/perception-problem/", "extraSource": "https://plato.stanford.edu/entries/perception-disjunctive/"}
].map(Object.freeze));
const key=r=>"comparison--"+r.a+"--"+r.b;
const find=(a,b)=>all.find(r=>(r.a===a&&r.b===b)||(r.a===b&&r.b===a));
const byKey=id=>all.find(r=>key(r)===id);
const other=(r,id)=>r.a===id?r.b:r.a;
const title=(r,map)=>map.get(r.a)?.term+" × "+map.get(r.b)?.term;
function prompt(r,map,mode){const a=map.get(r.a),b=map.get(r.b);return {question:(mode==="differential"?"Distinga ":"Explique a relação entre ")+a.term+" e "+b.term+" — "+r.dimension+".",answer:a.term+": "+r.aText+"\n\n"+b.term+": "+r.bText+"\n\n"+r.relation,detail:"Comparação "+kinds[r.kind].toLowerCase()+" · "+r.dimension};}
window.LexiconComparisons=Object.freeze({all,kinds,key,find,byKey,other,title,prompt});
})();
