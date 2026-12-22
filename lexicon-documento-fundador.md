# LEXICON
## Especificação fundadora

**Versão 1.0 do documento | 22 de dezembro de 2026**

Sistema pessoal de gestão, aprendizagem e produção de conhecimento.

**Estado:** proposta arquitetônica fundadora. A implementação multidisciplinar começa na versão 11.0 do aplicativo; este documento não constitui uma migração executada nem um esquema SQL definitivo.

> O valor de um sistema pessoal de conhecimento não se mede apenas pela quantidade de informações que armazena, mas pela capacidade de compreender, relacionar, aplicar e produzir inferências a partir delas.

### Como ler este documento

- Princípios permanentes: o que todas as versões devem preservar.
- Arquitetura conceitual e técnica: como separar responsabilidades e representar conhecimento.
- Regras operacionais: como editar, estudar, publicar e proteger informações.
- Evolução: como chegar à arquitetura desejada sem comprometer o patrimônio já construído.

Esta especificação é a referência para futuras decisões de desenvolvimento. Uma modificação que contrarie seus princípios deve ser explicitada, justificada e aprovada pelo proprietário antes de ser implementada.

## 1. Propósito e princípios permanentes

O Lexicon nasce como um dicionário de Python, mas passa a ser concebido como uma infraestrutura pessoal, multidisciplinar e extensível de conhecimento. Seu propósito é apoiar três atividades complementares: **aprender, investigar e produzir**.

- **Aprender:** adquirir, recordar e compreender conceitos com progressão de profundidade.
- **Investigar:** explorar relações, localizar lacunas, formular perguntas e avaliar fontes.
- **Produzir:** elaborar explicações, hipóteses, argumentos e inferências próprias, distinguindo-os de conhecimentos documentados.

### Princípios de projeto

1. **Continuidade.** Nenhuma atualização deve apagar, reinicializar ou reclassificar silenciosamente o trabalho do proprietário.
2. **Identidade independente da apresentação.** Um conceito conserva sua identidade ao mudar de título, tradução, categoria ou definição.
3. **Multidisciplinaridade sem duplicação.** Uma mesma entidade pode integrar diversas disciplinas; palavras idênticas não determinam conceitos idênticos.
4. **Rigor antes de quantidade.** Uma lacuna manifesta é preferível a uma informação não fundamentada ou a uma relação artificial.
5. **Rastreabilidade.** Afirmações documentadas possibilitam voltar à fonte e identificar o contexto em que são válidas.
6. **Autonomia epistemológica.** O sistema apoia a compreensão e a inferência, sem confundir sua resposta de referência com uma prova de aprendizagem.
7. **Privacidade por padrão.** Aprendizagem pessoal e rascunhos são privados; publicação de conteúdo é ato deliberado.
8. **Simplicidade operacional.** O proprietário deve ampliar o acervo por meio da interface, sem depender de mudanças de código para cada verbete.
9. **Portabilidade.** Dados e relações devem poder ser exportados em formatos abertos e restaurados sem depender do fornecedor de hospedagem.
10. **Evolução modular.** Novas disciplinas acrescentam extensões; não exigem reinventar ou duplicar o núcleo.

### Critério de sucesso

Ao fim de uma sessão, o sistema deve ajudar o estudante a responder não só “o que é isso?”, mas “como funciona?”, “com o que se relaciona?”, “quando se aplica?” e “o que posso inferir?”. Nenhuma métrica isolada equivale ao domínio real de um conceito.

## 2. Arquitetura de responsabilidades

As seis camadas a seguir são fronteiras de responsabilidade, não necessariamente seis serviços. A primeira implementação poderá funcionar como uma aplicação web estática com módulos JavaScript e banco PostgreSQL gerenciado pelo Supabase.

| Camada | Responsabilidade exclusiva |
| --- | --- |
| Taxonomia | Domínios, subdomínios, categorias e navegação. |
| Ontologia | Identidade dos conceitos, termos, relações, tipos e comparações. |
| Epistemologia | Definições, fontes, contexto, evidência, proveniência e revisão editorial. |
| Aprendizagem | Questões, flashcards, sessões, respostas de referência e agendamento. |
| Metacognição | Confiança, interesse, importância, compreensão, anotações e avaliação pessoal. |
| Persistência e acesso | Banco, autenticação, autorização, sincronização, exportação, migração e recuperação. |

### Fronteiras de implementação

