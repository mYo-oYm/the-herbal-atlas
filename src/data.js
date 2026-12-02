export const modules = [
  { id:'home', en:'Opening', title:'本草云境 · 轨道入口', short:'首页 · 云境', question:'我们如何从一味药材，进入它背后的知识世界？', description:'从椭圆轨道中的点云药材开始。拖动轨道、选中聚焦，再进入标本档案；保留药柜作为另一种入口。', journey:'拖动轨道 → 选择药材 → 点云聚焦 → 全屏散开转场 → 进入标本档案', features:'真实贴图模型与点云随机抽取；持续运动；实体／点云切换；倾斜轨道；顺向克制拖尾与原位吸引；全屏散开转场；可访问药材按钮；药柜备用入口。', evidence:'首页只展示已核验的真实源模型表面采样点云，不以示意几何替代。原始模型、出处与移除标尺的记录保留。', stack:'Three.js / Points / ShaderMaterial / 网格表面采样', next:'逐味核验并导入真实模型；独立标尺逐项确认后清理，不能分离时保留审核状态。', priority:'第一阶段' },
  { id:'explore', en:'Explore', title:'数字本草标本馆', short:'观察 · 标本馆', question:'同一味药材，在原植物、干燥与切片之间如何变化？', description:'在七面围合的木质药阁中浏览249个具名抽屉。视点固定，通过双指横滑或箭头缓慢浏览，纵向仅轻微移动并带阻尼；顶部保留顶部通栏目录和英文浮签开关。单击抽屉即展开米白纸纹档案窗，观察真实模型与来源照片。', journey:'左右转向浏览 → 点选抽屉 → 即时展开纸纹档案窗 → 切换形态与来源 → 旋转缩放真实模型', features:'七面围合药阁；249个中文纸签抽屉；固定视点与双指阻尼转向、轻微纵向移动；顶部通栏目录；可开关英文磨砂浮签；明亮低饱和旧木、檐口格栅、瓷器、柜体两端低矮蕨类与苔地、粗壮茂密的分层竹林；57件真实源3D；纸纹档案窗；键盘与手机操作。', evidence:'基本信息来自香港卫生署公开著录；性味归经和饮片参考另标理大来源。53件原药材、4件饮片类别3D，不混充原植物或另一形态；传统功效为文献记录。', stack:'Three.js / PerspectiveCamera / InstancedMesh / PBR木纹与铁环 / GLTFLoader / CSS backdrop-filter', next:'补充缺失形态的可授权实拍资料，并在独立标本层级校核物种、加工状态与引用版本。', priority:'第一阶段' },
  { id:'reorganize', en:'Reorganize', title:'可重排的药材知识星图', short:'重排 · 知识星图', question:'当分类标准改变，同一味药材会与谁成为邻居？', description:'从黑底药材星群进入部位、科属、传统用词、色彩与轮廓／纹理的五种分析视图。249 条档案、249 件透明素材，保留选中并比较真实视觉近邻；下方继续探索来源地图。', journey:'点击药柜观象仪 → 观察星群 → 探索更多 → 切换分类 → 返回档案比较', features:'观象仪入口；自动缓慢旋转的黑底向量星群；五种标本画排列；科／属层级与249条目筛选；真实图像测量和余弦近邻；249件透明素材；等尺度三维向量轴与类别中心差；本地20类 Teachable Machine训练、追加样本、图谱同步和模型保存；来源地图。', evidence:'同科不等于同功效。机器视觉距离仅表示特定模型与数据集下的相似性，不能推导药理或使用安全。', stack:'SQLite / SVG 标本画 / TensorFlow.js / Teachable Machine / PCA / 余弦近邻 / Three.js DEM 地图', next:'继续核对传统功效归类与图像分割；通过有实物批次标识的数据评估训练模型的跨场景泛化。', priority:'第一阶段' },
  { id:'recognize', en:'Recognize', title:'药材视觉辨识实验', short:'辨识 · 视觉实验', question:'机器看见了哪些形状，又遗漏了哪些知识？', description:'上传图像，分别呈现模型类别、视觉近邻与传统分类关系，并解释模型的训练范围与不确定性。', journey:'了解限制 → 选择图像 → 查看模型状态 → 比较类别与近邻 → 回看档案', features:'真实20类果实模型；本地图像预测 Top-3；训练范围和逐类手机测试记录；模型分数不等于鉴定可信度；类外拒识未验证。', evidence:'仅作视觉分类研究。不能用于真实药材鉴定、用药或安全判断。没有模型时不生成预测或概率。', stack:'TensorFlow.js / Teachable Machine；模型版本与评估记录', next:'核对数据使用条件；按实物或采集来源分割训练测试集，减少近重复图像泄漏。', priority:'第二阶段' },
  { id:'interpret', en:'Interpret', title:'可追溯的本草文献对话', short:'问读 · 文献档案', question:'关于一味草木，不同年代的文献会给出怎样的回答？', description:'从整理后的档案与历史文献中检索，以原文片段、版本与页码支撑回答；并置分歧，保留资料不足。', journey:'提出问题 → 检索资料 → 展开证据 → 比较记载 → 保存研究线索', features:'逐条引用；回答与原文并置；历史名称映射；时间与版本筛选；无证据时明确拒答。', evidence:'本地原型仅检索已整理的项目资料卡，不调用大模型，不生成古籍引文。历史功效记录不构成用药建议。', stack:'SQL / 全文或向量检索 / 后续接入 RAG 服务', next:'整理有权使用的文献文本，建立出处与页码，再评估回答的引用覆盖率。', priority:'第二阶段' },
  {id:'map',en:'Origins',title:'本草舆图',short:'来源地图',question:'草木从何处来？',description:'以独立的中国来源地图浏览馆藏药材，比较地形与馆藏数量，组合地区、部位、科属及传统分类筛选。',journey:'选择地形或数量视图 → 筛选来源 → 点选药材 → 打开档案',features:'独立地图；地形与数量地貌；行政区范围；组合筛选；药材标签和真实模型；来源定位精度。',evidence:'地点代表馆藏所著录的行政区来源，不宣称是野生分布或精确采集坐标。',stack:'Three.js / DEM / GeoJSON / 馆藏来源索引',next:'继续核对来源记载与行政区精度。',priority:'第一阶段'},
];

