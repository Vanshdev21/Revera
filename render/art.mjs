import {createRequire} from 'module';const sharp=createRequire(import.meta.url)('sharp');
const s=`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1100"><rect width="1600" height="1100" fill="#e6dfd0"/>
<rect x="120" y="110" width="620" height="880" fill="#a8402a"/><rect x="740" y="110" width="380" height="380" fill="#1c2a33"/><rect x="740" y="490" width="380" height="500" fill="#d39a34"/><rect x="1120" y="110" width="360" height="620" fill="#d9c9b0"/><rect x="1120" y="730" width="360" height="260" fill="#33575a"/>
<circle cx="740" cy="490" r="215" fill="#e6dfd0"/><path d="M740 275a215 215 0 0 1 0 430z" fill="#7d2b20"/></svg>`;
await sharp(Buffer.from(s)).png().toFile('dl/art.png');
