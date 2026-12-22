# Lexicon 11.0-alpha.1.3 — workspaces configurados

Esta atualização é da versão isolada que já está instalada na pasta lexicon-workspaces-11 do GitHub. Substitua apenas os arquivos dessa pasta; não substitua os arquivos na raiz do repositório e não execute SQL.

## Configuração de workspaces

O arquivo workspaces.json é o catálogo dos ambientes publicados. Para criar um ambiente vazio, adicione uma entrada na lista, por exemplo:

    [
      {"id": "python", "name": "Python", "active": true},
      {"id": "italiano", "name": "Italiano", "active": true}
    ]

Edite pelo GitHub, faça commit e aguarde a publicação pelo GitHub Pages.
O ID é estável, único e formado por letras minúsculas, dígitos e hífens.
O nome pode ser alterado sem alterar o ID. Defina active como false para ocultar um ambiente. Mantenha o registro python e seus identificadores originais.
Apenas Python possui acervo nesta etapa. A inclusão dos catálogos e representações de outros workspaces será feita por módulos próprios, em etapa posterior. Visitantes não possuem controles de criação, renomeação, arquivamento ou edição da taxonomia.

## Teste

1. Abra a página inicial, que abre diretamente no dicionário de Python, e confira os 200 conceitos, flashcards, comparações, representações e grafo.
2. Teste um segundo ambiente vazio por configuração e alterne usando o menu discreto no canto superior esquerdo. Ele não deve apresentar conceitos de Python.
3. Confirme que a versão estável na raiz do GitHub continua permitindo sua autenticação administrativa.

Para teste local, descompacte a pasta em Downloads e execute:

    cd ~/Downloads/lexicon-workspaces-11
    python3 -m http.server 8765 --bind 127.0.0.1

Abra http://127.0.0.1:8765. Encerre com Control+C.

O seletor fecha ao escolher um workspace, clicar fora ou pressionar Escape. O filtro de domínio redundante foi retirado, preservando a lista de categorias e o escopo isolado de cada workspace.

## Segurança e integração

Esta versão ainda usa exclusivamente o catálogo público. Não inclui auth.js, sync.js ou archived-concepts.json, não acessa armazenamento privado nem conecta ao Supabase. A versão estável é independente. Nenhum dado pessoal nem SQL foi alterado.
A próxima etapa consiste em integrar o acesso administrativo e a persistência com backup, mantendo IDs e dados legados e verificando as permissões antes de promover esta versão.
