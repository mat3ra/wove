import {
    type ExplorerColumn,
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

export const workflowNameColumn: ExplorerColumn<WorkflowSchema> = {
    ...nameColumn,
    value: ({ name }) => name || "Untitled workflow",
};

/** The fields every workflow has. */
export const WORKFLOW_COLUMNS: ExplorerColumn<WorkflowSchema>[] = [
    iconColumn(() => <EntityIcon icon={Lan} />),
    workflowNameColumn,
    {
        id: "usedApplication",
        title: "Used application",
        sortBy: "subworkflows.0.application.name",
        fields: APPLICATION_FIELDS,
        value: (workflow) =>
            getUsedApplications(workflow)
                .map(({ name }) => name)
                .join(", "),
    },
    {
        id: "applicationsVersion",
        title: "Application Version",
        sortBy: "subworkflows.0.application.version",
        fields: APPLICATION_FIELDS,
        value: (workflow) =>
            getUsedApplications(workflow)
                .map(({ version }) => version)
                .join(", "),
    },
    {
        id: "properties",
        title: "Properties",
        isHidden: true,
        sortBy: "properties.0",
        fields: ["properties"],
        maxWidth: 800,
        value: (workflow) => getPropertyNames(workflow)?.join(", "),
        render: (workflow) => <ChipsCell variant="filled" items={getPropertyNames(workflow)} />,
    },
    {
        id: "subworkflows",
        title: "Subworkflows",
        sortBy: "subworkflows.0.name",
        fields: ["subworkflows.name"],
        maxWidth: 800,
        value: (workflow) => getSubworkflowNames(workflow).join(", "),
        render: (workflow) => <ChipsCell items={getSubworkflowNames(workflow)} />,
    },
    {
        id: "tags",
        title: "Tags",
        sortBy: "tags.0",
        fields: ["tags"],
        maxWidth: 800,
        value: ({ tags }) => tags?.join(", "),
        render: ({ tags }) => <ChipsCell items={tags} />,
    },
    {
        id: "description",
        title: "Description",
        isHidden: true,
        sortBy: "description",
        fields: ["description"],
        value: ({ description }) => description,
    },
];
