# 上传到 GitHub 私有仓库

本机交付目录 Fernfall-Nightshift 已经有 Git 初始提交、main、develop 和 v0.59.1 标签。没有配置远端。只上传这一个目录的提交。不要上传原工程、outputs 整个文件夹、.local、签名文件、APK 或测试存档。ZIP 是给其他设备直接解压的备用副本，不含 .git。

## 首选方式 · 网页建仓，PowerShell 推送

1. 登录 [GitHub 新建仓库](https://github.com/new)，选择所有者，名称填写 Fernfall-Nightshift，选择 **Private**。不添加 README、.gitignore 或 License，创建空仓库。[官方建仓说明](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository)
2. 在新仓库网页复制 HTTPS 地址。资源管理器打开交付的 Fernfall-Nightshift 目录，地址栏输入 powershell 并回车。依次执行下列命令。第一条应显示当前目录，第二条应无输出，第三条应显示 v0.59.1，最后一条首次应为空。有差异先核对目录与远端。
   
```powershell
git rev-parse --show-toplevel
git status --short
git tag --points-at HEAD
git remote -v
```

3. 逐行执行。提示时粘贴刚复制的 HTTPS 地址。核对显示的所有者与仓库名，并再次确认网页标为 Private，再执行最后两行。通过系统登录窗口授权，勿把密码、令牌放进网址或聊天。[官方推送说明](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github)

```powershell
$url = Read-Host 'GitHub HTTPS URL'
git remote add origin $url
git remote -v
git push -u origin main
git push origin v0.59.1
```

4. 刷新网页检查 **Private**、README 和 Tags。执行 `git rev-parse HEAD` 与 `git ls-remote origin refs/heads/main refs/tags/v0.59.1`，本次首次发布三处应为同一提交。需要研发分支时再执行 `git push -u origin develop`。审查只用已锁定标签。
5. 如提示 origin 已存在，先检查 git remote -v，不重复添加。若提示远端已有不同历史，不要强推。若提示无权限，检查登录的 GitHub 账号与目标仓库。请勿把仓库临时改为公开。

## 可选方式 · GitHub Desktop

已安装 Desktop 时用 File → Add Local Repository 选交付的本地仓库，Publish repository 时确认 **Keep this code private** 已勾选，再发布。不要与上面的建仓流程重复操作。随后在仓库终端执行 git push origin v0.59.1 并检查网页标签。[官方图文步骤](https://docs.github.com/en/desktop/adding-and-cloning-repositories/adding-an-existing-project-to-github-using-github-desktop)

## 在另一台设备分配任务

优先由你在自己的设备上登录并克隆，给 AI 打开本地副本即可。无需把 GitHub 凭证交给 AI。仅需审查时也可以私下传 ZIP 并核验 SHA-256。第三方云端 AI 可能会接收代码和素材，先确认其数据使用设置与素材许可。个人私有仓库协作者具备写权限，若需只读成员可用组织仓库的 Read 角色，或只分发快照。参见 [个人仓库权限](https://docs.github.com/en/account-and-profile/reference/permission-levels-for-a-personal-account-repository) 和 [组织仓库角色](https://docs.github.com/en/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/repository-roles-for-an-organization)。

```powershell
$url = Read-Host 'GitHub HTTPS URL'
git clone --branch v0.59.1 --single-branch $url FourthBell-Review
Set-Location FourthBell-Review
git rev-parse HEAD
npm.cmd ci
npm.cmd run doctor
npm.cmd run quick
```

标签检出显示 detached HEAD 属正常状态。每台设备只发 [一段角色指令](../reviews/prompts.md)，从仓库根目录打开 AI。首次体验角色先盲玩。报告默认不会自动上传，记得收回 reviews/submissions 内的报告和证据。所有修复先由负责人汇总。
