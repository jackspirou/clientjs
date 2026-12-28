import clientjs = require('clientjs');
import { ClientJS } from 'clientjs/dist/client.base.min';

const client: clientjs.ClientJS = new ClientJS();
const fingerprint: number = client.getFingerprint();
