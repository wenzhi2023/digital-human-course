#!/usr/bin/env python3
"""Align supplied wording to timestamped ASR characters; never invent equal-duration subtitles."""
import argparse,difflib,json,re
from pathlib import Path

def normalized(text):
    return ''.join(c.lower() for c in text if c.isalnum())

def align(raw_path,script_path,out):
    raw=json.loads(Path(raw_path).read_text(encoding='utf-8'))
    script=Path(script_path).read_text(encoding='utf-8')
    chars=[]; times=[]
    for segment in raw:
        for word in segment['words']:
            text=normalized(word['word']); n=len(text)
            for i,c in enumerate(text):
                chars.append(c);times.append((word['start']+(word['end']-word['start'])*i/n,word['start']+(word['end']-word['start'])*(i+1)/n))
    target=normalized(script); source=''.join(chars)
    if not target or not source:raise ValueError('文案或带时间转写为空')
    matcher=difflib.SequenceMatcher(None,source,target,autojunk=False)
    ratio=matcher.ratio()
    if ratio<.80:raise ValueError(f'文案与音频匹配度过低：{ratio:.1%}，需要检查素材或重新转写')
    mapped=[None]*len(target)
    changes=[]
    for tag,a,b,c,d in matcher.get_opcodes():
        if tag=='equal':mapped[c:d]=times[a:b]
        elif c<d:
            start=times[min(a,len(times)-1)][0];end=times[max(a,b-1)][1]
            if b==a:
                start=times[max(0,a-1)][1];end=times[min(a,len(times)-1)][0]
            end=max(start+.04*(d-c),end)
            mapped[c:d]=[(start+(end-start)*i/(d-c),start+(end-start)*(i+1)/(d-c)) for i in range(d-c)]
        if tag!='equal': changes.append({'type':tag,'asr':source[a:b],'script':target[c:d]})
    # Chinese punctuation creates natural phrases, with a 19-character upper bound.
    phrases=[]
    for phrase in re.split(r'[，。！？；、,!?;\n]+',script):
        phrase=phrase.strip()
        if not normalized(phrase):continue
        while len(phrase)>19:
            cut=next((i for i in range(16,7,-1) if phrase[i:i+2] in ['不用','它就','还能','可以','还有','还是真','尽量','想要']),None)
            cut=cut or min(16,len(phrase));phrases.append(phrase[:cut]);phrase=phrase[cut:]
        if phrase:phrases.append(phrase)
    captions=[];pos=0
    for text in phrases:
        n=len(normalized(text)); span=mapped[pos:pos+n];pos+=n
        start=span[0][0];end=span[-1][1]
        captions.append({'text':text,'startMs':round(start*1000),'endMs':round(end*1000),'timestampMs':None,'confidence':None})
    for i,c in enumerate(captions):
        # The last phrase must not be extended beyond the final spoken word;
        # short clips may end immediately after speech, with no trailing silence.
        next_start=captions[i+1]['startMs'] if i+1<len(captions) else c['endMs']
        c['endMs']=min(next_start,max(c['endMs']+100,c['startMs']+100))
    Path(out).write_text(json.dumps(captions,ensure_ascii=False,indent=2),encoding='utf-8')
    Path(out).with_suffix('.alignment.json').write_text(json.dumps({'matchRatio':ratio,'changes':changes,'method':'ASR word timestamps + original-script character alignment; review corrections'},ensure_ascii=False,indent=2),encoding='utf-8')
    print(f'{len(captions)} captions, script match {ratio:.1%}; inspect .alignment.json')
    return captions

def main():
    p=argparse.ArgumentParser();p.add_argument('raw');p.add_argument('script');p.add_argument('output');a=p.parse_args();align(a.raw,a.script,a.output)
if __name__=='__main__':main()
