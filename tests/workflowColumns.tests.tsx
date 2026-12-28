/* eslint-disable @typescript-eslint/no-floating-promises */
import assert from "node:assert";
import test from "node:test";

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

const getValues = (workflow: WorkflowSchema) =>
    Object.fromEntries(WORKFLOW_COLUMNS.map(({ id, value }) => [id, value?.(workflow)]));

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
        WORKFLOW_COLUMNS.map(({ id }) => id),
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
