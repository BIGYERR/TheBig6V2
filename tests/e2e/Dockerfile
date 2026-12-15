# syntax=docker/dockerfile:1
# The e2e runner's image. Build context is the repo root (see docker-compose.yml), because the tests package links
# @ia/core from core/. Dockerfile.dockerignore keeps the context to the files this image reads.
#   runner  the Puppeteer suite (TypeScript, run by Node's type stripping) in the tests package, with @ia/core, which it
#           reads versions through, and the Chrome for Testing its Puppeteer pins
# The web image (the Angular app under nginx, with the single-file page at /reference/) went with the old app at the
# delete step.

FROM node:26-bookworm-slim AS runner
ENV CI=1 PUPPETEER_SKIP_DOWNLOAD=1 PUPPETEER_CACHE_DIR=/opt/puppeteer HOME=/tmp
WORKDIR /repo/tests
# The tests package links @ia/core (file:../core), so core sits where the repo keeps it before npm ci.
COPY core/package.json core/tsconfig.json core/tsconfig.base.json /repo/core/
COPY core/src/ /repo/core/src/
COPY tests/package.json tests/package-lock.json ./
RUN npm ci --no-audit --no-fund
# Chrome for Testing at the exact build the lockfile's Puppeteer pins, with the system libraries it needs
# (--install-deps), unzip to unpack it, and fonts for any glyph the pages' web font does not cover.
RUN apt-get update \
 && apt-get install -y --no-install-recommends unzip fonts-dejavu-core fonts-liberation fonts-noto-color-emoji \
 && env -u PUPPETEER_SKIP_DOWNLOAD npx puppeteer browsers install chrome --install-deps \
 && rm -rf /var/lib/apt/lists/* \
 && chmod -R a+rX /opt/puppeteer \
 && install -d -o node -g node /report
COPY tests/e2e/ ./e2e/
USER node
CMD ["node", "e2e/run.ts"]
