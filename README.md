# Lexicon — Learning Pythonics: A Relational Approach

Versão 10.2 — leitura pública sem cadastro, acesso administrativo por código
temporário (OTP), sem senha. Preserva o tema, o acervo e o armazenamento da 8.0.

## Atualização da 10.1 para a 10.2 — Representações

1. Exporte um backup completo em Gerenciar e confirme a sincronização.
2. Descompacte o ZIP de atualização. Envie index.html, style.css, script.js,
   representations.js (novo) e README.md à raiz do repositório existente.
   Substitua os arquivos de mesmo nome em um único commit. Não exclua os outros.
3. Aguarde o GitHub Pages publicar e recarregue a página. Abra Representações
   ou o link Ver código de um verbete ativo. Escolha um conceito ou use a busca.
4. O acervo contém 600 exemplos curados: três situações por cada um dos 200
   conceitos originais. Novos verbetes e conceitos do acervo reativados não
   ganham exemplos automaticamente; a interface informa quando não há material.
5. Os exemplos foram compilados com Python 3.12 e recebem realce léxico do
   tokenizer do Python, pré-calculado, sem instalar bibliotecas no navegador.
   A legenda distingue palavras-chave, nomes, strings/bytes, números,
   operadores simbólicos, delimitadores e comentários. A indentação e as
   quebras são preservadas. A cor é uma categoria léxica, não uma análise
   semântica automática (por exemplo, nomes de funções e variáveis são NAME).
6. Os exemplos são textos estáticos de estudo, não executados pelo Lexicon.
   Alguns demonstram erros esperados, requerem um contexto de execução,
   entrada interativa, arquivo existente ou inspeção do interpretador.
   A compilação não é garantia de execução sem exceção nem de saída específica.
7. Nenhuma migração SQL, alteração de tabela, credenciais, progresso, conceitos
   ou sincronização. Esta versão acrescenta a funcionalidade como acervo público
   estático; não modifica classificações pessoais nem flashcards.

Referências de análise léxica: https://docs.python.org/3/reference/lexical_analysis.html
e https://docs.python.org/3/library/tokenize.html. Para ampliações futuras,
preserve os IDs existentes na tabela de representações e gere os spans de tokens
novamente com o tokenizer real do Python.

## Atualização da 10.0 para a 10.1

1. Em Gerenciar, exporte um backup completo e confira o estado da sincronização.
2. Descompacte o ZIP de atualização e envie index.html, style.css, script.js,
   comparisons.js (novo) e README.md à raiz do repositório existente.
   Substitua os arquivos de mesmo nome em um único commit; não exclua outros.
3. Nenhuma alteração SQL, de credenciais, de armazenamento ou de conceitos.
4. Aguarde o GitHub Pages publicar e recarregue a página.
5. Abra Comparar: o acervo oferece 30 pares curados com referências oficiais,
   cinco tipos de comparação e sugestões pelo conceito central. A comparação
   livre permanece disponível e explicita quando não há relação curada.
6. Em Flashcards, Relacional usa todos os pares curados ativos; Diferencial
   usa os pares diferenciais e de oposição. Para o administrador, pelo menos
   um dos conceitos do par precisa corresponder aos filtros de importância,
   confiança, interesse e categoria. O outro conceito deve estar ativo.
   As classificações mostradas referem-se ao verbete elegível; notas, revisão
   e intervalo de repetição do par têm uma chave própria no mesmo registro
   sincronizado. Os intervalos de conceitos individuais não são alterados.
   A compreensão pessoal do par fica privada, tal como as notas dos verbetes.
   O acervo é editorial, não gera relações automaticamente. Para acrescentar
   pares, edite comparisons.js preservando os identificadores existentes.

## Instalação inicial / versões anteriores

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
5. Em instalação inicial, reúna todos os arquivos do aplicativo na raiz do repositório GitHub existente. Substitua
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

## Versão 10.0 — aprendizagem integrada

- Knowledge Graph: explore relações direcionadas existentes, com filtros
  semânticos e edição privada de tipo de relação. O modelo editorial inicial
  de 27 relações continua disponível aos leitores. Escolher "Sem classificação"
  substitui uma anotação editorial apenas na cópia pessoal. A árvore de
  pré-requisitos segue explicitamente A pressupõe B (até quatro níveis e
  30 nós por visualização) e sinaliza ciclos. Relações existentes podem ser
  adicionadas/editadas no Gerenciar. A lista completa acompanha o mapa.