- Apresentação: telas, filtros, navegação, tipografia, acessibilidade e componentes reutilizáveis.
- Aplicação: casos de uso, como criar conceito, publicar definição, registrar uma revisão ou montar uma sessão.
- Domínio: regras de identidade, classificação, relações, revisão e validação.
- Dados: repositórios que isolam o formato de armazenamento e a comunicação com o banco.

A interface nunca é a única responsável por validar permissões ou integridade. Os módulos de dados não devem conter regras de exibição. Os algoritmos de estudo não reescrevem as explicações oficiais.

### Núcleo e extensões

O núcleo é universal. Italiano poderá acrescentar flexões, exemplos de uso e áudio; Python, exemplos de execução; química, propriedades e unidades; filosofia, teses, objeções e tradições; EMCA, excertos, convenções de transcrição e referências de corpus. Extensões devem adotar esquemas próprios e vincular-se a entidades do núcleo. Um novo módulo não deve alterar o significado de campos preexistentes nem encher todos os registros de campos irrelevantes.

Não são requisitos iniciais: microserviços, banco de grafos separado, contas públicas com edição, assinatura paga, geração automática de relações ou IA integrada. Sua adoção dependerá de necessidade demonstrada.

## 3. Taxonomia e identidade conceitual

### Domínios

Domínios e subdomínios formam uma árvore de navegação: ciência da computação, línguas, ciências da percepção, química e mixologia, filosofia, linguagem e interação. O proprietário pode criar, renomear, mover e arquivar categorias. Ciclos na hierarquia não são admitidos.

A árvore organiza acesso, mas não impõe a estrutura do conhecimento. A associação de conceito a domínio é de muitos para muitos. Volatilidade pode ser consultada em química, fisiologia olfativa e mixologia por meio de um único registro, enquanto uma perspectiva específica pode receber uma definição contextualizada.

### Conceitos, termos e sentidos

- **Conceito:** unidade identificável de significado ou objeto de estudo, com um identificador permanente opaco (UUID ou equivalente). O identificador não é traduzido e não depende do título.
- **Termo:** expressão em determinado idioma ou registro, associada ao conceito; pode ser nome preferencial, tradução, variante, sinônimo ou abreviação.
- **Sentido:** delimitação que distingue usos homônimos; por exemplo, character encoding e neural encoding são registros distintos, não traduções recíprocas.
- **Tipo:** natureza do objeto de estudo; por exemplo, conceito, termo linguístico, processo, mecanismo, princípio, método, teoria, hipótese, fenômeno, argumento ou evidência.

Os tipos são classificações editoriais revisáveis, não categorias metafísicas necessariamente exclusivas. Uma palavra italiana com múltiplos sentidos poderá ter registros separados por sentido; traduções aproximadas devem ser marcadas como tais.

### Regras de identidade

Renomear, mover, traduzir ou corrigir um conceito não cria outro conceito. Dividir um registro semanticamente ambíguo ou fundir duplicatas exige decisão explícita, justificativa, mapa entre identificadores e revisão do histórico. Não se deve copiar a confiança ou o desempenho para um conceito novo como se já tivesse sido aprendido.

Registros com histórico devem ser arquivados antes de qualquer exclusão. O dicionário ativo e a fila de flashcards excluem itens arquivados; suas notas, relações e revisões permanecem disponíveis ao proprietário, salvo pedido expresso de eliminação.

## 4. Epistemologia e proveniência

### Três níveis de definição

1. **Sucinta:** delimita o conceito de modo preciso e recuperável rapidamente.
2. **Aprofundada:** explica mecanismo, contexto, distinções, limites e exemplos relevantes.
3. **Pormenorizada:** apresenta síntese técnica fundamentada e encaminha à literatura ou documentação mais adequada.

O terceiro nível não significa copiar integralmente textos da internet. A redação própria, a citação breve permitida e o acesso à fonte devem ser distinguidos. A abertura progressiva permanece disponível no dicionário e nos flashcards.

### Proveniência por afirmação e versão

Uma fonte deve ser reutilizável, com título, autoria ou instituição, data ou edição quando conhecida, URL ou identificador persistente, localização relevante (seção, página ou trecho) e data de consulta quando pertinente. Uma definição pode usar diversas fontes, e uma fonte pode sustentar definições e relações diversas. O vínculo deve esclarecer o que a referência sustenta, não apenas listar bibliografia genérica.

