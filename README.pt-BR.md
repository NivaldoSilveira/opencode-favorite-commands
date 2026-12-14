# opencode-favorite-commands

Plugin de GUI para o OpenCode Desktop V2 que deixa os comandos de barra mais
usados a um clique: uma pílula **Favoritos** acima do campo de texto preenche o
prompt com o comando escolhido — sem enviar e sem apagar o que você já digitou.

## Funcionalidades

- **Pílula Favoritos** (`ComposerPill`) acima do campo de texto da sessão. O menu
  lista só os comandos favoritos que existem na lista de comandos da pasta da
  sessão atual.
- **Clicar num favorito preenche o campo**, não envia. O campo recebe `/nome ` e
  o foco vai para ele:
  - campo vazio → `/nome `;
  - com texto já digitado, o texto é preservado e vira o argumento do comando:
    `corrigir o login` → `/nome corrigir o login`;
  - se o campo já começa com esse mesmo comando, ele não é duplicado.
- **Gerenciar favoritos** sempre no fim do menu. No estado vazio (nenhum
  favorito salvo, ou nenhum favorito salvo existe na pasta atual) o menu mostra
  **Gerenciar favoritos**.
- **Diálogo Gerenciar favoritos** com campo de busca e caixas de marcar,
  listando os comandos de `client.command.list` da pasta da sessão atual. Marcar
  ou desmarcar salva na hora.
- **Filtro Só favoritos**: a caixa **Só favoritos (N)** ao lado da busca mostra
  apenas os comandos favoritos salvos, em que `N` é o total de favoritos salvos.
  Ela combina com a busca, e os favoritos salvos fora desta pasta continuam na
  seção **Salvos fora desta pasta** para poderem ser desmarcados. Sem favoritos
  salvos, a lista mostra **Nenhum comando favorito salvo.**
- **Store global**: os favoritos valem para todas as sessões e pastas. Um
  favorito que não existe na pasta atual não aparece no menu, mas **continua
  salvo**. O diálogo mostra esses favoritos em **Salvos fora desta pasta** para
  que ainda possam ser desmarcados por ali.
- **Comando `/favorites`** no menu `/` (e também na paleta de comandos) abre o
  gerenciamento da sessão atual.
- Interface em inglês e português do Brasil, com inglês como fallback.

## Instalação

### Recomendado: pelo npm

Adicione `"opencode-favorite-commands"` ao array `plugins` do seu
`opencode.jsonc` **global** (`~/.config/opencode/opencode.jsonc`; no Windows,
`%USERPROFILE%\.config\opencode\opencode.jsonc`):

```jsonc
{
  "plugins": ["opencode-favorite-commands"]
}
```

> **Precisa ser o config global.** A pílula e o comando de barra fazem parte da
> interface, e o OpenCode Desktop só carrega a interface de um plugin a partir
> do `opencode.jsonc` global em `~/.config/opencode/`. Declarar o plugin no
> `opencode.json` de um projeto carrega só a parte servidor, e nenhuma pílula
> aparece. Depois de editar o arquivo, feche e abra o OpenCode Desktop (uma vez,
> às vezes duas).

Como alternativa, o CLI pode registrar o pacote por você (a sintaxe exata pode
variar entre versões do OpenCode — nas versões mais novas não existe o
subcomando `add`):

```sh
opencode plugin -g opencode-favorite-commands
```

### Pasta local (desenvolvimento / teste)

Clone o repositório, instale as dependências e faça o build:

```sh
git clone https://github.com/NivaldoSilveira/opencode-favorite-commands.git
cd opencode-favorite-commands
bun install
bun run build
```

Depois aponte uma pasta dentro de `~/.config/opencode/plugins/` para o clone. No
Windows, um junction:

```powershell
New-Item -ItemType Junction -Path "$HOME\.config\opencode\plugins\opencode-favorite-commands" -Target "<caminho do clone>"
```

No Linux e no macOS, um link simbólico:

```sh
ln -s "<caminho do clone>" ~/.config/opencode/plugins/opencode-favorite-commands
```

A pasta `dist/` é versionada de propósito: o bundle da GUI acompanha o
repositório, então o clone já funciona antes do `bun run build` — o build apenas
regenera o bundle.

> A instalação por spec git (`github:...` ou `git+https://...`) não funcionou no
> OpenCode Desktop 1.19.6 (Windows); use npm ou a pasta local.

## Como usar

1. Abra uma sessão no OpenCode Desktop.
2. Clique na pílula **Favoritos** acima do campo de texto e escolha **Gerenciar
   favoritos** (ou digite `/favorites` no campo e escolha no menu `/`).
