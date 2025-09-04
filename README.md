# Delete Old Playlists Utility

A Node.js utility to search and delete old playlists from FusionX.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create configuration file:

   ```bash
   cp config.local.json.template config.local.json
   ```

3. Edit `config.local.json` with your settings:
   - `bearerToken`: Your authentication token
   - `workspaceId`: The workspace ID (default: 77d543fe-da49-4bdc-ab56-05f25ed3bfac)
   - `beforeDate`: Number of days to look back (default: 90)
   - `deleteLimit`: Maximum number of playlists to delete (default: 10)
   - `dryRun`: Set to `true` to preview without deleting (default: true)

## Configuration Options

| Option | Type | Description | Default |
|--------|------|-------------|---------|
| `baseUrl` | string | FusionX API base URL | <https://fusionx.my-dev.tricentis.com> |
| `workspaceId` | string | Workspace ID | 77d543fe-da49-4bdc-ab56-05f25ed3bfac |
| `bearerToken` | string | Authentication bearer token | Required |
| `beforeDate` | string/number | Delete playlists older than X days | 90 |
| `deleteLimit` | number | Max number of playlists to delete | 10 |
| `dryRun` | boolean | Preview mode without actual deletion | true |

## Usage

### Dry Run (Preview Mode)

First, run with `dryRun: true` in config to preview what will be deleted:

```bash
npm start
```

### Live Deletion

Once satisfied with the preview, set `dryRun: false` in config and run:

```bash
npm start
```

## Safety Features

- **Dry Run Mode**: Always starts in dry run mode by default
- **Delete Limit**: Limits the number of playlists that can be deleted in one run
- **Rate Limiting**: Adds delays between deletions to avoid overwhelming the API
- **Error Handling**: Continues processing even if individual deletions fail

## Example Output

```text
============================================================
PLAYLIST DELETION UTILITY
============================================================
Mode: DRY RUN
Delete limit: 10
Days threshold: 90 days
============================================================

Searching for playlists...
Found 25 playlists to process.
Processing first 10 playlists (based on deleteLimit).

[1/10] Processing...
[DRY RUN] Would delete playlist: Old Test Playlist (ID: abc-123, Created: 2024-08-01T10:30:00.000Z)
...

============================================================
SUMMARY
============================================================
Total playlists found: 25
Playlists processed: 10
Remaining playlists: 15
```

## API Endpoints Used

- **Search Playlists**: `POST /{workspaceId}/_playlists/api/v2/playlists/search`
- **Delete Playlist**: `DELETE /{workspaceId}/_playlists/api/v2/playlists/{playlistId}`

## Troubleshooting

1. **Authentication Error**: Make sure your bearer token is valid and not expired
2. **No playlists found**: Adjust the `beforeDate` value to include more recent playlists
3. **Rate limiting**: If you encounter rate limits, reduce the number of playlists or add longer delays
