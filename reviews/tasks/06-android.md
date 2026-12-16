# 06　安卓与性能

范围为安装、触控和生命周期。使用 V0.59.1 的独立副本，游戏为 V0.59.0-test1。先读 [约定](../../AGENTS.md)。

## 准备与执行

按 [运行说明](../../docs/run.md) 配置 Node 24、npm 11 和专项环境。根目录依次运行，安装过本版依赖可跳过 npm ci。试玩另用 npm start。先封存自己的观察，最后才对照历史报告。

```sh
npm ci
npm run doctor
npm run quick
npm run verify
npm run mobile
npm run performance
npm run audio
npm run android
```

定位入口（默认相对 design/v0530/src）为 mobile.ts、main.ts、android/app/src/main（运行目录）、scripts/android.cjs（根目录）。

## 逐项记录

- [ ] 记录浏览器模拟与真实设备两套环境。使用独立包名构建验签，仅在获准测试机安装。
- [ ] 横屏多指移动、跳跃、攻击同时按下，滑出按钮后锁屏再恢复，检查卡键与安全区。
- [ ] 飞行模式冷启、应用切换、耳机、音频焦点和进程回收后核对音画和存档。
- [ ] 记录营地、密集战斗、终关的帧间隔、内存与温度趋势。没有 SDK 或设备时保留已完成项。

## 验收

附上机型、系统、WebView、包名、测试时长、帧间隔 P95、崩溃与复现证据。每项标明通过、失败、待复现或未测及原因。正常成长关闭无敌、新档零级，注入状态单列。只给建议，冻结数值与收益。对发现的问题给出最短复现和修复验收方法。按 [模板](../templates/report.md) 输出 `reviews/submissions/06-android.md`，编号 ANDROID-001 起。该目录被 Git 忽略，报告由所有者单独收集。
