# MotionSVG Studio Docker 部署说明

生产入口为 `svg.vorkweb.cn`，宿主机 Nginx 继续反代 `127.0.0.1:3100`，无需修改 Nginx 或 Certbot SSL 配置。

## 服务器目录布局

```text
/srv/motionsvg-studio/
  Dockerfile          # 由 deploy/docker/Dockerfile 审核安装
  compose.yaml        # 由 deploy/docker/compose.yaml 审核安装
  app.env             # 可选：服务端 LLM API Key（对应 .env.example，不进仓库）
  .env                # 自动生成，记录当前运行的 IMAGE_TAG
  current -> releases/<release>
  releases/
```

## 发布原理

1. GitHub Actions（`.github/workflows/deploy.yml`）在推送 `main` 时运行检查、构建，并把约 8MB 的 `release.tgz`（包含 `output/`、`REVISION`、`MANIFEST.json`）通过现有受限 SSH Key 推到服务器。
2. 服务器部署器 `/usr/local/sbin/motionsvg-studio-deploy` 校验文件摘要后，用固定的 `/srv/motionsvg-studio/Dockerfile` 在本地秒级构建 `motionsvg-studio:<commit-sha>` 镜像。
3. 切换 `current` 软链并用 `docker compose up -d --no-build --force-recreate` 启动新容器。
4. 通过宿主机 Nginx 验证 `svg.vorkweb.cn/revision.txt` 返回新提交号；若失败则自动切回上一版镜像并清理失败的发布目录和镜像。
5. 发布成功后自动保留最近 5 个版本（以及 `current` 与 `PREVIOUS`），清理更早的发布目录与本地旧镜像。

## 从 systemd 切换到 Docker（一次性操作）

在服务器上用管理 SSH 执行以下命令：

### 1. 预拉取基础镜像（确保后续秒级构建）

```sh
docker pull node:26-alpine
```

### 2. 安装 Docker 配置与新版部署器

将仓库中的以下 3 个文件上传或同步到服务器并审核安装：

```sh
sudo install -o root -g root -m 644 deploy/docker/Dockerfile /srv/motionsvg-studio/Dockerfile
sudo install -o root -g root -m 644 deploy/docker/compose.yaml /srv/motionsvg-studio/compose.yaml
sudo install -o root -g root -m 755 deploy/automation/deploy-release.py /usr/local/sbin/motionsvg-studio-deploy
```

如果需要在服务端预设大模型密钥，可编辑 `/srv/motionsvg-studio/app.env`（不填也行，空文件即可）：

```sh
sudo touch /srv/motionsvg-studio/app.env
sudo chmod 600 /srv/motionsvg-studio/app.env
```

### 3. 停用旧的 systemd 服务（释放 3100 端口）

```sh
sudo systemctl disable --now motionsvg-studio
```

### 4. 触发一次发布

在 GitHub Actions 中手动触发 `Verify and deploy MotionSVG Studio`（或直接推送本次提交到 `main`），即可自动完成首次 Docker 发布与健康检查。

## 日常检查与手动回滚

查看容器状态与日志：

```sh
docker ps --filter name=motionsvg-studio
docker logs -f --tail 100 motionsvg-studio
```

手工回滚到上一版：

```sh
previous=$(sudo cat /srv/motionsvg-studio/current/PREVIOUS)
prev_sha=$(sudo cat "$previous/REVISION")
sudo ln -sfn "$previous" /srv/motionsvg-studio/current
printf 'IMAGE_TAG=%s\n' "$prev_sha" | sudo tee /srv/motionsvg-studio/.env >/dev/null
sudo docker compose -f /srv/motionsvg-studio/compose.yaml --env-file /srv/motionsvg-studio/.env up -d --no-build --force-recreate
```
