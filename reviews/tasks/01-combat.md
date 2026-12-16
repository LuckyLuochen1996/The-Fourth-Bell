# 01　战斗与操作

范围为输入、判定和读招。使用 V0.59.1 的独立副本，游戏为 V0.59.0-test1。先读 [约定](../../AGENTS.md)。

## 准备与执行

按 [运行说明](../../docs/run.md) 配置 Node 24、npm 11 和专项环境。根目录依次运行，安装过本版依赖可跳过 npm ci。试玩另用 npm start。先封存自己的观察，最后才对照历史报告。

```sh
npm ci
npm run doctor
npm run quick
npm run verify
npm run combat
npm run browser
```

定位入口（默认相对 design/v0530/src）为 combat.ts、contact043.ts、castInput.ts、actors.ts。

## 逐项记录

- [ ] 站立、行走、转身、起跳、落地逐帧核对收刀、拔刀、判定和残影。
- [ ] 长按、连点、技能打断、翻滚后抢按各录一段，比较连续三击间隔与空挥。
- [ ] 分别用枪刀测试贴身、背向、多目标、平台边缘，追踪重复受击、穿透和异常无敌。
- [ ] 抽查狼、执幕人和巨龙的起手与命中时点，区分死亡原因与读招观感。

## 验收

附上输入序列、逻辑帧、命中对象、伤害和录像时间码。每项标明通过、失败、待复现或未测及原因。正常成长关闭无敌、新档零级，注入状态单列。只给建议，冻结数值与收益。对发现的问题给出最短复现和修复验收方法。按 [模板](../templates/report.md) 输出 `reviews/submissions/01-combat.md`，编号 COMBAT-001 起。该目录被 Git 忽略，报告由所有者单独收集。
