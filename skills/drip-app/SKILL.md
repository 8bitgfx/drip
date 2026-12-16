---
name: drip-app
description: Rules for app UI people work in - dashboards, admin panels, settings, data tables, forms, navigation, charts and KPI tiles, and empty, loading, error and permission states. Use when building, redesigning or reviewing such screens.
user-invocable: false
disable-model-invocation: true
---

# App UI (Drip)

Applies to screens people work in, not to marketing pages. Call `drip_guide app` for the full rules; it records the read. (Not in your tools? ToolSearch `select:mcp__plugin_drip_drip__drip_guide`.)

- Someone fluent in the category finds everything where they expect it: standard navigation, standard controls.
- Every data region shows loading, empty, error and full states.
- Accent on action, selection and state only.
- Tables before cards for collections; state lives in the URL.

## Read deeper when
| Situation | Call |
|---|---|
| Choosing and styling a chart | `drip_guide app/charts` |
| Dashboards: the question, KPI rows, layout | `drip_guide app/dashboards` |
| Empty, loading, error, permission and offline states in an app | `drip_guide app/states` |
| Tables, forms and settings screens | `drip_guide app/tables-forms` |
