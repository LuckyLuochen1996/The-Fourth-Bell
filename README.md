# 第四声钟 · The Fourth Bell

**协作版 V0.59.1**　｜　游戏基线 V0.59.0-test1　｜　当前任务为独立审查和真机取样

巡卫在夜班出发寻找没有报到的末班车。十个地区串起一次横版动作冒险，玩家用巡卫枪和月刃应对怪物，探索分路，带回星砂并决定如何成长。项目旧名《苔林巡卫 · 夜班》，仓库名 Fernfall-Nightshift。

[项目现状](开发进展表.md) · [启动和复测](docs/run.md) · [八份任务书](reviews/README.md) · [架构与存档](docs/engineering.md) · [设计与关卡](docs/design.md) · [剧情定稿，含剧透](docs/story.md) · [素材与发行](docs/release.md)

![实测十关开场，横屏模拟](evidence/field-grid.jpg)

## 在干净副本中开始

从仓库根目录运行，使用 Node.js 24、npm 11。首次安装依赖需联网或有完整缓存。无需原作者的磁盘、全局 NODE_PATH、安卓 SDK 或玩家存档即可运行桌面核心测试。Windows 若拦截 npm.ps1，可使用 npm.cmd。

```sh
npm ci
npm run doctor
npm run quick
npm run verify
npm start
```

打开 [本机试玩](http://127.0.0.1:4173/)。服务仅绑定本机，Ctrl+C 停止。也可直接打开构建后的 `design/v0530/Fourth.html`。普通档从零开始。想快速看技能界面，可从营地遗物陈列切换到独立样例档。不要把样例收入计入普通档。

`npm run verify` 依次执行类型检查、构建、原版指纹比对、50 组回归和战斗专项。浏览器自动化另见 [运行指南](docs/run.md)。第一次复核务必保留失败输出，记录 commit、设备、随机种子、是否无敌、存档来源。测试报告放在仓库外或被忽略的 `reviews/submissions/`。

## 接手顺序

1. 阅读 [AGENTS.md](AGENTS.md) 和 [开发进展表](开发进展表.md)。各设备锁定同一个提交或 `v0.59.1` 标签。
2. 领取 [一个角色](reviews/README.md)，在独立副本运行其测试。先记录首次观察，再读历史运行证据。发现故障先最小化复现。
3. 使用 [报告模板](reviews/templates/report.md) 写结论。首轮不改游戏、不合并、不发布。未发现问题也要写明覆盖范围与未测范围。

`design/v0530` 是唯一当前运行目录，目录名保留了开发起点。`design/pre0501/src` 只生成旧档。`tests` 与当前目录的 `checks` 共同构成新版回归。构建用 PNG 在 `assets`，16 张 WebP 在当前运行目录，音色库在根目录。`scripts/baseline.json` 来自用户现有试玩工程和已验签 APK。禁止为消除差异而重新生成基线。

本项目为非公开审查资料。不得公开仓库、转发素材、签名密钥或个人数据。

[私有仓库上传指南](docs/github.md) · [复制审查指令](reviews/prompts.md) · [本轮核验记录](docs/validation.md)
