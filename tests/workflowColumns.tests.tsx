/* eslint-disable @typescript-eslint/no-floating-promises */
import assert from "node:assert";
import test from "node:test";

import type { ExplorerColumn } from "@mat3ra/cove/dist/mui-composed/components/entity-explorer";
import JSONSchemasInterface from "@mat3ra/esse/dist/js/esse/JSONSchemasInterface";
import esseSchemas from "@mat3ra/esse/dist/js/schemas.json";
import type { WorkflowSchema } from "@mat3ra/esse/dist/js/types";
import { ApplicationRegistry, WorkflowStandata } from "@mat3ra/standata";
import StandataDriver from "@mat3ra/standata/dist/js/StandataDriver";

import { WORKFLOW_COLUMNS } from "../src/components/explorer";
import { createWorkflowFromConfig } from "../src/utils/workflowConfig";

JSONSchemasInterface.setSchemas(esseSchemas as any);
ApplicationRegistry.setDriver(new StandataDriver());

const standataWorkflows = new WorkflowStandata().getAll() as unknown as WorkflowSchema[];
const workflowConfig: WorkflowSchema = {
    ...standataWorkflows.find(({ subworkflows }) => subworkflows.length > 1)!,
    properties: ["band_structure", "total_energy"],
    tags: ["first", "second"],
    description: "A test workflow",
};

const columns = Object.values<ExplorerColumn<WorkflowSchema>>(WORKFLOW_COLUMNS);

const getValues = (workflow: WorkflowSchema) =>
    Object.fromEntries(columns.map(({ id, value }) => [id, value?.(workflow)]));

test("WORKFLOW_COLUMNS shows the fields of a plain workflow", () => {
    const [{ application }] = workflowConfig.subworkflows;
    const values = getValues(workflowConfig);

    assert.strictEqual(values.name, workflowConfig.name);
    assert.ok(values.usedApplication?.split(", ").includes(application.name));
    assert.ok(values.applicationsVersion?.split(", ").includes(application.version));
    assert.strictEqual(values.properties, "Band structure, Total energy");
    assert.strictEqual(
        values.subworkflows,
        workflowConfig.subworkflows.map(({ name }) => name).join(", "),
    );
    assert.strictEqual(values.tags, "first, second");
    assert.strictEqual(values.description, "A test workflow");
});

test("WORKFLOW_COLUMNS shows the same for an instance of wode's Workflow", () => {
    assert.deepStrictEqual(
        getValues(createWorkflowFromConfig(workflowConfig)),
        getValues(workflowConfig),
    );
});

test("WORKFLOW_COLUMNS names a workflow that has no name", () => {
    assert.strictEqual(getValues({ ...workflowConfig, name: "" }).name, "Untitled workflow");
});

test("WORKFLOW_COLUMNS keeps the ids the users' saved columns refer to", () => {
    assert.deepStrictEqual(
        columns.map(({ id }) => id),
        [
            "entityIcon",
            "name",
            "usedApplication",
            "applicationsVersion",
            "properties",
            "subworkflows",
            "tags",
            "description",
        ],
    );
});

test("an app picks a column by its name, and replaces one in its place", () => {
    const icon = { ...WORKFLOW_COLUMNS.icon, width: 50 };
    const [firstColumn, ...otherColumns] = Object.values({ ...WORKFLOW_COLUMNS, icon });

    assert.strictEqual(WORKFLOW_COLUMNS.applications.id, "usedApplication");
    assert.strictEqual(firstColumn, icon);
    assert.deepStrictEqual(otherColumns, columns.slice(1));
});

/** What MongoDB returns for a projection of these paths. */
function pickFields(document: any, paths: string[]): any {
    if (Array.isArray(document)) {
        return document.map((item) => pickFields(item, paths));
    }

    const names = [...new Set(paths.map((path) => path.split(".")[0]))];

    return Object.fromEntries(
        names
            .filter((name) => name in document)
            .map((name) => {
                const nestedPaths = paths
                    .filter((path) => path.startsWith(`${name}.`))
                    .map((path) => path.slice(name.length + 1));
                const isWhole = paths.includes(name);

                return [name, isWhole ? document[name] : pickFields(document[name], nestedPaths)];
            }),
    );
}

test("WORKFLOW_COLUMNS shows the same for a workflow with only the fields of the column", () => {
    const otherWorkflow = standataWorkflows.find(
        ({ subworkflows: [{ application }] }) =>
            application.name !== workflowConfig.subworkflows[0].application.name,
    )!;
    const nestedWorkflow = { ...otherWorkflow, workflows: [{ ...otherWorkflow, workflows: [] }] };
    const workflow = { ...workflowConfig, workflows: [nestedWorkflow] };

    columns.forEach(({ id, value, fields = [] }) => {
        assert.strictEqual(value?.(pickFields(workflow, fields)), value?.(workflow), id);
    });
    assert.ok(
        getValues(workflow).usedApplication?.includes(
            otherWorkflow.subworkflows[0].application.name,
        ),
    );
});
