# Backup da tela de perfil

Use Node.js 22 ou superior. Abra o terminal nesta pasta e execute `npm run dev`. Acesse http://127.0.0.1:3000. Não há dependências para instalar.

Edite o arquivo `.env` e reinicie o servidor para aplicar as alterações. O arquivo `.env.example` contém os padrões.

- Use `NOME`, `TITULO`, `USUARIO` (sem @) e `VERIFICADO` (true ou false).
- Em `DESCRICAO`, use aspas duplas, \n para quebrar linhas e **palavras** para dar destaque. O texto é tratado como texto simples.
- Para trocar as imagens, coloque os arquivos em `public` e informe apenas os nomes em `CAPA` e `AVATAR`. Use JPG, PNG, WebP ou AVIF. Prefira capa panorâmica e avatar quadrado.
- `POSTAGENS` controla a aba e o contador bloqueado. `FOTOS`, `VIDEOS`, `STATUS`, `REACOES` e `MIDIAS` são independentes.
- Altere `MENSAL`, `MOEDA`, `SUFIXO`, `DESCONTO_3`, `DESCONTO_6` e `DESCONTO_12`. Os preços aceitam ponto ou vírgula decimal, sem separador de milhar. Preencher `TOTAL_3`, `TOTAL_6` ou `TOTAL_12` substitui o cálculo do respectivo pacote. O percentual exibido continua sendo o configurado.

O servidor escuta apenas na máquina local. O status de atividade é um texto estático. Login, redes sociais e cobrança são apenas visuais. Os avisos de privacidade, cookies, suporte e termos descrevem esta prévia. Tema e escolha do aviso ficam no navegador. Para rever o aviso, limpe os dados locais desta origem ou abra uma janela anônima.

Os ícones vieram do HTML enviado. A fonte Roboto está incluída com a licença em public/LICENSE. A capa e o avatar usam as fotos enviadas.
