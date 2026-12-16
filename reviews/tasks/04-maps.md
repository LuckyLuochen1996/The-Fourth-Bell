# 04　关卡与地图

范围为可达性、软锁和重访。使用 V0.59.1 的独立副本，游戏为 V0.59.0-test1。先读 [约定](../../AGENTS.md)。

## 准备与执行

按 [运行说明](../../docs/run.md) 配置 Node 24、npm 11 和专项环境。根目录依次运行，安装过本版依赖可跳过 npm ci。试玩另用 npm start。先封存自己的观察，最后才对照历史报告。

```sh
npm ci
npm run doctor
npm run quick
npm run verify
npm run endings
npm run crown
```

定位入口（默认相对 design/v0530/src）为 atlas.ts、maps.ts、detours.ts、highGround.ts、mechanisms.ts。另执行 npm test -- expedition patrol53，按运行说明复测随机模式。

## 逐项记录

- [ ] 逐关绘制入口、分路、触发器、首领、出口的实际连通关系。
- [ ] 验证双下、下蹲拾取、高台边缘、陷阱复活、离开支路再进入。
- [ ] 复测第三关随机巡迹和远征，区分路线脚本死亡、平台不可达与流程阻断。
- [ ] 检查首次结局后重访终关、遗物条件、两种结局和回营。不能以注入过场代替实际通关。

## 验收

附上关卡坐标、起点状态、控制序列、落点与流程标记。每项标明通过、失败、待复现或未测及原因。正常成长关闭无敌、新档零级，注入状态单列。只给建议，冻结数值与收益。对发现的问题给出最短复现和修复验收方法。按 [模板](../templates/report.md) 输出 `reviews/submissions/04-maps.md`，编号 MAPS-001 起。该目录被 Git 忽略，报告由所有者单独收集。
