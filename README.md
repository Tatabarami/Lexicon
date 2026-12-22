# Lexicon 11.0-beta.2.1 — edição e sincronização de Python

Instale apenas na pasta lexicon-workspaces-11 do GitHub. Não substitua a raiz estável nem execute SQL.

## Antes da instalação

1. Na versão estável, confirme que as alterações pendentes foram sincronizadas (não mantenha a versão antiga aberta para editar durante o teste).
2. Guarde privadamente a cópia original da nuvem exportada pela Beta 1, caso ainda não tenha feito.
3. Atualize todos os arquivos do ZIP, inclusive sync-python.js.

## Validação prática

- Entre pelo acesso administrativo, se necessário.
- Confira a revisão do registro no painel Minha conta e dados na nuvem.
- Em um conceito de Python, altere uma avaliação. Aguarde a indicação Sincronizado e observe o avanço da revisão.
- Recarregue a página e confira a avaliação. Se quiser, restaure o valor original e aguarde nova sincronização.
- Confira Gerenciar, notas, flashcards, matriz e evolução. Logout deve manter somente a leitura pública.
- Em caso de erro/conflito, exporte o rascunho e a cópia da nuvem. Não descarte o rascunho antes de conferir o backup. Recarregue; o software nunca sobrescreve automaticamente uma revisão mais recente.

## Contrato da persistência

Apenas o workspace python pode gravar o registro legado do proprietário em lexicon_data. Esta versão preserva o schema_version 3 e os IDs existentes; não cria, exclui ou migra linhas. Cada UPDATE exige o UID, schema e revisão esperados. O JSON original é preservado e apenas diferenças do modelo de edição são aplicadas a ele. A conta é revalidada antes do envio. A sincronização usa a política RLS já implantada.

A chave local de rascunhos é exclusiva desta versão e do proprietário. Dados locais da versão estável não são alterados nem importados automaticamente. Antes de cada envio, é preservada uma cópia da revisão anterior no navegador; também é possível exportar o rascunho e a cópia da nuvem. Os rascunhos contêm informações pessoais: não publique tais arquivos no GitHub e evite navegador compartilhado.

Os demais workspaces continuam vazios e independentes, sem permissão de gravação até receberem seus próprios catálogos e persistência particularizada. Não há nova tabela relacional neste lançamento. Confirme a sincronização real antes de usar esta versão como principal.

## Correção 2.1
O verbete Constructor usa um identificador válido que também existe no protótipo dos objetos JavaScript. A revalidação do estado e a leitura exclusiva de propriedades próprias impedem que a interface confunda essa propriedade herdada com uma lista de anotações. Nenhum conceito, ID, dado armazenado ou regra de sincronização mudou.
