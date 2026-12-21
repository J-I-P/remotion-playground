"""Provision a user-owned GitHub Project using the user's local gh session."""
import argparse
import json
import subprocess
import sys

TITLE = "YPinLab Video Production"
STAGES = "待選題 待製作 製作中 待審核 待修正 影片庫存 準備發布 待確認 已排程 已發布 發布異常".split()
PLATFORM = "未啟用 待發布 私人測試 已排程 已發布 異常".split()
FIELDS = {"系列": "TEXT", "Composition": "TEXT", "製作 PR": "TEXT", "預覽": "TEXT",
          "預計發布日": "DATE", "優先度": ["高", "中", "低"],
          **dict.fromkeys(["YouTube", "Instagram", "Threads"], PLATFORM)}
VIEWS = {"製作看板": ("BOARD", ""), "影片庫存": ("TABLE", "status:影片庫存"),
         "發布排程": ("ROADMAP", ""), "主題資料庫": ("TABLE", ""),
         "發布異常": ("TABLE", "status:發布異常")}


def gql(query, **variables):
    result = subprocess.run(["gh", "api", "graphql", "--input", "-"],
                            input=json.dumps(dict(query=query, variables=variables)).encode(),
                            stdout=subprocess.PIPE, check=True)
    return json.loads(result.stdout)["data"]


def mutate(name, selection, /, **values):
    kind = name[0].upper() + name[1:] + "Input"
    return gql(f"mutation($input:{kind}!){{{name}(input:$input){{{selection}}}}}",
               input=values)[name]


def options(names):
    return [dict(name=name, color=("RED" if name in ("高", "發布異常", "異常", "待修正")
                                  else "GREEN" if name in ("已發布", "影片庫存") else "BLUE"),
                 description=name) for name in names]


def project(resume=None):
    data = gql('''{viewer{login} repository(owner:"J-I-P",name:"remotion-playground"){id}
      user(login:"J-I-P"){id projectsV2(first:100){pageInfo{hasNextPage}
        nodes{id number title closed repositories(first:100){nodes{id}}}}}}''')
    if data["viewer"]["login"].lower() != "j-i-p":
        sys.exit("請使用 J-I-P 帳號。")
    repo = data["repository"]["id"]
    user = data["user"]
    listing = user["projectsV2"]
    matches = [p for p in listing["nodes"] if p["title"] == TITLE]
    if listing["pageInfo"]["hasNextPage"] or len(matches) > 1:
        sys.exit("無法唯一識別 Project，請檢查同名項目或分頁。")
    if resume is not None and (not matches or matches[0]["number"] != resume):
        sys.exit("指定看板與現有名稱不符，未建立或修改任何 Project。")
    if not matches:
        return mutate("createProjectV2", "projectV2{id}", title=TITLE,
                      ownerId=user["id"], repositoryId=repo)["projectV2"]["id"]
    p = matches[0]
    if p["closed"] or [r["id"] for r in p["repositories"]["nodes"]] != [repo]:
        sys.exit("同名 Project 已關閉或關聯的 repo 不符，未修改。")
    return p["id"]


def inspect(pid):
    return gql('''query($id:ID!){node(id:$id){... on ProjectV2{
      url items(first:1){totalCount}
      fields(first:100){nodes{... on ProjectV2FieldCommon{id name dataType}
        ... on ProjectV2SingleSelectField{options{name}}}}
      views(first:50){nodes{id name layout filter}}
    }}}''', id=pid)["node"]


def configure(pid, state, verify=False):
    fields = {f["name"]: f for f in state["fields"]["nodes"] if f}
    status = fields["Status"]
    current = [o["name"] for o in status["options"]]
    if current != STAGES:
        if verify or state["items"]["totalCount"] or [n.lower() for n in current] != ["todo", "in progress", "done"]:
            sys.exit("Status 已自訂或已有卡片，保留原設定，請人工核對。")
        mutate("updateProjectV2Field", "clientMutationId", fieldId=status["id"],
               singleSelectOptions=options(STAGES))
    for name, spec in FIELDS.items():
        kind = spec if isinstance(spec, str) else "SINGLE_SELECT"
        if name in fields:
            field = fields[name]
            if field["dataType"] != kind or (isinstance(spec, list) and
                    [o["name"] for o in field["options"]] != spec):
                sys.exit("請檢查欄位 " + name)
        elif verify:
            sys.exit("缺少欄位 " + name)
        else:
            extra = {} if isinstance(spec, str) else {"singleSelectOptions": options(spec)}
            mutate("createProjectV2Field", "clientMutationId", projectId=pid,
                   name=name, dataType=kind, **extra)
    views = {v["name"]: v for v in state["views"]["nodes"]}
    for name, (layout, query) in VIEWS.items():
        if name not in views:
            if verify:
                sys.exit("缺少視圖 " + name)
            view = mutate("createProjectV2View", "projectV2View{id}", projectId=pid,
                          name=name, layout=layout + "_LAYOUT")["projectV2View"]
            if query:
                mutate("updateProjectV2View", "clientMutationId", viewId=view["id"], filter=query)
        elif views[name]["layout"] != layout + "_LAYOUT" or (query and views[name]["filter"] != query):
            sys.exit("請核對視圖 " + name + " 的版面與篩選 " + query)


if __name__ == "__main__":
    try:
        parser = argparse.ArgumentParser()
        parser.add_argument("--resume", type=int, help="只繼續指定編號的既有 Project")
        pid = project(parser.parse_args().resume)
        state = inspect(pid)
        print(state["url"])
        configure(pid, state)
        configure(pid, inspect(pid), verify=True)
        print("已核對欄位及視圖。請在發布排程選取預計發布日。")
    except subprocess.CalledProcessError:
        sys.exit("GitHub API 未完成，請檢查 gh 的 project 權限後重試。")
