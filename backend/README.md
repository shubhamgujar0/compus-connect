# Campus Events API

## Deploy with Render

The repository root contains `render.yaml`. Connect this repository to Render and create a Blueprint from that file. The service builds from this folder and starts with Gunicorn.

When Render prompts for environment values, set:

- `SUPABASE_URL`: your Supabase project URL
- `SUPABASE_PUBLISHABLE_KEY`: your Supabase publishable key

Before deploying, make sure `backend/.env` is no longer tracked by Git. To remove it from Git while keeping your local copy, run this from the repository root:

```bash
git rm --cached backend/.env
git commit -m "Stop tracking local environment file"
```

The root `.gitignore` prevents it from being added again.

## Run locally

```bash
python -m venv venv
# Windows PowerShell: .\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

Set the two Supabase environment variables above, or copy `.env.example` to `.env` and fill in your values.
