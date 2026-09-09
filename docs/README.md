# remote-untrusted 开发文档

`remote-untrusted` 是以 **iframe 沙箱（untrusted）** 形态被主项目嵌入的子应用。本目录收录各功能域的实现思路文档。

## 按功能域

| 功能域 | 文档 | 说明 |
| ------ | ---- | ---- |
| app | [跟随主项目外观](./app/跟随主项目外观.md) | Host ↔ iframe 通信协议、背景色/强调色/主题同步、握手生命周期 |
| app | [嵌入防白屏](./app/嵌入防白屏.md) | `embed-pending` 机制：握手前 iframe 透明透出 Host 背景，消除白屏闪烁 |
| app | [外观同步模块拆分](./app/外观同步模块拆分.md) | `applyHostAppearance` 抽取为独立模块、`iframeHostClient.ts` 迁移到 `utils/`、re-export 保持 API 不变 |
| ui | [组件主题层叠对齐](./ui/组件主题层叠对齐.md) | Sheet 重写、z-index 层级、主题边框对齐 |
| ops | [发布部署脚本](./ops/发布部署脚本.md) | dnhyxc-ci 部署脚本与远端配置 |

## 常见排查

| 问题 | 查阅 |
| ---- | ---- |
| iframe 内背景色 / 主题不跟随 Host | [跟随主项目外观 §3.2](./app/跟随主项目外观.md) |
| Dialog 内 Select/Popover 被遮住 | [组件主题层叠对齐 §3.2](./ui/组件主题层叠对齐.md) |
| Sheet 遮罩是黑色不跟随主题 | [组件主题层叠对齐 §4.1](./ui/组件主题层叠对齐.md) |
| 握手超时 / Strict Mode 重复 resolve | [跟随主项目外观 §4.8](./app/跟随主项目外观.md) |
| 部署命令怎么用 | [发布部署脚本 §5](./ops/发布部署脚本.md) |
