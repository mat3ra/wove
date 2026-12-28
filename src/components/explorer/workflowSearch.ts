import type { ExplorerSearch } from "@mat3ra/cove/dist/mui-composed/components/entity-explorer";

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
