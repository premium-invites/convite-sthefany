/* ===========================================================================
   PREMIUM INVITES STUDIO — ÁLBUM DIGITAL V6 MESTRE
   NOVO CLIENTE: alterar apenas os campos marcados "EDITE".
   Nunca reutilize o mesmo eventoId para duas festas.
   Usa o MESMO projeto Supabase de todos os álbuns Premium Invites.
   =========================================================================== */
window.ALBUM_CONFIG = {
  // PADRÃO DA PREMIUM INVITES — não mudar para cada cliente.
  supabaseUrl: "https://fzmwqtfcjxqmblraoxoc.supabase.co",
  supabaseKey: "sb_publishable_jahCYyiTSKOCXw9vhEwfkA_oizjGWw5", // chave PUBLICÁVEL (nunca usar service_role)
  bucket: "fotos-eventos",           // fotos com moldura + miniaturas
  bucketOriginais: "originais-eventos", // fotos originais PRIVADAS

  // EDITE O IDENTIFICADOR (igual ao da política SQL; somente letras minúsculas, números e hífens; nunca barras).
  eventoId: "sthefany-29-01-2027",

  // EDITE TEXTOS DESTE ÁLBUM
  evento: {
    titulo: "Álbum de Memórias",
    subtitulo: "Sthefany faz 15 anos",
    chamada: "Compartilhe seus momentos!"
  },

  // EDITE A PALETA PARA COMBINAR COM O CONVITE
  tema: {
    fundo: "#f2f5fb",
    fundoFinal: "#fcf3f8",
    painel: "#fffafd",
    texto: "#745878",
    secundario: "#7e94ad",
    borda: "#dfc2d4",
    destaque: "#8daacb",
    destaque2: "#c9a4b9"
  },

  // ARQUIVO QUE VOCÊ SUBSTITUI POR CADA CLIENTE (PNG 1080x1920, centro transparente)
  moldura: "assets/moldura.png",

  // PADRÃO V6
  qualidadeWebp: 0.82,
  limiteOriginalMB: 20,
  imagensPorPagina: 12,

  // IMPORTANTE: este modelo é apenas para TESTES enquanto uploads forem anônimos.
  // Não basta desligar o aviso para torná-lo seguro para fotos reais.
  modoTeste: false
};
