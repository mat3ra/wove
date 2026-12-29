import Accordion from "@mat3ra/cove/dist/mui/components/accordion";
import type { AnySubworkflowUnit } from "@mat3ra/wode/dist/js/units/factory";
import Grid from "@mui/material/Grid";
import React from "react";

import { UnitCard } from "./UnitCard";

export type UnitsAccordionProps = {
    units: readonly AnySubworkflowUnit[];
};

export function UnitsAccordion({ units }: UnitsAccordionProps) {
    return (
        <Accordion header="Units" isExpanded={false}>
            <Grid container spacing={2}>
                {units.map((unit: any, index) => (
                    <Grid size={12} key={unit.flowchartId}>
                        <UnitCard index={index + 1} unit={unit} />
                    </Grid>
                ))}
            </Grid>
        </Accordion>
    );
}
