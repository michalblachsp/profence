import {readFile} from 'node:fs/promises';
import {initializeApp} from 'firebase-admin/app';
import {getFirestore} from 'firebase-admin/firestore';
import {updateLeadSales} from '../lib/sales.js';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {OAuth2Client} from 'google-auth-library';
import {Firestore} from '@google-cloud/firestore';
const args=process.argv.slice(2), [id,file]=args.filter(v=>!v.startsWith('--'));
if(!id||!file||args.some(v=>v.startsWith('--')&&!['--apply','--firebase-cli'].includes(v)))throw Error('Usage: node functions/scripts/update-lead-sales.mjs LEAD_ID update.json [--apply] [--firebase-cli]. Uses Google Application Default Credentials; default is dry run.');
let db;
if(process.argv.includes('--firebase-cli')) {
 const modules=execFileSync('npm',['root','-g'],{encoding:'utf8'}).trim();
 const auth=createRequire(import.meta.url)(`${modules}/firebase-tools/lib/auth.js`);
 const account=auth.getProjectDefaultAccount(process.cwd());
 if(!account)throw Error('Firebase CLI login required.');
 const token=await auth.getAccessToken(account.tokens.refresh_token,['https://www.googleapis.com/auth/cloud-platform']);
 const authClient=new OAuth2Client();authClient.setCredentials({access_token:token.access_token});
 db=new Firestore({projectId:'profence-lp',databaseId:'profence-inquiries',authClient});
} else {initializeApp({projectId:'profence-lp'});db=getFirestore('profence-inquiries');}
try {console.log(JSON.stringify(await updateLeadSales(db,id,JSON.parse(await readFile(file,'utf8')),args.includes('--apply'))));}
finally {await db.terminate();}
