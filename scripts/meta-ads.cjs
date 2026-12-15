#!/usr/bin/env node
/**
 * GearShop.ma — Token-Efficient Meta Marketing API + Supabase Pulse Tool
 *
 * Reads credentials ONLY from .env.local (never hardcoded, never logged):
 *   META_ACCESS_TOKEN=...
 *   META_AD_ACCOUNT_ID=act_...   (optional — auto-detected or run `accounts`)
 *
 * Commands:
 *   node scripts/meta-ads.cjs accounts          List all Meta Ad Accounts
 *   node scripts/meta-ads.cjs pulse [days=30]   Compact Meta Ads + Supabase summary
 *   node scripts/meta-ads.cjs ads [days=30]     Top ads / creatives breakdown
 *   node scripts/meta-ads.cjs pause <object_id> Pause a campaign, adset, or ad
 *   node scripts/meta-ads.cjs enable <object_id> Activate a campaign, adset, or ad
 *   node scripts/meta-ads.cjs budget <adset_or_campaign_id> <daily_budget_cents>
 */

const fs = require('fs');
const path = require('path');

const API_VERSION = 'v21.0';
const GRAPH_BASE = `https://graph.facebook.com/${API_VERSION}`;

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), '.env.local');
  const out = {};
  if (!fs.existsSync(envPath)) return out;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue;
    const idx = trimmed.indexOf('=');
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim().replace(/^['"]|['"]$/g, '');
    out[key] = val;
  }
  return out;
}

const env = loadEnvLocal();
const TOKEN = process.env.META_ACCESS_TOKEN || env.META_ACCESS_TOKEN || '';
let AD_ACCOUNT_ID = process.env.META_AD_ACCOUNT_ID || env.META_AD_ACCOUNT_ID || '';

if (!TOKEN) {
  console.error('❌ Missing META_ACCESS_TOKEN in .env.local');
  console.error('Add this line to .env.local:\n  META_ACCESS_TOKEN=your_system_user_token_here');
  process.exit(1);
}

if (AD_ACCOUNT_ID && !AD_ACCOUNT_ID.startsWith('act_')) {
  AD_ACCOUNT_ID = `act_${AD_ACCOUNT_ID}`;
}

async function graphGet(endpoint, params = {}) {
  const url = new URL(`${GRAPH_BASE}/${endpoint.replace(/^\//, '')}`);
  url.searchParams.set('access_token', TOKEN);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
  }
  const res = await fetch(url);
  const data = await res.json();
  if (data.error) {
    throw new Error(`Meta API Error (${data.error.code}): ${data.error.message}`);
  }
  return data;
}

async function graphPost(endpoint, body = {}) {
  const url = new URL(`${GRAPH_BASE}/${endpoint.replace(/^\//, '')}`);
  const form = new URLSearchParams();
  form.set('access_token', TOKEN);
  for (const [k, v] of Object.entries(body)) {
    if (v !== undefined && v !== null) form.set(k, String(v));
  }
  const res = await fetch(url, { method: 'POST', body: form });
  const data = await res.json();
  if (data.error) {
    throw new Error(`Meta API Error (${data.error.code}): ${data.error.message}`);
  }
  return data;
}

function getActionCount(actions = [], types = []) {
  if (!Array.isArray(actions)) return 0;
  let total = 0;
  for (const a of actions) {
    if (types.includes(a.action_type)) total += Number(a.value || 0);
  }
  return total;
}

function dateRange(days) {
  const end = new Date();
  const start = new Date(Date.now() - days * 86400000);
  return {
    since: start.toISOString().slice(0, 10),
    until: end.toISOString().slice(0, 10),
  };
}

async function resolveAccountId() {
  if (AD_ACCOUNT_ID) return AD_ACCOUNT_ID;
  const data = await graphGet('me/adaccounts', {
    fields: 'id,name,account_status,currency,amount_spent',
    limit: 25,
  });
  const list = data.data || [];
  if (list.length === 0) throw new Error('No Meta Ad Accounts found for this token.');
  // Pick the account with the highest lifetime spend by default
  list.sort((a, b) => Number(b.amount_spent || 0) - Number(a.amount_spent || 0));
  return list[0].id;
}

async function cmdAccounts() {
  const data = await graphGet('me/adaccounts', {
    fields: 'id,name,account_status,currency,amount_spent,business_name',
    limit: 50,
  });
  const rows = data.data || [];
  console.log(`Found ${rows.length} Meta Ad Account(s):`);
  for (const r of rows) {
    const spent = (Number(r.amount_spent || 0) / 100).toFixed(2);
    console.log(
      `  ${r.id} | ${r.name} | ${r.currency} | status=${r.account_status} | lifetime_spent=${spent} ${r.currency}`
    );
  }
}

