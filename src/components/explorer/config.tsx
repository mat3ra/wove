import {
    type ExplorerColumn,
    type ExplorerSearch,
    ChipsCell,
    EntityIcon,
    iconColumn,
    nameColumn,
} from "@mat3ra/cove/dist/mui-composed/components/entity-explorer";
import type { WorkflowSchema } from "@mat3ra/esse/dist/js/types";
import { getUsedApplications } from "@mat3ra/wode/dist/js/utils/workflow";
import Lan from "@mui/icons-material/Lan";
import React from "react";
import s from "underscore.string";

const getPropertyNames = ({ properties }: WorkflowSchema) =>
    properties?.map((name) => s.humanize(name));

const getSubworkflowNames = ({ subworkflows }: WorkflowSchema) =>
    subworkflows.map(({ name }) => name);

/** What `getUsedApplications` reads: it also goes through the nested workflows, at every level. */
const APPLICATION_FIELDS = [
    "subworkflows.application.name",
    "subworkflows.application.version",
    "workflows.subworkflows.application",
    "workflows.workflows",
];

/**
 * The fields every workflow has, in the default order. An app picks columns by name, and replaces one
 * with `{ ...WORKFLOW_COLUMNS, icon }`.
 */
export const WORKFLOW_COLUMNS = {
    icon: iconColumn(() => <EntityIcon icon={Lan} />),
    name: {
        ...nameColumn,
        value: ({ name }) => name || "Untitled workflow",
    },
    applications: {
        id: "usedApplication",
        title: "Used application",
        sortBy: "subworkflows.0.application.name",
        fields: APPLICATION_FIELDS,
        value: (workflow) =>
            getUsedApplications(workflow)
                .map(({ name }) => name)
                .join(", "),
    },
    applicationVersions: {
        id: "applicationsVersion",
        title: "Application Version",
        sortBy: "subworkflows.0.application.version",
        fields: APPLICATION_FIELDS,
        value: (workflow) =>
            getUsedApplications(workflow)
                .map(({ version }) => version)
                .join(", "),
    },
    properties: {
        id: "properties",
        title: "Properties",
        isHidden: true,
        sortBy: "properties.0",
        fields: ["properties"],
        maxWidth: 800,
        value: (workflow) => getPropertyNames(workflow)?.join(", "),
        render: (workflow) => <ChipsCell variant="filled" items={getPropertyNames(workflow)} />,
    },
    subworkflows: {
        id: "subworkflows",
        title: "Subworkflows",
        sortBy: "subworkflows.0.name",
        fields: ["subworkflows.name"],
        maxWidth: 800,
        value: (workflow) => getSubworkflowNames(workflow).join(", "),
        render: (workflow) => <ChipsCell items={getSubworkflowNames(workflow)} />,
    },
    tags: {
        id: "tags",
        title: "Tags",
        sortBy: "tags.0",
        fields: ["tags"],
        maxWidth: 800,
        value: ({ tags }) => tags?.join(", "),
        render: ({ tags }) => <ChipsCell items={tags} />,
    },
    description: {
        id: "description",
        title: "Description",
        isHidden: true,
        sortBy: "description",
        fields: ["description"],
        value: ({ description }) => description,
    },
} satisfies Record<string, ExplorerColumn<WorkflowSchema>>;

/** The fields of the advanced search. The first one is the default. */
export const WORKFLOW_SEARCH_FIELDS: ExplorerSearch["fields"] = [
    { id: "name" },
    { id: "subworkflows.application.name" },
    { id: "subworkflows.model.type" },
    { id: "subworkflows.model.subtype" },
    { id: "subworkflows.model.model.type" },
    { id: "subworkflows.model.model.subtype" },
    { id: "properties", type: "tags" },
    { id: "tags", type: "tags" },
];
