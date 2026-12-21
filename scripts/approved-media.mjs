import {createHash} from 'node:crypto';

// Media is approved individually after a visual review, not excluded by extension.
export function validateMedia(path,bytes,manifest){
 const entry=manifest[path];
 const limit=path.startsWith('site/assets/phase-')?120000:350000;
 const exam=/^site\/assets\/exams\/1(?:0[5-9]|1[0-4])-03\d\d-[1-4]\.webp$/.test(path);
 const valid=exam
  ? entry?.type==='image/webp'&&/^[a-f0-9]{64}$/.test(entry.pdfSha256)&&bytes.length>=20&&bytes.toString('ascii',0,4)==='RIFF'&&bytes.readUInt32LE(4)+8===bytes.length&&/^WEBPVP8[LX ]$/.test(bytes.toString('ascii',8,16))
  : entry?.type==='image/jpeg'&&bytes.length>=4&&bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff&&bytes.at(-2)===0xff&&bytes.at(-1)===0xd9;
 if(!valid||!entry.purpose?.trim()||bytes.length>limit)throw Error('Unapproved or invalid public media: '+path);
 if(createHash('sha256').update(bytes).digest('hex')!==entry.sha256)throw Error('Public media changed; visual review required: '+path);
}
