# 08　商业与发行

范围为授权、隐私和发布阻断。使用 V0.59.1 的独立副本，游戏为 V0.59.0-test1。先读 [约定](../../AGENTS.md)。

## 准备与执行

按 [运行说明](../../docs/run.md) 配置 Node 24、npm 11 和专项环境。根目录依次运行，安装过本版依赖可跳过 npm ci。试玩另用 npm start。先封存自己的观察，最后才对照历史报告。

```sh
npm ci
npm run doctor
npm run quick
npm run verify
npm run build
npm run mobile
```

定位入口（默认相对 design/v0530/src）为 docs/release.md、licenses/、package-lock.json、design/v0530/android/app/src/main。

## 逐项记录

- [ ] 按实际打包内容逐一登记源码库、画面、声音和字体，缺凭证的标为待核。
- [ ] 对照清单权限、离线行为与存档位置，列出隐私说明和删除存档流程需澄清处。
- [ ] 检查标题、旧名称、版本号、内测标识、截图与当前玩法的一致性。
- [ ] 根据目标商店官方资料列明日期和链接。未定平台分开说明，禁止上传或提交审核。

## 验收

附上路径、证据、待补材料、阻断程度、责任人和复核条件。每项标明通过、失败、待复现或未测及原因。正常成长关闭无敌、新档零级，注入状态单列。只给建议，冻结数值与收益。对发现的问题给出最短复现和修复验收方法。按 [模板](../templates/report.md) 输出 `reviews/submissions/08-release.md`，编号 RELEASE-001 起。该目录被 Git 忽略，报告由所有者单独收集。
