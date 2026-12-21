import runpy
import unittest
from pathlib import Path
from unittest.mock import patch

setup = runpy.run_path(str(Path(__file__).with_name("setup-video-project.py")))
module = setup["configure"].__globals__


class ProjectTest(unittest.TestCase):
    def test_resume_without_matching_project_never_creates(self):
        data = dict(viewer=dict(login="J-I-P"), repository=dict(id="repo"),
                    user=dict(projectsV2=dict(pageInfo=dict(hasNextPage=False), nodes=[])))
        with patch.dict(module, gql=lambda query: data), self.assertRaises(SystemExit):
            setup["project"](8)

    def test_resume_after_status_and_repeat(self):
        status = dict(name="Status", options=setup["options"](setup["STAGES"]))
        state = dict(fields=dict(nodes=[status]), views=dict(nodes=[]), items=dict(totalCount=0))
        calls = []

        def graphql(query, **variables):
            values = variables["input"]
            op = query.split("!){")[1].split("(")[0]
            calls.append(op)
            self.assertEqual(values["projectId"] if "projectId" in values else "pid", "pid")
            if op == "createProjectV2Field":
                state["fields"]["nodes"].append(dict(name=values["name"], dataType=values["dataType"],
                                                    options=values.get("singleSelectOptions")))
            elif op == "createProjectV2View":
                view = dict(id=values["name"], name=values["name"], layout=values["layout"])
                state["views"]["nodes"].append(view)
                return {op: {"projectV2View": view}}
            elif op == "updateProjectV2View":
                view = state["views"]["nodes"][-1]
                self.assertEqual(values["viewId"], view["id"])
                view["filter"] = values["filter"]
            else:
                self.fail(op)
            return {op: {}}

        with patch.dict(module, gql=graphql):
            setup["configure"]("pid", state)
            self.assertEqual(calls.count("createProjectV2Field"), 9)
            self.assertEqual(calls.count("createProjectV2View"), 5)
            calls.clear()
            setup["configure"]("pid", state)
            setup["configure"]("pid", state, verify=True)
            self.assertEqual(calls, [])


if __name__ == "__main__":
    unittest.main()
