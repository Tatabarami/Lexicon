# Lexicon 11.0-beta.1 — autenticação e leitura protegida

Instale somente na pasta lexicon-workspaces-11 do GitHub. Não substitua a versão estável da raiz. Não execute SQL.

## Mudanças
- O botão superior tem o rótulo fixo Workspace. O ambiente atual fica destacado dentro da lista.
- A página abre em Python e não apresenta o filtro redundante de domínio.
- Acesso administrativo por código enviado ao e-mail, usando a mesma conta Supabase e a função lexicon_is_owner existente. A sessão desta versão tem uma chave própria, separada da versão estável.
- Após autenticação do proprietário, consulta exclusivamente SELECT da linha lexicon_data filtrada pelo UID. O painel Minha conta e dados na nuvem informa a revisão e os totais de avaliações. A cópia original pode ser exportada sem normalização.
- O dicionário Python mostra as avaliações, anotações, verbetes editados e acervo arquivado; matriz e evolução podem ser consultadas. A edição e a gravação ficam desativadas deliberadamente. Os ambientes sem catálogo não recebem dados privados do Python.

## Teste
1. Abra a versão de workspaces em GitHub Pages. Sem login, confira a consulta pública.
2. No rodapé, abra Acesso administrativo. Solicite um código e informe os 6 a 8 dígitos recebidos. Pode ser necessário autenticar novamente, embora a versão estável esteja conectada.
3. Abra Minha conta e dados na nuvem. Conferir revisão (comparar com a versão estável; pode ser maior que 31), confiança, importância e interesse.
4. Exporte a cópia original e guarde-a PRIVADAMENTE. Nunca publique no GitHub esse arquivo, pois contém dados pessoais.
5. Confirme que os verbetes e suas avaliações coincidem com a versão estável. Se a recuperação falhar, não faça SQL nem altere a versão estável; envie apenas a mensagem apresentada no painel.
6. Faça logout e confira que as informações privadas não aparecem.

Nenhuma alteração à tabela lexicon_data, às políticas RLS, à chave de aprendizado anterior ou à estrutura SQL. O módulo de sincronização com escrita não foi incluído. A versão estável continua sendo o lugar para editar. O próximo passo, após conferir a cópia, é reintroduzir edição e sincronização com proteção de revisão e escopo por workspace.
