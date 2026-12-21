"""Run locally. Keep OAuth credentials out of the repository and terminal."""
import json
import re
import subprocess
import sys
from pathlib import Path

REPO = "J-I-P/remotion-playground"
ENV = "social-youtube"
SCOPES = ["https://www.googleapis.com/auth/youtube." + s for s in ("readonly", "upload")]


def api(path, payload=None, method="POST"):
    args = ["gh", "api", f"repos/{REPO}/environments" + path]
    if payload is not None:
        args += ["-X", method, "--input", "-"]
    result = subprocess.run(args, input=json.dumps(payload) if payload else None,
                            text=True, capture_output=True, check=True)
    return json.loads(result.stdout)


def ensure_environment():
    base = "/" + ENV
    endpoint = base + "/deployment-branch-policies"
    current = api("?per_page=100")
    if current["total_count"] != len(current["environments"]):
        sys.exit("請手動檢查 GitHub Environment。")
    if not any(item["name"].lower() == ENV for item in current["environments"]):
        if input(f"在 {REPO} 建立只允許 main 的 {ENV}？輸入 yes 確認：") != "yes":
            sys.exit("已取消。")
        api(base, {"deployment_branch_policy": {"protected_branches": False,
                                                 "custom_branch_policies": True}}, "PUT")
        api(endpoint, {"name": "main", "type": "branch"})
    policy = api(base).get("deployment_branch_policy") or {}
    if not policy.get("custom_branch_policies"):
        sys.exit("請先將 social-youtube 的 Deployment branches 限制為 main。")
    rules = api(endpoint)
    if rules["total_count"] != 1 or rules["branch_policies"][0]["name"] != "main" or rules["branch_policies"][0].get("type") != "branch":
        sys.exit("請檢查 social-youtube，只允許 main 分支。")


def setup(path):
    from google_auth_oauthlib.flow import InstalledAppFlow
    from google.auth.transport.requests import AuthorizedSession

    if path.resolve().is_relative_to(Path(__file__).resolve().parents[1]):
        sys.exit("請將 OAuth JSON 移到 repo 外再執行。")
    config = json.loads(path.read_text(encoding="utf-8"))["installed"]
    if not config["client_id"].endswith(".apps.googleusercontent.com"):
        sys.exit("請使用 Google 桌面應用程式的 OAuth JSON。")
    config.update(auth_uri="https://accounts.google.com/o/oauth2/v2/auth",
                  token_uri="https://oauth2.googleapis.com/token")
    ensure_environment()
    flow = InstalledAppFlow.from_client_config({"installed": config}, SCOPES,
                                               autogenerate_code_verifier=True)
    creds = flow.run_local_server(host="127.0.0.1", port=0, timeout_seconds=300,
                                  prompt="consent select_account", access_type="offline",
                                  authorization_prompt_message="請在本機瀏覽器完成 Google 授權。",
                                  success_message="Return to the terminal to verify your channel.")
    if not creds.refresh_token or not set(SCOPES).issubset(creds.granted_scopes or creds.scopes or []):
        sys.exit("缺少離線授權或必要權限。")
    response = AuthorizedSession(creds).get("https://www.googleapis.com/youtube/v3/channels",
                                           params={"part": "snippet", "mine": "true"}, timeout=30)
    response.raise_for_status()
    channels = response.json().get("items", [])
    if len(channels) != 1 or not re.fullmatch(r"UC[\w-]{22}", channels[0]["id"], re.ASCII):
        sys.exit("無法確認唯一頻道，請重新選擇帳號。")
    channel = channels[0]
    print("頻道", ascii(channel["snippet"]["title"]) if not channel["snippet"]["title"].isprintable()
          else channel["snippet"]["title"], channel["id"])
    print(f"將新增或覆寫 {REPO} / {ENV} 的三個 secrets 和 ACCOUNT_ID。")
    if input("確認請輸入完整頻道 ID，其他輸入取消：").strip() != channel["id"]:
        sys.exit("未寫入 GitHub。")
    options = ["--repo", REPO, "--env", ENV]
    for name, value in [("CLIENT_ID", config["client_id"]), ("CLIENT_SECRET", config["client_secret"]),
                        ("REFRESH_TOKEN", creds.refresh_token)]:
        subprocess.run(["gh", "secret", "set", name, *options], input=value, text=True, check=True)
    subprocess.run(["gh", "variable", "set", "ACCOUNT_ID", *options, "--body", channel["id"]], check=True)
    print("已設定 YouTube。請先執行預覽，沒有上傳影片。")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("python scripts/setup-youtube.py <Desktop OAuth JSON path>")
    try:
        setup(Path(sys.argv[1]))
    except Exception as error:
        sys.exit(f"設定中斷（{type(error).__name__}）。檢查套件、OAuth、GitHub 權限與環境後重跑，完成前勿上傳。")
