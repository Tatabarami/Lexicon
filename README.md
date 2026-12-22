# Lexicon — Learning Pythonics: A Relational Approach

Versão 7.0 — definições relacionais, interesse pessoal e tema bege. Dicionário pessoal, flashcards e matriz
de conhecimento, com persistência local e sincronização opcional via Supabase.

## Publicação e proteção dos dados

1. Antes de atualizar, abra o site na URL e no navegador que já utiliza.
   Exporte um backup completo em Gerenciar e aguarde o estado Sincronizado.
2. Descompacte o ZIP. Faça upload dos sete arquivos na raiz do repositório
   https://github.com/Tatabarami/Lexicon, em um único commit. Substitua os
   arquivos de mesmo nome; não delete o restante do repositório.
3. Mantenha a mesma URL do GitHub Pages e aguarde o deploy. Recarregue o site.
   Se necessário, entre usando a conta Supabase já existente.
4. Não crie outra tabela ou projeto Supabase. Não publique o backup pessoal.

Arquivos: index.html, style.css, script.js, sync.js, concepts.json,
archived-concepts.json e README.md. O site utiliza GitHub Pages, JavaScript
puro e o SDK Supabase via CDN. Não é necessário instalar Node.js.

## Dicionário e acervo

A base pública ativa contém 200 termos técnicos em inglês, escolhidos entre
os 650 registros anteriores, com seus IDs, categorias e relações preservados.
Não contém nomes de funções com parênteses, palavras-chave isoladas de código
ou símbolos de sintaxe. As 200 definições agora possuem três camadas autorais em português, baseadas na documentação oficial. As seis definições públicas anteriores foram revisadas, mantendo seus exemplos. Foram criadas 992 relações dirigidas entre conceitos ativos.
Os títulos podem ser expressões técnicas com mais de uma palavra.

Referências oficiais usadas como orientação de seleção:
- The Python Tutorial: https://docs.python.org/3/tutorial/
- Glossary: https://docs.python.org/3/glossary.html
- Language Reference: https://docs.python.org/3/reference/
- Lexical analysis: https://docs.python.org/3/reference/lexical_analysis.html
- Execution model: https://docs.python.org/3/reference/executionmodel.html

Os outros 450 conceitos estão em archived-concepts.json e ficam ocultos por
padrão. Ative “Consultar acervo anterior” no Dicionário para acessar esse
conjunto. As classificações, edições, relações e revisões anteriores não são
apagadas. Um conceito arquivado não entra nos flashcards mesmo que tenha uma
classificação anterior; clique em Reativar para retorná-lo à coleção ativa.
Se já tiver importância, retornará automaticamente aos flashcards.
Novos conceitos personalizados (IDs inexistentes na base antiga) também
permanecem ativos. Portanto, a coleção começa com 200 verbetes públicos e
cresce com os termos pessoais e os reativados.

A reativação é registrada como propriedade opcional reactivated=true no
override do conceito e é sincronizada na estrutura existente. Não exige
mudança da tabela. Não use simultaneamente versões antigas do aplicativo,
pois elas desconhecem essa propriedade.

## Flashcards

A inclusão é determinada exclusivamente pela hierarquia de importância:
- Prioridade (5)
- Necessário (4)
- Importante (3)
- Útil (2)
- Curioso (1)

Atribua um nível no Dicionário: o conceito ativo entra automaticamente nos
flashcards. Remova a importância (Não classificado) para retirá-lo, inclusive
durante a revisão. A seleção manual anterior continua salva nos dados pessoais
e backups para compatibilidade histórica, porém já não controla os flashcards.
A ordem padrão é importância e o modo padrão é Todos os classificados. É
possível filtrar por nível, categoria e confiança, usar revisão programada,
embaralhar ou alterar a ordem. Conceitos arquivados recém-reativados ou conceitos pessoais ainda sem definição podem ser visualizados, mas não recebem nota de revisão até que a definição exista.

No verso de cada cartão, a definição sucinta aparece primeiro. As camadas
“Aprofundar explicação” e “Desdobrar referência pormenorizada” ficam aninhadas,
recolhidas por padrão, com fonte progressivamente menor e links cadastrados.
Quando um conteúdo ainda não existe, a camada mostra “ainda não cadastrada”.
O botão Editar explicações abre o editor. Não inventamos definições ausentes.

## Confiança, importância, interesse e Knowledge Matrix

