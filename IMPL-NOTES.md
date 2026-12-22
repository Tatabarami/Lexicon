# Lexicon 11.1 Beta 2 — Italiano com edição privada
A versão introduz um catálogo público separado de 250 lemas: 175 gerais e 75 intelectuais; 100 verbos, 75 substantivos, 40 adjetivos e 35 advérbios/marcadores. As traduções, explicações italianas e frases são textos editoriais originais. A seleção é qualitativa, inspirada no NVdB e no corpus KIParla, não um ranking computado de frequência. As transcrições amplas são preliminares e precisam de conferência individual no DOP; não são reproduções certificadas do dicionário. Há 16 notas etimológicas documentadas, baseadas nas páginas específicas da Treccani; nos demais 234 verbetes, a revisão etimológica permanece pendente, sem inventar uma origem. Os links de busca são referências de consulta, não confirmação de análise individual. Inclui relações lexicais internas e doze comparações didáticas.

## Instalação
- Atualize somente a pasta lexicon-workspaces-11 no GitHub, incluindo a subpasta catalogs/italiano.json.
- Se o GitHub não preservar pastas no upload, crie catalogs dentro da pasta acima e adicione italiano.json.
- Abra Workspace → Italiano, confira os 250 verbetes, Flashcards, Comparar, Representações e Knowledge Graph.
- Python e o mecanismo de sincronização anterior não sofreram migração. Execute primeiro setup-italiano.sql no SQL Editor do Supabase (arquivo fora da pasta do site). Italiano passa a ter controles pessoais, revisão registrada e Gerenciar para o proprietário. Visitantes continuam em leitura pública.

## Fontes de trabalho
NVdB: https://www.internazionale.it/opinione/tullio-de-mauro/2016/12/23/il-nuovo-vocabolario-di-base-della-lingua-italiana
KIParla: https://kiparla.it/
Treccani: https://www.treccani.it/vocabolario/
DOP: https://www.dizionario.rai.it/
GDLI: https://www.gdli.it/
TLIO: https://tlio.ovi.cnr.it/