O texto publicado recebe versão, data, responsável e estado editorial. Alterações posteriores preservam a versão anterior; revisões de aprendizado podem apontar para a versão da pergunta ou resposta efetivamente exibida.

### Natureza, sustento e estado editorial

Separar três eixos:

- Natureza da afirmação: definição convencional, descrição empírica, modelo, hipótese, interpretação filosófica ou inferência pessoal.
- Sustentação: não verificada, sustentada por fonte identificada, disputada ou insuficiente; a justificativa qualitativa acompanha o rótulo.
- Estado editorial: rascunho privado, em revisão, publicado ou arquivado.

Uma definição convencional não é avaliada pelos mesmos critérios de uma hipótese empírica. Teses controversas podem coexistir com seus autores e escopos, sem serem convertidas em consenso. Somente a informação revisada e deliberadamente publicada integra o acervo público de referência.

### Política de fontes e lacunas

Preferir documentação oficial em assuntos técnicos, obras e fontes primárias para conceitos filosóficos, e literatura pertinente e revisada para afirmações científicas, sem descartar trabalho secundário de qualidade. Não inventar citações, referências, resultados ou relações. Assinalar lacunas e incertezas. Uma anotação autoral não se torna automaticamente uma definição pública.

## 5. Relações e comparações

Uma relação constitui uma entidade própria e não apenas um link ou uma lista de termos relacionados. Deve registrar origem, destino, tipo, direção, contexto, explicação, fonte, natureza epistemológica, estado editorial e versão.

| Relação | Exemplo de direção |
| --- | --- |
| é um tipo de | Generator → Iterator |
| é parte de | Glomérulo olfativo → Bulbo olfativo |
| é pré-requisito de | A → B, somente se a dependência estiver definida no contexto |
| influencia | Temperatura → Pressão de vapor (para um sistema definido) |
| é operação inversa de | Encoding ↔ Decoding, quando a conversão é reversível |
| contrasta com | Mutabilidade ↔ Imutabilidade |
| exemplifica | Exemplo → Conceito |

O vocabulário é controlado, extensível e revisável. Cada tipo pode declarar direção, simetria e eventual inversa. Uma relação sem classificação pode existir como associação exploratória privada, sem ser apresentada como relação demonstrada. Inferência transitiva não é padrão: ela só é admitida quando o tipo e o contexto a justificam. Ciclos podem ser naturais em certas relações, mas não na árvore taxonômica nem nas hierarquias estritas.

### Comparar

Preservar o acervo inicial de comparações da versão 10.1, organizado em cinco modalidades: diferencial, complementar, hierárquica, processual e oposição. Cada comparação possui identidade, conceitos participantes, dimensão comparativa, características de cada participante, pontos em comum, relação ou distinção, fontes e estado editorial. Essas dimensões não são mutuamente exclusivas por natureza; a modalidade principal orienta a aprendizagem.

A comparação guiada sugere pares curados. A comparação livre permite examinar dois verbetes, com indicação explícita quando não existe análise documentada. Uma ligação na rede não autoriza inventar contraste. Uma relação interdisciplinar deve declarar em que sentido os domínios se conectam, inclusive quando se trata de uma analogia, e não de identidade ou causalidade.

### Exploração

O Knowledge Graph deve permitir focar um conceito, filtrar tipos e domínios, consultar evidência e navegar aos verbetes. Apenas ligações sustentadas e publicadas são apresentadas como parte do acervo público. Hipóteses pessoais e associações não verificadas podem ser exploradas em camada privada visualmente distinta.

## 6. Aprendizagem e metacognição

O estudo articula quatro operações: conhecer, compreender, relacionar e inferir. A recuperação ativa antecede a revelação da resposta. A revisão espaçada organiza o retorno aos itens; não substitui avaliação de raciocínio ou uso prático.

### Unidades e modalidades de estudo

Manter as modalidades de definição, inversa, relacional, diferencial, aplicada, inferencial e explicativa. Elas geram unidades de estudo vinculadas a um conceito, a uma comparação ou, futuramente, a uma relação ou caso aplicado.

- O identificador do cartão é persistente; a questão, resposta e fonte podem evoluir por revisão de conteúdo.
- Uma revisão de comparação não deve contar como domínio isolado dos dois conceitos. O desempenho de uma modalidade não deve ser automaticamente atribuído a outra.
- Preservar a regra atual de importância para o estudo administrativo: cartões de conceitos ativos com importância atribuída podem ser selecionados; comparações curadas exigem ambos os conceitos ativos e ao menos um elegível pelos filtros.
- Permitir seleção por domínio, categoria, importância, interesse, confiança, modalidade e estado de revisão, inclusive sessões que atravessem disciplinas.
- A programação de revisão deverá ser reproduzível e identificada por versão de algoritmo. Alterá-la não elimina o histórico nem altera silenciosamente intervalos existentes.
- A autoavaliação do cartão é registrada como evento datado. O sistema não deve anunciar correção automática sem um método efetivamente validado.

