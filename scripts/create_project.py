#!/usr/bin/env python3
"""Copy the tested template to a NEW output folder and stage explicitly selected media."""
import argparse,json,shutil,subprocess
from pathlib import Path

def duration(path):
    return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',str(path)],text=True))
def main():
    root=Path(__file__).resolve().parent.parent
    styles=json.loads((root/'assets/template/src/styles.json').read_text(encoding='utf-8'))
    p=argparse.ArgumentParser();p.add_argument('--video',required=True);p.add_argument('--audio');p.add_argument('--script',required=True);p.add_argument('--out',required=True);p.add_argument('--title',default='数字人课程');p.add_argument('--style',choices=styles,required=True,help='必填：本次用户明确选择的风格，不自动默认或沿用');p.add_argument('--layout',required=True,choices=['hero','split','split-left','focus','focus-left','wide','mixed','custom']);p.add_argument('--switching',required=True,choices=['fixed','adaptive']);p.add_argument('--custom-layout',help='自定义 geometry JSON 文件');a=p.parse_args()
    geometry=None
    if a.layout=='custom':
        if not a.custom_layout:p.error('自定义布局需要 --custom-layout')
        geometry=json.loads(Path(a.custom_layout).read_text(encoding='utf-8'))
        from layout_policy import check_geometry
        check_geometry(geometry)
    if a.layout=='mixed' and a.switching=='fixed':p.error('混合切换不能选择全程固定')
    root=Path(__file__).resolve().parent.parent;out=Path(a.out).resolve();video=Path(a.video).resolve();script=Path(a.script).resolve();audio=Path(a.audio).resolve() if a.audio else None
    if out.exists():raise SystemExit('输出目录已存在，请使用新目录，避免覆盖现有工程。')
    for f in [video,script]+([audio] if audio else []):
        if not f.is_file():raise SystemExit(f'缺少文件：{f}')
    vd=duration(video);ad=duration(audio) if audio else vd
    if abs(vd-ad)>.15:raise SystemExit(f'视频与配音相差 {abs(vd-ad):.2f}s；先核验同步关系，不能仅截短较长文件。')
    shutil.copytree(root/'assets'/'template',out)
    media=out/'public'/'media';media.mkdir(parents=True,exist_ok=True)
    name='presenter'+video.suffix.lower();shutil.copy2(video,media/name)
    if audio:
        aname='voice'+audio.suffix.lower();shutil.copy2(audio,media/aname)
    else:
        aname='voice.wav';subprocess.run(['ffmpeg','-v','error','-i',str(video),'-vn','-ac','1','-ar','24000',str(media/aname)],check=True)
    shutil.copy2(script,out/'script.txt')
    config={'title':a.title,'series':'AI 入门课','duration':min(vd,ad),'fps':25,'video':'media/'+name,'audio':'media/'+aname,'style':a.style,'layoutPlan':{'preset':a.layout,'switching':a.switching,**({'geometry':geometry} if geometry else {})},'presenterPosition':'50% 50%','sampleStart':0,'sampleDuration':min(17,vd,ad),'scenes':[]}
    (out/'src'/'project.json').write_text(json.dumps(config,ensure_ascii=False,indent=2),encoding='utf-8')
    (out/'src'/'captions.json').write_text('[]',encoding='utf-8')
    print(f'工程已创建：{out}\n下一步：转写、对齐文案、按内容填写 src/project.json 的 scenes，再运行 validate_project.py；空分镜不能渲染。')
if __name__=='__main__':main()
