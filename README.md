# Lexicon — Learning Pythonics: A Relational Approach

Versão 9.0 — leitura pública sem cadastro, acesso administrativo por código
temporário (OTP), sem senha. Preserva o tema, o acervo e o armazenamento da 8.0.

## Atualização

1. Não exclua sua conta Supabase, o banco nem os dados locais do navegador.
   Guarde um backup completo se já tiver um. O UID de proprietário é o mesmo da 8.0.
2. A configuração SQL de segurança da versão 8.0 continua necessária e válida.
   Se já a executou com sucesso, NÃO é preciso executar outro SQL.
3. No Supabase, abra Authentication > Email Templates (ou Authentication >
   Emails) > Magic Link / OTP. Substitua o corpo do e-mail pelo seguinte HTML:
   <h2>Seu código de acesso ao Lexicon</h2>
   <p>Seu código de acesso é: <strong>{{ .Token }}</strong></p>
   <p>Digite o código no Lexicon. Não compartilhe este código.</p>
   Salve. Não inclua a variável ConfirmationURL nesse modelo.
4. Em Authentication > Sign In / Providers, mantenha Email habilitado, desative
   novos cadastros e login anônimo, e mantenha a confirmação de e-mail ativada.
   Use o comprimento de OTP configurado no Supabase (6 a 8 dígitos aceitos pelo Lexicon). A conta original já está confirmada.
   O SMTP padrão serve para testes, tem restrições de destinatário e envio
   (2 mensagens/hora conforme documentação atual). Acesso público não depende
   de e-mail; para maior confiabilidade da administração, configure SMTP próprio.
5. Descompacte os oito arquivos na raiz do repositório GitHub existente. Substitua
   os arquivos de mesmo nome em um commit. Não delete os demais arquivos.
   Aguarde o GitHub Pages e recarregue a mesma URL de sempre.
6. O dicionário abre sem login. No rodapé, expanda “Acesso administrativo”,
   informe seu e-mail original, aguarde o código e digite todos os dígitos recebidos.
   O aplicativo verifica a sessão e o UID por RPC, recarrega a página e
   recupera sua cópia local e dados sincronizados. Confira Administrador e
   Gerenciar, suas classificações e o estado Sincronizado. A opção Sair
   restaura a leitura pública, preservando a cópia local.
7. Em outra janela/perfil de navegador, confira a leitura livre, os flashcards
   públicos e a ausência das ferramentas de edição.

Arquivos: index.html, style.css, script.js, sync.js, auth.js, concepts.json,
archived-concepts.json e README.md. JavaScript puro e SDK Supabase via CDN;
não precisa instalar Node.js.

## Permissões e privacidade

Qualquer visitante navega diretamente no Dicionário e nos Flashcards públicos,
sem precisar fornecer e-mail, cadastro ou senha. Não há novo formulário de
cadastro nem coleta de e-mail de visitantes. As respostas antigas continuam
consultáveis exclusivamente pelo proprietário em Gerenciar.
A sessão do titular é validada pelo Supabase. O UID imutável, configurado pelo
SQL da versão 8, define o administrador e nunca é conferido pelo e-mail digitado.
Digitar um e-mail não concede permissões: é preciso receber e verificar o código
e passar pela regra de autorização no servidor. A opção de OTP não cria novos
usuários. O proprietário usa Dicionário, Flashcards, Knowledge Matrix e Gerenciar,
com edições, backup e sincronização. Leitores consultam as 200 definições e
flashcards públicos, sem acesso às avaliações, overrides ou progresso pessoal.

Os arquivos estáticos do GitHub Pages são públicos por natureza. Os dados
privados do Supabase permanecem protegidos pelas regras RLS. A cópia local do
proprietário permanece no navegador após logout; pessoas com acesso físico ao
mesmo perfil podem inspecioná-la. Use um perfil próprio.

## Knowledge Graph (versão experimental)

Nova aba pública para explorar os conceitos ativos. Selecione o conceito
central ou clique em um nó; o mapa reúne relações já existentes que saem do
conceito ou apontam para ele. São apresentados até oito vizinhos por página,
para manter legibilidade, com a lista completa de conexões abaixo.
Cada conexão identificada pela direção A → B representa um vínculo registrado,
não uma afirmação de causalidade. Linhas verdes e etiquetas semânticas indicam
relações anotadas; linhas neutras indicam associações ainda sem classificação.
O filtro permite acompanhar as duas categorias separadamente. Uma primeira
seleção de 27 vínculos dirigidos foi anotada com base na documentação oficial.
As demais relações permanecem sem tipo, para evitar inferências arbitrárias.
Essas anotações são editoriais e estáticas em graph.js nesta versão; a edição
sincronizada dos tipos pelo administrador será implementada numa etapa posterior.

No modo administrador, a cor e número do nó refletem confiança, seu diâmetro
reflete importância e a espessura da borda reflete interesse pessoal. Visitantes
veem nós neutros, sem os dados pessoais. O botão de abrir verbete preserva o
índice alfabético e leva ao conceito escolhido. O mapa pode rolar na horizontal
em telas pequenas; a lista textual oferece a alternativa completa de navegação.
Não há nova tabela, migração SQL nem alteração de esquema. Os dados e o acesso
administrativo existentes foram preservados. Atualize index.html, style.css,
script.js, graph.js e README.md em um único commit; graph.js é o único arquivo novo.
As verificações simuladas incluíram navegação, filtro semântico, acesso de
leitor e administrador e preservação dos controles anteriores. A renderização
e a integração em produção ainda precisam de conferência.

## Identidade visual — Minimalismo editorial

Paleta marfim/bege claro (#F5F0E6), marrom-avermelhado (#613B31) e verde-musgo
(#53613D). Tipografia Tahoma, hierarquia de títulos, linhas finas, uma coluna
de leitura e índice compacto; busca em destaque. Filtros administrativos
distribuídos em duas colunas quando há espaço e em uma no celular. A atualização
visual não muda os scripts, a estrutura dos dados ou as permissões.

## Índice alfabético e leitura

A página inicial mostra apenas o índice de iniciais dos conceitos disponíveis.
Selecione uma letra para abrir seu grupo; clique novamente para recolher.
A busca continua global quando digitada e pode ser refinada por letra.
Filtros e acervo atualizam as iniciais disponíveis; links de conceitos
relacionados abrem o grupo correto e direcionam ao verbete.
A lista textual redundante "Relações:" foi omitida apenas na apresentação
das definições. Os textos armazenados e relações clicáveis permanecem intactos.
Nos flashcards, clique no cartão para revelar a definição sucinta; abaixo
aparece diretamente "Aprofundar explicação", com a referência pormenorizada
recolhida no interior. A caixa externa foi removida.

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

A autenticação é necessária apenas para administração; ao entrar como titular, a nuvem recebe os dados locais existentes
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
Na versão 8.1, testes com DOM/API simulados verificam leitura anônima, controle de proprietário, setas de flashcards, envio/verificação de código OTP, recusa de usuário não autorizado e ausência de dados pessoais no modo público. O envio real de e-mail e o funcionamento no Supabase ainda precisam ser verificados após configuração e deploy.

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
