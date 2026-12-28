# RLC API

Base path: `/api/v1`. Legacy `/api` paths are kept as aliases during the transition and will be removed in a later release.

All responses use the envelope `{ "success": true, "data": ... }` or `{ "success": false, "message": "..." }`.

## Public

- `GET /api/v1` — health check
- `GET /api/v1/dictionary/:word` — search published entries. Matches the English word, the Rohingya Hanifi headword, or a Hanifi meaning. Latin (Romanized) Rohingya search arrives with the lexeme-form fields in the v1.1 data model.

## Auth

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login` — returns a JWT; send it as `Authorization: Bearer <token>`

## Admin (authenticated, role-checked)

- `GET /api/v1/admin/dictionary/words`
- `POST /api/v1/admin/dictionary/add`
- `GET /api/v1/admin/dictionary/:wordId`
- `PUT /api/v1/admin/dictionary/:wordId`
- `GET /api/v1/admin/dictionary/:wordId/meanings`
- `POST /api/v1/admin/dictionary/:wordId/meanings`
- `GET /api/v1/admin/dictionary/:wordId/relationships`
- `POST /api/v1/admin/dictionary/:wordId/relationships`
- `DELETE /api/v1/admin/dictionary/:wordId/relationships/:type/:relationshipId`

An OpenAPI specification will be added under `api/openapi/` as the v1.1 data model lands.
