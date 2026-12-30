import {
    type ExplorerSearch,
    collapseAction,
    expandAction,
    openAction,
} from "@mat3ra/cove/dist/mui-composed/components/entity-explorer";
import { LightMaterialUITheme } from "@mat3ra/cove/dist/theme";
import type { WorkflowSchema } from "@mat3ra/esse/dist/js/types";
import Workflow from "@mat3ra/wode/dist/js/Workflow";
import Box from "@mui/material/Box";
import { ThemeProvider } from "@mui/material/styles";
import React, { useMemo } from "react";

import { WORKFLOW_SEARCH_FIELDS, WorkflowExplorer } from "../../components/explorer";
import { useWorkflowList } from "./hooks/useWorkflowList";

const ACTIONS = [openAction, expandAction, collapseAction];

interface WorkflowExplorerDemoProps {
    workflows: WorkflowSchema[];
    onOpen: (workflow: WorkflowSchema) => void;
}

/** What an app writes to have an explorer of wode workflows. */
export default function WorkflowExplorerDemo({ workflows, onOpen }: WorkflowExplorerDemoProps) {
    const list = useWorkflowList(workflows);
    const search = useMemo<ExplorerSearch>(
        () => ({ fields: WORKFLOW_SEARCH_FIELDS, jsonSchema: Workflow.jsonSchema ?? {} }),
        [],
    );

    return (
        // The explorer needs the colors of cove's theme.
        <ThemeProvider theme={LightMaterialUITheme}>
            <Box sx={{ height: 700, display: "flex", color: "text.primary" }}>
                <WorkflowExplorer {...list} actions={ACTIONS} search={search} onOpen={onOpen} />
            </Box>
        </ThemeProvider>
    );
}
