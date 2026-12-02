# GitHub Actions 使用说明

默认分支保留四个 GitHub Actions 工作流。

| 工作流 | 用途 |
| --- | --- |
| `Sync Upstream Stable` | 定期同步 Clash Verge Rev 的正式版本，同步时保留飞流的工作流目录。合并并验证飞流定制后触发对应版本的发布，遇到其他冲突时登记问题。 |
| `Code Checks` | 在合入 `dev` 的 PR 中检查前端、Rust、接口绑定和仓库配置。默认在 Windows 和 Linux 上检查 Rust，手动运行时可加选 macOS 和 Rust 依赖审计。线路分类站源码变更也在这里检查。 |
| `Windows Test Installer` | 客户端相关文件推送到 `dev` 时生成 Windows x64 测试安装包，也可手动生成。安装包在对应运行的 Artifacts 中下载。 |
| `Feiliu Smart Release` | 按版本标签构建并发布 Windows x64、macOS Intel 和 Apple Silicon 正式包。指南站和飞流更新地址由现有分发同步任务更新。 |

## Fork 后的配置顺序

1. 在仓库 Actions 设置中确认允许工作流读取仓库内容；发布工作流使用内置 `GITHUB_TOKEN` 上传 Release 资产。
2. 手动运行 `Code Checks`，再运行 `Windows Test Installer` 获取测试安装包。
3. 手动补发正式版本时，在 `Feiliu Smart Release` 中填写与客户端版本一致的标签，例如 `v2.5.10`。

线路分类站通过 aaPanel 管理。教程、软件下载和客户端使用说明见 [飞流客户端指南](https://guide.uutec.net)。
