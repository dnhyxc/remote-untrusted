# app 功能域

子应用与主项目（Host）的集成：iframe 沙箱通信协议、外观同步（背景色 / 强调色 / 主题）、握手生命周期。

## 专题文档

| 文档 | 说明 |
| ---- | ---- |
| [跟随主项目外观](./跟随主项目外观.md) | postMessage 通信协议、applyHostAppearance 外观同步、AbortSignal 握手生命周期、styles.css token 字面量化 |
| [嵌入防白屏](./嵌入防白屏.md) | `embed-pending` 机制：握手前 iframe 透明透出 Host 背景，消除白屏闪烁 |
