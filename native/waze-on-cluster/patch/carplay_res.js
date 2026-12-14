// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 Robert Nisipeanu; modified by adivro
/* adivro: the pixel size the CarPlay patch advertises to the phone
 * (carplay_patch.js --res), at the map area's same 138x61 mm: the phone
 * draws the same map with 1.5 times the pixels each way, and with
 * hosted_vpp_scale a cluster theme's part is cut from that whole picture
 * (decoder_msdk.h, "A part"), not from the 1088x480 map. features.conf's
 * carplay_res: WxH, or "default" for the patch's own 1088x480. Every plan
 * of carplay (patchd's and boot recovery's) goes through withRes. */
'use strict';

var fs = require('fs');

var DEFAULT = '1632x720';

/* features.conf's carplay_res, or DEFAULT; null for "default". */
function res(featuresFile) {
    var v = null;
    try {
        fs.readFileSync(featuresFile, 'utf8').split('\n').forEach(function (l) {
            var m = /^\s*carplay_res\s*=\s*(.*?)\s*$/.exec(l);
            if (m) v = m[1];
        });
    } catch (e) {}
    if (v === 'default') return null;
    return v && /^[0-9]+x[0-9]+$/.test(v) ? v : DEFAULT;
}

/* The patcher's arguments with this size's --res in place of any other
 * (only with --panel high: the patcher refuses it otherwise). */
function withRes(args, featuresFile) {
    var out = [], i;
    for (i = 0; i < args.length; i++) {
        if (args[i] === '--res') { i++; continue; }
        out.push(args[i]);
    }
    var r = res(featuresFile), p = out.indexOf('--panel');
    if (r && p >= 0 && out[p + 1] === 'high') out.push('--res', r);
    return out;
}

module.exports = { DEFAULT: DEFAULT, res: res, withRes: withRes };
