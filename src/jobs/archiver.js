/**
 * Archiver Job (Supabase)
 *
 * Runs periodically to:
 * 1. Archive rumors older than 4 months
 * 2. Preserve trust score impacts (with decay)
 */

const cron = require('node-cron');
const { createServiceRoleClient } = require('../lib/supabase');
const constants = require('../config/constants');

let lastRunTime = null;
let lastRunResult = null;

function getArchiveCutoff() {
  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - constants.ARCHIVE_MONTHS);
  return cutoff.toISOString();
}

async function runArchival() {
  console.log('[Archiver] Starting archival process...');
  const startTime = Date.now();
  const supabase = createServiceRoleClient();

  const results = {
    timestamp: new Date().toISOString(),
    rumorsArchived: 0,
    details: [],
  };

  try {
    const cutoff = getArchiveCutoff();
    const { data: rumors, error } = await supabase
      .from('rumors')
      .select('id, created_at, state, confirm_votes, deny_votes')
      .eq('archived', false)
      .lt('created_at', cutoff);

    if (error) {
      throw error;
    }

    for (const rumor of rumors || []) {
      const { error: updateError } = await supabase
        .from('rumors')
        .update({ archived: true, archived_at: new Date().toISOString() })
        .eq('id', rumor.id);

      if (!updateError) {
        results.rumorsArchived += 1;
        results.details.push({
          rumorId: rumor.id,
          createdAt: rumor.created_at,
          state: rumor.state,
          totalVotes: Number(rumor.confirm_votes || 0) + Number(rumor.deny_votes || 0),
        });
      }
    }

    results.success = true;
    results.duration = Date.now() - startTime;
    console.log(`[Archiver] Archived ${results.rumorsArchived} rumors`);
  } catch (error) {
    console.error('[Archiver] Error during archival:', error);
    results.success = false;
    results.error = error.message;
    results.duration = Date.now() - startTime;
  }

  lastRunTime = new Date();
  lastRunResult = results;
  return results;
}

function scheduleArchiver() {
  const job = cron.schedule('0 3 * * *', () => {
    console.log('[Archiver] Scheduled archival triggered');
    runArchival();
  }, {
    scheduled: true,
    timezone: 'UTC',
  });

  console.log('[Archiver] Archiver scheduled to run DAILY at 3 AM UTC');
  return job;
}

async function getStatus() {
  const supabase = createServiceRoleClient();
  const cutoff = getArchiveCutoff();

  const { data: rumors, error } = await supabase
    .from('rumors')
    .select('id')
    .eq('archived', false)
    .lt('created_at', cutoff);

  if (error) {
    console.error('[Archiver] Status error:', error);
  }

  return {
    lastRunTime: lastRunTime?.toISOString() || null,
    lastRunResult: lastRunResult ? {
      success: lastRunResult.success,
      rumorsArchived: lastRunResult.rumorsArchived,
      duration: lastRunResult.duration,
    } : null,
    pendingArchival: (rumors || []).length,
    archiveThresholdMonths: constants.ARCHIVE_MONTHS,
  };
}

async function triggerManualArchival() {
  console.log('[Archiver] Manual archival triggered');
  return runArchival();
}

module.exports = {
  scheduleArchiver,
  runArchival,
  triggerManualArchival,
  getStatus,
};
