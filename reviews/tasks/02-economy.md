# 02　数值与经济

范围为成长路径与结算。使用 V0.59.1 的独立副本，游戏为 V0.59.0-test1。先读 [约定](../../AGENTS.md)。

## 准备与执行

按 [运行说明](../../docs/run.md) 配置 Node 24、npm 11 和专项环境。根目录依次运行，安装过本版依赖可跳过 npm ci。试玩另用 npm start。先封存自己的观察，最后才对照历史报告。

```sh
npm ci
npm run doctor
npm run quick
npm run verify
npm run growth
npm run combat
```

定位入口（默认相对 design/v0530/src）为 forge.ts、progression.ts、growthPanel.ts、damage.ts。

## 逐项记录

- [ ] 零档分三条路线记账，检查第四关前后六技能首次可用时点与挤占的攻血投入。
- [ ] 检查星砂恰好足够和少一枚、双击购买、等级 9→10 与 89→90、技能满阶。
- [ ] 逐关对照首杀、重复、死亡回营、重访换赐福的余额与永久格数。
- [ ] 拆算相同输入下攻击与伤害赐福的边际收益，分离暴击、技能倍率和舍入。

## 验收

附上每次尝试前后余额、消费、等级、赐福、耗时、死亡来源，标明脚本或真人。每项标明通过、失败、待复现或未测及原因。正常成长关闭无敌、新档零级，注入状态单列。只给建议，冻结数值与收益。对发现的问题给出最短复现和修复验收方法。按 [模板](../templates/report.md) 输出 `reviews/submissions/02-economy.md`，编号 ECONOMY-001 起。该目录被 Git 忽略，报告由所有者单独收集。