### Classificações pessoais

Escala de importância: Curioso (1), Útil (2), Importante (3), Necessário (4), Prioridade (5). Confiança e interesse: níveis de 1 a 5. Valor não avaliado é diferente de valor 1. A confiança é autorrelatada, não medida de veracidade da fonte.

Preservar as notas “Minha compreensão”, seus históricos de formulações, revisões, matriz de importância e confiança e registros de evolução. A importância no núcleo será global por conceito inicialmente; prioridades por disciplina são uma possível extensão, sem duplicar o conceito ou apagar classificações antigas.

Profundidade de compreensão é uma proposta posterior e distinta da confiança: reconhecer, definir, explicar, relacionar/aplicar, produzir inferências. Começa como autoavaliação se adotada. Qualquer indicador derivado de desempenho deverá mostrar seu critério e não ser interpretado como comprovação objetiva de domínio.

## 7. Modelo de dados lógico

A tabela a seguir explicita entidades e responsabilidades; nomes e campos físicos deverão ser confirmados na especificação técnica da versão 11.0. Chaves estrangeiras, unicidade, validação de estados e cardinalidades serão implementadas no banco conforme o esquema escolhido.

| Entidade ou conjunto | Responsabilidade e vínculo |
| --- | --- |
| domains | Identidade, nome e domínio pai; hierarquia acíclica. |
| concepts | Identidade estável, tipo, sentido, estado e metadados. |
| terms | Formas por idioma e tipo de termo; vínculos explícitos aos conceitos. |
| concept_domains | Associação muitos-para-muitos entre conceitos e domínios. |
| definitions + versions | Três níveis, contexto, publicação e versões imutáveis do conteúdo. |
| sources + source_links | Referências e vínculos com versões de definições, relações e comparações. |
| relation_types + relations | Tipos controlados, direção, origem/destino, contexto e justificativa. |
| comparisons + members | Identidade, modalidade, eixo, membros, explicação e versões. |
| study_items | Unidade de estudo com alvo válido, modalidade e identidade persistente. |
| personal_ratings | Classificações e escopo por proprietário e conceito; histórico. |
| personal_notes + versions | Formulações privadas por usuário e alvo garantido (conceito ou comparação). |
| study_progress | Estado de revisão por usuário e unidade de estudo. |
| review_events | Eventos idempotentes de revisão, versão do conteúdo e modalidade. |
| legacy_id_map | Correspondência explícita dos identificadores antigos aos novos; origem e destino. |
| migration_log | Versão do esquema, execução, resultados de validação e trilha de migração. |

### Restrições essenciais

Separar identificador, título e slug de URL. Não permitir referências órfãs ou alvos de estudo inexistentes. Vínculos polimórficos não devem aceitar IDs arbitrários sem validação referencial; utilizar tabela de alvos comum ou chaves estrangeiras especializadas. Identidades e eventos podem usar UUIDs; chaves antigas permanecem no mapa de migração. Eventos de revisão e históricos são preferencialmente aditivos; correções ou eliminações deliberadas exigem regras auditáveis e direitos de recuperação compatíveis com a privacidade.

O esquema lógico não exige todas as tabelas na primeira fase. A versão 11.0 deve entregar um núcleo íntegro, sem tabelas artificiais ou módulos vazios apenas para antecipar versões futuras.

## 8. Persistência, privacidade e publicação

### Separação de autoridades

O GitHub Pages continua sendo uma opção para hospedar a interface. O repositório armazena código, documentação arquitetônica, arquivos estáticos públicos e migrações; não armazena informações pessoais, backups privados, rascunhos ou chaves privilegiadas.

O banco relacional será a autoridade sobre os dados editáveis após a migração validada. Arquivos JSON podem continuar como sementes públicas de dados, exportações portáteis ou instantâneos de leitura claramente identificados. Não constituirão uma segunda autoridade concorrente para conteúdo editável.

