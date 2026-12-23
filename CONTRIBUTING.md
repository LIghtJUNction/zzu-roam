# Contributing to ZZU Roam / 漫游郑大

本项目是非官方校园 WebGL 2 游戏。欢迎改进导航、飞行轨迹、性能、输入适配、无障碍与场景表现；请保留场景的近似建模说明。

## Local development

静态文件无需 npm 依赖。需 Node.js 20+，运行本地服务时使用 Python 3：

```sh
npm test
npm start
```

本地服务绑定 127.0.0.1:8080，打开浏览器验证后用 Ctrl+C 停止。测试脚本等价于 `node --test tests/*.test.js`。涉及可见渲染、移动或多点触控的变更，还应实际体验对应的步行、自由飞行、航线接管或穿环模式，并分别检查手机和桌面画质。

## Review evidence

提供浏览器/系统、WebGL 2/GPU、画质档位、实际渲染分辨率和复现路线；记录场景、具体操作和预期结果。区分单元测试、浏览器实机视觉、性能测量与未验证的行为。使用合成测试数据；本游戏地图不作真实飞行或安全导航依据。保持校园非官方属性，尊重图像、声音和其他第三方授权。


## Contribution workflow

Search existing issues and PRs, then submit a focused branch from the default branch. Use the account's shared issue and pull-request templates. Describe the intended change, a practical reproduction, actual checks and what remains unverified. Security-sensitive details should go through a private vulnerability-reporting channel if enabled or directly to a maintainer privately. Keep credentials, personal content and unrelated changes out of the patch.

Contributions must be yours to submit, compatible with the existing [MIT license](LICENSE), and preserve applicable notices. Human and AI-assisted changes use the same evidence and review standard.