export const herbs = [
  {id:'BC-001',name:'栀子',latin:'Gardenia jasminoides',family:'茜草科',part:'果实',category:'清热类',color:'#bd783d',shape:'fruit',note:'以果实外形、表面纵棱和切面为观察线索。'},
  {id:'BC-002',name:'陈皮',latin:'Citrus reticulata',family:'芸香科',part:'果皮',category:'理气类',color:'#b86534',shape:'peel',note:'对照外表皮纹理与内侧组织；来源品种仍需逐条核对。'},
  {id:'BC-003',name:'甘草',latin:'Glycyrrhiza spp.',family:'豆科',part:'根及根茎',category:'补益类',color:'#b7985b',shape:'root',note:'条目需区分多个来源物种，不能将药材名等同于单一物种。'},
  {id:'BC-004',name:'金银花',latin:'Lonicera japonica',family:'忍冬科',part:'花蕾',category:'清热类',color:'#b8a86a',shape:'flower',note:'花蕾与开放花可并置观察；模型仅为形态示意。'},
  {id:'BC-005',name:'菊花',latin:'Chrysanthemum morifolium',family:'菊科',part:'头状花序',category:'解表类',color:'#d3b15d',shape:'flower',note:'保留产地与加工方式字段，避免将不同外观直接归为不同药材。'},
  {id:'BC-006',name:'当归',latin:'Angelica sinensis',family:'伞形科',part:'根',category:'补益类',color:'#a98c64',shape:'root',note:'对照完整根部与切片，标明模型比例尚未标定。'},
  {id:'BC-007',name:'山楂',latin:'Crataegus spp.',family:'蔷薇科',part:'果实',category:'消食类',color:'#a85b48',shape:'fruit',note:'示例用于展示果实与切片视图；来源物种需要逐一著录。'},
  {id:'BC-008',name:'白芍',latin:'Paeonia lactiflora',family:'芍药科',part:'根',category:'补益类',color:'#d2bf99',shape:'root',note:'保留炮制与加工字段，使档案可以记录形态变化。'},
];

