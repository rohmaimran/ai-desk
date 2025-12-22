# Railway Deployment Guide for Backend

## Build Configuration

This backend uses `uv` as the package manager. Railway uses Nixpacks to build the application.

### Configuration Files

1. **nixpacks.toml** - Tells Nixpacks how to build the app
2. **railway.json** - Railway-specific configuration
3. **.python-version** - Specifies Python 3.11

### Build Process

1. Nixpacks installs Python 3.11, curl, and git
2. Installs `uv` using the official installer
3. Runs `uv sync --frozen` to install dependencies
4. Starts the app with `uv run uvicorn main:app`

### Environment Variables Required

Make sure to set these in Railway dashboard:
- `OPENAI_API_KEY` - Your OpenAI API key
- `PORT` - Automatically set by Railway (don't override)

### Troubleshooting

If the build fails:

1. **Check build logs** - Look for errors in the install phase
2. **Verify Python version** - Should be 3.11+
3. **Check uv installation** - The curl command should install uv successfully
4. **Verify dependencies** - `uv sync` should complete without errors

### Manual Build Command (if needed)

If Nixpacks doesn't work, you can set a custom build command in Railway:
```bash
curl -LsSf https://astral.sh/uv/install.sh | sh && export PATH="$HOME/.cargo/bin:$PATH" && uv sync --frozen
```

### Start Command

```bash
export PATH="$HOME/.cargo/bin:$PATH" && uv run uvicorn main:app --host 0.0.0.0 --port $PORT
```

