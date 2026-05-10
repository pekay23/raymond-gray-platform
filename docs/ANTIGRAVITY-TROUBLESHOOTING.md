# Antigravity Chat Recovery & Troubleshooting

Guide for diagnosing and resolving missing chat sessions in the Antigravity AI coding assistant (VS Code extension).

---

## Problem: Chat Sessions Missing After Restart

After restarting VS Code, some or all Antigravity chat sessions disappear from the sidebar. The conversation data is still on disk but the UI can't see it.

### Root Cause

Antigravity tracks conversation visibility through **annotation files** stored at:

```
C:\Users\<USERNAME>\.gemini\antigravity\annotations\<conversation-id>.pbtxt
```

Each `.pbtxt` file contains a single protobuf text field:

```protobuf
last_user_view_time:{seconds:<unix_epoch> nanos:0}
```

If a conversation's `.pb` data file exists in the `conversations/` directory but its corresponding `.pbtxt` annotation file is missing from `annotations/`, **the UI will not display that conversation**.

### Diagnosis

Run this PowerShell script to identify orphaned conversations (data exists, annotation missing):

```powershell
$root = "$env:USERPROFILE\.gemini\antigravity"
$convIds = Get-ChildItem "$root\conversations\*.pb" | ForEach-Object { $_.BaseName }
$annoIds = Get-ChildItem "$root\annotations\*.pbtxt" | ForEach-Object { $_.BaseName }

$missing = $convIds | Where-Object { $_ -notin $annoIds }

if ($missing.Count -eq 0) {
    Write-Host "All conversations have annotation files." -ForegroundColor Green
} else {
    Write-Host "$($missing.Count) conversation(s) missing annotations:" -ForegroundColor Yellow
    $missing | ForEach-Object { Write-Host "  $_" }
}
```

### Fix: Restore Missing Annotation Files

Run this PowerShell script to create the missing `.pbtxt` files using each conversation's last-modified timestamp:

```powershell
$root = "$env:USERPROFILE\.gemini\antigravity"
$convIds = Get-ChildItem "$root\conversations\*.pb" | ForEach-Object { $_.BaseName }
$annoIds = Get-ChildItem "$root\annotations\*.pbtxt" | ForEach-Object { $_.BaseName }

$missing = $convIds | Where-Object { $_ -notin $annoIds }

foreach ($id in $missing) {
    $convFile = "$root\conversations\$id.pb"
    $lwt = (Get-Item $convFile).LastWriteTimeUtc
    $epoch = [DateTimeOffset]::new($lwt).ToUnixTimeSeconds()
    $content = "last_user_view_time:{seconds:$epoch nanos:0}"
    Set-Content -Path "$root\annotations\$id.pbtxt" -Value $content -NoNewline
    Write-Host "Restored: $id (epoch: $epoch)"
}

Write-Host "`nDone. Restart VS Code to see the restored sessions."
```

After running the script, **restart VS Code** for the changes to take effect.

---

## Data Layout

All Antigravity data lives under `C:\Users\<USERNAME>\.gemini\antigravity\`:

| Directory | Contents | Format |
|---|---|---|
| `conversations/` | Full chat state for each session | `<id>.pb` (binary protobuf) |
| `annotations/` | Visibility metadata (last view time) | `<id>.pbtxt` (protobuf text) |
| `brain/` | Logs, artifacts, scratch files per session | `<id>/.system_generated/logs/overview.txt` |
| `context_state/` | Internal context cache | `.pb` (binary protobuf) |
| `implicit/` | Implicit context snapshots | `.pb` (binary protobuf) |
| `knowledge/` | Knowledge Items (KI) for persistent context | `metadata.json` + `artifacts/` |

---

## Backup Procedure

To create a full backup of all Antigravity data:

```powershell
$timestamp = Get-Date -Format "yyyy-MM-dd_HHmmss"
$backupDir = ".\antigravity-backup-$timestamp"
$source = "$env:USERPROFILE\.gemini\antigravity"

New-Item -ItemType Directory -Path $backupDir -Force

# Back up conversation state files
Copy-Item "$source\conversations" -Destination "$backupDir\conversations" -Recurse -Force

