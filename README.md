# 词间 Wordgarden

面向英语学习者的英文填字游戏，支持 Excel、Word、文字版 PDF 和纯文本词书导入。

## 功能

- 按单词拆分所有单元格并去重，在线补全中英文释义。
- 每本词书最多 10,000 个词，分组依次练习。
- 保存每本词书的填写进度和已练数量。
- 点击单词标记未掌握，加入下一组优先练习的待复习列表。
- 入门、标准、挑战提示模式，以及检查答案和字母提示。

## 本地运行

这是无需构建的静态网站。在项目根目录执行：

```sh
python -m http.server 5173 --directory dist
```

打开 http://localhost:5173 。请通过 HTTP 运行，文件解析模块和词典资源需要正常的网页加载环境。

## 数据与词典

词书、练习进度保存在访问者当前浏览器的 localStorage 中，不跨设备同步。文件在浏览器内解析。词典优先从本站的 ECDICT 数据查询，缺失项才请求 Free Dictionary API 或 MyMemory；免费接口可能限流。

`dist/vendor/NOTICE.md` 及相邻许可文件记录第三方库和词库来源。`dist/dictionary/metadata.json` 记录词库源文件哈希。扫描版 PDF 和旧版 .doc 不支持。

## 检查

安装 Node.js 后，可以分别运行 `node check.cjs`、`node input-check.cjs`、`node import-check.cjs`、`node progress-check.cjs`、`node dictionary-check.cjs`。

## 部署

将 `dist/` 作为静态站点目录部署。GitHub Pages 使用 `gh-pages` 分支的根目录；`main` 保存完整源代码与测试。
