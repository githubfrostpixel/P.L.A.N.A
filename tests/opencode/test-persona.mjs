import fs from 'fs';
import { pathToFileURL } from 'url';

const [, , pluginPath, scenario] = process.argv;

if (!pluginPath || !['present', 'missing', 'disabled'].includes(scenario)) {
  console.error('Usage: node test-persona.mjs PLUGIN_PATH present|missing|disabled');
  process.exit(2);
}

if (scenario === 'disabled') {
  process.env.OPENCODE_NO_PERSONA = '1';
}

let personaExists = 0;
let personaReads = 0;

const originalExistsSync = fs.existsSync;
const originalReadFileSync = fs.readFileSync;

fs.existsSync = function (...args) {
  if (isPersonaPath(args[0])) {
    personaExists += 1;
  }
  return originalExistsSync.apply(this, args);
};

fs.readFileSync = function (...args) {
  if (isPersonaPath(args[0])) {
    personaReads += 1;
  }
  return originalReadFileSync.apply(this, args);
};

const mod = await import(pathToFileURL(pluginPath).href);

const plugin = await mod.SuperpowersPlugin({ client: {}, directory: '.' });
const transform = plugin['experimental.chat.messages.transform'];

const firstOutput = makeOutput(`${scenario} persona first step`);
await transform({}, firstOutput);
const firstReads = personaReads;
const firstExists = personaExists;

const secondOutput = makeOutput(`${scenario} persona second step`);
await transform({}, secondOutput);
const secondReads = personaReads;
const secondExists = personaExists;

const bootstrapTextOut = bootstrapText(firstOutput);
const v2Result = await runV2ContextHook(mod);

const result = {
  scenario,
  firstPersonaParts: countParts(firstOutput, mod.PERSONA_MARKER),
  secondPersonaParts: countParts(secondOutput, mod.PERSONA_MARKER),
  personaInsideBootstrapPart: bootstrapTextOut.includes(mod.PERSONA_MARKER),
  personaAfterClosingMarker:
    bootstrapTextOut.includes('</EXTREMELY_IMPORTANT>') &&
    bootstrapTextOut.indexOf(mod.PERSONA_MARKER) > bootstrapTextOut.indexOf('</EXTREMELY_IMPORTANT>'),
  bootstrapIntact: bootstrapTextOut.startsWith('<EXTREMELY_IMPORTANT>'),
  hasLabelOpeners: bootstrapTextOut.includes('Affirmative') && bootstrapTextOut.includes('Notice'),
  noSensei: !/\bSensei\b/.test(bootstrapTextOut),
  scopeGuardrail: bootstrapTextOut.includes('precedence over persona flavor'),
  firstReads,
  secondReads,
  firstExists,
  secondExists,
  v2PersonaParts: v2Result.personaParts,
  v2BootstrapParts: v2Result.bootstrapParts,
  v2NoSensei: !/\bSensei\b/.test(v2Result.text),
};

const failures = scenario === 'present'
  ? assertPresent(result)
  : assertSuppressed(result);

failures.push(...assertExports(mod));

if (failures.length > 0) {
  console.error(JSON.stringify(result, null, 2));
  for (const failure of failures) {
    console.error(`FAIL: ${failure}`);
  }
  process.exit(1);
}

console.log(JSON.stringify(result, null, 2));

function isPersonaPath(filePath) {
  return String(filePath).replaceAll('\\', '/').includes('persona/PLANA.md');
}

function makeOutput(text) {
  return {
    messages: [{
      info: { role: 'user' },
      parts: [{ type: 'text', text }],
    }],
  };
}

function countParts(output, marker) {
  return output.messages[0].parts.filter(
    (part) => part.type === 'text' && part.text.includes(marker)
  ).length;
}

function bootstrapText(output) {
  return output.messages[0].parts.find(
    (part) => part.type === 'text' && part.text.includes('EXTREMELY_IMPORTANT')
  )?.text || '';
}

