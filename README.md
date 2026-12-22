# Lexicon — dicionário pessoal

Primeira versão de um site estático, responsivo e sem dependências externas.

## Arquivos

- index.html: estrutura e elementos da página.
- style.css: visual, layout e modo escuro automático.
- script.js: busca, filtro, flashcards e exportação.
- concepts.json: base de conceitos (seis verbetes do glossário de Python).
- README.md: este guia.

## 1. Testar no Mac antes de publicar (opcional)

1. Descompacte o pacote e abra a pasta no Terminal.
   No Finder, você pode digitar `cd ` (com um espaço) no Terminal e arrastar a pasta descompactada para a janela. Pressione Enter.
2. Execute:

   ```bash
   python3 -m http.server 8000
   ```

3. Abra http://localhost:8000 no navegador.
4. Para parar, volte ao Terminal e pressione Control+C.

Não é preciso instalar bibliotecas de Python. O servidor só permite que o navegador leia o arquivo JSON. Abrir index.html diretamente por duplo clique pode bloquear a leitura do JSON.

## 2. Publicar gratuitamente no GitHub Pages

1. Entre em https://github.com/ e faça login ou crie uma conta.
2. Clique no ícone + e em New repository (novo repositório).
3. Use o nome `lexicon` e escolha Public. Você pode iniciar sem README.
4. Clique em Create repository.
5. Na página do repositório, clique no link uploading an existing file (se estiver vazio) ou Add file > Upload files.
6. Arraste os cinco arquivos descompactados, não o ZIP nem a pasta que os contém. index.html deve ficar na raiz do repositório.
7. Clique em Commit changes para salvar.
8. Abra Settings > Pages. Em Build and deployment, selecione Deploy from a branch, a branch main e /(root). Clique em Save.
9. Após a publicação, Settings > Pages mostrará o endereço do site, normalmente https://SEU-USUARIO.github.io/lexicon/ .

A publicação pode levar alguns minutos. Se a branch principal tiver outro nome, selecione-a.

**Privacidade:** o site e seu repositório público podem ser acessados por qualquer pessoa. Não coloque informações confidenciais no JSON.

## 3. Adicionar conceitos no futuro

No GitHub, abra concepts.json, clique no ícone de lápis (Edit this file), acrescente um objeto à lista e escolha Commit changes. O GitHub Pages atualizará o site depois da publicação.

Cada verbete possui quatro campos:

```json
{
  "term": "Grounding",
  "definition": "Construção de entendimento compartilhado em uma interação.",
  "example": "Uma pessoa confirma que compreendeu o pedido de outra.",
  "category": "Linguística"
}
```

O JSON deve manter colchetes em volta da lista, chaves em volta de cada objeto, aspas duplas e vírgulas entre objetos (sem vírgula após o último).

## 4. O que funciona nesta versão?

Busca por termos, definições, exemplos e categorias (ignora maiúsculas e acentos); ordenação alfabética; filtro; cartões que alternam conceito e definição; navegação e embaralhamento; exportação da base em JSON.

A lista de conceitos é compartilhada por todos os dispositivos que acessam o site. Esta versão não tem login, edição diretamente no site nem sincronização de progresso de revisão. Atualize concepts.json no repositório para alterar a lista.

Guarde uma cópia dos arquivos para poder migrar de hospedagem no futuro.