# Back up annotation/visibility files
Copy-Item "$source\annotations" -Destination "$backupDir\annotations" -Recurse -Force

# Back up brain logs and artifacts
Copy-Item "$source\brain" -Destination "$backupDir\brain" -Recurse -Force

$size = [math]::Round(((Get-ChildItem $backupDir -Recurse | Measure-Object Length -Sum).Sum / 1MB), 1)
Write-Host "Backup complete: $backupDir ($size MB)"
```

> [!IMPORTANT]
> Add the backup directory to `.gitignore` to avoid committing ~2 GB of chat data:
> ```
> # Antigravity chat backups
> .antigravity-backup-*
> ```

---

## Deep Fix: Trajectory Summaries in State Database

If creating annotation files alone doesn't restore visibility, the real root cause is the **`trajectorySummaries`** protobuf stored in the Antigravity SQLite state database.

### Location

```
%APPDATA%\Antigravity\User\globalStorage\state.vscdb
```

This is a SQLite database with a single `ItemTable` (key-value store). The key `antigravityUnifiedStateSync.trajectorySummaries` contains a **base64-encoded protobuf** that lists every conversation the sidebar can display.

### Diagnosis

```powershell
# Check which conversations are missing from the trajectory store
python -c @"
import sqlite3, base64, os, re, glob
db = os.path.join(os.environ['APPDATA'], 'Antigravity', 'User', 'globalStorage', 'state.vscdb')
conv_dir = os.path.join(os.environ['USERPROFILE'], '.gemini', 'antigravity', 'conversations')
conn = sqlite3.connect(db)
val = conn.cursor().execute(
    \"SELECT value FROM ItemTable WHERE key = 'antigravityUnifiedStateSync.trajectorySummaries'\"
).fetchone()[0]
traj_ids = set(re.findall(r'[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}',
               base64.b64decode(val).decode('latin-1')))
conv_ids = {os.path.splitext(f)[0] for f in os.listdir(conv_dir) if f.endswith('.pb')}
missing = conv_ids - traj_ids
print(f'On disk: {len(conv_ids)}, In UI index: {len(traj_ids)}, Missing: {len(missing)}')
for u in sorted(missing): print(f'  {u}')
conn.close()
"@
```

### Fix: Run the Restore Script

A Python script (`restore_trajectories.py`) is available in the backup directory. It:

1. Backs up `state.vscdb` to `state.vscdb.pre-restore-backup`
2. Reads the current `trajectorySummaries` protobuf
3. Finds all `.pb` conversation files not present in the index
4. Constructs minimal protobuf trajectory entries for each
5. Appends them and writes the updated data back

```powershell
python ".antigravity-backup-<timestamp>\restore_trajectories.py"
# Then restart Antigravity (VS Code)
```

### Rollback

If something goes wrong, restore the database backup:

```powershell
$db = "$env:APPDATA\Antigravity\User\globalStorage\state.vscdb"
Copy-Item "$db.pre-restore-backup" $db -Force
# Then restart Antigravity
```

---

## Quick Reference

| Symptom | Likely Cause | Fix |
|---|---|---|
| Chat missing from sidebar | Missing entry in `trajectorySummaries` protobuf | Run `restore_trajectories.py` |
| Chat missing after annotation fix | Annotation files ≠ UI index; need state.vscdb fix | Run `restore_trajectories.py` |
| Chat data gone entirely | Deleted `.pb` in `conversations/` | Restore from backup |
| Brain logs missing | Deleted directory in `brain/` | Restore from backup |
| All chats missing | Corrupted `trajectorySummaries` | Restore `state.vscdb` from backup |

---

## Key Files

| File | Purpose |
|---|---|
| `~\.gemini\antigravity\conversations\<id>.pb` | Full conversation data (binary protobuf) |
| `~\.gemini\antigravity\annotations\<id>.pbtxt` | Last-viewed timestamp (text protobuf) |
| `~\.gemini\antigravity\brain\<id>\` | Logs, artifacts, scratch files |
| `%APPDATA%\Antigravity\User\globalStorage\state.vscdb` | **UI state database** (SQLite) — contains the trajectory index |
| `%APPDATA%\Antigravity\User\globalStorage\storage.json` | Window layout and workspace state |

---

*Last updated: 2026-05-08*
