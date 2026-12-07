# Música no iPhone — Master v1.4.1

## Causa do problema encontrado no convite da Nicole

Um arquivo denominado `musica.mp3` era **na verdade um contêiner M4A**. Os navegadores iOS podem rejeitar áudio entregue com extensão/MIME diferente do conteúdo (erro `MEDIA_ERR_SRC_NOT_SUPPORTED`, código 4).

## Arquivo e configuração

1. Recomenda-se usar **AAC-LC encapsulado em M4A** e nomeá-lo `assets/musica.m4a`. O Master v1.4.1 já aponta para esse nome no `config.js`.
2. Se você tiver **MP3 real** (MPEG Layer III), pode usar `assets/musica.mp3`, alterando `artes.musica` no `config.js`.
3. Nunca trocar a extensão de `.mp3` para `.m4a` como forma de **converter**: somente funciona quando o conteúdo já está naquele formato.
4. A pasta `assets/` não faz parte deste ZIP, por isso você deve anexar o arquivo de música correspondente ao caminho configurado.
5. Para habilitar, use `funcionalidades.musica: true`. Para evitar conflito de som, mantenha `midia.videoMudo: true` se a música for a trilha do vídeo.

## Como converter de fato (FFmpeg, se instalado)

```bash
ffmpeg -i "musica-original.mp3" -map 0:a:0 -vn -c:a aac -b:a 192k -ar 44100 -ac 2 -movflags +faststart "musica.m4a"
```

Se o arquivo de origem já for M4A AAC-LC válido, não é necessário recodificar: basta dar o nome `.m4a` correto.

## Antes de publicar

Na pasta do Master, rode `python tests/verificar-audio.py`. O teste confere a assinatura do arquivo configurado, presença e coerência básica da extensão. Ele **não substitui** uma análise completa com `ffprobe` nem um teste no iPhone.

No GitHub Pages, abra o endereço real `https://.../assets/musica.m4a` no navegador, e confira se a duração é reconhecida e se a música toca.

## Comportamento do convite

No toque da carta, o código pede a reprodução do áudio e **já inicia o vídeo**, sem aguardar retorno do áudio. Se o iOS rejeitar a música, o vídeo não fica travado: o botão **Toque para ouvir a música** permite tentar outra vez. O controle musical permite pausar/retomar a faixa depois.

A reprodução automática sem gesto do usuário pode ser bloqueada pelo navegador; o Master não pode contornar as políticas do iOS. Teste a versão publicada no Safari e Brave de um iPhone físico.

Se aparecer erro `NotSupportedError` / `MEDIA_ERR_SRC_NOT_SUPPORTED`, verifique primeiro arquivo, codec e extensão, antes de tentar mudar a lógica do botão.
