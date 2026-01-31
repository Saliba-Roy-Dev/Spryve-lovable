# Admin Bulk Import, Remove All & Restore All

## Bulk Import (Excel/CSV)

Both Admin → Programs and Admin → Resources pages support bulk import via `.xlsx` or `.csv` files.

### How to Use

1. Click **Download Template** to get a pre-formatted spreadsheet with all columns
2. Fill in your data (see column requirements below)
3. Upload the file using the file picker
4. Preview will show valid rows and any errors
5. Click **Import** to upsert data

### Import Modes

- **Upsert Mode (default)**: Insert new rows, update existing rows (matched by `slug`)
- **Replace Mode**: Same as upsert, but also deletes rows not present in your file

### Programs Template Columns

| Column | Required | Description |
|--------|----------|-------------|
| `slug` | ✅ | Unique identifier (e.g., "my-startup-program") |
| `title` | ✅ | Program title |
| `short_desc` | ✅ | Short description (summary) |
| `description` | ✅ | Full description |
| `category` | ✅ | Category (e.g., "Accelerator", "Incubator") |
| `industry` | ✅ | Industry (e.g., "Technology", "Healthcare") |
| `location` | ✅ | Location (e.g., "Lebanon", "Remote") |
| `deadline` | ❌ | Application deadline |
| `start_date` | ❌ | Program start date |
| `tags` | ❌ | Semicolon-separated tags (e.g., "seed;early-stage") |
| `is_public` | ❌ | "true" or "false" (default: true) |
| `logo_url` | ❌ | URL to program logo |
| `cover_url` | ❌ | URL to cover image |
| `Link to apply` | ❌ | Application URL |
| `sub_industry` | ❌ | Sub-industry classification |
| `archived` | ❌ | "TRUE"/"FALSE", "yes"/"no", or "1"/"0" to set archive status |

### Resources Template Columns

| Column | Required | Description |
|--------|----------|-------------|
| `slug` | ✅ | Unique identifier (e.g., "my-resource") |
| `title` | ✅ | Resource title |
| `short_desc` | ✅ | Short description |
| `kind` | ✅ | Type (e.g., "Tool", "Guide", "Template") |
| `external_url` | ✅ | Link to the resource (must be valid URL) |
| `description` | ❌ | Full description |
| `tags` | ❌ | Semicolon-separated tags |
| `is_public` | ❌ | "true" or "false" (default: true) |
| `logo_url` | ❌ | URL to resource logo |
| `industry` | ❌ | Industry category |
| `industries` | ❌ | Semicolon-separated industries |
| `archived` | ❌ | "TRUE"/"FALSE", "yes"/"no", or "1"/"0" to set archive status |

### Archived Column Behavior

The `archived` column allows you to set the archive status per row during import:

- `TRUE` / `yes` / `1` → Archives the row (sets `archived_at` timestamp)
- `FALSE` / `no` / `0` → Unarchives the row (clears `archived_at`)
- **Blank/missing** → Preserves existing archive status (no change)

### Unique Key Strategy

The `slug` column serves as the unique key for upsert operations:
- If a row with the same `slug` exists → **update** that row
- If no row with that `slug` exists → **insert** new row
- In Replace Mode, rows with slugs not in the file are **deleted**

## Remove All

Each admin page has a red **Remove All** button that permanently deletes all rows.

### Safety Checks

1. Modal warning explaining the action
2. Must type exact phrase: `DELETE ALL PROGRAMS` or `DELETE ALL RESOURCES`
3. Must check "I understand this cannot be undone" checkbox
4. All actions are logged to `activity_log` with deleted count

## Restore All Archived

Each admin page has a **Restore All Archived** button that restores all archived items.

### Safety Checks

1. Modal explaining the action
2. Must type exact phrase: `RESTORE ALL PROGRAMS` or `RESTORE ALL RESOURCES`
3. Must check "I understand this will republish archived items" checkbox
4. All actions are logged to `activity_log` with restored count

## Auto-Archive (Programs Only)

Programs are automatically archived based on their deadline:

- **Trigger**: Daily scheduled job (runs at 03:00)
- **Condition**: Programs with a `deadline` that is more than 7 days in the past
- **Grace Period**: 7 days after deadline before auto-archiving
- **Audit**: Logged with action `AUTO_ARCHIVE` including affected count and slugs

### Dry Run Mode

The auto-archive function supports a dry-run mode:
- Query param: `?dry_run=true`
- Environment variable: `AUTO_ARCHIVE_DRY_RUN=true`

In dry-run mode, the function logs what would be archived without making changes.

## Audit Logging

All bulk operations are logged to the `activity_log` table:

```json
{
  "action": "bulk_import_programs" | "bulk_import_resources" | "delete_all_programs" | "delete_all_resources" | "RESTORE_ALL" | "AUTO_ARCHIVE",
  "metadata": {
    "insertedCount": 10,
    "updatedCount": 5,
    "skippedCount": 2,
    "deletedCount": 0,
    "errorCount": 2,
    "restored_count": 15,
    "affected_count": 3
  }
}
```
