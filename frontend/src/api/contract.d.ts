export interface paths {
    "/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Existing public liveness probe. */
        get: operations["health"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/profile": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Read profile and current local date. Missing profile starts onboarding. */
        get: operations["getProfile"];
        /** @description Create at version 0 or replace all editable fields. */
        put: operations["putProfile"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/activities": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Descending local date then descending ID, inclusive optional date range. Preserve filters and limit on continuation. */
        get: operations["listActivities"];
        put?: never;
        /** @description Create a distinct session or rest record. Fetch dashboard again after mutations. */
        post: operations["createActivity"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/activities/{activity_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** @description Remove the record and its confirmations. */
        delete: operations["deleteActivity"];
        options?: never;
        head?: never;
        /** @description Replace the editable entry as one unit. Omitted distance is cleared. Date change is atomic. */
        patch: operations["editActivity"];
        trace?: never;
    };
    "/api/v1/dashboard": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Complete as-of evaluation. No client reference-date override. */
        get: operations["getDashboard"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/recommendations/check-in": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Submit one answer for the current local date. Refresh dashboard on success. For discomfort pass the original locator and replace_today=false unless explicitly replacing a current-day reply. A gap answer applies to this snapshot only. Only alarm_closure with both self-declarations true closes an active signal. This is not medical clearance. Require alarm_closed before acknowledging closure. On uncertain outcome retry the same request and refresh. Active takes precedence. */
        post: operations["checkIn"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/demo/dashboard": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Public fictional replay, no personal storage. See F05 for operation order and reset. Anchor with the returned dashboard.reference_date. Send the full log, at most 32 operations. Reset by sending an empty log at the same anchor. Excess actions return 422 demo_operation_limit. */
        post: operations["demoDashboard"];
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
        /**
         * Format: date
         * @description Real Gregorian local date. Use YYYY-MM-DD.
         */
        Date: string;
        /** @description IANA zone name, e.g. America/Bogota. No offset literals. */
        Timezone: string;
        /** @description Users.state_version, starting at 1 after creation. In demo responses only, the log length starting at 0. */
        Version: number;
        Revision: number;
        ActivityId: components["schemas"]["PersonalId"] | components["schemas"]["DemoId"];
        /** @enum {string} */
        Physical: "walk" | "light_jog" | "calisthenics" | "tai_chi";
        /**
         * @example {
         *       "status": "ok"
         *     }
         */
        Health: {
            /** @constant */
            status: "ok";
        };
        /**
         * @example {
         *       "display_name": "Ana",
         *       "age": 68,
         *       "preferred_activities": [
         *         "walk"
         *       ],
         *       "timezone": "America/Bogota"
         *     }
         */
        ProfileInput: {
            /** @description Trim outer whitespace. Reject blank or control characters. */
            display_name: string;
            age: number;
            preferred_activities: components["schemas"]["Physical"][];
            timezone: components["schemas"]["Timezone"];
        };
        /**
         * @example {
         *       "display_name": "Ana",
         *       "age": 68,
         *       "preferred_activities": [
         *         "walk"
         *       ],
         *       "timezone": "America/Bogota",
         *       "state_version": 1,
         *       "reference_date": "2026-12-13"
         *     }
         */
        Profile: {
            display_name: string;
            age: number;
            preferred_activities: components["schemas"]["Physical"][];
            timezone: components["schemas"]["Timezone"];
            state_version: components["schemas"]["Version"];
            reference_date: components["schemas"]["Date"];
        };
        Rest: {
            activity_date: components["schemas"]["Date"];
            /** @constant */
            activity_type: "rest";
        };
        Travel: {
            activity_date: components["schemas"]["Date"];
            duration_minutes: number;
            /** @enum {string} */
            effort: "gentle" | "normal" | "intense";
            /** @enum {string} */
            discomfort: "none" | "mild" | "moderate" | "severe";
            /** @enum {string} */
            activity_type: "walk" | "light_jog";
            /** @description Positive kilometres as decimal text, no exponent. */
            distance_km?: string;
        };
        Stationary: {
            activity_date: components["schemas"]["Date"];
            duration_minutes: number;
            /** @enum {string} */
            effort: "gentle" | "normal" | "intense";
            /** @enum {string} */
            discomfort: "none" | "mild" | "moderate" | "severe";
            /** @enum {string} */
            activity_type: "calisthenics" | "tai_chi";
        };
        /**
         * @example {
         *       "activity_date": "2026-12-13",
         *       "activity_type": "walk",
         *       "duration_minutes": 20,
         *       "effort": "normal",
         *       "discomfort": "none",
         *       "distance_km": "1.25"
         *     }
         * @example {
         *       "activity_date": "2026-12-13",
         *       "activity_type": "walk",
         *       "duration_minutes": 20,
         *       "effort": "normal",
         *       "discomfort": "none",
         *       "distance_km": "1.25"
         *     }
         * @example {
         *       "activity_date": "2026-12-10",
         *       "activity_type": "rest"
         *     }
         */
        Entry: components["schemas"]["Rest"] | components["schemas"]["Travel"] | components["schemas"]["Stationary"];
        Confirmation: {
            confirmed_on: components["schemas"]["Date"];
            /** @enum {string} */
            reply: "resolved" | "present" | "increased";
        };
        Record: {
            activity_id: components["schemas"]["ActivityId"];
            revision: components["schemas"]["Revision"];
            entry: components["schemas"]["Entry"];
            confirmation?: components["schemas"]["Confirmation"];
        };
        Cursor: string;
        Page: {
            state_version: components["schemas"]["Version"];
            items: components["schemas"]["Record"][];
            next_cursor?: components["schemas"]["Cursor"];
        };
        /**
         * @example {
         *       "state_version": 2,
         *       "activity_id": "a2-0123456789abcdef0123456789abcdef",
         *       "activity_date": "2026-12-13",
         *       "revision": 1
         *     }
         */
        Mutation: {
            state_version: components["schemas"]["Version"];
            activity_id: components["schemas"]["PersonalId"];
            revision: components["schemas"]["Revision"];
            activity_date: components["schemas"]["Date"];
        };
        Removed: {
            state_version: components["schemas"]["Version"];
            activity_id: components["schemas"]["PersonalId"];
        };
        Acknowledgement: {
            state_version: components["schemas"]["Version"];
            reference_date: components["schemas"]["Date"];
            /** @enum {string} */
            outcome: "saved" | "alarm_closed";
        };
        CheckIn: components["schemas"]["DiscomfortCheck"] | components["schemas"]["GapCheck"] | components["schemas"]["AlarmCheck"] | components["schemas"]["AlarmClosure"];
        /**
         * @description The personal route requires PersonalId. DemoAnswer requires DemoId matching the scenario replay.
         * @example {
         *       "reference_date": "2026-12-13",
         *       "kind": "discomfort",
         *       "activity_id": "a2-0123456789abcdef0123456789abcdef",
         *       "original_date": "2026-12-12",
         *       "revision": 1,
         *       "reply": "resolved",
         *       "replace_today": false
         *     }
         */
        DiscomfortCheck: {
            reference_date: components["schemas"]["Date"];
            /** @constant */
            kind: "discomfort";
            activity_id: components["schemas"]["ActivityId"];
            original_date: components["schemas"]["Date"];
            revision: components["schemas"]["Revision"];
            /** @enum {string} */
            reply: "resolved" | "present" | "increased";
            replace_today: boolean;
        };
        GapCheck: {
            reference_date: components["schemas"]["Date"];
            /** @constant */
            kind: "gap";
            /** @enum {string} */
            reply: "return" | "missing_logs";
        };
        AlarmCheck: {
            reference_date: components["schemas"]["Date"];
            /** @constant */
            kind: "alarm";
            /** @enum {string} */
            signal: "prior" | "current" | "severe";
        };
        Totals: {
            sessions: number;
            minutes: number;
            applicable: number;
            measured: number;
            km?: string;
        };
        Day: {
            date: components["schemas"]["Date"];
            /** @enum {string} */
            state: "active" | "rest" | "unknown";
            sessions: number;
            rests: number;
            entries: components["schemas"]["Record"][];
        };
        Timeline: {
            days: components["schemas"]["Day"][];
            total: components["schemas"]["Totals"];
            by_type: {
                walk: components["schemas"]["Totals"];
                light_jog: components["schemas"]["Totals"];
                calisthenics: components["schemas"]["Totals"];
                tai_chi: components["schemas"]["Totals"];
            };
            active_days: number;
            rest_days: number;
            unknown_days: number;
            rest_entries: number;
            types: components["schemas"]["Physical"][];
            trailing_run: number;
            longest_run: number;
        };
        Question: components["schemas"]["MildQuestion"] | components["schemas"]["GapQuestion"];
        MildQuestion: {
            /** @constant */
            kind: "discomfort";
            activity_id: components["schemas"]["ActivityId"];
            original_date: components["schemas"]["Date"];
            revision: components["schemas"]["Revision"];
            text: string;
            confirmation?: components["schemas"]["Confirmation"];
        };
        GapQuestion: {
            /** @constant */
            kind: "gap";
            text: string;
        };
        Precaution: {
            /** @enum {string} */
            code: "attention" | "urgent_attention" | "professional_review" | "review_conflicting_reports" | "gradual_return" | "update_logs" | "no_progression";
            text: string;
        };
        FactorBase: {
            sessions: number;
            active_days: number;
            recent_intense: number;
            days_since_activity?: number;
        };
        ActivityFactors: {
            sessions: number;
            active_days: number;
            recent_intense: number;
            days_since_activity: number;
            preferred: boolean;
            days_since_type: number;
            weekly_type_sessions: number;
            weekly_sessions: number;
            history_type_sessions: number;
            duration_samples: number;
        };
        Decision: components["schemas"]["ActivityDecision"] | components["schemas"]["RestDecision"] | components["schemas"]["CautionDecision"];
        /**
         * @example {
         *       "state_version": 1,
         *       "reference_date": "2026-12-13",
         *       "timezone": "America/Bogota",
         *       "timeline": {
         *         "days": [
         *           {
         *             "date": "2026-11-30",
         *             "state": "unknown",
         *             "sessions": 0,
         *             "rests": 0,
         *             "entries": []
         *           },
         *           {
         *             "date": "2026-12-01",
         *             "state": "unknown",
         *             "sessions": 0,
         *             "rests": 0,
         *             "entries": []
         *           },
         *           {
         *             "date": "2026-12-02",
         *             "state": "unknown",
         *             "sessions": 0,
         *             "rests": 0,
         *             "entries": []
         *           },
         *           {
         *             "date": "2026-12-03",
         *             "state": "unknown",
         *             "sessions": 0,
         *             "rests": 0,
         *             "entries": []
         *           },
         *           {
         *             "date": "2026-12-04",
         *             "state": "unknown",
         *             "sessions": 0,
         *             "rests": 0,
         *             "entries": []
         *           },
         *           {
         *             "date": "2026-12-05",
         *             "state": "unknown",
         *             "sessions": 0,
         *             "rests": 0,
         *             "entries": []
         *           },
         *           {
         *             "date": "2026-12-06",
         *             "state": "unknown",
         *             "sessions": 0,
         *             "rests": 0,
         *             "entries": []
         *           },
         *           {
         *             "date": "2026-12-07",
         *             "state": "unknown",
         *             "sessions": 0,
         *             "rests": 0,
         *             "entries": []
         *           },
         *           {
         *             "date": "2026-12-08",
         *             "state": "unknown",
         *             "sessions": 0,
         *             "rests": 0,
         *             "entries": []
         *           },
         *           {
         *             "date": "2026-12-09",
         *             "state": "unknown",
         *             "sessions": 0,
         *             "rests": 0,
         *             "entries": []
         *           },
         *           {
         *             "date": "2026-12-10",
         *             "state": "unknown",
         *             "sessions": 0,
         *             "rests": 0,
         *             "entries": []
         *           },
         *           {
         *             "date": "2026-12-11",
         *             "state": "unknown",
         *             "sessions": 0,
         *             "rests": 0,
         *             "entries": []
         *           },
         *           {
         *             "date": "2026-12-12",
         *             "state": "unknown",
         *             "sessions": 0,
         *             "rests": 0,
         *             "entries": []
         *           },
         *           {
         *             "date": "2026-12-13",
         *             "state": "unknown",
         *             "sessions": 0,
         *             "rests": 0,
         *             "entries": []
         *           }
         *         ],
         *         "total": {
         *           "minutes": 0,
         *           "sessions": 0,
         *           "applicable": 0,
         *           "measured": 0
         *         },
         *         "by_type": {
         *           "walk": {
         *             "minutes": 0,
         *             "sessions": 0,
         *             "applicable": 0,
         *             "measured": 0
         *           },
         *           "light_jog": {
         *             "minutes": 0,
         *             "sessions": 0,
         *             "applicable": 0,
         *             "measured": 0
         *           },
         *           "calisthenics": {
         *             "minutes": 0,
         *             "sessions": 0,
         *             "applicable": 0,
         *             "measured": 0
         *           },
         *           "tai_chi": {
         *             "minutes": 0,
         *             "sessions": 0,
         *             "applicable": 0,
         *             "measured": 0
         *           }
         *         },
         *         "active_days": 0,
         *         "rest_days": 0,
         *         "unknown_days": 14,
         *         "rest_entries": 0,
         *         "types": [],
         *         "trailing_run": 0,
         *         "longest_run": 0
         *       },
         *       "recommendation": {
         *         "kind": "caution",
         *         "reason": "insufficient_history",
         *         "focus": "gentle",
         *         "reference_date": "2026-12-13",
         *         "target_date": "2026-12-14",
         *         "engine_version": "1",
         *         "config_version": "1",
         *         "factors": {
         *           "sessions": 0,
         *           "active_days": 0,
         *           "recent_intense": 0
         *         },
         *         "restrictions": [
         *           "insufficient_history"
         *         ],
         *         "questions": [],
         *         "precautions": [],
         *         "explanation": "Aún hay pocos registros para personalizar la sugerencia de mañana."
         *       },
         *       "alarm_state": "inactive"
         *     }
         */
        Dashboard: {
            state_version: components["schemas"]["Version"];
            reference_date: components["schemas"]["Date"];
            timezone: components["schemas"]["Timezone"];
            timeline: components["schemas"]["Timeline"];
            recommendation: components["schemas"]["Decision"];
            /** @enum {string} */
            alarm_state: "inactive" | "active" | "closed_today";
            alarm_notice?: string;
        };
        /** @description Server assigns new- followed by the one-based index of this action in operations. */
        DemoAdd: {
            /** @constant */
            op: "add";
            entry: components["schemas"]["Entry"];
        };
        DemoEdit: {
            /** @constant */
            op: "edit";
            activity_id: components["schemas"]["DemoId"];
            original_date: components["schemas"]["Date"];
            revision: components["schemas"]["Revision"];
            entry: components["schemas"]["Entry"];
        };
        DemoRemove: {
            /** @constant */
            op: "delete";
            activity_id: components["schemas"]["DemoId"];
            original_date: components["schemas"]["Date"];
            revision: components["schemas"]["Revision"];
        };
        DemoAnswer: {
            /** @constant */
            op: "answer";
            answer: components["schemas"]["CheckIn"];
        };
        /**
         * @description Omit reference_date only on initial load with empty operations. Replay the complete ordered log. Reset with original date and empty log.
         * @example {
         *       "scenario": "DEMO-01",
         *       "version": 1,
         *       "timezone": "America/Bogota",
         *       "operations": []
         *     }
         * @example {
         *       "scenario": "DEMO-01",
         *       "version": 1,
         *       "timezone": "America/Bogota",
         *       "operations": []
         *     }
         * @example {
         *       "scenario": "DEMO-01",
         *       "version": 1,
         *       "timezone": "America/Bogota",
         *       "operations": [
         *         {
         *           "op": "add",
         *           "entry": {
         *             "activity_date": "2026-12-13",
         *             "activity_type": "walk",
         *             "duration_minutes": 20,
         *             "effort": "normal",
         *             "discomfort": "none",
         *             "distance_km": "1.25"
         *           }
         *         },
         *         {
         *           "op": "delete",
         *           "activity_id": "new-1",
         *           "revision": 1,
         *           "original_date": "2026-12-13"
         *         }
         *       ],
         *       "reference_date": "2026-12-13"
         *     }
         */
        DemoRequest: {
            /** @enum {string} */
            scenario: "DEMO-01" | "DEMO-02" | "DEMO-03";
            /** @constant */
            version: 1;
            timezone: components["schemas"]["Timezone"];
            /** @description Original local anchor. Must allow 13 preceding days and a target tomorrow. Never later than local today. */
            reference_date?: components["schemas"]["Date"];
            operations: (components["schemas"]["DemoAdd"] | components["schemas"]["DemoEdit"] | components["schemas"]["DemoRemove"] | components["schemas"]["DemoAnswer"])[];
        };
        DemoResult: {
            /** @enum {string} */
            scenario: "DEMO-01" | "DEMO-02" | "DEMO-03";
            /** @constant */
            version: 1;
            /** @constant */
            fictional: true;
            profile: components["schemas"]["ProfileInput"];
            dashboard: components["schemas"]["Dashboard"];
        };
        /**
         * @example {
         *       "code": "stale_state",
         *       "message": "Los datos cambiaron. Actualiza la información antes de continuar.",
         *       "fields": [],
         *       "request_id": "example-1"
         *     }
         */
        Error: {
            /** @enum {string} */
            code: "malformed_request" | "unauthorized" | "forbidden" | "profile_missing" | "activity_missing" | "stale_state" | "revision_conflict" | "duplicate_key" | "date_changed" | "answer_conflict" | "invalid_replay" | "payload_too_large" | "unsupported_media" | "invalid_input" | "rate_limited" | "unavailable" | "internal_error" | "alarm_not_active" | "demo_operation_limit";
            message: string;
            fields: {
                path: string;
                /** @enum {string} */
                code: "required" | "invalid" | "unexpected" | "out_of_range" | "not_applicable";
            }[];
            request_id: string;
        };
        /** @description Paired exact historical minutes and visible half-up integer only when unrestricted. On post_closure_today use gentle and omit both. */
        ActivityDecision: {
            reference_date: components["schemas"]["Date"];
            target_date: components["schemas"]["Date"];
            engine_version: string;
            config_version: string;
            explanation: string;
            questions: components["schemas"]["Question"][];
            precautions: components["schemas"]["Precaution"][];
            restrictions: ("alarm" | "discomfort_hold" | "conflict" | "mild_check" | "insufficient_history" | "gap" | "return" | "missing_logs" | "rest" | "recent_intense" | "resolved_today" | "post_closure_today")[];
            /** @constant */
            kind: "activity";
            /** @enum {string} */
            focus: "gentle" | "habitual" | "variety";
            /** @enum {string} */
            reason: "weighted_selection" | "tie_days" | "tie_preference" | "tie_affinity" | "tie_id";
            factors: components["schemas"]["ActivityFactors"];
            activity: components["schemas"]["Physical"];
            historical_minutes?: string;
            minutes?: number;
        };
        RestDecision: {
            reference_date: components["schemas"]["Date"];
            target_date: components["schemas"]["Date"];
            engine_version: string;
            config_version: string;
            explanation: string;
            questions: components["schemas"]["Question"][];
            precautions: components["schemas"]["Precaution"][];
            restrictions: ("alarm" | "discomfort_hold" | "conflict" | "mild_check" | "insufficient_history" | "gap" | "return" | "missing_logs" | "rest" | "recent_intense" | "resolved_today")[];
            /** @constant */
            kind: "rest";
            /** @constant */
            focus: "recovery";
            /** @constant */
            reason: "rest";
            factors: components["schemas"]["FactorBase"];
        };
        /**
         * @example {
         *       "kind": "caution",
         *       "reason": "insufficient_history",
         *       "focus": "gentle",
         *       "reference_date": "2026-12-13",
         *       "target_date": "2026-12-14",
         *       "engine_version": "1",
         *       "config_version": "1",
         *       "factors": {
         *         "sessions": 0,
         *         "active_days": 0,
         *         "recent_intense": 0
         *       },
         *       "restrictions": [
         *         "insufficient_history"
         *       ],
         *       "questions": [],
         *       "precautions": [],
         *       "explanation": "Aún hay pocos registros para personalizar la sugerencia de mañana."
         *     }
         */
        CautionDecision: {
            reference_date: components["schemas"]["Date"];
            target_date: components["schemas"]["Date"];
            engine_version: string;
            config_version: string;
            explanation: string;
            questions: components["schemas"]["Question"][];
            precautions: components["schemas"]["Precaution"][];
            restrictions: ("alarm" | "discomfort_hold" | "conflict" | "mild_check" | "insufficient_history" | "gap" | "return" | "missing_logs" | "rest" | "recent_intense" | "resolved_today")[];
            /** @constant */
            kind: "caution";
            /** @enum {string} */
            focus: "gentle" | "recovery";
            /** @enum {string} */
            reason: "alarm" | "discomfort_hold" | "conflict" | "mild_check" | "insufficient_history" | "gap" | "return" | "missing_logs" | "no_candidate";
            factors: components["schemas"]["FactorBase"];
        };
        PersonalId: string;
        DemoId: string;
        /**
         * @example {
         *       "kind": "alarm_closure",
         *       "reference_date": "2026-12-13",
         *       "professional_guidance": true,
         *       "signal_absent": true
         *     }
         */
        AlarmClosure: {
            /** @constant */
            kind: "alarm_closure";
            reference_date: components["schemas"]["Date"];
            /**
             * @description I received favourable professional guidance to resume activity.
             * @constant
             */
            professional_guidance: true;
            /**
             * @description I am not currently experiencing the reported signal.
             * @constant
             */
            signal_absent: true;
        };
    };
    responses: {
        /** @description Malformed JSON, duplicate key or ambiguous query. */
        E400: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description Missing or invalid access context. */
        E401: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description Insufficient authorization. */
        E403: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description Profile or scoped activity not found. */
        E404: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description Version, replay, locator revision or date conflict. Refresh before a new attempt. */
        E409: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description Request too large. */
        E413: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description Expected application/json. */
        E415: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description Invalid input. */
        E422: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description Request throttled. */
        E429: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description Unexpected application error. */
        E500: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description Storage or complete evaluation unavailable. */
        E503: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
    };
    parameters: {
        /** @description Last observed user version, 0 only for first profile PUT. Demo never sends this header. */
        XStateVersion: components["schemas"]["Version"];
        /** @description New UUID per intended mutation. Preserve on retry. */
        IdempotencyKey: string;
        /** @description Personal ID from the record. */
        activity_id: components["schemas"]["PersonalId"];
        /** @description Original local date before mutation. */
        original_date: components["schemas"]["Date"];
        /** @description Current entry revision. */
        revision: components["schemas"]["Revision"];
    };
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    health: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Health"];
                };
            };
            400: components["responses"]["E400"];
            422: components["responses"]["E422"];
            429: components["responses"]["E429"];
            500: components["responses"]["E500"];
        };
    };
    getProfile: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Profile"];
                };
            };
            400: components["responses"]["E400"];
            401: components["responses"]["E401"];
            403: components["responses"]["E403"];
            404: components["responses"]["E404"];
            422: components["responses"]["E422"];
            429: components["responses"]["E429"];
            500: components["responses"]["E500"];
            503: components["responses"]["E503"];
        };
    };
    putProfile: {
        parameters: {
            query?: never;
            header: {
                /** @description Last observed user version, 0 only for first profile PUT. Demo never sends this header. */
                "X-State-Version": components["parameters"]["XStateVersion"];
                /** @description New UUID per intended mutation. Preserve on retry. */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ProfileInput"];
            };
        };
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Profile"];
                };
            };
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Profile"];
                };
            };
            400: components["responses"]["E400"];
            401: components["responses"]["E401"];
            403: components["responses"]["E403"];
            409: components["responses"]["E409"];
            413: components["responses"]["E413"];
            415: components["responses"]["E415"];
            422: components["responses"]["E422"];
            429: components["responses"]["E429"];
            500: components["responses"]["E500"];
            503: components["responses"]["E503"];
        };
    };
    listActivities: {
        parameters: {
            query?: {
                /** @description Inclusive lower date. */
                from?: components["schemas"]["Date"];
                /** @description Inclusive upper date. */
                to?: components["schemas"]["Date"];
                /** @description Maximum records. */
                limit?: number;
                /** @description Opaque next_cursor from previous page. */
                cursor?: components["schemas"]["Cursor"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Page"];
                };
            };
            400: components["responses"]["E400"];
            401: components["responses"]["E401"];
            403: components["responses"]["E403"];
            404: components["responses"]["E404"];
            409: components["responses"]["E409"];
            422: components["responses"]["E422"];
            429: components["responses"]["E429"];
            500: components["responses"]["E500"];
            503: components["responses"]["E503"];
        };
    };
    createActivity: {
        parameters: {
            query?: never;
            header: {
                /** @description Last observed user version, 0 only for first profile PUT. Demo never sends this header. */
                "X-State-Version": components["parameters"]["XStateVersion"];
                /** @description New UUID per intended mutation. Preserve on retry. */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Entry"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Mutation"];
                };
            };
            400: components["responses"]["E400"];
            401: components["responses"]["E401"];
            403: components["responses"]["E403"];
            404: components["responses"]["E404"];
            409: components["responses"]["E409"];
            413: components["responses"]["E413"];
            415: components["responses"]["E415"];
            422: components["responses"]["E422"];
            429: components["responses"]["E429"];
            500: components["responses"]["E500"];
            503: components["responses"]["E503"];
        };
    };
    deleteActivity: {
        parameters: {
            query: {
                /** @description Original local date before mutation. */
                original_date: components["parameters"]["original_date"];
                /** @description Current entry revision. */
                revision: components["parameters"]["revision"];
            };
            header: {
                /** @description Last observed user version, 0 only for first profile PUT. Demo never sends this header. */
                "X-State-Version": components["parameters"]["XStateVersion"];
                /** @description New UUID per intended mutation. Preserve on retry. */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                /** @description Personal ID from the record. */
                activity_id: components["parameters"]["activity_id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Removed"];
                };
            };
            400: components["responses"]["E400"];
            401: components["responses"]["E401"];
            403: components["responses"]["E403"];
            404: components["responses"]["E404"];
            409: components["responses"]["E409"];
            422: components["responses"]["E422"];
            429: components["responses"]["E429"];
            500: components["responses"]["E500"];
            503: components["responses"]["E503"];
        };
    };
    editActivity: {
        parameters: {
            query: {
                /** @description Original local date before mutation. */
                original_date: components["parameters"]["original_date"];
                /** @description Current entry revision. */
                revision: components["parameters"]["revision"];
            };
            header: {
                /** @description Last observed user version, 0 only for first profile PUT. Demo never sends this header. */
                "X-State-Version": components["parameters"]["XStateVersion"];
                /** @description New UUID per intended mutation. Preserve on retry. */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                /** @description Personal ID from the record. */
                activity_id: components["parameters"]["activity_id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Entry"];
            };
        };
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Mutation"];
                };
            };
            400: components["responses"]["E400"];
            401: components["responses"]["E401"];
            403: components["responses"]["E403"];
            404: components["responses"]["E404"];
            409: components["responses"]["E409"];
            413: components["responses"]["E413"];
            415: components["responses"]["E415"];
            422: components["responses"]["E422"];
            429: components["responses"]["E429"];
            500: components["responses"]["E500"];
            503: components["responses"]["E503"];
        };
    };
    getDashboard: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Dashboard"];
                };
            };
            400: components["responses"]["E400"];
            401: components["responses"]["E401"];
            403: components["responses"]["E403"];
            404: components["responses"]["E404"];
            409: components["responses"]["E409"];
            422: components["responses"]["E422"];
            429: components["responses"]["E429"];
            500: components["responses"]["E500"];
            503: components["responses"]["E503"];
        };
    };
    checkIn: {
        parameters: {
            query?: never;
            header: {
                /** @description Last observed user version, 0 only for first profile PUT. Demo never sends this header. */
                "X-State-Version": components["parameters"]["XStateVersion"];
                /** @description New UUID per intended mutation. Preserve on retry. */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CheckIn"];
            };
        };
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Acknowledgement"];
                };
            };
            400: components["responses"]["E400"];
            401: components["responses"]["E401"];
            403: components["responses"]["E403"];
            404: components["responses"]["E404"];
            409: components["responses"]["E409"];
            413: components["responses"]["E413"];
            415: components["responses"]["E415"];
            422: components["responses"]["E422"];
            429: components["responses"]["E429"];
            500: components["responses"]["E500"];
            503: components["responses"]["E503"];
        };
    };
    demoDashboard: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DemoRequest"];
            };
        };
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DemoResult"];
                };
            };
            400: components["responses"]["E400"];
            409: components["responses"]["E409"];
            413: components["responses"]["E413"];
            415: components["responses"]["E415"];
            422: components["responses"]["E422"];
            429: components["responses"]["E429"];
            500: components["responses"]["E500"];
        };
    };
}