export const references = [
  {id:'ref-dhcm',title:'Digital Herbarium for Chinese Medicines',kind:'数据与标本',module:'explore',url:'https://www.digitalpolicy.gov.hk/en/our_work/success_stories/digital_herbarium_for_chinese_medicines_website/',note:'官方介绍列出 220 种常用中药材及来源植物，部分条目提供 3D、显微等资料。参考标本、来源植物与科学资料的组织方式。',status:'已核验介绍页',rights:'图像与模型未导入；逐项核对下载条件和复用许可。'},
  {id:'ref-hkbu',title:'HKBU · Chinese Medicine Digital Projects',kind:'数据与标本',module:'explore',url:'https://scm.hkbu.edu.hk/en/knowledge-transfer/Chinese-Medicine-Digital-Project.html',note:'入口分别链接药用植物、药材图像、植物化学图像与标本数据库。参考数据库之间的关联结构。',status:'已核验入口页',rights:'机构资料版权另行核对；当前仅收录链接。'},
  {id:'ref-polyu',title:'PolyU · Chinese Herbal Medicine Database',kind:'数据与标本',module:'explore',url:'https://herbaltcm.sn.polyu.edu.hk/en/',note:'数据库介绍说明包含四百多种常用药材，以饮片图像为主，也含未切制药材。适合参考形态对照与描述字段。',status:'已核验介绍页',rights:'页面声明保留版权；不直接复用图片。'},
  {id:'ref-nb',title:'NB-TCM-CHM',kind:'机器学习',module:'recognize',url:'https://data.mendeley.com/datasets/2kjmzjyrmd/3',note:'20类中药果实／种子；已校验下载3,784张来源图像，去重网络样本3,360张用于训练与内部验证，400张手机图像保留测试。本项目手机测试205/400。',status:'已核验数据、模型与测试',rights:'作者数据页标注 CC BY 4.0；保留作者署名、许可链接与第三方内容权利说明。'},
  {id:'ref-herb',title:'Herb163CMR',kind:'机器学习',module:'recognize',url:'https://huggingface.co/datasets/SimonWJ/Herb163CMR',note:'中药图像与文本检索候选数据集。页面可浏览，文件访问需登录并接受访问条件；尚未获取数据。',status:'需申请访问',rights:'使用前检查数据访问条款与各类素材的权利。'},
  {id:'ref-frontiers',title:'AI-powered recognition of Chinese medicinal herbs',kind:'机器学习',module:'reorganize',url:'https://www.frontiersin.org/journals/plant-science/articles/10.3389/fpls.2025.1672394/full',note:'Zou & Liao（2025），语义结构建模与梯度优化研究。作为模型与结构信息的研究参考，不将论文结果当作本项目性能。',status:'已核验论文页',rights:'论文标注 CC BY；若引用图表仍需署名并核对图注。'},
  {id:'ref-art',title:'PHARMAKON · Sabrina Ratté（2025）',kind:'视觉与艺术',module:'recognize',url:'',note:'用户提供的艺术参考。关注植物、合成形态与数字生命的关系；原始作品页尚待补充。',status:'待补充原始来源',rights:'未导入用户所贴代理图像；需原作品链接与图像授权。'},
  {id:'ref-skill',title:'Anthropic · frontend-design skill',kind:'设计与开发',module:'home',url:'https://github.com/anthropics/skills/tree/main/skills/frontend-design',note:'采用其明确视觉方向、真实交互、可访问性与响应式检查的方法。当前视觉采用纸色、墨绿与编辑式排版。',status:'已核验上游',rights:'代码与方法遵循其仓库许可。'},
  {id:'ref-three',title:'Three.js · 交互与场景文档',kind:'设计与开发',module:'home',url:'https://threejs.org/docs/',note:'药柜与标本视图采用 Three.js；使用程序化几何，后续替换为带采集记录的 GLB。',status:'已核验官方文档',rights:'Three.js 为 MIT 许可；标本资源单独著录。'},
];

