import {pose} from './flight.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
mkdirSync('.work',{recursive:true});
writeFileSync('.work/track.json',JSON.stringify(Array.from({length:2401},(_,i)=>pose(i/50))));
