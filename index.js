const axios = require('axios');
const fs = require('fs');
const path = require('path');

class PlaylistDeleter {
	constructor(config) {
		this.config = config;
		this.axiosInstance = axios.create({
			baseURL: config.baseUrl,
			headers: {
				'Authorization': `Bearer ${config.bearerToken}`,
				'Content-Type': 'application/json'
			}
		});
		this.deletedCount = 0;
		this.errorCount = 0;
	}

	calculateBeforeDate() {
		const date = new Date();
		date.setDate(date.getDate() - parseInt(this.config.beforeDate));
		return date.toISOString();
	}

	async searchPlaylists() {
		const beforeDate = this.calculateBeforeDate();
		console.log(`Searching for playlists created before: ${beforeDate}`);

		const searchUrl = `/${this.config.workspaceId}/_playlists/api/v2/playlists/search`;
		const searchPayload = {
			filter: {
				searchTerm: null,
				items: [{
					field: "createdAt",
					value: beforeDate,
					operator: "lessThan"
				},
				{
					field: "name",
					value: "Automated",
					operator: "contains"
				}
				]
			},
			sort: [{
				field: "createdAt",
				direction: 1
			}],
			includeFields: null,
			pageToken: null,
			itemsPerPage: 500
		};

		try {
			const response = await this.axiosInstance.post(searchUrl, searchPayload);
			return response.data.items || [];
		} catch (error) {
			console.error('Error searching playlists:', error.response?.data || error.message);
			throw error;
		}
	}

	async deletePlaylist(playlist) {
		const deleteUrl = `/${this.config.workspaceId}/_playlists/api/v2/playlists/${playlist.id}`;

		if (this.config.dryRun) {
			console.log(`[DRY RUN] Would delete playlist: ${playlist.name} (ID: ${playlist.id}, Created: ${playlist.createdAt})`);
			return true;
		}

		try {
			await this.axiosInstance.delete(deleteUrl);
			console.log(`✓ Deleted playlist: ${playlist.name} (ID: ${playlist.id}, Created: ${playlist.createdAt})`);
			this.deletedCount++;
			return true;
		} catch (error) {
			console.error(`✗ Failed to delete playlist ${playlist.name} (ID: ${playlist.id}):`, error.response?.data || error.message);
			this.errorCount++;
			return false;
		}
	}

	async execute() {
		console.log('='.repeat(60));
		console.log('PLAYLIST DELETION UTILITY');
		console.log('='.repeat(60));
		console.log(`Mode: ${this.config.dryRun ? 'DRY RUN' : 'LIVE'}`);
		console.log(`Delete limit: ${this.config.deleteLimit || 'No limit'}`);
		console.log(`Days threshold: ${this.config.beforeDate} days`);
		console.log('='.repeat(60));
		console.log('');

		try {
			console.log('Searching for playlists...');
			const playlists = await this.searchPlaylists();

			if (playlists.length === 0) {
				console.log('No playlists found matching the criteria.');
				return;
			}

			console.log(`Found ${playlists.length} playlists to process.`);

			const limit = this.config.deleteLimit || playlists.length;
			const playlistsToProcess = playlists.slice(0, limit);

			if (limit < playlists.length) {
				console.log(`Processing first ${limit} playlists (based on deleteLimit).`);
			}
			console.log('');

			for (let i = 0; i < playlistsToProcess.length; i++) {
				const playlist = playlistsToProcess[i];
				console.log(`[${i + 1}/${playlistsToProcess.length}] Processing...`);
				await this.deletePlaylist(playlist);

				if (!this.config.dryRun && i < playlistsToProcess.length - 1) {
					await new Promise(resolve => setTimeout(resolve, 500));
				}
			}

			console.log('');
			console.log('='.repeat(60));
			console.log('SUMMARY');
			console.log('='.repeat(60));
			console.log(`Total playlists found: ${playlists.length}`);
			console.log(`Playlists processed: ${playlistsToProcess.length}`);

			if (!this.config.dryRun) {
				console.log(`Successfully deleted: ${this.deletedCount}`);
				console.log(`Failed to delete: ${this.errorCount}`);
			}

			if (playlists.length > limit) {
				console.log(`Remaining playlists: ${playlists.length - limit}`);
			}

		} catch (error) {
			console.error('Fatal error:', error.message);
			process.exit(1);
		}
	}
}

function loadConfig() {
	const configPath = path.join(__dirname, 'config.local.json');

	if (!fs.existsSync(configPath)) {
		console.error('Error: config.local.json not found!');
		console.log('Please create config.local.json from config.local.json.template');
		process.exit(1);
	}

	try {
		const configContent = fs.readFileSync(configPath, 'utf8');
		const config = JSON.parse(configContent);

		if (!config.bearerToken || config.bearerToken === 'YOUR_BEARER_TOKEN_HERE') {
			console.error('Error: Please update the bearerToken in config.local.json');
			process.exit(1);
		}

		return config;
	} catch (error) {
		console.error('Error reading config.local.json:', error.message);
		process.exit(1);
	}
}

async function main() {
	const config = loadConfig();
	const deleter = new PlaylistDeleter(config);
	await deleter.execute();
}

if (require.main === module) {
	main().catch(error => {
		console.error('Unexpected error:', error);
		process.exit(1);
	});
}