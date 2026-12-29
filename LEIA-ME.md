# Site da ASTEC com painel de edição

- `conteudo/`: textos, cursos, livros, artigos etc. É o que o painel edita.
- `modelos/`: o HTML das páginas. `public/`: CSS, imagens e arquivos enviados.
- `admin/`: o painel (Decap CMS). `scripts/build.mjs` junta tudo em `dist/`.

Testar no computador: `npm install`, `npm run painel` e, em outro terminal, `npx serve dist`. Abra `/admin/` no endereço que aparecer. Depois de editar, rode `npm run build` para ver a mudança.

## Colocar no ar

1. No GitHub: Settings > Pages > Source = **GitHub Actions**. Depois, em Actions, rode **Publicar site**.
2. Em Actions, rode **Importar mídia do site antigo**. Copia as 40 fotos e PDFs para cá. Precisa ser feito **antes** de trocar o domínio, enquanto o site antigo está no ar.
3. Crie a conta no DecapBridge e adicione o site com o repositório `smartmidiasonline-coder/astec-site`. O token do GitHub deve ser só deste repositório, com leitura e escrita em Contents. Endereço do painel: o do site + `/admin/index.html`.
4. Troque o bloco `backend` de `admin/config.yml` pelo que o DecapBridge gerar.
5. Teste uma edição e só então convide a Bianca por e-mail.
6. Domínio: configure em Settings > Pages e aponte os registros do site na KingHost. **Não mexa nos registros de e-mail (MX, SPF, DKIM).**
7. Em `site.config.json`, troque `url` pelo domínio e `publicado` para `true` (libera o Google). Troque também `site_url` em `admin/config.yml` e o endereço do painel no DecapBridge.
8. Envie um teste pelo formulário. O FormSubmit manda um e-mail de ativação para a ASTEC no primeiro envio de cada endereço.

## Como a Bianca edita

1. Entrar em `/admin/` e escolher o que mudar (ex.: Artigos técnicos).
2. Clicar em **Adicionar**, preencher e enviar o arquivo. Para apagar, clicar no X do item.
3. Clicar em **Publicar** e depois em **Publicar agora**. O site atualiza em alguns minutos.
