import { defineConfig, configDefaults } from 'vitest/config';
import path from 'path';

export default defineConfig({
    test: {
        globals: true,
        environment: 'node',
        // These fixtures use Bun or Node's test APIs, exercised separately by test:cloudflare.
        exclude: [...configDefaults.exclude, 'tests/cloudflare-*-fixture.test.ts', 'src/lib/cloudflare-request-scope.test.ts'],
    },
    resolve: {
        alias: {
            '@': path.resolve(__dirname, 'src'),
            'server-only': path.resolve(__dirname, 'tests/stubs/server-only.ts'),
        },
    },
});
