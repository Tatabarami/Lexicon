# Lexicon — Learning Pythonics: A Relational Approach

Versão 8.0 — autenticação obrigatória, acesso público de leitura mediante cadastro,
administração exclusiva e desdobramento nos flashcards. Mantém o tema e os
dados pessoais da versão 7.

## Atualização: leia antes de publicar

1. No seu site atual, aguarde o estado Sincronizado e exporte um backup completo
   em Gerenciar. Guarde-o fora do GitHub. Não apague arquivos nem a tabela.
2. No Supabase existente, abra SQL Editor > New query. Cole e execute o conteúdo
   do arquivo separado lexicon-v8-seguranca.sql. Ele confere a existência do UID
   informado e limita a tabela lexicon_data ao proprietário, preservando suas linhas.
   Não publique esse SQL no repositório. Faça isso antes de liberar cadastros.
3. Em Authentication > URL Configuration, indique a URL real do site como Site URL
   (por exemplo, https://tatabarami.github.io/Lexicon/). Cadastre como Redirect URLs
   tanto a URL normal quanto https://tatabarami.github.io/Lexicon/?recovery=1
   (substitua pela sua URL real, se diferente).
4. Em Authentication, habilite o provedor Email, novos cadastros e a confirmação
   por e-mail. Não habilite login anônimo. Configure SMTP próprio para enviar
   confirmação e recuperação a visitantes fora da equipe do projeto Supabase.
   A senha não exige formato específico no site, mas deve atingir o mínimo de
   seis caracteres (ou o mínimo superior configurado no Supabase).
5. Descompacte o ZIP. Faça upload dos oito arquivos na raiz do repositório
   https://github.com/Tatabarami/Lexicon, em um único commit. Substitua arquivos
   de mesmo nome; não delete o restante do repositório. Aguarde o GitHub Pages.
6. Entre com sua conta original. Confirme a identificação Administrador, as
   classificações e o estado Sincronizado. Em outro perfil de navegador, cadastre
   uma conta de teste, confirme o e-mail e confira que somente Leitura aparece.
   Teste o link de recuperação com essa conta. Se algo falhar, não apague dados.

Arquivos: index.html, style.css, script.js, sync.js, auth.js, concepts.json,
archived-concepts.json e README.md. JavaScript puro e SDK Supabase via CDN;
não precisa instalar Node.js.

## Permissões e privacidade

A sessão é validada pelo Supabase. O UID imutável, configurado pelo SQL, define
o administrador; não é determinado por campo editável no navegador ou cadastro.
O titular usa Dicionário, Flashcards, Knowledge Matrix e Gerenciar, com
edições, backup e sincronização. Visitantes autenticados consultam as 200
definições públicas e seus flashcards, sem alterar ou ver classificações pessoais,
overrides ou progresso do proprietário. Gerenciar e a matriz pessoal são ocultos
para eles. A pergunta opcional de cadastro aceita até 140 caracteres; o titular
pode consultar e-mails e respostas dos 200 cadastros mais recentes em Gerenciar.
O cadastro informa que a resposta e o e-mail ficam acessíveis ao administrador.

A autenticação bloqueia a interface, não os arquivos estáticos públicos do
GitHub Pages: o JSON publicado e o código podem ser baixados diretamente.
Os dados privados do Supabase são protegidos pelas regras RLS. A cópia local
do proprietário permanece no navegador após logout; usuários com acesso físico
ao mesmo perfil podem inspecioná-la. Use um perfil de navegador próprio.
As senhas são tratadas pelo Supabase e nunca armazenadas pelo Lexicon.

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
A seta no cartão revela a definição sucinta; duas setas internas expandem as camadas seguintes. O botão Editar explicações abre o editor somente para o administrador. Para leitores, os flashcards usam a coleção pública sem depender das classificações pessoais.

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
SELECT, INSERT e UPDATE exclusivamente pelo titular autenticado, após a execução do SQL da versão 8. A chave pública pode
estar no cliente; jamais publique a secret key ou service_role. O SQL da versão 8 altera apenas autorização, sem modificar o JSON salvo. O cliente aceita registros schema_version=1, acrescenta interest vazio sem alterar as classificações existentes e atualiza para schema_version=2 com a condição de revisão. Clientes antigos recusam sincronização com esquema 2, evitando a remoção do novo campo. Atualize todas as abas/dispositivos antes de editar. Backups antigos sem interest não limpam a avaliação já cadastrada.

A autenticação é obrigatória; ao entrar como titular, a nuvem recebe os dados locais existentes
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
Na versão 8, também foram testados com DOM/API simulados: bloqueio de visitante não autenticado, separação de titular e leitor, setas nos flashcards, formulário de cadastro e fluxo de recuperação. A integração real com Supabase, o envio de e-mail e a renderização em navegador real ainda precisam ser verificados após a configuração e o deploy.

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