Os níveis de confiança vão de 1 (vermelho, Desconheço) até 5 (verde, Domino
o conceito); a opção — remove a avaliação. Importância é independente da
confiança. Interesse pessoal é uma dimensão adicional de 1 (Muito baixo) a 5 (Muito alto), com opção não avaliado. É independente da importância e confiança. Pode ser editado no dicionário ou no verso/frente dos cartões e usado como filtro combinado ou como ordem de estudo. A matriz cruza as cinco importâncias com as cinco confianças para os conceitos ativos, com filtro adicional por interesse e valores de interesse nos resultados. Conceitos sem classificação aparecem como pendentes.
O índice de necessidade é importância × (6 − confiança) quando ambos os
níveis existem. As avaliações de revisão programada permanecem separadas.

## Sincronização e compatibilidade

A base pública e as edições pessoais são independentes. Definições pessoais não vazias prevalecem sobre as novas definições públicas; campos vazios de overrides anteriores ao v7 recebem o conteúdo público como padrão apenas na visualização. As relações anteriores são combinadas com a nova rede até que o usuário salve explicitamente o conceito nesta versão. Edições novas podem manter campos vazios intencionalmente. A chave local
lexicon-learning-pythonics-v2 permanece inalterada. O objeto contém overrides,
progress, selected (histórico), confidence, importance e interest. Não removemos os
registros referentes aos IDs arquivados.

O projeto Supabase existente utiliza a tabela public.lexicon_data (uma linha
por user_id, data JSONB, schema_version=2, revision, updated_at), com RLS para
SELECT, INSERT e UPDATE pelo proprietário autenticado. A chave pública pode
estar no cliente; jamais publique a secret key ou service_role. Não há migração SQL para esta versão. O cliente aceita registros schema_version=1, acrescenta interest vazio sem alterar as classificações existentes e atualiza para schema_version=2 com a condição de revisão. Clientes antigos recusam sincronização com esquema 2, evitando a remoção do novo campo. Atualize todas as abas/dispositivos antes de editar. Backups antigos sem interest não limpam a avaliação já cadastrada.

A autenticação é opcional; ao entrar, a nuvem recebe os dados locais existentes
se ainda não houver registro remoto. Em outro dispositivo, o login recupera
a versão remota. A atualização condicional por revision impede que a aplicação
sobrescreva silenciosamente outra revisão. Se ambas as cópias divergirem,
exporte as duas e escolha qual manter explicitamente. Não há mesclagem
automática. O sistema mantém até três cópias de recuperação por tipo de incidente.

Evite editar em duas abas e aguarde “Sincronizado” antes de trocar de dispositivo.
O logout não apaga a cópia local. O site não é PWA e requer acesso aos arquivos
da página; uma indisponibilidade da API mantém as alterações localmente.
Faça backups periódicos. O backup completo inclui a coleção ativa, o acervo,
as edições, as classificações e o progresso. A exportação de conceitos públicos
inclui somente conceitos ativos. “Usar apenas a base publicada” é uma ação
destrutiva explícita para overrides, incluindo reativações; não a utilize para
atualizar a aplicação.

## Validação e teste local

A sintaxe JS, os 200 IDs e três camadas não vazias, as 992 relações, a correspondência dos IDs HTML/JS, a seleção, desdobramento, interesse, reativação, backup e matriz foram testados com DOM simulado. Testes simulados também exercitaram a migração do esquema 1 para o 2, proteção de revisão e conflito. A aparência segue CSS Tahoma, com fallback Verdana, tema bege fixo sem mudança automática para tema escuro; a escala vermelho-verde da confiança foi mantida.
A integração real com Supabase depende do deploy e do login do proprietário.

Para testar localmente (opcional), execute python3 -m http.server 8000 na
pasta e abra http://localhost:8000. O armazenamento dessa origem é separado
da URL do GitHub Pages; não utilize-o para migrar os dados do site existente.


## Modelo relacional das definições

Camada 1: definição sucinta. Camada 2: natureza, função/mecanismo e relações
com outros verbetes. Camada 3: síntese técnica baseada em documentação
oficial, com link para o capítulo ou seção correspondente. Os textos são
sínteses autorais, não transcrições ipsis litteris. As fontes são as referências
de linguagem, tutorial, glossário, biblioteca padrão e guias oficiais.
As URLs apontam para a documentação Python 3; detalhes que variam por versão
ou implementação devem ser verificados na versão de Python utilizada.
A fundamentação de cada verbete é contextual, não uma auditoria linha a linha.
