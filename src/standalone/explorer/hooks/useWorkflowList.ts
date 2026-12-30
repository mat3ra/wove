import {
    type ExplorerColumn,
    type ExplorerRow,
    type ExplorerSet,
    type ExplorerState,
    DEFAULT_STATE,
    getSearchSelectors,
} from "@mat3ra/cove/dist/mui-composed/components/entity-explorer";
import type { WorkflowSchema } from "@mat3ra/esse/dist/js/types";
import orderBy from "lodash/orderBy";
import { useMemo, useState } from "react";
import sift from "sift";

import { WORKFLOW_COLUMNS } from "../../../components/explorer";

const COLUMNS = Object.values<ExplorerColumn<WorkflowSchema>>(WORKFLOW_COLUMNS);
const PERMISSIONS = { open: true, expand: true, collapse: true };

/** What an app's server does for its explorer, here in memory: searches, sorts and cuts out a page. */
export function useWorkflowList(workflows: WorkflowSchema[]) {
    const [state, setState] = useState<ExplorerState>(DEFAULT_STATE);

    const found = useMemo(
        () => sortWorkflows(findWorkflows(workflows, state), state.sort),
        [workflows, state],
    );
    const rows = useMemo(
        () =>
            found
                .slice(state.page * state.pageSize, (state.page + 1) * state.pageSize)
                .map((workflow) => toRow(workflow, workflows.indexOf(workflow))),
        [found, workflows, state.page, state.pageSize],
    );

    return {
        rows,
        count: found.length,
        isLoading: false,
        onReload: () => setState((current) => ({ ...current })),
        state,
        onStateChange: (changes: Partial<ExplorerState>) =>
            setState((current) => ({ ...current, ...changes })),
    };
}

function findWorkflows(workflows: WorkflowSchema[], state: ExplorerState) {
    const matchers = getSearchSelectors(state).map((selector) => sift(selector));
    const searchText = state.searchText.toLowerCase();

    return workflows.filter(
        (workflow) =>
            workflow.name.toLowerCase().includes(searchText) &&
            matchers.every((matches) => matches(workflow)),
    );
}

function sortWorkflows(workflows: WorkflowSchema[], sort: ExplorerState["sort"]) {
    const [{ columnId, direction } = { columnId: "", direction: "asc" as const }] = sort;
    const sortBy = COLUMNS.find(({ id }) => id === columnId)?.sortBy;

    return sortBy ? orderBy(workflows, sortBy, direction) : workflows;
}

/** The workflows of standata have no ids of their own. */
function toRow(entity: WorkflowSchema, index: number): ExplorerRow<WorkflowSchema, ExplorerSet> {
    return { id: String(index), isSet: false, entity, permissions: PERMISSIONS };
}
