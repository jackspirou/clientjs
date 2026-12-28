import { ClientJS, type BrowserData } from 'clientjs';

const client = new ClientJS();
const data: BrowserData = client.getBrowserData();
const label: string | undefined = client.getOS();
const fingerprint: number = client.getCustomFingerprint(data.ua, label ?? 'unknown');
// @ts-expect-error Browser metadata may be unavailable.
const required: string = client.getOS();
