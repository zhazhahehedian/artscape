# 画境 · ARTSCAPE

[在线漫游](https://zhazhahehedian.github.io/artscape/) · [图像来源与版本](ARTWORKS.md)

先看一幅画，再走进画里。沿着圣雷米的小路走向教堂，贴着水面穿过吉维尼的绿桥，或沿汴河穿过虹桥。两幅奶蛙特别篇可以展开全画，近看风浪与飞雪里的笔触。

| 画作 | 观赏方式 |
| --- | --- |
| [星月夜](https://zhazhahehedian.github.io/artscape/#starry) | 穿过柏树与萤火，沿村路靠近亮着灯的尖塔 |
| [麦田与柏树](https://zhazhahehedian.github.io/artscape/#wheat) | 沿着金色田埂前行，轻点麦穗惊起飞鸟 |
| [睡莲池](https://zhazhahehedian.github.io/artscape/#pond) | 从睡莲之间漂入绿桥下，轻点水面泛起涟漪 |
| [千里江山图](https://zhazhahehedian.github.io/artscape/#jade) | 循水路绕过朱亭，仰望青绿群峰 |
| [日出·印象](https://zhazhahehedian.github.io/artscape/#dawn) | 与渔船擦肩，迎着晨光驶向勒阿弗尔港 |
| [清明上河图](https://zhazhahehedian.github.io/artscape/#qingming) | 从汴河水面穿过虹桥，回望两岸茶楼、市集和漕船 |
| [加利利海上的奶蛙](https://zhazhahehedian.github.io/artscape/#galilee) | 平面欣赏，云缝里的一束光照亮了船帆和七只奶蛙 |
| [奶蛙·风雪山神庙](https://zhazhahehedian.github.io/artscape/#snow) | 竖幅水彩，奶蛙披着白袍在风雪里回首 |

前六幅取自公版画作扫描图。《千里江山图》和《清明上河图》选取绢本长卷局部，四件欧洲作品为布面油画。漫游中的场景与人物均由程序重建，画外区域和建筑比例有艺术加工。

《清明上河图》的自动航程约 52 秒，从水面视角过渡到俯瞰长卷。两幅奶蛙特别篇均由 AI 绘制。横幅油画取材于[掂cc的短片](https://www.douyin.com/video/7657430826858324553)，竖幅水彩参考了正子公也在[《绘卷水浒传》网络版第十回](https://plaza.rakuten.co.jp/suiko108/diary/200801240000/)中所绘的白衣林冲。

## 操作

两幅奶蛙作品点击「欣赏全画」即可查看完整构图。双击、双指捏合或滚轮缩放，放大后可拖动。按 0 复位，按 Esc 返回。底部工具栏静置后会隐藏，轻触或移动指针即可唤回。「保存」下载无界面的 WebP 图片。

其余六幅点击「走进画中」会启动自动漫游。手机可拖动左侧摇杆移动，单指拖动转向，双指缩放。打开系统的减少动态效果设置后，进入场景时需要手动启动漫游。声音默认关闭，可点右上角的波形按钮开启。

| 操作 | 桌面快捷键 |
| --- | --- |
| 切换画作，查看画作信息 | ← / → 或滚轮，I |
| 入画，返回画廊 | Enter，Esc |
| 移动，加速 | W A S D，Shift |
| 转动视角，调整视野 | 按住拖动或方向键，滚轮 |
| 暂停或继续自动漫游，回到起点 | R，0 |
| 切换厚涂、点彩、柔彩 | V |
| 将当前视角重绘为横屏或竖屏 4K 壁纸 | E |
| 声音，全屏，隐藏工具栏，帮助 | M，F，H，? |

## 本地运行

使用 Node.js 24 和 npm，在项目根目录运行以下命令。

```sh
npm ci
npm run dev
```

生产构建使用 `npm run build`，然后用 `npm run preview` 预览 `dist/`。推送到 `main` 后，GitHub Actions 会构建并发布到 GitHub Pages。资源使用相对路径，可以部署到静态子目录。

## 渲染与声音

- 画廊与 3D 引擎分开加载。画廊可独立运行，立体漫游需要 WebGL 2，建议开启硬件加速。
- `src/landscapes.js` 与 `src/architecture.js` 负责各场景的地形、建筑与植被。树冠和麦穗由成批绘制的笔触组成，实体几何构成建筑和树木的骨架。
- `src/painter.js` 和 `src/shaders.js` 处理笔触实例、原画天空投影、距离雾、平面反射与屏幕空间油画效果。水面的倒影来自另一台镜像相机。
- `src/world.js` 管理漫游路径、键鼠和多点触控。交互时根据帧率调整渲染分辨率，导出时按目标画幅重新渲染，不含界面。
- `src/qingming.js` 与 `src/river.js` 构建虹桥、两岸建筑、船只、行人和垂柳。水面倒影和轮廓墨线由着色器绘制。
- `src/inspection.js` 负责平面作品和名画原图的全画浏览、缩放与保存，无需 WebGL。
- `src/audio.js` 用 Web Audio 合成八组配乐和环境声，无需音频下载。标题使用 Noto Serif SC 的字形子集，许可见 [SIL OFL](public/fonts/OFL.txt)。
