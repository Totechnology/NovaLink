'use strict';

const path = require('node:path');

const VERSION = '1.9.6';

// Known-good SHA-256 values from the verified build for each release.
// For versions not in this table the installer fetches SHA256SUMS from the
// GitHub Release itself, so bumping the version never breaks verification.
const KNOWN = {
  '1.9.6': {
    'NovaLink-1.9.6-arm64.dmg': '52c63beed80ac767ae8ae2b17b215d1638811ec03807bdc8a29cd74f323139a4',
    'NovaLinkWin-1.9.6.exe': 'e30b7a3319939fd57d5ba5e6a002dd96e20be03c3fed4f89ad11abef01eda566',
  },
  '1.9.5': {
    'NovaLink-1.9.5-arm64.dmg': 'f1b6d605048034d856873c49c45ac2b9df8e45e559c6e96c472c616e21ca54fa',
    'NovaLinkWin-1.9.5.exe': '82d1eb9ad6245e1f0f9995254b563cba98ebbb855c0c14efed1d65e0dfec213e',
  },
  '1.9.4': {
    'NovaLink-1.9.4-arm64.dmg': 'a25b717eefc7cf1737dc043d1642dc9c33212e97195af6250735edee12f031e0',
    'NovaLinkWin-1.9.4.exe': '3156fb1efbe1a970182db4208e8e3668b87802dcf6b4feeba27b18b4cbe6a7ba',
  },
  '1.9.0': {
    'NovaLink-1.9.0-arm64.dmg': 'e72f7eb0352a5961eaea1322088aef58c1c393f494e6aa3f8e4ef40b6eb510af',
    'NovaLinkWin-1.9.0.exe': 'fc5208eaff14bfaae52e29eda7302e169c8ce40a9b18070c83c9382b336be680',
  },
  '1.8.0': {
    'NovaLink-1.8.0-arm64.dmg': '9cf7e5ae3bcea979d7ca89f3ddb5947b6bd9a1cf91f0f3d4192edb3b8106fe94',
    'NovaLinkWin-1.8.0.exe': '2d1b06c3b7c6e339845d0f09047629ea2be6abfab31be1d016dc43781b65c68b',
  },
  '1.7.0': {
    'NovaLink-1.7.0-arm64.dmg': 'b657ceee58cc5e7abdc55a45551efe6106e3adaa807c4731ae9ec3e8fcd7f197',
    'NovaLinkWin-Setup-1.7.0.exe': '3566fbdab42466ac1a450abf0e64d0b0a5c53dabcd6b5118aa2161985b667f65',
    'NovaLinkWin-1.7.0.exe': '27637da6abf5f5f3bc54112fa2048de1b463bda7865c182d9fe0789076869f47',
  },
  '1.6.3': {
    'NovaLink-1.6.3-arm64.dmg': '834eba3ab5d7017fa5b03fa1b00d45629673681feb6c45577f73300becc5a9fc',
    'NovaLinkWin-Setup-1.6.3.exe': '61c88b331df0c70958dc633228f57a3a962def95fe6bfdfd93ea8b406ab55022',
    'NovaLinkWin-1.6.3.exe': '63ea86e5eba3666be26af7259d8fbdf6747dc95e9e74613eda22c11277262d1a',
  },
  '1.6.2': {
    'NovaLink-1.6.2-arm64.dmg': 'd05b08a53a9df62c429ca847dc363d27779440d684970603c69d2fb4261cd7ac',
    'NovaLinkWin-Setup-1.6.2.exe': 'ea160a09fa30e850a3e8ae488716ec072ad41a7cab535288057ceec709104e06',
    'NovaLinkWin-1.6.2.exe': '3e5b08aaf4307da1db2d5d2d9cec6840360a724bd2b4a441aa31603fbd02123d',
  },
  '1.6.1': {
    'NovaLink-1.6.1-arm64.dmg': '7255254c037577f2329ffa4e8b038ee3649d7e9414e36494bf9bf882a281c816',
    'NovaLinkWin-Setup-1.6.1.exe': '047e564c89e906eff248b70500f37c12181449047aa249cb23d8007edc771878',
    'NovaLinkWin-1.6.1.exe': 'b556d82235afc6b4e381b912796366ce55f585b11d224f0ca9aa2ae96b094e6a',
  },
  '1.6.0': {
    'NovaLink-1.6.0-arm64.dmg': 'c659c04e3b5276e4b9893f4fd48d1ce7bf587de67836332e2f3ce53920261e22',
    'NovaLinkWin-Setup-1.6.0.exe': '80f8a33d0314d9e9d6e414525164e7fbd35a9ef4e7e388689d6c0d78b7687b4d',
    'NovaLinkWin-1.6.0.exe': '15d7f75927494812787d2cb4f9f5dfa72a6d46a0479de96704afcad6089855a2',
    'NovaLink-1.6.0-source.zip': '557d3d04e86b7a76b8197c7aaade1df7357231665b1c248c8d3e72338df4e8ab',
    'SHA256SUMS': '03d38554df513707eca46112d8efa0a67764d714d12572772204519454e241b8',
  },
};

function assetName(version, kind) {
  const table = {
    dmg: `NovaLink-${version}-arm64.dmg`,
    'setup-exe': `NovaLinkWin-Setup-${version}.exe`,
    'portable-exe': `NovaLinkWin-${version}.exe`,
    source: `NovaLink-${version}-source.zip`,
    checksums: 'SHA256SUMS',
  };
  if (!table[kind]) throw new Error(`未知的资产类型：${kind}`);
  return table[kind];
}

function expectedSha256(version, name) {
  const table = KNOWN[version];
  if (table && table[name]) return table[name];
  return null; // caller falls back to the release's SHA256SUMS
}

function latestKnownVersion() {
  return VERSION;
}

function parseSha256Sums(text) {
  const out = new Map();
  for (const line of String(text).split(/\r?\n/)) {
    const m = line.trim().match(/^([0-9a-fA-F]{64})\s+\*?(.+)$/);
    if (m) out.set(path.basename(m[2].trim()), m[1].toLowerCase());
  }
  return out;
}

module.exports = { VERSION, KNOWN, assetName, expectedSha256, latestKnownVersion, parseSha256Sums };
