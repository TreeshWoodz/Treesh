/* ---------- how to fix it: admins get steps with every system error; nobody else sees setup details ---------- */
const FIX_ENV = 'In Netlify, open your site → Site configuration → Environment variables.', FIX_DEPLOY = 'Go to Deploys → Trigger deploy → Deploy site. Changes only count after a new deploy.', FIX_SET = 'In M.A.D., open Settings.';
const FIX_RELOAD = ['Copy anything you typed that you want to keep.', 'Tap Refresh on that page, or reload M.A.D.', 'Make your change again and save.'];
const FIXES = [
  [/server.s GitHub token can.t write|token is read-only/i, ['On GitHub, open Settings → Developer settings → Fine-grained tokens and pick the token M.A.D. uses.', 'Under Repository permissions, set Contents and Pull requests to Read and write, then save.', 'If GitHub gives you a new token, put it in GITHUB_TOKEN in Netlify and redeploy.']],
  [/rejected the server token/i, ['The GitHub token expired or was deleted. On GitHub, open Settings → Developer settings → Fine-grained tokens and make a new one for the Treesh repo.', 'Give it Contents and Pull requests: Read and write.', FIX_ENV + ' Replace GITHUB_TOKEN.', FIX_DEPLOY]],
  [/rate limit/i, ['GitHub limits how much M.A.D. can load per hour. Close extra M.A.D. tabs.', 'Wait a few minutes, then try again. It clears within an hour.']],
  [/Not found\. Check owner|isn.t a file GitHub can return/i, [FIX_SET + ' Look at Repository and check the branch and file paths. Capital letters matter.', 'Tap Test connection. It shows which one is wrong.', 'If everything there is right, check on GitHub that the token still has access to the repo.']],
  [/can.t merge this one automatically/i, ['Open the change in Icon review and tap Reject.', 'Write a note asking them to make the change again. Their new version will start from the current file.']],
  [/changed on GitHub|changed while you worked|in the file\. Refresh/i, FIX_RELOAD],
  [/just changed\. Look at the latest/i, ['They edited their form while you had it open. Close Icon review and open it again.', 'Read the parts marked as changed, then approve or decline.']],
  [/couldn.t reach GitHub/i, ['Check githubstatus.com for an outage.', 'If GitHub is fine, wait a minute and try again.']],
  [/ImageKit isn.t set up|Photo uploads aren.t set up/i, ['In ImageKit, open Developer options and copy the public and private keys.', FIX_ENV + ' Add IMAGEKIT_PUBLIC_KEY and IMAGEKIT_PRIVATE_KEY.', FIX_DEPLOY, 'Until then, paste a photo link instead.']],
  [/cannot be authenticated|invalid signature.*image|ImageKit upload failed \(40[13]\)/i, ['The ImageKit keys don’t match. In ImageKit, open Developer options and copy both keys again.', FIX_ENV + ' Replace IMAGEKIT_PUBLIC_KEY and IMAGEKIT_PRIVATE_KEY.', FIX_DEPLOY]],
  [/ImageKit.s free plan|up to 20 MB/i, ['Save the photo as a JPG, or make it smaller. 2000 pixels wide is plenty.', 'Upload it again.']],
  [/Audio uploads aren.t set up/i, ['In Cloudinary, open Settings → API Keys and copy the key and the secret.', FIX_ENV + ' Add CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.', FIX_DEPLOY, 'Until then, use “Host on JukeHost” and paste the link.']],
  [/upload preset/i, ['In Cloudinary, open Settings → Upload → Upload presets.', 'Check the preset exists and its signing mode is Unsigned.', FIX_SET + ' Under Cloudinary uploads, type the preset name exactly as Cloudinary shows it.']],
  [/invalid signature|invalid api.?key|unknown api.?key|invalid cloud_?name/i, ['The Cloudinary details don’t match. In Cloudinary, open Settings → API Keys and copy the cloud name, key and secret again.', FIX_ENV + ' Replace CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.', FIX_DEPLOY]],
  [/up to 100 MB|file size too large/i, ['Export the song as an MP3 at 320 kbps. Most songs come out under 15 MB.', 'Upload the MP3, or host it on JukeHost and paste the link.']],
  [/Email alerts aren.t set up/i, ['In Resend, open API Keys and create a key.', FIX_ENV + ' Add RESEND_API_KEY, and MAD_ALERT_EMAIL with the address that should get alerts.', FIX_DEPLOY, 'Come back to Settings and tap Send test email.']],
  [/Resend:.*(testing emails|own email|verif)/i, ['Resend only delivers to your own address until treesh.app is verified.', 'In Resend, open Domains → Add domain and enter treesh.app.', 'Add the DNS records it shows wherever treesh.app’s domain is managed, then tap Verify.', 'Send the test email again.']],
  [/Resend:.*(api key|unauthori|restricted)/i, ['In Resend, open API Keys and create a new key with Sending access.', FIX_ENV + ' Replace RESEND_API_KEY.', FIX_DEPLOY]],
  [/Resend/i, ['Check the Logs page in Resend to see why the email was refused.', 'Fix what it lists, then send the test email again.']],
  [/SUPABASE_URL|Accounts aren.t available/i, ['In Supabase, open your project’s settings and copy the project URL and the publishable (anon) key.', FIX_ENV + ' Add SUPABASE_URL and SUPABASE_ANON_KEY.', FIX_DEPLOY]],
  [/isn.t switched on in Supabase/i, ['Your Supabase database is missing this tool. Find the Treesh SQL update file that adds it (the treesh.app moderation panel uses the same one).', 'In Supabase, open SQL Editor, paste the file and tap Run.', 'Try again here.']],
  [/isn.t staff|isn.t allowed to do that/i, ['Check you connected the right Treesh account. It needs the admin role for this.', 'If it’s the right one, ask another Treesh admin to open it in Moderation and change its role.', 'Moderators can only mute people and edit profiles.']],
  [/reach Treesh accounts|load your account/i, ['Check status.supabase.com for an outage.', 'In Supabase, check the project isn’t paused. Free projects pause when they’re not used.', 'Try again.']],
  [/can.t be saved right now|went wrong saving/i, ['M.A.D. saves this in Netlify Blobs. Check that package.json in your repo lists @netlify/blobs under dependencies.', FIX_DEPLOY, 'If it still fails, open Netlify → Logs → Functions → github and read the newest red line.']],
  [/Secure sign-in isn.t available|needs the latest github\.mjs|Unknown M\.A\.D\. route/i, ['The server file is missing or older than this page. Put the latest github.mjs in netlify/functions/ in your repo.', FIX_DEPLOY, 'Reload M.A.D.']],
  [/isn.t allowed in M\.A\.D\./i, [FIX_ENV + ' Add the GitHub username to MAD_GITHUB_USERS, separated by commas.', FIX_DEPLOY, 'Or sign out of GitHub and sign in with an approved account.']],
  [/Client secret in Netlify/i, ['On GitHub, open Settings → Developer settings → OAuth Apps and pick the M.A.D. app.', 'Tap Generate a new client secret and copy it.', FIX_ENV + ' Replace GITHUB_OAUTH_CLIENT_SECRET.', FIX_DEPLOY]],
  [/callback URL/i, ['On GitHub, open Settings → Developer settings → OAuth Apps and pick the M.A.D. app.', 'Set the Authorization callback URL to https://treesh.app/api/github/oauth/callback and save.']],
  [/failed sign-in (try|tries)/i, [FIX_SET + ' Look at Sign-in activity for the place and device.', 'If it was you, there’s nothing to do.', 'If it wasn’t, change MAD_PASSCODE in Netlify to something new with at least 12 characters, then redeploy. You’ll have to sign in again.']],
  [/isn.t valid JSON/i, ['Don’t publish yet. Publishing now would replace the old file.', 'On GitHub, open that file, tap History, and find the last version that worked.', 'Copy that version back into the file and commit it, then reload M.A.D.']],
  [/play that audio link|unreachable|no audio link/i, ['Open the audio link in a new tab. If it doesn’t play, the file was moved or deleted.', 'Upload the song again, or paste a new link that ends in .mp3.', 'Save the song.']],
  [/Deploy the netlify\.toml block/i, [FIX_SET + ' Under treesh.app media links, tap Copy block.', 'Paste it in netlify.toml in your repo, above the rule that catches everything (from = "/*").', 'Commit, wait for the deploy, then tap Check in Settings.']],
  [/reach the M\.A\.D\. server|Network error|check your connection/i, ['Check that this device is online.', 'If other sites work, open netlifystatus.com to see if there’s an outage.', 'Try again. What you typed is still here.']]
];
const errSeen = new Map();
const noteErr = e => { errSeen.set(e.message, { status: e.status, code: e.code }); return e; };
function fixSteps(msg){
  if (!isAdmin()) return null;
  const hit = FIXES.find(([re]) => re.test(msg)); if (hit) return hit[1];
  const e = [...errSeen].reverse().find(([m]) => m && String(msg).includes(m)); if (!e || !(e[1].status >= 500 || /^(GitHub|Sign-in) error|failed \(\d+\)/.test(e[0]))) return null;
  return ['Wait a minute and try again.', 'If it happens again, open Netlify → Logs → Functions → github and look for a red line from the same time.', `Send that line to whoever looks after the site, with this: ${[e[1].status, e[1].code].filter(Boolean).join(' · ')}.`];
}
const fixList = steps => `<ol class="fix-steps" data-testid="error-fix-steps">${steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>`;
const fixHtml = (msg, open) => { const s = fixSteps(msg); return s ? `<details class="fix" ${open ? 'open' : ''} data-testid="error-fix"><summary>How to fix it</summary>${fixList(s)}</details>` : ''; };
const showFix = msg => modal({ title:'How to fix it', ico:'wrench', testid:'error-fix-modal', body:`<p>${esc(msg)}</p>${fixList(fixSteps(msg))}`, actions:[{ label:'Got it', kind:'btn-primary', testid:'error-fix-close-btn' }] });