3. Busque na lista de comandos da pasta atual e marque os comandos que quiser.
   Para ver só os comandos já favoritados, marque **Só favoritos (N)** ao lado
   da busca (a busca continua valendo junto com o filtro). Feche o diálogo — as
   alterações já estão salvas.
4. Clique em **Favoritos** de novo e escolha um comando:
   - campo vazio → `/nome ` com o foco, pronto para argumentos;
   - com texto digitado → `/nome ` seguido do seu texto como argumento;
   - nada é enviado; pressione Enter quando quiser.

## Como os dados são guardados

- Os favoritos ficam no **store global** `favorites` do plugin (guardado pelo
  host como `plugin.opencode-favorite-commands.favorites`), como uma lista de
  nomes de comando sem a barra inicial.
- Nada é escrito no metadado da sessão nem no servidor; os favoritos são locais
  a esta instalação do app e valem para todas as pastas, sessões e janelas.
- A lista de comandos é lida com
  `client.command.list({ location: { directory } })` no servidor da sessão
  atual. Ela é cacheada por servidor e pasta e atualizada ao abrir o menu (e
  depois de 30 segundos).

## Atalhos e comandos

| Comando | Onde | O que faz |
| --- | --- | --- |
| Gerenciar favoritos | `/favorites` e paleta de comandos | Abre o diálogo de gerenciamento da pasta da sessão atual. |
| Favoritos | Pílula acima do campo de texto | Abre o menu com os comandos favoritos disponíveis. |

O plugin não registra atalho de teclado padrão.

## Capturas de tela

As capturas mostram a interface em inglês; em português do Brasil os textos aparecem traduzidos.

<img src="https://raw.githubusercontent.com/NivaldoSilveira/opencode-favorite-commands/main/docs/favorites-pill.png" width="720" alt="Menu da pílula Favoritos acima do campo de texto com comandos de barra favoritos">

<img src="https://raw.githubusercontent.com/NivaldoSilveira/opencode-favorite-commands/main/docs/manage-favorites.png" width="720" alt="Diálogo Gerenciar favoritos com busca, filtro Só favoritos e caixas de marcar dos comandos">

## Limitações

- A API de GUI é **experimental** e pode mudar entre versões do OpenCode; o
  plugin mira e é testado com `@opencode/plugin` 2.4.5.
- A lista de comandos vem do servidor da sessão para a pasta da sessão, então
  um favorito só aparece onde o comando existe. Favoritos de outras pastas
  continuam salvos.
- A pílula só aparece onde o host mostra pílulas de composer (não em sessões de
  subagente). O comando de gerenciamento precisa de uma sessão aberta; sem ela,
  mostra uma mensagem curta.
- A pílula **Favoritos** aparece sempre acima do campo de texto; o menu dela é
  que traz os favoritos e a linha de gerenciamento.
- Preencher o campo é só editar o rascunho. O plugin nunca envia comando,
  mensagem ou prompt.

## Desenvolvimento

```sh
bun install
bun test          # testes de lógica, preenchimento do composer, i18n e contrato das APIs instaladas
bun run build     # gera dist/gui-experimental.cjs e dist/index.js
bun run watch     # rebuild contínuo do bundle da GUI
```

Arquivos:

- `src/logic.ts` — regras puras (nomes de comando, lista de favoritos, ordenação
  e filtragem do catálogo, favoritos visíveis/ausentes, composição do texto do
  campo, chave de cache, origem dos dados). Testado em `test/logic.test.ts`.
- `src/composer.ts` — `fillFavorite`: escreve o rascunho com
  `composer.insert` / `composer.setText` e chama `composer.focus`; nunca envia.
  Testado em `test/composer.test.ts`.
- `src/catalog.ts` — cache reativo de `client.command.list` por servidor e
  pasta.
- `src/manager.tsx` — menu da pílula (`FavoritesMenu`), diálogo de gerenciamento
  (`ManageFavoritesDialog`) e abertura compartilhada pelo menu e pelo comando.
- `src/store.ts` — esquema do store global (`commands: string[]`).
- `src/gui.tsx` — definição do plugin, i18n, store, comando `/favorites` e
  registro do `ComposerPill`.
- `src/i18n.ts` — textos em inglês e português do Brasil.
- `src/styles.ts` — CSS injetado (tokens do tema, sem paleta fixa).
- `src/index.ts` — metade servidor mínima, só registra o plugin.

## Licença

[MIT](./LICENSE)
