# 破阵 · 霜火对决

原创横版格斗游戏。支持三档人机难度、本地双人和练习模式。重击会触发命中停顿、定向震屏和击飞，也可以用精准格挡打断对手。

![《破阵》封面，银发拳手面对落日擂台](assets/cover.png)

## 游玩

从 [发布页](https://github.com/vbgfralejandro-creator/pozhen/releases/latest) 下载 `pozhen.html`，用 Chrome 或 Edge 打开。无需安装或联网。

[下载离线游戏](https://github.com/vbgfralejandro-creator/pozhen/releases/latest/download/pozhen.html) · [下载实机演示](https://github.com/vbgfralejandro-creator/pozhen/releases/latest/download/pozhen-demo.mp4)

| 操作 | 1P | 2P |
| --- | --- | --- |
| 左右移动 | A / D | ← / → |
| 加速 | 同方向双击，第二次按住持续跑 | 同方向双击，第二次按住持续跑 |
| 跳跃 / 格挡 | W / S | ↑ / ↓ |
| 轻拳 / 重腿 | J / K | 1 / 2 |
| 闪步 / 绝技 | L / U | 3 / 4 |

绝技需要气力条全满。按 F 切换全屏，按 P 暂停。在练习模式里可以用 T 切换木桩行为，R 重置。

## 本地构建

直接打开仓库中的 `index.html` 即可运行。修改源码后，用 Node.js 运行 `node build.cjs` 重新生成单文件游戏。构建会将脚本和图片嵌入页面，无需安装依赖。

美术生成记录见 [assets/art.txt](assets/art.txt)。
