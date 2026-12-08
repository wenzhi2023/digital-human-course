#!/usr/bin/env python3
"""Read-only checks of runtime and media. No installation or configuration mutations."""
import argparse,json,shutil,subprocess,sys,importlib.util
from pathlib import Path

def probe(path):
    r=subprocess.run(['ffprobe','-v','error','-show_format','-show_streams','-of','json',str(path)],capture_output=True,text=True,check=True)
    d=json.loads(r.stdout)
    return {'file':str(path),'duration':float(d['format']['duration']),'streams':[{k:s[k] for k in ['codec_type','width','height','sample_rate','channels','r_frame_rate'] if k in s} for s in d['streams']]}
def main():
    p=argparse.ArgumentParser();p.add_argument('input',nargs='?');a=p.parse_args()
    result={'tools':{n:shutil.which(n) for n in ['node','npm','ffmpeg','ffprobe']},'localASR':bool(importlib.util.find_spec('faster_whisper')),'media':[]}
    if result['tools']['node']:
        result['nodeVersion']=subprocess.check_output(['node','--version'],text=True).strip()
    if a.input and result['tools']['ffprobe']:
        for f in sorted(Path(a.input).iterdir()):
            if f.suffix.lower() in ['.mp4','.mov','.wav','.mp3','.m4a']:
                try:result['media'].append(probe(f))
                except subprocess.CalledProcessError:result['media'].append({'file':str(f),'error':'ffprobe failed'})
    print(json.dumps(result,ensure_ascii=False,indent=2))
    if not all(result['tools'].values()):sys.exit(1)
if __name__=='__main__':main()
