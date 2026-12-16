# Licences

Project licence: **Apache-2.0** (`LICENSE`). Checked 2026-12-16.

## npm production dependencies

Generated with `npx license-checker --production --summary` (the tool was run through `npx` and not added to the project). 132 packages including transitive ones.

| Licence | Packages | Compatible with Apache-2.0? |
|---|---|---|
| MIT | 55 | Yes |
| Apache-2.0 | 54 | Yes |
| ISC | 10 | Yes |
| BSD-3-Clause | 4 | Yes |
| BSD-2-Clause | 2 | Yes |
| 0BSD | 2 | Yes |
| MIT OR Apache-2.0 | 1 | Yes |
| (AFL-2.1 OR BSD-3-Clause) | 1 | Yes (use as BSD-3-Clause) |
| CC-BY-4.0 | 1 | Yes. `caniuse-lite` (browser data, attribution to the Browserslist authors) |
| LGPL-3.0-or-later | 2 | See flag below |
| GPL, AGPL, unknown | 0 | n/a |

The project's own `package.json` has no `license` field, so the tool lists `melton-quest` as UNLICENSED. The repo licence is the `LICENSE` file (Apache-2.0).

### Flag: LGPL-3.0-or-later (2 packages)

`@img/sharp-libvips-linux-x64` and `@img/sharp-libvips-linuxmusl-x64` are prebuilt native libraries (libvips) that the optional `sharp` image library loads. Next.js uses `sharp` for image optimisation. They are not modified or copied into this repo: `npm ci` fetches them at install time as separate shared libraries, which LGPL allows for use by software under another licence. No GPL or AGPL code is present.

### All packages