O navegador pode manter cache e alterações pendentes. Alterações offline devem ser claramente sinalizadas e não podem substituir o conteúdo remoto silenciosamente. A resolução de conflitos exige versão esperada, confirmação ou uma mesclagem explicitamente definida e verificável.

### Modelo de permissões

| Ação | Visitante | Proprietário autenticado |
| --- | --- | --- |
| Ler verbetes e relações publicados | Sim | Sim |
| Estudar flashcards públicos sem gravação privada | Sim | Sim |
| Ler rascunhos e classificações pessoais | Não | Sim |
| Editar, publicar e arquivar conteúdo | Não | Sim |
| Registrar notas, revisões e classificações | Não | Sim |
| Gerenciar, exportar e importar backup privado | Não | Sim |

Manter o login administrativo sem senha por código enviado ao e-mail já autorizado, com identidade vinculada ao UID imutável existente. A interface não concede permissões. As políticas de Row Level Security (RLS), permissões de banco e funções expostas devem ser desenhadas para cada operação. Visitantes só acessam registros publicados. Chaves de publicação podem estar no cliente; chaves secretas, credenciais privilegiadas e backups privados nunca devem ser distribuídos no site ou no repositório.

A publicação deve ser explícita, separada do autosalvamento. Abas ocultas por JavaScript não constituem segurança. Testar acesso direto à API para visitantes, usuário autenticado não proprietário e proprietário, incluindo leitura e escrita. A documentação técnica oficial pertinente consta ao final.

### Backup e portabilidade

Um backup completo deverá conter versão de formato, metadados da exportação, entidades públicas e privadas, identificadores, relações, fontes, versões e histórico de estudo. Oferecer exportação de acervo público separadamente do backup privado. Um arquivo de backup privado é sensível e não deve ser enviado ao GitHub.

## 9. Continuidade: migração da versão 10.1

A arquitetura proposta é um objetivo; o aplicativo atual não será substituído por uma implementação nova sem verificação. O pacote 10.1 preserva a base pública e o armazenamento anterior, além das comparações curadas. A inspeção do código disponível confirma a chave local legada, mapas de classificações, histórico de aprendizagem e chaves de revisão de comparação.

### Inventário obrigatório antes de migrar

- Base publicada e arquivo de conceitos arquivados, incluindo IDs e conteúdo; modificações e conceitos novos feitos pelo proprietário; definições, exemplos, fontes e relações.
- Seleções históricas, importância, confiança, interesse, notas e suas versões, tipos de relações definidos pelo proprietário.
- Progresso e prazos de revisão; eventos de avaliação e mudanças de classificação; pares comparativos e seu progresso independente.
- Cópia sincronizada atual, alterações locais pendentes, mecanismo de recuperação e versão do esquema; UID existente e políticas em vigor.
- Código efetivamente publicado no GitHub e versão usada pelo navegador. A cópia de desenvolvimento não comprova o estado real do site.

### Sequência de migração

1. Exportar e validar o backup completo e obter instantâneo dos dados remotos e locais. Identificar divergências e resolver conflitos antes de prosseguir.
2. Congelar temporariamente escritas durante o corte final, mantendo leitura pública. Registrar a versão anterior e garantir que os arquivos de origem permaneçam preservados.
3. Criar novas tabelas e políticas aditivamente, sem apagar nem modificar destrutivamente a estrutura antiga. Usar ambiente de teste ou dados de cópia.
4. Converter dados com mapa determinístico de IDs. Preservar chaves de comparação, datas, notas, classificações, intervalos e proveniência. Campos ausentes permanecem não avaliados ou desconhecidos.
5. Validar contagens, correspondência dos IDs, ausência de órfãos, conteúdo e histórico por amostragem e comparação integral dos campos críticos. Testar reexecução idempotente; nenhum evento duplicado.
6. Testar leitura pública, administração, edição, sincronização, exportação, restauração, acesso direto e filtros, incluindo regressão das funções da 10.1.
7. Somente após aprovação expressa, publicar interface e ativar o novo armazenamento. Evitar versões antigas escrevendo na origem durante o corte.
8. Manter o estado anterior e o backup até aceitação. Se houver retorno após escritas novas, exportar e reconciliar essas escritas antes de restaurar a versão antiga; nunca descartar aprendizado novo.

A migração não deve pressupor que dados atualmente no navegador e na nuvem são iguais. Caso uma verificação falhe, interromper antes do corte, preservar ambos os estados e comunicar o problema.

## 10. Evolução e critérios de aceitação

