# ADR-002 — Workspaces como fronteiras conceituais

Status: decisão adotada na prévia 11.0-alpha.1.1.
Contexto: depois de testar a taxonomia transversal na alpha.1, o proprietário concluiu que a integração indiscriminada de domínios não atende aos seus objetivos. As disciplinas devem compartilhar infraestrutura, não uma ontologia universal. Esta decisão complementa e revisa, especificamente, a taxonomia e as relações interdisciplinares previstas na especificação fundadora v1.0.

## Decisão

- Lexicon possui múltiplos workspaces, cada qual uma unidade autônoma de estudo, com identidade, nome, ciclo de vida e catálogo próprios.
- Cada conceito tem exatamente um workspace proprietário. Homônimos de ambientes distintos são conceitos independentes. Não compartilhar progresso, notas, relações, comparações, ou representações implicitamente.
- Cada domínio ou categoria pertence a exatamente um workspace. A hierarquia é acíclica e a associação conceito/domínio é muitos-para-muitos somente dentro desse workspace.
- Relações e comparações exigem que todos os participantes pertençam ao workspace do registro. As relações existentes de Python permanecem em Python. Uma navegação pode sair de uma categoria para o conjunto do workspace, nunca automaticamente para outro workspace.
- Definições, fontes, representações e extensões curriculares utilizam entidades genéricas do núcleo, vinculadas ao conceito correto. A fonte documental pode ser reutilizada como referência bibliográfica sem estabelecer relação semântica entre ambientes.
- Flashcards, matrizes, evolução e algoritmos compartilham implementação, não dados de desempenho. A identidade de item de estudo é vinculada ao conceito ou comparação no workspace. Os registros privados continuam exclusivos do proprietário.
- Sem relações entre workspaces por padrão. Se futuramente existir caso de uso fundamentado, criar um tipo de referência explícita, revisado e separado da relação conceitual interna. Não antecipar essa complexidade.

## Modelo físico proposto para etapa relacional (não executado)

workspaces (id, owner_id, name, state)

domains (id, workspace_id, parent_id, name, state)
  Garantir FK (workspace_id, parent_id) para (workspace_id, id);
  validar ciclos e identidade estável.

concepts (id, workspace_id, legacy_id, state, ...)
  Garantir UNIQUE (workspace_id, id); preservar mapa de IDs legados.

concept_domains (workspace_id, concept_id, domain_id)
  FKs compostas para conceito e domínio do mesmo workspace;
  chave composta para impedir duplicação.

relations (workspace_id, id, from_concept_id, to_concept_id, ...)
  FKs compostas para origem e destino. Comparações seguem a mesma regra
  em seus participantes; itens de estudo, notas e classificações também
  precisam de referências válidas e verificáveis ao seu escopo.

Os nomes, constraints e políticas exatos dependerão da especificação física e da validação da conta real. A versão 3 do JSON existente não será reescrita por esta prévia.

## Consequências

- Não recriar um site ou banco por disciplina. O núcleo e a identidade visual permanecem compartilhados.
- As categorias antigas de Python ficam dentro do workspace Python, não disponíveis para receber conceitos de outros ambientes.
- Novos workspaces começam vazios; módulos específicos serão planejados após a validação da estrutura.
- Renomear ou arquivar um workspace não altera os identificadores dos conceitos. Não permitir exclusão destrutiva como ação padrão.
- A fase atual é sessão em memória, sem gravação nem conexão ao banco. Uma futura publicação depende de backup verificado, verificação de políticas de acesso, migração aditiva, preservação de IDs e validação de rollback.

Alternativa rejeitada: manter uma única rede semântica global apenas segmentada por filtros. Essa abordagem permitiria atravessar indiscriminadamente os universos conceituais e misturaria responsabilidades.

## Adendo — configuração de publicação (11.0-alpha.1.2)

A criação e o ciclo de vida dos workspaces passam a ser controlados por um manifesto versionado, workspaces.json, editado no GitHub. A interface pública apenas navega pelos workspaces ativos e filtra seus domínios. A criação, renomeação, arquivamento e edição experimental de domínios/conceitos em memória deixam de existir no frontend. Os IDs são fornecidos pelo manifesto, não gerados pelo visitante. O acervo Python permanece intacto; os novos ambientes começam vazios e terão módulos de conteúdo próprios em etapas posteriores. O acesso administrativo e a persistência continuam fora desta versão isolada.
