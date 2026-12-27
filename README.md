# zebsiec 个人博客

基于 [Hugo](https://gohugo.io/) 和 [Stack](https://github.com/CaiJimmy/hugo-theme-stack) 主题的个人博客，推送到 `main` 分支后由 GitHub Actions 自动构建并部署到 GitHub Pages。

- 线上地址：<https://zebsiec.github.io/zebsiecblog.github.io/>
- 主题版本：Stack 4.0.3
- Hugo 版本：0.163.2 extended

## 目录结构

```text
content/
  post/        文章
  page/        归档、搜索、链接页面
assets/
  img/         头像等图片
  scss/        自定义样式（只读保护）
layouts/
  _partials/   自定义模板片段（只读保护脚本）
themes/        站点主题
.github/       自动部署工作流
hugo.toml      站点配置
```

## 写文章

在 `content/post/` 下新建 Markdown 文件：

```markdown
+++
date = '2026-06-18T16:16:16+08:00'
draft = false
title = '文章标题'
+++

正文内容
```

## 本地预览

安装 Hugo Extended 0.163.2 或更高版本，并确保 `hugo` 在 `PATH` 中：

```powershell
hugo server -D
```

## 只读保护

网站文章启用了阅读层面的保护，防止普通访客直接另存或打印文章：

- `assets/scss/custom.scss`：禁止选中正文，打印时只显示提示文字。
- `layouts/_partials/footer/custom.html`：禁止正文右键菜单、复制、拖拽，并拦截 Ctrl/Cmd+S 和 Ctrl/Cmd+P。

说明：静态网页的内容最终会发送到浏览器，这些措施只能阻止普通操作，无法防止截图、录屏、浏览器开发者工具或查看网页源代码。
