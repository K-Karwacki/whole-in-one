import "server-only";

import { requireStaff } from "@/server/auth/session";
import { getPrisma } from "@/server/prisma";

import type {
    StockAdjustmentResult,
} from "@/schemas/stock-adjustment";

import {
    executeStockAdjustment,
} from "@/server/services/stock-adjustment-operation";

export async function adjustInventoryStock(
    input: unknown,
): Promise<StockAdjustmentResult> {
    const staff = await requireStaff();

    return executeStockAdjustment(
        input,
        staff.id,
        getPrisma,
    );
}