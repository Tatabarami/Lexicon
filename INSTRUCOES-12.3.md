# Lexicon 12.3 — Filosofia da Percepção (núcleo inicial)

## Instalação incremental (sobre 12.2)
1. Antes de alterar o GitHub, guarde o commit da 12.2 e exporte os backups das áreas privadas, se desejar.
2. No Supabase, abra SQL Editor > New query. Cole o conteúdo de setup-filosofia.sql e execute. O SQL cria somente a linha privada do novo workspace, se não existir. Não altera as políticas ou os registros dos outros domínios. O retorno esperado tem workspace_id = filosofia e schema_version = 3.
3. No GitHub, substitua SOMENTE index.html, script.js, comparisons.js, workspaces.json, offline.js e offline-sw.js, mantendo os outros arquivos.
4. Dentro da pasta catalogs já existente, adicione filosofia.json. Não substitua a pasta inteira.
5. Os arquivos setup-filosofia.sql, planejamento-filosofia.md e este documento são auxiliares: não precisam ser enviados ao GitHub Pages.
6. Faça um commit, aguarde a publicação, abra o site e use o botão Workspace > Filosofia da Percepção. A Ciência Olfativa permanece como domínio inicial. Teste o login administrativo, atribua uma classificação e recarregue para verificar sincronização. Para uso offline, prepare novamente a cópia após publicar a atualização.

## Conteúdo
O catálogo contém 10 verbetes em três níveis, 30 exemplos analíticos e 10 comparações editoriais. O inventário separado contém 250 termos planejados, dos quais 10 estão publicados. Os outros 240 não entram no site antes da redação e revisão. As explicações são sínteses autorais, não transcrições de fontes; a bibliografia indica referências temáticas, artigos ou registros bibliográficos. Não houve revisão por especialista externo. Os comprimentos do piloto: definições 29–38 palavras, aprofundamentos 119–138, extensas 338–369. Não são reproduções integrais das fontes.

Coleções, flashcards, classificações, rede e progresso reutilizam os mecanismos existentes. A avaliação exige 10 perguntas com 4 distratores pertinentes cada; o núcleo inicial ainda não oferece perguntas elegíveis suficientes para iniciar uma avaliação completa de filosofia. Não foi reduzido o rigor das avaliações.

Verificação: sintaxe JavaScript, JSON, quatro workspaces, renderização simulada das camadas e representações, escopo dos dados e das coleções. O navegador real e o Supabase remoto não foram testados. A troca de versão não é uma migração de dados.

## Reversão
Reverta o commit do GitHub que instalou a 12.3. Não remova a linha de filosofia no Supabase: seus dados dessa disciplina poderão ser usados numa versão posterior.