- Minha compreensão: formulações privadas por conceito, com histórico de
  versões e salvamento explícito. Não é um quarto nível publicado; os três
  níveis públicos permanecem como estavam. Dados de visitantes nunca contêm
  essas notas. Apagar o texto atual registra uma revisão vazia, sem apagar
  o histórico anterior.
- Comparar: escolha dois conceitos. Veja suas definições e exemplos lado a
  lado, camadas de explicação e relações cadastradas. Não são inventadas
  distinções/afirmações novas a partir de uma associação genérica.
- Flashcards: modalidades definição, inversa, relacional, diferencial,
  aplicada, inferencial e explicativa. Escreva uma tentativa opcional antes
  de revelar; o rascunho temporário não é armazenado. As modalidades abertas
  fornecem definições e material de comparação para autoavaliação, não
  correção automática ou geração de respostas por IA. As três camadas
  continuam disponíveis, assim como os filtros e critérios de inclusão.
- Revisão adaptativa: opção de ordem de estudo usa importância, confiança,
  interesse, desempenho autoavaliado nas últimas cinco revisões, tempo
  decorrido e atraso. Os intervalos existentes e as notas novamente/difícil/
  lembrei continuam válidos. O algoritmo é uma heurística transparente,
  experimental, não uma medida validada de competência.
- Evolução: totais, recuperação autoavaliada, revisões por semana (últimas 12
  semanas com registros), domínio subjetivo (confiança 5 na coleção ativa
  atual), comparação confiança versus recuperação e histórico de mudanças.
  Não existem dados retroativos detalhados anteriores à versão 10: o histórico
  começa com sua primeira avaliação nesta versão.

## Migração segura para a versão 10.0

1. Antes de instalar, entre no Lexicon atual, aguarde Sincronizado e exporte
   um backup completo. Feche todas as abas antigas em todos os dispositivos.
2. Atualize em um único commit index.html, style.css, script.js, sync.js,
   graph.js, learning.js e README.md. learning.js é o novo módulo. Não apague
   os arquivos já existentes, não reinstale o banco nem altere a autenticação.
3. Entre com sua conta administrativa, aguarde Sincronizado e confirme que os
   dados anteriores permanecem. Só depois teste novas notas e revisões.
4. Os dados pessoais continuam na mesma linha lexicon_data e na mesma chave
   local. O sincronizador aceita esquemas 1 e 2 anteriores e promove o registro
   para o esquema 3 com uma atualização condicional de revisão e versão.
   Campos ausentes de aprendizagem passam a ser coleções vazias, sem alterar
   as demais informações. A nova versão integra a seção learning ao backup
   completo; importar backups antigos não apaga essa seção. Exportar conceitos
   públicos nunca inclui learning. Se houver conflito, exporte as duas cópias,
   resolva-o explicitamente e preserve os backups de recuperação.
5. Não use versões anteriores após a migração, pois elas desconhecem os novos
   campos. Se houver uma restrição no banco impedindo schema_version=3, o
   sincronizador informará erro e não apagará seus dados. Não continue editando
   em múltiplos dispositivos nessa condição; envie a mensagem de erro para
   diagnóstico. Nenhum SQL destrutivo é necessário nesta versão.
6. Teste em outro perfil que a leitura pública não exibe notas, classificações,
   histórico ou edições semânticas privadas. A estrutura de RLS permanece
   inalterada. O envio real dos backups e sincronização requer confirmação após
   a publicação; testes de migração foram realizados com API simulada.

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
por user_id, data JSONB, schema_version=3, revision, updated_at), com RLS para
SELECT, INSERT e UPDATE exclusivamente pelo titular autenticado, após a execução do SQL da versão 8. A chave pública pode
estar no cliente; jamais publique a secret key ou service_role. O SQL da versão 8 altera apenas autorização, sem modificar o JSON salvo. O cliente aceita registros schema_version=1 ou 2, acrescenta interest e learning vazios quando ausentes e atualiza para schema_version=3 com a condição de revisão e versão. Clientes antigos recusam sincronização com esquema 3, evitando a remoção dos novos campos na nuvem. Atualize todas as abas/dispositivos antes de editar. Backups antigos sem interest ou learning não limpam os registros já cadastrados.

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
