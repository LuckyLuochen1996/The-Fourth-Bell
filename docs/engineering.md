# 工程地图

唯一运行源码在 [design/v0530/src](../design/v0530/src)。从 main.ts 看启动与输入，沿实际调用定位，避免拿历史常量推断运行结果。

|关注点|入口与交叉验证|
|---|---|
|运行与展示|main.ts、view.ts、mobile.ts，结合 controls.cjs 与 checks/live.cjs|
|动作与伤害|combat.ts、contact043.ts、damage.ts、castInput.ts、actors.ts、fx.ts，从输入、触发帧、判定到受击逐层对照|
|地图与事件|atlas.ts、maps.ts、detours.ts、highGround.ts、mechanisms.ts、hazards.ts，结合各区域文件和 expedition.ts|
|成长与结算|forge.ts、progression.ts、growthPanel.ts、workshop.ts，检索 payouts、giftFactor、powerRatio 的调用方|
|剧情与存档|chronicle.ts、finale.ts、journal.ts、crossing.ts、legacy.cjs。核对重访、迁移、重复领取|
|美术与声音|art.ts、dot/、各区域 Art 文件、audio.ts、chapterMusic.ts、score.ts、dragonSound.ts|
|原生壳|android/app/src/main 下清单、Java 与资源。验证切后台、返回、恢复和离线加载|

## 数据边界

在隔离浏览器内搜索 fourth050. 和 fourth050.sample.，检查普通档、样例档分离。#collection 样例的 300 星砂不计入经济。追踪 fernfall.ember.v1 主记录、.bak 和 .recovery. 时间戳记录，结合 fernfall.crossing.1 与 fernfall.campaign.1 检查跨关、分支与回营。以代码拼接后的完整键为准。旧档无技能字段时按旧武器阶位迁移，检查重复加载不增加收益、非法技能链与未过关赐福被识别。不要清空日常浏览器存储。

## 构建与测试依赖

[统一入口](../scripts/run.cjs) 切到运行目录，清空外部 NODE_PATH，按模板与 28 张 PNG 还原 art-assets.js，复制 voices.js。build.cjs 打包离线页和安卓资源，逐项比对 [SHA-256 清单](../scripts/baseline.json)。脚本只为复核基线设计，改源码后指纹应报差异。后续批准修复时另行验收新指纹。

根 tests/ 与运行目录 checks/ 保留相对路径。design/pre0501/src 是生成旧档需要的代码，design/v0530/design/V0.38-tests/earned.json 是高地测试输入，fixtures/blade-nine.json 为终关测试输入。evidence/ 是历史快照。脚本产生的 HTML、图片、日志和本地签名都不应提交。
