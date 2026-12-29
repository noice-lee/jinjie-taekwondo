# 劲界跆拳道

移动端优先的跆拳道招生展示站，面向想了解课程和试听安排的家长。本地互联网技术支持工作室的开源作品案例，使用原生 HTML、CSS 和 JavaScript 实现。

**[在线体验](https://noice-lee.github.io/jinjie-taekwondo/)　·　[查看宣传片](./assets/jinjie.mp4)　·　[素材说明](./docs/art-direction.md)**

![劲界跆拳道网站桌面预览](./docs/desktop.jpg)

## 在手机上体验

打开首页，点「道馆宣传片」播放 18 秒图文短片。向下浏览三个年龄段的班型，查看每周课表，也可以直接点击课程卡片。选择未来七天内的时段，生成一张带有日期、上课时间和到馆提示的试听卡。

<p>
  <img src="./docs/mobile.jpg" alt="手机首页" width="31%">
  <img src="./docs/course.jpg" alt="少儿课程详情" width="31%">
  <img src="./docs/trial.jpg" alt="体验时段选择" width="31%">
</p>

> 劲界是虚构道馆。课程、班次和人物均为演示素材。试听流程在浏览器中运行，不收集姓名或电话，不向道馆发送通知，也不锁定名额。

## 本地运行

下载项目后直接打开 `index.html`，或在项目根目录通过本地静态服务器预览。已安装 Python 3 时可以运行以下命令。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

访问 [本机预览](http://127.0.0.1:8000/)。无需安装前端依赖或执行构建，站点资源均使用相对路径。部署到静态主机时，保留 `index.html`、`style.css`、`app.js`、`assets/` 和许可文件。

## 改成自己的道馆

| 内容 | 修改位置 |
| --- | --- |
| 道馆名称、招生文案、体验流程、常见问题 | `index.html` |
| 班型、年龄、课时、技能和每周时间 | `app.js` 开头的 `courses` 数组 |
| 品牌色、页面留白和响应式布局 | `style.css` 的 `:root` 与媒体查询 |
| 标志和横幅 | `assets/mark.svg`、`hero.webp`、`hero-sm.webp` |
| 课程与道馆照片 | `assets/kids.webp`、`junior.webp`、`teen.webp`、`coach.webp` |
| 视频入口封面、静音预览、完整版 | `assets/poster.webp`、`preview.mp4`、`jinjie.mp4` |

每个时段由星期和本地时间组成，星期日为 0，星期六为 6。例如 `[6, '09:30']` 代表每周六上午九点半。页面会根据设备日期列出从明天起七天内的课次。替换宣传片时记得同步页面显示的时长和无障碍说明。

首页静音预览约 40 KB，只播放一次。开启减少动态效果或浏览器报告节省流量时保留封面。18 秒正片在点击后播放，关闭窗口时停止。所有表单操作都在内存中完成。

选班使用本地打包的 Tom Select 基础版，关闭文本输入和搜索。点击或用方向键选择班级，按回车确认，按 Esc 收起列表。组件文件加载失败时，可通过原生列表继续选班。修改 `courses` 时，选项与试听时段会一起更新。

正式招生时请换成真实场馆资料和获准公开的影像。在 `showTrial` 的提交逻辑中接入自己的预约服务，由服务端核验剩余名额并返回预约结果，再相应更新试听卡和演示提示。

## 素材与许可

- 项目代码使用 [MIT 许可](./LICENSE)。项目自制的标志、示例配图与合成短片在可授权范围内随项目按同一许可提供。
- 五张概念图由内置 imagegen 生成，详见[生成提示词](./docs/art-direction.md)。短片用这些静态画面、动态排版与转场剪辑而成，配乐由 Sound 生成。
- 标题使用 [Noto Sans SC 字体子集](./assets/fonts/noto-sans-sc-OFL.txt)，英文装饰使用 [Barlow Condensed](./assets/fonts/barlow-condensed-OFL.txt)，两者均保留 SIL Open Font License 1.1。更换标题后，子集未包含的汉字会自动回退到系统字体。
- [Tom Select 2.7.0](https://tom-select.js.org/) 基础版保留 [Apache 2.0 许可](./assets/vendor/tom-select/LICENSE.txt) 和[第三方声明](./assets/vendor/tom-select/NOTICE.txt)。
