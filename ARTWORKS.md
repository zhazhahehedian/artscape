# 画作与图像来源

画廊中的前六幅作品取自 Wikimedia Commons 的公版图像。下表的馆藏链接用于核对画名、年代和版本，图像链接指向实际采用的数字文件及其权利说明。

| 资源名 | 作品 | 作者与年代 | 馆藏 | 图像来源 |
| --- | --- | --- | --- | --- |
| `starry` | 《星月夜》 The Starry Night | 文森特·梵高，1889 | [纽约现代艺术博物馆](https://www.moma.org/collection/works/79802) | [Google Art Project 扫描件](https://commons.wikimedia.org/wiki/File:Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg) |
| `wheat` | 《有柏树的麦田》 A Wheatfield, with Cypresses | 文森特·梵高，1889 | [伦敦国家美术馆 NG3861](https://www.nationalgallery.org.uk/paintings/vincent-van-gogh-a-wheatfield-with-cypresses) | [伦敦国家美术馆图像](https://commons.wikimedia.org/wiki/File:Vincent_van_Gogh_-_Wheat_Field_with_Cypresses_%28National_Gallery_version%29.jpg) |
| `pond` | 《睡莲池》 The Water-Lily Pond | 克劳德·莫奈，1899 | [伦敦国家美术馆 NG4240](https://www.nationalgallery.org.uk/paintings/claude-monet-the-water-lily-pond) | [Google Arts & Culture 扫描件](https://commons.wikimedia.org/wiki/File:The_Water-Lily_Pond_-_Google_Arts_%26_Culture.jpg) |
| `jade` | 《千里江山图》卷，局部 | 王希孟，北宋，约 1113 | [故宫博物院](https://minghuaji.dpm.org.cn/paint/detail?id=b0a15b3767a5c12089ec45563741112b) | [全卷数字图像](https://commons.wikimedia.org/wiki/File:Wang_Ximeng._A_Thousand_Li_of_Rivers_and_Mountains._%28Complete,_51,3x1191,5_cm%29._1113._Palace_museum,_Beijing.jpg) |
| `dawn` | 《日出·印象》 Impression, soleil levant | 克劳德·莫奈，1872 | [巴黎玛摩丹莫奈博物馆 4014](https://www.marmottan.fr/notice/4014/) | [数字图像](https://commons.wikimedia.org/wiki/File:Monet_-_Impression,_Sunrise.jpg) |
| `qingming` | 《清明上河图》卷，虹桥局部 | 张择端，北宋 | [故宫博物院 新00087177](https://www.dpm.org.cn/collection/paint/228226.html) | [全卷数字图像](https://commons.wikimedia.org/wiki/File:Alongtheriver_QingMing.jpg) |

《睡莲池》有多件构图相近的作品。此处选用[伦敦国家美术馆发布的版本](https://artsandculture.google.com/asset/the-water-lily-pond/nQExbyttj8z58A)。四件欧洲作品为布面油画。《千里江山图》为绢本设色，创作年代据画卷后蔡京题跋推定。

《清明上河图》选用故宫博物院藏北宋张择端本，绢本淡设色。画卷中段的木拱桥俗称虹桥，故宫馆藏说明记其正名为上土桥。

## 原创特别篇

- `galilee` 《加利利海上的奶蛙》灵感来自掂cc的[同名短片](https://www.douyin.com/video/7657430826858324553)，将风暴中的帆船和七只奶蛙画在同一幅画里。
- `snow` 《奶蛙·风雪山神庙》取材于《水浒传》林教头风雪山神庙一节，构图参考[正子公也](https://www.suikoden.com/)绘制的[《绘卷水浒传》网络版第十回《风雪山神庙》配图](https://plaza.rakuten.co.jp/suiko108/diary/200801240000/)，按用户提供的竖幅截图重新取景，以淡蓝与浅紫的水彩表现风雪中的白袍和衣带。

两幅特别篇均使用 OpenAI 图像生成工具绘制，参考了用户提供的奶蛙图像，《加利利海上的奶蛙》原图为 1672 × 941，《奶蛙·风雪山神庙》原图为 1086 × 1448。两幅画以静态图像展出，配乐由程序合成。仓库不包含用户的参考原图、视频或音轨。

## 网页适配

`public/art` 中的图像均转为 WebP，每幅另附宽 400 像素的 `-sm.webp` 缩略图。所有裁切坐标以来源文件左上角为原点，单位为像素。

- 《星月夜》从 44567 × 35291 的扫描件截取左上角为 (1030, 135) 的 42770 × 34920 区域，去除边缘露出的画布。
- 《千里江山图》从 39974 × 1600 的长卷截取左上角为 (14260, 15) 的 2832 × 1585 区域，选取主峰、桥梁与瀑布所在的段落。
- 《清明上河图》从 38414 × 1800 的长卷截取左上角为 (18033, 25) 的 3104 × 1746 区域，保留虹桥、汴河船只和两岸市集。
- 其余三幅保留来源图像的完整构图。不同屏幕比例下展示的可见区域会有差异。

## 权利标记

上表的六个图像文件页均附有 [Public Domain Mark 1.0](https://creativecommons.org/publicdomain/mark/1.0/) 标记。各来源页列出了作品与数字复制件的权利说明。标记只涉及相应的画作图像，项目代码、声音和交互场景另计。
