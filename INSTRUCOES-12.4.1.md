# Lexicon 12.4.1 — correção da publicação
O site publicado relatou 10 conceitos em Filosofia da Percepção e expôs a versão 12.3 no HTML. O pacote 12.4 já continha 113. Este pacote incremental funciona a partir da 12.3 ou 12.4 e renomeia apenas o arquivo do catálogo, preservando os identificadores dos conceitos e o workspace "filosofia".

1. Dentro da pasta catalogs existente, adicione filosofia_olfativa.json. Faça commit. Não substitua a pasta inteira. Pode manter filosofia.json antigo, que não será usado pela 12.4.1, facilitando a reversão.
2. Na raiz do repositório GitHub, adicione/substitua estes sete arquivos: index.html, script.js, assessment.js, comparisons.js, workspaces.json, offline.js, offline-sw.js. Faça commit.
3. Na aba Actions do GitHub confirme o último workflow de GitHub Pages com sucesso (verde e correspondente ao último commit). Caso a publicação ainda esteja em andamento, aguarde. 
4. Abra https://tatabarami.github.io/Lexicon/ em janela privada do Safari, selecione Filosofia da Percepção, Todo o workspace, Categoria Todas. O índice deve indicar 113 conceitos disponíveis. Teste buscando Ontologia da Percepção.
5. Se houver sucesso, volte à janela habitual e recarregue. Caso use o modo offline, prepare a nova cópia online. Não limpe os dados do site ou o armazenamento local, para não perder o progresso local.

Não execute SQL. O identificador do workspace permanece "filosofia", e seus registros atuais não são modificados. A autorização administrativa, os três catálogos anteriores e o sistema de aprendizagem não foram alterados. A expressão do caminho de catálogos agora aceita underscore além de letras, números e hífen, tanto online quanto offline. O arquivo de instruções não precisa ser enviado ao GitHub.
