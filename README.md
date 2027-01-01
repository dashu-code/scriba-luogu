# Scriba · 洛谷可视化

[打开 15 道精讲](https://dashu-code.github.io/scriba-luogu/) · [共建榜](https://dashu-code.github.io/scriba-luogu/#community) · [提交反馈](https://github.com/dashu-code/scriba-luogu/issues/new/choose) · [参与贡献](CONTRIBUTING.md)

学习目录现在开放 **15 道有动画、代码和自测的课堂**。200 道题的资料都在仓库里，另外 185 道暂不进入目录、搜索或筛选。以前发出的带步骤链接和本机草稿仍可回看；旧推演会单独标明，不计入上线数量。

## 从 [P1002 过河卒](https://dashu-code.github.io/scriba-luogu/#P1002) 开始

先看马在 (3,3) 的棋盘：为什么 (2,2) 是安全格，却没有路能到？点这个格子，往前退两步，分别看上方和左方。再点「终点」，把 3 + 3 对照到 C++ 的 `dp[i][j] = up + left`。点「看 6 条路线」可逐条检查最后一步来自哪里。

[![过河卒棋盘、两个前驱、递推式和同步代码](.github/river.png)](https://dashu-code.github.io/scriba-luogu/#P1002&step=138&case=center)

- **从图到代码**：左右方向键进退，空格播放或暂停。点关键步骤跳到判断处。手机可放大图解，并在图下看到当前代码行。
- **从代码到图**：在 14 道代码联动课中，点亮色行号跳到对应帧，重复点击看下一次执行。打开「完整代码」可复制 C++17 程序。教学片段与完整实现不同时，页面会说明差别，不把另一种算法标成逐行执行。
- **换个输入想一想**：展开题意下方的输入输出与范围，核对演示数据，再看推导、做自测。演示数据用于教学，不一定是洛谷官方样例。复制地址栏可以分享当前步骤；过河卒链接还会保留所选棋盘。

## 还可以试试

| 课堂 | 观察什么 |
| --- | --- |
| [P1020 导弹拦截](https://dashu-code.github.io/scriba-luogu/#P1020&step=11) | 一套最多拦几枚和覆盖全部最少几套，是两个不同的问题。 |
| [P1048 采药](https://dashu-code.github.io/scriba-luogu/#P1048&step=31) | 为什么只能接上一行？填完表再沿路径找出具体选了哪几株。 |
| [P1115 最大子段和](https://dashu-code.github.io/scriba-luogu/#P1115&step=4) | 绿色结尾和降到 2，橙色历史最优为什么仍是 3？支持自定义数列。 |
| [P1177 排序](https://dashu-code.github.io/scriba-luogu/#P1177&step=7) | 基准归位后右侧仍是乱序，继续看两侧递归直到排序完成。 |

按题号、题名、算法、难度或课堂形式找题。展开「难度颜色说明」可查看全部八档颜色。下载仓库中的 `docs/index.html`，在电脑或手机浏览器打开，断网也能学习。

[![题库首页：按题号搜索，筛选难度、算法和演示形式](.github/catalog.png)](https://dashu-code.github.io/scriba-luogu/)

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
node test/catalog.cjs  # 检查归档题库、步骤与代码行的对应关系
node test/lessons.cjs  # 核对发布清单、教学包、棋盘与完整 C++17 程序（需要 g++）
```

完整的 C++、浏览器和公开共建检查见[贡献指南](CONTRIBUTING.md)。检查结构和播放不代表每道题已通过独立教学评审，欢迎指出遗漏条件、过于简单的例子和推导跳步。

## 来源与许可

这是独立的非官方教学项目。题号和原题请参见各页的洛谷链接。讲解与动画为本项目编写，内容有 AI 辅助；DeepSeek Flash 参与了 13 道教学包、参考程序和自测的制作，并参与了导弹拦截第二问、快速排序递归动画及部分校验脚本的编写。原创源码、讲解和示例程序以 [MIT](LICENSE) 开源；第三方名称、原题及相关资料的权利归原权利人所有，不因本仓库的许可而改变。
