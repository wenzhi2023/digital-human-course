#!/usr/bin/env python3
"""Local ASR; requires faster-whisper. Only model files are downloaded, never user media."""
import argparse,json
from pathlib import Path

def main():
    p=argparse.ArgumentParser();p.add_argument('media');p.add_argument('output');p.add_argument('--model',default='small');p.add_argument('--language',default='zh');p.add_argument('--threads',type=int,default=6);a=p.parse_args()
    from faster_whisper import WhisperModel
    m=WhisperModel(a.model,device='cpu',compute_type='int8',cpu_threads=a.threads)
    segments,info=m.transcribe(a.media,language=a.language,beam_size=5,word_timestamps=True)
    out=[]
    for s in segments:
        out.append({'start':s.start,'end':s.end,'text':s.text,'words':[{'start':w.start,'end':w.end,'word':w.word,'probability':w.probability} for w in (s.words or [])]})
        print(f'{s.start:.2f}–{s.end:.2f} {s.text}',flush=True)
    Path(a.output).parent.mkdir(parents=True,exist_ok=True)
    Path(a.output).write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8')
if __name__=='__main__':main()