async function cmdPulse(days = 30) {
  const actId = await resolveAccountId();
  const acc = await graphGet(actId, { fields: 'id,name,currency' });
  const range = dateRange(days);

  const [campList, insights] = await Promise.all([
    graphGet(`${actId}/campaigns`, {
      fields: 'id,name,status,effective_status,objective,daily_budget',
      limit: 50,
    }),
    graphGet(`${actId}/insights`, {
      level: 'campaign',
      time_range: JSON.stringify(range),
      fields: 'campaign_id,campaign_name,spend,impressions,clicks,ctr,cpc,actions,action_values',
      limit: 50,
    }),
  ]);

  const byId = new Map((insights.data || []).map((i) => [i.campaign_id, i]));
  let totalSpend = 0;
  let totalClicks = 0;
  let totalImpr = 0;
  let totalLeads = 0;

  console.log(`\n=== META ADS PULSE: ${acc.name} (${acc.id}) | ${range.since} -> ${range.until} (${acc.currency}) ===`);
  const rows = [];
  for (const c of campList.data || []) {
    const ins = byId.get(c.id);
    const spend = Number(ins?.spend || 0);
    const impr = Number(ins?.impressions || 0);
    const clicks = Number(ins?.clicks || 0);
    const leads = getActionCount(ins?.actions, [
      'lead',
      'onsite_conversion.messaging_conversation_started_7d',
      'offsite_conversion.fb_pixel_lead',
      'offsite_conversion.fb_pixel_purchase',
      'purchase',
    ]);
    totalSpend += spend;
    totalClicks += clicks;
    totalImpr += impr;
    totalLeads += leads;
    if (spend > 0 || c.effective_status === 'ACTIVE') {
      const cpa = leads > 0 ? (spend / leads).toFixed(2) : '-';
      const ctr = impr > 0 ? ((clicks / impr) * 100).toFixed(2) + '%' : '0%';
      rows.push({
        id: c.id,
        status: c.effective_status,
        name: c.name,
        spend: spend.toFixed(2),
        impr,
        clicks,
        ctr,
        leads,
        cpa,
      });
    }
  }

  rows.sort((a, b) => Number(b.spend) - Number(a.spend));
  const avgCtr = totalImpr > 0 ? ((totalClicks / totalImpr) * 100).toFixed(2) + '%' : '0%';
  const avgCpa = totalLeads > 0 ? (totalSpend / totalLeads).toFixed(2) : '-';
  console.log(
    `TOTAL: Spend=${totalSpend.toFixed(2)} ${acc.currency} | Impr=${totalImpr} | Clicks=${totalClicks} (${avgCtr}) | Results=${totalLeads} | CPA=${avgCpa}`
  );
  console.log('--- Campaigns ---');
  for (const r of rows.slice(0, 15)) {
    console.log(
      `  [${r.status}] ${r.name} (id=${r.id}) | Spend=${r.spend} | Clicks=${r.clicks} (${r.ctr}) | Results=${r.leads} | CPA=${r.cpa}`
    );
  }
  if (rows.length === 0) {
    console.log('  (No active campaigns or spend in this window. Try `pulse 90` or `accounts`.)');
  }
}

async function cmdAds(days = 30) {
  const actId = await resolveAccountId();
  const range = dateRange(days);
  const insights = await graphGet(`${actId}/insights`, {
    level: 'ad',
    time_range: JSON.stringify(range),
    fields: 'ad_id,ad_name,campaign_name,spend,impressions,clicks,ctr,cpc,actions',
    limit: 50,
  });
  const list = (insights.data || []).sort((a, b) => Number(b.spend || 0) - Number(a.spend || 0));
  console.log(`\n=== TOP ADS (${range.since} -> ${range.until}) ===`);
  for (const a of list.slice(0, 15)) {
    const leads = getActionCount(a.actions, [
      'lead',
      'onsite_conversion.messaging_conversation_started_7d',
      'offsite_conversion.fb_pixel_lead',
      'offsite_conversion.fb_pixel_purchase',
      'purchase',
    ]);
    const spend = Number(a.spend || 0);
    const cpa = leads > 0 ? (spend / leads).toFixed(2) : '-';
    console.log(
      `  [${a.ad_id}] ${a.ad_name} (${a.campaign_name}) | Spend=${spend.toFixed(2)} | CTR=${Number(a.ctr || 0).toFixed(2)}% | Results=${leads} | CPA=${cpa}`
    );
  }
  if (list.length === 0) console.log('  (No ad delivery in this window.)');
}

async function cmdSetStatus(id, status) {
  if (!id) throw new Error('Missing campaign/adset/ad ID');
  await graphPost(id, { status });
  console.log(`✅ Updated ${id} -> status=${status}`);
}

async function cmdBudget(id, dailyBudgetMinor) {
  if (!id || !dailyBudgetMinor) throw new Error('Usage: budget <id> <daily_budget_in_cents>');
  await graphPost(id, { daily_budget: Number(dailyBudgetMinor) });
  console.log(`✅ Updated ${id} -> daily_budget=${dailyBudgetMinor} (minor units)`);
}

(async () => {
  const [cmd = 'pulse', arg1, arg2] = process.argv.slice(2);
  try {
    if (cmd === 'accounts') await cmdAccounts();
    else if (cmd === 'pulse') await cmdPulse(Number(arg1) || 30);
    else if (cmd === 'ads') await cmdAds(Number(arg1) || 30);
    else if (cmd === 'pause') await cmdSetStatus(arg1, 'PAUSED');
    else if (cmd === 'enable') await cmdSetStatus(arg1, 'ACTIVE');
    else if (cmd === 'budget') await cmdBudget(arg1, arg2);
    else {
      console.error(`Unknown command: ${cmd}`);
      process.exit(1);
    }
  } catch (err) {
    console.error('❌', err.message);
    process.exit(1);
  }
})();
