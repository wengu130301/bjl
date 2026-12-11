---
AIGC:
    Label: "1"
    ContentProducer: 001191440300708461136T1XGW3
    ProduceID: 036678f504ff50ab1d8d56fc51fc50d4_cdbb7325f46f11f1b65e52540072b1e8
    ReservedCode1: PE57z8LkvDCHeMGzZ26ZLvjhA9pEKJvVfALY6Y+jUI9udgOnfHcY+/DB6Kqm/JawK7SlDIC52wTbRjgOswaVumzHZAUfy669977epbAKCqffb4pxN1ou9AGP9n55nPalIaicQ1UfuPkJenxHqSHdNf5soAcK6JihasVjQ7o/+P0v5fnNuhTsA4hIKFA=
    ContentPropagator: 001191440300708461136T1XGW3
    PropagateID: 036678f504ff50ab1d8d56fc51fc50d4_cdbb7325f46f11f1b65e52540072b1e8
    ReservedCode2: PE57z8LkvDCHeMGzZ26ZLvjhA9pEKJvVfALY6Y+jUI9udgOnfHcY+/DB6Kqm/JawK7SlDIC52wTbRjgOswaVumzHZAUfy669977epbAKCqffb4pxN1ou9AGP9n55nPalIaicQ1UfuPkJenxHqSHdNf5soAcK6JihasVjQ7o/+P0v5fnNuhTsA4hIKFA=
---

# 别蕉绿鸭工作室 BJL Studio — 官网

双击 `index.html` 即可在本机浏览器打开，无需安装依赖、无需构建、无需本地服务器。

## 目录结构

```
bjl-studio/
├─ index.html      单页结构（首屏 / 关于 / 服务 / 作品 / 游戏 / 团队 / 联系）
├─ styles.css      品牌视觉、响应式布局、特效样式
├─ main.js         交互脚本（加载动画、滚动进场、磁贴倾斜、翻转、吸附、画布扭转）
├─ assets/
│  ├─ logo.webp           品牌 Logo（页面实际引用，已去白底）
│  ├─ logo.png            压至 760px 宽的 PNG 备份（未引用）
│  ├─ logo-transparent.png 原始尺寸 1199×1125 透明版备份（未引用）
│  ├─ favicon.png         浏览器标签图标
│  ├─ game-cover.webp     《异畜场·壹》主视觉（1600×845，页面引用）
│  ├─ game-cover.jpg      主视觉 JPG 备份（未引用）
│  ├─ game-chara.webp     角色立绘（900×900，页面引用）
│  └─ game-chara.jpg      角色立绘 JPG 备份（未引用）
└─ downloads/
   └─ yichuchang-1.apk   《异畜场·壹》v1.4 安装包本地备份（约 32.5 MB，页面已改为 GitHub 下载，未引用）
```

## 特效清单

| 类型 | 实现位置 | 交互方式 |
| --- | --- | --- |
| 磁贴 | 关于区 Bento 网格 | 悬停抬升 + 随鼠标倾斜 + 局部光晕 |
| 翻转 | 服务卡 6 张、团队卡 4 张 | 桌面悬停 3D 翻转；触屏点击翻转，支持键盘 Enter / 空格 |
| 动效 | 全站 | 开场加载动画、逐字入场、滚动交错进场、视差光斑、鼠标跟随光晕、滚动进度条 |
| 吸附 | 板块与元素 | 章节滚动吸附（proximity，移动端关闭）、按钮与联系项的磁性吸附跟随 |
| 扭转 | 作品区 6 张画布海报、游戏封面 | 悬停时按切片做波浪式扭曲，离开平滑复位；移动端进入视口自动演示一次 |

## 游戏下载板块（#game）

- 位置：作品区之后、团队区之前，导航编号 04；团队、联系顺延为 05、06。
- 内容：主视觉大图（占满整行，保留原始 1600×845 构图）、角色立绘、规格面板（平台 Android / 版本 v1.4 / 安装包约 32.5 MB）与下载按钮。
- 下载：主按钮指向 GitHub Release 永久地址 `https://github.com/wengu130301/bjl/releases/download/v1.4/_._1.4.apk`（该地址由 GitHub 自动重定向到带签名的 CDN，长期有效），使用 `target="_blank" rel="noopener noreferrer"` 新窗口打开，并保留磁性吸附与悬停故障动效；按钮下方次级入口「在 GitHub 查看发布页 →」指向 `https://github.com/wengu130301/bjl/releases/tag/v1.4`。
- 说明：跨域下载链接上的 `download` 属性会被浏览器忽略，因此主按钮未设置该属性，实际文件名由 GitHub 与浏览器决定；按钮下方保留「Android 安装包 · 需允许安装未知来源应用」提示，并补充一行「安装包托管在 GitHub Releases（v1.4）」来源说明。点击时提示条会提示正在从 GitHub Releases 打开安装包。
- 离线备份：`downloads/yichuchang-1.apk` 仍保留在目录中，作为本地备份，不参与页面引用；站点其余内容仍可双击以 `file://` 离线打开。
- 版式：桌面端封面通栏 + 下方「立绘 / 规格面板」两列等高；1100px 以下仍为通栏 + 两列；860px 以下改为单列堆叠；520px 以下封面改用 4:3 裁切以保留视觉主体。

## 说明

- 配色沿用 Logo 的清新绿（#5ceba0 / #c6ff4d）与香蕉黄（#ffd84d），深色底 + 霓虹点缀。
- 已适配 1440 / 1280 / 1920 桌面与 390 宽移动端；移动端关闭自定义光标、磁贴倾斜与滚动吸附。
- 系统开启「减弱动态效果」时自动降级：关闭拆字动画、倾斜、磁性吸附与画布扭转，内容完整可见。
- 联系表单不依赖后端，提交时校验称呼与邮箱，并把需求摘要生成到剪贴板（Clipboard API，失败时回退到 selection 方案）。
- 站内不出现未经确认的统计数字、价格、成员姓名与联系方式，服务报价统一为「按需求定制」。
*（内容由AI生成，仅供参考）*
