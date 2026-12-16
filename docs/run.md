# 从新电脑复测

使用独立目录，先读根目录 AGENTS.md。Git 用户执行 `git rev-parse HEAD` 和 `git status --short`。ZIP 用户记录压缩包哈希。以下命令在含 package-lock.json 的根目录逐行执行，上一步失败先保存日志。首次体验组先执行安装和 npm start，再做自动化。

```sh
node -v
npm -v
npm ci
npm run doctor
npm run quick
npm run verify
```

以 Node 24 和 npm 11 为准。Windows 可将 npm 替换为 npm.cmd。不要跳过可选平台依赖。安装需要 npm 网络或完整缓存。doctor 显示依赖解析路径及浏览器选择，无法证明浏览器已安装。quick 应通过 chain 和 progression，verify 应出现 PASS baseline、PASS 50/50 并以战斗四项成功结束。以进程退出码为准。每个脚本限时 600 秒。不要在同一副本并发运行。日志在 `reports/命令名/`，重跑前另存。完成后检查 git status。

## 桌面试玩与浏览器

`npm start` 重新构建并监听 [本机](http://127.0.0.1:4173/)，使用独立浏览器配置。Ctrl+C 关闭。端口冲突时可打开 design/v0530/Fourth.html，文件协议的存档可能独立。页面可离线运行。Windows 默认探测 Edge。如无 Edge 或要统一 Chromium，先运行 `npx playwright install chromium`，PowerShell 执行 `$env:BELL_BROWSER='chromium'`，macOS/Linux 用 `export BELL_BROWSER=chromium`。Linux 需具备浏览器系统库。不要将开发电脑的 node_modules 拷至其他系统。

|根目录命令|覆盖与边界|
|---|---|
|npm run check / npm run build|分别检查类型或生成离线页及安卓资源并核对锁定指纹。差异先查版本、换行与依赖|
|npm test|仅跑 50 项清单。详见 scripts/regression.json|
|npm run combat|连击、十关行为、冷却与成长|
|npm run growth|刀、枪、混合各至第四关，查看 campaign.cjs.log 末尾各路线 END|
|npm run routes -- gun|单路线十关长测，可换 mixed 或 blade。未达十关即失败，记录最后一次死亡和投入|
|npm run crown|第九关测试档续跑终关，不能证明从零通关|
|npm run browser|浏览器输入、成长、旧档|
|npm run visuals|动作、场景、图版与横屏，需人工看图|
|npm run endings|流程模拟与结局，包含注入|
|npm run audio|音频恢复，需人工听感补验|
|npm run performance|短时帧间隔与堆采样，录制依赖 Playwright 的 ffmpeg，缺失时执行 npx playwright install ffmpeg|
|npm run mobile|安卓资源的浏览器模拟，不需要 SDK|
|npm run android|独立本地复核包，需 JDK 与 SDK|

### 重放随机故障

仅巡迹和远征默认预载种子 20261216。其他脚本与游戏保留各自随机性。PowerShell 示例，每次保存 reports/test 中的日志。

```powershell
npm test -- expedition patrol53
$env:BELL_SEED='random'
npm test -- expedition patrol53
$env:BELL_SEED='1'
npm test -- expedition patrol53
Remove-Item Env:BELL_SEED
```

记录 seed、次数、关卡、剩余血量、是否超时。随机失败无法由事后指定种子还原。不要通过删除断言或放宽判定让测试变绿。

### 安卓复核

配置 JAVA_HOME 指向 JDK 17、ANDROID_HOME 指向带 platforms/android-34 与 build-tools/34.0.0 的 SDK 根目录。运行 npm run android，要求签名和对齐检查成功。输出 .local/android-*/Review.apk，包名 com.fernfall.fourthbell.audit。首次生成本机复核密钥，切勿分发 .local。不同设备自行构建的密钥不同。请在隔离测试设备安装，不覆盖已有应用。原内测签名、正式密钥和个人存档均不提供。真机记录见 [发行检查](release.md)。

若失败，先记录系统、CPU、Node/npm、首条错误、剩余空间和基线版本。不要执行 npm audit fix。浏览器缺失时仍可做静态与核心回归。
