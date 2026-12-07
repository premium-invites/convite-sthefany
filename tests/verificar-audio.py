#!/usr/bin/env python3
"""Validação mínima do arquivo musical da engine (sem bibliotecas externas)."""
from pathlib import Path
import re, sys
root=Path(__file__).resolve().parents[1]
config=(root/'config.js').read_text(encoding='utf8')
match=re.search(r'^\s*musica:\s*"(assets/[^"\s]+)",',config,re.M)
if not match:
    print('ERRO: endereço de música não encontrado em artes.musica no config.js')
    sys.exit(2)
relative=match.group(1)
file=root/relative
if not file.is_file():
    print(f'PENDENTE: coloque o arquivo real em {relative} (não incluído no ZIP)')
    sys.exit(1)
data=file.read_bytes()[:32]
ext=file.suffix.lower()
ftyp=(len(data)>12 and data[4:8]==b'ftyp')
mp3=(data[:3]==b'ID3' or (len(data)>=2 and data[0]==0xff and (data[1]&0xe0)==0xe0))
if ext=='.m4a' and ftyp:
    print(f'OK: {relative} possui assinatura de contêiner MP4/M4A ({file.stat().st_size:,} bytes).')
    print('ATENÇÃO: este teste não confirma que o codec interno seja AAC-LC. Use ffprobe ou teste no iPhone.')
    sys.exit(0)
if ext=='.mp3' and mp3:
    print(f'OK: {relative} possui assinatura compatível com MP3 ({file.stat().st_size:,} bytes).')
    print('ATENÇÃO: este teste não garante integridade nem decodificação integral; teste no iPhone.')
    sys.exit(0)
print(f'ERRO: {relative} tem extensão {ext}, mas assinatura incompatível. Detectado: {data[:16].hex()}')
print('Não renomeie cegamente: converta o arquivo para MP3 real ou M4A AAC-LC.')
sys.exit(2)
