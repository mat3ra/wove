import {
    type EntityExplorerProps,
    type ExplorerColumn,
    type ExplorerSet,
    EntityExplorer,
} from "@mat3ra/cove/dist/mui-composed/components/entity-explorer";
import type { WorkflowSchema } from "@mat3ra/esse/dist/js/types";
import React from "react";

import { WORKFLOW_COLUMNS } from "./config";

const DEFAULT_COLUMNS: ExplorerColumn<WorkflowSchema>[] = Object.values(WORKFLOW_COLUMNS);

export interface WorkflowExplorerProps<
    Entity extends WorkflowSchema,
    EntitySet extends ExplorerSet,
> extends Omit<EntityExplorerProps<Entity, EntitySet>, "entityName" | "columns"> {
    /**
     * Default: all of `WORKFLOW_COLUMNS`. An app whose workflows have more fields passes a list
     * made of these and its own. Memoized, or a module-level constant.
     */
    columns?: ExplorerColumn<NoInfer<Entity>, NoInfer<EntitySet>>[];
}

/** cove's `EntityExplorer` of workflows. The rows are plain workflows or instances of wode's class. */
export function WorkflowExplorer<Entity extends WorkflowSchema, EntitySet extends ExplorerSet>({
    columns = DEFAULT_COLUMNS,
    ...explorerProps
}: WorkflowExplorerProps<Entity, EntitySet>) {
    return (
        <EntityExplorer<Entity, EntitySet>
            {...explorerProps}
            entityName="Workflow"
            columns={columns}
        />
    );
}
