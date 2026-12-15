// Sinh từ registry.json bằng `npm run api:sync`. Không sửa tay.

export interface paths {
    "/activity": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_15"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/code-rules": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_14"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/code-rules/{target}/{typeId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["put"];
        post?: never;
        delete: operations["delete_9"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/codes/backfill": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["backfill"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/codes/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["status"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/costs/items": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["items_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/costs/items/{itemId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["ofItem"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/costs/places": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["places"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/costs/reconciliation": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["reconciliation"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/costs/timeline": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["timeline_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/exports/cost-reconciliation.xlsx": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["costReconciliation"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/exports/items.xlsx": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["items"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/exports/people.xlsx": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["people"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/exports/workspace.xlsx": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["workspace"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/field-defs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_9"];
        put?: never;
        post: operations["create_10"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/field-defs/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_7"];
        put: operations["update_9"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/field-defs/{id}/archive": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["archive_2"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/field-defs/{id}/unarchive": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["unarchive_2"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/handover-lines/{id}/follow-up": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["followUp"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/handover-lines/{id}/resolve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["resolve"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/handover-schedule": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getHandoverSchedule"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/handovers/{id}/correct": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["correct_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/imports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["commit"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/imports/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["preview"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/imports/template.xlsx": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["template"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/inventories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listInventories"];
        put?: never;
        post: operations["createInventory"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/inventories/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getInventory"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/inventories/{id}/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["confirmInventory"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/inventories/{id}/decisions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["recordInventoryDecision"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/inventories/{id}/observations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["recordObservation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/inventories/{id}/rooms/{placeId}/counted": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["finishInventoryRoom"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/inventories/{id}/rooms/{placeId}/enter": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["enterInventoryRoom"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/inventories/{id}/submit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["submitInventory"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/inventories/identify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["identifyInventoryLabel"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/inventories/labels": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listInventoryLabels"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/inventories/review-queue": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listPendingInventoryReviews"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/item-categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_8"];
        put?: never;
        post: operations["create_9"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/item-categories/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_6"];
        put: operations["update_8"];
        post?: never;
        delete: operations["delete_8"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/item-categories/{id}/archive": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["archive_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/item-categories/{id}/unarchive": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["unarchive_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/items": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_7"];
        put?: never;
        post: operations["create_8"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/items/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_5"];
        put: operations["update_7"];
        post?: never;
        delete: operations["delete_7"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/items/{id}/move": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["move_2"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/items/{id}/owner": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["changeOwner"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/items/{id}/put-back": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["putBack"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/items/{id}/reissue-code": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["reissueCode_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/items/{id}/remove": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["remove"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/items/{id}/replace": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["replace"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/items/{id}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["restore_3"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/items/{id}/versions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["versions_2"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/items/{id}/versions/{versionNo}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["version_2"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/items/{id}/versions/{versionNo}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["restoreVersion_2"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/items/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["search_2"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/maintenance": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_6"];
        put?: never;
        post: operations["create_7"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/maintenance/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMaintenance"];
        put: operations["update_6"];
        post?: never;
        delete: operations["delete_6"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/maintenance/{id}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["restore_2"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/occupancies": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_4"];
        put?: never;
        post: operations["create_5"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/occupancies/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_4"];
        put: operations["update_5"];
        post?: never;
        delete: operations["delete_5"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/occupancies/{id}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["cancel"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/occupancies/{id}/check-in": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["checkIn"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/occupancies/{id}/check-out": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["checkOut"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/occupancies/{id}/contact": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["contact"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/occupancies/{id}/correct": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["correct"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/occupancies/{id}/documents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_5"];
        put?: never;
        post: operations["create_6"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/occupancies/{id}/end": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["end_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/occupancies/{id}/events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["events"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/occupancies/{id}/extend": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["extend"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/occupancies/{id}/handovers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_13"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/occupancies/{id}/handovers/{handoverId}/versions/{version}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getHandoverPrintVersion"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/occupancies/{id}/handovers/{kind}/draft": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["saveDraft"];
        post?: never;
        delete: operations["discardDraft"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/occupancies/{id}/move": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["move_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/occupancies/{id}/reinstate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["reinstate"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/occupancies/{id}/report-return": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["reportReturn"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/occupancies/{id}/reschedule": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["reschedule"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/occupancies/plan": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["plan"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/occupancies/timeline": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["timeline"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/overview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_8"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/ownerships": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_3"];
        put?: never;
        post: operations["create_4"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/ownerships/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_3"];
        put: operations["update_4"];
        post?: never;
        delete: operations["delete_4"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/ownerships/{id}/end": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["end"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/ownerships/{id}/transfer": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["transfer"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/people": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_2"];
        put?: never;
        post: operations["create_3"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/people/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_2"];
        put: operations["update_3"];
        post?: never;
        delete: operations["delete_3"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/people/{id}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["restore_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/people/{id}/versions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["versions_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/people/{id}/versions/{versionNo}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["version_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/people/{id}/versions/{versionNo}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["restoreVersion_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/people/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["search_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/place-preps/{id}/clear": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["clear"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/place-types": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_1"];
        put?: never;
        post: operations["create_2"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/place-types/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_1"];
        put: operations["update_2"];
        post?: never;
        delete: operations["delete_2"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/place-types/{id}/archive": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["archive"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/place-types/{id}/unarchive": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["unarchive"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/places": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["topLevel"];
        put?: never;
        post: operations["create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/places/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get"];
        put: operations["update_1"];
        post?: never;
        delete: operations["delete_1"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/places/{id}/address": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["setAddress"];
        post?: never;
        delete: operations["removeAddress"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/places/{id}/capacity-check": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["check"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/places/{id}/children": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["children"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/places/{id}/move": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["move"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/places/{id}/prep": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list"];
        put?: never;
        post: operations["create_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/places/{id}/reissue-code": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["reissueCode"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/places/{id}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["restore"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/places/{id}/subtree": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["subtree"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/places/{id}/versions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["versions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/places/{id}/versions/{versionNo}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["version"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/places/{id}/versions/{versionNo}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["restoreVersion"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/places/by-area": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["byArea"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/places/by-type/{typeId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["byType"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/places/list": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_12"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/places/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["search"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/places/vacancies": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["vacancies"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/resident-reports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["reports"];
        put?: never;
        post: operations["createReport"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/resident-reports/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["report"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/resident-reports/{id}/actions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["changeReport"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/room-suspensions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["suspensions"];
        put?: never;
        post: operations["createSuspension"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/room-suspensions/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["suspension"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/room-suspensions/{id}/actions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["changeSuspension"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/setup": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["setup"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/shift-handoffs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listShiftHandoffs"];
        put?: never;
        post: operations["saveShiftHandoff"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/shift-handoffs/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getShiftHandoff"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/shift-handoffs/{id}/notes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["annotateShiftHandoff"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/shift-handoffs/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["previewShiftHandoff"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/stay-documents/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["update"];
        post?: never;
        delete: operations["delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/stay-documents/{id}/renew": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["renew"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/stay-waitlist": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listWaitingNeeds"];
        put?: never;
        post: operations["createWaitingNeed"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/stay-waitlist/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getWaitingNeed"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/stay-waitlist/{id}/actions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["changeWaitingNeed"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/stay-waitlist/{id}/matches": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["matchWaitingNeed"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/todos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_11"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/todos/seen": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["seen"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/todos/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["summary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trash": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_10"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/work-items": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listWorkItems"];
        put?: never;
        post: operations["createWorkItem"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/work-items/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getWorkItem"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/work-items/{id}/actions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["updateWorkItem"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/work-items/{id}/events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listWorkEvents"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/work-items/responsibilities": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listWorkResponsibilities"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/work-items/responsibilities/{placeId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["assignWorkResponsibility"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/work-items/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["summarizeOpenWork"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/place-types/{id}/handover-checklist": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getRoomChecklistTemplate"];
        put: operations["saveRoomChecklistTemplate"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/occupancies/{id}/readiness-checklist": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getStayChecklist"];
        put: operations["saveStayChecklist"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/occupancies/{id}/readiness-checklist/{position}/issue": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["openChecklistIssue"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/places/{id}/operations-timeline": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getPlaceTimeline"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/work-items/{id}/cost": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getWorkCost"];
        put: operations["saveWorkCost"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/work-items/{id}/outsourced-repair/actions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["changeOutsourcedRepair"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/work-items/{id}/outsourced-repair": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getOutsourcedRepair"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/work-items/{id}/repair-warranty/terms": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["saveRepairWarrantyTerms"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/work-items/{id}/repair-warranty/cases": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["createRepairWarrantyCase"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/work-items/{id}/repair-warranty/cases/{caseId}/actions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["changeRepairWarrantyCase"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/work-items/{id}/repair-warranty": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getRepairWarranty"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/places/{id}/repair-warranty/sources": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["repairWarrantySources"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        ActivityResponse: {
            entityType?: string;
            entityId?: string;
            /** Format: int32 */
            versionNo?: number;
            /** @enum {string} */
            action?: "CREATE" | "UPDATE" | "DELETE" | "RESTORE";
            changedFields?: string[];
            changedBy?: string;
            /** Format: date-time */
            changedAt?: string;
            note?: string;
            entityName?: string;
            parentId?: string;
        };
        AddressRequest: {
            countryCode?: string;
            provinceCode?: string;
            provinceName?: string;
            districtCode?: string;
            districtName?: string;
            wardCode?: string;
            wardName?: string;
            street?: string;
            fullAddress: string;
            latitude?: number;
            longitude?: number;
        };
        AddressResponse: {
            countryCode?: string;
            provinceCode?: string;
            provinceName?: string;
            districtCode?: string;
            districtName?: string;
            wardCode?: string;
            wardName?: string;
            street?: string;
            fullAddress?: string;
            latitude?: number;
            longitude?: number;
            geohash?: string;
        };
        AddressSnapshot: {
            countryCode?: string;
            provinceCode?: string;
            provinceName?: string;
            districtCode?: string;
            districtName?: string;
            wardCode?: string;
            wardName?: string;
            street?: string;
            fullAddress?: string;
            latitude?: number;
            longitude?: number;
            geohash?: string;
        };
        AffectedStay: {
            id?: string;
            personName?: string;
            stage?: string;
            /** Format: date */
            startDate?: string;
            /** Format: date */
            endDate?: string;
            previousId?: string;
            /** @enum {string} */
            restriction?: "BLOCKED" | "CONDITIONAL";
            placeId?: string;
            placeName?: string;
            /** Format: date */
            originalStart?: string;
            /** Format: date */
            originalEnd?: string;
            /** Format: date-time */
            firstSeenAt?: string;
        };
        CapacityCheckResponse: {
            /** Format: int32 */
            capacity?: number;
            /** Format: int32 */
            peak?: number;
            /** Format: date */
            peakDate?: string;
            fullRanges?: components["schemas"]["DateRange"][];
            suspensions?: components["schemas"]["SuspensionNotice"][];
        };
        Change: {
            /** @enum {string} */
            action: "START" | "NOTE" | "ASSIGN" | "OFFER" | "ACCEPT" | "RESCHEDULE" | "SNOOZE" | "BLOCK" | "SUBMIT" | "COMPLETE" | "DISMISS" | "REOPEN";
            /** Format: int32 */
            version: number;
            reason: string;
            nextStep?: string;
            actorId?: string;
            assigneeId?: string;
            /** Format: date */
            dueOn?: string;
            /** Format: date */
            remindOn?: string;
            /** Format: date */
            observedOn?: string;
            placeId?: string;
            prepId?: string;
            relinquish?: boolean;
        };
        ChangeReport: {
            /** Format: int32 */
            version?: number;
            actorId: string;
            /** @enum {string} */
            action: "VERIFY" | "NOTE" | "OFFER" | "TAKE_OVER" | "ACCEPT" | "CREATE_WORK" | "LINK_WORK" | "READY_TO_REPLY" | "CLOSE" | "REOPEN";
            note: string;
            placeId?: string;
            occupancyId?: string;
            /** @enum {string} */
            severity?: "UNASSESSED" | "ROUTINE" | "HANDOVER" | "URGENT";
            /** Format: date-time */
            nextUpdateAt?: string;
            personId?: string;
            workId?: string;
            title?: string;
            expectedResult?: string;
            /** Format: date */
            dueOn?: string;
            /** @enum {string} */
            replyOutcome?: "NOTIFIED" | "UNREACHABLE";
        };
        ChangeSuspension: {
            /** Format: int32 */
            version?: number;
            actorId: string;
            /** @enum {string} */
            action: "CONFIRM" | "RESCHEDULE" | "RELEASE" | "CANCEL";
            note: string;
            ownerId?: string;
            /** Format: date */
            expectedThrough?: string;
            /** Format: date-time */
            reviewAt?: string;
        };
        CheckInRequest: {
            /** Format: int32 */
            version: number;
            /** Format: date */
            handedOn: string;
            staffId?: string;
            counterpart?: string;
            note?: string;
            lines?: components["schemas"]["HandoverLineInput"][];
            overCapacityReason?: string;
        };
        CheckOutRequest: {
            /** Format: int32 */
            version: number;
            /** Format: date */
            lastDay: string;
            /** Format: date */
            handedOn: string;
            /** Format: time-local */
            handedTime?: string;
            staffId?: string;
            counterpart?: string;
            note?: string;
            dissent?: string;
            lines?: components["schemas"]["HandoverLineInput"][];
            prep?: components["schemas"]["PrepInput"];
        };
        CloseRequest: {
            /** Format: date */
            shiftOn: string;
            placeId?: string;
            outgoingId: string;
            incomingId: string;
            note?: string;
            fingerprint: string;
            requestId: string;
        };
        CodeBackfillResponse: {
            /** Format: int32 */
            placesAssigned?: number;
            /** Format: int32 */
            itemsAssigned?: number;
            /** Format: int32 */
            placesRemaining?: number;
            /** Format: int32 */
            itemsRemaining?: number;
        };
        CodeReissueRequest: {
            /** Format: int32 */
            version: number;
            note?: string;
        };
        CodeRuleRequest: {
            prefix: string;
            /** Format: int32 */
            digits: number;
            yearly?: boolean;
        };
        CodeRuleResponse: {
            /** @enum {string} */
            target?: "PLACE" | "ITEM";
            typeId?: string;
            prefix?: string;
            /** Format: int32 */
            digits?: number;
            yearly?: boolean;
            builtIn?: boolean;
        };
        CodeStatusResponse: {
            /** Format: int32 */
            placesWithoutCode?: number;
            /** Format: int32 */
            itemsWithoutCode?: number;
        };
        CostAmounts: {
            purchase?: string;
            repair?: string;
            service?: string;
            total?: string;
            operation?: string;
        };
        CostBucket: {
            period?: string;
            purchase?: string;
            repair?: string;
            service?: string;
            total?: string;
            operation?: string;
        };
        CostItemRow: {
            itemId?: string;
            code?: string;
            name?: string;
            placeId?: string;
            placeName?: string;
            removed?: boolean;
            purchase?: string;
            repair?: string;
            service?: string;
            total?: string;
        };
        CostItemsResponse: {
            items?: components["schemas"]["CostItemRow"][];
            more?: boolean;
        };
        CostPlaceRow: {
            placeId?: string;
            code?: string;
            name?: string;
            placeTypeName?: string;
            hasChildren?: boolean;
            purchase?: string;
            repair?: string;
            service?: string;
            total?: string;
            operation?: string;
        };
        CostPlacesResponse: {
            path?: components["schemas"]["PlaceRef"][];
            here?: components["schemas"]["CostAmounts"];
            places?: components["schemas"]["CostPlaceRow"][];
        };
        CostReconciliation: {
            items?: components["schemas"]["ReconciliationRow"][];
            nextCursor?: string;
            totals?: components["schemas"]["ReconciliationTotals"];
        };
        CostTimelineResponse: {
            buckets?: components["schemas"]["CostBucket"][];
            totals?: components["schemas"]["CostAmounts"];
            undated?: components["schemas"]["UndatedPurchases"];
        };
        CreateInventory: {
            name: string;
            placeIds: string[];
            inspectorId: string;
            managerId: string;
        };
        CreateReport: {
            requestKey: string;
            placeId?: string;
            occupancyId?: string;
            reporterId: string;
            ownerId: string;
            /** @enum {string} */
            channel: "PHONE" | "MESSAGE" | "IN_PERSON";
            description: string;
            /** Format: date-time */
            receivedAt: string;
            /** Format: date-time */
            observedAt?: string;
            /** Format: date-time */
            nextUpdateAt: string;
        };
        CreateSuspension: {
            placeId: string;
            reportId?: string;
            ownerId: string;
            actorId: string;
            reason: string;
            /** Format: date */
            startsOn: string;
            /** Format: date */
            expectedThrough?: string;
            /** Format: date-time */
            reviewAt: string;
            temporary?: boolean;
        };
        CreateWork: {
            title: string;
            subjectType: string;
            subjectId: string;
            expectedResult: string;
            coordinatorId?: string;
            assigneeId: string;
            /** Format: date */
            dueOn: string;
            /** Format: int32 */
            repeatDays?: number;
            /** Format: int32 */
            cycleDays?: number;
        };
        CursorPageActivityResponse: {
            items?: components["schemas"]["ActivityResponse"][];
            nextCursor?: string;
        };
        CursorPageInventory: {
            items?: components["schemas"]["Inventory"][];
            nextCursor?: string;
        };
        CursorPageItemResponse: {
            items?: components["schemas"]["ItemResponse"][];
            nextCursor?: string;
        };
        CursorPageItemVersionSummaryResponse: {
            items?: components["schemas"]["ItemVersionSummaryResponse"][];
            nextCursor?: string;
        };
        CursorPageLabel: {
            items?: components["schemas"]["Label"][];
            nextCursor?: string;
        };
        CursorPageMaintenanceResponse: {
            items?: components["schemas"]["MaintenanceResponse"][];
            nextCursor?: string;
        };
        CursorPageOccupancyResponse: {
            items?: components["schemas"]["OccupancyResponse"][];
            nextCursor?: string;
        };
        CursorPageOwnershipResponse: {
            items?: components["schemas"]["OwnershipResponse"][];
            nextCursor?: string;
        };
        CursorPagePacketSummary: {
            items?: components["schemas"]["PacketSummary"][];
            nextCursor?: string;
        };
        CursorPagePendingReview: {
            items?: components["schemas"]["PendingReview"][];
            nextCursor?: string;
        };
        CursorPagePersonResponse: {
            items?: components["schemas"]["PersonResponse"][];
            nextCursor?: string;
        };
        CursorPagePersonVersionSummaryResponse: {
            items?: components["schemas"]["PersonVersionSummaryResponse"][];
            nextCursor?: string;
        };
        CursorPagePlaceResponse: {
            items?: components["schemas"]["PlaceResponse"][];
            nextCursor?: string;
        };
        CursorPagePlaceSearchResponse: {
            items?: components["schemas"]["PlaceSearchResponse"][];
            nextCursor?: string;
        };
        CursorPagePlaceVersionSummaryResponse: {
            items?: components["schemas"]["PlaceVersionSummaryResponse"][];
            nextCursor?: string;
        };
        CursorPageTodoResponse: {
            items?: components["schemas"]["TodoResponse"][];
            nextCursor?: string;
        };
        CursorPageTrashResponse: {
            items?: components["schemas"]["TrashResponse"][];
            nextCursor?: string;
        };
        CursorPageVacancyResponse: {
            items?: components["schemas"]["VacancyResponse"][];
            nextCursor?: string;
        };
        CursorPageWorkView: {
            items?: components["schemas"]["WorkView"][];
            nextCursor?: string;
        };
        DateRange: {
            /** Format: date */
            from?: string;
            /** Format: date */
            to?: string;
        };
        DayActivity: {
            /** Format: date */
            date?: string;
            /** Format: int32 */
            created?: number;
            /** Format: int32 */
            updated?: number;
            /** Format: int32 */
            deleted?: number;
            /** Format: int32 */
            restored?: number;
        };
        Decision: {
            workspaceId?: string;
            id?: string;
            inventoryId?: string;
            itemId?: string;
            placeId?: string;
            observationId?: string;
            /** @enum {string} */
            outcome?: "VERIFIED" | "MISSING" | "DAMAGED" | "MISPLACED" | "EXPLAINED" | "UNVERIFIED";
            /** Format: int32 */
            quantity?: number;
            note?: string;
            reviewerId?: string;
            /** Format: date-time */
            reviewedAt?: string;
            replacesId?: string;
            workId?: string;
            /** Format: date-time */
            createdAt?: string;
            createdBy?: string;
            /** Format: date-time */
            updatedAt?: string;
            updatedBy?: string;
            /** Format: int32 */
            version?: number;
            /** Format: date-time */
            deletedAt?: string;
        };
        EffectiveAddressResponse: {
            fromPlaceId?: string;
            address?: components["schemas"]["AddressResponse"];
        };
        EndingSoon: {
            /** Format: int32 */
            total?: number;
            rows?: components["schemas"]["EndingSoonRow"][];
        };
        EndingSoonRow: {
            occupancyId?: string;
            personId?: string;
            personName?: string;
            placeId?: string;
            placeName?: string;
            /** Format: date */
            endDate?: string;
        };
        Event: {
            id?: string;
            actorId?: string;
            actorName?: string;
            action?: string;
            note?: string;
            /** Format: date */
            oldExpectedThrough?: string;
            /** Format: date */
            newExpectedThrough?: string;
            /** Format: date-time */
            at?: string;
        };
        Expected: {
            itemId?: string;
            placeId?: string;
            name?: string;
            code?: string;
            /** Format: int32 */
            quantity?: number;
            status?: string;
        };
        FieldDefCreateRequest: {
            /** @enum {string} */
            target: "PLACE" | "PERSON" | "ITEM";
            typeId?: string;
            fieldKey: string;
            label: string;
            /** @enum {string} */
            dataType: "TEXT" | "NUMBER" | "BOOLEAN" | "DATE" | "SELECT";
            options?: string[];
            required?: boolean;
            /** Format: int32 */
            sortOrder?: number;
            /** Format: int32 */
            remindDays?: number;
        };
        FieldDefResponse: {
            id?: string;
            /** @enum {string} */
            target?: "PLACE" | "PERSON" | "ITEM";
            typeId?: string;
            fieldKey?: string;
            label?: string;
            /** @enum {string} */
            dataType?: "TEXT" | "NUMBER" | "BOOLEAN" | "DATE" | "SELECT";
            options?: string[];
            required?: boolean;
            /** Format: int32 */
            remindDays?: number;
            /** Format: int32 */
            sortOrder?: number;
            /** @enum {string} */
            status?: "ACTIVE" | "ARCHIVED";
            /** Format: date-time */
            createdAt?: string;
            /** Format: date-time */
            updatedAt?: string;
        };
        FieldDefUpdateRequest: {
            label: string;
            options?: string[];
            required?: boolean;
            /** Format: int32 */
            sortOrder?: number;
            /** Format: int32 */
            remindDays?: number;
        };
        FollowUpRequest: {
            /** Format: int32 */
            version: number;
            assigneeId?: string;
            /** Format: date */
            dueOn?: string;
            note?: string;
        };
        HandoverCorrectionRequest: {
            /** Format: int32 */
            version: number;
            reason: string;
            /** Format: date */
            handedOn?: string;
            /** Format: time-local */
            handedTime?: string;
            staffId?: string;
            counterpart?: string;
            note?: string;
            dissent?: string;
            lines?: components["schemas"]["LineCorrection"][];
        };
        HandoverDraftRequest: {
            /** Format: int32 */
            version?: number;
            /** Format: date */
            handedOn?: string;
            /** Format: time-local */
            handedTime?: string;
            /** Format: date */
            lastDay?: string;
            staffId?: string;
            counterpart?: string;
            note?: string;
            dissent?: string;
            lines?: components["schemas"]["HandoverLineInput"][];
        };
        HandoverLineInput: {
            baselineLineId?: string;
            itemId?: string;
            label?: string;
            /** Format: int32 */
            qty?: number;
            condition?: string;
            /** @enum {string} */
            outcome?: "OK" | "MISSING" | "DAMAGED" | "REPLACED" | "UNVERIFIED" | "EXTRA";
            note?: string;
            assigneeId?: string;
            /** Format: date */
            dueOn?: string;
        };
        HandoverLineResponse: {
            id?: string;
            /** Format: int32 */
            position?: number;
            baselineLineId?: string;
            itemId?: string;
            label?: string;
            itemCode?: string;
            /** Format: int32 */
            expectedQty?: number;
            /** Format: int32 */
            qty?: number;
            condition?: string;
            /** @enum {string} */
            outcome?: "OK" | "MISSING" | "DAMAGED" | "REPLACED" | "UNVERIFIED" | "EXTRA";
            note?: string;
            /** @enum {string} */
            followStatus?: "OPEN" | "RESOLVED";
            assigneeId?: string;
            assigneeName?: string;
            /** Format: date */
            dueOn?: string;
            followNote?: string;
            resolution?: string;
            /** Format: date */
            resolvedOn?: string;
            resolvedById?: string;
            resolvedByName?: string;
            /** Format: date-time */
            resolvedAt?: string;
            /** Format: int32 */
            version?: number;
        };
        HandoverResponse: {
            id?: string;
            occupancyId?: string;
            placeId?: string;
            placeName?: string;
            /** @enum {string} */
            kind?: "CHECK_IN" | "CHECK_OUT";
            /** @enum {string} */
            status?: "DRAFT" | "CONFIRMED";
            /** Format: date */
            handedOn?: string;
            handedTime?: string;
            /** Format: date */
            lastDay?: string;
            staffId?: string;
            staffName?: string;
            counterpart?: string;
            note?: string;
            dissent?: string;
            noBaseline?: boolean;
            /** Format: date-time */
            confirmedAt?: string;
            confirmedBy?: string;
            /** Format: int32 */
            version?: number;
            lines?: components["schemas"]["HandoverLineResponse"][];
        };
        ImportReport: {
            fileName?: string;
            committed?: boolean;
            fileErrors?: string[];
            notices?: string[];
            totals?: components["schemas"]["Totals"];
            sheets?: components["schemas"]["SheetReport"][];
        };
        Inventory: {
            workspaceId?: string;
            id?: string;
            name?: string;
            /** Format: date-time */
            snapshotAt?: string;
            inspectorId?: string;
            managerId?: string;
            /** @enum {string} */
            status?: "OPEN" | "SUBMITTED" | "CONFIRMED";
            /** Format: date-time */
            reviewedAt?: string;
            /** Format: date-time */
            createdAt?: string;
            createdBy?: string;
            /** Format: date-time */
            updatedAt?: string;
            updatedBy?: string;
            /** Format: int32 */
            version?: number;
            /** Format: date-time */
            deletedAt?: string;
        };
        ItemCategoryRequest: {
            name: string;
            /** Format: int32 */
            sortOrder?: number;
        };
        ItemCategoryResponse: {
            id?: string;
            name?: string;
            /** Format: int32 */
            sortOrder?: number;
            /** @enum {string} */
            status?: "ACTIVE" | "ARCHIVED";
            /** Format: date-time */
            createdAt?: string;
            /** Format: date-time */
            updatedAt?: string;
        };
        ItemDetailResponse: {
            id?: string;
            placeId?: string;
            placeName?: string;
            categoryId?: string;
            categoryName?: string;
            ownerPersonId?: string;
            ownerName?: string;
            code?: string;
            name?: string;
            /** Format: int32 */
            quantity?: number;
            unit?: string;
            /** @enum {string} */
            status?: "IN_USE" | "BROKEN" | "STORED" | "REMOVED";
            /** Format: date */
            placedAt?: string;
            /** Format: date */
            warrantyUntil?: string;
            /** Format: int32 */
            serviceEveryMonths?: number;
            /** Format: date */
            nextServiceOn?: string;
            purchasePrice?: string;
            /** Format: date */
            purchasedOn?: string;
            purchasedFrom?: string;
            /** Format: date */
            removedAt?: string;
            replacedByItemId?: string;
            description?: string;
            attributes?: {
                [key: string]: unknown;
            };
            coverFileId?: string;
            /** Format: date-time */
            createdAt?: string;
            createdBy?: string;
            /** Format: date-time */
            updatedAt?: string;
            updatedBy?: string;
            /** Format: int32 */
            version?: number;
            /** Format: date-time */
            deletedAt?: string;
        };
        ItemMoveRequest: {
            /** Format: int32 */
            version: number;
            placeId: string;
            note?: string;
        };
        ItemOwnerRequest: {
            /** Format: int32 */
            version: number;
            ownerPersonId?: string;
            note?: string;
        };
        ItemRemoveRequest: {
            /** Format: int32 */
            version: number;
            /** Format: date */
            removedAt?: string;
            note?: string;
        };
        ItemReplaceRequest: {
            /** Format: int32 */
            version: number;
            /** Format: date */
            removedAt?: string;
            replacement: components["schemas"]["ItemRequest"];
        };
        ItemReplaceResponse: {
            removed?: components["schemas"]["ItemDetailResponse"];
            replacement?: components["schemas"]["ItemDetailResponse"];
        };
        ItemRequest: {
            placeId?: string;
            ownerPersonId?: string;
            categoryId?: string;
            name: string;
            /** Format: int32 */
            quantity?: number;
            unit?: string;
            /** @enum {string} */
            status?: "IN_USE" | "BROKEN" | "STORED" | "REMOVED";
            /** Format: date */
            placedAt?: string;
            /** Format: date */
            warrantyUntil?: string;
            /** Format: int32 */
            serviceEveryMonths?: number;
            purchasePrice?: string;
            /** Format: date */
            purchasedOn?: string;
            purchasedFrom?: string;
            description?: string;
            attributes?: {
                [key: string]: unknown;
            };
            coverFileId?: string;
            note?: string;
        };
        ItemResponse: {
            id?: string;
            placeId?: string;
            placeName?: string;
            categoryId?: string;
            categoryName?: string;
            ownerPersonId?: string;
            ownerName?: string;
            code?: string;
            name?: string;
            /** Format: int32 */
            quantity?: number;
            unit?: string;
            /** @enum {string} */
            status?: "IN_USE" | "BROKEN" | "STORED" | "REMOVED";
            /** Format: date */
            removedAt?: string;
            /** Format: int32 */
            version?: number;
        };
        ItemSnapshot: {
            id?: string;
            placeId?: string;
            categoryId?: string;
            code?: string;
            name?: string;
            /** Format: int32 */
            quantity?: number;
            unit?: string;
            /** @enum {string} */
            status?: "IN_USE" | "BROKEN" | "STORED" | "REMOVED";
            /** Format: date */
            placedAt?: string;
            /** Format: date */
            warrantyUntil?: string;
            /** Format: int32 */
            serviceEveryMonths?: number;
            purchasePrice?: string;
            /** Format: date */
            purchasedOn?: string;
            purchasedFrom?: string;
            /** Format: date */
            removedAt?: string;
            replacedByItemId?: string;
            ownerPersonId?: string;
            description?: string;
            attributes?: {
                [key: string]: unknown;
            };
            coverFileId?: string;
            /** Format: date-time */
            deletedAt?: string;
        };
        ItemUpdateRequest: {
            /** Format: int32 */
            version: number;
            categoryId?: string;
            name: string;
            /** Format: int32 */
            quantity?: number;
            unit?: string;
            /** @enum {string} */
            status: "IN_USE" | "BROKEN" | "STORED" | "REMOVED";
            /** Format: date */
            placedAt?: string;
            /** Format: date */
            warrantyUntil?: string;
            /** Format: int32 */
            serviceEveryMonths?: number;
            purchasePrice?: string;
            /** Format: date */
            purchasedOn?: string;
            purchasedFrom?: string;
            description?: string;
            attributes?: {
                [key: string]: unknown;
            };
            coverFileId?: string;
            note?: string;
        };
        ItemVersionRequest: {
            /** Format: int32 */
            version: number;
            note?: string;
        };
        ItemVersionResponse: {
            /** Format: int32 */
            versionNo?: number;
            /** @enum {string} */
            action?: "CREATE" | "UPDATE" | "DELETE" | "RESTORE";
            snapshot?: components["schemas"]["ItemSnapshot"];
            changedFields?: string[];
            changedBy?: string;
            /** Format: date-time */
            changedAt?: string;
            note?: string;
        };
        ItemVersionSummaryResponse: {
            /** Format: int32 */
            versionNo?: number;
            /** @enum {string} */
            action?: "CREATE" | "UPDATE" | "DELETE" | "RESTORE";
            changedFields?: string[];
            changedBy?: string;
            /** Format: date-time */
            changedAt?: string;
            note?: string;
        };
        Label: {
            id?: string;
            code?: string;
            name?: string;
            /** @enum {string} */
            kind?: "PLACE" | "ITEM";
            placeId?: string;
            placeName?: string;
            /** Format: int32 */
            quantity?: number;
        };
        LineCorrection: {
            id?: string;
            itemId?: string;
            label?: string;
            /** Format: int32 */
            qty?: number;
            condition?: string;
            /** @enum {string} */
            outcome?: "OK" | "MISSING" | "DAMAGED" | "REPLACED" | "UNVERIFIED" | "EXTRA";
            note?: string;
        };
        MaintenanceCreateRequest: {
            itemId: string;
            /** @enum {string} */
            kind: "REPAIR" | "SERVICE";
            /** Format: date */
            doneOn: string;
            work: string;
            doneBy?: string;
            note?: string;
            cost?: string;
            markFixed?: boolean;
            /** Format: int32 */
            itemVersion?: number;
        };
        MaintenanceResponse: {
            id?: string;
            itemId?: string;
            /** @enum {string} */
            kind?: "REPAIR" | "SERVICE";
            /** Format: date */
            doneOn?: string;
            work?: string;
            doneBy?: string;
            note?: string;
            cost?: string;
            /** Format: date-time */
            createdAt?: string;
            createdBy?: string;
            /** Format: date-time */
            updatedAt?: string;
            updatedBy?: string;
            /** Format: int32 */
            version?: number;
        };
        MaintenanceUpdateRequest: {
            /** Format: int32 */
            version: number;
            /** @enum {string} */
            kind: "REPAIR" | "SERVICE";
            /** Format: date */
            doneOn: string;
            work: string;
            doneBy?: string;
            note?: string;
            cost?: string;
        };
        MaintenanceVersionRequest: {
            /** Format: int32 */
            version: number;
        };
        MissingCodes: {
            /** Format: int32 */
            places?: number;
            /** Format: int32 */
            items?: number;
        };
        Note: {
            id?: string;
            actorName?: string;
            note?: string;
            /** Format: date-time */
            createdAt?: string;
        };
        NoteRequest: {
            actorId: string;
            note: string;
        };
        Observation: {
            workspaceId?: string;
            id?: string;
            inventoryId?: string;
            placeId?: string;
            itemId?: string;
            itemName?: string;
            /** Format: int32 */
            quantity?: number;
            /** @enum {string} */
            conditionState?: "OK" | "DAMAGED" | "NOT_FOUND" | "UNVERIFIED";
            /** @enum {string} */
            identification?: "QR" | "MANUAL" | "UNVERIFIED";
            note?: string;
            /** Format: date-time */
            observedAt?: string;
            inspectorId?: string;
            previousId?: string;
            requestId?: string;
            /** Format: date-time */
            createdAt?: string;
            createdBy?: string;
            /** Format: date-time */
            updatedAt?: string;
            updatedBy?: string;
            /** Format: int32 */
            version?: number;
            /** Format: date-time */
            deletedAt?: string;
        };
        Observe: {
            /** Format: int32 */
            version: number;
            placeId: string;
            itemId?: string;
            itemName?: string;
            /** Format: int32 */
            quantity?: number;
            /** @enum {string} */
            condition: "OK" | "DAMAGED" | "NOT_FOUND" | "UNVERIFIED";
            /** @enum {string} */
            identification: "QR" | "MANUAL" | "UNVERIFIED";
            scannedCode?: string;
            note?: string;
            inspectorId: string;
            /** Format: date-time */
            observedAt?: string;
            previousId?: string;
            requestId?: string;
            requireUnchanged?: boolean;
        };
        OccupancyCreateRequest: {
            placeId: string;
            personId: string;
            /** @enum {string} */
            relation: "OWNER" | "RESIDENT" | "GUEST" | "STAFF" | "OTHER";
            /** Format: date */
            startDate: string;
            /** Format: date */
            endDate?: string;
            note?: string;
        };
        OccupancyEndRequest: {
            /** Format: int32 */
            version: number;
            /** Format: date */
            endDate?: string;
        };
        OccupancyResponse: {
            id?: string;
            placeId?: string;
            placeName?: string;
            personId?: string;
            personFullName?: string;
            /** @enum {string} */
            relation?: "OWNER" | "RESIDENT" | "GUEST" | "STAFF" | "OTHER";
            /** @enum {string} */
            stage?: "RECORDED" | "PLANNED" | "ACTIVE" | "ENDED" | "CANCELLED";
            /** Format: date */
            startDate?: string;
            /** Format: date */
            endDate?: string;
            /** Format: date */
            plannedStartDate?: string;
            /** Format: date */
            plannedEndDate?: string;
            /** @enum {string} */
            status?: "CURRENT" | "UPCOMING" | "PAST" | "CANCELLED";
            warnings?: ("OVERDUE_ARRIVAL" | "ARRIVAL_LAPSED" | "OVERDUE_RETURN" | "RETURN_PENDING" | "REVIEW_DUE")[];
            previousId?: string;
            nextId?: string;
            /** Format: date */
            reviewOn?: string;
            /** Format: date-time */
            returnReportedAt?: string;
            returnNote?: string;
            note?: string;
            /** Format: date-time */
            createdAt?: string;
            createdBy?: string;
            /** Format: date-time */
            updatedAt?: string;
            updatedBy?: string;
            /** Format: int32 */
            version?: number;
        };
        OccupancyTimelineResponse: {
            rows?: components["schemas"]["OccupancyResponse"][];
            truncated?: boolean;
        };
        OccupancyUpdateRequest: {
            /** Format: int32 */
            version: number;
            /** @enum {string} */
            relation: "OWNER" | "RESIDENT" | "GUEST" | "STAFF" | "OTHER";
            /** Format: date */
            startDate: string;
            /** Format: date */
            endDate?: string;
            note?: string;
        };
        OverviewResponse: {
            /** Format: int32 */
            places?: number;
            placeTypes?: components["schemas"]["PlaceTypeCount"][];
            /** Format: int32 */
            people?: number;
            /** Format: int32 */
            peopleLiving?: number;
            itemsByStatus?: {
                [key: string]: number;
            };
            missingCodes?: components["schemas"]["MissingCodes"];
            activityByDay?: components["schemas"]["DayActivity"][];
            endingSoon?: components["schemas"]["EndingSoon"];
            costs?: components["schemas"]["CostTimelineResponse"];
            stays?: components["schemas"]["StayOpsResponse"];
        };
        OwnershipCreateRequest: {
            placeId: string;
            personId: string;
            sharePercent?: number;
            /** Format: date */
            startDate: string;
            /** Format: date */
            endDate?: string;
            documentNo?: string;
            note?: string;
        };
        OwnershipEndRequest: {
            /** Format: int32 */
            version: number;
            /** Format: date */
            endDate?: string;
        };
        OwnershipResponse: {
            id?: string;
            placeId?: string;
            placeName?: string;
            personId?: string;
            personFullName?: string;
            sharePercent?: number;
            /** Format: date */
            startDate?: string;
            /** Format: date */
            endDate?: string;
            /** @enum {string} */
            status?: "CURRENT" | "UPCOMING" | "PAST";
            documentNo?: string;
            note?: string;
            /** Format: date-time */
            createdAt?: string;
            createdBy?: string;
            /** Format: date-time */
            updatedAt?: string;
            updatedBy?: string;
            /** Format: int32 */
            version?: number;
        };
        OwnershipTransferRequest: {
            /** Format: int32 */
            version: number;
            toPersonId: string;
            /** Format: date */
            transferDate?: string;
            documentNo?: string;
            note?: string;
        };
        OwnershipTransferResponse: {
            ended?: components["schemas"]["OwnershipResponse"];
            started?: components["schemas"]["OwnershipResponse"];
        };
        OwnershipUpdateRequest: {
            /** Format: int32 */
            version: number;
            sharePercent?: number;
            /** Format: date */
            startDate: string;
            /** Format: date */
            endDate?: string;
            documentNo?: string;
            note?: string;
        };
        Packet: {
            summary?: components["schemas"]["PacketSummary"];
            snapshot?: components["schemas"]["Snapshot"];
            notes?: components["schemas"]["Note"][];
        };
        PacketSummary: {
            id?: string;
            /** Format: date */
            shiftOn?: string;
            placeId?: string;
            placeName?: string;
            outgoingName?: string;
            incomingName?: string;
            note?: string;
            /** Format: date-time */
            createdAt?: string;
        };
        PageReport: {
            items?: components["schemas"]["Report"][];
            nextBefore?: string;
        };
        PageSuspension: {
            items?: components["schemas"]["Suspension"][];
            nextBefore?: string;
        };
        PendingReview: {
            id?: string;
            inventoryId?: string;
            inventoryName?: string;
            placeId?: string;
            placeName?: string;
            itemName?: string;
            /** @enum {string} */
            condition?: "OK" | "DAMAGED" | "NOT_FOUND" | "UNVERIFIED";
            /** Format: int32 */
            quantity?: number;
            note?: string;
            /** Format: date-time */
            observedAt?: string;
            inspectorName?: string;
            managerName?: string;
        };
        PersonDetailResponse: {
            id?: string;
            fullName?: string;
            phone?: string;
            email?: string;
            idType?: string;
            idNumber?: string;
            /** Format: date */
            dateOfBirth?: string;
            /** @enum {string} */
            gender?: "MALE" | "FEMALE" | "OTHER";
            note?: string;
            attributes?: {
                [key: string]: unknown;
            };
            avatarFileId?: string;
            /** Format: date-time */
            createdAt?: string;
            createdBy?: string;
            /** Format: date-time */
            updatedAt?: string;
            updatedBy?: string;
            /** Format: int32 */
            version?: number;
            /** Format: date-time */
            deletedAt?: string;
            currentOccupancies?: components["schemas"]["OccupancyResponse"][];
        };
        PersonRequest: {
            fullName: string;
            phone?: string;
            /** Format: email */
            email?: string;
            idType?: string;
            idNumber?: string;
            /** Format: date */
            dateOfBirth?: string;
            /** @enum {string} */
            gender?: "MALE" | "FEMALE" | "OTHER";
            note?: string;
            attributes?: {
                [key: string]: unknown;
            };
            avatarFileId?: string;
            versionNote?: string;
        };
        PersonResponse: {
            id?: string;
            fullName?: string;
            phone?: string;
            idType?: string;
            idNumber?: string;
            /** @enum {string} */
            gender?: "MALE" | "FEMALE" | "OTHER";
            avatarFileId?: string;
            /** Format: int32 */
            version?: number;
        };
        PersonRestoreRequest: {
            /** Format: int32 */
            version: number;
            note?: string;
        };
        PersonSnapshot: {
            id?: string;
            fullName?: string;
            phone?: string;
            email?: string;
            idType?: string;
            idNumber?: string;
            /** Format: date */
            dateOfBirth?: string;
            /** @enum {string} */
            gender?: "MALE" | "FEMALE" | "OTHER";
            note?: string;
            attributes?: {
                [key: string]: unknown;
            };
            avatarFileId?: string;
            /** Format: date-time */
            deletedAt?: string;
        };
        PersonUpdateRequest: {
            /** Format: int32 */
            version: number;
            fullName: string;
            phone?: string;
            /** Format: email */
            email?: string;
            idType?: string;
            idNumber?: string;
            /** Format: date */
            dateOfBirth?: string;
            /** @enum {string} */
            gender?: "MALE" | "FEMALE" | "OTHER";
            note?: string;
            attributes?: {
                [key: string]: unknown;
            };
            avatarFileId?: string;
            versionNote?: string;
        };
        PersonVersionResponse: {
            /** Format: int32 */
            versionNo?: number;
            /** @enum {string} */
            action?: "CREATE" | "UPDATE" | "DELETE" | "RESTORE";
            snapshot?: components["schemas"]["PersonSnapshot"];
            changedFields?: string[];
            changedBy?: string;
            /** Format: date-time */
            changedAt?: string;
            note?: string;
        };
        PersonVersionRestoreRequest: {
            /** Format: int32 */
            version: number;
            note?: string;
        };
        PersonVersionSummaryResponse: {
            /** Format: int32 */
            versionNo?: number;
            /** @enum {string} */
            action?: "CREATE" | "UPDATE" | "DELETE" | "RESTORE";
            changedFields?: string[];
            changedBy?: string;
            /** Format: date-time */
            changedAt?: string;
            note?: string;
        };
        Phase: {
            /** Format: int32 */
            version: number;
            personId: string;
        };
        PlaceAddressRequest: {
            /** Format: int32 */
            version: number;
            address: components["schemas"]["AddressRequest"];
            note?: string;
        };
        PlaceCreateRequest: {
            parentId?: string;
            placeTypeId: string;
            name: string;
            description?: string;
            /** @enum {string} */
            status?: "ACTIVE" | "INACTIVE";
            /** Format: int32 */
            capacity?: number;
            attributes?: {
                [key: string]: unknown;
            };
            coverFileId?: string;
            address?: components["schemas"]["AddressRequest"];
            note?: string;
        };
        PlaceDetailResponse: {
            id?: string;
            parentId?: string;
            placeTypeId?: string;
            path?: string;
            /** Format: int32 */
            depth?: number;
            code?: string;
            name?: string;
            description?: string;
            /** @enum {string} */
            status?: "ACTIVE" | "INACTIVE";
            /** Format: int32 */
            capacity?: number;
            /** Format: int32 */
            occupantCount?: number;
            attributes?: {
                [key: string]: unknown;
            };
            coverFileId?: string;
            /** Format: date-time */
            createdAt?: string;
            createdBy?: string;
            /** Format: date-time */
            updatedAt?: string;
            updatedBy?: string;
            /** Format: int32 */
            version?: number;
            /** Format: date-time */
            deletedAt?: string;
            ancestors?: components["schemas"]["PlaceRef"][];
            address?: components["schemas"]["AddressResponse"];
            effectiveAddress?: components["schemas"]["EffectiveAddressResponse"];
        };
        PlaceMoveRequest: {
            /** Format: int32 */
            version: number;
            parentId?: string;
            note?: string;
        };
        PlacePrepClearRequest: {
            /** Format: int32 */
            version: number;
            /** Format: date */
            clearedOn: string;
            note?: string;
            clearedById?: string;
        };
        PlacePrepRequest: {
            reason: string;
            /** Format: date */
            dueOn?: string;
            assigneeId?: string;
        };
        PlacePrepResponse: {
            id?: string;
            placeId?: string;
            reason?: string;
            /** Format: date */
            dueOn?: string;
            assigneeId?: string;
            assigneeName?: string;
            /** Format: date */
            clearedOn?: string;
            clearNote?: string;
            clearedById?: string;
            clearedByName?: string;
            /** Format: date-time */
            clearedAt?: string;
            /** Format: date-time */
            createdAt?: string;
            /** Format: date-time */
            updatedAt?: string;
            /** Format: int32 */
            version?: number;
        };
        PlaceRef: {
            id?: string;
            name?: string;
        };
        PlaceResponse: {
            id?: string;
            parentId?: string;
            placeTypeId?: string;
            code?: string;
            name?: string;
            /** @enum {string} */
            status?: "ACTIVE" | "INACTIVE";
            /** Format: int32 */
            depth?: number;
            coverFileId?: string;
            /** Format: int32 */
            version?: number;
            hasChildren?: boolean;
        };
        PlaceRestoreRequest: {
            /** Format: int32 */
            version: number;
            note?: string;
        };
        PlaceSearchResponse: {
            id?: string;
            parentId?: string;
            placeTypeId?: string;
            code?: string;
            name?: string;
            /** @enum {string} */
            status?: "ACTIVE" | "INACTIVE";
            /** Format: int32 */
            depth?: number;
            coverFileId?: string;
            /** Format: int32 */
            version?: number;
            hasChildren?: boolean;
            ancestors?: components["schemas"]["PlaceRef"][];
        };
        PlaceSnapshot: {
            id?: string;
            parentId?: string;
            placeTypeId?: string;
            path?: string;
            /** Format: int32 */
            depth?: number;
            code?: string;
            name?: string;
            description?: string;
            /** @enum {string} */
            status?: "ACTIVE" | "INACTIVE";
            /** Format: int32 */
            capacity?: number;
            attributes?: {
                [key: string]: unknown;
            };
            coverFileId?: string;
            /** Format: date-time */
            deletedAt?: string;
            address?: components["schemas"]["AddressSnapshot"];
        };
        PlaceTypeCount: {
            typeId?: string;
            name?: string;
            /** Format: int32 */
            total?: number;
            /** Format: int32 */
            occupied?: number;
        };
        PlaceTypeCreateRequest: {
            code: string;
            name: string;
            description?: string;
            /** Format: int32 */
            sortOrder?: number;
        };
        PlaceTypeResponse: {
            id?: string;
            code?: string;
            name?: string;
            description?: string;
            /** Format: int32 */
            sortOrder?: number;
            /** @enum {string} */
            status?: "ACTIVE" | "ARCHIVED";
            /** Format: date-time */
            createdAt?: string;
            /** Format: date-time */
            updatedAt?: string;
        };
        PlaceTypeUpdateRequest: {
            name: string;
            description?: string;
            /** Format: int32 */
            sortOrder?: number;
        };
        PlaceUpdateRequest: {
            /** Format: int32 */
            version: number;
            placeTypeId: string;
            name: string;
            description?: string;
            /** @enum {string} */
            status: "ACTIVE" | "INACTIVE";
            /** Format: int32 */
            capacity?: number;
            attributes?: {
                [key: string]: unknown;
            };
            coverFileId?: string;
            note?: string;
        };
        PlaceVersionResponse: {
            /** Format: int32 */
            versionNo?: number;
            /** @enum {string} */
            action?: "CREATE" | "UPDATE" | "DELETE" | "RESTORE";
            snapshot?: components["schemas"]["PlaceSnapshot"];
            changedFields?: string[];
            changedBy?: string;
            /** Format: date-time */
            changedAt?: string;
            note?: string;
        };
        PlaceVersionRestoreRequest: {
            /** Format: int32 */
            version: number;
            note?: string;
        };
        PlaceVersionSummaryResponse: {
            /** Format: int32 */
            versionNo?: number;
            /** @enum {string} */
            action?: "CREATE" | "UPDATE" | "DELETE" | "RESTORE";
            changedFields?: string[];
            changedBy?: string;
            /** Format: date-time */
            changedAt?: string;
            note?: string;
        };
        PrepInput: {
            reason: string;
            /** Format: date */
            dueOn?: string;
            assigneeId?: string;
        };
        Preview: {
            fingerprint?: string;
            snapshot?: components["schemas"]["Snapshot"];
        };
        /** @description Error response (RFC 9457 Problem Details) */
        ProblemDetail: {
            /** Format: uri */
            type?: string;
            title?: string;
            /** Format: int32 */
            status?: number;
            detail?: string;
            /** Format: uri */
            instance?: string;
            /** @description Machine-readable reason, when there is one; VERSION_CONFLICT means read again */
            code?: string;
        };
        Report: {
            id?: string;
            placeId?: string;
            placeName?: string;
            occupancyId?: string;
            reporterId?: string;
            reporterName?: string;
            ownerId?: string;
            ownerName?: string;
            proposedOwnerId?: string;
            proposedOwnerName?: string;
            /** @enum {string} */
            channel?: "PHONE" | "MESSAGE" | "IN_PERSON";
            description?: string;
            /** Format: date-time */
            receivedAt?: string;
            /** Format: date-time */
            observedAt?: string;
            /** Format: date-time */
            nextUpdateAt?: string;
            /** @enum {string} */
            severity?: "UNASSESSED" | "ROUTINE" | "HANDOVER" | "URGENT";
            /** @enum {string} */
            status?: "RECEIVED" | "VERIFYING" | "IN_PROGRESS" | "AWAITING_REPLY" | "CLOSED";
            /** @enum {string} */
            replyOutcome?: "NOTIFIED" | "UNREACHABLE";
            /** Format: int32 */
            version?: number;
        };
        ReportDetail: {
            report?: components["schemas"]["Report"];
            work?: components["schemas"]["ReportWork"][];
            availableWork?: components["schemas"]["ReportWork"][];
            suspensions?: components["schemas"]["Suspension"][];
            events?: components["schemas"]["Event"][];
        };
        ReportWork: {
            id?: string;
            title?: string;
            status?: string;
            /** Format: date */
            dueOn?: string;
            assigneeName?: string;
        };
        ResolveRequest: {
            /** Format: int32 */
            version: number;
            /** Format: date */
            resolvedOn: string;
            resolution: string;
            resolvedById?: string;
        };
        Responsibility: {
            placeId?: string;
            name?: string;
            coordinatorId?: string;
            coordinatorName?: string;
            assigneeId?: string;
            assigneeName?: string;
        };
        ResponsibilityUpdate: {
            coordinatorId: string;
            assigneeId?: string;
        };
        Review: {
            /** Format: int32 */
            version: number;
            placeId: string;
            itemId?: string;
            observationId?: string;
            /** @enum {string} */
            outcome: "VERIFIED" | "MISSING" | "DAMAGED" | "MISPLACED" | "EXPLAINED" | "UNVERIFIED";
            /** Format: int32 */
            quantity?: number;
            note: string;
            reviewerId: string;
            replacesId?: string;
            needsWork?: boolean;
            workId?: string;
            assigneeId?: string;
            /** Format: date */
            dueOn?: string;
            blocksHandover?: boolean;
        };
        Room: {
            placeId?: string;
            name?: string;
            code?: string;
            enteredBy?: string;
            /** Format: date-time */
            enteredAt?: string;
            /** Format: date-time */
            countedAt?: string;
        };
        RoomCheck: {
            /** Format: int32 */
            version: number;
            personId: string;
            scannedCode?: string;
        };
        RowMessage: {
            /** @enum {string} */
            level?: "ERROR" | "WARNING";
            column?: string;
            text?: string;
        };
        RowReport: {
            /** Format: int32 */
            row?: number;
            label?: string;
            code?: string;
            /** @enum {string} */
            status?: "OK" | "WARNING" | "ERROR";
            messages?: components["schemas"]["RowMessage"][];
        };
        ScheduleRow: {
            stayId?: string;
            placeId?: string;
            placeName?: string;
            personName?: string;
            kind?: string;
            stage?: string;
            /** Format: date */
            day?: string;
            /** Format: date */
            planned?: string;
            /** Format: date */
            handedOn?: string;
            handedTime?: string;
            /** Format: date-time */
            confirmedAt?: string;
            /** Format: date-time */
            reportedAt?: string;
            relatedStayId?: string;
            /** Format: int32 */
            free?: number;
            needsPrep?: boolean;
            blockers?: components["schemas"]["ScheduleBlocker"][];
            /** Format: int32 */
            checklistRemaining?: number;
            suspensions?: components["schemas"]["SuspensionNotice"][];
        };
        SetupResponse: {
            created?: boolean;
        };
        SheetReport: {
            /** @enum {string} */
            sheet?: "PLACE" | "PERSON" | "OCCUPANCY" | "OWNERSHIP" | "ITEM";
            name?: string;
            /** Format: int32 */
            rows?: number;
            /** Format: int32 */
            errors?: number;
            /** Format: int32 */
            warnings?: number;
            items?: components["schemas"]["RowReport"][];
        };
        Snapshot: {
            work?: components["schemas"]["WorkView"][];
            reviews?: components["schemas"]["PendingReview"][];
        };
        StayCancelRequest: {
            /** Format: int32 */
            version: number;
            reason: string;
        };
        StayContactRequest: {
            /** Format: int32 */
            version: number;
            note: string;
            /** Format: date */
            reviewOn?: string;
        };
        StayCorrectRequest: {
            /** Format: int32 */
            version: number;
            /** Format: date */
            startDate?: string;
            /** Format: date */
            endDate?: string;
            reason: string;
        };
        StayDocumentRequest: {
            docType: string;
            refNo?: string;
            /** Format: date */
            validFrom?: string;
            /** Format: date */
            validUntil?: string;
            deposit?: string;
            note?: string;
        };
        StayDocumentResponse: {
            id?: string;
            occupancyId?: string;
            docType?: string;
            refNo?: string;
            /** Format: date */
            validFrom?: string;
            /** Format: date */
            validUntil?: string;
            deposit?: string;
            note?: string;
            replacedBy?: string;
            /** Format: date-time */
            createdAt?: string;
            /** Format: int32 */
            version?: number;
        };
        StayDocumentUpdateRequest: {
            /** Format: int32 */
            version: number;
            docType: string;
            refNo?: string;
            /** Format: date */
            validFrom?: string;
            /** Format: date */
            validUntil?: string;
            deposit?: string;
            note?: string;
        };
        StayEventResponse: {
            id?: string;
            /** @enum {string} */
            kind?: "PLANNED" | "RESCHEDULED" | "CONTACT" | "CHECKED_IN" | "EXTENDED" | "RETURN_REPORTED" | "CHECKED_OUT" | "CANCELLED" | "REINSTATED" | "MOVE_PLANNED" | "CORRECTED" | "HANDOVER_CORRECTED";
            placeId?: string;
            placeName?: string;
            fromPlaceId?: string;
            fromPlaceName?: string;
            /** Format: date */
            fromStart?: string;
            /** Format: date */
            fromEnd?: string;
            /** Format: date */
            toStart?: string;
            /** Format: date */
            toEnd?: string;
            reason?: string;
            /** Format: date */
            reviewOn?: string;
            handoverId?: string;
            detail?: {
                [key: string]: unknown;
            };
            /** Format: date-time */
            createdAt?: string;
            createdBy?: string;
        };
        StayExtendRequest: {
            /** Format: int32 */
            version: number;
            /** Format: date */
            plannedEndDate?: string;
            reason: string;
            overCapacityReason?: string;
        };
        StayMoveRequest: {
            /** Format: int32 */
            version: number;
            placeId: string;
            /** Format: date */
            plannedStartDate: string;
            /** Format: date */
            plannedEndDate?: string;
            /** Format: date */
            leaveOn: string;
            reason: string;
            overCapacityReason?: string;
        };
        StayOpsResponse: {
            /** Format: int32 */
            arrivingSoon?: number;
            /** Format: int32 */
            overdueArrivals?: number;
            /** Format: int32 */
            overdueReturns?: number;
            /** Format: int32 */
            openIssues?: number;
            /** Format: int32 */
            placesNeedingPrep?: number;
        };
        StayPlanRequest: {
            placeId: string;
            personId: string;
            /** @enum {string} */
            relation: "OWNER" | "RESIDENT" | "GUEST" | "STAFF" | "OTHER";
            /** Format: date */
            plannedStartDate: string;
            /** Format: date */
            plannedEndDate?: string;
            note?: string;
            overCapacityReason?: string;
            previousId?: string;
        };
        StayReinstateRequest: {
            /** Format: int32 */
            version: number;
            reason: string;
            overCapacityReason?: string;
        };
        StayRescheduleRequest: {
            /** Format: int32 */
            version: number;
            placeId?: string;
            /** Format: date */
            plannedStartDate: string;
            /** Format: date */
            plannedEndDate?: string;
            reason: string;
            overCapacityReason?: string;
        };
        StayReturnReportRequest: {
            /** Format: int32 */
            version: number;
            note?: string;
        };
        Summary: {
            /** Format: int32 */
            blocking?: number;
            /** Format: int32 */
            overdue?: number;
            /** Format: int32 */
            pending?: number;
            /** Format: int32 */
            unassigned?: number;
            /** Format: date */
            onDate?: string;
        };
        Suspension: {
            id?: string;
            placeId?: string;
            placeName?: string;
            reportId?: string;
            ownerId?: string;
            ownerName?: string;
            reason?: string;
            /** Format: date */
            startsOn?: string;
            /** Format: date */
            expectedThrough?: string;
            /** Format: date-time */
            reviewAt?: string;
            /** @enum {string} */
            state?: "TEMPORARY" | "CONFIRMED" | "RELEASED" | "CANCELLED";
            /** Format: date-time */
            createdAt?: string;
            /** Format: date-time */
            closedAt?: string;
            /** Format: int32 */
            version?: number;
        };
        SuspensionDetail: {
            suspension?: components["schemas"]["Suspension"];
            affected?: components["schemas"]["AffectedStay"][];
            events?: components["schemas"]["Event"][];
        };
        SuspensionNotice: {
            id?: string;
            reason?: string;
            /** Format: date */
            startsOn?: string;
            /** Format: date */
            expectedThrough?: string;
            /** Format: date-time */
            reviewAt?: string;
            ownerName?: string;
            /** @enum {string} */
            restriction?: "BLOCKED" | "CONDITIONAL";
        };
        TodoResponse: {
            key?: string;
            /** @enum {string} */
            kind?: "BROKEN" | "WARRANTY" | "SERVICE" | "ARRIVAL" | "MOVE_OUT" | "STAY_REVIEW" | "DOCUMENT" | "HANDOVER_ISSUE" | "PLACE_PREP" | "CUSTOM_DATE";
            /** Format: date */
            dueOn?: string;
            /** Format: date-time */
            since?: string;
            isNew?: boolean;
            subjectType?: string;
            subjectId?: string;
            subjectName?: string;
            subjectCode?: string;
            context?: string;
        };
        TodoSummaryResponse: {
            /** Format: int32 */
            total?: number;
            byKind?: {
                [key: string]: number;
            };
            /** Format: int32 */
            newCount?: number;
            latest?: components["schemas"]["TodoResponse"][];
        };
        Totals: {
            /** Format: int32 */
            rows?: number;
            /** Format: int32 */
            errors?: number;
            /** Format: int32 */
            warnings?: number;
        };
        TrashResponse: {
            /** @enum {string} */
            entityType?: "PLACE" | "PERSON" | "ITEM";
            id?: string;
            name?: string;
            code?: string;
            context?: string;
            /** Format: date-time */
            deletedAt?: string;
            deletedBy?: string;
            /** Format: int32 */
            version?: number;
        };
        UndatedPurchases: {
            /** Format: int32 */
            items?: number;
            amount?: string;
        };
        VacancyResponse: {
            placeId?: string;
            code?: string;
            name?: string;
            placeTypeId?: string;
            placeTypeName?: string;
            /** @enum {string} */
            status?: "ACTIVE" | "INACTIVE";
            ancestors?: components["schemas"]["PlaceRef"][];
            /** Format: int32 */
            capacity?: number;
            /** Format: int32 */
            occupantCount?: number;
            /** Format: int32 */
            peak?: number;
            /** Format: int32 */
            free?: number;
            needsPrep?: boolean;
            suspensions?: components["schemas"]["SuspensionNotice"][];
        };
        View: {
            inventory?: components["schemas"]["Inventory"];
            rooms?: components["schemas"]["Room"][];
            expected?: components["schemas"]["Expected"][];
            observations?: components["schemas"]["Observation"][];
            decisions?: components["schemas"]["Decision"][];
        };
        WaitingChange: {
            /** Format: int32 */
            version?: number;
            actorId: string;
            /** @enum {string} */
            action: "EDIT" | "CONTACT" | "HAND_OFF" | "TAKE_OVER" | "OFFER" | "ACCEPT" | "DECLINE" | "EXPIRE" | "WITHDRAW" | "BOOK" | "CANCEL" | "NO_NEED" | "REOPEN";
            note: string;
            criteria?: components["schemas"]["WaitingCriteria"];
            ownerId?: string;
            /** Format: date-time */
            reviewAt?: string;
            placeId?: string;
            offerId?: string;
            /** Format: date-time */
            deadlineAt?: string;
            /** Format: date-time */
            respondedAt?: string;
            /** @enum {string} */
            channel?: "PHONE" | "MESSAGE" | "IN_PERSON";
            checkedCapacity?: boolean;
            checkedConditions?: boolean;
            exceptionReason?: string;
        };
        WaitingCriteria: {
            /** Format: date */
            startsOn?: string;
            /** Format: date */
            endsOn?: string;
            rootPlaceId?: string;
            placeTypeId?: string;
            requiredNote?: string;
            preferredNote?: string;
            /** @enum {string} */
            channel?: "PHONE" | "MESSAGE" | "IN_PERSON";
            /** Format: date-time */
            reviewAt: string;
        };
        WaitingDetails: {
            entry?: components["schemas"]["WaitingEntry"];
            offers?: components["schemas"]["WaitingOffer"][];
            events?: components["schemas"]["WaitingEvent"][];
        };
        WaitingEntry: {
            need?: components["schemas"]["WaitingNeed"];
            activeOffer?: components["schemas"]["WaitingOffer"];
            /** @enum {string} */
            roomAvailability?: "READY" | "FULL" | "SUSPENDED" | "CHECK_REOPENING" | "NEEDS_PREP" | "CHECK_CAPACITY" | "INCOMPATIBLE" | "PAST_START" | "OTHER_OFFER" | "REPEAT_OFFER";
        };
        WaitingEvent: {
            id?: string;
            actorId?: string;
            actorName?: string;
            action?: string;
            note?: string;
            offerId?: string;
            occupancyId?: string;
            /** Format: date-time */
            at?: string;
        };
        WaitingIntake: {
            requestKey: string;
            personId: string;
            ownerId: string;
            criteria: components["schemas"]["WaitingCriteria"];
            note: string;
        };
        WaitingListPage: {
            items?: components["schemas"]["WaitingEntry"][];
            nextAfter?: string;
        };
        WaitingNeed: {
            id?: string;
            personId?: string;
            personName?: string;
            ownerId?: string;
            ownerName?: string;
            proposedOwnerId?: string;
            proposedOwnerName?: string;
            criteria?: components["schemas"]["WaitingCriteria"];
            rootPlaceName?: string;
            placeTypeName?: string;
            /** @enum {string} */
            status?: "INCOMPLETE" | "WAITING" | "OFFERED" | "PLACED" | "CANCELLED" | "NO_NEED";
            queueOrder?: string;
            /** Format: date-time */
            priorityAt?: string;
            activeOfferId?: string;
            occupancyId?: string;
            /** Format: date-time */
            createdAt?: string;
            /** Format: int32 */
            version?: number;
        };
        WaitingOffer: {
            id?: string;
            needId?: string;
            placeId?: string;
            placeName?: string;
            /** Format: date */
            startsOn?: string;
            /** Format: date */
            endsOn?: string;
            /** @enum {string} */
            channel?: "PHONE" | "MESSAGE" | "IN_PERSON";
            /** Format: date-time */
            offeredAt?: string;
            /** Format: date-time */
            deadlineAt?: string;
            /** Format: date-time */
            respondedAt?: string;
            /** @enum {string} */
            outcome?: "OPEN" | "ACCEPTED" | "DECLINED" | "EXPIRED" | "WITHDRAWN" | "UNAVAILABLE" | "BOOKED";
            checkedCapacity?: boolean;
        };
        WorkEvent: {
            workspaceId?: string;
            id?: string;
            workId?: string;
            action?: string;
            reason?: string;
            /** Format: date */
            previousDueOn?: string;
            /** Format: date */
            dueOn?: string;
            previousAssigneeId?: string;
            assigneeId?: string;
            /** @enum {string} */
            status?: "OPEN" | "IN_PROGRESS" | "VERIFY" | "DONE" | "NOT_APPLICABLE";
            /** Format: date */
            observedOn?: string;
            evidenceId?: string;
            actorId?: string;
            inventoryId?: string;
            /** Format: date-time */
            createdAt?: string;
            createdBy?: string;
            /** Format: date-time */
            updatedAt?: string;
            updatedBy?: string;
            /** Format: int32 */
            version?: number;
            /** Format: date-time */
            deletedAt?: string;
        };
        WorkItem: {
            workspaceId?: string;
            id?: string;
            sourceKey?: string;
            incidentKey?: string;
            caseKey?: string;
            title?: string;
            subjectType?: string;
            subjectId?: string;
            expectedResult?: string;
            /** @enum {string} */
            status?: "OPEN" | "IN_PROGRESS" | "VERIFY" | "DONE" | "NOT_APPLICABLE";
            coordinatorId?: string;
            assigneeId?: string;
            proposedAssigneeId?: string;
            /** Format: date */
            dueOn?: string;
            /** Format: date */
            sourceDueOn?: string;
            /** Format: date */
            remindOn?: string;
            /** Format: int32 */
            repeatDays?: number;
            /** Format: int32 */
            cycleDays?: number;
            nextStep?: string;
            blockingPrepId?: string;
            result?: string;
            /** Format: date */
            resolvedOn?: string;
            /** Format: date-time */
            createdAt?: string;
            createdBy?: string;
            /** Format: date-time */
            updatedAt?: string;
            updatedBy?: string;
            /** Format: int32 */
            version?: number;
            /** Format: date-time */
            deletedAt?: string;
        };
        WorkView: {
            work?: components["schemas"]["WorkItem"];
            assigneeName?: string;
            coordinatorName?: string;
            proposedAssigneeName?: string;
            overdue?: boolean;
            dueToday?: boolean;
            snoozed?: boolean;
            needsAttention?: boolean;
            subjectName?: string;
            subjectCode?: string;
            placeId?: string;
            placeName?: string;
            evidenceNote?: string;
            /** Format: date-time */
            evidenceAt?: string;
            evidenceInventoryId?: string;
            evidenceActor?: string;
            evidencePlaceId?: string;
            evidenceDecisionId?: string;
        };
        ScheduleBlocker: {
            id?: string;
            reason?: string;
            assigneeName?: string;
            /** Format: date */
            dueOn?: string;
            workId?: string;
            /** Format: date-time */
            updatedAt?: string;
            /** Format: int32 */
            overdueDays?: number;
        };
        Template: {
            /** Format: int32 */
            version?: number;
            rules: components["schemas"]["Rule"][];
        };
        Rule: {
            label: string;
            required?: boolean;
        };
        Checklist: {
            /** Format: int32 */
            version?: number;
            /** Format: int32 */
            templateVersion?: number;
            placeTypeId?: string;
            steps?: components["schemas"]["Step"][];
        };
        Step: {
            /** Format: int32 */
            position?: number;
            label?: string;
            required?: boolean;
            /** @enum {string} */
            outcome?: "TODO" | "PASS" | "FAIL";
            note?: string;
            prepId?: string;
        };
        SaveChecklist: {
            /** Format: int32 */
            version?: number;
            /** Format: int32 */
            templateVersion?: number;
            answers: components["schemas"]["Answer"][];
        };
        Answer: {
            /** Format: int32 */
            position?: number;
            /** @enum {string} */
            outcome: "TODO" | "PASS" | "FAIL";
            note?: string;
        };
        CursorPageTimelineEntry: {
            items?: components["schemas"]["TimelineEntry"][];
            nextCursor?: string;
        };
        TimelineEntry: {
            id?: string;
            /** Format: date-time */
            loggedAt?: string;
            /** @enum {string} */
            group?: "STAY" | "INVENTORY" | "MAINTENANCE" | "PREPARATION";
            kind?: string;
            recordId?: string;
            detailId?: string;
            title?: string;
            note?: string;
            /** Format: date */
            eventOn?: string;
        };
        Cost: {
            /** Format: int32 */
            version?: number;
            placeId?: string;
            estimate?: string;
            actual?: string;
            /** Format: date */
            spentOn?: string;
            maintenanceId?: string;
            maintenanceItemId?: string;
            maintenanceTitle?: string;
            reference?: string;
        };
        CostInput: {
            /** Format: int32 */
            version?: number;
            estimate?: string;
            actual?: string;
            /** Format: date */
            spentOn?: string;
            maintenanceId?: string;
            reference?: string;
        };
        ReconciliationRow: {
            id?: string;
            workId?: string;
            placeId?: string;
            placeName?: string;
            title?: string;
            estimate?: string;
            actual?: string;
            /** Format: date */
            day?: string;
            maintenanceId?: string;
            itemId?: string;
            approvedAmount?: string;
            actualMinusApproved?: string;
            /** @enum {string} */
            repairReview?: "AWAITING_COST" | "AWAITING_RECEIPT" | "NEEDS_REVIEW" | "EXCEEDS_APPROVAL" | "NO_APPROVAL" | "FOLLOW_UP" | "RECONCILED" | "EXCEPTION";
        };
        ReconciliationTotals: {
            estimate?: string;
            actual?: string;
            /** Format: int32 */
            count?: number;
        };
        OutsourcedQuoteInput: {
            vendor: string;
            contact: string;
            reference?: string;
            scope: string;
            priceBasis: string;
            amount: string;
            /** Format: date */
            validThrough: string;
            /** Format: date-time */
            proposedAt?: string;
        };
        OutsourcedRepairChange: {
            /** Format: int32 */
            version: number;
            /** @enum {string} */
            action: "START" | "ADD_QUOTE" | "SELECT_QUOTE" | "APPROVE" | "DECLINE" | "BOOK" | "CLEAR_BOOKING" | "PROGRESS" | "FINISHED" | "EMERGENCY_FINISHED" | "INSPECT_PASS" | "INSPECT_FAIL" | "CANCEL" | "REOPEN" | "WARRANTY_REOPEN" | "FOLLOW_UP_COST" | "RECONCILE" | "COST_EXCEPTION";
            actorId: string;
            note: string;
            approverId?: string;
            /** Format: int32 */
            quoteRevision?: number;
            quote?: components["schemas"]["OutsourcedQuoteInput"];
            /** Format: date-time */
            appointmentAt?: string;
            /** Format: date */
            reviewOn?: string;
            receipt?: string;
        };
        OutsourcedQuote: {
            /** Format: int32 */
            revision?: number;
            vendor?: string;
            contact?: string;
            reference?: string;
            scope?: string;
            priceBasis?: string;
            amount?: string;
            /** Format: date */
            validThrough?: string;
            /** Format: date-time */
            proposedAt?: string;
        };
        OutsourcedRepairDetail: {
            /** Format: int32 */
            version?: number;
            /** @enum {string} */
            stage?: "ASSESSING" | "APPROVED" | "BOOKED" | "VERIFYING" | "REWORK" | "ACCEPTED" | "CANCELLED";
            approverId?: string;
            approverName?: string;
            /** Format: int32 */
            selectedQuote?: number;
            /** Format: int32 */
            approvedQuote?: number;
            /** Format: date-time */
            appointmentAt?: string;
            quotes?: components["schemas"]["OutsourcedQuote"][];
            events?: components["schemas"]["OutsourcedRepairEvent"][];
            review?: components["schemas"]["OutsourcedRepairReview"];
        };
        OutsourcedRepairEvent: {
            /** Format: int32 */
            sequence?: number;
            /** @enum {string} */
            action?: "START" | "ADD_QUOTE" | "SELECT_QUOTE" | "APPROVE" | "DECLINE" | "BOOK" | "CLEAR_BOOKING" | "PROGRESS" | "FINISHED" | "EMERGENCY_FINISHED" | "INSPECT_PASS" | "INSPECT_FAIL" | "CANCEL" | "REOPEN" | "WARRANTY_REOPEN" | "FOLLOW_UP_COST" | "RECONCILE" | "COST_EXCEPTION";
            actorId?: string;
            actorName?: string;
            recordedBy?: string;
            /** Format: date-time */
            occurredAt?: string;
            note?: string;
            /** Format: int32 */
            quoteRevision?: number;
            /** Format: date-time */
            appointmentAt?: string;
            /** Format: date */
            reviewOn?: string;
            /** Format: int32 */
            costVersion?: number;
            actual?: string;
            /** Format: date */
            spentOn?: string;
            receipt?: string;
        };
        OutsourcedRepairReview: {
            /** @enum {string} */
            status?: "AWAITING_COST" | "AWAITING_RECEIPT" | "NEEDS_REVIEW" | "EXCEEDS_APPROVAL" | "NO_APPROVAL" | "FOLLOW_UP" | "RECONCILED" | "EXCEPTION";
            approved?: string;
            actual?: string;
            difference?: string;
            reference?: string;
            lastReview?: components["schemas"]["OutsourcedRepairEvent"];
        };
        OutsourcedRepairView: {
            repair?: components["schemas"]["OutsourcedRepairDetail"];
        };
        RepairWarrantyTermsInput: {
            /** Format: int32 */
            version: number;
            /** Format: int32 */
            inspectionSequence: number;
            /** @enum {string} */
            status: "CONFIRMED" | "NONE" | "UNCONFIRMED";
            vendor?: string;
            contact?: string;
            scope?: string;
            /** Format: date */
            startsOn?: string;
            /** Format: date */
            endsOn?: string;
            /** @enum {string} */
            deadlineBasis?: "DETECTED" | "NOTIFIED";
            reference: string;
            actorId: string;
        };
        RepairWarrantyCase: {
            id?: string;
            sourceWorkId?: string;
            /** Format: int32 */
            inspectionSequence?: number;
            /** Format: int32 */
            termsRevision?: number;
            placeId?: string;
            workId?: string;
            spendWorkId?: string;
            /** Format: int32 */
            version?: number;
            /** @enum {string} */
            stage?: "VERIFYING" | "WAITING_VENDOR" | "REPAIRING" | "INSPECTING" | "CLOSED" | "DISMISSED";
            /** @enum {string} */
            classification?: "ORIGINAL_FAULT" | "NEW_OCCURRENCE";
            /** @enum {string} */
            coverage?: "FULL" | "PARTIAL" | "REFUSED" | "EXPIRED" | "IN_HOUSE";
            fault?: string;
            reporterId?: string;
            ownerId?: string;
            /** Format: date-time */
            detectedAt?: string;
            /** Format: date-time */
            reviewAt?: string;
            /** Format: date-time */
            notifiedAt?: string;
            /** Format: date-time */
            appointmentAt?: string;
            /** Format: int32 */
            bookedQuote?: number;
            blocksHandover?: boolean;
        };
        RepairWarrantyCaseDetail: {
            incident?: components["schemas"]["RepairWarrantyCase"];
            terms?: components["schemas"]["RepairWarrantyTerms"];
            /** @enum {string} */
            eligibility?: "IN_PERIOD" | "OUTSIDE_PERIOD" | "NEEDS_EVIDENCE" | "NO_WARRANTY";
            ownerName?: string;
            reporterName?: string;
            reports?: string[];
            events?: components["schemas"]["RepairWarrantyEvent"][];
        };
        RepairWarrantyEvent: {
            /** Format: int32 */
            sequence?: number;
            /** @enum {string} */
            action?: "INTAKE" | "CLASSIFY" | "ADD_REPORT" | "CONTACT" | "UPDATE" | "DECIDE" | "PLAN_SPEND" | "BOOK" | "FINISHED" | "EMERGENCY_FINISHED" | "INSPECT_FAIL" | "INSPECT_PASS" | "DISMISS" | "REVIEW_ORIGINAL_COST";
            actorId?: string;
            actorName?: string;
            recordedBy?: string;
            /** Format: date-time */
            occurredAt?: string;
            note?: string;
            /** @enum {string} */
            coverage?: "FULL" | "PARTIAL" | "REFUSED" | "EXPIRED" | "IN_HOUSE";
            reportId?: string;
            /** Format: date-time */
            notifiedAt?: string;
            /** Format: date-time */
            appointmentAt?: string;
            /** Format: date-time */
            reviewAt?: string;
            ownerId?: string;
            /** Format: int32 */
            bookedQuote?: number;
        };
        RepairWarrantyTerms: {
            /** Format: int32 */
            revision?: number;
            /** Format: int32 */
            inspectionSequence?: number;
            /** @enum {string} */
            status?: "CONFIRMED" | "NONE" | "UNCONFIRMED";
            vendor?: string;
            contact?: string;
            scope?: string;
            /** Format: date */
            startsOn?: string;
            /** Format: date */
            endsOn?: string;
            /** @enum {string} */
            deadlineBasis?: "DETECTED" | "NOTIFIED";
            reference?: string;
            actorId?: string;
            actorName?: string;
            recordedBy?: string;
            /** Format: date-time */
            recordedAt?: string;
        };
        RepairWarrantyView: {
            /** Format: int32 */
            inspectionSequence?: number;
            vendor?: string;
            contact?: string;
            terms?: components["schemas"]["RepairWarrantyTerms"][];
            cases?: components["schemas"]["RepairWarrantyCaseDetail"][];
        };
        RepairWarrantyIntake: {
            /** Format: int32 */
            inspectionSequence: number;
            fault: string;
            note: string;
            reporterId: string;
            ownerId: string;
            actorId: string;
            /** Format: date-time */
            detectedAt: string;
            /** Format: date-time */
            reviewAt: string;
            blocksHandover: boolean;
            reportId?: string;
        };
        RepairWarrantyChange: {
            /** Format: int32 */
            version: number;
            /** @enum {string} */
            action: "INTAKE" | "CLASSIFY" | "ADD_REPORT" | "CONTACT" | "UPDATE" | "DECIDE" | "PLAN_SPEND" | "BOOK" | "FINISHED" | "EMERGENCY_FINISHED" | "INSPECT_FAIL" | "INSPECT_PASS" | "DISMISS" | "REVIEW_ORIGINAL_COST";
            actorId: string;
            note: string;
            /** @enum {string} */
            classification?: "ORIGINAL_FAULT" | "NEW_OCCURRENCE";
            /** @enum {string} */
            coverage?: "FULL" | "PARTIAL" | "REFUSED" | "EXPIRED" | "IN_HOUSE";
            ownerId?: string;
            reportId?: string;
            /** Format: date-time */
            notifiedAt?: string;
            /** Format: date-time */
            reviewAt?: string;
            /** Format: date-time */
            appointmentAt?: string;
            /** Format: date */
            dueOn?: string;
            expectedResult?: string;
            /** Format: int32 */
            quoteRevision?: number;
        };
        RepairWarrantySource: {
            workId?: string;
            title?: string;
            /** Format: date */
            resolvedOn?: string;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    list_15: {
        parameters: {
            query?: {
                entityType?: string;
                action?: "CREATE" | "UPDATE" | "DELETE" | "RESTORE";
                changedBy?: string;
                from?: string;
                to?: string;
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPageActivityResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list_14: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CodeRuleResponse"][];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    put: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                target: "PLACE" | "ITEM";
                typeId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CodeRuleRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CodeRuleResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    delete_9: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                target: "PLACE" | "ITEM";
                typeId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    backfill: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CodeBackfillResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    status: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CodeStatusResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    items_1: {
        parameters: {
            query?: {
                /** @description Tháng dạng yyyy-MM; trống là không chặn đầu này */
                from?: string;
                /** @description Tháng dạng yyyy-MM; trống là không chặn đầu này */
                to?: string;
                /** @description Địa điểm, tính cả mọi nơi bên trong; trống là cả không gian */
                rootId?: string;
                categoryId?: string;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CostItemsResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    ofItem: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                itemId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CostAmounts"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    places: {
        parameters: {
            query?: {
                /** @description Tháng dạng yyyy-MM; trống là không chặn đầu này */
                from?: string;
                /** @description Tháng dạng yyyy-MM; trống là không chặn đầu này */
                to?: string;
                /** @description Địa điểm, tính cả mọi nơi bên trong; trống là cả không gian */
                rootId?: string;
                categoryId?: string;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CostPlacesResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    reconciliation: {
        parameters: {
            query?: {
                /** @description Tháng dạng yyyy-MM; trống là không chặn đầu này */
                from?: string;
                /** @description Tháng dạng yyyy-MM; trống là không chặn đầu này */
                to?: string;
                /** @description Địa điểm, tính cả mọi nơi bên trong; trống là cả không gian */
                rootId?: string;
                categoryId?: string;
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CostReconciliation"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    timeline_1: {
        parameters: {
            query?: {
                unit?: "MONTH" | "YEAR";
                /** @description Tháng dạng yyyy-MM; trống là không chặn đầu này */
                from?: string;
                /** @description Tháng dạng yyyy-MM; trống là không chặn đầu này */
                to?: string;
                /** @description Địa điểm, tính cả mọi nơi bên trong; trống là cả không gian */
                rootId?: string;
                categoryId?: string;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CostTimelineResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    costReconciliation: {
        parameters: {
            query?: {
                from?: string;
                to?: string;
                rootId?: string;
                categoryId?: string;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    items: {
        parameters: {
            query?: {
                status?: "IN_USE" | "BROKEN" | "STORED" | "REMOVED";
                categoryId?: string;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    people: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    workspace: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list_9: {
        parameters: {
            query: {
                target: "PLACE" | "PERSON" | "ITEM";
                typeId?: string;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["FieldDefResponse"][];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    create_10: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FieldDefCreateRequest"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["FieldDefResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    get_7: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["FieldDefResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    update_9: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FieldDefUpdateRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["FieldDefResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    archive_2: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["FieldDefResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    unarchive_2: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["FieldDefResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    followUp: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FollowUpRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["HandoverLineResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    resolve: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ResolveRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["HandoverLineResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    getHandoverSchedule: {
        parameters: {
            query: {
                from: string;
                days?: number;
                placeId?: string;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ScheduleRow"][];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    correct_1: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["HandoverCorrectionRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["HandoverResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    commit: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "multipart/form-data": {
                    /** Format: binary */
                    file: string;
                };
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ImportReport"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    preview: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "multipart/form-data": {
                    /** Format: binary */
                    file: string;
                };
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ImportReport"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    template: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    listInventories: {
        parameters: {
            query?: {
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPageInventory"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    createInventory: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateInventory"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["View"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    getInventory: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["View"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    confirmInventory: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Phase"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["View"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    recordInventoryDecision: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Review"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["View"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    recordObservation: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Observe"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["View"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    finishInventoryRoom: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
                placeId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RoomCheck"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["View"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    enterInventoryRoom: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
                placeId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RoomCheck"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["View"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    submitInventory: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Phase"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["View"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    identifyInventoryLabel: {
        parameters: {
            query: {
                kind: "PLACE" | "ITEM";
                code: string;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["Label"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    listInventoryLabels: {
        parameters: {
            query: {
                kind: "PLACE" | "ITEM";
                rootId?: string;
                categoryId?: string;
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPageLabel"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    listPendingInventoryReviews: {
        parameters: {
            query: {
                shiftOn: string;
                placeId?: string;
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPagePendingReview"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list_8: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ItemCategoryResponse"][];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    create_9: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ItemCategoryRequest"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ItemCategoryResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    get_6: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ItemCategoryResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    update_8: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ItemCategoryRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ItemCategoryResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    delete_8: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    archive_1: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ItemCategoryResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    unarchive_1: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ItemCategoryResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list_7: {
        parameters: {
            query?: {
                placeId?: string;
                removed?: boolean;
                subtreeOf?: string;
                categoryId?: string;
                ownerId?: string;
                status?: "IN_USE" | "BROKEN" | "STORED" | "REMOVED";
                q?: string;
                rootId?: string;
                /** @description khoá:phép:giá trị (has, eq, gte, lte, set, unset); lặp tối đa 3 lần; chỉ với categoryId hoặc không phạm vi */
                attr?: string[];
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPageItemResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    create_8: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ItemRequest"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ItemDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    get_5: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ItemDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    update_7: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ItemUpdateRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ItemDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    delete_7: {
        parameters: {
            query: {
                version: number;
                note?: string;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    move_2: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ItemMoveRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ItemDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    changeOwner: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ItemOwnerRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ItemDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    putBack: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ItemVersionRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ItemDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    reissueCode_1: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CodeReissueRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ItemDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    remove: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ItemRemoveRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ItemDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    replace: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ItemReplaceRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ItemReplaceResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    restore_3: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ItemVersionRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ItemDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    versions_2: {
        parameters: {
            query?: {
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPageItemVersionSummaryResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    version_2: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
                versionNo: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ItemVersionResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    restoreVersion_2: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
                versionNo: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ItemVersionRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ItemDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    search_2: {
        parameters: {
            query?: {
                name?: string;
                code?: string;
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPageItemResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list_6: {
        parameters: {
            query: {
                itemId: string;
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPageMaintenanceResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    create_7: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MaintenanceCreateRequest"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["MaintenanceResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    getMaintenance: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["MaintenanceResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    update_6: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MaintenanceUpdateRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["MaintenanceResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    delete_6: {
        parameters: {
            query: {
                version: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    restore_2: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MaintenanceVersionRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["MaintenanceResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list_4: {
        parameters: {
            query?: {
                placeId?: string;
                status?: "CURRENT" | "UPCOMING" | "PAST" | "CANCELLED";
                subtreeOf?: string;
                personId?: string;
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPageOccupancyResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    create_5: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OccupancyCreateRequest"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OccupancyResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    get_4: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OccupancyResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    update_5: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OccupancyUpdateRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OccupancyResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    delete_5: {
        parameters: {
            query: {
                version: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    cancel: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StayCancelRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OccupancyResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    checkIn: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CheckInRequest"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OccupancyResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    checkOut: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CheckOutRequest"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OccupancyResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    contact: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StayContactRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OccupancyResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    correct: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StayCorrectRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OccupancyResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list_5: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["StayDocumentResponse"][];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    create_6: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StayDocumentRequest"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["StayDocumentResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    end_1: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OccupancyEndRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OccupancyResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    events: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["StayEventResponse"][];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    extend: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StayExtendRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OccupancyResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list_13: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["HandoverResponse"][];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    getHandoverPrintVersion: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
                handoverId: string;
                version: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["HandoverResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    saveDraft: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
                kind: "CHECK_IN" | "CHECK_OUT";
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["HandoverDraftRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["HandoverResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    discardDraft: {
        parameters: {
            query: {
                version: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
                kind: "CHECK_IN" | "CHECK_OUT";
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    move_1: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StayMoveRequest"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OccupancyResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    reinstate: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StayReinstateRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OccupancyResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    reportReturn: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StayReturnReportRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OccupancyResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    reschedule: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StayRescheduleRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OccupancyResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    plan: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StayPlanRequest"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OccupancyResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    timeline: {
        parameters: {
            query?: {
                placeId?: string;
                personId?: string;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OccupancyTimelineResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    get_8: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OverviewResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list_3: {
        parameters: {
            query?: {
                placeId?: string;
                status?: "CURRENT" | "UPCOMING" | "PAST";
                subtreeOf?: string;
                personId?: string;
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPageOwnershipResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    create_4: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OwnershipCreateRequest"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OwnershipResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    get_3: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OwnershipResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    update_4: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OwnershipUpdateRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OwnershipResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    delete_4: {
        parameters: {
            query: {
                version: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    end: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OwnershipEndRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OwnershipResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    transfer: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OwnershipTransferRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OwnershipTransferResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list_2: {
        parameters: {
            query?: {
                q?: string;
                living?: boolean;
                rootId?: string;
                /** @description khoá:phép:giá trị (has, eq, gte, lte, set, unset); lặp tối đa 3 lần */
                attr?: string[];
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPagePersonResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    create_3: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PersonRequest"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PersonDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    get_2: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PersonDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    update_3: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PersonUpdateRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PersonDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    delete_3: {
        parameters: {
            query: {
                version: number;
                note?: string;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    restore_1: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PersonRestoreRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PersonDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    versions_1: {
        parameters: {
            query?: {
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPagePersonVersionSummaryResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    version_1: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
                versionNo: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PersonVersionResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    restoreVersion_1: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
                versionNo: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PersonVersionRestoreRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PersonDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    search_1: {
        parameters: {
            query?: {
                name?: string;
                phone?: string;
                idNumber?: string;
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPagePersonResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    clear: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlacePrepClearRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlacePrepResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list_1: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlaceTypeResponse"][];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    create_2: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlaceTypeCreateRequest"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlaceTypeResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    get_1: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlaceTypeResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    update_2: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlaceTypeUpdateRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlaceTypeResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    delete_2: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    archive: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlaceTypeResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    unarchive: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlaceTypeResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    topLevel: {
        parameters: {
            query?: {
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPagePlaceResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    create: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlaceCreateRequest"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlaceDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    get: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlaceDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    update_1: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlaceUpdateRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlaceDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    delete_1: {
        parameters: {
            query: {
                version: number;
                note?: string;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    setAddress: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlaceAddressRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlaceDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    removeAddress: {
        parameters: {
            query: {
                version: number;
                note?: string;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlaceDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    check: {
        parameters: {
            query: {
                startDate: string;
                endDate?: string;
                excludeOccupancyId?: string;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CapacityCheckResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    children: {
        parameters: {
            query?: {
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPagePlaceResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    move: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlaceMoveRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlaceDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list: {
        parameters: {
            query?: {
                all?: boolean;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlacePrepResponse"][];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    create_1: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlacePrepRequest"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlacePrepResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    reissueCode: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CodeReissueRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlaceDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    restore: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlaceRestoreRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlaceDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    subtree: {
        parameters: {
            query?: {
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPagePlaceResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    versions: {
        parameters: {
            query?: {
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPagePlaceVersionSummaryResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    version: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
                versionNo: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlaceVersionResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    restoreVersion: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
                versionNo: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlaceVersionRestoreRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlaceDetailResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    byArea: {
        parameters: {
            query: {
                province: string;
                ward?: string;
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPagePlaceResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    byType: {
        parameters: {
            query?: {
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                typeId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPagePlaceResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list_12: {
        parameters: {
            query?: {
                q?: string;
                typeId?: string;
                status?: "ACTIVE" | "INACTIVE";
                rootId?: string;
                hasRoom?: boolean;
                /** @description khoá:phép:giá trị (has, eq, gte, lte, set, unset); lặp tối đa 3 lần */
                attr?: string[];
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPageVacancyResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    search: {
        parameters: {
            query?: {
                name?: string;
                code?: string;
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPagePlaceSearchResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    vacancies: {
        parameters: {
            query?: {
                placeTypeId?: string;
                rootId?: string;
                from?: string;
                to?: string;
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPageVacancyResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    reports: {
        parameters: {
            query?: {
                placeId?: string;
                history?: boolean;
                before?: string;
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PageReport"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    createReport: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateReport"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ReportDetail"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    report: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ReportDetail"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    changeReport: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ChangeReport"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ReportDetail"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    suspensions: {
        parameters: {
            query?: {
                placeId?: string;
                history?: boolean;
                before?: string;
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PageSuspension"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    createSuspension: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateSuspension"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["SuspensionDetail"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    suspension: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["SuspensionDetail"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    changeSuspension: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ChangeSuspension"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["SuspensionDetail"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    setup: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["SetupResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    listShiftHandoffs: {
        parameters: {
            query?: {
                shiftOn?: string;
                placeId?: string;
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPagePacketSummary"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    saveShiftHandoff: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CloseRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["Packet"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    getShiftHandoff: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["Packet"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    annotateShiftHandoff: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NoteRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["Packet"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    previewShiftHandoff: {
        parameters: {
            query: {
                shiftOn: string;
                placeId?: string;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["Preview"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    update: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StayDocumentUpdateRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["StayDocumentResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    delete: {
        parameters: {
            query: {
                version: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    renew: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StayDocumentRequest"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["StayDocumentResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    listWaitingNeeds: {
        parameters: {
            query?: {
                roomId?: string;
                areaId?: string;
                ownerId?: string;
                from?: string;
                through?: string;
                due?: boolean;
                history?: boolean;
                after?: string;
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["WaitingListPage"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    createWaitingNeed: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["WaitingIntake"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["WaitingDetails"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    getWaitingNeed: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["WaitingDetails"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    changeWaitingNeed: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["WaitingChange"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["WaitingDetails"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    matchWaitingNeed: {
        parameters: {
            query?: {
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPageVacancyResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list_11: {
        parameters: {
            query?: {
                kind?: "BROKEN" | "WARRANTY" | "SERVICE" | "ARRIVAL" | "MOVE_OUT" | "STAY_REVIEW" | "DOCUMENT" | "HANDOVER_ISSUE" | "PLACE_PREP" | "CUSTOM_DATE";
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPageTodoResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    seen: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    summary: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["TodoSummaryResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list_10: {
        parameters: {
            query: {
                entityType: "PLACE" | "PERSON" | "ITEM";
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPageTrashResponse"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    listWorkItems: {
        parameters: {
            query?: {
                status?: "OPEN" | "IN_PROGRESS" | "VERIFY" | "DONE" | "NOT_APPLICABLE";
                personId?: string;
                source?: string;
                placeId?: string;
                q?: string;
                role?: "ANY" | "ASSIGNEE" | "PROPOSED" | "COORDINATOR";
                focus?: "BLOCKING" | "OVERDUE" | "PENDING" | "UNASSIGNED";
                shiftOn?: string;
                attention?: boolean;
                includeClosed?: boolean;
                closedOnly?: boolean;
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPageWorkView"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    createWorkItem: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateWork"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["WorkView"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    getWorkItem: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["WorkView"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    updateWorkItem: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Change"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["WorkView"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    listWorkEvents: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["WorkEvent"][];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    listWorkResponsibilities: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["Responsibility"][];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    assignWorkResponsibility: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                placeId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ResponsibilityUpdate"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["Responsibility"][];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    summarizeOpenWork: {
        parameters: {
            query?: {
                placeId?: string;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["Summary"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    getRoomChecklistTemplate: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["Template"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    saveRoomChecklistTemplate: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Template"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["Template"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    getStayChecklist: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["Checklist"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    saveStayChecklist: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SaveChecklist"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["Checklist"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    openChecklistIssue: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
                position: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["Checklist"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    getPlaceTimeline: {
        parameters: {
            query?: {
                group?: "STAY" | "INVENTORY" | "MAINTENANCE" | "PREPARATION";
                /** @description nextCursor of the previous page; omit for the first page */
                cursor?: string;
                /** @description Maximum number of items in the page */
                limit?: number;
            };
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CursorPageTimelineEntry"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    getWorkCost: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["Cost"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    saveWorkCost: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CostInput"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["Cost"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    changeOutsourcedRepair: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OutsourcedRepairChange"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OutsourcedRepairView"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    getOutsourcedRepair: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OutsourcedRepairView"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    saveRepairWarrantyTerms: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RepairWarrantyTermsInput"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["RepairWarrantyView"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    createRepairWarrantyCase: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RepairWarrantyIntake"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["RepairWarrantyView"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    changeRepairWarrantyCase: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
                caseId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RepairWarrantyChange"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["RepairWarrantyView"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    getRepairWarranty: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["RepairWarrantyView"];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    repairWarrantySources: {
        parameters: {
            query?: never;
            header: {
                /** @description Id of the workspace the call works in */
                "X-Workspace-Id": string;
                /** @description Id of the calling user */
                "X-User-Id": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["RepairWarrantySource"][];
                };
            };
            /** @description Error, described as Problem Details */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
}
