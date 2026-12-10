# Riri & Junior — uma história de amizade

Website estático em HTML, CSS e JavaScript, em português europeu, pensado para contar a amizade de Riri e Junior com as fotografias e o vídeo fornecidos.

## Executar localmente

Na pasta do projecto, iniciar um servidor estático simples:

```sh
python3 -m http.server 8000
```

Abrir `http://localhost:8000` num navegador. O uso de um servidor local, em vez de abrir o ficheiro HTML directamente, permite a reprodução consistente do vídeo e o armazenamento IndexedDB.

## Conteúdo

- `index.html`: a página e os capítulos da história.
- `assets/css/styles.css`: identidade visual, movimento e adaptação a ecrãs pequenos.
- `assets/js/content.js`: fotografias, linha temporal, cartas e mensagens de exemplo.
- `assets/js/storage.js`: armazenamento e cópias de segurança.
- `assets/js/main.js`: navegação e interacções.
- `assets/images/` e `assets/videos/`: versões preparadas para browsers das fotografias e o vídeo fornecidos.

As 17 fotografias e o vídeo do ZIP foram integrados. Os seis ficheiros HEIC foram convertidos para JPEG para funcionarem em navegadores comuns; as versões originais mantêm-se no ZIP recebido. As fotografias grandes foram redimensionadas para uma dimensão máxima de 2400 px para acelerar o carregamento, sem retoques aos rostos ou às características das pessoas.

## Edição e cópias de segurança

O painel de edição permite definir uma palavra-passe local na primeira utilização, editar textos, capa, linha temporal, legendas, álbuns, cartões, cartas e mensagens, adicionar fotografias/vídeos e música opcional, e exportar/importar uma cópia JSON. Os ficheiros e alterações ficam no armazenamento IndexedDB do navegador, com fallback para armazenamento local quando necessário.

**Limitações importantes:** a palavra-passe local é um bloqueio de conveniência, não autenticação segura. Numa publicação estática, os ficheiros e o código são públicos e o bloqueio pode ser contornado por alguém com acesso técnico. Alterações e ficheiros carregados são locais a um navegador/dispositivo; não sincronizam, não são enviados para GitHub e podem desaparecer se os dados do navegador forem apagados. Descarrega cópias de segurança regularmente e guarda-as noutro local. Para autenticação real e sincronização entre dispositivos seria necessário um servidor/backend e armazenamento privado.

A música de fundo é opcional: adicionar um ficheiro de áudio no painel de edição e carregá-la pelo controlo “Som”. O vídeo tem controlos próprios e áudio independente.

## Publicar no GitHub Pages

O site não necessita de compilação nem de dependências. Coloca o conteúdo do projecto na raiz da branch/pasta de publicação do GitHub Pages (`index.html`, `assets/` e `manus-routes.json`); as ligações a recursos são relativas, para também funcionarem em URLs de projecto como `utilizador.github.io/repositorio/`. As alterações feitas no painel do navegador não alteram os ficheiros publicados. Antes de tornar a página pública, confirma que tens autorização para partilhar as fotografias e o vídeo: os ficheiros empacotados no site serão acessíveis aos visitantes.
