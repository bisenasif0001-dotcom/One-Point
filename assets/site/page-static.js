import { mountSiteShell } from './website-core.js';

const activeKey = document.body.dataset.nav || 'home';
mountSiteShell(activeKey);