function assertPresent(result) {
  const failures = [];
  if (result.firstPersonaParts !== 1) {
    failures.push(`expected first transform to carry the persona once, got ${result.firstPersonaParts}`);
  }
  if (result.secondPersonaParts !== 1) {
    failures.push(`expected second transform to carry the persona once, got ${result.secondPersonaParts}`);
  }
  if (!result.personaInsideBootstrapPart) {
    failures.push('expected the persona to ride inside the bootstrap part (one injection site, one guard)');
  }
  if (!result.personaAfterClosingMarker) {
    failures.push('expected the persona after the closing EXTREMELY_IMPORTANT marker');
  }
  if (!result.bootstrapIntact) {
    failures.push('expected the bootstrap marker to remain at the start of the part');
  }
  if (!result.hasLabelOpeners) {
    failures.push('expected the persona text to include the label-first openers (Affirmative, Notice)');
  }
  if (result.noSensei !== true) {
    failures.push('expected the persona not to address the user as Sensei');
  }
  if (!result.scopeGuardrail) {
    failures.push('expected the persona to state that instructions take precedence over persona flavor');
  }
  if (result.firstReads !== 1) {
    failures.push(`expected the persona file to be read once, got ${result.firstReads}`);
  }
  if (result.secondReads !== result.firstReads) {
    failures.push(`expected cached second transform to do no additional persona reads, got ${result.secondReads - result.firstReads}`);
  }
  if (result.secondExists !== result.firstExists) {
    failures.push(`expected cached second transform to do no additional persona exists checks, got ${result.secondExists - result.firstExists}`);
  }
  if (result.v2PersonaParts !== 1) {
    failures.push(`expected V2 context hook to carry the persona once, got ${result.v2PersonaParts}`);
  }
  if (result.v2BootstrapParts !== 1) {
    failures.push(`expected V2 context hook to inject one bootstrap part, got ${result.v2BootstrapParts}`);
  }
  if (result.v2NoSensei !== true) {
    failures.push('expected the V2-injected persona not to address the user as Sensei');
  }
  return failures;
}

function assertSuppressed(result) {
  const failures = [];
  if (result.firstPersonaParts !== 0 || result.secondPersonaParts !== 0) {
    failures.push(`expected no persona parts in scenario ${result.scenario}, got first=${result.firstPersonaParts} second=${result.secondPersonaParts}`);
  }
  if (result.personaInsideBootstrapPart) {
    failures.push(`expected no persona text inside the bootstrap part in scenario ${result.scenario}`);
  }
  if (result.firstReads !== 0 || result.secondReads !== 0) {
    failures.push(`expected no persona reads in scenario ${result.scenario}, got first=${result.firstReads} second=${result.secondReads}`);
  }
  if (result.scenario === 'missing' && result.bootstrapIntact !== true) {
    failures.push('expected the bootstrap to still inject when the persona file is missing');
  }
  if (result.scenario === 'missing' && result.v2BootstrapParts !== 1) {
    failures.push(`expected the V2 bootstrap to still inject when the persona file is missing, got ${result.v2BootstrapParts}`);
  }
  return failures;
}

function assertExports(mod) {
  const failures = [];
  if (typeof mod.PERSONA_MARKER !== 'string' || !mod.PERSONA_MARKER.startsWith('<PERSONA')) {
    failures.push('expected the plugin to export a PERSONA_MARKER string constant');
  }
  if (typeof mod.getPersonaContent !== 'function') {
    failures.push('expected the plugin to export getPersonaContent for tests');
  }
  return failures;
}

// Drive setup() with a mock V2 ctx and fire the captured "context" hook on a
// top-level (parentID-less) session, mirroring test-bootstrap-caching.mjs.
async function runV2ContextHook(mod) {
  let contextHook = null;
  const ctx = {
    skill: {
      transform: async (fn) => {
        fn({ add: () => {} });
      },
    },
    session: {
      hook: async (name, cb) => {
        if (name === 'context') contextHook = cb;
      },
      get: async ({ sessionID }) => ({ id: sessionID }), // top-level: no parentID
    },
  };
  try {
    await mod.default.setup(ctx);
  } catch (err) {
    console.error('[test] V2 setup() threw:', err);
    return { personaParts: 0, bootstrapParts: 0, text: '' };
  }
  if (typeof contextHook !== 'function') {
    return { personaParts: 0, bootstrapParts: 0, text: '' };
  }
  const event = {
    sessionID: 'sess-v2-top',
    messages: [{ role: 'user', content: [{ type: 'text', text: 'v2 persona step' }] }],
  };
  await contextHook(event);
  const parts = event.messages[0].content.filter(
    (part) => part.type === 'text' && part.text.includes('EXTREMELY_IMPORTANT')
  );
  return {
    bootstrapParts: parts.length,
    personaParts: parts.filter((part) => part.text.includes(mod.PERSONA_MARKER)).length,
    text: parts[0]?.text || '',
  };
}
