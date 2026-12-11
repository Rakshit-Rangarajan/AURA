import { defineConfig } from '@playwright/test';
export default defineConfig({testDir:'tests/browser',use:{browserName:'chromium',viewport:{width:800,height:600},deviceScaleFactor:1},reporter:'list'});
