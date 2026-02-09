---
name: add-api
description: Add a new API endpoint to the backend and connect it to the frontend. Use when the user wants to add new backend routes or frontend API calls.
argument-hint: [endpoint-description]
---

Add a new API endpoint: $ARGUMENTS

Follow these steps:

1. **Define data models in `backend/app/models.py`**:
   - Create Pydantic `BaseModel` classes for request and response

2. **Add route in `backend/app/main.py`**:
   - Add a new `@app.get/post/put/delete` decorated async function
   - Use the models from step 1 as `response_model`
   - Follow existing patterns (error handling with `HTTPException`, etc.)

3. **Add frontend API function in `frontend/src/api/index.js`**:
   - Add an exported async function that calls the new endpoint
   - Handle errors consistently with existing functions (check `res.ok`, throw on failure)

4. **Use in components**:
   - Import and call the new API function from the relevant component in `frontend/src/components/`

Coding conventions:
- Backend: PEP 8, type hints, async functions
- Frontend: functional components, React Hooks, Tailwind CSS for styling
- All config via `.env` + `backend/app/config.py`, never hardcode secrets