export const notes = [
 {id:'source-dhcm',title:'标本档案应该记录什么？',keywords:'标本 来源 植物 3D 物种 档案',text:'香港官方标本馆的介绍将药材与来源植物关联，并说明部分药材附有三维、显微或其他科学资料。由此，本项目将 herb（药材条目）与 specimen（具体标本）、asset（图像或模型）分开建档。后半部分是本项目的设计选择。',ref:'ref-dhcm'},
 {id:'source-parts',title:'为什么保留原药材与饮片的对照？',keywords:'部位 切片 饮片 形态 加工 根 植物',text:'PolyU 的介绍区分干燥但未切制的药材与经过加工、切制的饮片。因此，观察界面分别设置原植物、干燥形态与切片。不同药用部位的历史解释仍需要具名、具页码的文献，当前资料不足以回答。',ref:'ref-polyu'},
 {id:'source-classes',title:'视觉类别能说明什么？',keywords:'模型 视觉 分类 辨识 训练 相似 机器 数据',text:'NB-TCM-CHM 论文摘要描述了网络收集图像与手机拍摄图像两个部分。它可启发跨拍摄条件的测试设计，但数据集中的类别不等于植物学、传统分类或药理关系。本项目将官网训练的20类分类模型与星图特征基线分别保存，独立手机测试成绩随各自的模型版本标注。图像识别面板展示当前模型的实测结果，不能推广为馆藏全部249种药材的鉴定能力。',ref:'ref-nb'},
 {id:'source-trad',title:'传统分类与临床证据的边界',keywords:'传统 功效 临床 文献 归经 性味 安全 为什么 相同 不同 历史',text:'项目编辑原则：传统性味归经与功效需要作为文献陈述著录，保留书名、版本、年代、页码和原文；不同来源允许并存。当前尚未整理可引用的古籍正文，不能据此回答具体功效或历史争议。',ref:null},
];

export function defaults(){return {version:1,title:'本草之间',titleEn:'The Herbal Atlas',subtitleEn:'An interactive archive of Chinese medicinal materials.',homeLayout:'orbit',subtitle:'中医药材的交互数字档案。',theme:'paper',accent:'#365847',modules:structuredClone(modules),references:structuredClone(references),designNote:'已确认主方向：当代本草馆。采用米白纸色、墨绿、宋体标题，保持清晰的档案感；保留药柜的触感与档案的秩序。另两种方向供后续比较。',decisions:[],updatedAt:null};}

export function validateProject(p){
 if(!p || p.version!==1 || typeof p.title!=='string' || p.title.length>80 || typeof p.subtitle!=='string' || p.subtitle.length>500) throw Error('项目格式不正确，或标题、简介过长。');
 if(!['paper','wood','lab'].includes(p.theme) || !/^#[0-9a-fA-F]{6}$/.test(p.accent)) throw Error('视觉配置无效。');
 if(!Array.isArray(p.modules)||![5,6].includes(p.modules.length)||!modules.filter(m=>m.id!=='map').every(m=>p.modules.some(v=>v.id===m.id))) throw Error('项目模块不完整。');
 if(!p.modules.some(m=>m.id==='map'))p.modules.push(structuredClone(modules.find(m=>m.id==='map')));
 const fields=['en','title','short','question','description','journey','features','evidence','stack','next','priority'];
 if(['titleEn','subtitleEn'].some(k=>p[k]!==undefined&&(typeof p[k]!=='string'||p[k].length>5000))||p.homeLayout!==undefined&&!['orbit','cabinet'].includes(p.homeLayout))throw Error('双语或首页版式配置无效。');
 if(p.modules.some(m=>m.enContent!==undefined&&(!m.enContent||typeof m.enContent!=='object'||Array.isArray(m.enContent)||Object.entries(m.enContent).some(([k,v])=>!fields.includes(k)||typeof v!=='string'||v.length>5000))))throw Error('英文模块内容格式无效。');
 if(p.modules.some(m=>fields.some(k=>typeof m[k]!=='string'||m[k].length>5000)) || p.modules.length!==6 || new Set(p.modules.map(m=>m.id)).size!==6) throw Error('模块内容格式不正确。');
 if(!Array.isArray(p.references)||p.references.length>200||p.references.some(r=>['id','title','kind','module','url','note','status','rights'].some(k=>typeof r[k]!=='string'||r[k].length>10000)||!modules.some(m=>m.id===r.module)||(!/^https?:\/\//i.test(r.url)&&r.url!==''))) throw Error('参考资料格式不正确，链接须使用 http 或 https。');
 if(new Set(p.references.map(r=>r.id)).size!==p.references.length||typeof p.designNote!=='string'||!Array.isArray(p.decisions)||p.decisions.length>300||p.decisions.some(d=>typeof d.text!=='string'||d.text.length>5000||typeof d.at!=='string')) throw Error('笔记或资料标识格式不正确。');
 if(p.references.some(r=>r.image && (typeof r.image!=='string'||!/^data:image\/(png|jpeg|webp|gif);base64,/.test(r.image)||r.image.length>1500000))) throw Error('参考图片格式不受支持或过大。');
 return p;
}
