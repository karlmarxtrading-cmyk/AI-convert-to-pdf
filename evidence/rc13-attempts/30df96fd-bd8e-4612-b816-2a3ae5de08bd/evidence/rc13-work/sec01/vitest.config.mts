import {mergeConfig} from 'vitest/config';
import base from '../../../vitest.config';
export default mergeConfig(base,{test:{include:['evidence/rc13-work/sec01/admission.test.ts']}});
