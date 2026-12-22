# Lexicon — Learning Pythonics: A Relational Approach

Versão 5.0. Dicionário estático e flashcards, sem dependências externas.

## Publicar

No repositório https://github.com/Tatabarami/Lexicon, faça upload dos arquivos individuais:
index.html, style.css, script.js, concepts.json e README.md diretamente na raiz,
ao lado de LICENSE. Não envie uma pasta nem arquivo ZIP.
Faça Commit changes. Em Settings > Pages, escolha Deploy from a branch,
main, /(root), Save. Aguarde a publicação e abra o endereço informado pelo GitHub.
O arquivo ZIP antigo não precisa ser removido para o site funcionar.

## Funcionalidades

- Dicionário: busca sem distinção de acentos e maiúsculas, filtros, ordenação, exemplos e relações clicáveis.
- Flashcards: seleção por categoria, embaralhamento, navegação e revisão programada.
  Ao revelar a definição, escolha Não lembrei, Difícil ou Lembrei.
  A programação é simples: 10 minutos, 1 dia ou mais, ou 3 dias ou mais,
  conforme o histórico do cartão. As avaliações removem o cartão da rodada.
  O modo Todos os conceitos permite reler toda a coleção.
- Gerenciar: adicionar e editar verbetes; selecionar relações; importar ou exportar JSON.
- Backup completo: inclui conceitos e progresso de revisão. Ao importar,
  conceitos com o mesmo ID são substituídos e, para progresso existente,
  prevalece a data de revisão mais distante. Guarde seus backups.
- Modo claro/escuro automático conforme o sistema.

## Dados e publicação

O arquivo concepts.json é a base pública. Alterações feitas no editor são
guardadas em localStorage, neste navegador; não alteram diretamente o GitHub.
Para publicar suas alterações, vá a Gerenciar > Exportar conceitos, baixe
o novo JSON e substitua concepts.json no GitHub. Os demais dispositivos terão
a base pública atualizada após o deploy. Caso uma edição local antiga prevaleça
sobre a versão publicada, use Gerenciar > Usar apenas a base publicada, depois de
exportar um backup, se necessário. Essa função mantém o progresso.

Não há login, sincronização automática entre dispositivos, servidor de dados,
ou armazenamento protegido. A base pública não deve conter informações privadas.
Exporte backups regularmente, especialmente antes de limpar dados do navegador.

## Formato dos dados

Cada conceito tem ID estável; o campo related guarda os IDs dos conceitos conectados.
Exemplo:

```json
{
  "id": "token",
  "term": "Token",
  "definition": "Unidade léxica identificada pelo tokenizer.",
  "example": "Em café = 10, 10 é um token numérico.",
  "category": "Python",
  "related": ["tokenizer", "parser"]
}
```

## Teste local (opcional)

Abra o Terminal na pasta dos arquivos e execute:

```bash
python3 -m http.server 8000
```

Abra http://localhost:8000. Para encerrar pressione Control+C no Terminal.
Não abra index.html diretamente: alguns navegadores bloqueiam a leitura do JSON via file://.

## Estrutura

- index.html: marcação e componentes
- style.css: tipografia, aparência e layout
- script.js: dados, busca, edição, flashcards, revisão e persistência
- concepts.json: base de conceitos organizada em 19 categorias, com seis definições preservadas
- README.md: documentação

## Seleção de flashcards

Marque individualmente as caixas no Dicionário. Os modos de revisão e Todos os conceitos passam a usar somente os conceitos marcados; desmarcá-los não os exclui. É possível selecionar ou desmarcar todos os resultados atuais da busca ou categoria e exibir somente selecionados. A seleção começa vazia e fica salva no navegador, junto com o progresso. Exporte/importa o backup completo para transportar a seleção a outro dispositivo; a seleção de um backup importado substitui a seleção local. O JSON público não contém a seleção pessoal.

Os termos novos estão sem definição e podem ser preenchidos posteriormente no editor. Eles podem ser selecionados e virados, mas não recebem nota de revisão antes de terem uma definição.

## Confiança de 1 a 5

No dicionário ou nos flashcards, escolha o nível de confiança pessoal: 1 (vermelho: desconheço), 2 (laranja: reconheço), 3 (amarelo: compreendo parcialmente), 4 (verde-claro: consigo explicar), 5 (verde: domino o conceito). Use — para remover uma avaliação. O filtro de confiança no dicionário permite buscar somente um nível ou os conceitos não avaliados. A avaliação é manual e independente da seleção dos cartões e das notas da repetição espaçada.

A seleção, a confiança e o progresso ficam no armazenamento local do navegador; nenhum visitante em outro perfil ou dispositivo pode alterá-los remotamente. As pessoas usando o mesmo perfil podem acessar esses dados, assim como código executado na mesma origem; limpar o armazenamento pode apagá-los. Não é uma conta autenticada. Exporte um backup completo para guardar/transportar sua confiança e importe-o em outro dispositivo; se o backup incluir confiança, ele substitui os níveis locais. A exportação da base pública mantém somente os conceitos. Não publique o backup pessoal no GitHub.

## Hierarquia de importância e Knowledge Matrix

Classifique a importância de cada conceito: Prioridade (5), Necessário (4), Importante (3), Útil (2) ou Curioso (1). A classificação é pessoal e não interfere na seleção manual. Na aba Knowledge Matrix, a tabela cruza as cinco importâncias com as cinco confianças. Clique em uma célula para ver seus conceitos. Conceitos sem uma das duas classificações aparecem no grupo pendente, sem pontuação inventada. O ranking utiliza N = importância × (6 − confiança). Nos flashcards, continue selecionando os conceitos manualmente e, opcionalmente, filtre por importância/confiança ou ordene por necessidade; a revisão programada continua disponível. Embaralhar sobrepõe a ordem da rodada. Alterações de classificação durante a rodada não removem o cartão atual; a atualização dos filtros recompõe a seleção.

## Explicações em três camadas

O campo definition mantém a explicação sucinta; deepDefinition contém uma explicação aprofundada e referenceDefinition uma descrição pormenorizada baseada em fonte confiável. deepSource e referenceSource guardam URLs opcionais das fontes. As duas últimas camadas são recolhidas; a terceira está aninhada dentro da segunda. No verso do flashcard, abra as camadas abaixo do cartão. As fontes são links e a tipografia das camadas seguintes é progressivamente menor. A busca inclui todas as camadas; o editor permite preencher as cinco propriedades. Preservamos as seis definições anteriores e acrescentamos a elas explicações de referência baseadas na documentação oficial; os demais 644 verbetes continuam pendentes. As descrições de referência são sínteses para estudo, não cópias integrais da página original.

Os dados pessoais de importância, confiança, seleção e revisão ficam no armazenamento local e são incluídos somente no backup completo. Ao restaurar um backup com a propriedade importance, os níveis de importância locais são substituídos. O JSON público contém apenas os conceitos e suas definições.