| Etapa | Entrega pretendida |
| --- | --- |
| 11.0 | Núcleo multidisciplinar, taxonomia editável, identidade permanente, persistência relacional inicial e migração verificável. |
| 12.0 | Ontologia ampliada, proveniência estruturada, edição/publicação e comparações enriquecidas. |
| 13.0 | Módulos pedagógicos, sessões multidisciplinares e profundidade de compreensão. |
| 14.0 | Exploração de cadeias conceituais, relações interdisciplinares e exercícios de inferência. |
| 15.0 | Ambiente de pesquisa: perguntas, hipóteses, argumentos, registros experimentais e bibliografia. |

Os números constituem um roteiro, não datas de entrega ou promessa de funcionalidades. Cada etapa deve ser implementada em partes testáveis, sem exigir a realização integral do roteiro para uso imediato.

### Condições mínimas para aceitar a versão 11.0

- Os conceitos Python existentes continuam acessíveis, inclusive arquivo, desdobramentos, busca alfabética e navegação por relações.
- O proprietário consegue criar, editar, associar, mover e arquivar domínios e conceitos sem editar o JSON manualmente.
- Um mesmo conceito pode pertencer a vários domínios e manter uma única identidade; homônimos podem permanecer separados.
- O histórico anterior de notas, avaliações, classificações, progresso e comparações continua recuperável e íntegro.
- Visitantes leem o acervo deliberadamente publicado sem login, sem acesso a rascunhos, dados pessoais ou ações administrativas.
- Acesso administrativo por OTP existente funciona; as regras de autorização são verificadas no banco, não apenas na interface.
- As funcionalidades existentes (Knowledge Graph, Matrix, Comparar, flashcards, revisão e evolução) continuam operacionais e as novas interfaces respeitam o minimalismo editorial.
- Exportação/restauração verificada, atualização não destrutiva, validação de migração e plano de retorno documentados.
- Nenhuma funcionalidade essencial depende de um serviço pago novo sem decisão explícita do proprietário.

### Governança de mudanças

Cada versão terá objetivo, arquivos ou migrações alterados, testes realizados, limitações, instruções de atualização e compatibilidade declarada. Decisões arquitetônicas relevantes (p. ex., troca de persistência, mudança de identidade ou algoritmo) serão registradas em pequenas ADRs, contendo contexto, alternativas, decisão e consequências. Mudanças destrutivas, exposição de informações antes privadas e decisões irreversíveis exigem autorização específica.

O documento fundador é versionável. Seu conteúdo pode evoluir, mas não deve ser alterado silenciosamente para justificar um atalho. Seu compromisso central é a continuidade, a rastreabilidade e a autonomia intelectual.

## 11. Decisões abertas e referências técnicas

### Decisões ainda abertas

- Modelo físico definitivo das tabelas e estratégia de migração a partir de uma cópia real dos dados.
- Granularidade de permissões para eventual colaboração futura. A regra atual permanece: leitura pública e edição exclusiva do proprietário.
- Domínios iniciais além de Python e critérios editoriais de seleção dos primeiros verbetes.
- Quando introduzir extensões linguísticas, científicas e filosóficas e quais campos efetivamente precisam.
- Estratégia futura de revisão por modalidade, profundidade de compreensão e eventuais prioridades dependentes de disciplina.
- Política de resolução de conflitos entre dispositivos e limites de armazenamento adequados ao uso real.

Nenhuma dessas decisões impede a especificação inicial do núcleo. Antes da implementação, a especificação técnica da 11.0 deverá transformar os pontos respectivos em decisões verificáveis, testar o banco atual e acordar a migração.

### Referências técnicas consultadas

Estas são referências de implementação da persistência e segurança, não fontes dos conceitos científicos ou filosóficos do acervo. Consultadas em 22/12/2026.

- Supabase. Row Level Security. https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase. Securing your data. https://supabase.com/docs/guides/database/secure-data
- Supabase. Database overview. https://supabase.com/docs/guides/database/overview
- Supabase. Migrating to publishable and secret API keys. https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys

### Orientação de uso no desenvolvimento

Manter este documento como referência canônica em Markdown, idealmente sob controle de versão no repositório, e a edição PDF como cópia de leitura. Para cada nova solicitação de vibe coding, consultar o documento, preservar os invariantes e listar explicitamente qualquer divergência proposta. Não confundir este documento com uma instrução para executar migrações no banco.

**Lexicon: conhecer, compreender, relacionar, inferir.**