| Package | Licence |
|---|---|
| json-schema@0.4.0 | (AFL-2.1 OR BSD-3-Clause) |
| @maplibre/mlt@1.4.0 | (MIT OR Apache-2.0) |
| tslib@2.8.1 | 0BSD |
| tslib@2.9.1 | 0BSD |
| @ai-sdk/amazon-bedrock@5.0.161 | Apache-2.0 |
| @ai-sdk/anthropic@4.0.120 | Apache-2.0 |
| @ai-sdk/gateway@4.0.167 | Apache-2.0 |
| @ai-sdk/openai@4.0.134 | Apache-2.0 |
| @ai-sdk/provider-utils@5.0.92 | Apache-2.0 |
| @ai-sdk/provider@4.0.40 | Apache-2.0 |
| @aws-amplifygen3/auth-js@1.0.0 | Apache-2.0 |
| @aws-amplifygen3/backend-client-js@1.0.0 | Apache-2.0 |
| @aws-amplifygen3/db-js@1.0.0 | Apache-2.0 |
| @aws-amplifygen3/postgrest-js@1.0.0 | Apache-2.0 |
| @aws-crypto/sha256-js@5.2.0 | Apache-2.0 |
| @aws-crypto/util@5.2.0 | Apache-2.0 |
| @aws-sdk/client-bedrock-runtime@3.1190.0 | Apache-2.0 |
| @aws-sdk/core@3.982.0 | Apache-2.0 |
| @aws-sdk/credential-provider-cognito-identity@3.972.87 | Apache-2.0 |
| @aws-sdk/credential-provider-env@3.972.89 | Apache-2.0 |
| @aws-sdk/credential-provider-http@3.973.0 | Apache-2.0 |
| @aws-sdk/credential-provider-ini@3.974.0 | Apache-2.0 |
| @aws-sdk/credential-provider-login@3.973.0 | Apache-2.0 |
| @aws-sdk/credential-provider-node@3.973.0 | Apache-2.0 |
| @aws-sdk/credential-provider-process@3.972.89 | Apache-2.0 |
| @aws-sdk/credential-provider-sso@3.974.0 | Apache-2.0 |
| @aws-sdk/credential-provider-web-identity@3.973.0 | Apache-2.0 |
| @aws-sdk/credential-providers@3.1189.0 | Apache-2.0 |
| @aws-sdk/eventstream-handler-node@3.972.44 | Apache-2.0 |
| @aws-sdk/middleware-eventstream@3.972.40 | Apache-2.0 |
| @aws-sdk/middleware-websocket@3.972.71 | Apache-2.0 |
| @aws-sdk/nested-clients@3.998.8 | Apache-2.0 |
| @aws-sdk/signature-v4-multi-region@3.996.53 | Apache-2.0 |
| @aws-sdk/token-providers@3.1190.0 | Apache-2.0 |
| @aws-sdk/types@3.975.2 | Apache-2.0 |
| @aws-sdk/xml-builder@3.972.45 | Apache-2.0 |
| @aws/lambda-invoke-store@0.3.0 | Apache-2.0 |
| @img/sharp-linux-x64@0.35.6 | Apache-2.0 |
| @img/sharp-linuxmusl-x64@0.35.6 | Apache-2.0 |
| @opentelemetry/semantic-conventions@1.45.0 | Apache-2.0 |
| @smithy/core@3.42.1 | Apache-2.0 |
| @smithy/credential-provider-imds@4.6.0 | Apache-2.0 |
| @smithy/eventstream-codec@4.5.2 | Apache-2.0 |
| @smithy/fetch-http-handler@5.8.1 | Apache-2.0 |
| @smithy/is-array-buffer@2.2.0 | Apache-2.0 |
| @smithy/node-http-handler@4.14.2 | Apache-2.0 |
| @smithy/signature-v4@5.7.6 | Apache-2.0 |
| @smithy/types@4.21.0 | Apache-2.0 |
| @smithy/util-buffer-from@2.2.0 | Apache-2.0 |
| @smithy/util-utf8@2.3.0 | Apache-2.0 |
| @smithy/util-utf8@4.5.2 | Apache-2.0 |
| @swc/helpers@0.5.24 | Apache-2.0 |
| @vercel/oidc@3.2.0 | Apache-2.0 |
| @workflow/serde@4.1.0 | Apache-2.0 |
| ai@7.1.5 | Apache-2.0 |
| baseline-browser-mapping@2.11.44 | Apache-2.0 |
| detect-libc@2.1.2 | Apache-2.0 |
| sharp@0.35.6 | Apache-2.0 |
| @mapbox/tiny-sdf@2.3.0 | BSD-2-Clause |
| @mapbox/unitbezier@1.0.0 | BSD-2-Clause |
| @mapbox/vector-tile@3.0.0 | BSD-3-Clause |
| maplibre-gl@6.22.0 | BSD-3-Clause |
| pbf@5.2.1 | BSD-3-Clause |
| source-map-js@1.3.0 | BSD-3-Clause |
| caniuse-lite@1.0.30001833 | CC-BY-4.0 |
| @mapbox/point-geometry@1.1.0 | ISC |
| @maplibre/geojson-vt@7.0.1 | ISC |
| @maplibre/maplibre-gl-style-spec@27.4.0 | ISC |
| earcut@3.2.4 | ISC |
| kdbush@4.1.0 | ISC |
| picocolors@1.1.1 | ISC |
| potpack@2.1.0 | ISC |
| quickselect@3.0.0 | ISC |
| semver@7.8.6 | ISC |
| tinyqueue@3.0.0 | ISC |
| @img/sharp-libvips-linux-x64@1.3.5 | LGPL-3.0-or-later |
| @img/sharp-libvips-linuxmusl-x64@1.3.5 | LGPL-3.0-or-later |
| @better-auth/core@1.7.7 | MIT |
| @better-auth/drizzle-adapter@1.7.7 | MIT |
| @better-auth/kysely-adapter@1.7.7 | MIT |
| @better-auth/memory-adapter@1.7.7 | MIT |
| @better-auth/mongo-adapter@1.7.7 | MIT |
| @better-auth/prisma-adapter@1.7.7 | MIT |
| @better-auth/telemetry@1.7.7 | MIT |
| @better-auth/utils@0.4.2 | MIT |
| @better-auth/utils@0.5.3 | MIT |
| @better-fetch/fetch@1.3.2 | MIT |
| @img/colour@1.1.0 | MIT |
| @mapbox/jsonlint-lines-primitives@2.0.3 | MIT |
| @maplibre/vt-pbf@4.3.5 | MIT |
| @next/env@16.5.1 | MIT |
| @next/safe-image-optimization-linux-x64-gnu@0.0.5 | MIT |
| @next/safe-image-optimization-linux-x64-musl@0.0.5 | MIT |
| @next/safe-image-optimization@0.0.5 | MIT |
| @next/swc-linux-x64-gnu@16.5.1 | MIT |
| @next/swc-linux-x64-musl@16.5.1 | MIT |
| @noble/ciphers@2.5.0 | MIT |
| @noble/hashes@2.5.0 | MIT |
| @simplewebauthn/browser@13.3.0 | MIT |
| @standard-schema/spec@1.1.0 | MIT |
| @supabase/postgrest-js@2.111.0 | MIT |
| @types/geojson@7946.0.16 | MIT |
| @types/react@19.3.4 | MIT |
| aws4fetch@1.0.20 | MIT |
| better-auth@1.7.7 | MIT |
| better-call@1.4.0 | MIT |
| bidi-js@1.1.0 | MIT |
| bowser@2.15.1 | MIT |
| client-only@0.0.1 | MIT |
| csstype@3.2.4 | MIT |
| defu@6.1.7 | MIT |
| eventsource-parser@3.1.1 | MIT |
| gl-matrix@3.4.4 | MIT |
| jose@6.3.1 | MIT |
| json-stringify-pretty-compact@4.0.0 | MIT |
| kysely@0.29.9 | MIT |
| minimist@1.2.8 | MIT |
| murmurhash-js@1.0.0 | MIT |
| nanoid@3.3.20 | MIT |
| nanostores@1.5.5 | MIT |
| next@16.5.1 | MIT |
| postcss@8.5.23 | MIT |
| protocol-buffers-schema@3.6.1 | MIT |
| react-dom@19.3.1 | MIT |
| react@19.3.1 | MIT |
| require-from-string@2.0.2 | MIT |
| rou3@0.9.2 | MIT |
| scheduler@0.28.0 | MIT |
| set-cookie-parser@3.2.3 | MIT |
| styled-jsx@5.1.6 | MIT |
| zod@4.6.7 | MIT |
| zustand@5.1.0 | MIT |

## Python agent (`agents/scam-caller/requirements.txt`)

Read from each project's published licence (not tool-scanned). All are compatible with Apache-2.0. The agent is deployed to AgentCore as a code package, not bundled in the web app.

| Package | Licence |
|---|---|
| strands-agents | Apache-2.0 |
| fastapi | MIT |
| uvicorn | BSD-3-Clause |
| websockets | BSD-3-Clause |
| tzdata | Apache-2.0 |

## Photos

Every photo is CC0, public domain, CC BY or CC BY-SA from Wikimedia Commons. Author, licence and source for each are in [`images.md`](images.md) and on the app's `/credits` page. CC BY-SA photos are shared here as changed (resized) copies under the same licence. They are not part of the Apache-2.0 grant.

## Content sources

Text and facts in `content/*.json` are our own wording. Each item lists the public pages it was read from in its `sources` field, with a `verified` flag (see [`content-rules.md`](content-rules.md)). No third-party logos or brand artwork are used. All scam brands in the game are made up.
