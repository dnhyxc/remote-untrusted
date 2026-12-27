# remote-untrusted

演示 Host **untrusted（iframe 沙箱）** 子应用：功能对齐 [`remote-react-shadcn`](../remote-react-shadcn)（Tooltip / Popover / Dialog / Select / Sheet + 内存多路由 + Host Toast），但不走 Module Federation。

| registry 字段 | 值 |
|---|---|
| `trust` | `untrusted` |
| `iframeUrl` | `http://127.0.0.1:9012/` |
| `entry` | 占位（不 loadRemote） |
| `injectRoute` + `menu` | 上架后进 `/untrusted-demo`，Host 渲染 iframe |

## 开发

```bash
pnpm install
pnpm dev   # http://127.0.0.1:9012/
```

本机总目录：`../preview-hub`（http://127.0.0.1:8999/）。改预览地址时同步 `preview-hub/src/catalog.ts`。

- 独立打开：Home → 说明页 / 插件页（同 shadcn 实验室）
- Host 嵌入：握手后默认进 `/info`；「Host Toast」走 `ui.showToast` RPC
- **样式跟随 Host**：`init` / `appearance` 下发 `--background` / `--brand-accent` 等 token，切换主题或强调色后 iframe 热更新
