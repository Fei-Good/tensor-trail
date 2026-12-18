# TensorTrail · 深度学习大冒险

[开始学习](https://fei-good.github.io/tensor-trail/) · [互动实验室](https://fei-good.github.io/tensor-trail/#/labs) · [编程挑战](https://fei-good.github.io/tensor-trail/#/quest) · [学习指南](https://fei-good.github.io/tensor-trail/#/guide)

面向想读懂图像深度学习项目的中文学习者。课程以虚拟染色、图像复原和时序融合为例，全部使用合成数据。先手算，再改代码，最后设计检验结论的对照。读者可以从第一课开始，也可以用 `/` 搜索任意知识点。

![星空下的学习站](assets/sky.webp)

| 阶段 | 模块 | 练习目标 |
| --- | --- | --- |
| 入门 | 01 Python 与计算机基础 · 02 数据操作与张量 | 读写样本清单，核对轴、内存与样本 ID |
| 准备 | 03 图像与视频预处理 · 04 数学与自动微分 | 做配准和校准，手算梯度并验证 |
| 架构 | 05 神经网络与 CNN · 06 注意力与多模态融合 | 搭建 U-Net，拆解多头交叉注意力 |
| 生成 | 07 视频与时序网络 · 08 图像生成与复原 | 区分多帧平均和顺序建模，比较生成目标 |
| 训练 | 09 损失函数与监督 · 10 训练流程与优化 · 11 泛化与验证策略 | 训练、诊断过拟合、早停与分组五折 |
| 评价 | 12 图像与分类评估 · 13 视觉任务与迁移学习 · 14 实验设计与统计推断 | 联合检查像素、实例、下游表现和统计证据 |
| 实战 | 15 工程实践与复现 · 16 综合项目实战 | 管理环境与断点，通过六个实验验证模型和结论 |

## 学习与运行

- 132 节课分别提供讲解、示例、预期输出、易错点、变式、参考解法和随堂测验。答对得 10 XP。
- 99 个标准库或 NumPy 示例可在浏览器中直接运行。首次运行时载入同站点托管的 Pyodide 文件，每次运行使用独立 Worker。33 个 PyTorch 示例可下载代码或打开对应的 [Notebook](notebooks) 在本地或 Colab 运行。
- 5 个互动实验可调整参数并观察结果。16 道编程题可在浏览器中提交，共 78 个测试用例。每题通过全部测试得 30 XP。
- 学习档案、错题、笔记和收藏存于当前浏览器，可导出 JSON 备份。编辑器内的代码需要自行下载保存。本站没有登录或跨设备同步功能。仅运行自己理解的代码。
- 示例以教学为目的。合成结果不代表真实实验性能。

## 本地预览与维护

在仓库根目录运行 `python3 -m http.server 8462 --bind 127.0.0.1`，浏览器打开 [本地站点](http://127.0.0.1:8462/)。直接双击 HTML 无法加载课程模块。

课程内容在 `courses/01.json` 至 `courses/16.json`，练习在 `courses/challenges.json`。保留已有课节顺序，浏览器使用模块与课节编号定位进度。更新课程后请重新生成 Notebook。仅对可信代码运行下列测试。

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install numpy torch
python tools/courseware.py --write
python tools/courseware.py --run

# 启动本地站点后在另一终端检查网页，需要 Chrome 与 Node.js
npm install --no-save --no-package-lock playwright@1.51.1
node tools/browser.cjs http://127.0.0.1:8462/ --all
```

静态站点直接由 GitHub Pages 发布 main 分支根目录，无前端构建或服务器端 Python。页面使用相对资源路径和哈希路由。

## 参考与第三方组件

学习形式参考 [Codédex](https://www.codedex.io/)。页面、课程、练习与插画独立制作，封面和模块图标为生成式插画。知识点的延伸阅读见[学习指南](https://fei-good.github.io/tensor-trail/#/guide)。

- [Pyodide 0.27.7](https://github.com/pyodide/pyodide/tree/0.27.7) 与 [CPython 3.12.7](https://github.com/python/cpython/tree/v3.12.7) 的许可见 [lib/python](lib/python)，NumPy 2.0.2 的许可随 wheel 分发。
- [Highlight.js](https://highlightjs.org/) 的 Python 高亮、[Lucide](https://lucide.dev/) 图标、Press Start 2P 和 Fusion Pixel 字体的许可见 [assets](assets)。
