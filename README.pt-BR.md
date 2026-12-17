# opencode-favorite-commands

> **Requer OpenCode Desktop 2.6.x ou mais novo.** A versão 0.2.x usa o novo
> formato de GUI `plugin.toml`. **Não funciona** no OpenCode 2.5 e anteriores.
> Na 2.5, fique na linha `0.1.x`: `opencode-favorite-commands@0.1.x`.

Plugin de GUI do OpenCode Desktop que deixa seus comandos favoritos a um clique:
uma pílula **Favoritos** acima do campo de mensagem preenche o prompt com o
comando escolhido, sem enviar e sem perder o que você já digitou.

## Recursos

- **Pílula Favoritos** acima do campo de mensagem. O menu lista os comandos
  favoritos que existem na pasta da sessão atual.
- **Clicar em um favorito preenche o campo**, não envia:
  - campo vazio: o resultado é `/nome `;
  - o texto já digitado é mantido e vira o argumento:
    `corrigir o login` vira `/nome corrigir o login`;
  - se o campo já começa com o comando, ele não é duplicado.
- Janela **Gerenciar favoritos** com busca, filtro **Só favoritos (N)** e uma
  linha por comando (caixa, nome e descrição). As mudanças salvam na hora.
- **Armazenamento global**: os favoritos valem para todas as sessões e pastas. Um
  favorito que não existe na pasta atual some do menu, mas continua salvo e
  aparece em **Salvos fora desta pasta**.
- **Comando `/favorites`** (e item na paleta de comandos) abre a janela.
- Interface em português do Brasil e em inglês.

## Instalação

Adicione o plugin à lista `plugins` do `opencode.jsonc` **global**
(`~/.config/opencode/opencode.jsonc`; no Windows
`%USERPROFILE%\.config\opencode\opencode.jsonc`).

### Por pasta local (verificado no OpenCode 2.6.1)

```sh
git clone https://github.com/NivaldoSilveira/opencode-favorite-commands.git
```

```jsonc
{
  "plugins": ["C:/caminho/para/opencode-favorite-commands"]
}
```

### Pelo npm

```jsonc
{
  "plugins": ["opencode-favorite-commands"]
}
```

> A documentação do runtime 2.6 trata o carregamento da GUI de um pacote npm como
> pendente. Se a pílula não aparecer pelo npm, use a pasta local acima.

A pílula faz parte da GUI, então o plugin precisa estar na configuração
**global**. Um `opencode.json` de projeto carrega só a parte de servidor. Depois
de editar o arquivo, feche e abra o OpenCode Desktop (uma vez, às vezes duas).

## Uso

1. Abra uma sessão e clique na pílula **Favoritos**, depois em **Gerenciar
   favoritos** (ou digite `/favorites`).
2. Busque e marque os comandos. Use **Só favoritos (N)** para ver apenas os
   salvos. Feche a janela; tudo já está salvo.
3. Clique na pílula de novo e escolha um comando. Nada é enviado; aperte Enter
   quando quiser.

## Onde ficam os dados

Os favoritos ficam no armazenamento global `favorites` do plugin, como uma lista
de nomes de comando sem a barra. Nada vai para o servidor nem para os metadados da
sessão, então os favoritos são locais à sua instalação do OpenCode. A lista de
comandos vem do servidor e da pasta da sessão atual.

## Limitações

- A API de plugins de GUI é experimental e pode mudar entre versões do OpenCode.
  Esta versão mira o OpenCode Desktop 2.6.x (contrato de plugin 1.14).
- Um favorito só aparece no menu onde o comando existe.
- A pílula aparece só onde o host mostra pílulas do campo de mensagem (não em
  sessões de subagente). O plugin nunca envia comando, mensagem ou prompt.

## Desenvolvimento

```sh
npm install
npm run build:gui   # empacota src/psy/init.ts em gui/init.js (esbuild)
```

- `gui/plugin.toml`: manifesto. `gui/init.js`: código da GUI empacotado (versionado).
- `dist/index.js`: parte mínima de servidor que registra o plugin.

## Licença

[MIT](./LICENSE)
