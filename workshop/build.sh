#!/bin/sh
# Makes every figure of the book again from its source, into figures/. Node 22 or later, and nothing to install.
set -e
cd "$(dirname "$0")/.."
node workshop/figkit/make.mjs workshop/book/figures/three-dials.js figures
node workshop/figkit/make.mjs workshop/book/figures/eleven-operations.js figures workshop/book/figures/store.js
node workshop/figkit/make.mjs workshop/book/figures/bernoulli-program.js figures workshop/book/figures/store.js
