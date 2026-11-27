# home-linux 的 SSH 入口（2026-11-23 新建）

## 为什么新建

`home-linux-deepseek` 这条隧道原本只暴露三个 HTTP 服务（`dev` 3081、`mediadl-gw` 8779、`api` 8191），没有 SSH，从 Mac 既进不去也查不了它的 GPU。它的隧道是 **remote-managed（`source: cloudflare`）**，所以可以直接用 API 加 ingress，不必上机器改 `config.yml`。

## 做了什么

| 项 | 值 |
| --- | --- |
| 隧道 | `home-linux-deepseek`（`23bf65fa-b090-44a0-91d2-460059250d6f`），出口 `120.232.254.221` |
| 新增 ingress | `ssh-home.alphanetplus.com` → `ssh://localhost:22`（追加在 404 之前，原三条不动） |
| DNS | `ssh-home.alphanetplus.com` CNAME → `23bf65fa….cfargotunnel.com`，proxied |
| Access 应用 | `ssh-home`（`98435bf5-68ba-4111-813c-bed31548c016`），self_hosted，24h |
| Access 策略 | allow：`wustwangsheng@gmail.com` + service token `img3d-machine`（`0651d47d-…`） |

**回归检查**：改完后 `dev` 仍 401、`api` 仍 200、`mediadl-gw` 仍 401，原服务未受影响。

**原配置备份**：`/tmp/tunnel-before.json`（version 5）。回滚 = 把这份 `config` PUT 回去，再删 DNS 记录与 Access 应用。

## 现在通到哪一步

- 带 service token 走 `cloudflared access ssh` 能穿过 Access、打到 sshd（`Permission denied (publickey,gssapi-keyex,gssapi-with-mic,password)` 是 sshd 的回复，不是 Cloudflare 的）。
- **卡在 SSH 认证**：`root`、`wangsheng`、`deepseek`、`ubuntu`、`ai` 五个用户名全部被拒，`~/.ssh` 里的四把钥匙都不在它的 `authorized_keys` 里。
- 需要：正确的用户名 + 密码，或把我们的公钥写进它的 `authorized_keys`。

## 连法（凭据就绪后）

```sh
export TUNNEL_SERVICE_TOKEN_ID="$IMG3D_ACCESS_CLIENT_ID"
export TUNNEL_SERVICE_TOKEN_SECRET="$IMG3D_ACCESS_CLIENT_SECRET"
ssh -i ~/.ssh/id_rsa \
  -o "ProxyCommand=/Users/wangsheng/.local/bin/cloudflared access ssh --hostname %h" \
  <user>@ssh-home.alphanetplus.com 'hostname; nvidia-smi -L'
```

---

## 2026-11-27 复测：Access 层曾经失效，现已修好

复测时 `cloudflared access ssh` 不再报 sshd 的 `Permission denied`，而是直接弹浏览器登录 —— 说明**连 Access 都没过**。HTTP 探测：带令牌 302，跳转 URL 里的 meta JWT `service_token_status: false`。

两个根因：

1. **vault 里的 `IMG3D_ACCESS_CLIENT_ID` 是已删除的旧令牌**（形如 `59989bad….access`，账号的服务令牌列表里没有它）。所以所有拿它做的 Access 调用其实一直是无凭据的。
2. **服务令牌必须落在单独一条 `non_identity` 策略里。** 把 `{"service_token": …}` 混进一条 `allow` 策略的 `include` 里**不会生效** —— 这正是 11-23 当时「能过 Access」到后来莫名其妙不通的原因：当时的策略形状就不对，只是碰上了别的路径。同账号里能用的应用（`ssh-win`、`ssh-250`）都是两段式：`<name>-human / allow / include.email` + `<name>-machine / non_identity / include.service_token`。

### 修法

| 项 | 值 |
| --- | --- |
| 新建服务令牌 | `ssh-home-agent`（`9f2e0226-…`，8760h；密钥版本已 rotate 到 v2，创建时被调试日志打出来过的那份已失效） |
| 密钥存放 | `~/.config/cloudflared/ssh-home-agent.env`（`chmod 600`，`TUNNEL_SERVICE_TOKEN_ID/SECRET`） |
| 新策略 | `ssh-home-machine`，decision `non_identity`，precedence 2，include 新令牌 + `img3d-machine` |
| 原策略 | `wangsheng and machine token allow` 保留给人工邮箱登录 |

### 验证

- 带令牌 `https://ssh-home.alphanetplus.com` → **200**；不带令牌 → 302。Access 层通了。
- `ssh` 五个用户名（wangsheng / root / ubuntu / deepseek / ai）全部到达 sshd，被 `Permission denied (publickey,gssapi-keyex,gssapi-with-mic,password)` 拒绝。

**所以现在唯一缺的还是凭据**：正确的用户名 + 密码，或把我们的公钥写进那台机器的 `~/.ssh/authorized_keys`。可用的公钥：`~/.ssh/id_ed25519_win_gpst_hostname.pub`、`~/.ssh/id_rsa.pub`、`~/.ssh/id_ed25519_aliyun.pub`、`~/.ssh/wangsheng1991-GitHub.pub`。

### 连法（已写进本机 `~/.ssh/config`）

```sh
ssh home-linux        # ProxyCommand 自己读 ~/.config/cloudflared/ssh-home-agent.env
ssh home-linux 'hostname; nvidia-smi -L'
```
