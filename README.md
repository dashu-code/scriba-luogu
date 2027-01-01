# Scriba · 洛谷可视化

[打开 200 道题](https://dashu-code.github.io/scriba-luogu/) · [共建榜](https://dashu-code.github.io/scriba-luogu/#community) · [提交反馈](https://github.com/dashu-code/scriba-luogu/issues/new/choose) · [参与贡献](CONTRIBUTING.md)

输入 `1048`、`P1048`、`采药` 或 `背包` 找题，也可以按难度颜色、算法和演示形式筛选。目录按题号升序排列，返回题库时会保留当前筛选。下载仓库中的 `docs/index.html`，在电脑或手机浏览器里打开，断网也可以学习。

[![题库首页：按题号搜索，筛选难度、算法和演示形式](.github/catalog.png)](https://dashu-code.github.io/scriba-luogu/)

## 每道题能看到什么？

不同形式的内容深度不同。200 道题按题号去重，不重复计算同一道题的不同样例。

| 形式 | 数量 | 可以试试 |
| --- | ---: | --- |
| 互动精讲 | 1 | [P1115 最大子段和 · 第 4 步](https://dashu-code.github.io/scriba-luogu/#P1115&step=4)：为什么绿色的结尾和降到 2，橙色的历史最优还是 3？支持换数推演、自测和完整 C++ 代码。 |
| 代码联动 | 13 | [P1048 采药](https://dashu-code.github.io/scriba-luogu/#P1048)：看表格如何逐格填满，再沿着路径找出选了哪几株。图形与 C++ 核心片段同步高亮。 |
| 样例推演 | 157 | [P3374 树状数组 1](https://dashu-code.github.io/scriba-luogu/#P3374)：跟踪变量，比较相邻两步的变化。 |
| 关键步骤 | 29 | [P3372 线段树 1](https://dashu-code.github.io/scriba-luogu/#P3372)：只拆解一次区间加法，不是整题的完整实现。 |

点「从头演示」自动播放，也能用左右方向键逐步查看。手机上可放大图解。复制地址栏中的链接，就能让朋友看到同一道题的同一步。推演中的数据可能是教学小例，不等于洛谷官方样例；完整的输入、输出和限制请在题目页点击「洛谷原题」。

## 如何提出问题？

- **具体一步没看懂**：在推演页点「这一步没看懂」，带上题号和回放。也可取消勾选。改成其他题号后，原来的步骤和数列不会附带过去。
- **推荐新题、指出题意不完整、建议换例子**：点「提反馈」，填写题号或洛谷链接。尚未收录的题也可以提。
- **网站建议**：题号留空。草稿只保存在当前浏览器；预览后可复制给朋友，或登录 GitHub 确认公开提交。请不要写入个人资料。**仅保存草稿，维护者收不到。**

## 公开以后谁来处理？

普通题库和网站反馈由维护者查看。只有按本站格式公开新建的 **P1115** 反馈会触发 AI 初审。模型在 GitHub Actions 运行器上分类，程序另行复算回放；并非自动改课或给分。对结果有异议，可以在原帖请求复核。学习、推演和保存本机草稿不用模型。

[共建榜](https://dashu-code.github.io/scriba-luogu/#community)按需读取 GitHub 公开记录。可查看[第 4 步的改稿过程](https://github.com/dashu-code/scriba-luogu/issues/2)及[历史课堂](https://dashu-code.github.io/scriba-luogu/history/v1.html#a=2,-4,3,-1,2,-4,3&step=4)。目前自动记分仅适用于有初审记录的 P1115 反馈和合入的教学补丁，需由维护者确认收录并发布。详见[贡献与复核规则](CONTRIBUTING.md)。

## 本地构建

```sh
node build.cjs         # 从 src 生成 docs/index.html
node build.cjs --check # 确认网页和源码一致
node test/catalog.cjs  # 检查题库、步骤与代码行的对应关系
```

完整的 C++、浏览器和公开共建检查见[贡献指南](CONTRIBUTING.md)。检查结构和播放不代表每道题已通过独立教学评审，欢迎指出遗漏条件、过于简单的例子和推导跳步。

## 来源与许可

这是独立的非官方教学项目。题号和原题请参见各页的洛谷链接。讲解与动画为本项目编写，内容有 AI 辅助；DeepSeek Flash 参与了部分题意与思路提示、教学评审判据和校验脚本的制作。原创源码、讲解和示例程序以 [MIT](LICENSE) 开源；第三方名称、原题及相关资料的权利归原权利人所有，不因本仓库的许可而改变。
