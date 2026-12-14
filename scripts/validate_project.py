#!/usr/bin/env python3
"""Validate render invariants and export a reviewable subtitle file."""
import argparse,json,math,re,sys
from pathlib import Path
from doctor import probe

def validate(root):
    root=Path(root).resolve();p=json.loads((root/'src/project.json').read_text(encoding='utf-8'));captions=json.loads((root/'src/captions.json').read_text(encoding='utf-8'));errors=[];warnings=[]
    duration=p['duration'];fps=p['fps'];scenes=p['scenes']
    styles=json.loads((root/'src/styles.json').read_text(encoding='utf-8'))
    if p.get('style','tech') not in styles:errors.append('未知风格：'+str(p.get('style')))
    if not (math.isfinite(duration) and duration>0 and fps in [24,25,30,50,60]):errors.append('时长或帧率不合法')
    if not scenes:errors.append('分镜为空：必须根据这次文案设计，不能直接渲染模板')
    kinds={'hook','avatar','definition','steps','uses','compare','limits','check','core','outro'}
    from layout_policy import validate_plan
    errors.extend(validate_plan(p))
    catalog=json.loads((root/'src/component-catalog.json').read_text(encoding='utf-8'))
    kinds.update(catalog)
    if scenes:
        for shot in scenes:
            if shot['start']<5 and shot['layout']!='hero':
                if shot['kind'] in {'hook','outro'}:errors.append('开场非全屏布局需要主图组件，不能只有标题')
                if shot.get('items') and min(item.get('at',0) for item in shot['items'])>0:errors.append('开场主图首项需在0秒可见')
    ids=set();last=0
    for s in scenes:
        if s['id'] in ids:errors.append('分镜 id 重复：'+s['id'])
        ids.add(s['id'])
        if s['kind'] not in kinds or s['layout'] not in ['hero','split','split-left','focus','focus-left','wide','custom']:errors.append('不支持的组件：'+s['id'])
        if abs(s['start']-last)>1/fps/2:errors.append('分镜有间隙或重叠：'+s['id'])
        if s['end']<=s['start']:errors.append('分镜时长不为正：'+s['id'])
        last=s['end']
        if s['kind'] in ['compare','limits'] and len(s.get('items',[]))!=2:errors.append('双栏组件需要恰好2项：'+s['id'])
        if s['kind']=='steps' and not 1<=len(s.get('items',[]))<=3:errors.append('该组件最多适合3项，请拆分镜头：'+s['id'])
        if s['kind']=='uses' and not 1<=len(s.get('items',[]))<=5:errors.append('应用场景最多5项，请拆分镜头')
        if s['kind'] in catalog and (len(s['title'])>22 or '\n' in s['title']):errors.append('图形组件标题过长，请缩短或拆镜头')
        if s['kind'] in catalog and not 1<=len(s.get('items',[]))<=catalog[s['kind']]['maxItems']:errors.append('扩展组件项目数量越界：'+s['id'])
        if s['kind']=='slider' and (not s.get('items') or not isinstance(s['items'][0].get('value'),(int,float)) or not 0<=s['items'][0]['value']<=100):errors.append('区间定位首项需提供0到100的数值')
        if s['kind']=='quote' and s.get('items') and len(s['items'][0]['title'])>48:errors.append('引用过长，请拆分镜头')
        numeric={'bar-chart','line-chart','donut','number','progress','gauge','battery','balance','ranking'}
        for item in s.get('items',[]):
            if s['kind'] in numeric and 'value' not in item:errors.append('数据组件需要明确数值，不能编造：'+s['id'])
            if 'value' in item and isinstance(item['value'],(int,float)):
                if s['kind'] in {'bar-chart','line-chart','donut','progress','gauge','battery'} and item['value']<0:errors.append('此组件不支持负数')
                if s['kind'] in {'progress','gauge','battery'} and item['value']>100:errors.append('百分比必须在0到100之间')
            if 'value' in item and (not isinstance(item['value'],(int,float)) or not math.isfinite(item['value'])):errors.append('数值必须为有限数字')
            at=item.get('at',0)
            if not 0<=at<s['end']-s['start']:errors.append('元素入场时间超出镜头：'+s['id'])
            if len(item.get('title',''))>9:warnings.append('卡片标题较长，请看帧检查：'+s['id'])
        if s['layout']=='hero' and any(len(line)>9 for line in s['title'].split('\n')):warnings.append('人物全屏标题可能过长：'+s['id'])
    if abs(last-duration)>1/fps/2:errors.append('分镜没有覆盖完整配音')
    if not captions:errors.append('字幕为空')
    previous=0
    for c in captions:
        if not c['text'].strip() or not 0<=c['startMs']<c['endMs']<=duration*1000+1:errors.append('字幕为空或时间越界')
        if c['startMs']<previous:errors.append('字幕重叠或未排序')
        previous=c['endMs']
        if len(c['text'])>24:warnings.append('字幕较长，请人工检查：'+c['text'])
    for key in ['video','audio']:
        rel=Path(p[key]);path=(root/'public'/rel).resolve()
        if rel.is_absolute() or not path.is_relative_to(root/'public'):errors.append('素材路径必须在 public 内');continue
        if not path.is_file():errors.append('缺少素材：'+p[key]);continue
        meta=probe(path)
        if abs(meta['duration']-duration)>.15:errors.append(f'{key} 与时间线相差超过0.15秒，需核验同步')
        if not any(s['codec_type']==('video' if key=='video' else 'audio') for s in meta['streams']):errors.append(key+' 缺少所需轨道')
    start=p.get('sampleStart',15.2);length=p.get('sampleDuration',17)
    if not (start>=0 and length>0 and start+length<=duration+.001):errors.append('样片范围越界')
    report={'passed':not errors,'errors':errors,'warnings':sorted(set(warnings)),'duration':duration,'scenes':len(scenes),'captions':len(captions),'style':p.get('style','tech'),'layouts':sorted({s['layout'] for s in scenes}),'note':'结构检查不能代替视觉和试听检查'}
    (root/'validation.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    def stamp(ms):
        ms=round(ms);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
    (root/'captions.srt').write_text('\n\n'.join(f"{i+1}\n{stamp(c['startMs'])} --> {stamp(c['endMs'])}\n{c['text']}" for i,c in enumerate(captions))+'\n',encoding='utf-8')
    print(json.dumps(report,ensure_ascii=False,indent=2));return not errors
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('project');a=p.parse_args();sys.exit(0 if validate(a.project) else 1)
