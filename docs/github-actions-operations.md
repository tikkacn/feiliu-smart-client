# GitHub Actions 使用说明

默认分支保留四个 GitHub Actions 工作流。

| 工作流 | 用途 |
| --- | --- |
| `Sync Upstream Stable` | 每 6 小时检查上游正式版，合并版本文件到 `dev` 后立即复查。合并时保留飞流的工作流目录，验证后固定版本标签和源码。未发布版本最多自动尝试 3 次，工作流版本一致时优先重跑失败的任务。冲突、版本校验失败或分发滞后会更新该版本的问题记录。 |
| `Code Checks` | 在合入 `dev` 的 PR 中检查前端、Rust、接口绑定和仓库配置。默认在 Windows 和 Linux 上检查 Rust，手动运行时可加选 macOS 和 Rust 依赖审计。线路分类站源码变更也在这里检查。 |
| `Windows Test Installer` | 客户端相关文件推送到 `dev` 时生成 Windows x64 测试安装包，也可手动生成。安装包在对应运行的 Artifacts 中下载。 |
| `Feiliu Smart Release` | 校验并发布 Windows x64、macOS Intel 和 Apple Silicon 三端正式包。同一版本正式发布后，重跑会跳过上传。指南站和客户端更新清单由 aaPanel 定时同步。 |

## 同步受阻时的处理

同步任务会保留飞流的工作流和专用更新源。遇到版本文件冲突时，只有旧版差异全部属于已知的飞流配置，才会自动套用到上游新配置。依赖锁文件从上游版本重新生成，出现未预期的新增依赖时停止发布。前后端接口文件会从合并后的 Rust 类型重新生成。

订阅流程、线路分组等源码同时被两边修改时，任务会在该版本的 Issue 中列出待处理文件。处理后请保留上游标签对应的提交历史，使用合并提交把改动合入 `dev`。压缩合并会丢失上游提交的祖先关系。包含 `package.json` 或 `src-tauri/tauri.conf.json` 改动的推送会自动复查并启动对应版本的发布。

## Fork 后的配置顺序

1. 在仓库 Actions 设置中确认允许工作流读取仓库内容；发布工作流使用内置 `GITHUB_TOKEN` 上传 Release 资产。
2. 手动运行 `Code Checks`，再运行 `Windows Test Installer` 获取测试安装包。
3. 手动补发正式版本时，在 `Feiliu Smart Release` 中填写已经存在且与客户端版本一致的标签，例如 `v2.5.10`，模式选 `release`。正式发布使用默认分支上的工作流。勾选 `preview` 可构建和校验三端产物，结果留在 Actions。

Apple Silicon 默认申请 ARM 构建机，每两分钟检查一次。连续三次未分配机器，或原生构建提前结束且缺少有效产物时，会启动独立的 Intel 交叉编译。发布使用最先通过检查的产物并核对其版本、源码提交和校验值。

线路分类站通过 aaPanel 管理。教程、软件下载和客户端使用说明见 [飞流客户端指南](https://guide.uutec.net)。
