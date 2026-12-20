# Recipes use only npm/node so they run the same in PowerShell, cmd, Git Bash, macOS and Linux.
.DEFAULT_GOAL := help
.PHONY: help install dev build preview look check clean

PORT ?= 4173
export PORT

help:
	@echo make look      build, then open the site in your browser
	@echo make dev       live-reload server for editing, http://localhost:3000
	@echo make build     static site into out/
	@echo make preview   serve the existing out/ build
	@echo make check     type-check only
	@echo make install   install dependencies
	@echo make clean     remove .next/ and out/

# Reinstalls only when the lockfile changes.
install: node_modules/.package-lock.json

node_modules/.package-lock.json: package.json package-lock.json
	npm ci

dev: install
	npm run dev -- --port 3000

build: install
	npm run build

preview:
	node scripts/preview.mjs

look: build
	node scripts/preview.mjs --open

check: install
	npx tsc --noEmit

clean:
	node -e "for (const d of ['.next', 'out']) fs.rmSync(d, { recursive: true, force: true })"
