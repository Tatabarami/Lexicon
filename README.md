# Lexicon 11.0-alpha.1.1 — workspaces autônomos

**Prévia isolada:** não substituir arquivos do GitHub, não executar SQL, não importar dados privados. A versão estável não foi alterada.

## Testar no Mac

Descompacte o ZIP em Downloads; ele contém a pasta lexicon-workspaces-11.
No Terminal, encerre o servidor da prévia anterior com Control+C (se estiver em execução).
Execute:

    cd ~/Downloads/lexicon-workspaces-11
    python3 -m http.server 8765 --bind 127.0.0.1

Abra http://127.0.0.1:8765 no Safari. Se a pasta estiver em outro local, ajuste o caminho.
Para encerrar o servidor: Control+C.

## O que testar

1. A biblioteca inicial contém apenas Python, com seus 200 conceitos públicos, 30 comparações curadas e 600 representações.
2. Entre em Python para explorar as funções existentes. O filtro de domínio é interno ao ambiente.
3. Volte à biblioteca e crie um workspace com qualquer nome. O acervo começa vazio. Não são criadas relações nem verbetes automaticamente.
4. Abra Gerenciar este workspace (prévia) e crie um conceito de teste, com termo e definição. Opcionalmente crie um domínio no painel de organização e associe o conceito a ele.
5. Crie um conceito de mesmo nome que um conceito de Python (por exemplo, Parameter). Perceba que são identidades distintas, sem herança de representação, comparação, relações ou classificação.
6. Renomeie o workspace; sua identidade e os conceitos de teste permanecem. Arquive e reative o workspace na biblioteca; seus vínculos são mantidos. Domínios podem ser movidos/renomeados/arquivados dentro do workspace, e um conceito pode pertencer a mais de um domínio **do mesmo workspace**.
7. Recarregue a página: o estado experimental volta ao inicial. Não há salvamento permanente, autenticação nem conexão ao banco real.

## Decisão de arquitetura

Consulte ADR-002-workspaces.md, adendo à especificação fundadora.
Nesta versão, a arquitetura de domínio foi revisada para estabelecer uma fronteira de workspace, não para realizar a migração. Identificadores Python permanecem intactos. Os IDs de novos workspaces, conceitos e domínios são temporários, únicos na sessão, e não devem ser importados como IDs definitivos.
A aplicação compartilhada exibe apenas conceitos do workspace atual. A regra de escopo também é testada no modelo: vinculação de domínio e comparação entre workspaces distintos são rejeitadas. A futura persistência deve garantir essas restrições por chaves e políticas no banco, não só no frontend.

## Verificação e limitações

Testes automatizados unitários e DOM simulado: biblioteca, criação de ambientes, homônimos independentes, navegação, representações, comparações, vínculo múltiplo dentro de um ambiente, rejeição de vínculo ou par entre ambientes, arquivamento/reativação e regressão da navegação de Python. Os arquivos concepts.json, learning.js, graph.js, comparisons.js e representations.js são idênticos aos da versão anterior.

Nesta prévia não há progresso pessoal, importação, edição persistente, novos exemplos curados nem algoritmo independente por disciplina. A seção Representações é genérica em novos workspaces; a legenda de tokens Python aparece apenas em Python. A interface precisa ser conferida no navegador real do proprietário.

O ZIP da prévia é isolado e não inclui auth.js, sync.js ou archived-concepts.json. O armazenamento privado e o acervo arquivado continuam intactos na versão estável. O adaptador legado de armazenamento da prévia bloqueia escritas, e uma política CSP restringe conexões ao próprio host.

Próximo passo: validar esta experiência, confirmar a preservação de backups, estabelecer a especificação técnica de persistência relacional e implementar em ambiente de teste. Não há necessidade de pagar um plano ou substituir a versão estável agora.
