# 第一次参与 Scriba

你不必懂 Git，也不必比作者更会做题。**能告诉我们哪一句没讲明白，就很有价值。**

## 1. 只想试一试

打开[精讲页面](https://dashu-code.github.io/scriba-luogu/)，先独立做一次「换数自测」，再回看动画。

1. 在不理解的那一步点「这一步没看懂」，写下疑问并点「保存并预览」。例如：“我知道 3 − 1 = 2，可是为什么橙色还停在 3？”
2. **没有 GitHub 账号**：点「复制给朋友」，粘贴到聊天里发给邀请你的人。内容包含题号、数列和能还原这一步的链接。
3. **有 GitHub 账号**：点「去 GitHub 提交」，检查标题和内容，按 GitHub 页面上的提交按钮。若登录后没有带上正文，可回到「本机记录」复制草稿，到[反馈入口](https://github.com/dashu-code/scriba-luogu/issues/new/choose)粘贴。别把个人信息发到公开页面。

学习不需要注册，公开贡献认实际发帖的 GitHub 账号。打开链接本身不会自动创建 Issue。别人已经提过同一个问题？直接在原 Issue 补充你的思路，不用重复发帖。

## 2. 贡献更好的教学样例

进「教学评审」选一个误解，填数列，点「对照验证」。别只追求更大的数。好的例子能指出错误方法在哪一步、为什么会错。点击「分享例子」，按上面的方法发送。

## 3. 初审、复核和公开记分

- 只有新建且有正文、标题以 `[P1115]` 或 `[教学反馈] P1115` 开头的 Issue 会触发初审。评论、编辑原帖、提交 PR 不会触发。推荐用网页的分享入口，保留生成的数列、误解名称、步骤及回放链接；没有回放的普通文字疑问也可提交。
- GitHub Actions 在运行器上使用 Qwen3 4B 判断学习卡点与是否建议采纳；教学提示按分类从[六类判据](review/rubric/zh.json)选取。程序独立复算回放数据。模型不可用、数值冲突或信息不足时，需人工复核或补充材料。若流程运行失败或不同意初审，请在原帖留言，说明要复核的那一步和原因。尽量别改原文，以免初审记录与原文不再匹配。
- 维护者确认修改并正式合入后才计分：**学习卡点 +2，能区分误解的新反例 +3，合入的教学补丁 +5**。同一 Issue 或 PR 只计一次，按发帖账号的 GitHub 数字 ID 归属。是否与其他帖重复由维护者审查；不按发帖量加分，不因未采纳扣分。维护者自提不参榜，演示分仅保存在本机。
- [共建榜](https://dashu-code.github.io/scriba-luogu/#community)读取 GitHub 公开记录；如 API 限流或不可用，请稍后刷新或直接在 GitHub 查看。例子：[第 4 步改稿记录](https://github.com/dashu-code/scriba-luogu/issues/2)。

## 4. 修改文字、程序或动画

先在 [Issues](https://github.com/dashu-code/scriba-luogu/issues) 说明想改哪里，避免重复工作。Fork 到自己的账号，修改一个分支，再向 `main` 发 Pull Request；无需原仓库写权限。只想改一句话但不方便构建？把原句和改写直接发到 Issue 里即可。

| 文件 | 修改内容 |
| --- | --- |
| `src/index.html` | 题意、输入输出、约束及页面结构 |
| `src/lesson.js`、`src/lesson.json` | 逐步讲解、误解对照、自测选项和反馈 |
| `src/trace.js`、`src/P1115.cpp` | 动画状态、独立枚举、可编译参考解法 |
| `src/class.js`、`src/panel.js`、`src/community.js` | 课堂、评审、回放和分享 |
| `src/board.js`、`src/credits.js` | 共建榜、版本对照和计分规则 |
| `review/`、`.github/workflows/` | 评审判据、独立复算、公开回复和收录回执 |
| `src/class.css`、`src/theme.css`、`src/board.css` | 布局和视觉样式 |

构建仅需 Node.js，无需 API 密钥。建议 Node.js 22 或更高版本；编译测试需要支持 C++17 的 g++。运行：

```sh
node build.cjs
node build.cjs --check
node test/verify.cjs
node review/rubric/check.cjs
node test/review.cjs
node test/credit.cjs
```

打开 `docs/index.html` 试一遍修改。涉及交互时，安装本地测试依赖后运行浏览器检查（默认使用已安装的 Microsoft Edge；设置 `BROWSER_CHANNEL=chrome` 可选已安装的 Chrome）。

```sh
npm install --no-save --package-lock=false playwright-core
node test/edge.cjs
node test/board.cjs
```

提交 `src` 和重新生成的 `docs/index.html`，不要只改生成文件。说明你修的是哪处学习障碍、用哪个例子验证、实际跑了哪些检查。不要提交依赖目录、可执行文件、个人记录或未授权内容。Fork 若要单独部署，请同步调整网页、公开接口地址、维护者 ID 及工作流中的仓库限制。请勿把令牌放进前端。

## 5. 维护者如何收录

1. 在原帖检查教学价值、重复情况和初审回执。需要复核时先公开说明结论；若原文改动导致初审失效，不要绕过校验。反例以初审时是否已在课内为准，收录时还要能通过程序复算并区分误解。
2. 确认改进确实进入课堂，运行上述检查。推送到 `main` 的最后一次提交须同时修改 `src/` 与 `docs/index.html`，并在提交说明里**单独一行**写 `Scriba-Accept: #编号`（例如 `Scriba-Accept: #2`）。每次只标一条，关联 Issue 时可另写 `Closes #编号`；关联 PR 时需以该 PR 实际合入 main 的提交为准，确认合并说明包含标记。
3. 检查「发布版本与贡献记账」和 Pages 构建是否成功。机器人核对原帖与初审摘要或 PR 合并记录后，会在原帖写入收录回执。核对回执中的提交、账号和分数，再在共建榜刷新查看。版本对照需在更改讲解时维护，旧版文件在 `docs/history/`。

## 评审时我们看什么？

- **能独立读懂吗？** 不点外链也能说清任务、输入输出和边界。分清题目限制与动画限制。
- **能发现误解吗？** 热身之外，至少有一个能让常见错误方法失败的例子。
- **为什么这样做？** 写明选择依据，动画、变量和代码对应；换一组数还能独立判断。
- **能复现吗？** 提供回放、输入与预期结果。说明使用了哪些来源或 AI 辅助，以及自己如何核对。数学检验不能替代学生的真实反馈。

所有修改都需要审阅。请提交自己有权以本项目 MIT 许可分享的内容。
