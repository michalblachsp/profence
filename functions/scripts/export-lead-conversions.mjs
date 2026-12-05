import {writeFile} from 'node:fs/promises';
import {initializeApp} from 'firebase-admin/app';
import {getFirestore} from 'firebase-admin/firestore';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {OAuth2Client} from 'google-auth-library';
import {Firestore,Pipelines} from '@google-cloud/firestore';
const [from,to,output]=process.argv.slice(2).filter(arg=>arg!=='--firebase-cli');
if(!from||!to||!output||!Number.isFinite(Date.parse(from))||!Number.isFinite(Date.parse(to))||Date.parse(from)>=Date.parse(to))throw Error('Usage: node functions/scripts/export-lead-conversions.mjs FROM_ISO TO_ISO_EXCLUSIVE output.json');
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
const records=await db.pipeline().collection('leadConversions').where(Pipelines.field('createdAt').greaterThanOrEqual(Date.parse(from))).where(Pipelines.field('createdAt').lessThan(Date.parse(to))).select(Pipelines.field('__name__').documentId().as('id'),'createdAt','channel','formId','stage','stageReached','financials','attribution').execute();
await writeFile(output,JSON.stringify(records.results.map(r=>r.data()),null,2)+'\n',{mode:0o600});
console.log(`Exported ${records.results.length} conversion records (no contact details).`);

await db.terminate();
