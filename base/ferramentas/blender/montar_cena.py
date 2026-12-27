# MONTAR CENA NO BLENDER a partir do .glb do exportar.mjs: esqueleto (bones) com IK automático, animação original, câmeras ligadas
# aos marcadores dos cortes, som e controles do rosto (empty "Rosto" com propriedades animáveis).
# Uso fora do Blender (bpy do pip):  python3 base/ferramentas/blender/montar_cena.py shorts/sono/blender/sono.glb shorts/sono/som/mix_previa.wav shorts/sono/blender/sono.blend
# Uso dentro do Blender: Scripting > Abrir (Open) > este arquivo > troque GLB/SOM/SAIDA abaixo > Executar (Run Script).
import bpy, sys, json, struct, os, math
from mathutils import Matrix

GLB, SOM, SAIDA = '', '', ''  # dentro do Blender: preencha com os caminhos completos
a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
if len(a) >= 3 and a[0].endswith('.glb'): GLB, SOM, SAIDA = [os.path.abspath(x) for x in a[:3]]

C_BONE = Matrix.Rotation(math.radians(90), 4, 'X')  # eixo Y do osso = eixo Y do three (= Z local do empty importado)

def extras(glb):
    with open(glb, 'rb') as f: d = f.read()
    n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); return j['scenes'][0].get('extras', {})

def montar():
    E = extras(GLB); fps, N = E['fps'], E['quadros']
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.fps = fps; sc.frame_start = 0; sc.frame_end = N - 1
    sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
    bpy.ops.import_scene.gltf(filepath=GLB)
    # o importador coloca a ação no tempo t*fps; confere o primeiro quadro
    sc.frame_set(0)
    juntas = [x for x in E['articulacoes'] if not x['objeto']]
    obj = {x['nome']: bpy.data.objects.get(x['nome']) for x in juntas}
    falta = [k for k, o in obj.items() if o is None]
    if falta: raise SystemExit('faltam no glb: %s' % falta)
    filhos = {x['nome']: [y['nome'] for y in juntas if y['pai'] == x['nome']] for x in juntas}
    # esqueleto
    arm_d = bpy.data.armatures.new('Rig_Tito'); arm = bpy.data.objects.new('Rig_Tito', arm_d); sc.collection.objects.link(arm)
    arm_d.display_type = 'STICK'; arm.show_in_front = True
    bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
    comp = {}
    for x in juntas:
        n = x['nome']; M = obj[n].matrix_world @ C_BONE
        L = .08
        if filhos[n]:
            fl = [obj[f].matrix_world.translation for f in filhos[n] if not f.startswith('Dedo_') or n.startswith('Dedo_')]
            if fl: L = max(.02, min((p - M.translation).length for p in fl))
        if n.startswith('Dedo_'): L = .012
        if n == 'Cabeca': L = .2
        eb = arm_d.edit_bones.new(n); eb.head = (0, 0, 0); eb.tail = (0, L, 0); eb.matrix = M.normalized(); comp[n] = eb.length
    for x in juntas:
        if x['pai']: arm_d.edit_bones[x['nome']].parent = arm_d.edit_bones[x['pai']]
    bpy.ops.object.mode_set(mode='OBJECT')
    # assar: cada osso copia o empty (com a correção de eixo) em todos os quadros
    aux = {}
    for x in juntas:
        n = x['nome']; e = bpy.data.objects.new('aux_' + n, None); sc.collection.objects.link(e)
        e.parent = obj[n]; e.matrix_parent_inverse = Matrix(); e.matrix_basis = C_BONE; aux[n] = e
        c = arm.pose.bones[n].constraints.new('COPY_TRANSFORMS'); c.target = e
    bpy.context.view_layer.objects.active = arm; arm.select_set(True); bpy.ops.object.mode_set(mode='POSE')
    bpy.ops.pose.select_all(action='SELECT')
    bpy.ops.nla.bake(frame_start=0, frame_end=N - 1, only_selected=True, visual_keying=True, clear_constraints=True, bake_types={'POSE'})
    bpy.ops.object.mode_set(mode='OBJECT')
    if arm.animation_data and arm.animation_data.action: arm.animation_data.action.name = 'Tito_Animacao'
    # peças: do empty para o osso (mantém a animação própria de olhos, pálpebras, boca aberta)
    for x in juntas:
        n = x['nome']
        for ch in list(obj[n].children):
            if ch.name in obj or ch.name.startswith('aux_'): continue
            ch.parent = arm; ch.parent_type = 'BONE'; ch.parent_bone = n
            ch.matrix_parent_inverse = (C_BONE @ Matrix.Translation((0, comp[n], 0))).inverted()
    for e in list(aux.values()) + list(obj.values()): bpy.data.objects.remove(e, do_unlink=True)
    arm.pose.use_auto_ik = True  # G na mão puxa o braço inteiro (IK automático)
    # rosto
    cab = arm.pose.bones['Cabeca']; ro = bpy.data.objects.new('Rosto', None); sc.collection.objects.link(ro)
    ro.parent = arm; ro.parent_type = 'BONE'; ro.parent_bone = 'Cabeca'; ro.empty_display_type = 'CIRCLE'; ro.empty_display_size = .05
    ro.matrix_parent_inverse = Matrix(); ro.location = (0, -comp['Cabeca'] + .05, .25)
    for k, v in E['rosto'].items():
        ro[k] = float(v[0]); ro.id_properties_ui(k).update(min=-3.0, max=3.0, soft_min=-1.5, soft_max=1.5)
        for f in range(len(v)):  # chave só onde o valor muda (começo e fim de cada trecho)
            if f == 0 or f == len(v) - 1 or v[f] != v[f - 1] or v[f + 1] != v[f]: ro[k] = float(v[f]); ro.keyframe_insert(data_path='["%s"]' % k, frame=f)
    # câmeras e marcadores dos cortes
    ult = None
    for t, plano in E['cortes']:
        cam = bpy.data.objects.get('Camera_' + plano)
        if cam and cam.type == 'CAMERA' and plano != ult:
            m = sc.timeline_markers.new(plano, frame=round(t * fps)); m.camera = cam; ult = plano
    sc.camera = bpy.data.objects.get('Camera_' + E['cortes'][0][1])
    # som
    if SOM and os.path.exists(SOM):
        sc.sequence_editor_create(); seqs = sc.sequence_editor.strips if hasattr(sc.sequence_editor, 'strips') else sc.sequence_editor.sequences
        s = seqs.new_sound('voz_e_mix', SOM, 1, 0); bpy.ops.file.pack_all()
        sc.sync_mode = 'AUDIO_SYNC'
    sc.frame_set(0)
    if SAIDA: bpy.ops.wm.save_as_mainfile(filepath=SAIDA, compress=True)
    print('montado', SAIDA, 'ossos', len(juntas))

montar()
