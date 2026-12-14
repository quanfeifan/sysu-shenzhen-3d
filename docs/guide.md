# 运行与渲染指南

[项目首页](../README.md) · [建模参考](references.md)

## 浏览与漫步

已测试环境为 Windows x64、Node.js 24、npm 11。进入包含 `package.json` 的目录后执行以下命令。PowerShell 如果限制运行 npm.ps1，可将命令中的 `npm` 换成 `npm.cmd`。

```sh
npm ci
npm run build
npm test
```

双击 `dist/index.html` 或 `dist/walk.html`。浏览器需要 WebGL 2 和硬件加速。对显卡负担较重时，可以在浏览页关闭树木显示或减小窗口。漫步页按 Esc 释放鼠标。手机可尝试屏幕摇杆，建议优先使用桌面浏览器。

浏览和漫步只需要 Node.js 构建工具。两个页面已将场景代码打包在内，打开它们不需要 Python。参考链接需要联网访问。

## 准备离线渲染环境

以下步骤使用 Python 3.10。建议在独立虚拟环境中安装固定版本的依赖。Playwright 的 Chromium 用于 WebGL 渲染，Firefox 用于验证航拍回看页。

```sh
python -m pip install -r requirements.txt
python -m playwright install chromium firefox
```

编码需要带 libx264 和 AAC 的 FFmpeg。脚本优先使用 PATH 中的 `ffmpeg`，Windows x64 也可使用 npm 安装的可选依赖。完整逐帧渲染会占用数 GB 临时空间，建议先跑预览。各工作目录下的 `.work/` 存放临时帧，`dist/` 存放成品。

## 校园模型与图册

先在根目录完成 `npm run build`。如果只需要 GLB，执行下列第一条命令即可。

```sh
npm run glb
npm run stills
npm run film
npm run atlas
python -X utf8 scripts/validate.py
```

| 命令 | 结果 |
| --- | --- |
| `npm run glb` | 导出 `dist/SYSU-Shenzhen.glb` 并执行 glTF 校验。 |
| `npm run stills` | 在 `dist/stills/` 生成 56 张全尺寸 JPEG。 |
| `npm run film` | 生成 864 帧并合成 36 秒的 `dist/campus.mp4`，1080p、24 fps。 |
| `npm run atlas` | 将布局、缩略图和参考资料编入 `dist/atlas.html`。保留同目录下的两个交互页面、短片和 stills 文件夹。 |
| `scripts/validate.py` | 在以上产物齐全后回读 GLB、解码短片、检查图册和交互页面，并导出南门围墙走向图。 |

只看小样时可执行 `python -X utf8 scripts/render.py test 0 3 7 48`。机位下标从 0 开始。运行 `python -X utf8 scripts/render.py thumbs` 会更新仓库里的缩略图，随后需重新构建页面。若镜头和模型均未更改，中断后可用 `npm run film -- resume` 续渲。

## 航拍《飞越中深》

[flight.mjs](../flight/flight.mjs) 定义航线关键帧，时间单位为秒。航拍复用主场景，路线为艺术化的虚拟镜头。先在仓库根目录执行预览，再进入 flight 目录。

```sh
npm run flight
cd flight
python -X utf8 review.py
python -X utf8 score.py
python -X utf8 take.py film
python -X utf8 encode.py
python -X utf8 player.py
python -X utf8 verify.py
cd ..
```

第一步采样航线，检查镜头与模型表面的距离，并每隔半秒输出一张试拍图。完整渲染包含 2,400 帧，1080p、50 fps。保持模型和脚本不变时可执行 `python -X utf8 take.py film resume`。编码和回看页生成完成前请保留工作帧。成片和带 10 个章节的回看页位于 `flight/dist/`，请放在一起。

## 骑行《相山追风》

骑行保留独立的旧版地形与道路，复用主场景中的部分植被、光照和后期处理。下面的命令从仓库根目录开始，先检查相山东路，再生成 60 秒后视版和路线对照页。

```sh
npm run rides
cd rides
node check-east.mjs
python -X utf8 east.py test
python -X utf8 east.py
python -X utf8 east_sound.py
node build-guide.mjs
python -X utf8 verify-east.py
cd ..
```

另两个 40 秒版本也在 `rides/` 中生成。分别执行 `python -X utf8 ride.py` 与 `python -X utf8 ride_sound.py`，或执行 `python -X utf8 chase.py` 与 `python -X utf8 chase_sound.py`。渲染脚本可加 `test` 试拍，声音脚本需要完整工作帧。成品位于 `rides/dist/`。

## 修改后的检查

| 根目录命令 | 检查范围 |
| --- | --- |
| `npm test` | 构建两个离线页面，检查机位、起点、缩略图、布局数据与航线插值。 |
| `npm run build:all` | 构建主页、漫步、骑行和航拍的浏览器入口，不执行完整逐帧渲染。 |
| `npm run test:walk` | 检查 201 段步行路径，并在东西园各一处验证单车停取。先构建漫步页。 |
| `npm run test:roads` | 从模型提取建筑占地，检查道路、树木、步道和围墙，更新 `src/atlas/layout-new.json`。 |

这些检查比较模型内部的几何关系。现场仍需通过不同角度的影像和实际观察核实。
