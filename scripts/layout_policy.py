"""Validate explicit layout plans and concrete custom geometry."""
import math
PRESETS={'hero','split','split-left','focus','focus-left','wide','mixed','custom'}
def check_geometry(g):
    for key in ['presenter','content']:
        box=g[key]
        for f in ['left','top','width','height']:
            if not isinstance(box[f],(float,int)) or not math.isfinite(box[f]):raise ValueError('布局坐标必须为有限数字')
        if min(box['left'],box['top'])<0 or min(box['width'],box['height'])<=0 or box['left']+box['width']>1920 or box['top']+box['height']>910:raise ValueError('人物或内容超出安全区')
    a,b=g['presenter'],g['content']
    if a['left']<b['left']+b['width'] and b['left']<a['left']+a['width'] and a['top']<b['top']+b['height'] and b['top']<a['top']+a['height']:raise ValueError('人物窗与讲解区域重叠')
    radius=a['radius']
    if not isinstance(radius,(int,float)) or not math.isfinite(radius) or not 0<=radius<=min(a['width'],a['height'])/2:raise ValueError('圆角不合法')
    if b['width']<1100 or b['height']<650:raise ValueError('自定义内容区过小，需要先调整组件排版后再使用')
def validate_plan(p):
    errors=[];plan=p.get('layoutPlan')
    if not plan:return ['缺少本次用户选择的 layoutPlan']
    preset=plan.get('preset');switch=plan.get('switching')
    if preset not in PRESETS or switch not in ['fixed','adaptive']:return ['布局方案或切换方式无效']
    if preset=='mixed' and switch=='fixed':errors.append('混合布局不能全程固定')
    if preset=='mixed' and len({s['layout'] for s in p['scenes']})<2:errors.append('混合切换至少需要两种实际布局')
    for s in p['scenes']:
        layout=s['layout']
        if layout=='custom':
            try:check_geometry(s.get('geometry'))
            except (ValueError,TypeError,KeyError) as e:errors.append('自定义布局无效：'+str(e))
        if switch=='fixed' and layout!=preset:errors.append('分镜违反全程固定布局')
        if preset=='custom' and layout=='custom' and s.get('geometry')!=plan.get('geometry'):errors.append('分镜未采用用户确认的自定义坐标')
    if preset!='mixed' and switch=='adaptive':
        total=sum(s['end']-s['start'] for s in p['scenes']);dominant=sum(s['end']-s['start'] for s in p['scenes'] if s['layout']==preset)
        if total and dominant/total<.5:errors.append('所选主要布局需至少占全片一半时长')
    return errors
