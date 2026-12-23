# Lexicon 12.4.2 — organização dos catálogos
Patch incremental para 12.4.1. Não execute SQL e não apague outros arquivos.

1. Se você editou algum JSON diretamente no GitHub desde a versão anterior, preserve seu conteúdo atual: copie/mova o arquivo da raiz ao novo caminho, em vez de sobrescrevê-lo com a cópia deste pacote:
   - concepts.json → catalogs/python.json
   - archived-concepts.json → catalogs/python_archived.json
   - workspaces.json → catalogs/workspaces.json
   Caso contrário, adicione os três JSONs fornecidos à pasta catalogs existente. Faça commit. Não substitua a pasta.
2. Substitua na raiz do repositório index.html, script.js, offline.js e offline-sw.js. Faça commit.
3. Aguarde o deploy do GitHub Pages. Recarregue e confira os quatro workspaces, as classificações e o acesso administrativo. Reconectado, prepare o modo offline novamente pelo botão e confira o acesso.
4. Depois de validar, apague somente os JSONs antigos na raiz (concepts.json, archived-concepts.json e workspaces.json). Faça commit. Se ainda existir catalogs/filosofia.json da versão anterior à 12.4.1, ele também pode ser removido após confirmar que catalogs/filosofia_olfativa.json está funcionando e que o manifesto não aponta ao antigo.
5. Se precisar reverter, reverta os commits desta atualização na ordem inversa, retornando à 12.4.1. Nenhuma migração de dados é necessária.

O manifesto workspaces.json continua sendo a configuração dos workspaces, mas agora está na mesma pasta que os arquivos JSON. O acervo arquivado de Python (450 registros) não é incorporado ao dicionário ativo. Os IDs e o conteúdo dos arquivos foram mantidos byte a byte, e os módulos de sincronização, as chaves de dados e o Supabase permanecem intocados.
