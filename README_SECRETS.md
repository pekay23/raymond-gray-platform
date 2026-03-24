# Secure Environment Management Guide

This project contains sensitive keys (Database, Auth, Email) that should never be committed to GitHub. Follow these steps to manage them securely across different environments.

## Step 1: Initialize Local Environment
Whenever you clone the repository on a new machine, run:
```bash
cp .env.example .env
```
Then, manually fill in the secrets in your new `.env` file.

---

## Step 2: Syncing with Dotenv Vault (Option A)

### First-Time Setup (Upload)
If you are setting this up for the first time or have updated your local `.env`:
1.  **Initialize Vault**:
    ```bash
    npx dotenv-vault@latest new
    ```
2.  **Login to Vault**:
    ```bash
    npx dotenv-vault@latest login
    ```
3.  **Push (Upload)**:
    ```bash
    npx dotenv-vault@latest push
    ```
    *This encrypts your `.env` and uploads it to the vault. It will also create a `.env.vault` file which **should** be committed to GitHub.*

### Cloning/Syncing (Download)
To pull variables on a new machine:
1.  **Login**: `npx dotenv-vault@latest login`
2.  **Pull**: `npx dotenv-vault@latest pull`

---

## Step 3: Syncing with Deployment Platform (Option B)
Since we are using **Netlify** or **Vercel**, you can pull secrets directly from their dashboard:

### For Netlify:
1. **Link Project**:
   ```bash
   netlify link
   ```
2. **Import Variables**:
   ```bash
   netlify env:import .env
   ```

### For Vercel:
1. **Link Project**:
   ```bash
   vercel link
   ```
2. **Pull Variables**:
   ```bash
   vercel env pull .env.local
   ```

---

## Important Reminders
-   **CHECK .gitignore**: Ensure `.env` is always listed in your `.gitignore` file.
-   **ROTATE KEYS**: If you ever accidentally commit a `.env` file, rotate your keys immediately on their respective platform dashboards (Neon, Resend, etc.).
