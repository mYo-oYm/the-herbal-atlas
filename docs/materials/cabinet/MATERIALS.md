# 药柜木纹材质

- 工具：内置 imagegen；模式：generate（新生成），非药材照片编辑。
- 保存路径：`/materials/cabinet/aged-rosewood-albedo.png`
- 用途：三维抽屉与木框的基础颜色、凹凸参考。铁环、纸签、光影与几何由 Three.js 分别构建；不是柜子背景照片。所有药材模型与照片使用真实来源，未由此生成。

## 最终提示词

Use case: photorealistic-natural. Asset type: seamless physically based 3D texture base-color atlas, 2048x2048 square. Generate a close-up orthographic scan of a single flat piece of very old fine-grained Chinese apothecary cabinet timber: aged dark umber rosewood with muted cool brown and charcoal patina, thin predominantly horizontal grain, delicate worn pale-gray fibers, minute pores, subtle fine scratches and a few old narrow grain checks. This is a tileable wood albedo texture for many real 3D drawer fronts, NOT an image of a cabinet. Entire image filled with wood, even neutral diffuse illumination, no directional shadows or specular highlights baked in, no perspective, no borders, no paper, no labels, no text, no handles, no hardware, no objects, no watermark. Real material scan quality, refined restrained antique timber, legible tactile fine detail without heavy distressed grunge or orange saturation.

## 毛玻璃微表面

`pebbled-glass.svg` 为程序化SVG材质：多频噪声高度场与漫反射、镜面光照生成微小颗粒浮雕。真实3D展示区另以SVG位移滤镜折射后方场景，辅以4px散射；原参考图未复制或修改，模型本身不受纹理滤镜影响。
