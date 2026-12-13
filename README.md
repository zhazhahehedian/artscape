# 画境 · ARTSCAPE

[在线漫游](https://zhazhahehedian.github.io/artscape/) · [图像来源与版本](ARTWORKS.md)

先看一幅画，再走进画里。沿着圣雷米的小路走向教堂，或贴着水面，从吉维尼的绿桥下穿过。

| 画作 | 漫游路线 |
| --- | --- |
| [星月夜](https://zhazhahehedian.github.io/artscape/#starry) | 穿过柏树与萤火，沿村路靠近亮着灯的尖塔 |
| [麦田与柏树](https://zhazhahehedian.github.io/artscape/#wheat) | 沿着金色田埂前行，轻点麦穗惊起飞鸟 |
| [睡莲池](https://zhazhahehedian.github.io/artscape/#pond) | 从睡莲之间漂入绿桥下，轻点水面泛起涟漪 |
| [千里江山图](https://zhazhahehedian.github.io/artscape/#jade) | 循水路绕过朱亭，仰望青绿群峰 |
| [日出·印象](https://zhazhahehedian.github.io/artscape/#dawn) | 与渔船擦肩，迎着晨光驶向勒阿弗尔港 |

画廊使用公版画作扫描图。漫游风景由程序根据画作意象重建，画外区域和建筑比例有艺术加工。《千里江山图》取长卷局部，为绢本设色。其余四幅为布面油画。

## 操作

点击「走进画中」会启动自动漫游。手机可拖动左侧摇杆移动，单指拖动转向，双指缩放。打开系统的减少动态效果设置后，进入场景时需要手动启动漫游。声音默认关闭，可点右上角的波形按钮开启。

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
- `src/audio.js` 用 Web Audio 合成五组配乐和环境声，无需音频下载。标题使用 Noto Serif SC 的字形子集，许可见 [SIL OFL](public/fonts/OFL.txt)。
