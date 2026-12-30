// Wander Valley editor -> GitHub save server.
// POST {password, baked:{v,edits,trees,props,treeDel,propDel,resetV?}}
// Save hamesha GitHub wale purane baked se MERGE hota hai (props
// samet) — kisi bhi browser se save karo, purana save gayab nahi
// hoga. HARD RULE: reset se bhi purana kabhi nahi hatata.
// Password env EDITOR_PASSWORD se jaancha jata hai, GitHub token env
// GITHUB_TOKEN se aata hai. Dono code me nahi likhe hain.
const crypto = require('crypto');

const REPO = 'orvnex/wander-valley';
const FILE = 'index.html';
const BRANCH = 'main';
const START = '/*ED_BAKED_START*/';
const END = '/*ED_BAKED_END*/';
const MAX_BAKED_BYTES = 2 * 1024 * 1024;

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function send(res, status, obj) {
  cors(res);
  res.status(status).json(obj);
}

function safeEqual(a, b) {
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

function validateBaked(baked) {
  if (!baked || typeof baked !== 'object' || Array.isArray(baked)) return null;
  if (typeof baked.v !== 'number' || !Number.isFinite(baked.v)) return null;
  if (!Array.isArray(baked.edits) || !Array.isArray(baked.trees)) return null;
  const props = baked.props === undefined ? [] : baked.props;
  const treeDel = baked.treeDel === undefined ? [] : baked.treeDel;
  const propDel = baked.propDel === undefined ? [] : baked.propDel;
  if (!Array.isArray(props) || !Array.isArray(treeDel) ||
      !Array.isArray(propDel)) return null;
  if (baked.edits.length > 5000 || baked.trees.length > 5000 ||
      props.length > 5000 || treeDel.length > 5000 ||
      propDel.length > 5000) return null;
  // props (lagaye ghar/road/railing/bench/light) bhi save honge —
  // pehle ye yahin ruk jate the, isliye naya ghar code me nahi gaya
  const clean = {
    v: baked.v,
    edits: baked.edits,
    trees: baked.trees,
    props,
    treeDel: treeDel.filter((id) => typeof id === 'string'),
    propDel: propDel.filter((id) => typeof id === 'string'),
  };
  if (typeof baked.resetV === 'number' && Number.isFinite(baked.resetV)) {
    clean.resetV = baked.resetV;
  }
  if (Buffer.byteLength(JSON.stringify(clean), 'utf8') > MAX_BAKED_BYTES) {
    return null;
  }
  return clean;
}

// do baked jodo: purana pehle, naya upar (naya jeetega); hataye hue
// ped/cheezein dono taraf se hatenge
function bakedUnion(older, newer) {
  older = older || {};
  newer = newer || {};
  const treeDel = {};
  const propDel = {};
  (older.treeDel || []).concat(newer.treeDel || [])
    .forEach((id) => { treeDel[id] = 1; });
  (older.propDel || []).concat(newer.propDel || [])
    .forEach((id) => { propDel[id] = 1; });
  function unionBy(listA, listB, key, del) {
    const by = {};
    const out = [];
    (listA || []).concat(listB || []).forEach((r) => {
      if (!r || !r[key]) return;
      if (del && del[r[key]]) return;
      if (by[r[key]] !== undefined) out[by[r[key]]] = r;
      else { by[r[key]] = out.length; out.push(r); }
    });
    return out;
  }
  return {
    v: Math.max(+older.v || 0, +newer.v || 0, Date.now()),
    edits: unionBy(older.edits, newer.edits, 'k', null),
    trees: unionBy(older.trees, newer.trees, 'id', treeDel),
    props: unionBy(older.props, newer.props, 'id', propDel),
    treeDel: Object.keys(treeDel),
    propDel: Object.keys(propDel),
  };
}

async function gh(path, token, options) {
  const r = await fetch('https://api.github.com' + path, {
    ...options,
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'wander-valley-editor-save',
      ...(options && options.headers ? options.headers : {}),
    },
  });
  const text = await r.text();
  let data = null;
  try { data = JSON.parse(text); } catch (e) { /* khaali */ }
  return { status: r.status, data };
}

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') { cors(res); res.status(204).end(); return; }
  if (req.method !== 'POST') {
    return send(res, 405, { ok: false, error: 'Sirf POST chalega.' });
  }

  const expectedPassword = process.env.EDITOR_PASSWORD;
  const token = process.env.GITHUB_TOKEN;
  if (!expectedPassword || !token) {
    return send(res, 503, {
      ok: false,
      error: 'Save server abhi taiyaar nahi hai (password/token setup baki hai). File download wala tareeka use karo.',
    });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = null; }
  }
  if (!body || typeof body !== 'object') {
    return send(res, 400, { ok: false, error: 'Galat data aaya.' });
  }

  if (!safeEqual(body.password || '', expectedPassword)) {
    return send(res, 401, { ok: false, error: 'Galat password.' });
  }

  const incoming = validateBaked(body.baked);
  if (!incoming) {
    return send(res, 400, { ok: false, error: 'Badlaav ka data sahi nahi hai ya bahut bada hai.' });
  }

  try {
    const got = await gh(
      '/repos/' + REPO + '/contents/' + FILE + '?ref=' + BRANCH,
      token,
      { method: 'GET' }
    );
    if (got.status !== 200 || !got.data || !got.data.sha) {
      return send(res, 502, { ok: false, error: 'GitHub se game file nahi mili.' });
    }

    let html;
    if (got.data.content) {
      html = Buffer.from(got.data.content.replace(/\n/g, ''), 'base64').toString('utf8');
    } else if (got.data.download_url) {
      const raw = await fetch(got.data.download_url);
      if (!raw.ok) return send(res, 502, { ok: false, error: 'GitHub se game file nahi mili.' });
      html = await raw.text();
    } else {
      return send(res, 502, { ok: false, error: 'GitHub se game file nahi mili.' });
    }

    const startIdx = html.indexOf(START);
    const endIdx = html.indexOf(END);
    if (startIdx < 0 || endIdx < 0 || endIdx < startIdx) {
      return send(res, 500, { ok: false, error: 'Game file me badlaav wali jagah nahi mili.' });
    }

    // GitHub file me pehle se save baked padho aur merge karo, taaki
    // purana save kabhi overwrite se gayab na ho. "Sab wapas" wala
    // save (resetV usi purane v ke barabar) hi purana hatayega.
    let existing = null;
    try {
      existing = JSON.parse(
        html.slice(startIdx + START.length, endIdx)
          .replace(/^var ED_BAKED=/, '').replace(/;$/, '')
      );
    } catch (e) { /* purana baked nahi mila — sirf naya likho */ }
    // HARD RULE (user 30 Dec): save kiya kabhi nahi hatega.
    // resetV aaye bhi to ignore — hamesha purane se union.
    let finalBaked;
    if (existing) {
      finalBaked = bakedUnion(existing, incoming);
    } else {
      finalBaked = { ...incoming };
      delete finalBaked.resetV;
    }
    const bakedJson = JSON.stringify(finalBaked);
    if (Buffer.byteLength(bakedJson, 'utf8') > MAX_BAKED_BYTES) {
      return send(res, 400, { ok: false, error: 'Badlaav ka data bahut bada hai.' });
    }
    // JSON script tag tod na sake
    const safeJson = bakedJson.replace(/</g, '\\u003c');
    const newLine = START + 'var ED_BAKED=' + safeJson + ';' + END;
    const updated = html.slice(0, startIdx) + newLine + html.slice(endIdx + END.length);

    const put = await gh('/repos/' + REPO + '/contents/' + FILE, token, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Editor save',
        content: Buffer.from(updated, 'utf8').toString('base64'),
        sha: got.data.sha,
        branch: BRANCH,
      }),
    });

    if (put.status !== 200 && put.status !== 201) {
      return send(res, 502, { ok: false, error: 'GitHub par save nahi hua, phir koshish karo.' });
    }

    return send(res, 200, {
      ok: true,
      message: 'GitHub par save ho gaya. Website thodi der me update ho jayegi.',
    });
  } catch (e) {
    return send(res, 502, { ok: false, error: 'Save nahi hua, internet ya GitHub ki dikkat hai.' });
  }
};
