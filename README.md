# Lexicon 11.2 — Ciência Olfativa
Terceiro workspace, 200 conceitos em oito categorias, com inglês e terminologia em português, relações, 16 pares comparativos e 200 representações esquemáticas. Ciência Olfativa abre por padrão. A matriz inicial é inspirada no Foodpairing, sem replicar o livro. Textos autorais de estudo; o terceiro nível oferece referências e guias de leitura, não citações literais ou revisão individual exaustiva. A revisão científica individual permanece pendente. Diagramas textuais e fórmulas esquemáticas não são resultados experimentais.

## Instalação
Execute setup-olfato.sql (fora da pasta pública) no Supabase. Atualize a pasta lexicon-workspaces-11, incluindo ambos os catálogos. O registro de Ciência Olfativa é criado sem atualizar os existentes. A sincronização genérica e as políticas anteriores são reutilizadas.

## Referências de trabalho
- Foodpairing: https://www.foodpairing.com/how-to-interpret-an-aroma-profile/
- INSPIRE: https://foodpairing.github.io/inspire_kg/
- IUPAC: https://goldbook.iupac.org/
- IUPAC Henry: https://iupac.org/recommendation/henrys-law-constants/
- NCBI: https://www.ncbi.nlm.nih.gov/books/NBK11039/
- NCBI: https://www.ncbi.nlm.nih.gov/books/NBK92786/
- Doty: https://pmc.ncbi.nlm.nih.gov/articles/PMC6051764/
- Steinhaus: capítulo GC-O, Royal Society of Chemistry, 2019.
- Ahn et al. (2011): https://www.nature.com/articles/srep00196

## Histórico das versões 11.1 e 11.0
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


---

## Referência de instalação e sincronização Python (versão anterior)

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

A partir da Beta 2 de 11.1, Italiano usa a tabela separada lexicon_workspace_data. Python permanece na tabela original. Outros workspaces podem receber uma linha própria no futuro. Confirme a sincronização real antes de usar esta versão como principal.

## Correção 2.1
O verbete Constructor usa um identificador válido que também existe no protótipo dos objetos JavaScript. A revalidação do estado e a leitura exclusiva de propriedades próprias impedem que a interface confunda essa propriedade herdada com uma lista de anotações. Nenhum conceito, ID, dado armazenado ou regra de sincronização mudou.
