// @vitest-environment jsdom
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {it,expect} from 'vitest';
import {createAssetRecord} from '../../../src/core/assets';
import {IMAGE_BUDGET} from '../../../src/core/limits';

// Recheck admission only, using the two unchanged archived inputs. No image is displayed or decoded.
for (const type of ['png','svg']) {
  it('refuses the archived ' + type + ' input at the production pixel limit', async () => {
    const directory = process.env.PF_AUDIT_FIXTURES;
    if (!directory) throw new Error('Set PF_AUDIT_FIXTURES to the extracted audit security fixture directory.');
    const name = 'nested-raster-42mp.' + type;
    const data = readFileSync(join(directory, name));
    expect(IMAGE_BUDGET.maxPixels).toBe(40_000_000);
    const result = await createAssetRecord(data, name, 'upload');
    expect(result).toMatchObject({ok:false,code:'IMAGE_PIXELS_EXCEEDED'});
    console.log(JSON.stringify({name,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex'),admission:'refused',code:'IMAGE_PIXELS_EXCEEDED',limit:IMAGE_BUDGET.maxPixels}));
  });
}
