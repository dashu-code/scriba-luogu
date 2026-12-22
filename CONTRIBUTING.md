# 第一次参与 Scriba

你不必懂 Git，也不必比作者更会做题。**能告诉我们哪一句没讲明白，就很有价值。**

## 1. 只想试一试

打开[精讲页面](https://dashu-code.github.io/scriba-luogu/)，先独立做一次「换数自测」，再回看动画。

1. 在不理解的那一步点「这一步没看懂」，写下疑问并点「保存并预览」。例如：“我知道 3 − 1 = 2，可是为什么橙色还停在 3？”
2. **没有 GitHub 账号**：点「复制给朋友」，粘贴到聊天里发给邀请你的人。内容包含题号、数列和能还原这一步的链接。
3. **有 GitHub 账号**：点「去 GitHub 提交」，检查标题和内容，按 GitHub 页面上的提交按钮。若登录后没有带上正文，可回到「贡献记录」复制草稿，到[反馈入口](https://github.com/dashu-code/scriba-luogu/issues/new/choose)粘贴。别把个人信息发到公开页面。

打开链接本身不会自动创建 Issue。别人已经提过同一个问题？直接在原 Issue 补充你的思路。

## 2. 贡献更好的教学样例

进「教学评审」选一个误解，填数列，点「对照验证」。别只追求更大的数。好的例子能指出错误方法在哪一步、为什么会错。点击「分享例子」，按上面的方法发送。

## 3. 修改文字、程序或动画

先在 [Issues](https://github.com/dashu-code/scriba-luogu/issues) 说明想改哪里，避免重复工作。Fork 到自己的账号，修改一个分支，再向 `main` 发 Pull Request；无需原仓库写权限。只想改一句话但不方便构建？把原句和改写直接发到 Issue 里即可。

| 文件 | 修改内容 |
| --- | --- |
| `src/index.html` | 题意、输入输出、约束及页面结构 |
| `src/lesson.js`、`src/lesson.json` | 逐步讲解、误解对照、自测选项和反馈 |
| `src/trace.js`、`src/P1115.cpp` | 动画状态、独立枚举、可编译参考解法 |
| `src/class.js`、`src/panel.js`、`src/community.js` | 课堂、评审、回放和分享 |
| `src/class.css`、`src/theme.css` | 布局和视觉样式 |

构建仅需 Node.js，无需 API 密钥。建议 Node.js 22 或更高版本；编译测试需要支持 C++17 的 g++。运行：

```sh
node build.cjs
node build.cjs --check
node test/verify.cjs
```

打开 `docs/index.html` 试一遍修改。涉及交互时，安装本地测试依赖后运行浏览器检查（默认使用已安装的 Microsoft Edge；设置 `BROWSER_CHANNEL=chrome` 可选已安装的 Chrome）。

```sh
npm install --no-save --package-lock=false playwright-core
node test/edge.cjs
```

提交 `src` 和重新生成的 `docs/index.html`，不要只改生成文件。说明你修的是哪处学习障碍、用哪个例子验证、实际跑了哪些检查。不要提交依赖目录、可执行文件、个人记录或未授权内容。Fork 若要单独部署，请把 `src/community.js` 的仓库和网页地址换成自己的。

## 评审时我们看什么？

- **能独立读懂吗？** 不点外链也能说清任务、输入输出和边界。分清题目限制与动画限制。
- **能发现误解吗？** 热身之外，至少有一个能让常见错误方法失败的例子。
- **为什么这样做？** 写明选择依据，动画、变量和代码对应；换一组数还能独立判断。
- **能复现吗？** 提供回放、输入与预期结果。说明使用了哪些来源或 AI 辅助，以及自己如何核对。数学检验不能替代学生的真实反馈。

所有修改都需要审阅。请提交自己有权以本项目 MIT 许可分享的内容。
